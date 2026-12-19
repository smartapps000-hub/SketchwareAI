"""BGM + accent-SFX mix for the rivalry episodes (needs numpy and ffmpeg; the rest of the pipeline is standard library only).

The voice track (episode-voice.wav, already mastered) stays untouched. This module adds
  * one Navarasa BGM bed per rasa (tracks from sfx-manifest.json `_bgm`, cleared files only: NEVER generated or synthesised),
    starting `pre_rise_ms` (1.0 s) before the scene it belongs to, cross-fading into the next bed in the same second,
  * speech ducking to 2 % (tutorial lines, REGULAR_ANCHOR) / 3 % (emotional lines) of the normalised track, 5 % between lines, and a
    stronger swell (`peak`) inside the 0.4-1.0 s punch gap that follows a change of rasa, then back down to the speech level,
  * the accent sounds of the cue plan (tap click, record scratch, rim shot, error tick, chime, low pulse) from CC0 files that pass
    engine.license_gate,
and writes episode-mix.wav (48 kHz stereo, peak-limited) plus a plain report of what was placed and the measured level offsets.
The gain model (`level_for`, `speech_weight`) is mirrored in engine/autodynamic/audioProfile.ts; a golden table checks both.
"""
import json, math, subprocess
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
RATE = 48000
CONTROL_HZ = 200
SPEECH_KIND = {'REGULAR_ANCHOR': 'tutorial', 'REGULAR_ORIGINAL': 'tutorial'}


def load_profile(path=None):
    return json.loads(Path(path or HERE / 'audio-profile.json').read_text(encoding='utf-8'))


def smoothstep(v):
    t = min(1.0, max(0.0, v))
    return t * t * (3 - 2 * t)


def speech_weight(spans, t, attack_s, release_s):
    """0..1 weight of speech at time t: 1 inside a span, rising over attack_s before it and falling over release_s after it (smoothstep)."""
    w, kind = 0.0, None
    for s, e, k in spans:
        if s <= t < e:
            v = 1.0
        elif t < s:
            v = smoothstep(1 - (s - t) / attack_s)
        else:
            v = smoothstep(1 - (t - e) / release_s)
        if v > w:
            w, kind = v, k
    return w, kind


def level_for(profile, w, kind, punch):
    """The BGM gain for a speech weight `w` (0..1) of a line of `kind` ('tutorial' / 'emotional'), inside a punch gap or not."""
    base = profile['peak'] if punch else profile['gap']
    target = profile['speech'][kind or 'emotional']
    return base + (target - base) * w


def kind_of(tag):
    return SPEECH_KIND.get(tag, 'emotional')


def speech_spans(asm):
    fps = asm['fps']
    out = []
    for sc in asm['scenes']:
        for t in sc['turns']:
            out.append((t['speech_start_f'] / fps, (t['speech_end_f'] + 1) / fps, kind_of(t['emotion_tag'])))
    out.sort()
    return out


def punch_windows(asm, profile, spans):
    """Silent gaps between two spoken lines that sit on a scene boundary with a change of rasa and last min..max ms (a longer hold: its last max ms)."""
    fps, lo, hi = asm['fps'], profile['punch_gap_ms']['min'] / 1000.0, profile['punch_gap_ms']['max'] / 1000.0
    wins, prev = [], None
    for sc in asm['scenes']:
        r = (sc.get('stage') or {}).get('rasa')
        if prev is not None and r and r != prev[0]:
            before = [e for s, e, k in spans if e <= sc['start_f'] / fps + 0.05]
            after = [s for s, e, k in spans if s >= sc['start_f'] / fps - 0.05]
            if before and after:
                a, b = max(before), min(after)
                if lo <= b - a <= hi + 0.25:
                    wins.append((a, b))
                elif b - a > hi + 0.25:
                    wins.append((b - hi, b))   # a long silent hold: the elevation sits in the last second before the new scene's first line
        if r:
            prev = (r, sc['id'])
    return wins


