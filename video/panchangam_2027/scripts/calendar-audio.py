#!/usr/bin/env python3
"""Mix the 8 s Gate 3 sample's sound (silent-safe: the picture works without it) and write a cue log. 48 kHz stereo.

  python3 scripts/calendar-audio.py <lift_log.csv> <out dir>

Every sound is gated by a visual contact (owner's rule: sound never before its visual):
  * receipt printer      the paper roll-out (ThermalReceipt feeds for 0.9 s from frame 3)
  * hollow pops          the card and each chat bubble's first frame
  * marker               ONLY while the pen is down: the compiled strokes of src/calendar/boards.json (frames 12-19, 21-40, 41-47), a pen lift is silent
  * door whoosh          the orange door wipe (frames 48-60)
  * paper flaps          an envelope of the front sheet's measured |d(chord angle)/dt| (lift_log.csv): silent while the sheet hangs still
  * breeze bed           SYNTHESIZED band-limited noise on the gust envelope, clearly labelled temporary (Openverse was rate-limited when this was made)
Sources: CC0 Foley staged by scripts/stage-openverse-foley.py (public/sfx/cc0/foley), UI Series: Hollow pop (Freesound 333428, CC0, preview mp3 downloaded and
sha256-recorded), V9.2 synthesized CC0 accents (write_marker, whoosh). Nobody has listened to the result: loudness / peak are machine-measured.
"""
import csv, hashlib, json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR, FPS, DUR = 48000, 30, 8.0
N = int(SR * DUR)
VIDEO = Path(__file__).resolve().parents[1]
FOLEY = VIDEO / 'public/sfx/cc0/foley'
V92 = Path('/home/user/telugu-voice-apk/sources/character-pack-v9-2/pack/v9/sfx')
lift_csv, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(20271219)

def load(path):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(path), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).copy()
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
db = lambda x: 10 ** (x / 20)
mix = np.zeros((N, 2), dtype=np.float64)
log = []
def put(x, t0, gain_db=0.0, fin=0.003, fout=0.02, label='', src='', extra=None):
    x = x.astype(np.float64) * db(gain_db)
    n = len(x); a = max(1, int(fin * SR)); b = max(1, int(fout * SR))
    x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]
    i0 = int(round(t0 * SR)); i1 = min(N, i0 + n)
    if i0 < N: mix[i0:i1] += x[:i1 - i0]
    log.append(dict(t=round(t0, 3), frame=round(t0 * FPS, 1), dur=round(n / SR, 3), gain_db=gain_db, cue=label, source=src, **(extra or {})))

boards = json.loads((VIDEO / 'src/calendar/boards.json').read_text())
rows = list(csv.DictReader(open(lift_csv)))
chord = np.array([float(r['front_chord_centre_deg']) for r in rows])

