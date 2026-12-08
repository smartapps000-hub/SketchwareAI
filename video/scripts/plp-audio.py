#!/usr/bin/env python3
"""Master audio for the PlpTutorial (2027 Telugu calendars, Part 1).

Reads the edit decision list written by scripts/plp-build.py (plp_plan.json: voice pieces, SFX cues) and builds one
stereo 48 kHz master (public/assets/tutorial/master_audio.wav, git-ignored: no audio is ever committed).

Voices (owner's rulings, 5 Dec 2026): natural, no robotic filtering.
  his recording  : high-pass 60 Hz + a light afftdn (nr 9, nf -55, tn 1) only; no EQ, gate, pitch or de-reverb.
  AI Studio voice: left as it is (50 Hz high-pass for DC only).
  each voice matched to -16 LUFS on the pieces actually used, then his x1.04 (+3..5 %) and the AI x0.975 (-2..3 %).
  pieces are cut with 60 ms equal-power crossfades centred on each joint; a shared room tone (-62 dBFS) sits under the
  speech so the switch between the two voices never turns into a gate.
Intro        : coded (no intro clip audio since 6 Dec 2026: the old clip carried a jarring beat at 0:11-0:15).
Closing      : the owner's own recording (teaser_v218_jaihind.wav, 0.30-4.78 s = "Mee andari premabhimanaltho mee AiTechApp, Jai Hind,
               Jai Bharat!"), played in full, last, level-matched to the voices, ducking the bed like the other voices.
BGM          : synthesised ambient pad + soft plucks (no copyright issue), continuous from the first second to the last (fade-out over
               the closing hold); peak never above 5 %, 2-3 % under speech, 4.5 % in gaps; the stem is soft-compressed and carries mid/high
               content (plucks to 5 kHz) so it is still audible on a phone speaker at those peak caps.
SFX          : picked from the private library by name (see SFX table), each placed at or after its visual onset.
Master       : -14 LUFS integrated, true peak <= -1 dBTP (measured with ffmpeg ebur128 at the end).

SFX cap      : opt-in (--sfx-cap, owner's SFXLEVEL rule of 7 Dec 2026): every cue that starts under speech is lowered, if needed, until its first
               400 ms are SFX_CAP_TARGET_DB under the voice (plp-audio-gate.py reads the same measurement). Without the flag nothing changes.

Usage: wv/bin/python scripts/plp-audio.py --plan PLAN.json --rec rec48.wav --gen gen48.wav [--out master.wav] [--sfx-cap]
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

SR = 48000
LIB = "/home/user/video-sources/sources/sfx/master-sfx-library"
JAIHIND = "/home/user/video-sources/sources/raw/voice/teaser_v218_jaihind.wav"

# name -> (library file, max seconds, fade-out ms, gain trim dB).  Chosen by spectral analysis (sfxscan.py): the sounds were
# not auditioned in this session, so the choice is by centroid, attack and decay only.
SFX = {
    "whoosh_a":     ("Whooshes & Swishes/SFX - Swipe 10.wav", 0.95, 220, 0.0),
    "whoosh_b":     ("Whooshes & Swishes/SFX - Swipe 9.wav", 0.95, 220, 0.0),
    "whoosh_c":     ("Whooshes & Swishes/SFX - Fast Swoosh 9.wav", 1.10, 260, 0.0),
    "phone_whoosh": ("Whooshes & Swishes/universfield-swoosh-07-351043.mp3", 1.10, 260, 0.0),
    "arrow_move":   ("Whooshes & Swishes/whoosh-6316.mp3", 0.48, 120, -1.0),
    "thud_a":       ("Impacts & Hits/Hit, Impact, Granular (3).wav", 0.55, 160, -2.0),
    "thud_b":       ("Impacts & Hits/Hit, Impact, Granular (5).wav", 0.70, 200, -2.0),
    "phone_thud":   ("Impacts & Hits/Hit, Impact, Granular (4).wav", 0.90, 400, -3.0),
    "pop_a":        ("Pops & Bubbles/SFX - Pop 13.wav", 0.26, 60, 0.0),
    "pop_b":        ("Pops & Bubbles/SFX - Pop 2.wav", 0.30, 70, 0.0),
    "text_pop":     ("Pops & Bubbles/floraphonic-ui-pop-up-4-197890.mp3", 0.50, 120, 0.0),
    "tick_soft":    ("Button/Granular, Button, Select (23).wav", 0.17, 50, 0.0),
    "click_soft":   ("Button/Granular, Button, Select (34).wav", 0.27, 60, 0.0),
    "tap":          ("Button/Granular, Button, Select (19).wav", 0.17, 50, 0.0),
    "chime_a":      ("Tonal Sounds & Notifications/SFX - Notification 1.wav", 1.60, 700, 0.0),
    "chime_b":      ("Tonal Sounds & Notifications/SFX - Notification 4.wav", 1.60, 700, 0.0),
    "chime_micro":  ("Tonal Sounds & Notifications/SFX - Notification 8.wav", 0.60, 300, 0.0),
    "type_burst":   ("Type & Keyboard/Keyboard/Keyboard 3-4 letter.wav", 0.60, 90, 0.0),
}


def db(x):
    return 10 ** (x / 20.0)


# The gate's number is 6.0 dB (plp-audio-gate.py SFX_MARGIN_DB, never lowered); the cap aims 0.25 dB past it so the report's 2-decimal rounding and
# the master limiter can never tip a cue back under.
SFX_CAP_TARGET_DB = 6.25
SFX_WINDOW_S = 0.4  # the part of an effect that can mask a syllable: its first 400 ms (same window as the SFXLEVEL measurement)


def cap_sfx(cues, known, sfx_sound, voice, n_total):
    """Per-cue gain cap. Builds the SFX bus like the normal path but with one extra gain cut (dB) per cue; for every cue that starts under speech
    (voice 400 ms RMS above -45 dB, as in the measurement) whose first 400 ms are less than SFX_CAP_TARGET_DB under the voice, every cue that
    sounds in that window is lowered by the shortfall (the largest one it is asked for). Attenuation only ever lowers a window's energy, so a window
    that passes keeps passing and the loop ends in a pass or two. Returns the stereo bus and a report dict."""
    win = int(SFX_WINDOW_S * SR)
    items = []
    for c in cues:
        if c["n"] not in known:
            continue
        x, trim = sfx_sound(c["n"])
        i0 = int(round(c["t"] * SR))
        if i0 < 0 or i0 >= n_total:
            continue
        items.append({"cue": c["n"], "t": c["t"], "i0": i0, "x": x, "g": db(c["db"] + trim), "cut": 0.0, "n": min(len(x), n_total - i0)})
    judged = []
    for k, it in enumerate(items):
        i0 = it["i0"]
        if i0 + win > n_total:
            continue
        v_db = 10 * np.log10(float(np.mean(voice[i0:i0 + win] ** 2)) + 1e-12)
        if v_db >= -45.0:
            judged.append((k, v_db))

    def build():
        m = np.zeros(n_total)
        for it in items:
            m[it["i0"]:it["i0"] + it["n"]] += it["x"][:it["n"]] * (it["g"] * db(-it["cut"]))
        return m

    passes = 0
    while True:
        m = build()
        need = {}
        for k, v_db in judged:
            i0 = items[k]["i0"]
            s_db = 10 * np.log10(float(np.mean(m[i0:i0 + win] ** 2)) + 1e-12)
            short = SFX_CAP_TARGET_DB - (v_db - s_db)
            if short <= 0:
                continue
            for j, jt in enumerate(items):
                if jt["i0"] < i0 + win and jt["i0"] + jt["n"] > i0:
                    need[j] = max(need.get(j, 0.0), short)
        if not need or passes >= 12:
            break
        for j, cut_db in need.items():
            items[j]["cut"] += cut_db
        passes += 1
    cut_items = [it for it in items if it["cut"] > 0]
    rep = {"enabled": True, "target_margin_db": SFX_CAP_TARGET_DB, "passes": passes, "cues_lowered": len(cut_items),
           "max_cut_db": round(max((it["cut"] for it in cut_items), default=0.0), 2),
           "cues_cut_over_10db": [{"cue": it["cue"], "t": round(it["t"], 2), "cut_db": round(it["cut"], 1)} for it in cut_items if it["cut"] > 10.0],
           "converged": not need}
    return np.stack([m, m], 1), rep


def load_mono(path, sr=SR):
    x, r = sf.read(path, always_2d=True)
    x = x.mean(1).astype(np.float64)
    if r != sr:
        g = np.gcd(int(r), int(sr))
        x = signal.resample_poly(x, sr // g, int(r) // g)
    return x


def ffmpeg(args):
    r = subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr)


def rms_db(x):
    return 10 * np.log10(np.mean(x ** 2) + 1e-12)


def active_level(x, sr=SR):
    """RMS (dB) of the speech-active 20 ms frames of x (frames within 30 dB of the loudest, above -50 dBFS)."""
    n = sr // 50
    m = len(x) // n
    if m == 0:
        return -90.0
    f = x[: m * n].reshape(m, n)
    r = 10 * np.log10(np.mean(f ** 2, axis=1) + 1e-12)
    keep = r > max(-50.0, r.max() - 30.0)
    return float(10 * np.log10(np.mean(10 ** (r[keep] / 10)) + 1e-12)) if keep.any() else -90.0


def cut(src, s, e, margin):
    a = max(0, int(round((s - margin) * SR)))
    b = min(len(src), int(round((e + margin) * SR)))
    return src[a:b].copy(), s - a / SR  # second value: seconds from the start of the cut to the nominal start


def place(buf, x, start_s, fade_in, fade_out, pre):
    """Add x so that its nominal start (after `pre` seconds of margin) lands on start_s. Fades are equal-power."""
    i0 = int(round((start_s - pre) * SR))
    n = len(x)
    y = x.copy()
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    if fi > 0:
        t = np.linspace(0, np.pi / 2, fi, endpoint=False)
        y[:fi] *= np.sin(t)
    if fo > 0:
        t = np.linspace(0, np.pi / 2, fo, endpoint=False)
        y[-fo:] *= np.cos(t)
    a, b = max(0, i0), min(len(buf), i0 + n)
    if b > a:
        buf[a:b] += y[a - i0: b - i0]


def pink(n, rng):
    w = rng.standard_normal(n)
    sp = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    sp /= np.sqrt(f)
    sp[f > 9000] *= 0.3
    x = np.fft.irfft(sp, n)
    return x / (np.std(x) + 1e-12)


def synth_bgm(total_s, rng):
    """Slow ambient pad (Dmaj9 - Bm11 - Gmaj9 - A6/9, 4 s each) with sparse soft bell plucks; returns stereo peak-normalised."""
    n = int((total_s + 4) * SR)
    t = np.arange(n) / SR
    chords = [[50, 54, 57, 61, 64], [47, 50, 54, 57, 64], [43, 47, 50, 54, 57], [45, 49, 52, 54, 59]]
    CH = 4.0
    mid = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    L = np.zeros(n)
    R = np.zeros(n)
    nch = int((total_s + 4) / CH) + 1
    for ci in range(nch):
        notes = chords[ci % 4]
        a = int(ci * CH * SR)
        ln = int((CH + 3.0) * SR)
        b = min(n, a + ln)
        m = b - a
        if m <= 0:
            continue
        tt = np.arange(m) / SR
        env = np.minimum(1, tt / 1.6) ** 2 * np.minimum(1, (CH + 3.0 - tt) / 1.8) ** 2
        lfo = 1 + 0.10 * np.sin(2 * np.pi * 0.11 * tt + ci)
        for k, mn in enumerate(notes):
            f0 = mid(mn)
            for det, pan in ((0.9977, 0.30), (1.0023, 0.70)):
                ph = rng.uniform(0, 2 * np.pi)
                s = np.zeros(m)
                for h in range(1, 6):
                    s += np.sin(2 * np.pi * f0 * det * h * tt + ph * h) / (h ** 2.1)
                s *= env * lfo * (0.9 if k == 0 else 0.55)
                L[a:b] += s * (1 - pan)
                R[a:b] += s * pan
    # plucked arpeggio (96 bpm quarter notes, chord tones one and two octaves up) + sparse bells: the mid / high content that a phone speaker
    # can actually reproduce (the pad alone sits below 700 Hz and vanished on phones)
    step = 0.625
    k = 0
    for ti in np.arange(0.6, total_s, step):
        ci = int(ti // CH) % 4
        notes = chords[ci]
        mn = notes[[1, 2, 3, 4, 3, 2][k % 6]] + (12 if k % 4 != 3 else 24)
        k += 1
        f0 = mid(mn)
        a = int(ti * SR)
        m = int(0.9 * SR)
        if a + m > n:
            break
        tt = np.arange(m) / SR
        s = (np.sin(2 * np.pi * f0 * tt) + 0.45 * np.sin(2 * np.pi * 2 * f0 * tt) + 0.2 * np.sin(2 * np.pi * 3 * f0 * tt)) * np.exp(-tt / 0.22)
        s[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
        pan = 0.3 + 0.4 * ((k * 0.37) % 1.0)
        amp = 0.30 if k % 2 == 0 else 0.20
        L[a:a + m] += amp * s * (1 - pan) * 2
        R[a:a + m] += amp * s * pan * 2
    for ti in np.arange(1.0, total_s, 2.5):
        ti += rng.uniform(-0.12, 0.12)
        ci = int(ti // CH) % 4
        mn = chords[ci][int(rng.integers(1, 5))] + 24
        f0 = mid(mn)
        a = int(ti * SR)
        m = int(1.6 * SR)
        if a + m > n:
            break
        tt = np.arange(m) / SR
        s = (np.sin(2 * np.pi * f0 * tt) + 0.25 * np.sin(2 * np.pi * 2 * f0 * tt)) * np.exp(-tt / 0.35)
        s[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
        pan = rng.uniform(0.25, 0.75)
        L[a:a + m] += 0.18 * s * (1 - pan) * 2
        R[a:a + m] += 0.18 * s * pan * 2
    # warm: low-pass the lot, then a synthetic hall (exp-decay noise, 2.2 s, dark)
    sos = signal.butter(2, 5200, "lp", fs=SR, output="sos")
    L, R = signal.sosfilt(sos, L), signal.sosfilt(sos, R)
    irn = int(2.2 * SR)
    ti = np.arange(irn) / SR
    ir = rng.standard_normal(irn) * np.exp(-ti / 0.55)
    ir = signal.sosfilt(signal.butter(2, 2500, "lp", fs=SR, output="sos"), ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    wetL = signal.fftconvolve(L, ir)[:n]
    irR = rng.standard_normal(irn) * np.exp(-ti / 0.55)
    irR = signal.sosfilt(signal.butter(2, 2500, "lp", fs=SR, output="sos"), irR)
    irR /= np.sqrt(np.sum(irR ** 2))
    wetR = signal.fftconvolve(R, irR)[:n]
    L = 0.55 * L + 0.45 * wetL
    R = 0.55 * R + 0.45 * wetR
    st = np.stack([L, R], 1)[: int((total_s) * SR)]
    st /= np.max(np.abs(st)) + 1e-12
    st = np.tanh(2.2 * st) / np.tanh(2.2)          # soft compression: the same peak cap, about 7 dB more body (audible at 2-5 %)
    st /= np.max(np.abs(st)) + 1e-12
    return st


def smooth_gain(target, attack_s, release_s, sr_env):
    """Asymmetric one-pole smoothing: moves down with `attack_s`, up with `release_s` (arrays at the envelope rate)."""
    out = np.empty_like(target)
    g = target[0]
    ka = np.exp(-1.0 / (attack_s * sr_env))
    kr = np.exp(-1.0 / (release_s * sr_env))
    for i, tg in enumerate(target):
        k = ka if tg < g else kr
        g = k * g + (1 - k) * tg
        out[i] = g
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", required=True)
    ap.add_argument("--rec", required=True)
    ap.add_argument("--gen", required=True)
    ap.add_argument("--out", default="public/assets/tutorial/master_audio.wav")
    ap.add_argument("--report", default=None)
    ap.add_argument("--work", default=None)
    ap.add_argument("--sfx-cap", action="store_true", help="lower every cue that starts under speech until it is %.2f dB under the voice (SFXLEVEL)" % SFX_CAP_TARGET_DB)
    a = ap.parse_args()
    plan = json.load(open(a.plan))
    total = plan["total"]
    N = int(round(total * SR)) + SR  # one second of tail room
    work = a.work or tempfile.mkdtemp(prefix="plpaudio_")
    os.makedirs(work, exist_ok=True)
    rng = np.random.default_rng(2027)
    rep = {"total_s": total}

    # ---- sources -------------------------------------------------------------------------------------------------
    rec_raw = os.path.join(work, "rec_clean.wav")
    ffmpeg(["-i", a.rec, "-af", "highpass=f=60,afftdn=nr=9:nf=-55:tn=1", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", rec_raw])
    his = load_mono(rec_raw)
    gen_raw = os.path.join(work, "gen_hp.wav")
    ffmpeg(["-i", a.gen, "-af", "highpass=f=50", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", gen_raw])
    ai = load_mono(gen_raw)
    jh = load_mono(JAIHIND)

    meter = pyln.Meter(SR)
    MARGIN = 0.03  # half of the 60 ms crossfade at every splice (owner, 6 Dec 2026: no clipped syllables, no clicks)

    # ---- voice level match: loudness of the pieces actually used ---------------------------------------------------
    def used(src_name, arr):
        parts = [cut(arr, v["s"], v["e"], 0.0)[0] for v in plan["voice"] if v["src"] == src_name]
        return np.concatenate(parts)

    lufs_his_raw = meter.integrated_loudness(used("his", his))
    lufs_ai_raw = meter.integrated_loudness(used("ai", ai))
    TARGET = -16.0
    g_his = db(TARGET - lufs_his_raw) * 1.04
    g_ai = db(TARGET - lufs_ai_raw) * 0.975
    rep.update(his_lufs_before=round(lufs_his_raw, 2), ai_lufs_before=round(lufs_ai_raw, 2), g_his=round(20 * np.log10(g_his), 2), g_ai=round(20 * np.log10(g_ai), 2))

    # his recording drifts a little in level between sections: group-level riding, +-2.5 dB at most, relative to the median
    groups = {}
    for v in plan["voice"]:
        if v["src"] == "his":
            groups.setdefault(v["id"], []).append(v)
    glev = {gid: active_level(np.concatenate([cut(his, v["s"], v["e"], 0)[0] for v in vs])) for gid, vs in groups.items()}
    med = float(np.median(list(glev.values())))
    gride = {gid: float(np.clip(med - lv, -2.5, 2.5)) for gid, lv in glev.items()}
    rep["his_group_ride_db"] = {k: round(v, 2) for k, v in gride.items()}

    # ---- assemble the speech/intro/sting bus --------------------------------------------------------------------------
    voice = np.zeros(N)           # voices only (his + AI), mono, drives the BGM ducking
    bus = np.zeros((N, 2))        # everything that is not BGM / SFX / room tone
    for v in plan["voice"]:
        at, s, e = v["at"], v["s"], v["e"]
        if v["src"] == "his":
            x, pre = cut(his, s, e, MARGIN)
            x = x * g_his * db(gride[v["id"]])
        elif v["src"] == "ai":
            x, pre = cut(ai, s, e, MARGIN)
            x = x * g_ai
        else:
            continue
        place(voice, x, at, 2 * MARGIN, 2 * MARGIN, pre)
    bus[:, 0] += voice
    bus[:, 1] += voice

    for v in plan["voice"]:
        if v["src"] == "jaihind":
            seg = jh[int(round(v["s"] * SR)): int(round(v["e"] * SR))].copy()
            lu = meter.integrated_loudness(seg)
            seg = seg * db(TARGET - 0.5 - lu)       # the owner's own audio, level-matched to the voices (-0.5 dB: at +1 dB its pre-limiter peak was -0.06 dBFS and the limiter squashed it)
            fi, fo = int(0.010 * SR), int(0.040 * SR)
            seg[:fi] *= np.linspace(0, 1, fi)
            seg[-fo:] *= np.linspace(1, 0, fo)
            i0 = int(round(v["at"] * SR))
            n = min(len(seg), N - i0)
            voice[i0:i0 + n] += seg[:n]
            bus[i0:i0 + n, 0] += seg[:n]
            bus[i0:i0 + n, 1] += seg[:n]
            rep["outro_lufs_before"] = round(lu, 2)
            rep["outro_peak_dbfs"] = round(20 * np.log10(np.max(np.abs(seg)) + 1e-12), 2)

    # ---- room tone ---------------------------------------------------------------------------------------------------
    room = pink(N, rng) * db(-62.0)
    bus[:, 0] += room
    bus[:, 1] += room

    # ---- BGM --------------------------------------------------------------------------------------------------------
    bgm = synth_bgm(total, rng)
    bgm = np.concatenate([bgm, np.zeros((N - len(bgm), 2))]) if len(bgm) < N else bgm[:N]
    ENV = 100  # envelope rate (Hz)
    nenv = int(N / SR * ENV)
    fr = SR // ENV
    vr = np.sqrt(np.mean(voice[: nenv * fr].reshape(nenv, fr) ** 2, axis=1) + 1e-12)
    active = 20 * np.log10(vr) > -45.0
    hold = int(0.40 * ENV)  # gaps shorter than 0.8 s stay ducked
    act = signal.convolve(active.astype(float), np.ones(2 * hold + 1), mode="same") > 0
    target = np.where(act, 0.025, 0.045)
    marks = plan["marks"]
    t_env = np.arange(nenv) / ENV
    # continuous bed (owner, 6 Dec 2026): never switched off in the middle of the video; it only fades in at the very start and out at the end
    gbgm = smooth_gain(target, 0.06, 0.40, ENV)
    gfull = np.interp(np.arange(N) / SR, t_env, gbgm)
    tt_ = np.arange(N) / SR
    gfull *= np.clip(tt_ / 1.2, 0, 1)                                       # fade in over the first 1.2 s
    gfull *= np.clip((total - tt_) / 1.4, 0, 1)                             # fade out over the last 1.4 s (the closing hold)
    bgm *= gfull[:, None]
    rep["bgm_peak_linear"] = round(float(np.max(np.abs(bgm))), 4)
    rep["bgm_speech_gain"] = 0.025
    rep["bgm_gap_gain"] = 0.045

    # ---- SFX ---------------------------------------------------------------------------------------------------------
    cache = {}

    def sfx_sound(name):
        if name in cache:
            return cache[name]
        path, mx, fo_ms, trim = SFX[name]
        x = load_mono(os.path.join(LIB, path))
        pk = np.max(np.abs(x)) + 1e-12
        env = np.abs(x)
        i = int(np.argmax(env > pk * db(-40)))
        x = x[i:i + int(mx * SR)]
        x = x / (np.max(np.abs(x)) + 1e-12)
        fo = int(fo_ms / 1000 * SR)
        fo = min(fo, len(x))
        x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo, endpoint=False))
        fi = int(0.003 * SR)
        x[:fi] *= np.linspace(0, 1, fi)
        cache[name] = (x, trim)
        return cache[name]

    sfx = np.zeros((N, 2))
    n_ok = 0
    for c in plan["cues"]:
        if c["n"] not in SFX:
            print("unknown cue", c["n"], file=sys.stderr)
            continue
        x, trim = sfx_sound(c["n"])
        i0 = int(round(c["t"] * SR))
        if i0 < 0 or i0 >= N:
            continue
        g = db(c["db"] + trim)
        n = min(len(x), N - i0)
        sfx[i0:i0 + n, 0] += x[:n] * g
        sfx[i0:i0 + n, 1] += x[:n] * g
        n_ok += 1
    rep["sfx_cues"] = n_ok
    if a.sfx_cap:
        sfx, rep["sfx_cap"] = cap_sfx(plan["cues"], SFX, sfx_sound, voice, N)

    # ---- SFX against the voice (owner, 7 Dec 2026: sound effects stay at least 6 dB under the voice; read by plp-audio-gate.py SFXLEVEL).
    # Nothing here changes a sample of the mix: these are measurements of the stems as they are about to be summed.
    sfx_m = sfx.mean(axis=1)
    rep["voice_peak_linear"] = round(float(np.max(np.abs(voice))), 4)
    rep["sfx_peak_linear"] = round(float(np.max(np.abs(sfx_m))), 4)
    WIN = int(0.4 * SR)  # 400 ms from each cue's start: the part of an effect that can mask a syllable
    n_under_speech, worst = 0, []
    for c in plan["cues"]:
        if c["n"] not in SFX:
            continue
        i0 = int(round(c["t"] * SR))
        if i0 < 0 or i0 + WIN > N:
            continue
        v_db = 10 * np.log10(float(np.mean(voice[i0:i0 + WIN] ** 2)) + 1e-12)
        if v_db < -45.0:  # no speech under this cue: nothing to mask, not judged
            continue
        s_db = 10 * np.log10(float(np.mean(sfx_m[i0:i0 + WIN] ** 2)) + 1e-12)
        n_under_speech += 1
        worst.append((round(v_db - s_db, 2), c["n"], round(c["t"], 2)))
    worst.sort()
    rep["sfx_cues_under_speech"] = n_under_speech
    rep["sfx_cues_below_6db"] = sum(1 for m, _, _ in worst if m < 6.0)
    rep["sfx_worst_margins"] = [{"margin_db": m, "cue": n, "t": t} for m, n, t in worst[:12]]
    rep["sfx_min_margin_db"] = worst[0][0] if worst else None

    # ---- mix, master -------------------------------------------------------------------------------------------------
    mix = bus + bgm + sfx
    T = int(total * SR)
    for nm, st in (("voice", np.stack([voice, voice], 1)), ("sfx", sfx), ("bgm", bgm)):
        try:
            rep["stem_lufs_" + nm] = round(meter.integrated_loudness(st[:T]), 2)
        except Exception:
            rep["stem_lufs_" + nm] = None
    lu = meter.integrated_loudness(mix[: int(total * SR)])
    rep["premaster_lufs"] = round(lu, 2)
    gm_db = -14.0 - lu
    tmp = os.path.join(work, "premaster.wav")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    base = mix[: int(total * SR)]
    for it in range(3):
        # peak safety: limit to -1.6 dBFS sample peak (true peak is verified below), look-ahead limiter from ffmpeg
        sf.write(tmp, base * db(gm_db), SR, subtype="FLOAT")
        ffmpeg(["-i", tmp, "-af", "alimiter=limit=0.832:attack=7:release=120:level=disabled", "-ar", str(SR), "-c:a", "pcm_s24le", a.out])
        got = meter.integrated_loudness(sf.read(a.out, always_2d=True)[0])
        rep["master_iter_%d_lufs" % it] = round(got, 2)
        if abs(got + 14.0) <= 0.08:
            break
        gm_db += (-14.0 - got)
    rep["master_gain_db"] = round(gm_db, 2)
    # verify with ffmpeg ebur128 (integrated + true peak)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    tail = r.stderr.split("Summary:")[-1]
    rep["ebur128"] = " ".join(tail.split())
    print(json.dumps(rep, indent=1))
    if a.report:
        json.dump(rep, open(a.report, "w"), indent=1)


if __name__ == "__main__":
    main()
