#!/usr/bin/env python3
"""Two voices, one sound: the owner's phone recording and the Google AI Studio voice (owner's 50/50 rule, 5 Dec 2026).

Measured plan ("meet in the middle", owner's second ruling): clean the phone voice first, move the AI voice a little up in
pitch + formants, then fit BOTH to the geometric mean of their long-term spectra (never only crush one voice to the other),
add the same small room to both, level both to one loudness, same room-tone bed under both.

  python3 voice-chain.py --rec rec48.wav --gen gen48.wav --work DIR --out DIR2 [--segments segments.json]

Inputs are 48 kHz mono WAV (ffmpeg -ar 48000 -ac 1). Needs ffmpeg with rubberband, and in Python: numpy, scipy, noisereduce,
nara_wpe, soundfile, pyloudnorm (pip install noisereduce nara_wpe soundfile pyloudnorm scipy).
Steps: 1 phone voice: stationary spectral denoise from the recording's own quiet frames, high-pass 70 Hz; after the
compressor (its make-up gain lifts the noise) a gate-expander (-58 dB -> -80 dB, -48 -> -62: room noise and reverb tails
between words), light WPE de-reverb (blended 60 %) on the cuts. acompressor `makeup` is a LINEAR factor (3 = +9.5 dB). 2 AI voice: high-pass 95 Hz, pitch + formant shift up (rubberband, same duration, so word times
from the aligner stay valid). 3 fit both to the midpoint (19 bands, Q 2.6, +-6 dB, 3 passes). 4 compressor + de-esser,
the same early reflections (aecho 23/41 ms, 0.10/0.06) on both. 5 each segment to -16 LUFS speech loudness, room tone
bed under all, then -14 LUFS / -1 dBTP on the finished sample.
"""
import argparse, json, os, subprocess, sys
import numpy as np, soundfile as sf

SR = 48000
BANDS = [100 * 2 ** (k / 3) for k in range(21)]  # 100 Hz .. 12.7 kHz, 1/3 octave


def ff(args, quiet=True):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"] + args, check=True)