# --- receipt (thermal printer): the roll-out lasts 0.9 s from frame 3
rp = load(FOLEY / 'receipt_print.wav')[:int(1.05 * SR)]
put(rp, 3 / FPS, -5, fin=0.01, fout=0.12, label='receipt_print', src='Thermal Receipt Print & Cut (Freesound 413838, twisterad3, CC0)', extra=dict(gate='ThermalReceipt paper feed frames 3-30'))
# --- hollow pops: card (frame 1) and the three chat bubbles (frames 3.4, 12.4, 21.4)
Path(out / 'hollow.wav').write_bytes(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', '/tmp/scratch/hollow.mp3', '-ac', '2', '-ar', str(SR), '-f', 'wav', '-'], capture_output=True, check=True).stdout)
hp = load(out / 'hollow.wav')[:int(0.30 * SR)]
for f, g in ((1, -8), (3.4, -9), (12.4, -9), (21.4, -9)):
    put(hp, f / FPS, g, fin=0.001, fout=0.08, label='ui_hollow_pop', src='UI Series: Hollow pop (Freesound 333428, brandondelehoy, CC0)', extra=dict(gate='OrderChat card / bubble first frame'))
# --- marker: only while the pen is down
mk = load(V92 / 'write_marker.wav')
for s in boards['hook']['strokes']:
    t0, t1 = s['start'] / FPS, s['end'] / FPS; d = t1 - t0
    pts = np.array(s['points']); L = float(np.sum(np.hypot(*np.diff(pts, axis=0).T)))
    speed = L / d; gdb = -8 + 5 * min(1.0, speed / 700)
    off = int(rng.integers(0, max(1, len(mk) - int(d * SR) - 1))) if len(mk) > int(d * SR) else 0
    seg = np.resize(mk[off:], (int(d * SR), 2))
    put(seg, t0, gdb, fin=0.006, fout=0.012, label='write_marker', src='V9.2 synthesized CC0 accent', extra=dict(gate='pen down ' + s['id'], frames=[s['start'], s['end']], px_per_s=round(speed)))
# --- door whoosh at the wipe (synthesized V9.2 accent)
put(load(V92 / 'whoosh.wav'), 48 / FPS, -9, fin=0.01, fout=0.15, label='whoosh', src='V9.2 synthesized CC0 accent', extra=dict(gate='orange door wipe frames 48-60'))

# --- paper flaps: envelope of the sheet's measured angular speed (silent while it hangs still)
omega = np.abs(np.gradient(chord, 1 / FPS))
sm = np.convolve(omega, np.hanning(5) / np.hanning(5).sum(), mode='same')
env_f = np.clip(sm / sm.max(), 0, 1) ** 1.1
t_frames = (np.arange(len(env_f)) + 0.5) / FPS
env = np.interp(np.arange(N) / SR, t_frames, env_f)
env = np.convolve(env, np.hanning(int(0.02 * SR)) / np.hanning(int(0.02 * SR)).sum(), mode='same')
loop = np.concatenate([load(FOLEY / 'ui_whoosh.wav'), load(FOLEY / 'paper_rustle.wav')])
xf = int(0.06 * SR); bed = loop.copy()
while len(bed) < N + SR:
    nxt = loop.copy(); bed[-xf:] = bed[-xf:] * np.linspace(1, 0, xf)[:, None] + nxt[:xf] * np.linspace(0, 1, xf)[:, None]; bed = np.concatenate([bed, nxt[xf:]])
sos = butter(4, 3200, 'low', fs=SR, output='sos'); bed = sosfilt(sos, bed[:N], axis=0)
flaps = bed * env[:, None] * db(-8)
mix += flaps
log.append(dict(t=2.4, cue='paper_flaps_bed', gain_db=-8, source='Papers Flapping; Intense (Freesound 066a17f8 window, RossBell, CC0) + Paper Rustle (BenjaminNelan, CC0), low-passed 3.2 kHz', gate='|d chord/dt| of lift_log.csv; silent when the sheet hangs still', env_peak_frames=[int(np.argmax(env_f[:150])), int(np.argmax(env_f[150:])) + 150]))
# sheet settle: one paper rustle at each gust peak (the sheet turns back)
pr = load(FOLEY / 'paper_rustle.wav')[:int(0.7 * SR)]
for f in (109, 204):
    put(sosfilt(sos, pr, axis=0), f / FPS, -14, fin=0.02, fout=0.2, label='paper_rustle', src='Paper Rustle (Freesound 910aa4c0, BenjaminNelan, CC0), low-passed', extra=dict(gate=f'gust peak frame {f}'))
# --- TEMPORARY synthesized breeze bed (not Foley) on the gust envelope
gust = np.interp(np.arange(N) / SR, t_frames, np.clip(chord / chord.max(), 0, 1))
noise = rng.standard_normal((N, 2))
bp = butter(2, [140, 1100], 'band', fs=SR, output='sos'); br = sosfilt(bp, noise, axis=0)
br *= (0.15 + 0.85 * gust)[:, None] * db(-31)
mix += br
log.append(dict(t=0, cue='breeze_bed', gain_db=-31, source='SYNTHESIZED band-limited noise (temporary placeholder bed, labelled; replace with CC0 Foley once Openverse allows searches)', gate='gust envelope of lift_log.csv, from frame 50'))

peak = np.abs(mix).max(); mix = mix / peak * db(-3) if peak > db(-3) else mix
pcm = np.clip(mix, -1, 1)
import wave
with wave.open(str(out / 'cal_sample_premaster.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((pcm * 32767).astype('<i2').tobytes())
(out / 'sfx_cue_log.json').write_text(json.dumps(log, indent=1, ensure_ascii=False))
print('premaster peak dBFS %.2f' % (20 * np.log10(np.abs(pcm).max())), 'cues', len(log))
for r in sorted(log, key=lambda r: r['t']): print('%6.3fs  f%-6s %-16s %s' % (r['t'], r['frame'] if 'frame' in r else '-', r['cue'], r.get('gate', '')))
