#!/usr/bin/env python3
"""Part 2 voice, `[KEY: VOICE]` version 3 (owner, 9 Dec 2026 night): native Telugu script + English terms, ONE request per large take
(Part A, Part B), Gemini `gemini-2.5-flash-preview-tts` + `Charon` + a clean "promote" style prompt, and NO DSP beyond a gain-only
loudness normalisation to -14 LUFS (mono). No chunking, no pitch shifting, no humanize, no stereo widening, no silence chopping.

  gen       docs/part2-tts-native.md -> <out>/take-a.raw.wav, take-b.raw.wav   (the 6-key pool of p2-charon-tts.py fails over by itself)
  post      raw -> <out>/take-a.wav, take-b.wav (-14 LUFS, gain only, peak guard) + report.json (durations, words/min, pauses, pitch median)
  assemble  a REVIEW track: take A, his face clip after beat 1, the card holds, take B, his outro, the sting; gain-only levelling, mono
  keys      key health (same as p2-charon-tts.py keys)

Needs the audio venv (numpy, scipy, soundfile, pyloudnorm; parselmouth for the pitch report). Keys come only from ~/.config/aitechapp/secrets.env
(never printed, never on a command line). The review gaps are placeholders for the card holds: the real timing comes from the picture.
"""
import argparse, importlib.util, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                      # video/
REPO = os.path.dirname(ROOT)
NATIVE_MD = os.path.join(ROOT, "docs", "part2-tts-native.md")
PROFILE = os.path.join(ROOT, "config", "voice-profile.json")
FACE = os.path.join(REPO, "assets", "brand", "face-intro-welcome-clean.mp4")
OUTRO = os.path.join(REPO, "assets", "channel-brand", "audio", "cuts", "outro_line_clean.wav")
STING = os.path.join(REPO, "assets", "channel-brand", "audio", "cuts", "jaihind_sting.wav")
TARGET_LUFS = -14.0
PEAK_CEIL_DB = -1.5          # sample-peak guard (true peak is a little higher): the gain is lowered when a take would exceed it


