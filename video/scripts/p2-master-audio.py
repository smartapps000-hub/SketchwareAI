#!/usr/bin/env python3
"""p2-master-audio.py - the whole Part 2 soundtrack on the master clock (voice + his face clip + holds with music / SFX + his outro), dual-mono stereo -14 LUFS.

  python3 scripts/p2-master-audio.py --voice <voice_full_-14LUFS.wav> --out-dir out/p2master/audio [--video silent.mp4 --mux final.mp4]

Inputs (all read from the repository except the voice file, which stays in the session scratchpad):
  src/data/p2MasterClock.json        segments, face, holds (from config/p2-master-edl.json)
  src/data/p2cues/<segment-id>.json  [{"t": seconds from the segment start, "sfx": "<file in public/assets/p2hook/sfx or a synth name>", "gain_db": dB re the voice's speech level}]
  assets/brand/face-intro-welcome-clean.mp4 (his clip, UNTRIMMED, level-matched to the voice by one gain and the transparent limiter, no EQ / pitch)
  assets/channel-brand/audio/cuts/outro_line_clean.wav and jaihind_sting.wav (his own outro line and the sting)

What it does (nothing else): places the approved voice on the master clock (a 12 ms fade at each cut inside a pause), inserts silence for every hold, lays the face clip at
face.start_s, fills the HOLDS and the first 3.6 s of the outro with an original synthesized music bed (no third-party music; none under speech), adds the cue SFX (real files from
public/assets/p2hook/sfx, or the original synthesized hits riser / impact / ding / unlock / wow / stamp / sparkle / bass_drop), and levels the sum to --target-lufs as a STEREO
(dual-mono) file with a light look-ahead limiter first. A cue that starts under speech stays at least 9 dB under the voice in the same 400 ms; a cue in a hold follows its gain_db.
Reports LUFS (stereo and mono-meter), sample peak and ffmpeg's true peak, every cue's margin, and writes master_audio.wav + master_audio.json.
Requires numpy scipy soundfile pyloudnorm ffmpeg.
"""
import argparse, importlib.util, json, os, subprocess, sys, tempfile
from math import gcd
import numpy as np
import scipy.signal as ss
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REPO = os.path.dirname(ROOT)
SR = 48000


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), os.path.join(HERE, name + ".py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def decode(path):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, "a.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", w], check=True)
        x, _ = sf.read(w, dtype="float64")
    return x


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def speech_rms_db(x):
    f = int(0.02 * SR)
    n = len(x) // f
    r = np.sqrt((x[: n * f].reshape(n, f) ** 2).mean(1))
    db = 20 * np.log10(r + 1e-12)
    return 20 * np.log10(np.sqrt((r[db > db.max() - 25] ** 2).mean()) + 1e-12)


def loudest_rms_db(x, win=0.2):
    w = int(win * SR)
    if len(x) <= w:
        return rms_db(x)
    step = int(0.01 * SR)
    return max(rms_db(x[s:s + w]) for s in range(0, len(x) - w + 1, step))


def lufs_stereo(x):
    import pyloudnorm as pyln
    return float(pyln.Meter(SR).integrated_loudness(np.stack([x, x], axis=1)))


def lufs_mono(x):
    import pyloudnorm as pyln
    return float(pyln.Meter(SR).integrated_loudness(x))


def fade_edges(x, a=0.012, b=0.012):
    x = x.copy()
    na, nb = min(int(a * SR), len(x) // 2), min(int(b * SR), len(x) // 2)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


# ---------------------------------------------------------------- original synthesized sound (no third-party material)
def _env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def synth(name):
    rng = np.random.default_rng(20261210 + sum(map(ord, name)))
    t = lambda s: np.arange(int(s * SR)) / SR
    if name == "riser":
        tt = t(1.3)
        f = 180 * (2600 / 180) ** (tt / tt[-1])
        ph = 2 * np.pi * np.cumsum(f) / SR
        nz = ss.lfilter(*ss.butter(2, [900 / (SR / 2), 7000 / (SR / 2)], "band"), rng.standard_normal(len(tt)))
        x = (0.6 * np.sin(ph) + 0.35 * nz) * (tt / tt[-1]) ** 1.6
        x[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    elif name == "impact":
        tt = t(0.8)
        x = np.sin(2 * np.pi * (45 + 70 * np.exp(-tt * 14)) * tt) * np.exp(-tt * 5.5)
        x += 0.5 * ss.lfilter(*ss.butter(2, 900 / (SR / 2)), rng.standard_normal(len(tt))) * np.exp(-tt * 28)
    elif name == "ding":
        tt = t(1.3)
        x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in ((1318, 1.0, 3.2), (1976, 0.45, 4.5), (2637, 0.28, 6.0)))
    elif name == "unlock":
        x = np.zeros(int(0.9 * SR))
        for s0 in (0.0, 0.16):
            n = int(0.012 * SR)
            c = ss.lfilter(*ss.butter(2, [1500 / (SR / 2), 6000 / (SR / 2)], "band"), rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.003 * SR))
            i = int(s0 * SR)
            x[i:i + n] += c * 1.2
        for s0, f in ((0.30, 880), (0.38, 1320)):
            tt = t(0.5)
            i = int(s0 * SR)
            seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) * 0.6
            x[i:i + len(seg)] += seg[: max(0, len(x) - i)]
    elif name == "wow":
        tt = t(1.0)
        g = 1 + 0.06 * np.minimum(1, tt / 0.25)
        x = sum(np.sin(2 * np.pi * f * g * tt) for f in (523.25, 659.25, 783.99)) / 3 * _env(len(tt), 0.01, 0.35)
        x += 0.2 * ss.lfilter(*ss.butter(2, 4500 / (SR / 2), "high"), rng.standard_normal(len(tt))) * np.exp(-tt * 14)
    elif name == "stamp":
        tt = t(0.35)
        x = np.sin(2 * np.pi * (60 + 90 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 16)
        n = int(0.01 * SR)
        x[:n] += ss.lfilter(*ss.butter(2, 2500 / (SR / 2), "high"), rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.002 * SR))
    elif name == "sparkle":
        x = np.zeros(int(1.0 * SR))
        for i in range(14):
            s0 = int(rng.uniform(0, 0.55) * SR)
            f = rng.uniform(2200, 5200)
            tt = t(0.3)
            seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18) * rng.uniform(0.3, 0.8)
            x[s0:s0 + len(seg)] += seg[: len(x) - s0]
    elif name == "bass_drop":
        tt = t(1.1)
        x = np.sin(2 * np.pi * np.cumsum(140 * (35 / 140) ** (tt / tt[-1])) / SR) * np.exp(-tt * 2.6)
    elif name == "boom":
        # heavy reaction boom: sub thump (90 -> 32 Hz) + low-passed noise burst + a 1.6 s ring-out, all original
        tt = t(1.8)
        f = 32 + 70 * np.exp(-tt * 9)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.4)
        n = int(0.09 * SR)
        x[:n] += 0.9 * ss.lfilter(*ss.butter(2, 1800 / (SR / 2)), rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.02 * SR))
        x += 0.25 * np.sin(2 * np.pi * 61 * tt) * np.exp(-tt * 1.7)
    elif name == "pop":
        # comic pop: rising sine chirp + a tiny click, 0.18 s
        tt = t(0.22)
        x = np.sin(2 * np.pi * np.cumsum(420 + 1500 * np.minimum(1, tt / 0.05)) / SR) * np.exp(-tt * 22)
        x[: int(0.004 * SR)] += np.linspace(0.6, 0, int(0.004 * SR))
    elif name == "crash":
        # mind-blown crash: filtered noise sweep up + sub impact + shimmering tail
        tt = t(1.5)
        nz = ss.lfilter(*ss.butter(2, [600 / (SR / 2), 9000 / (SR / 2)], "band"), rng.standard_normal(len(tt)))
        x = 0.7 * nz * np.exp(-tt * 3.2) * np.minimum(1, tt / 0.01)
        x += np.sin(2 * np.pi * (38 + 60 * np.exp(-tt * 12)) * tt) * np.exp(-tt * 3.5)
        x += 0.12 * np.sin(2 * np.pi * 2093 * tt) * np.exp(-tt * 2.4)
    elif name == "wave_thud":
        # water-wave slam "vrush ... gib": a fast rising-then-falling noise swish (0-0.34 s), a deep liquid thud with a pitch drop at 0.12 s,
        # two bubble chirps ("gib") and a splashy low-passed tail. All original.
        tt = t(1.7)
        sw = ss.lfilter(*ss.butter(2, [500 / (SR / 2), 6500 / (SR / 2)], "band"), rng.standard_normal(len(tt)))
        env_sw = np.where(tt < 0.14, (tt / 0.14) ** 1.5, np.exp(-(tt - 0.14) * 7.0))
        x = 0.8 * sw * env_sw
        th0 = int(0.12 * SR)
        tq = np.arange(len(tt) - th0) / SR
        x[th0:] += 1.15 * np.sin(2 * np.pi * np.cumsum(38 + 95 * np.exp(-tq * 11)) / SR) * np.exp(-tq * 3.1)
        x[th0:] += 0.5 * ss.lfilter(*ss.butter(2, 1400 / (SR / 2)), rng.standard_normal(len(tq))) * np.exp(-tq * 9)
        for b0, f0 in ((0.19, 340), (0.27, 520)):
            n = int(0.075 * SR)
            tb = np.arange(n) / SR
            ch = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.6 * tb / 0.075)) / SR) * np.exp(-tb * 38)
            i = int(b0 * SR)
            x[i:i + n] += 0.55 * ch[: max(0, len(x) - i)]
    elif name == "metal_shimmer":
        # brushed-metal sheen sweep: bell-shaped high noise + inharmonic metallic glints (0.95 s)
        tt = t(0.95)
        bell = np.exp(-((tt - 0.34) / 0.2) ** 2)
        nz = ss.lfilter(*ss.butter(2, [3200 / (SR / 2), 11000 / (SR / 2)], "band"), rng.standard_normal(len(tt)))
        x = 0.55 * nz * bell
        for f, a, d, s0 in ((2930, 0.5, 5.5, 0.18), (4310, 0.42, 6.5, 0.3), (6170, 0.34, 7.5, 0.42), (8240, 0.22, 9.0, 0.5)):
            i = int(s0 * SR)
            seg = np.sin(2 * np.pi * f * t(0.6)) * np.exp(-t(0.6) * d) * a
            x[i:i + len(seg)] += seg[: max(0, len(x) - i)]
        x[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
        x[-int(0.08 * SR):] *= np.linspace(1, 0, int(0.08 * SR))
    elif name == "card_snap":
        # crisp UI snap: 3 ms click + short wooden thump (0.16 s)
        tt = t(0.16)
        x = np.sin(2 * np.pi * (190 + 140 * np.exp(-tt * 70)) * tt) * np.exp(-tt * 34) * 0.9
        n = int(0.006 * SR)
        x[:n] += ss.lfilter(*ss.butter(2, 2800 / (SR / 2), "high"), rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.0014 * SR)) * 1.1
    else:
        raise KeyError(name)
    x = x - x.mean()
    return x / (np.abs(x).max() + 1e-12) * 0.9


