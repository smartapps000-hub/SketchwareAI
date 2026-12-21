#!/usr/bin/env python3
"""v2 sound for the 10 s sensory hook: soft, cohesive, REAL CC0 recordings only (zero synthesized cues).

  python3 -I scripts/calendar-hook-audio-v2.py <fs dir (raw/*.mp3 + fetched*.json)> <lift_log.csv> <hookTimeline.json> <out dir>

Why v1 sounded harsh (owner's audit): dry, bright, un-EQ'd single hits (paper source centroid 7.8 kHz, glass clink 3.2 kHz, latch 3.0 kHz, chime 2.8 kHz,
card riffle 6.8 kHz) stacked on silence. v2 puts ONE continuous warm air bed under everything, low-passes every paper / glass / air cue (<= 1.8-3.2 kHz), uses
tiny rounded pops for the badges, a muted tap, a smooth accelerating glide instead of the card riffle, and a repitched-tom low thump + soft sheen tail.

What may happen to a recording here: cut a window, fade it, filter (high / low-pass), re-pitch it by a plain varispeed (a sampler's playback rate), add a
short early-reflection room (a few delayed copies of the SAME recording, no noise), scale its level, and shape its gain with a curve taken from the
picture (the sheets' angular speed in lift_log.csv, the frames of hookTimeline.json). Nothing is generated: no oscillator, no noise source.
Level convention: every cue is peak-normalised AFTER its filter to 0 dBFS, then `gain_db` is applied (so gain_db = that cue's peak level in the pre-master
mix); the master is ONE linear gain that brings the mix to the loudness target, then a true-peak limiter. Nobody has listened: levels are machine-measured.
"""
import hashlib, json, re, subprocess, sys, csv
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

FS, LIFT, TLJ, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]); OUT.mkdir(parents=True, exist_ok=True)
SR, FPS, DUR = 48000, 30, 10.0
N = int(SR * DUR)
TARGET_LUFS = -15.5
TL = json.loads(TLJ.read_text())
META = {}
for f in ('fetched.json', 'fetched2.json'):
    META.update({int(k): v for k, v in json.loads((FS / f).read_text()).items()})
META[333428] = dict(id=333428, user='brandondelehoy', title='UI Series: Hollow pop by brandondelehoy', page='https://freesound.org/people/brandondelehoy/sounds/333428/',
                    preview='https://cdn.freesound.org/previews/333/333428_4682121-hq.mp3', cc0_on_page=True, licence_links=['creativecommons.org/publicdomain/zero/1.0'])
_h = (FS / 'raw' / '333428.mp3').read_bytes()
META[333428].update(sha256=hashlib.sha256(_h).hexdigest(), bytes=len(_h), preview_dur_s=round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(FS / 'raw' / '333428.mp3')], capture_output=True, text=True).stdout.strip()), 3))
db = lambda x: 10 ** (x / 20)
def fr(f): return f / FPS
def title(sid): return META[sid]['title'].rsplit(' by ', 1)[0]

def load(sid):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(FS / 'raw' / f'{sid}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def cut(x, start, dur): return x[int(start * SR): int((start + dur) * SR)].copy()
def norm(x, peak=1.0): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def fades(x, fin, fout):
    a, b = max(1, int(fin * SR)), max(1, int(fout * SR)); x = x.copy()
    x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.linspace(0, 1, a)))[:, None]; x[-b:] *= (0.5 + 0.5 * np.cos(np.pi * np.linspace(0, 1, b)))[:, None]; return x
def lp(x, fc, order=4): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x, axis=0)
def varispeed(x, r0, r1, dur_out):
    """sampler-style playback-rate change: the source is read at rate r0 -> r1 (1.0 = original speed and pitch) for dur_out seconds"""
    n = int(dur_out * SR); r = r0 + (r1 - r0) * (np.arange(n) / max(1, n - 1)); idx = np.cumsum(r) - r[0]
    ok = idx < len(x) - 1
    out = np.zeros((n, 2)); i0 = np.clip(idx.astype(int), 0, len(x) - 2); fr_ = (idx - i0)[:, None]
    out = x[i0] * (1 - fr_) + x[i0 + 1] * fr_
    out[~ok] = 0; return out
