#!/usr/bin/env python3
"""Mix the 10 s sensory hook's sound from REAL CC0 recordings only (zero synthesized cues) and write sfx_manifest.json + sfx_cue_log.json.

  python3 -I scripts/calendar-hook-audio.py <fs dir (raw/*.mp3 + fetched*.json)> <lift_log.csv> <hookTimeline.json> <out dir>

What is allowed to happen to a recording here: cut a window, fade its edges, filter (low/high-pass), scale its level, and gate / shape its gain with a
curve taken from the picture (the wind's angular speed, the cascade's launch frames). Nothing is generated: no oscillator, no noise source, no
synthesised accent. Every source is a Freesound upload whose page shows the CC0 1.0 licence link (checked on the page, hash of the 128 kbps preview
recorded). Level convention (same as the Gate 3 cue log): each cut is peak-normalised to -1 dBFS (0.891), then `gain_db` is applied; the master is one
linear gain + a true-peak limiter after the mix. Nobody has listened to the result: loudness and peak are machine-measured.
"""
import hashlib, json, subprocess, sys, csv
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

FS, LIFT, TLJ, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]); OUT.mkdir(parents=True, exist_ok=True)
SR, FPS, DUR = 48000, 30, 10.0
N = int(SR * DUR)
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

def load(sid):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(FS / 'raw' / f'{sid}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def cut(x, start, dur): return x[int(start * SR): int((start + dur) * SR)].copy()
def norm(x, peak=0.891): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def fades(x, fin, fout):
    a, b = max(1, int(fin * SR)), max(1, int(fout * SR)); x = x.copy()
    x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
def lp(x, fc, order=4): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x, axis=0)
def onset(x, thr_db=-12):
    """sample index where the cut first rises above thr_db below its own peak (used to put the sound's contact on the picture's frame)"""
    e = np.abs(x).max(axis=1); return int(np.argmax(e > e.max() * db(thr_db)))
def peak_at(x, win=0.02):
    n = int(win * SR); e = np.sqrt(np.convolve((x ** 2).mean(axis=1), np.ones(n) / n, 'same')); return int(np.argmax(e))

mix = np.zeros((N, 2)); cues = []; used = {}; smix = {k: np.zeros((N, 2)) for k in ('wind', 'paper', 'ui', 'hit')}
def put(x, t0, gain_db, cue, sid, why, filt='', fin=0.002, fout=0.03, align='start', window=None, stem='ui', extra=None):
    """x: cut recording (already peak-normalised); t0: seconds of the picture event; align 'onset' / 'peak' shifts the cut so that point lands on t0."""
    x = fades(x, fin, fout) * db(gain_db)
    off = {'start': 0, 'onset': onset(x), 'peak': peak_at(x)}[align]
    i0 = int(round(t0 * SR)) - off
    i0c = max(0, i0)
    if i0 < 0: x = x[-i0:]
    j1 = min(N, i0c + len(x))
    if i0c < N: mix[i0c:j1] += x[:j1 - i0c]; smix[stem][i0c:j1] += x[:j1 - i0c]
    used[sid] = True
    cues.append(dict(t=round(i0c / SR + off / SR, 4), frame=round((i0c + off) / SR * FPS, 2), start_s=round(i0c / SR, 4), dur_s=round(len(x) / SR, 3), gain_db=gain_db, cue=cue, source_id=sid,
                     source=f"{META[sid]['title'].rsplit(' by ', 1)[0]} ({META[sid]['user']}, Freesound {sid}, CC0)", filter=filt, gated_by=why, synthesized=False, window_s=window, stem=stem, **(extra or {})))

rows = list(csv.DictReader(open(LIFT)))
col = lambda k: np.array([float(r[k]) for r in rows])
jan, feb, mar = col('front_chord_centre_deg'), col('feb_chord_deg'), col('mar_chord_deg')
tfr = (np.arange(len(jan)) + 0.5) / FPS
t_axis = np.arange(N) / SR
def curve(v): return np.interp(t_axis, tfr, v)
def smooth(v, w=5): return np.convolve(v, np.hanning(w) / np.hanning(w).sum(), mode='same')
omega = lambda v: smooth(np.abs(np.gradient(v, 1 / FPS)))
drive = smooth(jan / 26.0) * 0.6 + smooth(feb / 12.0) * 0.25 + smooth(mar / 6.5) * 0.15      # how hard the breeze is blowing (0..~1)

