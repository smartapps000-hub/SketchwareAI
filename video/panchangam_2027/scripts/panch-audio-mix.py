#!/usr/bin/env python3
"""Full-length 3-layer mix of the 2027 Traditional B&W Panchangam tutorial (REAL CC0 recordings only, nothing synthesized, no voice is ever faked).

  python3 -I scripts/panch-audio-mix.py <fs dir> <timeline.json> <teaser master wav> <vo dir> <out dir>

Layer 1  bed: Perspire Loop (Freesound 713517) looped, ducked to -28..-30 dB under speech, swelling to -22..-24 dB in the pauses (relative to the nominal speech level).
Layer 2  devotional: tanpura drone (148850) + bansuri phrases (448458), same ducking, whisper-soft ghanta (274316) sting at "Jai Hind, Jai Bharat".
Layer 3  SFX: the SKILL.md audition / stage-banter cues, gag and UI cues, real CC0 pen-writing on BOTH signatures (teaser 09.48 s, outro).
Voice    public/vo/<TURN_ID>.wav (Gemini TTS) normalised to the nominal speech level and panned A -0.12 / B +0.12 / anchor 0.0. Missing file = the slot stays silent (draft):
         vo_slot.wav is that pre-timed slot track (silence), vo_slots.json lists the slots.  The teaser (0-10 s) is the finished v5.1 master, placed unchanged.
Loudness master: one linear trim (only when voice is present) to -15.6 LUFS + a true-peak limiter (<= -1.5 dBTP).
"""
import json, math, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, lfilter

FS_DIR, TLJ, TEASER, VO_DIR, OUT = (Path(a) for a in sys.argv[1:6]); OUT.mkdir(parents=True, exist_ok=True)
SR, FPS = 48000, 30
TL = json.loads(TLJ.read_text()); TOTAL_S = TL['total'] / FPS; N = int(math.ceil(TOTAL_S * SR))
SPEECH_REF = -16.0            # nominal speech RMS (dBFS) in the mix domain (the teaser master is -15.8 LUFS)
db = lambda x: 10 ** (x / 20)
LIMIT, ATTACK, TARGET = 0.70, 6, -15.6

def raw(sid): return FS_DIR / 'raw' / f'{sid}.mp3'
def load_file(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def load(sid): return load_file(raw(sid))
FOLEY = Path(TLJ).resolve().parents[2] / 'public' / 'sfx' / 'cc0' / 'foley'
def cut(x, s, d): return x[int(s * SR): int((s + d) * SR)].copy()
def norm(x, peak=1.0): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def fades(x, fi, fo):
    a, b = max(1, min(len(x), int(fi * SR))), max(1, min(len(x), int(fo * SR))); x = x.copy()
    x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.linspace(0, 1, a)))[:, None]; x[-b:] *= (0.5 + 0.5 * np.cos(np.pi * np.linspace(0, 1, b)))[:, None]; return x
def lp(x, fc, o=4): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x, axis=0)
def onset(x, thr=-24): e = np.abs(x).max(axis=1); return int(np.argmax(e > e.max() * db(thr)))
def pan(x, p): a = (p + 1) * np.pi / 4; y = x.copy(); y[:, 0] *= np.cos(a) * np.sqrt(2); y[:, 1] *= np.sin(a) * np.sqrt(2); return y
def mono(x): m = x.mean(axis=1, keepdims=True); return np.repeat(m, 2, axis=1)
def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
def loop_to(x, n, xf=0.25):
    xf = int(xf * SR); out = x.copy()
    while len(out) < n + SR: out = np.concatenate([out[:-xf], out[-xf:] * np.linspace(1, 0, xf)[:, None] + x[:xf] * np.linspace(0, 1, xf)[:, None], x[xf:]])
    return out[:n]
def lufs(path):
    o = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])