def early_room(x, taps=((0.011, 0.35), (0.023, 0.25), (0.037, 0.16), (0.053, 0.10)), tail_lp=1800):
    """a few delayed copies of the same recording (<= 60 ms), low-passed: a small soft room, no noise"""
    pad = int(0.07 * SR); y = np.concatenate([x, np.zeros((pad, 2))])
    out = y.copy()
    for d, g in taps: k = int(d * SR); out[k:] += g * y[:len(y) - k]
    return lp(out, tail_lp, 2)
def onset(x, thr_db=-24):
    e = np.abs(x).max(axis=1); return int(np.argmax(e > e.max() * db(thr_db)))
def peak_at(x, win=0.02):
    n = int(win * SR); e = np.sqrt(np.convolve((x ** 2).mean(axis=1), np.ones(n) / n, 'same')); return int(np.argmax(e))
def loop_to(x, n, xf=0.12):
    xf = int(xf * SR); out = x.copy()
    while len(out) < n + SR:
        out = np.concatenate([out[:-xf], out[-xf:] * np.linspace(1, 0, xf)[:, None] + x[:xf] * np.linspace(0, 1, xf)[:, None], x[xf:]])
    return out[:n]

mix = np.zeros((N, 2)); cues = []; used = {}; smix = {k: np.zeros((N, 2)) for k in ('bed', 'paper', 'ui', 'hit')}
def put(x, t0, gain_db, cue, sids, why, eq, reverb='none', varisp='none', fin=0.002, fout=0.03, align='start', window=None, stem='ui', frame_visual=None, min_t=None, norm_first=True):
    """x: the processed cut (peak-normalised here after filtering unless norm_first is False); t0: seconds of the picture event; align shifts the cut so that
    its first audible sample ('onset', -24 dB under its own peak) or its loudest point ('peak') lands on t0. min_t: nothing may sound before this time."""
    sids = [sids] if isinstance(sids, int) else list(sids)
    x = fades(x, fin, fout)
    if norm_first: x = norm(x)
    x = x * db(gain_db)
    off = {'start': 0, 'onset': onset(x), 'peak': peak_at(x)}[align]
    i0 = int(round(t0 * SR)) - off
    if min_t is not None and i0 < int(round(min_t * SR)):
        cutn = int(round(min_t * SR)) - i0; x = x[cutn:]; i0 += cutn; off = max(0, off - cutn)
    i0c = max(0, i0)
    if i0 < 0: x = x[-i0:]
    j1 = min(N, i0c + len(x))
    if i0c < N: mix[i0c:j1] += x[:j1 - i0c]; smix[stem][i0c:j1] += x[:j1 - i0c]
    for s in sids: used[s] = True
    cues.append(dict(t=round(i0c / SR + off / SR, 4), frame=round((i0c + off) / SR * FPS, 2), start_s=round(i0c / SR, 4), dur_s=round(len(x) / SR, 3), gain_db=gain_db, cue=cue,
                     source_id=sids if len(sids) > 1 else sids[0], source=' + '.join(f"{title(s)} ({META[s]['user']}, Freesound {s}, CC0)" for s in sids),
                     eq_filter=eq, reverb=reverb, varispeed=varisp, gated_by=why, synthesized=False, window_s=window, stem=stem, visual_frame=frame_visual,
                     sound_not_before_visual=(frame_visual is None) or (i0c / SR + off / SR >= frame_visual / FPS - 0.0005)))

# ---------------------------------------------------------------- the picture's own curves (lift_log.csv, per frame)
rows = list(csv.DictReader(open(LIFT)))
col = lambda k: np.array([float(r[k]) for r in rows])
jan, feb, mar = col('front_chord_centre_deg'), col('feb_chord_deg'), col('mar_chord_deg')
tfr = (np.arange(len(jan)) + 0.5) / FPS
t_axis = np.arange(N) / SR
def curve(v): return np.interp(t_axis, tfr, v)
def smooth(v, w=5): return np.convolve(v, np.hanning(w) / np.hanning(w).sum(), mode='same')
def omega(v): return smooth(np.abs(np.gradient(v, 1 / FPS)), 5)
def gust(t, c, rise, hold=0.3, fall=1.15):
    h2 = hold / 2; dt = t - c
    return np.where(np.abs(dt) <= h2, 1.0, np.where(dt < -h2, np.where(-h2 - dt >= rise, 0.0, 0.5 * (1 + np.cos(np.pi * (-h2 - dt) / rise))), np.where(dt - h2 >= fall, 0.0, 0.5 * (1 + np.cos(np.pi * (dt - h2) / fall)))))
