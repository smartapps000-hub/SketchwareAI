#!/usr/bin/env python3
"""p2-hook-sfx.py - synthesized UI / paper SFX for the 14 s p2-hook preview, mixed UNDER the Charon hook voice (owner, 9 Dec 2026).
All sounds are made here from noise and sines (no third-party media). The bus is leveled so that it sits at least 8 dB under the voice (the standing 6.25 dB cap is met with margin).
Paper SFX is never omitted: these are stand-ins; the owner is asked whether to swap in the real paper sounds of his private SFX pack.

  p2-hook-sfx.py --voice p2-hook_fx.wav --props props.json --out mixed.wav [--sfx-only sfx.wav]
"""
import argparse, json
import numpy as np
import scipy.signal as ss
import soundfile as sf

SR = 48000
rng = np.random.RandomState(11)


def env(n, a=0.003, d=0.2, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-curve * t / max(d, 1e-3))
    return e


def paper(dur=0.32):
    n = int(SR * dur)
    x = rng.randn(n)
    sos = ss.butter(3, [900, 6500], "band", fs=SR, output="sos")
    x = ss.sosfilt(sos, x) * env(n, 0.004, dur, 6)
    flutter = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 38 * np.arange(n) / SR + rng.rand() * 6))
    return x * flutter * 0.9


def click():
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 1850 * t) * np.exp(-60 * t) * 0.7 + rng.randn(n) * np.exp(-400 * t) * 0.5
    return x


def whoosh(dur=0.45):
    n = int(SR * dur)
    x = rng.randn(n)
    out = np.zeros(n)
    blocks = 18
    for k in range(blocks):
        a, b = int(n * k / blocks), int(n * (k + 1) / blocks)
        f = 350 * (10 ** (np.log10(3800 / 350) * k / blocks))
        sos = ss.butter(2, [f * 0.7, f * 1.4], "band", fs=SR, output="sos")
        out[a:b] = ss.sosfilt(sos, x[a:b])
    return out * np.sin(np.pi * np.arange(n) / n) ** 2 * 1.2


def thump():
    n = int(SR * 0.28)
    t = np.arange(n) / SR
    f = 55 + 60 * np.exp(-14 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-9 * t)


def shing():
    n = int(SR * 0.7)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((2400, 0.5), (3300, 0.4), (4700, 0.3), (5600, 0.2)))
    return x * np.exp(-7 * t) * np.minimum(1, t / 0.01) * 0.5


def ding():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318 * t) + 0.6 * np.sin(2 * np.pi * 1760 * t)) * np.exp(-5 * t) * 0.6


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--props", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--sfx-only")
    a = ap.parse_args()
    props = json.load(open(a.props, encoding="utf-8"))
    W = props["words"]
    free = props["free"]
    start = lambda i: W[i]["s"]
    ph = {"A": 0.0, "B": start(4), "C": start(9), "D": start(13), "E": start(15), "F": start(21)}
    ev = [(0.05, paper(0.4), 1.0), (ph["A"] + 0.3, click(), 0.7), (ph["A"] + 0.75, whoosh(0.3), 0.5),
          (ph["B"], paper(0.3), 0.8), (ph["B"] + 0.5, click(), 0.8), (ph["B"] + 0.9, whoosh(0.3), 0.5),
          (ph["C"], paper(0.35), 0.9), (ph["C"] + 0.15, shing(), 0.8),
          (ph["D"], whoosh(0.4), 0.9), (ph["D"] + 0.12, click(), 0.7),
          (ph["E"], paper(0.3), 0.7), (ph["F"] + 0.9, click(), 0.8), (ph["F"] + 1.7, click(), 0.8), (ph["F"] + 2.5, click(), 0.8), (ph["F"] + 2.7, ding(), 0.7)]
    ev += [(f0 + 0.12, thump(), 1.0) for f0, _ in free]
    v, vsr = sf.read(a.voice, dtype="float64")
    assert vsr == SR
    v = v if v.ndim == 2 else np.stack([v, v], axis=1)
    total = int(14.0 * SR)
    bus = np.zeros(total)
    for t, s, g in ev:
        i = int(t * SR)
        if i < total:
            bus[i:i + len(s)] += s[: total - i] * g
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    bus2 = np.stack([bus, bus], axis=1)
    lb = m.integrated_loudness(bus2)
    lv = m.integrated_loudness(v)
    bus2 *= 10 ** ((lv - 9.0 - lb) / 20)     # the SFX bus sits 9 dB under the voice, measured the same way
    if a.sfx_only:
        sf.write(a.sfx_only, bus2, SR, subtype="PCM_16")
    mix = np.zeros((total, 2))
    mix[: min(total, len(v))] += v[:total]
    mix += bus2
    pk = np.max(np.abs(mix))
    if pk > 0.89:
        mix *= 0.89 / pk
    sf.write(a.out, mix, SR, subtype="PCM_16")
    print("sfx events:", len(ev), "| voice %.1f LUFS, sfx bus %.1f LUFS (target %.1f)" % (lv, m.integrated_loudness(bus2), lv - 9.0), "| mix %.1f LUFS" % m.integrated_loudness(mix))


if __name__ == "__main__":
    main()