# ---- shot 1-3: breeze bed (real wind recording, its gain follows the gust curve), at -19.5 dB
w = norm(lp(cut(load(181251), 2.0, 10.5), 4500))
gust_env = 0.5 + 0.5 * np.clip(curve(drive), 0, 1.2)
vanish = 1 - np.clip((t_axis - 5.6) / 1.2, 0, 1)                        # the wind dies away as the picture leaves the wall (frames 168-204)
wind_env = gust_env * vanish * np.clip(t_axis / 0.35, 0, 1)
bed = w[:N] * wind_env[:, None]
put(bed, 0.0, -19.5, 'breeze_bed', 181251, 'gust curve of the lift log (0.5 + 0.5 x drive), fades with the wall shot', 'low-pass 4.5 kHz', fin=0.0, fout=0.0, stem='wind', window=[2.0, 12.5])
# ---- shot 1: micro ambient bass bloom (real room tone, low-passed) swelling over the first 1.4 s
rt = norm(lp(cut(load(393574), 5.0, 3.0), 220))
bloom = rt[:int(2.2 * SR)] * (np.sin(np.pi * np.clip(np.arange(int(2.2 * SR)) / SR / 2.2, 0, 1)) ** 1.5)[:, None]
put(bloom, 0.0, -24.0, 'bass_bloom', 393574, 'shot 1 swell (0-2.2 s)', 'low-pass 220 Hz', fin=0, fout=0, stem='wind', window=[5.0, 8.0])
# ---- shot 1: soft paper brush while the grazing light sweeps (frames 4-34)
pr = norm(lp(cut(load(353125), 0.0, 1.1), 3000))
put(pr, fr(4), -23.0, 'paper_brush', 353125, 'raking-light sweep over the ink (frames 4-34)', 'low-pass 3 kHz', fin=0.12, fout=0.35, stem='paper', window=[0.0, 1.1])
# ---- shots 2-3: paper-lift glide, gain follows the sheets' angular speed, low-passed 3.0 kHz, at -21 dB
g_src = norm(lp(hp(cut(load(560352), 0.3, 2.3), 350), 3000))
loop = g_src.copy(); xf = int(0.08 * SR)
while len(loop) < N + SR:
    loop = np.concatenate([loop[:-xf], loop[-xf:] * np.linspace(1, 0, xf)[:, None] + g_src[:xf] * np.linspace(0, 1, xf)[:, None], g_src[xf:]])
om = omega(jan) + 0.6 * omega(feb) + 0.4 * omega(mar); om = np.clip(om / om.max(), 0, 1) ** 0.9
glide_env = np.convolve(curve(om), np.hanning(int(0.03 * SR)) / np.hanning(int(0.03 * SR)).sum(), mode='same') * (1 - np.clip((t_axis - 5.5) / 0.6, 0, 1))
put(loop[:N] * glide_env[:, None], 0.0, -21.0, 'paper_glide', 560352, 'angular speed |d chord / dt| of Jan + Feb + Mar (lift_log.csv)', 'high-pass 350 Hz, low-pass 3.0 kHz', fin=0, fout=0, stem='paper', window=[0.3, 2.6])
# ---- shot 2: glass tick when February becomes visible: first frame the front chord passes 20 deg
f_reveal = int(np.argmax(jan >= 20.0))
cl = norm(cut(load(560298), 0.35, 0.55))
put(cl, fr(f_reveal), -16.0, 'glass_tick', 560298, f'Feb reveal: front chord >= 20 deg at frame {f_reveal}', 'none (soft, -16 dB)', align='onset', fout=0.2, stem='ui', window=[0.35, 0.9])
# ---- shot 3: three paper flicks, one per ripple (frame where each sheet passes 30 % of its own peak while rising in the 2nd main gust)
fl_src = norm(lp(hp(cut(load(560352), 0.45, 1.9), 300), 3100))
for nm, v, gdb, w0 in (('jan', jan, -20.0, 0.5), ('feb', feb, -21.0, 0.9), ('mar', mar, -22.0, 1.3)):
    lo, hi = int(3.6 * FPS), int(4.9 * FPS); seg = v[lo:hi]; fpk = lo + int(np.argmax(seg)); thr = 0.3 * v[fpk]
    f_on = lo + int(np.argmax(seg >= thr))
    put(norm(cut(fl_src, w0 - 0.5, 0.55)), fr(f_on), gdb, f'paper_flick_{nm}', 560352, f'{nm} ripple: sheet passes 30 % of its peak ({v[fpk]:.1f} deg) at frame {f_on}', 'high-pass 300 Hz, low-pass 3.1 kHz', fout=0.18, align='start', stem='paper', window=[0.45 + w0 - 0.5, 0.45 + w0 + 0.05])
