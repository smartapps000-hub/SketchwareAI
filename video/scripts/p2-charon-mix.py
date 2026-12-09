#!/usr/bin/env python3
"""p2-charon-mix.py - Gemini TTS `Charon` beats -> one natural, dry, normalized voice track for Part 2 (owner, 9 Dec 2026). No picture is rendered here.

  p2-charon-mix.py gen       --workdir W      one API request per chunk (hook / four narration chunks), raw 24 kHz wavs in W/raw
  p2-charon-mix.py genparts  --workdir W --beats p2-hook,p2-edit-base,...   regenerate only those beats, 2-3 sentences per request, best of N by pitch
  p2-charon-mix.py build     --workdir W      split chunks / join parts into beats, gentle pitch + EQ, human touch, -16 LUFS, W/out/*
  p2-charon-mix.py assemble  --workdir W ...  build + place everything on the 0:00 timeline (hook, his cleaned face clip at 0:16, beats, outro)

Rules (video/config/voice-profile.json `processing`), all gentle on purpose (the owner: keep Charon's own warmth, no robotic warping):
  * DRY: no stereo widening, no reverb, no stage layer, no room tone, nothing added under the voice (owner, 9 Dec 2026 evening: the stage layer and the room-tone bed were rejected). Every beat is dual-mono.
  * pitch: each beat is moved toward ONE target median (never more than +-max_pitch_shift_semitones, default 1.5) with Praat PSOLA, formants preserved
  * EQ: a gentle long-term-average-spectrum match to his five reference recordings (1/3-octave bands from 160 Hz, at most +-ltas_max_db, 80 % of the difference); the old single low-mid cut is the fallback
  * tempo: only the hook, +1.5 % (PSOLA, pitch preserved); nothing else is time-stretched
  * human touch (`humanize`): pauses between sentences shortened to 220-320 ms, one micro-hesitation (+60 ms) now and then, a synthesized close-mic inhale before long phrases and a very soft lip-parting
    sound (-28 ... -32 dB under the voiced speech level), sparse, deterministic per beat, fan-free because synthesized
  * loudness: every beat, his cleaned face clip and the outro recording are leveled to -16 LUFS integrated by gain only (stereo BS.1770), 48 kHz
The keys come from $GEMINI_API_KEYS (comma list) / $GEMINI_API_KEY or ~/.config/aitechapp/secrets.env (see p2-charon-tts.py: automatic key failover); a key is never printed.
"""
import argparse, glob, importlib.util, json, os, re, subprocess, sys, tempfile, time, zlib
import numpy as np
import scipy.signal as ss
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
SR = 48000


def _load(name, fname):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, fname))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


tts = _load("tts", "p2-charon-tts.py")

CHUNKS = [("hook", ["p2-hook"], "style_prompt_hook"),
          ("c1", ["p2-welcome", "p2-universal-showcase", "p2-pw2a"], "style_prompt"),
          ("c2", ["p2-edit-base", "p2-pw2b"], "style_prompt"),
          ("c3", ["p2-edit-communities"], "style_prompt"),
          ("c4", ["p2-download-mid", "p2-commercial", "p2-ending"], "style_prompt")]


def profile():
    return json.load(open(os.path.join(REPO, "video", "config", "voice-profile.json"), encoding="utf-8"))


def md_path():
    return os.path.join(REPO, "video", "docs", "part2-tts-charon.md")