SHOT4 = TL['shots'][3][0] / FPS
drive_log = np.clip(0.6 * curve(jan) / 26.4 + 0.25 * curve(feb) / 13.5 + 0.15 * curve(mar) / 7.5, 0, 1)
# the sheets leave the picture at the whip-pan: after that the same 2.17 s breathing goes on (gusts 6.34 s from the log, 8.51 s added) so the bed keeps pulsing
drive = np.where(t_axis < SHOT4, drive_log, np.maximum(drive_log, 0.85 * gust(t_axis, 8.51, 0.72)))
drive = np.convolve(drive, np.hanning(int(0.12 * SR)) / np.hanning(int(0.12 * SR)).sum(), mode='same')
s0, s1 = TL['silence'][0] / FPS, TL['silence'][1] / FPS            # 9.18 .. 9.36
t_lock = TL['lock'] / FPS                                           # 9.3667

# ---------------------------------------------------------------- 1. continuous warm air bed 0 .. 9.18 s (low-pass <= 900 Hz, -26 .. -22 dB pulsing with the gusts)
room = norm(lp(hp(cut(load(393574), 6.0, 10.0), 28, 2), 700, 4))                               # Room Tone, Soft Ventilation: steady warm hush
breeze = norm(lp(hp(loop_to(cut(load(181251), 0.5, 8.4), int(10.4 * SR)), 28, 2), 900, 4))   # a gentle breeze, wind 2 (the file's loud gust at 9-11 s is not used)
bed_src = norm(0.55 * room[:N] + 0.45 * breeze[:N])
bed_db = -26.0 + 4.0 * drive                                                                  # -26 dB at rest, -22 dB at the top of a gust
bed_env = db(bed_db - (-22.0))                                                                # relative to the -22 dB peak level applied below
fade_in = np.clip(t_axis / 0.02, 0, 1)
fade_out = np.where(t_axis < s0 - 0.32, 1.0, np.clip((s0 - t_axis) / 0.32, 0, 1))             # eases into the micro-silence
fade_out = 0.5 - 0.5 * np.cos(np.pi * fade_out)
put(bed_src * (bed_env * fade_in * fade_out)[:, None], 0.0, -22.0, 'air_bed', [393574, 181251],
    'continuous: level = -26 dB + 4 dB x drive (0.6 x Jan + 0.25 x Feb + 0.15 x Mar chord, lift_log.csv; 2.17 s gusts), eases out into the micro-silence from 8.86 s',
    'high-pass 28 Hz; room tone low-pass 700 Hz, breeze low-pass 900 Hz (4th order), mixed 55 / 45', fin=0.0, fout=0.0, stem='bed', window='room tone 6-16 s; breeze 0.5-8.9 s looped', frame_visual=0, norm_first=False)

# ---------------------------------------------------------------- 2. soft paper glides in shots 1-3, strictly on the sheets' angular speed (Jan, Feb, Mar)
src = load(560352)
for nm, v, w0, base_db in (('jan', jan, 0.25, -24.0), ('feb', feb, 0.7, -25.0), ('mar', mar, 1.15, -26.0)):
    g = norm(lp(hp(cut(src, w0, 1.7), 250, 2), 2200, 4))
    bed_loop = loop_to(g, N, 0.12)
    sp = omega(v); sp = sp / sp[: int(TL['shots'][2][1])].max()
    sp_t = np.clip(curve(sp), 0, 1)
    sp_t = np.convolve(sp_t, np.hanning(int(0.07 * SR)) / np.hanning(int(0.07 * SR)).sum(), mode='same')
    gate_t = np.clip(sp_t / 0.12, 0, 1) * np.where(t_axis < SHOT4 - 0.15, 1.0, np.clip((SHOT4 + 0.05 - t_axis) / 0.2, 0, 1))
    lvl = db(4.0 * sp_t - 4.0)                                                               # 0 dB at the fastest frame, -4 dB when slow: -24 .. -20 dB for Jan
    put(bed_loop * (gate_t * lvl)[:, None], 0.0, base_db + 4.0, f'paper_glide_{nm}', 560352,
        f'|d chord / dt| of {nm.capitalize()} (lift_log.csv), smoothed 70 ms; silent at rest; level {base_db:.0f} .. {base_db + 4:.0f} dB; ends at the whip-pan', 'high-pass 250 Hz, low-pass 2.2 kHz (4th order)', fin=0, fout=0, stem='paper',
        window=[w0, w0 + 1.7], frame_visual=0, norm_first=False)