# ---- shot 4: whip-pan whoosh (frames 150-168), real shirt / air swish, peak on the fastest frame
wh = norm(lp(cut(load(391448), 0.28, 1.0), 6500))
put(wh, fr(161), -12.0, 'air_whoosh', 391448, 'whip-pan translate (frames 150-168), the swish peaks on frame ~161', 'low-pass 6.5 kHz', align='peak', fin=0.05, fout=0.25, stem='hit', window=[0.28, 1.28])
# ---- shot 4: three badge landings
land = [b + 2 for b in TL['badges']]
put(norm(cut(load(333428), 0.0, 0.35)), fr(land[0]), -9.0, 'hollow_pop_badge1', 333428, f'badge "మీ లోగో" lands, frame {land[0]}', 'none', align='onset', fout=0.1, stem='ui', window=[0.0, 0.35])
put(norm(cut(load(560298), 0.35, 0.5)), fr(land[1]), -13.0, 'glass_tick_badge2', 560298, f'badge "మీ పేరు" lands, frame {land[1]}', 'none', align='onset', fout=0.18, stem='ui', window=[0.35, 0.85])
put(norm(cut(load(815493), 0.0, 0.5)), fr(land[2]), -9.0, 'latch_click_badge3', 815493, f'badge "తేదీలు లాక్" lands (a latch for the locked boxes), frame {land[2]}', 'none', align='onset', fout=0.15, stem='ui', window=[0.0, 0.5])
# ---- shot 5: phone arrives (snap), tap, UI click, speed-ramp air, chime on the proof badge
put(norm(cut(load(187354), 0.50, 0.28)), fr(TL['phoneIn'][1]), -11.0, 'spring_snap_phone', 187354, f'phone frame settles, frame {TL["phoneIn"][1]}', 'none', align='onset', fout=0.1, stem='ui', window=[0.5, 0.78])
put(norm(cut(load(496456), 0.86, 0.3)), fr(TL['tap']), -9.0, 'tap_tablet', 496456, f'finger-tap ripple starts, frame {TL["tap"]}', 'none', align='onset', fout=0.1, stem='ui', window=[0.86, 1.16])
put(norm(cut(load(171424), 16.58, 0.3)), fr(TL['tap'] + 1), -12.0, 'ui_click_iphone_tap', 171424, f'editor answers the tap, frame {TL["tap"] + 1}', 'none', align='onset', fout=0.1, stem='ui', window=[16.58, 16.88])
put(norm(lp(cut(load(733891), 0.88, 0.35), 5000)), fr(242), -21.0, 'speed_ramp_air', 733891, f'zoom speed-ramp (frames {TL["zoom"][0]}-{TL["zoom"][1]}), swish peaks on frame ~242', 'low-pass 5 kHz', align='peak', fin=0.03, fout=0.2, stem='hit', window=[0.88, 1.23])
ch = norm(cut(load(449947), 0.0, 1.5))
put(ch, fr(TL['proofBadge']), -15.0, 'shimmer_chime', 449947, f'"15x20 in 4K" badge lands over the ink detail, frame {TL["proofBadge"]}', 'none (tail faded by 0.45 s)', align='onset', fin=0.002, fout=0.45, stem='ui', window=[0.0, 1.5])
# ---- shot 6: accelerating sheet-cascade rustles (real card riffle, successive windows), -16 -> -9 dB, all finished before the silence
launch = [TL['cascadeLaunch'][0]]
for d in TL['cascadeIntervals']: launch.append(launch[-1] + d)
rif = lp(load(256508), 7500)
sil0 = TL['silence'][0] / FPS
for i, lf in enumerate(launch):
    wlen = 0.17 + 0.06 * (1 - i / 11)
    w0 = 0.42 + i * 0.19
    gdb = -16.0 + 7.0 * (i / 11)
    seg = norm(cut(rif, w0, wlen))
    seg = fades(seg, 0.004, 0.05)
    tstart = fr(lf)
    seg = seg[: max(1, int((sil0 - 0.012 - tstart) * SR))]
    put(seg, tstart, gdb, f'cascade_rustle_{i + 1:02d}', 256508, f'sheet {i + 1} (month {i + 1}) swings out at frame {lf:.1f}', 'low-pass 7.5 kHz', align='start', fin=0.004, fout=0.012, stem='paper', window=[round(w0, 3), round(w0 + wlen, 3)])
