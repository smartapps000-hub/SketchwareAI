"""Tighten the long in-turn pauses of a Gemini skit's per-turn WAVs (owner's v1.9.0 pacing rule: no dead air, runtime about 5:25-5:35).

    python3 tighten_pauses.py out/tts-v5/christian/manifest.json out/tts-v5/analysis.json --out out/tts-v6/christian \
        [--min-ms 400] [--target-ms 300] [--fade-ms 12]

For every pause that `analyze.py` found INSIDE a turn's speech (never the lead / tail pad, never between turns) and that is at
least --min-ms long, the middle of the pause is removed so that --target-ms of quiet is left (half before the cut, half after) and
the two sides are joined with a short linear crossfade. Nothing is stretched, pitched or re-synthesised: only silence is removed,
so the voice is byte-for-byte the take the model spoke. Writes the new WAVs and a manifest copy (new `wav`, `seconds`,
`speech_seconds`, `sha256`, `tightened` = list of cuts). The gaps BETWEEN turns (GAP_MS in assemble.py) are not touched here.
"""
import argparse, array, hashlib, json, sys, wave
from pathlib import Path


def read(path):
    with wave.open(str(path), 'rb') as w:
        ch, width, rate, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        raw = w.readframes(n)
    if ch != 1 or width != 2:
        raise ValueError('%s: only mono 16-bit PCM (got %d ch, %d bit)' % (path, ch, width * 8))
    a = array.array('h'); a.frombytes(raw)
    if sys.byteorder == 'big':
        a.byteswap()
    return a, rate


def write(path, samples, rate):
    a = array.array('h', samples)
    if sys.byteorder == 'big':
        a.byteswap()
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(a.tobytes())


def tighten(samples, rate, fps, pauses, min_ms, target_ms, fade_ms):
    """Return (new samples, list of cuts). `pauses` are analyze.py's {start_frame, end_frame} (video frames)."""
    fade = max(1, int(rate * fade_ms / 1000.0))
    keep = int(rate * target_ms / 1000.0)
    cuts = []
    out = array.array('h')
    pos = 0
    for p in pauses:
        s0 = int(round(p['start_frame'] * rate / fps))
        s1 = min(len(samples), int(round(p['end_frame'] * rate / fps)))
        if (s1 - s0) * 1000.0 / rate < min_ms or s1 - s0 <= keep + 2 * fade:
            continue
        head = keep // 2
        a_end = s0 + head                 # last sample kept before the cut
        b_start = s1 - (keep - head)      # first sample kept after the cut
        if a_end - fade <= pos or b_start + fade >= len(samples):
            continue
        out.extend(samples[pos:a_end - fade])
        for i in range(fade):             # crossfade: end of the left piece into the start of the right piece
            t = (i + 1) / float(fade + 1)
            left = samples[a_end - fade + i]
            right = samples[b_start + i]
            out.append(int(round(left * (1.0 - t) + right * t)))
        pos = b_start + fade
        cuts.append({'at_s': round(s0 / rate, 3), 'removed_ms': round((b_start - a_end + fade) * 1000.0 / rate)})
    out.extend(samples[pos:])
    return out, cuts


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('manifest'); ap.add_argument('analysis')
    ap.add_argument('--out', required=True)
    ap.add_argument('--min-ms', type=int, default=400)
    ap.add_argument('--target-ms', type=int, default=300)
    ap.add_argument('--fade-ms', type=int, default=12)
    a = ap.parse_args(argv)
    man = json.loads(Path(a.manifest).read_text(encoding='utf-8'))
    ana = json.loads(Path(a.analysis).read_text(encoding='utf-8'))
    fps = ana['fps']
    out_dir = Path(a.out); out_dir.mkdir(parents=True, exist_ok=True)
    new, saved, ncuts = [], 0.0, 0
    for t in man:
        wav = Path(t['wav'])
        if not wav.exists():
            wav = Path(a.manifest).resolve().parent / wav.name
        samples, rate = read(wav)
        res, cuts = tighten(samples, rate, fps, ana['turns'][t['id']]['pauses'], a.min_ms, a.target_ms, a.fade_ms)
        dest = out_dir / (t['id'] + '.wav')
        write(dest, res, rate)
        removed = (len(samples) - len(res)) / float(rate)
        e = dict(t)
        e['seconds'] = round(len(res) / float(rate), 2)
        if t.get('speech_seconds') is not None:
            e['speech_seconds'] = round(max(0.0, t['speech_seconds'] - removed), 2)
        e['wav'] = 'video/' + str(dest) if not str(dest).startswith('/') and not str(dest).startswith('video/') else str(dest)
        e['sha256'] = hashlib.sha256(dest.read_bytes()).hexdigest()
        e['tightened'] = cuts
        new.append(e); saved += removed; ncuts += len(cuts)
    (out_dir / 'manifest.json').write_text(json.dumps(new, ensure_ascii=False, indent=2), encoding='utf-8')
    print('tightened %d turns: %d cuts, %.1f s removed (pause >= %d ms -> %d ms) -> %s' % (len(new), ncuts, saved, a.min_ms, a.target_ms, out_dir))
    return 0


if __name__ == '__main__':
    sys.exit(main())