# ---------------------------------------------------------------- 3. barely-there airy tick when February shows under the lifting Jan (the old tinny clink is gone)
f_reveal = int(np.argmax(jan[TL['shots'][1][0]:] >= 20.0)) + TL['shots'][1][0]
ring = norm(lp(hp(cut(load(449947), 0.55, 0.9), 500, 2), 2400, 4))
put(ring, fr(f_reveal), -28.0, 'airy_shimmer_tick', 449947, f'Feb reveal: front chord >= 20 deg at frame {f_reveal}', 'high-pass 500 Hz, low-pass 2.4 kHz; only the decayed ring of the chime (0.55 s in), 80 ms fade-in, 0.45 s fade-out (no attack, no metal)',
    fin=0.08, fout=0.45, stem='ui', window=[0.55, 1.45], frame_visual=f_reveal)

# ---------------------------------------------------------------- 4. whip-pan: real soft shirt whoosh, low-passed
wh = norm(lp(hp(cut(load(391448), 0.30, 0.95), 70, 2), 3200, 4))
put(wh, fr((TL['whip'][0] + TL['whip'][1]) / 2), -18.0, 'whip_whoosh', 391448, f'whip-pan translate (frames {TL["whip"][0]}-{TL["whip"][1]}); the swish peaks mid-pan', 'high-pass 70 Hz, low-pass 3.2 kHz (4th order)',
    align='peak', fin=0.08, fout=0.28, stem='hit', window=[0.30, 1.25], frame_visual=TL['whip'][0], min_t=fr(TL['whip'][0]))

# ---------------------------------------------------------------- 5. three tiny rounded bubble pops on the badges: <= 1.8 kHz body, 60 ms room tail, -24 dB
pop = cut(load(333428), 0.0, 0.34)
for i, (rate, b) in enumerate(zip((1.0, 1.07, 0.93), TL['badges'])):
    p = varispeed(pop, rate, rate, 0.34 / rate)
    p = early_room(norm(lp(hp(p, 90, 2), 1800, 4)))
    put(p, fr(b + 2), -24.0, f'badge_pop_{i + 1}', 333428, f'badge {i + 1} lands, frame {b + 2} (badges 0.133 s apart)', 'high-pass 90 Hz, low-pass 1.8 kHz (4th order)',
        'early reflections at 11 / 23 / 37 / 53 ms (0.35 / 0.25 / 0.16 / 0.10), low-passed 1.8 kHz, tail <= 60 ms', f'playback rate {rate} (pitch x{rate})', align='onset', fin=0.002, fout=0.12, stem='ui', window=[0.0, 0.34], frame_visual=b + 2)

# ---------------------------------------------------------------- 6. phone glides in: a soft air swish, not a spring
ph = norm(lp(hp(cut(load(733891), 0.5, 0.75), 120, 2), 1800, 4))
put(ph, fr((TL['phoneIn'][0] + TL['phoneIn'][1]) / 2), -26.0, 'phone_glide_air', 733891, f'phone slides in (frames {TL["phoneIn"][0]}-{TL["phoneIn"][1]})', 'high-pass 120 Hz, low-pass 1.8 kHz (4th order)',
    align='peak', fin=0.12, fout=0.3, stem='ui', window=[0.5, 1.25], frame_visual=TL['phoneIn'][0], min_t=fr(TL['phoneIn'][0]))