put(norm(lp(cut(load(353125), 0.1, 0.9), 4500)), fr(TL['cascadeLaunch'][0]), -20.0, 'cascade_paper_body', 353125, 'under the first sheets of the cascade (frames 256-262)', 'low-pass 4.5 kHz', fin=0.02, fout=0.25, stem='paper', window=[0.1, 1.0])
# ---- shot 6: single deep thump + lock click on the punch (frame 281, after the 0.18 s silence)
tom = norm(lp(cut(load(687925), 0.0, 1.5), 900, 4))
put(tom, fr(TL['lock']), -3.0, 'deep_thump', 687925, f'punch lock, frame {TL["lock"]}', 'low-pass 900 Hz', align='onset', fin=0.001, fout=0.2, stem='hit', window=[0.0, 1.5])
put(norm(cut(load(815493), 0.0, 0.4)), fr(TL['lock']), -9.0, 'lock_click', 815493, f'punch lock, frame {TL["lock"]}', 'none', align='onset', fout=0.1, stem='hit', window=[0.0, 0.4])

# ---- the micro-silence (hard gate, 2 ms ramps) then the hard cut at 10.0 s
s0, s1 = TL['silence'][0] / FPS, TL['silence'][1] / FPS
gate = np.ones(N)
i0, i1 = int(s0 * SR), int(s1 * SR); r = int(0.002 * SR)
gate[i0:i1] = 0; gate[i0 - r:i0] = np.linspace(1, 0, r); gate[i1:i1 + r] = np.linspace(0, 1, r)
gate = np.minimum(gate, np.concatenate([np.ones(N - int(0.04 * SR)), np.linspace(1, 0, int(0.04 * SR))]))   # 40 ms fade at 10.0 s: the main video's energy takes over
mix *= gate[:, None]

def write_wav(path, x): Path(path).write_bytes(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', '-f', 'wav', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout)
def lufs(path):
    o = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    import re
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]); LRA = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', o)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])
    return I, LRA, tp
write_wav(OUT / 'hook_premaster.wav', mix)
I0, _, _ = lufs(OUT / 'hook_premaster.wav')
TARGET = -14.8
gain = TARGET - I0
for attempt in range(4):
    cmd = f'volume={gain:.2f}dB,alimiter=limit=0.80:attack=3:release=60:level=disabled'
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(OUT / 'hook_premaster.wav'), '-af', cmd, '-c:a', 'pcm_s24le', str(OUT / 'hook_master.wav')], check=True)
    I1, LRA1, TP1 = lufs(OUT / 'hook_master.wav')
    if abs(I1 - TARGET) < 0.25 and TP1 <= -1.5: break
    gain += (TARGET - I1)