def gen(work, model=None, redo="", tries=3):
    prof = profile()
    model = model or prof["voice"]["default_model"]
    blocks = tts.beat_blocks(md_path())
    key = tts.load_key()
    os.makedirs(os.path.join(work, "raw"), exist_ok=True)
    redo_ids = [x for x in redo.split(",") if x]
    for cid, beats, skey in CHUNKS:
        out = os.path.join(work, "raw", cid + ".wav")
        if os.path.exists(out) and cid not in redo_ids:
            print("skip (exists)", out)
            continue
        text = "\n\n".join(blocks[b] for b in beats)
        if cid in redo_ids:
            # best of N: keep the take whose pitch is closest to the other chunks (Charon's persona drifts between requests)
            others = [f0_median(read_mono(os.path.join(work, "raw", c + ".wav"))) for c, _, _ in CHUNKS if c != cid and os.path.exists(os.path.join(work, "raw", c + ".wav"))]
            ref = float(np.median(others))
            os.makedirs(os.path.join(work, "raw", "cands"), exist_ok=True)
            best = None
            for k in range(tries):
                pcm, rate = tts.synth(text, model, tts.VOICE, prof.get(skey, ""), key)
                cp = os.path.join(work, "raw", "cands", "%s_%d.wav" % (cid, k))
                tts.write_wav(cp, pcm, rate)
                f0 = f0_median(read_mono(cp))
                print("%s candidate %d: %.1f s, median F0 %.0f Hz (reference %.0f Hz)" % (cid, k, len(pcm) / 2 / rate, f0, ref), flush=True)
                if best is None or abs(np.log(f0 / ref)) < abs(np.log(best[0] / ref)):
                    best = (f0, pcm, rate)
                if abs(np.log(f0 / ref)) < np.log(1.12):
                    break
            tts.write_wav(out, best[1], best[2])
            print("%s: kept the take at %.0f Hz" % (cid, best[0]), flush=True)
            continue
        pcm, rate = tts.synth(text, model, tts.VOICE, prof.get(skey, ""), key)
        tts.write_wav(out, pcm, rate)
        print("%s: %.1f s, %d words" % (cid, len(pcm) / 2 / rate, len(text.split())))


# ------------------------------------------------------------------ dsp helpers
def read_mono(path, sr=SR):
    x, r = sf.read(path, dtype="float64")
    if x.ndim > 1:
        x = x.mean(axis=1)
    if r != sr:
        from math import gcd
        g = gcd(r, sr)
        x = ss.resample_poly(x, sr // g, r // g)
    return x


def env_db(x, sr=SR, hop=0.01):
    h = int(sr * hop)
    n = len(x) // h
    f = x[:n * h].reshape(n, h)
    return 20 * np.log10(np.sqrt((f ** 2).mean(axis=1)) + 1e-9)


def gaps_of(env, top, drop=36.0, min_len=0.30, hop=0.01):
    sil = env < (top - drop)
    out, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]:
                j += 1
            if (j - i) * hop >= min_len:
                out.append((i * hop, j * hop))
            i = j
        else:
            i += 1
    return out


def trim(x, pad=0.15, sr=SR):
    e = env_db(x, sr)
    top = np.percentile(e, 95)
    idx = np.where(e > top - 40)[0]
    a = max(0, int((idx[0] * 0.01 - pad) * sr))
    b = min(len(x), int(((idx[-1] + 1) * 0.01 + pad) * sr))
    return x[a:b]


def split_chunk(x, wc):
    """cut one generation into len(wc) beats at the silent gaps nearest to the expected word-count positions"""
    if len(wc) == 1:
        return [x], []
    e = env_db(x)
    top = np.percentile(e, 95)
    speech = np.where(e > top - 40)[0]
    t0, t1 = speech[0] * 0.01, (speech[-1] + 1) * 0.01
    T = t1 - t0
    gaps = [g for g in gaps_of(e, top) if t0 < g[0] and g[1] < t1]
    cum = np.cumsum(wc) / float(sum(wc))
    cuts, last = [], t0
    for i in range(len(wc) - 1):
        target = t0 + cum[i] * T
        cand = [g for g in gaps if (g[0] + g[1]) / 2 > last + 0.5]
        if not cand:
            raise RuntimeError("no silent gap to split beat %d" % (i + 1))
        best = min(cand, key=lambda g: abs((g[0] + g[1]) / 2 - target) / T - 0.25 * min(g[1] - g[0], 1.2))
        cuts.append((best[0] + best[1]) / 2)
        last = cuts[-1]
    edges = [0.0] + cuts + [len(x) / SR]
    parts = [x[int(edges[k] * SR):int(edges[k + 1] * SR)] for k in range(len(wc))]
    return parts, cuts