def write_wav(path, x): Path(path).write_bytes(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', '-f', 'wav', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout)

mix = np.zeros((N, 2)); stems = {k: np.zeros((N, 2)) for k in ('teaser', 'vo', 'bed', 'dev', 'sfx')}; cues = []
def add(stem, x, t0):
    i = int(round(t0 * SR)); 
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if i < N: stems[stem][i:j] += x[:j - i]

def sfx(name, sid_or_path, t0, peak_db, win=None, hpf=None, lpf=None, p=0.0, fin=0.002, fout=0.04, align='onset', rate=None, src=None):
    """one real CC0 cue. win = (start, dur) seconds of the source; peak_db = its peak in the mix domain; nothing sounds before t0 (align 'onset' = first audible sample on t0)."""
    x = load_file(sid_or_path) if isinstance(sid_or_path, Path) else load(sid_or_path)
    if win: x = cut(x, *win)
    if hpf: x = hp(x, hpf)
    if lpf: x = lp(x, lpf)
    x = pan(mono(x) if abs(p) > 0 else x, p) if p else x
    x = fades(x, fin, fout); x = norm(x) * db(peak_db)
    off = onset(x) if align == 'onset' else 0
    add('sfx', x, t0 - off / SR)
    cues.append(dict(cue=name, t=round(t0, 3), frame=round(t0 * FPS, 1), peak_db=peak_db, source=src or str(sid_or_path), synthesized=False))

# ------------------------------------------------------------ teaser: the finished v5.1 master, unchanged
tz = load_file(TEASER); add('teaser', tz[:int(10.0 * SR)], 0.0)

# ------------------------------------------------------------ voice (real turn WAVs only)
slots = []; n_vo = 0
for t in TL['turns']:
    f = VO_DIR / f"{t['id']}.wav"; slot = dict(id=t['id'], who=t['spk'], t0=t['t0'], dur=t['dur'], pan=t['pan'], measured=f.is_file())
    if f.is_file():
        x = load_file(f); body = x[: max(1, len(x) - int(0.30 * SR))]
        I, _ = lufs(f); x = mono(x) * db(SPEECH_REF - I - (-16.0)) ; x = pan(x, t['pan'])    # per-turn trim to the nominal speech level
        add('vo', x, t['t0']); n_vo += 1
    slots.append(slot)
(OUT / 'vo_slots.json').write_text(json.dumps(slots, indent=1))
write_wav(OUT / 'vo_slot.wav', np.zeros((N, 2)))     # the pre-timed slot track: silence, never a stand-in voice

# ------------------------------------------------------------ ducking envelope (dB) from the turn windows
HZ = 200; M = int(TOTAL_S * HZ) + 2
speech = np.zeros(M)
for t in TL['turns']: speech[int((t['t0'] - 0.05) * HZ): int((t['t1'] + 0.10) * HZ) + 1] = 1
tgt = np.where(speech > 0, -29.0, -23.0)                         # under speech -28..-30 dB, pauses -22..-24 dB (relative to SPEECH_REF)
env = np.zeros(M); cur = tgt[0]
for i in range(M):                                              # attack 0.25 s down, release 0.7 s up
    k = 1 - math.exp(-1 / (HZ * (0.25 if tgt[i] < cur else 0.7))); cur += (tgt[i] - cur) * k; env[i] = cur
envs = np.interp(np.arange(N) / SR, np.arange(M) / HZ, env)
open_g = np.clip((np.arange(N) / SR - 9.6) / 1.4, 0, 1)         # the beds enter under the end of the teaser (9.6 s, 1.4 s fade-in)
open_g = 0.5 - 0.5 * np.cos(np.pi * open_g)

def layer(x, ref_db, off_db=0.0):
    x = loop_to(x, N); x = x * db(SPEECH_REF + ref_db - rms_db(x))       # loop RMS -> reference, envelope then rides on top
    return x * (db(envs - ref_db + off_db) * open_g)[:, None]
bed = lp(hp(load(713517), 80), 9000, 2); add('bed', layer(bed, -23.0), 0.0)
tan = lp(hp(load(148850), 70), 6000, 2); add('dev', layer(tan, -25.0), 0.0)
ban = lp(hp(load(448458), 140), 7000, 2)
groups = TL['groups']                                           # one bansuri phrase in the pause that opens each group, swelling like the pauses do
for g in groups[1:]:
    t0 = g['f0'] / FPS - 0.9
    if t0 > 11: add('dev', fades(ban, 0.4, 0.9) * db(SPEECH_REF - 24.0 - rms_db(ban)) * 1.0, t0)

# ------------------------------------------------------------ Layer 3: the SKILL.md stage-banter cues (relative to measured turn ends) + gag / UI / B-roll / C-roll cues
SRC = dict(
    vinyl_record_scratch=(274129, 'Scratch.wav (jameswrowles)', dict(win=(0.0, 0.40), hpf=300), -9.0),
    pen_scribble=(751337, 'Signing a piece of paper (ffffollron)', dict(win=(0.30, 0.45), hpf=400), -14.0),
    wrong_buzzer=(650842, 'Wrong Answer Buzzer (-Andreas)', dict(win=(0.0, 0.31), hpf=200), -10.0),
    rimshot=(132418, 'Rimshot (sweet) (Sajmund)', dict(win=(0.0, 0.60), hpf=150), -9.0),
    ui_pop=(FOLEY / 'ui_pop.wav', 'UI pop (jcallison, Freesound 258269)', dict(hpf=90, lpf=5000), -13.0),
    ui_whoosh=(FOLEY / 'ui_whoosh.wav', 'UI whoosh (RossBell, Freesound 389440)', dict(hpf=150, lpf=9000), -15.0),
)
for c in TL['sfx']:
    sid, src, kw, pk = SRC[c['name']]; mx = c['max']
    kw = dict(kw); w0, wd = kw.get('win', (0.0, mx)); kw['win'] = (w0, min(wd, mx))      # SKILL.md length cap: the source window is never longer than the cue's max
    sfx(f"{c['name']}@{c['turn']}", sid, c['t'], pk, p=c['pan'], fout=min(0.06, mx * 0.5), src=src, **kw)
T = lambda i: next(t for t in TL['turns'] if t['id'] == i)
fT = lambda f: f / FPS
def at(i, q): t = T(i); return fT(t['f0'] + (t['f1'] - t['f0']) * q)
def popat(name, t, pk=-14.0): sfx(name, *SRC['ui_pop'][:1], t, pk, hpf=90, lpf=5000, fout=0.06, src=SRC['ui_pop'][1])
# gags
sfx('latch_unlock', 177851, at('T03-02', 0.55), -12.0, win=(0.0, 0.40), hpf=200, src='Box Latch (Motion_S)')
popat('suitcase_plp_pop', at('T03-02', 0.70))
sfx('crooked_grid_snap', 177851, fT(T('T05-02')['f0'] + 36), -14.0, win=(0.0, 0.30), hpf=200, src='Box Latch (Motion_S)'); popat('grid_lock_pop', fT(T('T05-02')['f0'] + 46))
sfx('locked_stamp', 470710, fT(T('T06-03')['f0'] + 14), -9.0, win=(0.0, 0.45), hpf=80, fout=0.12, src='traditional stamp (I.fekry)')
sfx('train_zip', 15417, fT(T('T07-02')['f0'] + 40), -16.0, win=(0.2, 1.0), hpf=300, fin=0.03, fout=0.15, align='start', src='Zipper5 (pagancow)'); popat('brand_block_pop', fT(T('T07-02')['f0'] + 90))
popat('tag_pop', fT(T('T08-01')['f0'] + 40)); sfx('tag_wipe', FOLEY / 'ui_whoosh.wav', fT(T('T08-02')['f0'] + 18), -17.0, hpf=200, lpf=8000, src=SRC['ui_whoosh'][1])
a, b = T('T09-02'), T('T09-03')
tick = loop_to(norm(hp(load(275802), 120)) * db(-33.0), int((fT(b['f1']) - fT(a['f0'])) * SR), xf=0.1); add('sfx', fades(tick, 0.3, 0.6), fT(a['f0']))
cues.append(dict(cue='stopwatch_ticks', t=round(fT(a['f0']), 3), peak_db=-33.0, source='Ticking Stopwatch (dry) (DavidJGurney)', synthesized=False))
popat('trophy_plate_pop', at('T12-02', 0.6), -16.0)
# B-roll
sfx('orbit_air', 391448, at('T04-03', 0.06), -20.0, win=(9.55, 1.0), hpf=120, lpf=6500, fin=0.1, fout=0.4, align='start', src='Shirt Whoosh (saturdaysoundguy)')
popat('zone_gold_pop', at('T04-03', 0.34), -18.0); popat('zone_green_pop', at('T04-03', 0.58), -18.0); sfx('zone_lock_latch', 177851, at('T04-03', 0.62), -17.0, win=(0.0, 0.3), hpf=200, src='Box Latch (Motion_S)')
popat('proof_split_pop', at('T02-01', 0.45), -18.0); popat('date_ring_1', at('T06-01', 0.30), -16.0); popat('date_ring_2', at('T06-01', 0.46), -16.0)
popat('margin_check_pop', at('T07-03', 0.62), -17.0); popat('microscope_lens_pop', at('T08-03', 0.12), -18.0); popat('export_chip_pop', at('T08-03', 0.38), -18.0)
rif = norm(hp(cut(load(256508), 0.4, 0.5), 700)) * db(-25.0)         # carousel: one soft flap per month that comes to the front
t = T('T10-01'); import numpy as _np
def _eio(x): x = min(1, max(0, x)); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
last = 0
for f in range(t['f0'], t['f1']):
    k = (f - t['f0']) / (t['f1'] - t['f0']); step = _eio((k - 0.04) / 0.86) * 11; idx = int(round(step))
    if idx > last: last = idx; add('sfx', fades(rif, 0.002, 0.15), fT(f))
cues.append(dict(cue='carousel_riffle_x11', t=round(fT(t['f0']), 3), peak_db=-25.0, source='Riffle Card Shuffle (Kodack)', synthesized=False))
# C-roll taps (tablet taps, the owner's PixelLab walkthrough): same tap frames the picture uses
def taps(tid, qs, pk=-15.0):
    for q in qs: sfx(f'tap@{tid}', 496456, at(tid, q), pk, win=(0.84, 0.25), hpf=60, lpf=3500, fout=0.1, src='Tap_Tablet (Harrisando)')
taps('T03-03', [0.07, 0.56]); taps('T05-03', [0.16, 0.28, 0.40]); taps('T09-01', [0.30, 0.54, 0.70, 0.90])
for p in TL['pw']: popat('password_card_pop', fT(p['f0']), -16.0)
popat('icard_comment_bubble_pop', fT(TL['icard']['f0']) + 0.2, -15.0)
# the two signatures: the teaser's is in the finished teaser master; the outro's is written with the same real recording
o = T('T12-03'); s0 = round(o['f0'] + (o['f1'] - o['f0']) * 0.46); s1 = s0 + 36
pen = load(751337); wlen = int(1.2 * SR); e = np.sqrt(np.convolve((hp(pen, 600) ** 2).mean(axis=1), np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same'))
wlen = min(wlen, len(pen)); best = max(range(0, max(1, len(pen) - wlen), int(0.01 * SR)), key=lambda a_: float(np.minimum(e[a_:a_ + wlen], np.percentile(e[a_:a_ + wlen], 90)).sum()))
pw_ = norm(lp(hp(pen[best:best + wlen], 300), 9000, 2)); pw_ = np.concatenate([pw_, np.zeros((max(0, int(1.2 * SR) - len(pw_)), 2))])
add('sfx', fades(pw_, 0.01, 0.08) * db(-20.0), fT(s0))
cues.append(dict(cue='outro_signature_pen_writing', t=round(fT(s0), 3), frame=s0, peak_db=-20.0, source='Signing a piece of paper (ffffollron)', synthesized=False))
g = cut(load(274316), 5.64, 2.4); g = lp(hp(g, 300), 6500, 2); add('dev', fades(g, 0.03, 0.9) * db(-30.0) / max(1e-9, np.abs(g).max()), fT(o['f0'] + (o['f1'] - o['f0']) * 0.82))
cues.append(dict(cue='ghanta_sting_jai_hind', t=round(fT(o['f0'] + (o['f1'] - o['f0']) * 0.82), 3), peak_db=-30.0, source='Ghanta Leather Mallet (the_very_Real_Horst)', synthesized=False))

# ------------------------------------------------------------ sum, limit, measure
for k, v in stems.items(): mix += v
mix[int((TOTAL_S - 0.5) * SR):] *= np.linspace(1, 0, N - int((TOTAL_S - 0.5) * SR))[:, None]       # 0.5 s out-fade
write_wav(OUT / 'panch_premaster.wav', mix)
I0, _ = lufs(OUT / 'panch_premaster.wav'); gain = (TARGET - I0) if n_vo else 0.0                   # no voice: the levels are the designed ones, no loudness chase
for attempt in range(5):
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(OUT / 'panch_premaster.wav'), '-af', f'volume={gain:.2f}dB,alimiter=limit={LIMIT}:attack={ATTACK}:release=80:level=disabled', '-c:a', 'pcm_s24le', str(OUT / 'panch_master.wav')], check=True)
    I1, TP1 = lufs(OUT / 'panch_master.wav')
    if not n_vo or (abs(I1 - TARGET) < 0.25 and TP1 <= -1.5): break
    gain += TARGET - I1
res = dict(duration_s=round(TOTAL_S, 3), voice_turns_present=n_vo, voice_turns_total=len(TL['turns']), premaster_lufs=round(I0, 2), master_gain_db=round(gain, 2), master_lufs=round(I1, 2), master_true_peak_dbtp=round(TP1, 2),
           cue_count=len(cues), synthesized_cues=sum(1 for c in cues if c.get('synthesized')), loudness_note='speech-less draft: the integrated figure is music + SFX only and is NOT the final loudness' if not n_vo else 'voice present: mastered to the target')
(OUT / 'mix_report.json').write_text(json.dumps(res, indent=1)); (OUT / 'mix_cues.json').write_text(json.dumps(cues, indent=1))
print(json.dumps(res))