HERO_NAMES = {"boom", "crash", "wow", "wave_thud", "stamp", "impact", "unlock", "bass_drop", "metal_shimmer"}
TEXTURES = {"typing.wav", "chalk_slide.mp3"}
SYNTH = {"riser", "impact", "ding", "unlock", "wow", "stamp", "sparkle", "bass_drop", "boom", "pop", "crash", "wave_thud", "metal_shimmer", "card_snap"}


def bgm(dur, bpm=96):
    """warm A-minor pad + soft plucks, original, loopable in 4-bar steps"""
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
    beat = 60.0 / bpm
    bar = 4 * beat
    n_total = int(dur * SR)
    out = np.zeros(n_total + int(2 * bar * SR))
    lp = ss.butter(2, 1300 / (SR / 2))
    for k in range(int(np.ceil(dur / bar)) + 1):
        ch = chords[k % 4]
        n = int(bar * SR * 1.04)
        tt = np.arange(n) / SR
        env = np.minimum(1, tt / 0.4) * np.minimum(1, (bar * 1.04 - tt) / 0.6)
        pad = np.zeros(n)
        for m in ch:
            f = 440 * 2 ** ((m - 69) / 12)
            for det in (-0.004, 0.0, 0.004):
                pad += 2 * ((tt * f * (1 + det)) % 1) - 1
        pad = ss.lfilter(*lp, pad) * env
        s0 = int(k * bar * SR)
        out[s0:s0 + n] += pad[: len(out) - s0] * 0.5
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 24, ch[1] + 12, ch[0] + 12, ch[2] + 12]
        for j, m in enumerate(arp):
            f = 440 * 2 ** ((m - 69) / 12)
            nn = int(0.5 * SR)
            t2 = np.arange(nn) / SR
            pl = (2 / np.pi) * np.arcsin(np.sin(2 * np.pi * f * t2)) * np.exp(-t2 * 7) * 0.5
            i = s0 + int(j * beat / 2 * SR)
            if i + nn < len(out):
                out[i:i + nn] += pl
    x = out[:n_total]
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)          # unit RMS: the caller sets the level


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True, help="the approved track already levelled (p2-preview-audio.py -> voice_full_-14LUFS.wav), mono 48 kHz")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--target-lufs", type=float, default=-14.0, help="integrated loudness of the STEREO (dual-mono) file")
    ap.add_argument("--bgm-under", type=float, default=9.0, help="dB under the voice's speech level for the hold music (voice-free spans)")
    ap.add_argument("--bed-pct", type=float, default=5.0, help="v3 (owner 11 Dec): the music bed under the whole video, as a percentage of the voice's speech amplitude (5 %% = -26 dB)")
    ap.add_argument("--sfx-pct", type=float, default=97.0, help="v3 (owner 11 Dec): a cue's PEAK as a percentage of the voice peak (95-101 %%); its loudest 200 ms RMS never exceeds the voice's speech RMS")
    ap.add_argument("--hero-pct", type=float, default=100.0, help="same for hero cues (cue gain_db >= -1.5 in the cue file)")
    ap.add_argument("--sfx-rms-under", type=float, default=0.0, help="extra cap: a cue's loudest 200 ms RMS stays this many dB under the voice's speech RMS (the 30 s reference intro used 9-22 dB; the v3 default 0 = no extra cap)")
    ap.add_argument("--protect", action="append", default=[], help="start:end:pct (master seconds): cues that start inside the window are capped at pct %% of the voice peak so a sentence stays fully intelligible (owner, 11 Dec: the 00:52-01:01 sentence)")
    ap.add_argument("--duck-db", type=float, default=2.5, help="the voice dips this far for ~0.4 s under a loud cue that starts over speech (0 = off)")
    ap.add_argument("--sfx-trim-db", type=float, default=0.0, help="v3.1 (owner 11 Dec): every cue SFX (not the voice, bed or meme voices) this many dB softer than the computed level (3.5 = about 7-8 %% less amplitude)")
    ap.add_argument("--memes", help="v3.1: JSON list [{master_s, file, in_s, out_s, db_under_voice}] of real meme voice clips (files in public/assets/sfx/telugu-memes, git-ignored, never committed), placed on the master clock")
    ap.add_argument("--tail-fade", help="v3.1: START:END master seconds; everything fades to digital silence between them and stays silent to the end (owner 11 Dec: the video ends clean after 'Jai Bharat!')")
    ap.add_argument("--video")
    ap.add_argument("--mux")
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    clock = json.load(open(os.path.join(ROOT, "src/data/p2MasterClock.json")))
    tk = load("p2-charon-takes")
    lim = lambda x: tk.limiter(x, SR)[0]
    voice, vsr = sf.read(a.voice, dtype="float64")
    voice = voice if voice.ndim == 1 else voice.mean(axis=1)
    if vsr != SR:
        g = gcd(vsr, SR)
        voice = ss.resample_poly(voice, SR // g, vsr // g)
    vdb = speech_rms_db(voice)
    face, holds = clock["face"], clock["holds"]
    shift0 = clock["shift_after_face_s"]
    total = int(round(clock["total_s"] * SR))
    dry = np.zeros(total + SR)

    def master(v):
        if v < face["voice_cut_before_s"]:
            return v
        m = v + shift0
        for h in holds:
            if h["voice_at"] <= v:
                m += h["seconds"]
        return m

    # voice pieces: [0, cut_before) | [resume, hold1) | [hold1, hold2) | ...
    bounds = [(0.0, face["voice_cut_before_s"])]
    pts = [face["voice_resume_s"]] + [h["voice_at"] for h in sorted(holds, key=lambda h: h["voice_at"])]
    end_v = len(voice) / SR
    for i, p in enumerate(pts):
        q = pts[i + 1] if i + 1 < len(pts) else end_v
        if q > p:
            bounds.append((p, min(q, end_v)))
    pieces = []
    for (p, q) in bounds:
        seg = fade_edges(voice[int(p * SR):int(q * SR)])
        m0 = master(p)
        i0 = int(round(m0 * SR))
        dry[i0:i0 + len(seg)] += seg[: len(dry) - i0]
        pieces.append({"voice_s": round(p, 3), "voice_e": round(q, 3), "master_s": round(m0, 3)})

    report = {"voice_speech_rms_dbfs": round(vdb, 2), "pieces": pieces}
    # his face clip: one gain to the voice's speech level + the transparent limiter, nothing else
    fx = decode(os.path.join(REPO, "assets/brand/face-intro-welcome-clean.mp4"))
    fdb = speech_rms_db(fx)
    fgain = vdb - fdb
    fx = fx * 10 ** (fgain / 20)
    fx = lim(fx)
    i0 = int(round(face["start_s"] * SR))
    dry[i0:i0 + len(fx)] += fade_edges(fx, 0.002, 0.004)[: len(dry) - i0]
    report["face_clip"] = {"gain_db_to_match_voice": round(fgain, 2), "owner_asked_gain_db": 3.0, "samples": len(fx), "seconds": round(len(fx) / SR, 3)}

    # his outro line and the sting
    outro = next(s for s in clock["segments"] if s["id"] == "p2-outro")
    o0 = outro["start_s"]
    line = decode(os.path.join(REPO, "assets/channel-brand/audio/cuts/outro_line_clean.wav"))
    line = line * 10 ** ((vdb - speech_rms_db(line)) / 20)
    line = lim(line)
    sting = decode(os.path.join(REPO, "assets/channel-brand/audio/cuts/jaihind_sting.wav"))
    sting = sting * 10 ** ((vdb + 1.5 - loudest_rms_db(sting)) / 20)
    sting = lim(sting)
    for s0, x in ((o0 + 0.3, line), (o0 + 3.6, sting)):
        i = int(round(s0 * SR))
        dry[i:i + len(x)] += fade_edges(x, 0.003, 0.01)[: len(dry) - i]
    report["outro"] = {"line_at_s": round(o0 + 0.3, 3), "sting_at_s": round(o0 + 3.6, 3)}

    # music bed (v3): ONE continuous original bed under the whole video at --bed-pct of the voice's speech amplitude (5 % = -26 dB), rising to
    # the old hold level inside the voice-free holds and the first 3.6 s of the outro (zero dead air), all on one musical line
    bed_db_floor = 20 * np.log10(max(a.bed_pct, 0.1) / 100.0)
    hold_db = -a.bgm_under
    t_ax = np.arange(len(dry)) / SR
    gdb = np.full(len(dry), bed_db_floor)
    hold_spans = [(s["start_s"], s["end_s"], hold_db) for s in clock["segments"] if s["kind"] == "hold"] + [(o0, o0 + 3.6, hold_db - 8.0)]
    for (s0, s1, lvl) in hold_spans:
        ramp = np.clip(np.minimum((t_ax - s0) / 0.35, (s1 - t_ax) / 0.4), 0, 1)
        gdb = np.maximum(gdb, bed_db_floor + (lvl - bed_db_floor) * ramp * (t_ax >= s0) * (t_ax <= s1))
    bed = bgm(len(dry) / SR + 0.2)[: len(dry)] * 10 ** ((vdb + gdb) / 20)
    bed = fade_edges(bed, 0.5, 0.5)

    # cue SFX
    sfx_dir = os.path.join(ROOT, "public/assets/p2hook/sfx")
    cache, rep, stem = {}, [], np.zeros(len(dry))
    duck = np.ones(len(dry))
    w400 = int(0.4 * SR)
    vpeak = float(np.abs(voice).max())
    for seg in clock["segments"]:
        cf = os.path.join(ROOT, "src/data/p2cues", seg["id"] + ".json")
        if not os.path.exists(cf):
            continue
        for c in json.load(open(cf)):
            name = c["sfx"]
            if name not in cache:
                cache[name] = synth(name) if name in SYNTH else decode(os.path.join(sfx_dir, name))
            x = cache[name].copy()
            if name not in SYNTH:
                lead = np.where(np.abs(x) > np.abs(x).max() * 10 ** (-50 / 20))[0]
                x = x[max(0, (lead[0] if len(lead) else 0) - int(0.005 * SR)):]
                x = x[: int(1.6 * SR)]
                fo = min(int(0.06 * SR), len(x) // 2)
                x[-fo:] *= np.linspace(1, 0, fo)
            t0 = seg["start_s"] + float(c["t"])
            s0 = int(round(t0 * SR))
            if s0 >= len(dry) - 10:
                continue
            nearby = dry[s0:s0 + w400]
            local = rms_db(nearby) if len(nearby) > 1000 else -99.0
            over_speech = local > -45.0
            want = float(c.get("gain_db", -10.0))
            hero = want >= -1.5 or name in HERO_NAMES
            pct = (a.hero_pct if hero else a.sfx_pct) / 100.0
            for pr in a.protect:
                ps, pe, pp = (float(v) for v in pr.split(":"))
                if ps <= t0 <= pe and over_speech:
                    pct = min(pct, pp / 100.0)
            if name in TEXTURES:                                                   # continuous textures (typing) would mask the words for seconds: 60 %
                pct = min(pct, 0.60)
            cur = loudest_rms_db(x[: int(0.6 * SR)])
            ref = max(min(vdb, local), vdb - 6.0) if over_speech else vdb        # follows a quieter local voice level, but never more than 6 dB below the speech level
            g_rms = 10 ** ((ref - a.sfx_rms_under - cur) / 20)                                       # loudest 200 ms RMS = the voice's speech RMS at most
            g_pk = pct * vpeak / (np.abs(x).max() + 1e-12)                         # cue peak = pct of the voice peak
            gain = min(g_rms, g_pk)
            if over_speech and a.duck_db > 0:
                dn = int(0.40 * SR)
                env = np.ones(dn)
                at, rl = int(0.04 * SR), int(0.25 * SR)
                env[:at] = np.linspace(1, 10 ** (-a.duck_db / 20), at)
                env[at:dn - rl] = 10 ** (-a.duck_db / 20)
                env[dn - rl:] = np.linspace(10 ** (-a.duck_db / 20), 1, rl)
                duck[s0:s0 + dn] = np.minimum(duck[s0:s0 + dn], env[: len(duck[s0:s0 + dn])])
            x = x * gain * 10 ** (-a.sfx_trim_db / 20)
            e0 = min(len(stem), s0 + len(x))
            stem[s0:e0] += x[: e0 - s0]
            rep.append({"segment": seg["id"], "t": c["t"], "sfx": name, "master_s": round(t0, 3), "over_speech": bool(over_speech), "hero": bool(hero),
                        "peak_pct_of_voice_peak": round(100 * float(np.abs(x).max()) / vpeak, 1),
                        "margin_db_under_speech": round(local - rms_db(x[: w400]), 1) if over_speech else None})
    # v3.1: real meme voice clips, placed on the master clock inside voice-free holds (they never cover a spoken word); level = the voice's speech RMS minus db_under_voice
    memes_bus = np.zeros(len(dry))
    report["memes"] = []
    if a.memes:
        for mm in json.load(open(a.memes)):
            mx = decode(os.path.join(ROOT, "public/assets/sfx/telugu-memes", mm["file"]))
            mx = mx[int(mm.get("in_s", 0.0) * SR): int(mm["out_s"] * SR)] if mm.get("out_s") else mx[int(mm.get("in_s", 0.0) * SR):]
            fi, fo = int(0.012 * SR), int(0.06 * SR)
            mx[:fi] *= np.linspace(0, 1, fi)
            mx[-fo:] *= np.linspace(1, 0, fo)
            mx = mx * 10 ** ((vdb - float(mm.get("db_under_voice", 3.0)) - loudest_rms_db(mx)) / 20)
            i0 = int(round(mm["master_s"] * SR))
            local = rms_db(dry[i0:i0 + len(mx)])
            assert local < -45.0, "meme voice would land on speech (%s at %.2f s, local %.1f dB)" % (mm["file"], mm["master_s"], local)
            memes_bus[i0:i0 + len(mx)] += mx[: len(memes_bus) - i0]
            sd = float(mm.get("stem_duck_db", 6.0))                    # the cue SFX around the meme dip so the catchphrase is clearly heard (stem only: the voice is silent here)
            if sd > 0:
                w0, w1 = max(0, i0 - int(0.03 * SR)), min(len(stem), i0 + len(mx) + int(0.12 * SR))
                ramp = int(0.04 * SR)
                env = np.full(w1 - w0, 10 ** (-sd / 20))
                env[:ramp] = np.linspace(1, 10 ** (-sd / 20), ramp)
                env[-ramp:] = np.linspace(10 ** (-sd / 20), 1, ramp)
                stem[w0:w1] *= env
            report["memes"].append({"file": mm["file"], "master_s": mm["master_s"], "seconds": round(len(mx) / SR, 3), "loudest_rms_db_under_voice": mm.get("db_under_voice", 3.0), "peak_pct_of_voice_peak": round(100 * float(np.abs(mx).max()) / vpeak, 1)})
    mix = dry * duck + bed + stem + memes_bus
    mix = mix[: total + int(0.4 * SR)]
    if a.tail_fade:                                                  # v3.1: clean ending, fade to digital silence, nothing (speech residue, reverb, bed) after it
        t0f, t1f = (float(v) for v in a.tail_fade.split(":"))
        tt = np.arange(len(mix)) / SR
        env = np.where(tt <= t0f, 1.0, np.where(tt >= t1f, 0.0, 0.5 * (1 + np.cos(np.pi * (tt - t0f) / (t1f - t0f)))))
        mix = mix * env
        report["tail_fade"] = {"start_s": t0f, "end_s": t1f}
    mix = lim(mix)                                              # light, transparent: only where a peak passes -1.5 dBFS
    # level the STEREO (dual-mono) file to the target; the mono-meter reads 3 dB lower
    cur = lufs_stereo(mix)
    mix = mix * 10 ** ((a.target_lufs - cur) / 20)
    pk = float(np.abs(mix).max())
    if pk > 10 ** (-1.2 / 20):
        mix = mix * (10 ** (-1.2 / 20) / pk)
    out_wav = os.path.join(a.out_dir, "master_audio.wav")
    sf.write(out_wav, np.stack([mix, mix], axis=1), SR, subtype="PCM_24")
    ebu = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", out_wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    summary = ebu[ebu.rfind("Summary:"):]
    try:
        v_l, s_l = lufs_stereo(dry * duck), lufs_stereo(stem)
        report["balance"] = {"voice_lufs": round(v_l, 1), "sfx_stem_lufs": round(s_l, 1), "sfx_stem_under_voice_db": round(v_l - s_l, 1), "bed_floor_db_re_voice_speech": round(bed_db_floor, 1),
                             "reference_30s_intro_stem_under_voice_db": 14.3, "cues_peak_pct_of_voice_peak_median": round(float(np.median([r["peak_pct_of_voice_peak"] for r in rep])), 1),
                             "cue_count": len(rep), "hero_cues": sum(1 for r in rep if r["hero"])}
        # voice-vs-everything-else clarity, 100 ms frames where the voice is active (SNR of the voice against SFX + bed)
        fr = int(0.1 * SR)
        n = (len(dry) // fr) * fr
        vv = (dry * duck)[:n].reshape(-1, fr)
        oo = (stem + bed)[:n].reshape(-1, fr)
        vr = 20 * np.log10(np.sqrt((vv ** 2).mean(1)) + 1e-9)
        orr = 20 * np.log10(np.sqrt((oo ** 2).mean(1)) + 1e-9)
        act = vr > -35
        snr = (vr - orr)[act]
        tt0 = (np.arange(n // fr) * 0.1)[act]
        win = (tt0 >= 52.0) & (tt0 <= 61.2)
        report["balance"]["voice_snr_db_vs_sfx_and_bed"] = {"p10": round(float(np.percentile(snr, 10)), 1), "median": round(float(np.median(snr)), 1), "share_below_0db": round(float((snr < 0).mean()), 3),
                                                            "sentence_52_61_median": round(float(np.median(snr[win])), 1) if win.any() else None,
                                                            "sentence_52_61_share_below_0db": round(float((snr[win] < 0).mean()), 3) if win.any() else None}
    except Exception as e:  # report only
        report["balance"] = {"error": str(e)}
    report.update({"stereo_lufs": round(lufs_stereo(mix), 2), "mono_meter_lufs": round(lufs_mono(mix), 2), "sample_peak_dbfs": round(20 * np.log10(np.abs(mix).max()), 2),
                   "ffmpeg_ebur128": " ".join(summary.split())[:400], "cues": rep, "seconds": round(len(mix) / SR, 3),
                   "note": "dual-mono stereo at -14 LUFS integrated reads about -17 LUFS on a mono meter; YouTube normalises either way"})
    json.dump(report, open(os.path.join(a.out_dir, "master_audio.json"), "w"), indent=1)
    worst = [r["margin_db_under_speech"] for r in rep if r["margin_db_under_speech"] is not None]
    print("stereo LUFS %.2f, mono-meter %.2f, sample peak %.2f dBFS, %d cues (%d over speech, worst margin %s dB)" % (
        report["stereo_lufs"], report["mono_meter_lufs"], report["sample_peak_dbfs"], len(rep), len(worst), min(worst) if worst else "-"))
    print(report["ffmpeg_ebur128"])
    print("balance:", json.dumps(report.get("balance")))
    print("face clip gain %.2f dB to match the voice (owner asked +3.0)" % fgain)
    if a.video and a.mux:
        vd = float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration", "-of", "csv=p=0", a.video]).decode().strip())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", out_wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k",
                        "-af", "apad", "-t", "%.3f" % vd, a.mux], check=True)
        print("muxed ->", a.mux, "(picture copied, audio padded to %.3f s)" % vd)


if __name__ == "__main__":
    main()