def _tts():
    spec = importlib.util.spec_from_file_location("p2tts", os.path.join(HERE, "p2-charon-tts.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def takes(md=NATIVE_MD):
    t = open(md, encoding="utf-8").read()
    out = {}
    for m in re.finditer(r"^### (take-[ab])[^\n]*\n```text\n(.*?)\n```", t, re.S | re.M):
        out[m.group(1)] = " ".join(x.strip() for x in m.group(2).splitlines() if x.strip())
    return out


def style():
    return json.load(open(PROFILE, encoding="utf-8"))["KEY_VOICE"]["v3"]["style_prompt"].strip()


def cmd_gen(a):
    tts = _tts()
    os.makedirs(a.out, exist_ok=True)
    pool = tts.load_key()
    st = "" if a.no_style else style()
    for tid, text in takes().items():
        if a.only and tid != a.only:
            continue
        path = os.path.join(a.out, tid + ".raw.wav")
        if os.path.exists(path) and not a.force:
            print("skip (exists)", path)
            continue
        print("%s: %d characters, %d words, one request ..." % (tid, len(text), len(text.split())), flush=True)
        pcm, rate = tts.synth(text, tts.DEFAULT_MODEL, tts.VOICE, st, pool)
        tts.write_wav(path, pcm, rate)
        print("%s: %.1f s at %d Hz -> %s" % (tid, len(pcm) / 2 / rate, rate, path), flush=True)


def _np():
    import numpy as np, soundfile as sf, pyloudnorm as pn
    return np, sf, pn


def limiter(x, rate, ceil_db=PEAK_CEIL_DB, look_ms=4.0):
    """transparent look-ahead peak limiter: only the few samples above the ceiling are pulled down, smoothly over +-look_ms (the gain reduction at a peak is never less than needed). Returns (y, share of samples touched, deepest reduction in dB)."""
    np, sf, pn = _np()
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    ceil = 10 ** (ceil_db / 20)
    a = np.abs(x)
    need = np.minimum(1.0, ceil / np.maximum(a, 1e-12))
    n = max(1, int(look_ms / 1000 * rate))
    g = uniform_filter1d(minimum_filter1d(need, size=2 * n + 1), size=2 * n + 1)
    return x * g, float((g < 0.999).mean()), float(-20 * np.log10(max(g.min(), 1e-6)))


def level(x, rate, target=TARGET_LUFS):
    """loudness to the target: one gain, then (only where a peak would pass PEAK_CEIL_DB) the transparent limiter above.
    The limiter costs a little loudness; the gain is raised ONCE to win part of it back (at most +0.4 dB), never in a loop, so the limiter never
    has to work harder to chase the target (a 3-pass loop took 2 dB of reduction to 6 dB on the approved Part 2 track).
    Returns (y, gain_db, lufs_before, info)."""
    np, sf, pn = _np()
    meter = pn.Meter(rate)
    before = meter.integrated_loudness(x)
    g = target - before
    ceil = 10 ** (PEAK_CEIL_DB / 20)
    info = {"limited_share": 0.0, "max_reduction_db": 0.0}
    y = x * 10 ** (g / 20)
    for k in range(2):
        if float(np.max(np.abs(y))) > ceil:
            y, share, red = limiter(y, rate)
            info = {"limited_share": round(share, 5), "max_reduction_db": round(red, 2)}
        else:
            info = {"limited_share": 0.0, "max_reduction_db": 0.0}
        got = meter.integrated_loudness(y)
        if k == 1 or abs(got - target) < 0.15:
            break
        g += min(0.4, max(0.0, target - got))
        y = x * 10 ** (g / 20)
    return y, g, before, info


def pauses(x, rate, min_s=0.30, frame_s=0.02, floor_db=-45.0):
    """[(start_s, end_s)] of low-energy stretches of at least min_s (relative to the take's own RMS)."""
    np, sf, pn = _np()
    n = int(rate * frame_s)
    m = len(x) // n
    e = np.sqrt(np.mean(x[: m * n].reshape(m, n) ** 2, axis=1)) + 1e-9
    ref = np.sqrt(np.mean(x ** 2)) + 1e-9
    quiet = 20 * np.log10(e / ref) < (floor_db + 20)    # about 25 dB under the take's average
    out, i = [], 0
    while i < m:
        if quiet[i]:
            j = i
            while j < m and quiet[j]:
                j += 1
            if (j - i) * frame_s >= min_s:
                out.append((round(i * frame_s, 2), round(j * frame_s, 2)))
            i = j
        else:
            i += 1
    return out


def pitch_median(x, rate):
    try:
        import parselmouth
        np, sf, pn = _np()
        snd = parselmouth.Sound(x.astype("float64"), sampling_frequency=rate)
        f0 = snd.to_pitch(time_step=0.02, pitch_floor=70, pitch_ceiling=300).selected_array["frequency"]
        f0 = f0[f0 > 0]
        return round(float(np.median(f0)), 1) if len(f0) else None
    except Exception:
        return None


def cmd_post(a):
    np, sf, pn = _np()
    rep = {}
    for tid in ("take-a", "take-b"):
        raw = os.path.join(a.out, tid + ".raw.wav")
        if not os.path.exists(raw):
            continue
        x, rate = sf.read(raw, dtype="float64")
        if x.ndim > 1:
            x = x.mean(axis=1)
        y, g, before, info = level(x, rate)
        sf.write(os.path.join(a.out, tid + ".wav"), y, rate, subtype="PCM_16")
        words = len(takes()[tid].split())
        dur = len(x) / rate
        ps = pauses(y, rate)
        rep[tid] = {"seconds": round(dur, 2), "words": words, "words_per_min": round(words / dur * 60, 1), "rate": rate,
                    "lufs_before": round(before, 2), "gain_db": round(float(g), 2), "f0_median_hz": pitch_median(y, rate),
                    "lufs_after": round(float(pn.Meter(rate).integrated_loudness(y)), 2), "limiter": info,
                    "peak_db": round(20 * float(np.log10(np.max(np.abs(y)) + 1e-9)), 2), "pauses_ge_0.30s": ps}
        print(tid, json.dumps({k: v for k, v in rep[tid].items() if k != "pauses_ge_0.30s"}), "pauses:", len(ps))
    json.dump(rep, open(os.path.join(a.out, "report.json"), "w"), indent=1)


def _load_any(path, rate):
    """wav or mp4 -> mono float64 at `rate` through ffmpeg (no processing besides the sample-rate conversion and the mono mix)."""
    np, sf, pn = _np()
    tmp = path + ".tmp48.wav" if path.endswith(".wav") else os.path.join(os.environ.get("TMPDIR", "/tmp"), "p2takes_%d.wav" % os.getpid())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(rate), "-c:a", "pcm_s16le", tmp], check=True)
    x, _ = sf.read(tmp, dtype="float64")
    os.remove(tmp)
    return x


def nearest_pause(ps, target_s, window_s):
    c = [p for p in ps if abs((p[0] + p[1]) / 2 - target_s) <= window_s]
    if not c:
        return None
    return min(c, key=lambda p: abs((p[0] + p[1]) / 2 - target_s))