def speech_mask(x, hop=960):
    n = len(x) // hop
    fr = x[: n * hop].reshape(n, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    return db, db > max(np.percentile(db, 10) + 12, np.percentile(db, 95) - 30)


def ltas(x):
    """1/3-octave long-term average spectrum of speech frames, dB, mean removed"""
    db, sp = speech_mask(x)
    N = 4096
    w = np.hanning(N)
    acc = np.zeros(N // 2 + 1)
    cnt = 0
    for i in np.where(sp)[0]:
        seg = x[i * 960 : i * 960 + N]
        if len(seg) < N:
            continue
        acc += np.abs(np.fft.rfft(seg * w)) ** 2
        cnt += 1
    f = np.fft.rfftfreq(N, 1 / SR)
    o = np.array([10 * np.log10(acc[(f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))].sum() / max(cnt, 1) + 1e-12) for c in BANDS])
    return o - o.mean()


def f0_median(x):
    y = x[:: 3]  # 16 kHz
    sr = 16000
    N, hop = int(0.04 * sr), int(0.02 * sr)
    rms = np.array([np.sqrt((y[i : i + N] ** 2).mean()) for i in range(0, len(y) - N, hop)])
    db = 20 * np.log10(rms + 1e-9)
    thr = np.percentile(db, 95) - 28
    lo, hi = int(sr / 400), int(sr / 65)
    out = []
    for k, i in enumerate(range(0, len(y) - N, hop)):
        if db[k] < thr:
            continue
        s = y[i : i + N] - y[i : i + N].mean()
        ac = np.correlate(s, s, "full")[N - 1 :]
        ac = ac / (ac[0] + 1e-12)
        seg = ac[lo:hi]
        j = seg.argmax()
        if seg[j] > 0.55:
            out.append(sr / (lo + j))
    return float(np.median(out))


def clean_phone(x):
    import noisereduce as nr
    db, _ = speech_mask(x)
    n = len(db)
    fr = x[: n * 960].reshape(n, 960)
    quiet = fr[(db > -62) & (db < -48)][:1000].reshape(-1)  # the recording's own room noise (about 20 s)
    y = nr.reduce_noise(y=x, sr=SR, y_noise=quiet, stationary=True, prop_decrease=1.0, n_std_thresh_stationary=1.2, n_fft=2048, freq_mask_smooth_hz=400, time_mask_smooth_ms=60)
    return y.astype(np.float32)


def wpe_light(x, blend=0.6):
    from nara_wpe.wpe import wpe_v8
    from nara_wpe.utils import stft, istft
    X = stft(x[None, :], size=1024, shift=256)  # (1, frames, bins)
    Y = wpe_v8(X.transpose(2, 0, 1), taps=8, delay=3, iterations=3, statistics_mode="full").transpose(1, 2, 0)
    y = istft(Y, size=1024, shift=256)[0][: len(x)]
    y = np.pad(y, (0, len(x) - len(y)))
    return (blend * y + (1 - blend) * x).astype(np.float32)


def room_tone(n, seed=5):
    rng = np.random.default_rng(seed)
    w = rng.standard_normal(n).astype(np.float32)
    F = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    F[1:] /= np.sqrt(f[1:] + 1)  # pink
    y = np.fft.irfft(F, n).astype(np.float32)
    return y / (np.abs(y).max() + 1e-9)


def level(x, lufs=-16.0):
    import pyloudnorm as pyln
    l = pyln.Meter(SR).integrated_loudness(x.astype(np.float64)) if len(x) > SR * 0.5 else lufs
    return x * 10 ** ((lufs - l) / 20)


def master(y, out, work_tmp):
    """-14 LUFS integrated, sample peak under -1.5 dBFS (limiter), written 48 kHz 16-bit"""
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    y = y * 10 ** ((-14.0 - meter.integrated_loudness(y.astype(np.float64))) / 20)
    sf.write(work_tmp, y, SR, subtype="PCM_24")
    ff(["-i", work_tmp, "-af", "alimiter=limit=0.84:attack=4:release=60:level=disabled", "-ar", str(SR), "-ac", "1", out])
    z, _ = sf.read(out, dtype="float32")
    return meter.integrated_loudness(z.astype(np.float64)), 20 * np.log10(np.abs(z).max())


def eq_chain(gains):
    return ",".join(f"equalizer=f={c:.0f}:t=q:w=2.6:g={g:.1f}" for c, g in zip(BANDS, gains) if abs(g) > 0.3)


def apply(src, dst, af):
    ff(["-i", src, "-af", af, "-ar", str(SR), "-ac", "1", dst])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rec", required=True)
    ap.add_argument("--gen", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--segments", help="json {rec:[[a,b]..], gen:[[a,b]..]} seconds in the raw files, order = playback order via 'order'")
    ap.add_argument("--hook", help="write the opening of the AI voice (processed) to this wav")
    ap.add_argument("--hook-seconds", type=float, default=10.4)
    ap.add_argument("--lead", type=float, default=0.2, help="silence before the voice starts, seconds")
    ap.add_argument("--semitones", type=float, default=0.8, help="AI voice pitch + formant shift up")
    a = ap.parse_args()
    os.makedirs(a.work, exist_ok=True)
    os.makedirs(a.out, exist_ok=True)
    W = lambda n: os.path.join(a.work, n)

    rec, _ = sf.read(a.rec, dtype="float32")
    gen, _ = sf.read(a.gen, dtype="float32")
    print("F0 median: phone %.1f Hz, AI %.1f Hz" % (f0_median(rec), f0_median(gen)))

    # 1 phone voice
    if not os.path.exists(W("rec_clean.wav")):
        sf.write(W("rec_clean.wav"), clean_phone(rec), SR, subtype="PCM_24")
    apply(W("rec_clean.wav"), W("rec_pre.wav"), "highpass=f=70")
    # 2 AI voice
    ratio = 2 ** (a.semitones / 12)
    apply(a.gen, W("gen_pre.wav"), f"highpass=f=95:poles=2,rubberband=pitch={ratio:.5f}:formant=shifted:transients=smooth")

    # 3 fit both to the midpoint of their spectra
    r0, g0 = ltas(sf.read(W("rec_pre.wav"), dtype="float32")[0]), ltas(sf.read(W("gen_pre.wav"), dtype="float32")[0])
    target = (r0 + g0) / 2
    print("spectrum gap before the fit: mean %.2f dB, max %.1f dB" % (np.abs(r0 - g0).mean(), np.abs(r0 - g0).max()))
    gains = {"rec": np.zeros(len(BANDS)), "gen": np.zeros(len(BANDS))}
    for it in range(3):
        for k, pre in (("rec", "rec_pre.wav"), ("gen", "gen_pre.wav")):
            eq = eq_chain(gains[k])
            apply(W(pre), W(f"{k}_fit.wav"), eq if eq else "anull")
            cur = ltas(sf.read(W(f"{k}_fit.wav"), dtype="float32")[0])
            gains[k] = np.clip(gains[k] + 0.8 * (target - cur), -6.0, 6.0)
            gains[k] = np.convolve(np.pad(gains[k], 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
            if k == "rec":  # the phone's hiss lives up there: no boost above +3 dB over 6 kHz (the AI voice comes down instead)
                gains[k] = np.minimum(gains[k], np.where(np.array(BANDS) >= 6000, 3.0, 6.0))
        rr = ltas(sf.read(W("rec_fit.wav"), dtype="float32")[0]); gg = ltas(sf.read(W("gen_fit.wav"), dtype="float32")[0])
        print("pass %d: mean gap %.2f dB, max %.1f dB" % (it, np.abs(rr - gg).mean(), np.abs(rr - gg).max()))
    chain = {
        "rec": eq_chain(gains["rec"]) + ",acompressor=threshold=-24dB:ratio=2.2:attack=12:release=150:makeup=1.4"
               ",compand=attacks=0.01:decays=0.2:points=-90/-90|-66/-90|-56/-82|-46/-64|-38/-44|-20/-20|0/0:soft-knee=6,deesser=i=0.2:m=0.5:f=0.5",
        "gen": eq_chain(gains["gen"]) + ",acompressor=threshold=-24dB:ratio=2:attack=10:release=160:makeup=2,deesser=i=0.3:m=0.5:f=0.55",
    }
    room = "aecho=0.9:0.9:23|41:0.10|0.06"
    json.dump({"semitones": a.semitones, "chain": chain, "room": room, "target": target.tolist()}, open(os.path.join(a.out, "voice_chain_v2.json"), "w"), indent=1)

    # 4 finished voices (+ light de-reverb on the phone voice)
    apply(W("rec_pre.wav"), W("rec_eq.wav"), chain["rec"] + "," + room)
    apply(W("gen_pre.wav"), W("gen_eq.wav"), chain["gen"] + "," + room)

    def cut(path, a0, b0):
        x, _ = sf.read(path, dtype="float32")
        x = x[int(a0 * SR) : int(b0 * SR)]
        return wpe_light(x) if path.endswith("rec_eq.wav") else x  # WPE per cut: a whole file needs gigabytes

    if a.segments:  # A/B sample: the voices alternate, so every switch can be heard
        seg = json.load(open(a.segments))
        for tag, files in (("v2", (W("rec_eq.wav"), W("gen_eq.wav"))), ("v2_RAW", (a.rec, a.gen))):
            parts = []
            for who, a0, b0 in seg["order"]:
                parts.append(level(cut(files[0] if who == "rec" else files[1], a0, b0)))
                parts.append(np.zeros(int(0.35 * SR), dtype=np.float32))
            y = np.concatenate(parts)
            if tag == "v2":
                y = y + 0.0012 * room_tone(len(y))  # shared room tone about -58 dBFS under everything
            lufs, peak = master(y, os.path.join(a.out, f"voice_match_{tag}.wav"), W(f"{tag}_pre_limit.wav"))
            print(tag, "integrated %.1f LUFS, sample peak %.1f dBFS" % (lufs, peak))

    if a.hook:  # the opening sentences of the AI voice for the 10 s sample: lead-in, room tone, fade out
        n, lead = int(a.hook_seconds * SR), int(a.lead * SR)
        x, _ = sf.read(W("gen_eq.wav"), dtype="float32")
        y = level(np.concatenate([np.zeros(lead, np.float32), x[: n - lead]]))
        y = y + 0.0012 * room_tone(len(y))
        fade = int(0.3 * SR)
        y[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        lufs, peak = master(y, a.hook, W("hook_pre_limit.wav"))
        print("hook voice %.1f s, integrated %.1f LUFS, sample peak %.1f dBFS" % (a.hook_seconds, lufs, peak))
    print("chains written to", a.out)


if __name__ == "__main__":
    main()