def f0_median(x):
    import parselmouth
    snd = parselmouth.Sound(x, sampling_frequency=SR)
    p = snd.to_pitch_ac(time_step=0.01, pitch_floor=60, pitch_ceiling=250, voicing_threshold=0.5, octave_cost=0.05, octave_jump_cost=0.6)
    f = p.selected_array["frequency"]
    iv = snd.to_intensity(minimum_pitch=70, time_step=0.01)
    ivp = np.interp(p.xs(), iv.xs(), iv.values[0])
    v = f[(f > 0) & (ivp >= np.percentile(ivp, 60))]
    return float(np.median(v))


def hnr(x):
    import parselmouth
    snd = parselmouth.Sound(x, sampling_frequency=SR)
    h = snd.to_harmonicity_cc(time_step=0.01, minimum_pitch=70)
    v = h.values[0]
    v = v[v > -100]
    return float(np.median(v))


def ffmpeg_chain(x, af):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        sf.write(a, x, SR, subtype="FLOAT")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", af, "-ar", str(SR), "-c:a", "pcm_f32le", b], check=True)
        y, _ = sf.read(b, dtype="float64")
    return y if y.ndim == 1 else y.mean(axis=1)


def psola_lengthen(x, speed):
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(x, sampling_frequency=SR)
    return call(snd, "Lengthen (overlap-add)", 70, 300, 1.0 / speed).values[0]


def to_stereo(x):
    return np.stack([x, x], axis=1)


def lufs(x):
    """BS.1770 integrated loudness of the STEREO signal (a mono beat is measured as the dual-mono stereo it will be played as)"""
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    return float(m.integrated_loudness(to_stereo(x) if x.ndim == 1 else x))


def level(x, target=-16.0, ceiling=0.89):
    g = 10 ** ((target - lufs(x)) / 20)
    y = x * g
    pk = np.max(np.abs(y))
    if pk > ceiling:
        y = y * (ceiling / pk)
    return y


def psola_shift(x, ratio):
    """pitch by `ratio` with Praat PSOLA (formants and duration unchanged); measured to keep the harmonics-to-noise ratio, unlike rubberband"""
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(x, sampling_frequency=SR)
    manip = call(snd, "To Manipulation", 0.01, 70, 300)
    pt = call(manip, "Extract pitch tier")
    call(pt, "Multiply frequencies", snd.xmin, snd.xmax, ratio)
    call([pt, manip], "Replace pitch tier")
    y = call(manip, "Get resynthesis (overlap-add)").values[0]
    return y[: len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))


# --------------------------------------------------------------- "ఫ్రీ" stage layer
def free_windows(x, text):
    """times (s) of the two spoken \"ఫ్రీ\" in the hook. Strategy 1: faster-whisper word timestamps (any model) and the words whose text holds ఫ్ర / free; strategy 2: syllable-nucleus mapping.
    Returns (windows, how)."""
    spoken = text.split()
    want = [i for i, w in enumerate(spoken) if w.startswith("ఫ్రీ")]
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(os.environ.get("P2_WHISPER", "small"), device="cpu", compute_type="int8")
        x16 = ss.resample_poly(x, 1, 3).astype("float32")
        segs, _ = m.transcribe(x16, language="te", beam_size=5, word_timestamps=True)
        words = [w for s in segs for w in s.words]
        hit = [w for w in words if re.search(r"ఫ్ర|ఫ్రి|free|phree", w.word.lower())]
        if len(hit) >= len(want) >= 1:
            return [(h.start, h.end) for h in hit[:len(want)]], "whisper word timestamps"
    except Exception as e:  # noqa
        print("whisper alignment unavailable:", type(e).__name__, e)
    # nucleus mapping
    import parselmouth
    snd = parselmouth.Sound(x, sampling_frequency=SR)
    iv = snd.to_intensity(minimum_pitch=70, time_step=0.01)
    v, t = iv.values[0], iv.xs()
    pk, _ = ss.find_peaks(v, height=np.percentile(v, 99) - 25, prominence=2.0)
    tt = t[pk]
    def aksharas(s):
        n, prev_vir = 0, False
        for c in s:
            o = ord(c)
            if 0x0C05 <= o <= 0x0C14:
                n += 1
            elif 0x0C15 <= o <= 0x0C39:
                if not prev_vir:
                    n += 1
            prev_vir = (o == 0x0C4D)
        return n
    total = sum(aksharas(w) for w in spoken)
    out, acc = [], 0
    for i, w in enumerate(spoken):
        a = aksharas(w)
        if i in want:
            k0 = int(round(acc / total * len(tt)))
            k1 = max(k0, int(round((acc + a) / total * len(tt))) - 1)
            out.append((float(tt[min(k0, len(tt) - 1)] - 0.12), float(tt[min(k1, len(tt) - 1)] + 0.22)))
        acc += a
    return out, "syllable-nucleus mapping (%d detected nuclei vs %d written syllables)" % (len(tt), total)


