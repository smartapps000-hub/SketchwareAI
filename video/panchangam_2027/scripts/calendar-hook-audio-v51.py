#!/usr/bin/env python3
"""v5.1 sound for the 10 s teaser (v5.1: cut-B tick 1.5 dB lower; real CC0 pen-writing recording on the AiTechApp signature, frames 284.4-299.4; callout pops follow the v5.1 callout frames). Base: v5 sound for the 10 s teaser: 3 layers - (1) light CC0 promo groove bed, (2) a quiet devotional touch (real tanpura drone + a bansuri phrase + a real brass ghanta at the lock), (3) crisp SFX.
REAL CC0 recordings only (zero synthesized cues, nothing generated).

  python3 -I scripts/calendar-hook-audio-v4.py <fs dir (raw/*.mp3 + fetched*.json)> <hookTimeline.json> <out dir>

v5 over v4: bansuri + tanpura open at 0.00 s (0.15 s fade-in, both re-tuned by a plain playback rate to the bed: bansuri x0.9828, tanpura x0.9012), the bed ~1.8 dB quieter, the SFX layer ~1.8 dB crisper,
v1's card riffle (Freesound 256508, CC0) is back on the 12 cascade sheets (one flap per sheet, on the sheet's first visible frame, high-shelf -5 dB above 7.5 kHz), faint micro ticks / snaps on the
Shot 4 assembly (real CC0 latch / rubber-band / paper / glass recordings at the pieces' landing frames), the three callout pops retimed.
v4 over v3: bed -3 dB, devotional layer added, lock hit rebalanced for <= 3 dB limiter reduction, out-point fade 0.10 s.
What changed from v2 (owner's audit of v2: "muddy"): the 700-900 Hz low-passed air bed and the 2.2 kHz scraping paper are gone. A music loop (CC0) runs 0 - 9.18 s
time-aligned so its beats sit on the cuts; every cut gets a camera-shutter / page-snap tick + a full-bandwidth micro-whoosh (high-passed only, up to 8-12 kHz);
the soft glass pops, the muted tap and the silky fan sweep stay; 0.18 s of exact digital silence (9.18-9.36 s); the lock is a real cinema boom + a real
impact + a metallic glint, not a repitched tom.
What may happen to a recording: cut a window, fade it, filter, plain varispeed (a sampler's playback rate), a short early-reflection room (delayed copies of
the SAME recording), a gain curve. Level convention: every cue is peak-normalised AFTER its filter to 0 dBFS, then gain_db (= its peak level in the pre-master);
the master = ONE linear gain to the loudness target + a true-peak limiter. Nobody has listened: levels are machine-measured.
"""
import hashlib, json, re, subprocess, sys, csv
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

FS, TLJ, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]); OUT.mkdir(parents=True, exist_ok=True)
SR, FPS, DUR = 48000, 30, 10.0
N = int(SR * DUR)
import os
TARGET_LUFS = float(os.environ.get('TARGET_LUFS', '-15.6'))
ATTACK = float(os.environ.get('ATTACK', '3'))
LIMIT = float(os.environ.get('LIMIT', '0.70'))                         # limiter ceiling (linear). v5: lowered so that the AAC-decoded MP4 stays <= -1.5 dBTP
TL = json.loads(TLJ.read_text())
META = {}
for f in ('fetched.json', 'fetched2.json', 'fetched3.json', 'fetched4.json'):
    META.update({int(k): v for k, v in json.loads((FS / f).read_text()).items()})
META[333428] = dict(id=333428, user='brandondelehoy', title='UI Series: Hollow pop by brandondelehoy', page='https://freesound.org/people/brandondelehoy/sounds/333428/',
                    preview='https://cdn.freesound.org/previews/333/333428_4682121-hq.mp3', cc0_on_page=True, licence_links=['creativecommons.org/publicdomain/zero/1.0'])
_h = (FS / 'raw' / '333428.mp3').read_bytes()
META[333428].update(sha256=hashlib.sha256(_h).hexdigest(), bytes=len(_h), preview_dur_s=round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(FS / 'raw' / '333428.mp3')], capture_output=True, text=True).stdout.strip()), 3))
for _k, _m in META.items():
    if 'user' not in _m: _m['user'] = _m['title'].rsplit(' by ', 1)[-1]
    if not _m.get('page'): _m['page'] = f'https://freesound.org/s/{_k}/'
db = lambda x: 10 ** (x / 20)
def fr(f): return f / FPS
def title(sid): return META[sid]['title'].rsplit(' by ', 1)[0]