# per-stem loudness at the final gain (each stem alone, with the same micro-silence gate and master gain; the limiter is not applied)
stem_lufs = {}
for st, arr in smix.items():
    write_wav(OUT / f'stem_{st}.wav', arr * gate[:, None] * db(gain))
    stem_lufs[st] = round(lufs(OUT / f'stem_{st}.wav')[0], 2)
# gap check: exactly digital silence inside 9.18-9.36 s of the master
mw = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(OUT / 'hook_master.wav'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
mm = np.frombuffer(mw, dtype=np.float32).reshape(-1, 2)
gap_peak = float(np.abs(mm[int((s0 + 0.003) * SR): int(s1 * SR)]).max())  # after the 2 ms ramp-out
_g = np.abs(mm).max(axis=1) > 0
_z0 = int(s0 * SR); _zs = _z0
while _zs < len(mm) and not _g[_zs]: _zs += 1
_a0 = _z0
while _a0 < len(mm) and _g[_a0]: _a0 += 1          # first exact zero after the ramp
_a1 = _a0
while _a1 < len(mm) and not _g[_a1]: _a1 += 1      # first non-zero sample after the gap
exact_zero_s = [round(_a0 / SR, 4), round(_a1 / SR, 4)]
before = float(np.sqrt((mm[int((s0 - 0.25) * SR): int((s0 - 0.01) * SR)] ** 2).mean())); after = float(np.sqrt((mm[int((s1 + 0.01) * SR): int((s1 + 0.25) * SR)] ** 2).mean()))

summary = dict(
    duration_s=DUR, sample_rate=SR, synthesized_cues=0, cue_count=len(cues), sources_used=sorted(used),
    level_convention='each cut peak-normalised to -1 dBFS, then gain_db; master = one linear gain + alimiter (limit 0.80 linear = -1.94 dBFS sample peak)',
    premaster_lufs=round(I0, 2), master_gain_db=round(gain, 2), master_lufs=I1, master_lra=LRA1, master_true_peak_dbtp=TP1,
    bed_levels_db={'breeze_bed': -19.5, 'bass_bloom': -24.0, 'paper_glide': -21.0, 'paper_flicks': [-20.0, -21.0, -22.0], 'paper_brush': -23.0},
    stem_integrated_lufs_at_master_gain=stem_lufs,
    micro_silence_s=[round(s0, 3), round(s1, 3)], micro_silence_peak_in_master_after_2ms_ramp=gap_peak, micro_silence_exact_digital_zero_s=exact_zero_s, rms_before_silence=round(before, 5), rms_after_silence_start=round(after, 5),
    note='Nobody has listened: machine-measured only. Freesound previews are 128 kbps mp3 (the lossless originals need a login).',
)
(OUT / 'sfx_cue_log.json').write_text(json.dumps(dict(summary=summary, cues=sorted(cues, key=lambda c: c['t'])), indent=1, ensure_ascii=False))
man = []
for sid in sorted(used):
    m = META[sid]
    man.append(dict(id=sid, title=m['title'].rsplit(' by ', 1)[0], creator=m['user'], page=m['page'], preview_url=m['preview'], licence='CC0 1.0 (the sound page links https://creativecommons.org/publicdomain/zero/1.0/)',
                    licence_checked_on_page=bool(m.get('cc0_on_page')), duration_of_preview_s=m['preview_dur_s'], sha256_preview_mp3=m['sha256'], bytes=m['bytes'], synthesized=False,
                    used_for=sorted({c['cue'] for c in cues if c['source_id'] == sid}), windows_and_filters=[dict(cue=c['cue'], window_s=c['window_s'], filter=c['filter'], gain_db=c['gain_db']) for c in cues if c['source_id'] == sid]))
(OUT / 'sfx_manifest.json').write_text(json.dumps(dict(note='Real recordings only. Freesound HQ previews (128 kbps mp3) fetched from the CDN; licence read on each sound page. The lossless originals need a Freesound login and were not used.', sources=man), indent=1, ensure_ascii=False))
print(json.dumps(summary, indent=1))