# --------------------------------------------------------------- small-part generation
def sentence_parts(text, max_sent=3, max_words=62):
    """2-3 sentence parts (at most ~62 words) so one request never drifts far in pitch or pace"""
    sents = [t.strip() for t in re.split(r"(?<=[.!?])\s+", text.strip()) if t.strip()]
    parts, cur = [], []
    for t in sents:
        if cur and (len(cur) >= max_sent or sum(len(c.split()) for c in cur) + len(t.split()) > max_words):
            parts.append(" ".join(cur))
            cur = []
        cur.append(t)
    if cur:
        parts.append(" ".join(cur))
    return parts


def genparts(work, beats, model=None, tries=3, ref_hz=110.0, redo=False, pace=22.0):
    prof = profile()
    model = model or prof["voice"]["default_model"]
    blocks = tts.beat_blocks(md_path())
    key = tts.load_key()
    pd = os.path.join(work, "raw", "parts")
    os.makedirs(pd, exist_ok=True)
    for b in beats:
        skey = "style_prompt_hook" if b == "p2-hook" else "style_prompt"
        for k, text in enumerate(sentence_parts(blocks[b])):
            out = os.path.join(pd, "%s__%d.wav" % (b, k))
            if os.path.exists(out) and not redo:
                print("skip (exists)", out)
                continue
            words, best, log = len(text.split()), None, []
            for n in range(tries):
                time.sleep(pace)
                pcm, rate = tts.synth(text, model, tts.VOICE, prof.get(skey, ""), key)
                cp = os.path.join(pd, "cand_%s__%d_%d.wav" % (b, k, n))
                tts.write_wav(cp, pcm, rate)
                secs = len(pcm) / 2 / rate
                f0 = f0_median(read_mono(cp))
                wpm = words / secs * 60
                miss = abs(np.log(f0 / ref_hz)) + (0.5 if not (95 <= wpm <= 175) else 0.0)
                log.append({"try": n, "seconds": round(secs, 2), "words": words, "wpm": round(wpm), "f0_hz": round(f0, 1), "miss": round(float(miss), 3)})
                print("%s part %d try %d: %.1f s, %d words (%.0f wpm), median F0 %.0f Hz" % (b, k, n, secs, words, wpm, f0), flush=True)
                if best is None or miss < best[0]:
                    best = (miss, pcm, rate)
                if miss < np.log(1.08):
                    break
            tts.write_wav(out, best[1], best[2])
            json.dump({"beat": b, "part": k, "text_words": words, "tries": log, "kept_miss": round(float(best[0]), 3)}, open(out.replace(".wav", ".json"), "w"), indent=1)


def load_parts(work, beat):
    pd, ps, k = os.path.join(work, "raw", "parts"), [], 0
    while os.path.exists(os.path.join(pd, "%s__%d.wav" % (beat, k))):
        ps.append(read_mono(os.path.join(pd, "%s__%d.wav" % (beat, k))))
        k += 1
    return ps


def join_parts(ps, gap=0.30):
    out = []
    for i, p in enumerate(ps):
        p = trim(p, pad=0.15 if i == 0 else 0.05)
        if i:
            p = p[int(0.0 * SR):]
            out.append(np.zeros(int(gap * SR)))
        out.append(p)
    return np.concatenate(out)