# ---------------------------------------------------------------- 7. the finger-tap on PixelLab's Layers icon: real muted tap, -22 dB
tp = norm(lp(hp(cut(load(496456), 0.84, 0.30), 60, 2), 1800, 4))
put(tp, fr(TL['tap']), -22.0, 'finger_tap_muted', 496456, f'tap ring on the Layers icon, frame {TL["tap"]}', 'high-pass 60 Hz, low-pass 1.8 kHz (4th order)', align='onset', fin=0.002, fout=0.1, stem='ui', window=[0.84, 1.14], frame_visual=TL['tap'])

# ---------------------------------------------------------------- 8. zoom-through + diagonal satin sheen: a silky air sweep, -24 dB (the old 8.0 s bell ping is gone)
sheen_mid = (TL['sheen'][0] + TL['sheen'][1]) / 2
sw = norm(lp(hp(cut(load(391448), 9.55, 0.95), 120, 2), 2400, 4))
put(sw, fr(sheen_mid), -24.0, 'satin_sheen_sweep', 391448, f'zoom-through and the diagonal sheen band (frames {TL["sheen"][0]}-{TL["sheen"][1]}), peak mid-sheen', 'high-pass 120 Hz, low-pass 2.4 kHz (4th order)',
    align='peak', fin=0.18, fout=0.3, stem='ui', window=[9.55, 10.5], frame_visual=TL['zoom'][0], min_t=fr(TL['zoom'][0]))

# ---------------------------------------------------------------- 9. 12-sheet cascade: a smooth accelerating satin deck-glide / fan whoosh (replaces the card riffle), into the micro-silence
c0, c1 = fr(TL['cascadeLaunch'][0]), s0 - 0.015
cd = c1 - c0
glide = varispeed(norm(lp(hp(cut(load(560352), 0.25, 1.9), 200, 2), 2800, 4)), 0.85, 1.7, cd)
k = np.linspace(0, 1, len(glide))
env = (np.sin(np.pi * np.clip(k / 0.9, 0, 1) ** 1.6 * 0.5) ** 2) * np.where(k > 0.8, 0.5 + 0.5 * np.cos(np.pi * np.clip((k - 0.8) / 0.2, 0, 1)), 1.0)
env = np.clip(env, 0, 1) * (0.25 + 0.75 * k ** 1.2)
put(glide * env[:, None], c0, -20.0, 'cascade_satin_glide', 560352, f'sheets 1-12 swing out (frames {TL["cascadeLaunch"][0]}-{TL["silence"][0]:.0f}); gain rises with the launch rate and fades to zero 15 ms before the silence', 'high-pass 200 Hz, low-pass 2.8 kHz (4th order)',
    varisp='playback rate 0.85 -> 1.7 over the cue (accelerating)', fin=0.0, fout=0.0, align='start', stem='paper', window=[0.25, 2.15], frame_visual=TL['cascadeLaunch'][0], norm_first=False)
fan = norm(lp(hp(cut(load(391448), 0.30, 0.85), 100, 2), 2800, 4))
put(fan, c0 + 0.34, -26.0, 'cascade_fan_air', 391448, 'a gentle fan of air under the glide', 'high-pass 100 Hz, low-pass 2.8 kHz (4th order)', align='peak', fin=0.1, fout=0.25, stem='paper', window=[0.30, 1.15], frame_visual=TL['cascadeLaunch'][0], min_t=c0)

# ---------------------------------------------------------------- 10. the punch lock (frame 281): warm low thump 45-120 Hz at -14 dB + soft glass sheen tail + the air coming back, carried to 10.00 s
tom_full = load(687925)
thump = varispeed(cut(tom_full, 0.0, 2.0), 1.8, 1.8, 1.1)                                       # the tom's 25-40 Hz ring becomes a 45-70 Hz boom, its hit 72-144 Hz
thump = norm(lp(hp(thump, 45, 4), 120, 4))
put(thump, t_lock, -14.0, 'lock_thump_low', 687925, f'punch lock, frame {TL["lock"]}', 'band-pass 45-120 Hz (4th-order high-pass 45 Hz + low-pass 120 Hz)', varisp='playback rate 1.8 (pitch x1.8, 1.1 s of the tom)',
    align='onset', fin=0.0015, fout=0.18, stem='hit', window=[0.0, 2.0], frame_visual=TL['lock'], min_t=t_lock)
