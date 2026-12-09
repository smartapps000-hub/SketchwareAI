#!/usr/bin/env python3
"""p2-charon-mix.py - Gemini TTS `Charon` beats -> one natural, aligned, normalized voice track for Part 2 (owner, 9 Dec 2026). No picture is rendered here.

  p2-charon-mix.py gen      --workdir W      one API request per chunk (hook / four narration chunks), raw 24 kHz wavs in W/raw
  p2-charon-mix.py build    --workdir W      split chunks into beats, align (gentle), hook tempo + stage effect on "ఫ్రీ", -16 LUFS, assemble W/out/*

Rules the profile (video/config/voice-profile.json) sets, all gentle on purpose (the owner: keep Charon's own warmth, no robotic warping):
  * pitch: each chunk is moved toward ONE target median (never more than +-max_pitch_shift_semitones, default 1.5) with rubberband, formants preserved
  * EQ: one low-mid cut (<= max_eq_db) because the measured Charon low-mid is above his; no boosts
  * tempo: only the hook, +1.5 % (rubberband, pitch preserved); nothing else is time-stretched
  * stage effect: only on the two "ఫ్రీ" words of the hook: a clean side-only widened layer (18 ms) + a quiet reverb tail (-14 dB), dry centre untouched
  * loudness: every beat, his face clip and the (optional) outro recording are leveled to -16 LUFS integrated by gain only, 48 kHz
  * a 0.5 s room-tone sample (his quietest pause) is looped under the whole track at room_tone_db
The API key comes from $GEMINI_API_KEY or ~/.config/aitechapp/secrets.env (see p2-charon-tts.py); it is never printed.
"""
import argparse, importlib.util, json, os, re, subprocess, sys, tempfile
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


def stage_layer(x_st, windows, sr=SR, delay_ms=18.0, tail_db=-14.0, side_db=-7.0):
    """x_st: (n,2) dry. Adds, inside each window only, a side-only widened copy (mono-safe) and a short reverb tail; the dry centre is left as it is."""
    n = len(x_st)
    mono = x_st[:, 0]
    d = int(sr * delay_ms / 1000)
    delayed = np.concatenate([np.zeros(d), mono[:-d]]) if d else mono
    sos = ss.butter(2, 300, "high", fs=sr, output="sos")
    side = ss.sosfilt(sos, delayed) * 10 ** (side_db / 20) * 0.5
    rng = np.random.RandomState(7)
    L = int(0.9 * sr)
    tt = np.arange(L) / sr
    def ir(seed):
        r = np.random.RandomState(seed)
        h = r.randn(L) * np.exp(-6.9 * tt / 0.9)
        h[: int(0.012 * sr)] = 0
        for k in (0.021, 0.034, 0.047, 0.061):
            h[int(k * sr)] += 0.6
        return h / np.sqrt((h ** 2).sum())
    wl = np.zeros(n)
    for a, b in windows:
        a = max(0.0, a)
        i0, i1 = int(a * sr), min(n, int((b + 0.04) * sr))
        w = np.zeros(n)
        seg = np.ones(i1 - i0)
        f = int(0.02 * sr)
        seg[:f] = np.linspace(0, 1, f)
        seg[-f:] = np.linspace(1, 0, f)
        w[i0:i1] = seg
        wl = np.maximum(wl, w)
    src = mono * wl
    revL = ss.fftconvolve(src, ir(1))[:n] * 10 ** (tail_db / 20)
    revR = ss.fftconvolve(src, ir(2))[:n] * 10 ** (tail_db / 20)
    y = x_st.copy()
    y[:, 0] += side * wl + revL
    y[:, 1] -= side * wl
    y[:, 1] += revR
    return y