# --------------------------------------------------------------- long-term spectrum match to his five reference recordings
BANDS = [(160, 200), (200, 250), (250, 315), (315, 400), (400, 500), (500, 630), (630, 800), (800, 1000), (1000, 1250), (1250, 1600), (1600, 2000), (2000, 2500), (2500, 3150), (3150, 4000), (4000, 5000), (5000, 6300), (6300, 8000)]


def ltas(x):
    """1/3-octave band levels (dB) of the voiced frames only (frames within 22 dB of the loudest)"""
    f, t, Z = ss.stft(x, SR, nperseg=4096, noverlap=3072)
    P = np.abs(Z) ** 2
    e = P.sum(axis=0)
    keep = e > e.max() * 10 ** (-22 / 10)
    S = P[:, keep].mean(axis=1)
    return np.array([10 * np.log10(S[(f >= lo) & (f < hi)].mean() + 1e-14) for lo, hi in BANDS])


def owner_ltas():
    files = sorted(glob.glob(os.path.join(REPO, ".cache", "voice-reference", "*.wav")))
    cache = os.path.join(REPO, "video", "config", "owner-ltas.json")
    if files:
        arr = [ltas(read_mono(f)) for f in files]
        arr = [a - a.mean() for a in arr]
        out = np.mean(arr, axis=0)
        json.dump({"bands_hz": BANDS, "owner_shape_db": [round(float(v), 2) for v in out], "files": len(files), "note": "mean 1/3-octave shape (level removed) of the voiced frames of the five reference windows"}, open(cache, "w"), indent=1)
        return out
    if os.path.exists(cache):
        return np.array(json.load(open(cache))["owner_shape_db"])
    return None


def ltas_eq(x, gains_db):
    """linear-phase FIR with the per-band gains (dB), smooth in between; 0 dB below 160 Hz and above 8 kHz"""
    centers = np.array([np.sqrt(lo * hi) for lo, hi in BANDS])
    fr = np.concatenate([[0.0], [centers[0] / 1.5], centers, [centers[-1] * 1.5], [SR / 2]])
    gd = np.concatenate([[0.0], [0.0], gains_db, [0.0], [0.0]])
    # interpolate in log-frequency for a smooth curve
    grid = np.linspace(0, SR / 2, 4097)
    g = np.interp(np.log10(np.maximum(grid, 1.0)), np.log10(np.maximum(fr, 1.0)), gd)
    taps = ss.firwin2(2049, grid / (SR / 2), 10 ** (g / 20))
    return ss.fftconvolve(x, taps, mode="same")


# --------------------------------------------------------------- human touch: natural pauses, a close-mic inhale, a very soft lip-parting
def _voiced_rms(x):
    e = env_db(x)
    top = np.percentile(e, 95)
    h = int(SR * 0.01)
    n = len(x) // h
    f = x[: n * h].reshape(n, h)
    m = e[:n] > top - 20
    return float(np.sqrt(np.mean(f[m] ** 2)))


def make_breath(rng, dur, rms):
    n = int(dur * SR)
    w = rng.randn(n)
    pink = ss.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], w)
    sos = ss.butter(2, [220, 6500], "band", fs=SR, output="sos")
    y = ss.sosfilt(sos, pink)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * np.clip(t / 0.5, 0, 1) / 2) ** 1.6 * np.where(t > 0.62, np.cos(np.pi * (t - 0.62) / 0.38 / 2) ** 2, 1.0)
    y = y * env
    return y * (rms / (np.sqrt(np.mean(y ** 2)) + 1e-12))


def make_lip(rng, rms):
    n = int(0.02 * SR)
    t = np.arange(n) / SR
    nz = ss.sosfilt(ss.butter(2, [1500, 6000], "band", fs=SR, output="sos"), rng.randn(n))
    env = np.exp(-t / 0.0035) * (1 - np.exp(-t / 0.0004))
    y = nz * env
    y = y + np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.006) * np.max(np.abs(y)) * 0.25
    return y * (rms / (np.sqrt(np.mean(y ** 2)) + 1e-12))


