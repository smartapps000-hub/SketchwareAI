"""Audio analysis for the rivalry/tutorial episodes. Standard library only (wave, struct, array).

Reads the per-turn WAVs listed in a Gemini skit manifest (`node scripts/gemini-api.mjs skit ...` writes it) and measures what the
edit needs, from the real samples and nothing else:

  * duration, speech span (first / last frame above the speech threshold), leading and trailing silence
  * an RMS envelope at the video frame rate (0..1, normalised per turn), used to drive mouths and level bars
  * one mouth-shape letter per frame (amplitude + zero-crossing rate; not a phoneme alignment) for the layered 2D rigs
  * pauses inside the speech (>= --pause-ms of silence), used to snap caption phrase boundaries

    python3 analyze.py video/out/tts-v2/christian/manifest.json --fps 60 --out video/out/tts-v2/christian/analysis.json

This is a signal analysis, not a transcript: it does not say what was spoken (use `gemini-api.mjs verify` for that).
"""
import argparse, array, json, math, sys, wave
from pathlib import Path


def read_wav(path):
    with wave.open(str(path), 'rb') as w:
        ch, width, rate, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        raw = w.readframes(n)
    if width != 2:
        raise ValueError('%s: only 16-bit PCM is supported (got %d-bit)' % (path, width * 8))
    a = array.array('h'); a.frombytes(raw)
    if sys.byteorder == 'big':
        a.byteswap()
    if ch > 1:  # mix down
        a = array.array('h', [int(sum(a[i:i + ch]) / ch) for i in range(0, len(a) - ch + 1, ch)])
    return a, rate


def rms_frames(samples, rate, fps):
    """RMS (0..1 of full scale) for every video frame, the last partial frame included."""
    per = rate / fps
    n = int(math.ceil(len(samples) / per))
    out = []
    for f in range(n):
        lo, hi = int(round(f * per)), min(len(samples), int(round((f + 1) * per)))
        seg = samples[lo:hi]
        if not seg:
            out.append(0.0); continue
        s = 0
        for v in seg:
            s += v * v
        out.append(math.sqrt(s / len(seg)) / 32768.0)
    return out


def zcr_frames(samples, rate, fps):
    """Zero-crossing rate (crossings per sample, 0..0.5) for every video frame: high for hissing consonants, low for open vowels."""
    per = rate / fps
    n = int(math.ceil(len(samples) / per))
    out = []
    for f in range(n):
        lo, hi = int(round(f * per)), min(len(samples), int(round((f + 1) * per)))
        seg = samples[lo:hi]
        if len(seg) < 2:
            out.append(0.0); continue
        c = 0
        for i in range(1, len(seg)):
            if (seg[i - 1] < 0) != (seg[i] < 0):
                c += 1
        out.append(c / (len(seg) - 1))
    return out


VISEME_CODES = {'r': 'rest', 'm': 'mbp', 'a': 'aa', 'o': 'oo', 'e': 'ee', 'f': 'fv'}


def visemes(norm, zcr, loud, fps, min_hold_ms=50):
    """One mouth-shape letter per video frame (r rest, m closed lips, a open, o round, e wide, f teeth-on-lip). It is derived from the
    loudness and the zero-crossing rate of that frame only: an amplitude-based mouth for the layered 2D rigs, NOT a phoneme alignment
    (no claim of lip-sync accuracy). Runs shorter than min_hold_ms are merged into their neighbour so the mouth does not flicker."""
    live = sorted(lv for lv, on in zip(norm, loud) if on)
    # level thresholds are ranks inside THIS take (a quiet speaker still opens the mouth): bottom third closed, top third open
    lo_t = live[len(live) // 3] if live else 0.0
    hi_t = live[(2 * len(live)) // 3] if live else 1.0
    raw = []
    for lv, z, on in zip(norm, zcr, loud):
        if not on:
            raw.append('r'); continue
        if z > 0.16:
            raw.append('f' if lv < hi_t else 'e')
        elif lv < lo_t:
            raw.append('m')
        elif lv >= hi_t:
            raw.append('a')
        else:
            raw.append('o' if z < 0.06 else 'e')
    hold = max(1, int(round(min_hold_ms / 1000.0 * fps)))
    out, i = list(raw), 0
    while i < len(out):
        j = i
        while j + 1 < len(out) and out[j + 1] == out[i]:
            j += 1
        if (j - i + 1) < hold and i > 0 and out[i] != 'r':
            for k in range(i, j + 1):
                out[k] = out[i - 1]
        i = j + 1
    return ''.join(out)


def db(x):
    return -120.0 if x <= 1e-6 else 20 * math.log10(x)


def analyse(samples, rate, fps, speech_db=-42.0, pause_ms=180):
    env = rms_frames(samples, rate, fps)
    zc = zcr_frames(samples, rate, fps)
    loud = [db(v) > speech_db for v in env]
    first = next((i for i, v in enumerate(loud) if v), None)
    last = next((len(loud) - 1 - i for i, v in enumerate(reversed(loud)) if v), None)
    dur = len(samples) / rate
    if first is None:
        return {'seconds': round(dur, 3), 'speech': None, 'envelope': [0.0] * len(env), 'pauses': [], 'fps': fps, 'mouth': 'r' * len(env)}
    # pauses = runs of quiet frames strictly inside the speech span, long enough to be a real pause
    min_run = max(1, int(round(pause_ms / 1000.0 * fps)))
    pauses, run = [], 0
    for i in range(first, last + 1):
        if not loud[i]:
            run += 1
        else:
            if run >= min_run:
                pauses.append({'start_frame': i - run, 'end_frame': i, 'ms': round(run * 1000.0 / fps)})
            run = 0
    peak = max(env[first:last + 1]) or 1.0
    norm = [round(min(1.0, v / peak), 3) for v in env]
    return {
        'seconds': round(dur, 3), 'fps': fps,
        'speech': {'first_frame': first, 'last_frame': last,
                   'start_s': round(first / fps, 3), 'end_s': round((last + 1) / fps, 3),
                   'lead_ms': round(first * 1000.0 / fps), 'tail_ms': round((len(env) - 1 - last) * 1000.0 / fps)},
        'pauses': pauses, 'peak_db': round(db(peak), 1), 'envelope': norm,
        'mouth': visemes(norm, zc, loud, fps), 'mouth_note': 'amplitude + zero-crossing mouth shapes, not a phoneme alignment',
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('manifest')
    ap.add_argument('--fps', type=int, default=60)
    ap.add_argument('--out', default=None)
    ap.add_argument('--speech-db', type=float, default=-42.0)
    ap.add_argument('--pause-ms', type=int, default=180)
    a = ap.parse_args(argv)
    man = json.loads(Path(a.manifest).read_text(encoding='utf-8'))
    base = Path(a.manifest).resolve().parent
    result = {'fps': a.fps, 'turns': {}}
    for t in man:
        wav = Path(t['wav'])
        if not wav.is_absolute() and not wav.exists():
            wav = base / wav.name
        samples, rate = read_wav(wav)
        res = analyse(samples, rate, a.fps, a.speech_db, a.pause_ms)
        res['wav'] = t['wav']
        result['turns'][t['id']] = res
    out = Path(a.out) if a.out else base / 'analysis.json'
    out.write_text(json.dumps(result, separators=(',', ':')), encoding='utf-8')
    total = sum(r['seconds'] for r in result['turns'].values())
    print('analysed %d turns, %.1f s of audio -> %s' % (len(result['turns']), total, out))
    return 0


if __name__ == '__main__':
    sys.exit(main())