def cmd_assemble(a):
    np, sf, pn = _np()
    R = 48000
    rep = json.load(open(os.path.join(a.out, "report.json")))
    texts = takes()

    def get(tid):
        return _load_any(os.path.join(a.out, tid + ".wav"), R)

    A, B = get("take-a"), get("take-b")

    def split_at(x, text, rate, marks_after):
        """cut positions (s) at the pauses nearest to where the `...` fall in the text (character share of the take)."""
        total = len(text)
        parts = text.split(" ... ")
        cum, cuts, ps = 0, [], pauses(x, rate)
        for i in range(len(parts) - 1):
            cum += len(parts[i]) + 5
            tgt = cum / total * (len(x) / rate)
            p = nearest_pause(ps, tgt, 0.14 * len(x) / rate / max(1, len(parts) - 1) + 3.0)
            cuts.append(((p[0] + p[1]) / 2) if p else None)
        return cuts

    cutsA = split_at(A, texts["take-a"], R, 4)
    cutsB = split_at(B, texts["take-b"], R, 3)
    if a.cuts:                                 # explicit cut seconds (read from word times): {"a1": s, "a4": s, "b1": s}
        ov = json.load(open(a.cuts))
        cutsA[0] = ov.get("a1", cutsA[0])
        cutsA[3] = ov.get("a4", cutsA[3])
        cutsB[0] = ov.get("b1", cutsB[0])
    print("cuts A:", cutsA, "cuts B:", cutsB)
    if any(c is None for c in cutsA + cutsB):
        print("WARNING: a `...` boundary has no pause nearby; the review track uses the nearest available cut only where found")

    def seg(x, s, e):
        y = x[int(s * R): int(e * R)].copy()
        n = min(int(0.012 * R), len(y) // 2)          # 12 ms edge fades: a splice must not click (not a DSP effect)
        if n > 1:
            ramp = np.linspace(0.0, 1.0, n)
            if s > 0:
                y[:n] *= ramp
            if e < len(x) / R - 0.01:
                y[-n:] *= ramp[::-1]
        return y

    def silence(s):
        return np.zeros(int(s * R))

    face = _load_any(FACE, R)
    outro = _load_any(OUTRO, R)
    sting = _load_any(STING, R)
    face, _, _, _ = level(face, R)
    outro, _, _, _ = level(outro, R)
    sting, _, _, _ = level(sting, R)
    pieces, log, t = [], [], 0.0

    def add(name, x):
        nonlocal t
        pieces.append(x)
        log.append({"part": name, "start_s": round(t, 2), "end_s": round(t + len(x) / R, 2)})
        t += len(x) / R

    c1 = cutsA[0]
    add("A beat 1 (hook)", seg(A, 0, c1) if c1 else A)
    add("face clip (his own voice, beat 2)", face)
    if c1:
        add("hold", silence(0.35))
        c4 = cutsA[3] if cutsA[3] else len(A) / R
        add("A beats 3-5", seg(A, c1, c4))
        add("card 1 hold (placeholder)", silence(a.card_hold))
        add("A beat 6", seg(A, c4, len(A) / R))
    c7 = cutsB[0]
    add("hold", silence(1.0))
    add("B beat 7", seg(B, 0, c7) if c7 else B)
    add("card 2 hold (placeholder)", silence(a.card_hold))
    if c7:
        add("B beats 8-10", seg(B, c7, len(B) / R))
    add("hold", silence(0.5))
    add("outro (his own recording, beat 11)", outro)
    add("hold", silence(0.2))
    add("Jai Hind sting", sting)
    full = np.concatenate(pieces)
    # one gain-only pass for the whole review file (never louder than the peak guard)
    full, g, before, finfo = level(full, R)
    sf.write(os.path.join(a.out, "p2-full-review-v3.wav"), full, R, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(a.out, "p2-full-review-v3.wav"), "-c:a", "libmp3lame", "-b:a", "192k",
                    os.path.join(a.out, "p2-full-review-v3.mp3")], check=True)
    for nm in ("take-a", "take-b"):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(a.out, nm + ".wav"), "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k",
                        os.path.join(a.out, "p2-charon-%s-v3.mp3" % nm)], check=True)
    out = {"total_s": round(len(full) / R, 2), "lufs_before_final_gain": round(before, 2), "gain_db": round(float(g), 2), "limiter": finfo, "timeline": log,
           "note": "review track only: the card holds are placeholders, the real timing comes from the picture; mono, gain-only levelling, no other processing"}
    json.dump(out, open(os.path.join(a.out, "assemble.json"), "w"), indent=1)
    for r in log:
        print("%7.2f-%7.2f  %s" % (r["start_s"], r["end_s"], r["part"]))
    print("total %.1f s, final gain %.2f dB" % (out["total_s"], out["gain_db"]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("gen")
    g.add_argument("--out", required=True)
    g.add_argument("--only", default="")
    g.add_argument("--force", action="store_true")
    g.add_argument("--no-style", action="store_true")
    p = sub.add_parser("post")
    p.add_argument("--out", required=True)
    s = sub.add_parser("assemble")
    s.add_argument("--out", required=True)
    s.add_argument("--card-hold", dest="card_hold", type=float, default=5.0)
    s.add_argument("--cuts", default="", help="json file with explicit cut seconds a1 / a4 / b1")
    sub.add_parser("keys")
    a = ap.parse_args()
    if a.cmd == "keys":
        _tts().keys_report()
    elif a.cmd == "gen":
        cmd_gen(a)
    elif a.cmd == "post":
        cmd_post(a)
    else:
        cmd_assemble(a)


if __name__ == "__main__":
    main()