def humanize(x, name, cfg, hook=False):
    rng = np.random.RandomState(zlib.crc32(name.encode()) & 0x7FFFFFFF)
    vr = _voiced_rms(x)
    breath_db, lip_db = cfg.get("breath_db", -30.0), cfg.get("lip_db", -30.0)
    lo, hi = [v / 1000.0 for v in cfg.get("gap_target_ms", [220, 320])]
    e = env_db(x)
    top = np.percentile(e, 95)
    speech = np.where(e > top - 40)[0]
    s0, s1 = int(speech[0] * 0.01 * SR), int((speech[-1] + 1) * 0.01 * SR)
    gaps = [(int(a * SR), int(b * SR)) for a, b in gaps_of(e, top, drop=40, min_len=0.12) if int(a * SR) > s0 and int(b * SR) < s1]
    out, cur, since_breath, notes = [], 0, 99.0, {"gaps_shortened": 0, "hesitations": 0, "breaths": 0, "lips": 0}
    elapsed = 0.0
    # a very soft lip-parting just before the first word (inside the leading pad, timeline unchanged)
    lead = x[:s0].copy()
    if s0 > int(0.09 * SR):
        li = int(rng.uniform(0.05, 0.075) * SR)
        lp = make_lip(rng, vr * 10 ** ((lip_db + rng.uniform(-2, 2)) / 20))
        a = s0 - li - len(lp)
        if a > 0:
            lead[a:a + len(lp)] += lp
            notes["lips"] += 1
    out.append(lead)
    cur = s0
    for (a, b) in gaps:
        out.append(x[cur:a])
        seglen = (a - cur) / SR
        since_breath += seglen
        g = x[a:b]
        L = (b - a) / SR
        newL = L
        if L > hi + 0.04:
            newL = rng.uniform(lo, hi)
            fa, fb = int(0.04 * SR), int(0.03 * SR)
            g = np.concatenate([g[:fa] * np.linspace(1, 0, fa), np.zeros(max(0, int(newL * SR) - fa - fb)), g[-fb:] * np.linspace(0, 1, fb)])
            notes["gaps_shortened"] += 1
        elif 0.10 <= L <= 0.18 and not hook and rng.rand() < 0.3 and since_breath > 3.0:
            g = np.concatenate([g, np.zeros(int(cfg.get("hesitation_ms", 60) / 1000.0 * SR))])   # a micro-hesitation inside a phrase
            notes["hesitations"] += 1
        g = g.copy()
        if not hook:
            if len(g) / SR >= 0.25 and seglen >= 1.8 and since_breath >= 6.5 and rng.rand() < 0.85:
                bd = rng.uniform(0.16, 0.21)
                br = make_breath(rng, bd, vr * 10 ** ((breath_db + rng.uniform(-1.5, 1.5)) / 20))
                end = len(g) - int(rng.uniform(0.055, 0.085) * SR)
                st = end - len(br)
                if st >= int(0.03 * SR):
                    g[st:end] += br
                    since_breath = 0.0
                    notes["breaths"] += 1
            if len(g) / SR >= 0.18 and rng.rand() < 0.5:
                lp = make_lip(rng, vr * 10 ** ((lip_db + rng.uniform(-2, 2)) / 20))
                p0 = len(g) - int(rng.uniform(0.035, 0.06) * SR) - len(lp)
                if p0 > 0:
                    g[p0:p0 + len(lp)] += lp
                    notes["lips"] += 1
        out.append(g)
        cur = b
    out.append(x[cur:])
    return np.concatenate(out), notes