def build(work):
    prof = profile()
    pr = prof.get("processing", {})
    blocks = tts.beat_blocks(md_path())
    os.makedirs(os.path.join(work, "beats"), exist_ok=True)
    os.makedirs(os.path.join(work, "out"), exist_ok=True)
    chunk_audio = {cid: read_mono(os.path.join(work, "raw", cid + ".wav")) for cid, _, _ in CHUNKS}
    meds = {cid: f0_median(x) for cid, x in chunk_audio.items()}
    owner = prof["measured"]["owner_pooled_5_videos"]["median_f0_hz"]
    geo = float(np.exp(np.mean(np.log(list(meds.values())))))
    target = min(owner, geo * 2 ** (pr.get("pitch_lift_semitones", 1.0) / 12))
    maxst = pr.get("max_pitch_shift_semitones", 1.5)
    eqdb = pr.get("low_mid_cut_db", -2.5)
    beats, report = {}, {"chunk_f0_hz": {k: round(v, 1) for k, v in meds.items()}, "target_f0_hz": round(target, 1), "owner_f0_hz": owner, "chunks": {}}
    for cid, bl, _ in CHUNKS:
        x = chunk_audio[cid]
        wc = [len(blocks[b].split()) for b in bl]
        parts, cuts = split_chunk(x, wc)
        st = float(np.clip(12 * np.log2(target / meds[cid]), -maxst, maxst))
        info = {"cuts_s": [round(c, 2) for c in cuts], "shift_semitones": round(st, 2), "beats": {}}
        for b, p, w in zip(bl, parts, wc):
            p = trim(p)
            exp = w / 2.0
            info["beats"][b] = {"seconds": round(len(p) / SR, 1), "words": w, "wpm": round(w / (len(p) / SR) * 60), "expected_s_at_120wpm": round(exp, 1)}
            h0 = hnr(p)
            y = psola_shift(p, 2 ** (st / 12)) if abs(st) > 0.05 else p
            y = ffmpeg_chain(y, "equalizer=f=170:width_type=q:w=0.7:g=%.1f" % eqdb)
            info["beats"][b]["hnr_db_before_after"] = [round(h0, 1), round(hnr(y), 1)]
            beats[b] = y
        report["chunks"][cid] = info
    # hook: +1.5 % tempo, then the stage layer on both "ఫ్రీ"
    hook = beats["p2-hook"]
    h_before = hnr(hook)
    hook = psola_lengthen(hook, pr.get("hook_tempo", 1.015))   # PSOLA: exact ratio, pitch and formants untouched, HNR unchanged (rubberband lost 1.1 dB, atempo 0.4 dB)
    report["hook_tempo_hnr_db_before_after"] = [round(h_before, 1), round(hnr(hook), 1)]
    wins, how = free_windows(hook, blocks["p2-hook"])
    report["hook_free_windows_s"] = [(round(a, 2), round(b, 2)) for a, b in wins]
    report["hook_free_alignment"] = how
    hook_dry = level(hook)
    hook_fx = level(stage_layer(to_stereo(hook), wins))
    beats["p2-hook"] = hook_dry
    sf.write(os.path.join(work, "out", "p2-hook_dry.wav"), hook_dry, SR, subtype="PCM_16")
    sf.write(os.path.join(work, "out", "p2-hook_fx.wav"), hook_fx, SR, subtype="PCM_16")
    for b in beats:
        if b != "p2-hook":
            beats[b] = level(beats[b])
        sf.write(os.path.join(work, "beats", b + ".wav"), beats[b], SR, subtype="PCM_16")
    json.dump(report, open(os.path.join(work, "out", "report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    return beats, hook_fx, report


def assemble(work, face_mp4, face_raw48, outro=None):
    prof = profile()
    pr = prof.get("processing", {})
    beats, hook_fx, report = build(work)
    order = ["p2-welcome", "p2-universal-showcase", "p2-pw2a", "p2-edit-base", "p2-pw2b", "p2-edit-communities", "p2-download-mid", "p2-commercial", "p2-ending"]
    gap = {"p2-pw2a": 8.5, "p2-pw2b": 8.5}
    parts, t, timing = [], 0.0, {}
    def put(name, st_audio, at):
        parts.append((at, st_audio))
        timing[name] = {"start_s": round(at, 2), "end_s": round(at + len(st_audio) / SR, 2)}
    put("p2-hook", hook_fx, 0.0)
    t = max(16.0, len(hook_fx) / SR + 0.30)
    # face clip: his own audio, level only
    fx, fsr = sf.read(face_mp4_audio(face_mp4, work), dtype="float64")
    face = level(fx.mean(axis=1) if fx.ndim > 1 else fx)
    put("face-intro-welcome", to_stereo(face), t)
    t += len(face) / SR + 0.10
    for b in order:
        a = to_stereo(beats[b])
        put(b, a, t)
        t += len(a) / SR + gap.get(b, 0.65)
    for k, op in enumerate(outro or []):
        if not os.path.exists(op):
            continue
        o, osr = sf.read(op, dtype="float64")
        o = o.mean(axis=1) if o.ndim > 1 else o
        o = level(o)
        put("p2-outro" if k == 0 else "p2-outro-sting", to_stereo(o), t)
        t += len(o) / SR + 0.12
    total = t + 0.5
    mix = np.zeros((int(total * SR), 2))
    for at, a in parts:
        i = int(at * SR)
        mix[i:i + len(a)] += a[: len(mix) - i]
    # room tone: his quietest 0.5 s, looped, at room_tone_db (default -52 dBFS RMS)
    r, rsr = sf.read(face_raw48, dtype="float64")
    r = r if r.ndim == 1 else r.mean(axis=1)
    w = int(0.5 * rsr)
    k = min(range(0, len(r) - w, int(0.05 * rsr)), key=lambda s0: np.sqrt(np.mean(r[s0:s0 + w] ** 2)))
    tone = r[k:k + w]
    tone = tone - tone.mean()
    xf = int(0.1 * rsr)
    loop = tone.copy()
    while len(loop) < len(mix):
        loop = np.concatenate([loop[:-xf], loop[-xf:] * np.linspace(1, 0, xf) + tone[:xf] * np.linspace(0, 1, xf), tone[xf:]])
    loop = loop[: len(mix)]
    loop *= 10 ** (pr.get("room_tone_db", -52.0) / 20) / (np.sqrt(np.mean(loop ** 2)) + 1e-12)
    mix += np.stack([loop, loop], axis=1)
    pk = np.max(np.abs(mix))
    if pk > 0.89:
        mix *= 0.89 / pk
    full = os.path.join(work, "out", "p2-charon-full-review.wav")
    sf.write(full, mix, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", full, "-codec:a", "libmp3lame", "-b:a", "256k", full.replace(".wav", ".mp3")], check=True)
    timing["_total_s"] = round(total, 1)
    timing["_integrated_lufs"] = round(lufs(mix), 1)
    json.dump(timing, open(os.path.join(work, "out", "timing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in timing.items()}, ensure_ascii=False))


def face_mp4_audio(mp4, work):
    out = os.path.join(work, "face_audio.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-vn", "-ar", str(SR), "-c:a", "pcm_f32le", out], check=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["gen", "build", "assemble"])
    ap.add_argument("--workdir", required=True)
    ap.add_argument("--model")
    ap.add_argument("--face", default=os.path.join(REPO, "assets", "brand", "face-intro-welcome.mp4"))
    ap.add_argument("--face-raw")
    ap.add_argument("--redo", default="")
    ap.add_argument("--tries", type=int, default=3)
    ap.add_argument("--outro", nargs="*", default=[])
    a = ap.parse_args()
    if a.cmd == "gen":
        gen(a.workdir, a.model, a.redo, a.tries)
    elif a.cmd == "build":
        build(a.workdir)
    else:
        assemble(a.workdir, a.face, a.face_raw, a.outro)


if __name__ == "__main__":
    main()