knock = norm(lp(hp(cut(tom_full, 0.0, 0.16), 45, 2), 320, 4))
put(knock, t_lock, -26.0, 'lock_body_knock', 687925, f'the first 0.16 s of the tom, so the hit still reads on a phone speaker, frame {TL["lock"]}', 'high-pass 45 Hz, low-pass 320 Hz', align='onset', fin=0.001, fout=0.07, stem='hit', window=[0.0, 0.16], frame_visual=TL['lock'], min_t=t_lock)
tail = norm(lp(hp(cut(load(449947), 0.6, 0.62), 600, 2), 2200, 4))
put(tail, t_lock + 0.02, -30.0, 'lock_glass_sheen_tail', 449947, 'soft glass sheen after the hit, rings out to the end (frames 281-300)', 'high-pass 600 Hz, low-pass 2.2 kHz; the decayed ring only (0.6 s in), 90 ms fade-in', fin=0.09, fout=0.12, stem='ui', window=[0.6, 1.22], frame_visual=TL['lock'], min_t=t_lock)
tail_air = norm(bed_src)[: int(0.66 * SR)]
put(tail_air, t_lock + 0.03, -27.0, 'lock_air_returns', [393574, 181251], 'the warm air comes back under the hit so the last 0.6 s is never a dead tail', 'same bed as the air bed: room tone low-pass 700 Hz + breeze low-pass 900 Hz', fin=0.12, fout=0.05, stem='bed', window='as the air bed', frame_visual=TL['lock'], min_t=t_lock)

# ---------------------------------------------------------------- the micro-silence (hard gate, 2 ms ramps) then a 40 ms fade at 10.0 s
gate = np.ones(N)
i0, i1 = int(s0 * SR), int(s1 * SR); r = int(0.002 * SR)
gate[i0:i1] = 0; gate[i0 - r:i0] = np.linspace(1, 0, r); gate[i1:i1 + r] = np.linspace(0, 1, r)
gate = np.minimum(gate, np.concatenate([np.ones(N - int(0.04 * SR)), np.linspace(1, 0, int(0.04 * SR))]))
mix *= gate[:, None]

def write_wav(path, x): Path(path).write_bytes(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', '-f', 'wav', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout)
def lufs(path):
    o = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]); LRA = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', o)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])
    return I, LRA, tp
write_wav(OUT / 'hook_premaster.wav', mix)
I0, _, _ = lufs(OUT / 'hook_premaster.wav')
gain = TARGET_LUFS - I0
for attempt in range(5):
    cmd = f'volume={gain:.2f}dB,alimiter=limit=0.80:attack=3:release=80:level=disabled'
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(OUT / 'hook_premaster.wav'), '-af', cmd, '-c:a', 'pcm_s24le', str(OUT / 'hook_master.wav')], check=True)
    I1, LRA1, TP1 = lufs(OUT / 'hook_master.wav')
    if abs(I1 - TARGET_LUFS) < 0.25 and TP1 <= -1.5: break
    gain += (TARGET_LUFS - I1)
stem_lufs = {}
for st, arr in smix.items():
    write_wav(OUT / f'stem_{st}.wav', arr * gate[:, None] * db(gain))
    stem_lufs[st] = round(lufs(OUT / f'stem_{st}.wav')[0], 2)