def build(work):
    prof = profile()
    pr = prof.get("processing", {})
    blocks = tts.beat_blocks(md_path())
    os.makedirs(os.path.join(work, "beats"), exist_ok=True)
    os.makedirs(os.path.join(work, "out"), exist_ok=True)
    raw_beat, src_of, cuts_of = {}, {}, {}
    for cid, bl, _ in CHUNKS:
        need = [b for b in bl if not os.path.exists(os.path.join(work, "raw", "parts", b + "__0.wav"))]
        for b in bl:
            if b not in need:
                raw_beat[b] = join_parts(load_parts(work, b))
                src_of[b] = "parts (%d)" % len(load_parts(work, b))
        if need:
            x = read_mono(os.path.join(work, "raw", cid + ".wav"))
            wc = [len(blocks[b].split()) for b in bl]
            parts, cuts = split_chunk(x, wc)
            cuts_of[cid] = [round(c, 2) for c in cuts]
            for b, p in zip(bl, parts):
                if b in need:
                    raw_beat[b] = trim(p)
                    src_of[b] = "chunk " + cid
    meds = {b: f0_median(x) for b, x in raw_beat.items()}
    owner = prof["measured"]["owner_pooled_5_videos"]["median_f0_hz"]
    geo = float(np.exp(np.mean(np.log(list(meds.values())))))
    target = min(owner, geo * 2 ** (pr.get("pitch_lift_semitones", 1.0) / 12))
    maxst = pr.get("max_pitch_shift_semitones", 1.5)
    # long-term spectrum match to his five reference recordings (gentle, 80 %, at most +-ltas_max_db)
    oshape = owner_ltas()
    lmax = pr.get("ltas_max_db", 2.0)
    gains = None
    if oshape is not None:
        cs = [ltas(x) for x in raw_beat.values()]
        cshape = np.mean([c - c.mean() for c in cs], axis=0)
        diff = oshape - cshape
        gains = np.clip(0.8 * diff, -lmax, lmax)
    report = {"beat_f0_hz": {k: round(v, 1) for k, v in meds.items()}, "target_f0_hz": round(target, 1), "owner_f0_hz": owner, "sources": src_of, "chunk_cuts_s": cuts_of,
              "ltas_match": None if gains is None else {"bands_hz": BANDS, "owner_minus_charon_db": [round(float(v), 2) for v in diff], "applied_db": [round(float(v), 2) for v in gains]}, "beats": {}}
    beats = {}
    for cid, bl, _ in CHUNKS:
        for b in bl:
            p = raw_beat[b]
            w = len(blocks[b].split())
            st = float(np.clip(12 * np.log2(target / meds[b]), -maxst, maxst))
            h0 = hnr(p)
            y = psola_shift(p, 2 ** (st / 12)) if abs(st) > 0.05 else p
            y = ltas_eq(y, gains) if gains is not None else ffmpeg_chain(y, "equalizer=f=170:width_type=q:w=0.7:g=%.1f" % pr.get("low_mid_cut_db", -2.5))
            if b == "p2-hook":
                h_before = hnr(y)
                y = psola_lengthen(y, pr.get("hook_tempo", 1.015))   # PSOLA: exact ratio, pitch and formants untouched
                report["hook_tempo_hnr_db_before_after"] = [round(h_before, 1), round(hnr(y), 1)]
            y, notes = humanize(y, b, pr.get("humanize", {}), hook=(b == "p2-hook"))
            report["beats"][b] = {"source": src_of[b], "seconds": round(len(y) / SR, 1), "words": w, "wpm": round(w / (len(y) / SR) * 60), "shift_semitones": round(st, 2),
                                  "hnr_db_before_after": [round(h0, 1), round(hnr(y), 1)], "human_touch": notes}
            beats[b] = y
    hook = beats["p2-hook"]
    wins, how = free_windows(hook, blocks["p2-hook"])
    report["hook_free_windows_s"] = [(round(a, 2), round(b, 2)) for a, b in wins]
    report["hook_free_alignment"] = how
    for b in beats:
        beats[b] = level(beats[b])
        sf.write(os.path.join(work, "beats", b + ".wav"), beats[b], SR, subtype="PCM_16")
    sf.write(os.path.join(work, "out", "p2-hook_dry.wav"), beats["p2-hook"], SR, subtype="PCM_16")
    if gains is not None:   # similarity to the owner's long-term spectrum before and after (rms of the 1/3-octave band differences, dB)
        after = np.mean([ltas(b) - ltas(b).mean() for b in beats.values()], axis=0)
        report["ltas_distance_db_rms_before_after"] = [round(float(np.sqrt(np.mean(diff ** 2))), 2), round(float(np.sqrt(np.mean((oshape - after) ** 2))), 2)]
    json.dump(report, open(os.path.join(work, "out", "report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    return beats, report


def assemble(work, face_mp4, outro=None):
    beats, report = build(work)
    order = ["p2-welcome", "p2-universal-showcase", "p2-pw2a", "p2-edit-base", "p2-pw2b", "p2-edit-communities", "p2-download-mid", "p2-commercial", "p2-ending"]
    gap = {"p2-pw2a": 8.5, "p2-pw2b": 8.5}
    parts, timing = [], {}
    def put(name, st_audio, at):
        parts.append((at, st_audio))
        timing[name] = {"start_s": round(at, 2), "end_s": round(at + len(st_audio) / SR, 2)}
    hook = to_stereo(beats["p2-hook"])
    put("p2-hook", hook, 0.0)
    t = max(16.0, len(hook) / SR + 0.30)
    fx, _ = sf.read(face_mp4_audio(face_mp4, work), dtype="float64")
    face = level(fx.mean(axis=1) if fx.ndim > 1 else fx)   # his cleaned recording (fan noise gently removed, trailing "s" cut), level only
    put("face-intro-welcome", to_stereo(face), t)
    t += len(face) / SR + 0.10
    for b in order:
        a = to_stereo(beats[b])
        put(b, a, t)
        t += len(a) / SR + gap.get(b, 0.65)
    for k, op in enumerate(outro or []):
        if not os.path.exists(op):
            continue
        o, _ = sf.read(op, dtype="float64")
        o = level(o.mean(axis=1) if o.ndim > 1 else o)
        put("p2-outro" if k == 0 else "p2-outro-sting", to_stereo(o), t)
        t += len(o) / SR + 0.12
    total = t + 0.5
    mix = np.zeros((int(total * SR), 2))
    for at, a in parts:
        i = int(at * SR)
        mix[i:i + len(a)] += a[: len(mix) - i]
    pk = np.max(np.abs(mix))
    if pk > 0.89:
        mix *= 0.89 / pk
    full = os.path.join(work, "out", "p2-charon-full-review.wav")
    sf.write(full, mix, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", full, "-codec:a", "libmp3lame", "-b:a", "256k", full.replace(".wav", ".mp3")], check=True)
    timing["_total_s"] = round(total, 1)
    timing["_integrated_lufs"] = round(lufs(mix), 1)
    timing["_stereo_identical_channels"] = bool(np.array_equal(mix[:, 0], mix[:, 1]))   # dual mono: no stereo effect anywhere
    json.dump(timing, open(os.path.join(work, "out", "timing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in timing.items()}, ensure_ascii=False))


def face_mp4_audio(mp4, work):
    out = os.path.join(work, "face_audio.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-vn", "-ar", str(SR), "-c:a", "pcm_f32le", out], check=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["gen", "genparts", "build", "assemble"])
    ap.add_argument("--workdir", required=True)
    ap.add_argument("--model")
    ap.add_argument("--face", default=os.path.join(REPO, "assets", "brand", "face-intro-welcome-clean.mp4"))
    ap.add_argument("--redo", default="")
    ap.add_argument("--tries", type=int, default=3)
    ap.add_argument("--beats", default="")
    ap.add_argument("--ref-hz", type=float, default=110.0)
    ap.add_argument("--pace", type=float, default=22.0, help="seconds slept before every genparts request (a per-minute-limit guard; the key pool also switches keys on a 429)")
    ap.add_argument("--outro", nargs="*", default=[])
    a = ap.parse_args()
    if a.cmd == "gen":
        gen(a.workdir, a.model, a.redo, a.tries)
    elif a.cmd == "genparts":
        genparts(a.workdir, [b for b in a.beats.split(",") if b], a.model, a.tries, a.ref_hz, redo=bool(a.redo), pace=a.pace)
    elif a.cmd == "build":
        build(a.workdir)
    else:
        assemble(a.workdir, a.face, a.outro)


if __name__ == "__main__":
    main()