def load(sid):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(FS / 'raw' / f'{sid}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def cut(x, start, dur): return x[int(start * SR): int((start + dur) * SR)].copy()
def norm(x, peak=1.0): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def fades(x, fin, fout):
    a, b = max(1, min(len(x), int(fin * SR))), max(1, min(len(x), int(fout * SR))); x = x.copy()      # v5: a fade never longer than the (short, resampled) cue itself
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

mix = np.zeros((N, 2)); cues = []; used = {}; smix = {k: np.zeros((N, 2)) for k in ('bed', 'dev', 'tak', 'paper', 'ui', 'hit')}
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


fr = lambda f: f / FPS
def title(sid): return META[sid]['title'].rsplit(' by ', 1)[0]
def stereo_pan(x, p):
    """constant-power pan, p in [-1 (L) .. +1 (R)]"""
    a = (p + 1) * np.pi / 4; y = x.copy(); y[:, 0] *= np.cos(a) * np.sqrt(2); y[:, 1] *= np.sin(a) * np.sqrt(2); return y
def pan_sweep(x, p0, p1):
    n = len(x); p = np.linspace(p0, p1, n); a = (p + 1) * np.pi / 4; y = x.copy(); y[:, 0] *= np.cos(a) * np.sqrt(2); y[:, 1] *= np.sin(a) * np.sqrt(2); return y
def mono(x): m = x.mean(axis=1, keepdims=True); return np.repeat(m, 2, axis=1)

s0, s1 = TL['silence'][0] / FPS, TL['silence'][1] / FPS            # 9.18 .. 9.36
t_lock = TL['lock'] / FPS                                           # 9.3667
CUT_T = [fr(f) for f in TL['cuts'][1:5]]                            # 0.9 / 1.9 / 2.9 / 3.9 s
t_axis = np.arange(N) / SR

# ---------------------------------------------------------------- 1. the bed: a CC0 corporate-style music loop, beats on the cuts (120 bpm, beat every 0.5000 s, beat phase 0.480 s in the file)
SRC_PHASE, SRC_P = 0.480, 0.5000
OUT_BEAT0 = CUT_T[0] % SRC_P                                          # 0.9 mod 0.5 = 0.4: a beat lands on every cut (0.9, 1.9, 2.9, 3.9) and on 0.4
SRC_START = 16.0 + ((SRC_PHASE - OUT_BEAT0) % SRC_P) + 0.5 * 1         # 16.58 s: inside the file's brighter second section (centroid ~0.8-1 kHz, 4 % above 3 kHz), 1.5 beats after the section starts
bed = cut(load(713517), SRC_START, 9.6)
bed = hp(bed, 55, 2)                                                  # tidy the sub only; the top is NOT filtered (the 3-8 kHz piano / guitar sparkle stays)
fade_out = np.where(t_axis < s0 - 0.03, 1.0, np.clip((s0 - t_axis) / 0.03, 0, 1))      # 30 ms ease into the micro-silence (9.15 -> 9.18 s)
bed = np.concatenate([bed, np.zeros((max(0, N - len(bed)), 2))])[:N]
fade_in = np.clip(t_axis / 0.02, 0, 1)
BED_DB = float(os.environ.get('BED_DB', '-24.0'))                     # v4: v3's -21 dB peak minus 3 dB (final RMS about -22.6 dBFS)
TICK_OFF = float(os.environ.get('TICK_OFF', '0'))                     # dB offset applied to all tak ticks / whooshes
HIT_OFF = float(os.environ.get('HIT_OFF', '0'))                       # dB offset applied to the lock layers
UI_OFF = float(os.environ.get('UI_OFF', '0'))                         # dB offset applied to the tap / pops / phone cues
ASM_OFF = float(os.environ.get('ASM_OFF', '0'))                       # dB offset applied to the Shot 4 micro ticks
RIF_OFF = float(os.environ.get('RIF_OFF', '0'))                       # dB offset applied to the card riffle
WHO_OFF = float(os.environ.get('WHO_OFF', '0'))                       # extra dB offset of the micro-whooshes under the cut ticks (peaks of tick + whoosh + bed add up in the limiter)
SWP_OFF = float(os.environ.get('SWP_OFF', '0'))                       # dB offset applied to the silky fan sweep under the riffle
TAN_DB = float(os.environ.get('TAN_DB', '-30.0'))
FLU_DB = float(os.environ.get('FLU_DB', '-30.0'))
BELL_DB = float(os.environ.get('BELL_DB', '-30.0'))
BANS2_OFF = float(os.environ.get('BANS2_OFF', '-3.0'))
put(norm(bed) * (fade_in * fade_out)[:, None], 0.0, BED_DB, 'music_bed', 713517,
    f'continuous 0 - 9.18 s; beats of the loop (0.5000 s) land on 0.4 s and on every cut 0.9 / 1.9 / 2.9 / 3.9 s; file read from {SRC_START:.2f} s; 20 ms fade-in, 30 ms fade-out into the micro-silence',
    'high-pass 55 Hz (2nd order) only; no low-pass', fin=0.0, fout=0.0, stem='bed', window=[round(SRC_START, 3), round(SRC_START + 9.18, 3)], frame_visual=0, norm_first=False)


# ---------------------------------------------------------------- 1b. LAYER 2, the devotional touch (all real CC0 recordings, no film bhajan / label recording / TTD recording anywhere)
# tanpura drone: iluppai "Tanpura in E" (Flat Tanpura, Sa = E with the fifth), re-tuned DOWN two semitones by a plain playback rate (x0.8909) so its Sa meets the bed's D
TAN_RATE = 2 ** (-2 / 12) * 2 ** (20 / 1200)      # v5: down two semitones (E -> D) and +20 cents (measured: the retuned drone sat 20 cents under the bed's D3 146.5 Hz); plain playback rate x0.9012
tan_src = cut(load(148850), 2.0, 10.4 * TAN_RATE + 0.5)
tan = varispeed(tan_src, TAN_RATE, TAN_RATE, 10.2)
tan = norm(lp(hp(tan, 70, 2), 5200, 2))
tan_env = np.clip(t_axis / 0.15, 0, 1)
put(tan[:N] * tan_env[:, None], 0.0, TAN_DB, 'devotional_tanpura_drone', 148850, 'continuous 0 - 10.00 s (the micro-silence gate cuts 9.183 - 9.370); 0.15 s fade-in; the drone is the quiet shruti under the groove',
    'high-pass 70 Hz, low-pass 5.2 kHz (2nd order each); playback rate 0.9012 (down 2 semitones E -> D, +20 cents to the bed\'s measured tuning)', fin=0.0, fout=0.0, align='start', stem='dev', window=[2.0, round(2.0 + 10.2 * TAN_RATE, 2)], frame_visual=0, norm_first=False, varisp='playback rate 0.9012')
# bansuri phrase: Ninad_P, a short Rag Jog phrase "played by me on bansuri" (the uploader's own playing, CC0): enters after the whip-pan, over the exploded layers
flu0 = norm(lp(hp(load(448458), 120, 2), 7000, 2))
FLU_RATE = 2 ** (-30 / 1200)                                          # the phrase sits ~25 cents above 12-TET (D5 595.5 Hz, G#4 ~422 Hz), the bed ~5 cents under it: plain playback rate x0.9828 (-30 cents)
flu = varispeed(flu0, FLU_RATE, FLU_RATE, len(flu0) / SR / FLU_RATE)
put(flu, 0.0, FLU_DB, 'devotional_bansuri_open', 448458, 'v5: the Rag Jog bansuri phrase opens at 0.00 s together with the tanpura (0.15 s fade-in), under the first cuts; 0.7 s fade-out',
    'high-pass 120 Hz, low-pass 7 kHz; playback rate 0.9828 (down 30 cents, to the bed)', fin=0.15, fout=0.7, align='start', stem='dev', window=[0.0, 4.0], frame_visual=0, varisp='playback rate 0.9828')
put(flu, fr(TL['whip'][1]) + 0.10, FLU_DB + BANS2_OFF, 'devotional_bansuri_phrase', 448458, 'the same recording again, a little softer, over Shot 4 just after the whip-pan; 0.4 s fade-in, 0.9 s fade-out',
    'high-pass 120 Hz, low-pass 7 kHz; playback rate 0.9828', fin=0.4, fout=0.9, align='start', stem='dev', window=[0.0, 4.0], frame_visual=TL['whip'][1], min_t=fr(TL['whip'][1]), varisp='playback rate 0.9828')

# ---------------------------------------------------------------- 2. the "tak" accents on the cuts: shutter / snap tick + a full-bandwidth micro-whoosh (high-passed only)
def tick(sid, w0, w1, hpf, rate=1.0):
    x = cut(load(sid), w0, w1 - w0)
    if rate != 1.0: x = varispeed(x, rate, rate, (w1 - w0) / rate)
    return norm(hp(x, hpf, 2))
def swish(sid, w0, w1, hpf, rate=1.0, lpf=None):
    x = cut(load(sid), w0, w1 - w0)
    if rate != 1.0: x = varispeed(x, rate, rate, (w1 - w0) / rate)
    x = hp(x, hpf, 2)
    if lpf: x = lp(x, lpf, 4)
    return norm(x)
SH1, SH2 = load(271010), load(376205)
shut_a = norm(hp(cut(SH1, 0.60, 0.40), 400, 2))        # the shutter click (onset 0.714 s in the source: 51 % of its energy 3-8 kHz, 37 % 8-16 kHz)
shut_b = norm(hp(cut(SH2, 0.85, 0.40), 400, 2))        # jdaniel1999 shutter, onset 0.977 s
fl_snap = norm(hp(cut(load(178056), 0.0, 0.45), 500, 2))   # folder snapped shut: page-snap thud + crack

def cue_cut(i, t, tick_x, tick_src, tick_why, tick_gain, sw_x, sw_src, sw_gain, pan0, pan1, name):
    put(tick_x, t, tick_gain + TICK_OFF, f'tak_{name}_tick', tick_src, f'cut {i} (frame {TL["cuts"][i]}): the tick lands exactly on the first frame of the new shot', tick_why, align='onset', fin=0.0005, fout=0.05, stem='tak',
        window=None, frame_visual=TL['cuts'][i], min_t=t)
    sw = pan_sweep(sw_x, pan0, pan1)
    put(sw, t, sw_gain + TICK_OFF + WHO_OFF, f'tak_{name}_whoosh', sw_src, f'micro-whoosh under the cut {i}, panned {pan0:+.1f} -> {pan1:+.1f}', 'high-pass only (full bandwidth to the source ceiling)', align='onset', fin=0.004, fout=0.12, stem='tak',
        window=None, frame_visual=TL['cuts'][i], min_t=t)

# cut B (0.9 s, camera RIGHT -> LEFT): shutter + the Qvantor swish R -> L
cue_cut(1, CUT_T[0], shut_a, 271010, 'high-pass 400 Hz', -16.0 - float(os.environ.get('CUTB_DB', '1.5')), swish(877976, 0.04, 0.62, 250), 877976, -19.0, +0.8, -0.8, 'b')
# cut C (1.9 s): the folder-snap crack = a page snap, + ironcross whoosh L -> R
cue_cut(2, CUT_T[1], fl_snap, 178056, 'high-pass 500 Hz (the thump + crack of a folder snapped shut)', -16.0, swish(582896, 0.0, 0.50, 300), 582896, -19.0, -0.8, +0.8, 'c')
# cut D (2.9 s, camera back out to the side): the second shutter + FartCTO's short whoosh R -> L
cue_cut(3, CUT_T[2], shut_b, 376205, 'high-pass 400 Hz', -16.0, swish(789840, 0.0, 0.50, 350), 789840, -19.5, +0.7, -0.7, 'd')
# cut E (3.9 s, the full reveal): shutter again (x1.08 faster) + the swish L -> R slightly softer
cue_cut(4, CUT_T[3], norm(hp(varispeed(cut(SH1, 0.60, 0.40), 1.08, 1.08, 0.40 / 1.08), 400, 2)), 271010, 'high-pass 400 Hz; playback rate 1.08', -17.0, swish(877976, 0.04, 0.62, 250, 0.92), 877976, -20.0, -0.7, +0.7, 'e')
# a gentle swish with the first frame's macro slide (cut A, 0.0 - 0.9 s, camera L -> R): motion from frame 0 means sound from frame 0
put(pan_sweep(swish(877976, 0.04, 0.80, 400, 0.8, 9000), -0.7, +0.7), 0.0, -25.0 + TICK_OFF, 'macro_slide_air', 877976, 'cut A: the macro slide across the Telugu type (frames 0-27)', 'high-pass 400 Hz, low-pass 9 kHz; playback rate 0.8',
    align='start', fin=0.02, fout=0.2, stem='tak', window=None, frame_visual=0, varisp='playback rate 0.8')

# ---------------------------------------------------------------- 3. whip-pan (frame 138-154): the Qvantor swish slowed, high-passed, panned
wp = norm(hp(varispeed(cut(load(877976), 0.0, 0.85), 0.7, 0.7, 0.85 / 0.7), 250, 2))
put(pan_sweep(wp, -0.9, +0.9), fr((TL['whip'][0] + TL['whip'][1]) / 2), -16.0 + TICK_OFF, 'whip_pan_whoosh', 877976, f'whip-pan translate (frames {TL["whip"][0]}-{TL["whip"][1]})', 'high-pass 250 Hz; playback rate 0.7 (pitch x0.7)', align='peak', fin=0.01, fout=0.2, stem='tak',
    window=[0.0, 0.85], frame_visual=TL['whip'][0], min_t=fr(TL['whip'][0]), varisp='playback rate 0.7')

# ---------------------------------------------------------------- 4. three soft rounded glass pops on the callouts (kept from v2: the owner liked them), retimed to the v5 callout frames
pop = cut(load(333428), 0.0, 0.34)
for i, (rate, b) in enumerate(zip((1.0, 1.07, 0.93), TL['asm']['callouts'])):
    p = varispeed(pop, rate, rate, 0.34 / rate)
    p = early_room(norm(lp(hp(p, 90, 2), 2600, 4)), tail_lp=2600)
    put(p, fr(b + 2), -21.0 + UI_OFF, f'callout_pop_{i + 1}', 333428, f'callout {i + 1} lands, frame {b + 2}', 'high-pass 90 Hz, low-pass 2.6 kHz (4th order)',
        'early reflections at 11 / 23 / 37 / 53 ms (0.35 / 0.25 / 0.16 / 0.10), low-passed 2.6 kHz, tail <= 60 ms', f'playback rate {rate} (pitch x{rate})', align='onset', fin=0.002, fout=0.12, stem='ui', window=[0.0, 0.34], frame_visual=b + 2)

# ---------------------------------------------------------------- 4a. v5.1: the cursive AiTechApp signature is written with a REAL CC0 pen recording (Freesound 751337 "Signing a piece of paper", ffffollron): the loudest sustained scribble window, no synthesis
SIG_FR = (284.4, 299.4)
_pen = load(751337)
_win = int(0.5 * SR); _e = np.sqrt(np.convolve((hp(_pen, 600, 2) ** 2).mean(axis=1), np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same'))
_best = max(range(0, len(_pen) - _win, int(0.01 * SR)), key=lambda a: float(np.minimum(_e[a:a + _win], np.percentile(_e[a:a + _win], 90)).sum()))
_pw = norm(lp(hp(_pen[_best:_best + _win], 300, 2), 9000, 2))
put(_pw, fr(SIG_FR[0]), float(os.environ.get('PEN_DB', '-23.0')), 'signature_pen_writing', 751337, f'the AiTechApp signature is written (frames {SIG_FR[0]}-{SIG_FR[1]}): first ink at {SIG_FR[0]}, nib lift-off at {SIG_FR[1]}', 'real recording, window %.3f-%.3f s of the source; high-pass 300 Hz, low-pass 9 kHz' % (_best / SR, (_best + _win) / SR),
    align='start', fin=0.01, fout=0.05, stem='ui', window=[round(_best / SR, 3), round((_best + _win) / SR, 3)], frame_visual=int(SIG_FR[0]))

# ---------------------------------------------------------------- 4b. v5: the Shot 4 assembly, faint rapid delicate ticks / snaps on the pieces' landing frames (REAL CC0 recordings, plain varispeed, high-pass only)
import math
ASM = TL['asm']; ASTEPS = ASM['steps']
A_COUNT = {1: 4, 2: 12, 3: 31, 4: 4, 5: 39, 6: 3, 7: 8}
def a_dur(sn): t0, t1 = ASTEPS[sn - 1]; return {1: (t1 - t0) * 0.85, 2: 5.5, 3: 6.5, 4: 6.0, 5: 5.5, 6: (t1 - t0) * 0.7, 7: (t1 - t0) * 0.62}[sn]
def a_times(sn):
    t0, t1 = ASTEPS[sn - 1]; n = A_COUNT[sn]; d = a_dur(sn)
    st = [t0 + ((t1 - t0 - d) * i / (n - 1) if n > 1 else 0) for i in range(n)]
    return st, [x + d for x in st]
LATCH = load(815493); BAND = load(187354); RUST = load(353125); CLINK = load(560298)
def ticksrc(x, w0, w1, hpf, rate):
    y = cut(x, w0, w1 - w0)
    if rate != 1.0: y = varispeed(y, rate, rate, (w1 - w0) / rate)
    return norm(hp(y, hpf, 2))
def mtick(x, frame_f, gain, name, sid, src, eq, pan=0.0, rate=1.0, fout=0.05, ceil=True, fv=None):
    ff = math.ceil(frame_f - 1e-9) if ceil else frame_f
    put(stereo_pan(x, pan), fr(ff), gain + ASM_OFF, name, sid, src, eq, align='onset', fin=0.0005, fout=fout, stem='ui', frame_visual=ff if fv is None else fv, min_t=fr(ff), varisp=f'playback rate {rate}' if rate != 1.0 else 'none')
# step 1: the four border strokes slice in (paper-snip micro ticks at their landing, panned by side)
_, L1 = a_times(1)
for i, (pn, rt) in enumerate(((0.0, 1.0), (0.6, 1.08), (0.0, 0.94), (-0.6, 1.14))):
    mtick(ticksrc(RUST, 0.84, 0.93, 2200, rt), L1[i], -30.0, f'asm_border_slice_{i + 1}', 353125, 'Shot 4 step 1: an outer border stroke lands', 'high-pass 2.2 kHz', pan=pn, rate=rt)
# step 2: frame boxes snap in (latch clicks, every second box)
_, L2 = a_times(2)
for j, i in enumerate(range(0, 12, 2)):
    rt = (1.0, 1.1, 0.93, 1.16, 1.03, 0.97)[j]
    mtick(ticksrc(LATCH, 0.07, 0.17, 1200, rt), L2[i], -29.0, f'asm_frame_snap_{j + 1}', 815493, 'Shot 4 step 2: a structural frame box snaps in', 'high-pass 1.2 kHz', pan=(-0.5, 0.4, -0.2, 0.5, -0.4, 0.2)[j], rate=rt)
# step 3: the date cells cascade in (rubber-band snaps, every third cell + the last, panned by position)
_, L3 = a_times(3)
for j, i in enumerate(list(range(0, 31, 3)) + [30]):
    rt = (1.12, 1.26, 1.05, 1.34, 1.18, 1.1, 1.3, 1.2, 1.08, 1.28, 1.15)[j % 11]
    mtick(ticksrc(BAND, 0.60, 0.69, 1500, rt), L3[i], -31.0, f'asm_cell_tick_{j + 1}', 187354, 'Shot 4 step 3: a date cell lands', 'high-pass 1.5 kHz', pan=-0.6 + 1.2 * ((i * 5) % 31) / 30, rate=rt, fout=0.04)
# step 4: the four lunar / festival icons pop (tiny glass tinks, each a little higher)
_, L4 = a_times(4)
for i, rt in enumerate((1.0, 1.15, 1.3, 1.5)):
    mtick(ticksrc(CLINK, 0.53, 0.62, 1500, rt), L4[i], -28.0, f'asm_icon_tink_{i + 1}', 560298, 'Shot 4 step 4: a lunar / festival icon pops onto its date', 'high-pass 1.5 kHz', pan=(-0.3, 0.45, -0.45, 0.3)[i], rate=rt, fout=0.08)
# step 5: the date numbers and panchangam text snap into their boxes (six paper-snip ticks across the 39 text blocks)
_, L5 = a_times(5)
for j, i in enumerate((2, 8, 15, 22, 29, 36)):
    rt = (1.0, 1.12, 0.96, 1.2, 1.05, 1.3)[j]
    mtick(ticksrc(RUST, 0.49, 0.56, 2500, rt), L5[i], -34.0, f'asm_text_snap_{j + 1}', 353125, 'Shot 4 step 5: a block of real text snaps into its box', 'high-pass 2.5 kHz', pan=-0.5 + 0.2 * j, rate=rt)
# step 6: the footer details slide up from below (three soft paper slides, on their first visible frame)
S6, _ = a_times(6)
for i in range(3):
    mtick(ticksrc(RUST, 0.30, 0.52, 1800, 0.9 + 0.1 * i), S6[i], -32.0, f'asm_footer_slide_{i + 1}', 353125, 'Shot 4 step 6: a footer part slides up', 'high-pass 1.8 kHz', pan=(-0.3, 0.0, 0.3)[i], rate=0.9 + 0.1 * i, fout=0.12)
# step 7: the header parts lock in from above (four latch ticks) + the page-snap lock when the sheet is complete
_, L7 = a_times(7)
for j, i in enumerate((1, 3, 5, 7)):
    rt = (1.0, 1.08, 0.95, 0.9)[j]
    mtick(ticksrc(LATCH, 0.07, 0.17, 1200, rt), L7[i], -27.0 + 2.0 * (j == 3), f'asm_header_lock_{j + 1}', 815493, 'Shot 4 step 7: a header part locks in', 'high-pass 1.2 kHz', pan=(-0.4, 0.4, 0.0, 0.0)[j], rate=rt)
lockp = norm(hp(cut(load(178056), 0.0, 0.35), 700, 2))
put(lockp, fr(math.ceil(ASM['lock'])), -23.0 + ASM_OFF, 'asm_sheet_locked_snap', 178056, f'the real Jan sheet is complete (frame {math.ceil(ASM["lock"])}): a soft page snap', 'high-pass 700 Hz', align='onset', fin=0.0005, fout=0.14, stem='ui',
    window=[0.0, 0.35], frame_visual=math.ceil(ASM['lock']), min_t=fr(math.ceil(ASM['lock'])))

# ---------------------------------------------------------------- 5. phone glides in
ph = norm(lp(hp(cut(load(733891), 0.5, 0.75), 120, 2), 3200, 4))
put(ph, fr((TL['phoneIn'][0] + TL['phoneIn'][1]) / 2), -21.0, 'phone_glide_air', 733891, f'phone slides in (frames {TL["phoneIn"][0]}-{TL["phoneIn"][1]})', 'high-pass 120 Hz, low-pass 3.2 kHz (4th order)',
    align='peak', fin=0.12, fout=0.3, stem='ui', window=[0.5, 1.25], frame_visual=TL['phoneIn'][0], min_t=fr(TL['phoneIn'][0]))

# ---------------------------------------------------------------- 6. the finger-tap on the Layers icon: the crisp muted tap (kept)
tp = norm(lp(hp(cut(load(496456), 0.84, 0.30), 60, 2), 3500, 4))
put(tp, fr(TL['tap']), -20.0 + UI_OFF, 'finger_tap_muted', 496456, f'tap ring on the Layers icon, frame {TL["tap"]}', 'high-pass 60 Hz, low-pass 3.5 kHz (4th order)', align='onset', fin=0.002, fout=0.1, stem='ui', window=[0.84, 1.14], frame_visual=TL['tap'])

# ---------------------------------------------------------------- 7. 4K pill pop + zoom / sheen sweep
pop4k = early_room(norm(lp(hp(varispeed(cut(load(333428), 0.0, 0.34), 1.12, 1.12, 0.34 / 1.12), 90, 2), 2600, 4)), tail_lp=2600)
put(pop4k, fr(TL['proofBadge'] + 1), -21.0 + UI_OFF, 'proof_pill_pop', 333428, f'the 15x20" 4K pill lands, frame {TL["proofBadge"] + 1}', 'high-pass 90 Hz, low-pass 2.6 kHz; playback rate 1.12', align='onset', fin=0.002, fout=0.12, stem='ui', window=[0.0, 0.34],
    frame_visual=TL['proofBadge'] + 1, varisp='playback rate 1.12')
sheen_mid = (TL['sheen'][0] + TL['sheen'][1]) / 2
sw = norm(lp(hp(cut(load(391448), 9.55, 0.95), 120, 2), 6500, 4))
put(sw, fr(sheen_mid), -22.0, 'zoom_sheen_sweep', 391448, f'zoom-through and the diagonal sheen (frames {TL["sheen"][0]}-{TL["sheen"][1]})', 'high-pass 120 Hz, low-pass 6.5 kHz (4th order)',
    align='peak', fin=0.18, fout=0.3, stem='ui', window=[9.55, 10.5], frame_visual=TL['zoom'][0], min_t=fr(TL['zoom'][0]))

# ---------------------------------------------------------------- 8. the 12-sheet cascade: a silky accelerating fan sweep (kept from v2, a little brighter)
c0, c1 = fr(TL['cascadeLaunch'][0]), s0 - 0.015
cd = c1 - c0
glide = varispeed(norm(lp(hp(cut(load(560352), 0.25, 1.9), 200, 2), 8000, 4)), 0.85, 1.7, cd)
k = np.linspace(0, 1, len(glide))
env = (np.sin(np.pi * np.clip(k / 0.9, 0, 1) ** 1.6 * 0.5) ** 2) * np.where(k > 0.8, 0.5 + 0.5 * np.cos(np.pi * np.clip((k - 0.8) / 0.2, 0, 1)), 1.0)
env = np.clip(env, 0, 1) * (0.25 + 0.75 * k ** 1.2)
put(glide * env[:, None], c0, -19.5 + SWP_OFF, 'cascade_silky_sweep', 560352, f'sheets 1-12 swing out (frames {TL["cascadeLaunch"][0]}-{TL["silence"][0]:.0f}); gain rises with the launch rate and fades to zero 15 ms before the silence', 'high-pass 200 Hz, low-pass 8 kHz (4th order)',
    varisp='playback rate 0.85 -> 1.7 over the cue (accelerating)', fin=0.0, fout=0.0, align='start', stem='paper', window=[0.25, 2.15], frame_visual=TL['cascadeLaunch'][0], norm_first=False)
fan = norm(lp(hp(cut(load(391448), 0.30, 0.85), 150, 2), 7000, 4))
put(fan, c0 + 0.34, -22.0, 'cascade_fan_air', 391448, 'a gentle fan of air under the sweep', 'high-pass 150 Hz, low-pass 7 kHz (4th order)', align='peak', fin=0.1, fout=0.25, stem='paper', window=[0.30, 1.15], frame_visual=TL['cascadeLaunch'][0], min_t=c0)

# ---------------------------------------------------------------- 8b. v5: v1's "Sark-Sark-Sark" card riffle is back: Freesound 256508 (Riffle Card Shuffle, Kodack, CC0). One flap of the real riffle per sheet, laid on the sheet's first visible frame,
# the flaps taken in source order (six from the soft first burst, six from the harder second one) so the roar builds as the launches accelerate; lightly high-shelf-tamed above 7.5 kHz (no harsh buzz)
def hshelf(x, f0, gain_db, S=1.0):
    from scipy.signal import lfilter
    A = 10 ** (gain_db / 40); w0 = 2 * np.pi * f0 / SR; cw, sw = np.cos(w0), np.sin(w0); al = sw / 2 * np.sqrt((A + 1 / A) * (1 / S - 1) + 2)
    b0 = A * ((A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * al); b1 = -2 * A * ((A - 1) + (A + 1) * cw); b2 = A * ((A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * al)
    a0 = (A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * al; a1 = 2 * ((A - 1) - (A + 1) * cw); a2 = (A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * al
    return lfilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0], x, axis=0)
LAUNCH = [TL['cascadeLaunch'][0]]
for d_ in TL['cascadeIntervals']: LAUNCH.append(LAUNCH[-1] + d_)
RIF = load(256508)
FLAPS = [0.607, 0.761, 0.918, 1.170, 1.381, 1.555, 3.171, 3.277, 3.385, 3.508, 3.624, 3.730]
for i, fl in enumerate(FLAPS):
    seg = cut(RIF, fl - 0.012, 0.13 + 0.07 * (i / 11))
    seg = norm(hshelf(hp(seg, 300, 2), 7500, -5.0))
    ff = math.ceil(LAUNCH[i] - 1e-9)
    put(seg, fr(ff), -17.0 + 6.0 * (i / 11) + RIF_OFF, f'riffle_sheet_{i + 1}', 256508, f'sheet {i + 1} of 12 leaves the stack (launch {LAUNCH[i]:.2f}, first visible frame {ff}): one flap of the real card riffle',
        'high-pass 300 Hz; high-shelf -5 dB above 7.5 kHz (RBJ biquad)', align='onset', fin=0.003, fout=0.05, stem='paper', window=[round(fl - 0.012, 3), round(fl + 0.118 + 0.07 * (i / 11), 3)], frame_visual=ff, min_t=fr(ff))

# ---------------------------------------------------------------- 9. the lock (frame 281, 9.3667 s): a real impact + a real cinema boom + a crack layer, then a delicate metallic glint, carried to 10.00 s
imp = load(660770)
punch = norm(hp(cut(imp, 0.012, 0.40), 60, 2))
put(punch, t_lock, -17.0 + HIT_OFF, 'lock_impact_punch', 660770, f'punch lock, frame {TL["lock"]}: a real impact hit', 'high-pass 60 Hz (the hit is full bandwidth)', align='onset', fin=0.001, fout=0.18, stem='hit', window=[0.012, 0.412], frame_visual=TL['lock'], min_t=t_lock)
boom = norm(hp(cut(load(255111), 0.0, 1.5), 22, 2))
put(boom, t_lock, -18.0 + HIT_OFF, 'lock_cinema_boom', 255111, f'the cinema boom at the lock, frame {TL["lock"]} (73 % of its energy 20-60 Hz, 25 % 60-120 Hz)', 'high-pass 22 Hz (2nd order) only', align='onset', fin=0.001, fout=0.35, stem='hit', window=[0.0, 1.5], frame_visual=TL['lock'], min_t=t_lock)
crack = norm(hp(cut(load(178056), 0.0, 0.30), 80, 2))
put(crack, t_lock, -22.0 + HIT_OFF, 'lock_crack_layer', 178056, 'a crack on the hit so it reads on a phone speaker, frame ' + str(TL['lock']), 'high-pass 80 Hz (2nd order)', align='onset', fin=0.0005, fout=0.12, stem='hit', window=[0.0, 0.30], frame_visual=TL['lock'], min_t=t_lock)
tk = norm(hp(cut(load(858793), 0.0, 0.18), 1500, 2))
put(tk, t_lock + 0.085, -17.0 + HIT_OFF, 'lock_glint_tick', 858793, 'the delicate metallic glint tick as the specular band crosses the numerals', 'high-pass 1.5 kHz (2nd order)', align='onset', fin=0.0005, fout=0.09, stem='ui', window=[0.0, 0.18], frame_visual=TL['lock'] + 2.5, min_t=t_lock + 0.085)
sh = norm(hp(cut(load(361704), 0.45, 0.65), 1200, 2))
put(sh, t_lock + 0.12, -25.0, 'lock_glint_shimmer', 361704, 'a short glass shimmer slice along the sweep (0.45 s into the source, 77 % of its energy 3-8 kHz), faded out by 10.00 s', 'high-pass 1.2 kHz (2nd order); 0.12 s fade-in, 0.3 s fade-out', fin=0.12, fout=0.30, stem='ui', window=[0.45, 1.10], frame_visual=TL['lock'] + 3.6, min_t=t_lock + 0.12)


# the real brass ghanta under the lock boom: the ring of one isolated strike (5.61 s into the file), re-tuned down 2.4 semitones by a plain playback rate (x0.867: its 1.01 kHz partial -> A5, the fifth of the bed's D), whisper-quiet, decaying to 10.00 s
bl = cut(load(274316), 5.64, 0.9)
bl = varispeed(bl, 0.867, 0.867, 0.9 / 0.867)
bl = norm(hp(bl, 300, 2))
put(bl, t_lock + 0.03, BELL_DB, 'lock_ghanta_bell_tail', 274316, 'whisper-quiet brass ghanta ring under the boom: lands just after the hit, decays warmly to 10.00 s (an isolated strike of the file; strike transient skipped, 30 ms fade-in)',
    'high-pass 300 Hz; playback rate 0.867 (down 2.4 semitones)', fin=0.03, fout=0.45, align='start', stem='dev', window=[5.64, 6.54], frame_visual=TL['lock'], min_t=t_lock + 0.03, varisp='playback rate 0.867')

# ---------------------------------------------------------------- the micro-silence (hard gate, 2 ms ramps) then a 100 ms cosine settle 9.90 - 10.00 s
gate = np.ones(N)
i0, i1 = int(s0 * SR), int(s1 * SR); r = int(0.002 * SR)
gate[i0:i1] = 0; gate[i0 - r:i0] = np.linspace(1, 0, r); gate[i1:i1 + r] = np.linspace(0, 1, r)
gate = np.minimum(gate, np.concatenate([np.ones(N - int(0.10 * SR)), 0.5 + 0.5 * np.cos(np.pi * np.linspace(0, 1, int(0.10 * SR)))]))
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
    cmd = f'volume={gain:.2f}dB,alimiter=limit={LIMIT}:attack={ATTACK}:release=80:level=disabled'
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
# per-layer RMS in the master (0 - 9.1 s, before the micro-silence) and the limiter's gain reduction over the whole master, per 10 ms window
def rms_db(x): return round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)), 2)
_g9 = int(9.1 * SR)
layer_rms = {k: rms_db((smix[k] * gate[:, None] * db(gain))[:_g9]) for k in ('bed', 'dev', 'tak', 'paper', 'ui')}
# the limiter delays its output by a few samples: find that delay on a stretch where it does not act, then compare like with like
_a, _b = pre[int(1.0 * SR):int(2.0 * SR), 0] * db(gain), mm[int(1.0 * SR):int(2.0 * SR), 0]
_lags = list(range(0, 400)); _best = max(_lags, key=lambda L: float(np.dot(_a[:len(_a) - L], _b[L:])))
pre = np.concatenate([np.zeros((_best, 2)), pre[:len(pre) - _best]]) if _best else pre
limiter_delay_samples = int(_best)
_w = int(0.010 * SR); _n = (len(mm) // _w) * _w
_pre = np.abs(pre[:_n].reshape(-1, _w, 2)).max(axis=(1, 2)) * db(gain); _post = np.abs(mm[:_n].reshape(-1, _w, 2)).max(axis=(1, 2))
_red = 20 * np.log10(np.maximum(_pre, 1e-9) / np.maximum(_post, 1e-9)); _red = np.where(_pre > LIMIT, _red, 0)
red_stats = dict(max_db=round(float(_red.max()), 2), at_s=round(float(_red.argmax() * 0.01), 2), windows_over_1db=int((_red > 1).sum()), windows_over_3db=int((_red > 3).sum()),
                 times_over_3db_s=[round(float(i * 0.01), 2) for i in np.where(_red > 3)[0]][:20])
# brightness: share of the master's energy above 3 kHz, per second (v1 comparison is in the delivery note)
def hf_share(sig):
    X = np.abs(np.fft.rfft(sig.mean(axis=1) * np.hanning(len(sig))))**2; f = np.fft.rfftfreq(len(sig), 1 / SR); return round(float(X[f > 3000].sum() / max(1e-12, X.sum())) * 100, 3)
hf_per_s = [hf_share(mm[i * SR:(i + 1) * SR]) for i in range(10)]
hf_total = hf_share(mm)
spec_centroid = float(((np.fft.rfftfreq(len(mm), 1 / SR) * np.abs(np.fft.rfft(mm.mean(axis=1) * np.hanning(len(mm)))) ** 2).sum()) / (np.abs(np.fft.rfft(mm.mean(axis=1) * np.hanning(len(mm)))) ** 2).sum())
summary = dict(
    duration_s=DUR, sample_rate=SR, synthesized_cues=0, cue_count=len(cues), sources_used=sorted(used),
    level_convention='each cue is peak-normalised AFTER its filter to 0 dBFS, then gain_db (= its peak level in the pre-master mix); the master = ONE linear gain to the loudness target + a true-peak limiter (limit LIMIT linear, 0.70 = -3.1 dBFS sample peak). ',
    loudness_target_lufs=TARGET_LUFS, premaster_lufs=round(I0, 2), master_gain_db=round(gain, 2), master_lufs=I1, master_lra=LRA1, master_true_peak_dbtp=TP1,
    limiter_reduction_on_the_lock_hit_db=lim_reduction_db, layer_rms_dbfs_in_master_0_to_9p1s=layer_rms, limiter_reduction_all_windows=red_stats, limiter_delay_samples=limiter_delay_samples,
    music_bed_peak_db_in_premaster=BED_DB,
    stem_integrated_lufs_at_master_gain=stem_lufs,
    micro_silence_s=[round(s0, 3), round(s1, 3)], micro_silence_peak_in_master_after_2ms_ramp=gap_peak, micro_silence_exact_digital_zero_s=exact_zero_s,
    lock_frame=TL['lock'], lock_time_s=round(t_lock, 4), first_cue_not_before_visual=all(c['sound_not_before_visual'] for c in cues),
    master_energy_above_3khz_percent_total=hf_total, master_energy_above_3khz_percent_per_second=hf_per_s, master_spectral_centroid_hz=round(spec_centroid, 0),
    note='Nobody has listened: machine-measured only. Freesound previews are 128 kbps mp3 (the lossless originals need a login). The boom (255111) and the impact (660770) are real recordings, played unpitched; the bed is a real CC0 music loop (not synthesized).',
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
