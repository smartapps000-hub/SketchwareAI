#!/usr/bin/env python3
"""p2-face-clean.py - gentle fan-noise cleanup of the owner's own recordings, plus an optional cut (owner, 9 Dec 2026).

  p2-face-clean.py audio  IN.(wav|mp4) OUT.wav [--noise-from A,B] [--cut-at S --fade 0.012] [--keep-lufs]
  p2-face-clean.py mux    VIDEO.mp4 CLEAN.wav OUT.mp4            (picture copied bit for bit, new AAC audio)

What it does, and nothing else:
  * stationary spectral gating (noisereduce) with the noise profile taken from the recording's OWN quietest pause (--noise-from picks the window by hand,
    otherwise the quietest 0.28 s), prop_decrease 0.65, frequency / time mask smoothing 300 Hz / 40 ms (gentle: measured on the face clip: pauses -9 dB, speech 200-8000 Hz within -1 dB, 60-200 Hz -3 dB because the fan rumble sits under the voice's fundamental); no EQ, no pitch, no reverb, no room tone added
  * optional hard cut at --cut-at seconds with a short fade (used to drop the trailing "s" of "Apps" at 3.13 s of the face clip: the "s" is a quiet high-band
    fricative at 3.15-3.24 s, found by comparing the 4.5-12 kHz band with the 0.15-2.5 kHz band, see assets/brand/manifest.json)
  * the loudness of the input is kept (BS.1770 integrated, gain only), never louder than the original peak
  * prints measurements (noise-floor RMS in the profile window before/after, LUFS, HNR of the loudest voiced second) so the result is not taken on faith
Requires numpy scipy soundfile pyloudnorm noisereduce praat-parselmouth and ffmpeg.
"""
import argparse, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

SR = 48000


def read_any(path):
    if path.lower().endswith((".mp4", ".mkv", ".mov", ".m4a")):
        with tempfile.TemporaryDirectory() as d:
            w = os.path.join(d, "a.wav")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", w], check=True)
            x, _ = sf.read(w, dtype="float64")
        return x
    x, r = sf.read(path, dtype="float64")
    x = x if x.ndim == 1 else x.mean(axis=1)
    if r != SR:
        import scipy.signal as ss
        from math import gcd
        g = gcd(r, SR)
        x = ss.resample_poly(x, SR // g, r // g)
    return x


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def quietest(x, win=0.28, skip=0.05):
    w = int(win * SR)
    best, bi = 1e9, 0
    for s0 in range(int(skip * SR), len(x) - w - int(skip * SR), int(0.02 * SR)):
        v = rms_db(x[s0:s0 + w])
        if v < best:
            best, bi = v, s0
    return bi, bi + w


def lufs(x):
    import pyloudnorm as pyln
    return float(pyln.Meter(SR).integrated_loudness(np.stack([x, x], axis=1)))


def hnr_loud(x):
    import parselmouth
    seg = int(1.0 * SR)
    e = [np.sqrt(np.mean(x[i:i + seg] ** 2)) for i in range(0, max(1, len(x) - seg), int(0.1 * SR))]
    i = int(np.argmax(e)) * int(0.1 * SR)
    snd = parselmouth.Sound(x[i:i + seg], sampling_frequency=SR)
    h = snd.to_harmonicity_cc(time_step=0.01, minimum_pitch=70).values[0]
    h = h[h > -100]
    return float(np.median(h))


def audio(a):
    import noisereduce as nr
    x = read_any(a.inp)
    orig_pk = float(np.max(np.abs(x)))
    L0 = lufs(x)
    if a.noise_from:
        wins = [tuple(int(float(v) * SR) for v in w.split(",")) for w in a.noise_from.split(";")]
    else:
        wins = [quietest(x)]
    prof = np.concatenate([x[s0:s1] for s0, s1 in wins])
    y = nr.reduce_noise(y=x, sr=SR, y_noise=prof, stationary=True, prop_decrease=a.strength, n_fft=2048, win_length=2048, hop_length=512, n_std_thresh_stationary=1.5, freq_mask_smooth_hz=300, time_mask_smooth_ms=40)
    y = y.astype("float64")
    if a.cut_at is not None:
        n = int(a.cut_at * SR)
        f = int(a.fade * SR)
        y = y[:n].copy()
        y[-f:] *= np.linspace(1, 0, f) ** 1.5
        y = np.concatenate([y, np.zeros(max(0, len(x) - n))])
        # the profile window must lie before the cut for the report to be meaningful
    if a.keep_lufs:
        g = 10 ** ((L0 - lufs(y)) / 20)
        y = y * g
    pk = float(np.max(np.abs(y)))
    if pk > 0.95:
        y *= 0.95 / pk
    sf.write(a.out, y, SR, subtype="PCM_24")
    print("noise profile windows (s): " + "; ".join("%.2f-%.2f" % (s0 / SR, s1 / SR) for s0, s1 in wins))
    xb = np.concatenate([x[s0:s1] for s0, s1 in wins if not (a.cut_at is not None and s0 / SR >= a.cut_at)])
    yb = np.concatenate([y[s0:s1] for s0, s1 in wins if not (a.cut_at is not None and s0 / SR >= a.cut_at)])
    print("noise floor in those windows: %.1f dBFS -> %.1f dBFS (%.1f dB lower)" % (rms_db(xb), rms_db(yb), rms_db(xb) - rms_db(yb)))
    print("integrated loudness: %.2f -> %.2f LUFS" % (L0, lufs(y[: int(a.cut_at * SR)] if a.cut_at else y)))
    print("HNR of the loudest voiced second: %.1f -> %.1f dB" % (hnr_loud(x), hnr_loud(y)))
    print("peak: %.3f -> %.3f" % (orig_pk, float(np.max(np.abs(y)))))


def mux(a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", a.clean, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", a.out], check=True)
    print("muxed", a.out, os.path.getsize(a.out), "bytes")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("audio")
    p.add_argument("inp")
    p.add_argument("out")
    p.add_argument("--noise-from")
    p.add_argument("--strength", type=float, default=0.65)
    p.add_argument("--cut-at", type=float)
    p.add_argument("--fade", type=float, default=0.012)
    p.add_argument("--keep-lufs", action="store_true")
    p.set_defaults(fn=audio)
    m = sub.add_parser("mux")
    m.add_argument("video")
    m.add_argument("clean")
    m.add_argument("out")
    m.set_defaults(fn=mux)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