mw = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(OUT / 'hook_master.wav'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
mm = np.frombuffer(mw, dtype=np.float32).reshape(-1, 2)
gap_peak = float(np.abs(mm[int((s0 + 0.003) * SR): int(s1 * SR)]).max())
_g = np.abs(mm).max(axis=1) > 0
_a0 = int(s0 * SR)
while _a0 < len(mm) and _g[_a0]: _a0 += 1
_a1 = _a0
while _a1 < len(mm) and not _g[_a1]: _a1 += 1
exact_zero_s = [round(_a0 / SR, 4), round(_a1 / SR, 4)]
# limiter work on the thump: premaster peak at the lock vs master peak
j0, j1 = int(t_lock * SR), int((t_lock + 0.25) * SR)
pre = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(OUT / 'hook_premaster.wav'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, dtype=np.float32).reshape(-1, 2)
lim_reduction_db = round(float(20 * np.log10(np.abs(pre[j0:j1]).max() * db(gain) / max(1e-9, np.abs(mm[j0:j1]).max()))), 2)
# brightness: share of the master's energy above 3 kHz, per second (v1 comparison is in the delivery note)
def hf_share(sig):
    X = np.abs(np.fft.rfft(sig.mean(axis=1) * np.hanning(len(sig))))**2; f = np.fft.rfftfreq(len(sig), 1 / SR); return round(float(X[f > 3000].sum() / max(1e-12, X.sum())) * 100, 3)
hf_per_s = [hf_share(mm[i * SR:(i + 1) * SR]) for i in range(10)]
hf_total = hf_share(mm)
spec_centroid = float(((np.fft.rfftfreq(len(mm), 1 / SR) * np.abs(np.fft.rfft(mm.mean(axis=1) * np.hanning(len(mm)))) ** 2).sum()) / (np.abs(np.fft.rfft(mm.mean(axis=1) * np.hanning(len(mm)))) ** 2).sum())
bed_pre = np.array([db(bed_db[int(t * SR)]) for t in (1, 2, 3, 4, 5, 6, 7, 8)])
summary = dict(
    duration_s=DUR, sample_rate=SR, synthesized_cues=0, cue_count=len(cues), sources_used=sorted(used),
    level_convention='each cue is peak-normalised AFTER its filter to 0 dBFS, then gain_db (= its peak level in the pre-master mix); the master = ONE linear gain to the loudness target + a true-peak limiter (limit 0.80 linear = -1.94 dBFS sample peak). The air bed carries its own gain curve (-26 .. -22 dB).',
    loudness_target_lufs=TARGET_LUFS, premaster_lufs=round(I0, 2), master_gain_db=round(gain, 2), master_lufs=I1, master_lra=LRA1, master_true_peak_dbtp=TP1,
    limiter_reduction_on_the_lock_hit_db=lim_reduction_db,
    air_bed_db_range_in_premaster=[round(float(bed_db[: int((s0 - 0.35) * SR)].min()), 2), round(float(bed_db[: int((s0 - 0.35) * SR)].max()), 2)],
    stem_integrated_lufs_at_master_gain=stem_lufs,
    micro_silence_s=[round(s0, 3), round(s1, 3)], micro_silence_peak_in_master_after_2ms_ramp=gap_peak, micro_silence_exact_digital_zero_s=exact_zero_s,
    lock_frame=TL['lock'], lock_time_s=round(t_lock, 4), first_cue_not_before_visual=all(c['sound_not_before_visual'] for c in cues),
    master_energy_above_3khz_percent_total=hf_total, master_energy_above_3khz_percent_per_second=hf_per_s, master_spectral_centroid_hz=round(spec_centroid, 0),
    note='Nobody has listened: machine-measured only. Freesound previews are 128 kbps mp3 (the lossless originals need a login). The thump is a repitched tom (x1.8) band-passed 45-120 Hz, not a purpose-recorded cinema boom.',
)
(OUT / 'sfx_cue_log.json').write_text(json.dumps(dict(summary=summary, cues=sorted(cues, key=lambda c: c['t'])), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o)))
man = []
for sid in sorted(used):
    m = META[sid]
    uses = [c for c in cues if (c['source_id'] == sid or (isinstance(c['source_id'], list) and sid in c['source_id']))]
    man.append(dict(id=sid, title=title(sid), creator=m['user'], page=m['page'], preview_url=m['preview'], licence='CC0 1.0 (the sound page links https://creativecommons.org/publicdomain/zero/1.0/)',
                    licence_checked_on_page=bool(m.get('cc0_on_page')), duration_of_preview_s=m['preview_dur_s'], sha256_preview_mp3=m['sha256'], bytes=m['bytes'], synthesized=False,
                    used_for=sorted({c['cue'] for c in uses}), windows_and_filters=[dict(cue=c['cue'], window_s=c['window_s'], eq_filter=c['eq_filter'], reverb=c['reverb'], varispeed=c['varispeed'], gain_db=c['gain_db']) for c in uses]))
(OUT / 'sfx_manifest.json').write_text(json.dumps(dict(note='Real recordings only. Freesound HQ previews (128 kbps mp3) fetched from the CDN; licence read on each sound page. The lossless originals need a Freesound login and were not used.', sources=man), indent=1, ensure_ascii=False))
print(json.dumps(summary, indent=1))