def bed_segments(asm, manifest_bgm):
    """[{rasa, start_s, end_s}] one per run of scenes with the same BED rasa; a sting rasa (a few seconds long) never starts a bed:
    the bed before it simply continues."""
    fps = asm['fps']
    tracks = manifest_bgm['tracks']
    segs = []
    for sc in asm['scenes']:
        r = (sc.get('stage') or {}).get('rasa')
        if not r or r not in tracks or tracks[r].get('kind') == 'sting':
            r = segs[-1]['rasa'] if segs else None
            if not r:
                continue
        a, b = sc['start_f'] / fps, sc['end_f'] / fps
        if segs and segs[-1]['rasa'] == r:
            segs[-1]['end_s'] = b
        else:
            segs.append({'rasa': r, 'start_s': a, 'end_s': b})
    return segs


def decode(path, rate=RATE):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(rate), '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).copy()


def normalise(x, rms_dbfs):
    r = float(np.sqrt(np.mean(np.square(x)))) or 1e-9
    return x * (10 ** (rms_dbfs / 20.0) / r)


def tile_to(x, n, xfade=int(1.5 * RATE)):
    """Loop x to n samples with an equal-power cross-fade at each join."""
    if len(x) >= n:
        return x[:n]
    xfade = min(xfade, len(x) // 3)
    out = x.copy()
    fi = np.sin(np.linspace(0, math.pi / 2, xfade))[:, None]
    fo = np.cos(np.linspace(0, math.pi / 2, xfade))[:, None]
    while len(out) < n:
        out = np.concatenate([out[:-xfade], out[-xfade:] * fo + x[:xfade] * fi, x[xfade:]])
    return out[:n]


def control_curve(profile, spans, punches, total_s):
    """BGM gain at CONTROL_HZ over the whole episode (no fade-in / out of the beds here)."""
    n = int(total_s * CONTROL_HZ) + 2
    g = np.empty(n, dtype=np.float64)
    atk, rel = profile['attack_ms'] / 1000.0, profile['release_ms'] / 1000.0
    for i in range(n):
        t = i / CONTROL_HZ
        w, k = speech_weight(spans, t, atk, rel)
        pun = any(a <= t < b for a, b in punches)
        g[i] = level_for(profile, w, k, pun)
    return g


def place(buf, clip, start_s, gain):
    o = int(round(start_s * RATE))
    if o >= len(buf):
        return
    if o < 0:
        clip = clip[-o:]; o = 0
    m = min(len(clip), len(buf) - o)
    buf[o:o + m] += clip[:m] * gain


def render(asm, voice_wav, out_wav, manifest, bgm_root, sfx_cues, profile=None, license_gate_ok=None):
    """Write out_wav. `sfx_cues` = [{'time_s', 'asset' (path), 'duration_s', 'cue_id'}] already gated. Returns the report dict."""
    profile = profile or load_profile()
    total_s = asm['total_frames'] / asm['fps']
    voice = decode(voice_wav)
    n = max(len(voice), int(total_s * RATE))
    mix = np.zeros((n, 2), dtype=np.float32)
    mix[:len(voice)] += voice
    spans = speech_spans(asm)
    punches = punch_windows(asm, profile, spans)
    curve = control_curve(profile, spans, punches, n / RATE)
    tgrid = np.arange(n) / RATE
    gain_full = np.interp(tgrid, np.arange(len(curve)) / CONTROL_HZ, curve).astype(np.float32)
    bgm = manifest['_bgm']
    segs = bed_segments(asm, bgm)
    pre = profile['pre_rise_ms'] / 1000.0
    bed = np.zeros((n, 2), dtype=np.float32)
    placed = []
    for k, sg in enumerate(segs):
        tr = bgm['tracks'][sg['rasa']]
        path = Path(bgm_root) / tr['file']
        if not path.is_file():
            placed.append({'rasa': sg['rasa'], 'skipped': 'file missing: %s' % tr['file']}); continue
        a = max(0.0, sg['start_s'] - (pre if k else 0.0))
        b = min(total_s, sg['end_s'] + (pre if k + 1 < len(segs) else 0.0))
        i0, i1 = int(a * RATE), int(b * RATE)
        x = normalise(tile_to(decode(path), i1 - i0), profile['track_rms_dbfs'])
        env = np.ones(i1 - i0, dtype=np.float32)
        f_in = int((pre if k else 0.6) * RATE)
        f_out = int((pre if k + 1 < len(segs) else 2.0) * RATE)
        if f_in:
            env[:f_in] *= np.sin(np.linspace(0, math.pi / 2, min(f_in, len(env))))[:len(env)].astype(np.float32)
        if f_out:
            env[-f_out:] *= np.cos(np.linspace(0, math.pi / 2, min(f_out, len(env)))).astype(np.float32)[-min(f_out, len(env)):]
        bed[i0:i1] += x[:i1 - i0] * (env * gain_full[i0:i1])[:, None]
        placed.append({'rasa': sg['rasa'], 'title': tr['title'], 'start_s': round(a, 2), 'end_s': round(b, 2), 'sha256': tr['sha256'][:12],
                       'human_license_review': bool(tr.get('human_license_review'))})
    mix += bed
    stings = []
    for sc in asm['scenes']:
        r = (sc.get('stage') or {}).get('rasa')
        tr = bgm['tracks'].get(r) if r else None
        if (sc.get('stage') or {}).get('no_sting'):   # v2.0.0: a scene may switch its sting off (the 'Lose' sound at 00:54 read as a laugh)
            continue
        if tr and tr.get('kind') == 'sting' and (Path(bgm_root) / tr['file']).is_file():
            clip = normalise(decode(Path(bgm_root) / tr['file']), profile['track_rms_dbfs'])
            t0 = sc['start_f'] / asm['fps'] - 0.15
            place(mix, clip, t0, profile['sting_gain'])
            stings.append({'rasa': r, 'scene': sc['id'], 'time_s': round(t0, 2)})
    sfx = []
    for c in sfx_cues:
        if not c.get('asset'):
            continue
        clip = decode(c['asset'])
        d = c.get('duration_s')
        if d:
            clip = clip[:int(d * RATE)]
            if len(clip) > 200:
                clip[-200:] *= np.linspace(1, 0, 200)[:, None].astype(np.float32)
        place(mix, clip, c['time_s'], profile['sfx_gain'])
        sfx.append({'cue': c['cue_id'], 'time_s': round(c['time_s'], 3)})
    peak = float(np.max(np.abs(mix))) or 1.0
    scale = min(1.0, profile['limiter_peak'] / peak)
    pcm = (np.clip(mix * scale, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(str(out_wav), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(pcm.tobytes())
    # offsets for the report: BGM bed level vs the voice while somebody speaks (RMS in dB)
    sp = np.zeros(n, dtype=bool)
    for s, e, _ in spans:
        sp[int(s * RATE):int(e * RATE)] = True
    def rms_db(x, m):
        v = float(np.sqrt(np.mean(np.square(x[m])))) if m.any() else 0.0
        return round(20 * math.log10(v), 1) if v > 1e-9 else -120.0
    return {'beds': placed, 'stings': stings, 'sfx': sfx, 'punch_windows': [[round(a, 2), round(b, 2)] for a, b in punches],
            'limiter_scale': round(scale, 3), 'peak_before_limit': round(peak, 3),
            'voice_rms_db_in_speech': rms_db(voice, sp[:len(voice)]), 'bed_rms_db_in_speech': rms_db(bed, sp),
            'bed_rms_db_in_gaps': rms_db(bed, ~sp), 'profile_version': profile['version']}
