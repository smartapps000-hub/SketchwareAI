#!/usr/bin/env python3
"""Builds the engine's audio files into public/: role-named SFX, the synth stand-in BGM, the voice
cut, and the film-grain tile. Everything here is either synthesized (owned) or uses the short CC0
recordings Remotion's official sfx skill lists (public/sfx/rm-*.wav from remotion.media: whoosh, whip,
mouse-click, switch, page-turn, shutter-modern; "Creative Commons 0", no attribution needed).
Run: python3 -I scripts/make_audio.py   (numpy + Pillow; deterministic: same files every run)"""
import os, sys, wave, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
SR = 48000
rng = np.random.default_rng(2026)

def t(d): return np.arange(int(d * SR)) / SR

def load(path):
    w = wave.open(path); sr = w.getframerate(); ch = w.getnchannels(); sw = w.getsampwidth()
    raw = w.readframes(w.getnframes())
    if sw == 2: x = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    elif sw == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3)
        v = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        v = np.where(v >= 1 << 23, v - (1 << 24), v); x = v / float(1 << 23)
    elif sw == 4: x = np.frombuffer(raw, np.int32).astype(np.float64) / 2**31
    else: raise SystemExit("unsupported sample width %d in %s" % (sw, path))
    x = x.reshape(-1, ch).mean(1)
    if sr != SR:  # linear resample is fine for these short one-shots
        n = int(len(x) * SR / sr); x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)
    return x

def save(name, x, peak_db=-3.0, sub="sfx"):
    x = np.asarray(x, np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    p = np.max(np.abs(x)) or 1.0
    x = x / p * 10 ** (peak_db / 20)
    fade = min(len(x) // 4, int(0.004 * SR)); x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    path = os.path.join(PUB, sub, name); os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    print("%-28s %6.2f s" % (sub + "/" + name, len(x) / SR))

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * np.asarray(fc, float) / SR); y = np.zeros_like(x); s = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y

def bandsweep(n, f0, f1):  # noise through a moving 2-pole band filter (state-variable)
    noise = rng.standard_normal(n); f = np.geomspace(f0, f1, n); q = 0.35
    low = band = 0.0; y = np.zeros(n)
    for i in range(n):
        F = 2 * np.sin(np.pi * min(f[i], SR / 6) / SR)
        high = noise[i] - low - q * band; band += F * high; low += F * band; y[i] = band
    return y

def env(n, a, r, curve=4.0):
    e = np.ones(n); A = max(1, int(a * SR)); e[:A] = np.linspace(0, 1, A)
    e[A:] = np.exp(-curve * np.arange(n - A) / (r * SR)); return e

def place(dst, src, at, g=1.0):
    i = int(at * SR); j = min(len(dst), i + len(src)); dst[i:j] += src[: j - i] * g

rm = lambda n: load(os.path.join(PUB, "sfx", "rm-%s.wav" % n))

# ---- one-shots -------------------------------------------------------------------------------
def bass_hit():
    s = t(1.4); f = 34 + 26 * np.exp(-s * 6); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-s * 2.6); body = np.tanh(body * 2.2)
    click = np.zeros_like(s); n = int(0.006 * SR); click[:n] = rng.standard_normal(n) * np.linspace(1, 0, n)
    thump = onepole_lp(rng.standard_normal(len(s)), 180) * np.exp(-s * 14) * 3
    return body + 0.35 * click + thump

def warning_alert():
    out = np.zeros(int(0.75 * SR))
    for k, (f, at) in enumerate([(1046.5, 0.0), (784.0, 0.16), (1046.5, 0.32)]):
        s = t(0.13); tone = np.sin(2 * np.pi * f * s) + 0.25 * np.sin(2 * np.pi * 3 * f * s) + 0.12 * np.sin(2 * np.pi * 2 * f * s)
        e = np.minimum(1, s / 0.005) * np.minimum(1, (0.13 - s) / 0.02)
        place(out, tone * e * (0.9 if k == 1 else 1.0), at)
    return out

def knife_slice():
    out = np.zeros(int(0.9 * SR))
    place(out, rm("whip"), 0.0, 0.9)                                    # real air cut
    n = int(0.22 * SR); place(out, bandsweep(n, 1500, 9000) * env(n, 0.03, 0.12) * 0.6, 0.0)
    s = t(0.7); ring = sum(np.sin(2 * np.pi * f * s + p) / (k + 1) for k, (f, p) in
                           enumerate([(3170, 0.0), (4690, 1.1), (6230, 2.3), (8870, 0.7), (11340, 1.9)]))
    place(out, ring * np.exp(-s * 7) * 0.55, 0.075)                      # metallic "shing"
    s = t(0.03); tak = (np.sin(2 * np.pi * 1250 * s) + rng.standard_normal(len(s)) * 0.6) * np.exp(-s * 160)
    place(out, tak * 1.4, 0.07)                                           # the "tak!" contact
    return out

def tick():
    s = t(0.06); n = rng.standard_normal(len(s)) * np.exp(-s * 900)
    ping = np.sin(2 * np.pi * 2200 * s) * np.exp(-s * 140)
    return n * 0.8 + ping * 0.7

def turbine_riser(d=7.4):
    n = int(d * SR); s = np.arange(n) / SR; u = s / d
    air = bandsweep(n, 260, 5200) * (0.15 + 0.85 * u ** 1.6)
    f = 70 + 260 * u ** 1.3; ph = 2 * np.pi * np.cumsum(f) / SR
    hum = sum(np.sin(k * ph) / k for k in range(1, 7)) * (0.05 + 0.5 * u ** 2)
    whirl = 0.65 + 0.35 * np.sin(2 * np.pi * np.cumsum(6 + 22 * u) / SR)
    return (air * 1.0 + hum * 0.35) * whirl

def suction():
    n = int(0.55 * SR); u = np.arange(n) / n
    x = bandsweep(n, 5200, 380) * (u ** 2.2)                              # crescendo into the point
    return x

def sub_impact():
    s = t(2.0); f = 30 + 40 * np.exp(-s * 9); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.tanh(np.sin(ph) * np.exp(-s * 1.7) * 2.5)
    crack = onepole_lp(rng.standard_normal(len(s)), 2400) * np.exp(-s * 30)
    tail = onepole_lp(rng.standard_normal(len(s)), 400) * np.exp(-s * 2.2) * 0.4
    return body + crack * 0.6 + tail

def lock_click():
    out = np.zeros(int(0.45 * SR)); place(out, rm("mouse-click"), 0.0, 0.9); place(out, rm("switch"), 0.012, 0.6)
    place(out, tick(), 0.035, 0.5); return out

def soft_whoosh():
    n = int(0.5 * SR); u = np.arange(n) / n
    x = bandsweep(n, 400, 3800) * np.sin(np.pi * u) ** 1.5
    out = np.zeros(n); place(out, x, 0); place(out, rm("whoosh"), 0.17, 0.6); return out

def pop():
    s = t(0.09); f = 900 * np.exp(-s * 40) + 180; ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-s * 45)

def chime():  # bell strike: inharmonic partials (1, 2, 2.76, 5.4) + a short click, then the arpeggio
    out = np.zeros(int(1.8 * SR)); s = t(1.6)
    for r, g, d in [(1.0, 0.9, 2.2), (2.0, 0.45, 3.0), (2.76, 0.35, 4.2), (5.4, 0.18, 7.0)]:
        place(out, np.sin(2 * np.pi * 1046.5 * r * s) * np.exp(-s * d) * g, 0.0)
    c = t(0.006); place(out, np.random.default_rng(7).standard_normal(len(c)) * np.exp(-c * 900) * 0.25, 0.0)
    for k, f in enumerate([1318.5, 1975.5, 2637.0]):
        s = t(1.4); place(out, np.sin(2 * np.pi * f * s) * np.exp(-s * 3.2) * 0.35, 0.06 * k)
    return out

def sparkle():
    out = np.zeros(int(1.2 * SR))
    for k in range(14):
        f = 2400 + 3800 * rng.random(); s = t(0.25); at = 0.04 * k + 0.02 * rng.random()
        place(out, np.sin(2 * np.pi * f * s) * np.exp(-s * 26) * (0.5 + 0.5 * rng.random()), at)
    return out

def heart_pop():
    out = np.zeros(int(1.3 * SR)); place(out, pop(), 0, 1.0); place(out, sparkle(), 0.05, 0.6); return out

def glass_click():
    s = t(0.12); x = sum(np.sin(2 * np.pi * f * s) for f in (3520, 5280, 7040)) * np.exp(-s * 60)
    return x + rng.standard_normal(len(s)) * np.exp(-s * 400) * 0.3

for name, fn in [("bass_hit.wav", bass_hit), ("warning_alert.wav", warning_alert), ("knife_slice.wav", knife_slice),
                 ("tick.wav", tick), ("turbine_riser.wav", turbine_riser), ("suction.wav", suction),
                 ("sub_impact.wav", sub_impact), ("lock_click.wav", lock_click), ("soft_whoosh.wav", soft_whoosh),
                 ("pop.wav", pop), ("chime.wav", chime), ("sparkle.wav", sparkle), ("heart_pop.wav", heart_pop),
                 ("glass_click.wav", glass_click)]:
    save(name, fn())
save("whip.wav", rm("whip")); save("whoosh_short.wav", rm("whoosh"))

# ---- BGM stand-in: 120 BPM, A minor, sections follow the 4 acts (replace with a real track) ----
D = 35.0; N = int(D * SR); s = np.arange(N) / SR; beat = 0.5
bgm = np.zeros(N)
def pad(freqs, a, b, g):
    i, j = int(a * SR), int(b * SR); u = s[i:j] - a
    x = sum(np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 1.003 * u) for f in freqs)
    e = np.minimum(1, u / 0.6) * np.minimum(1, (b - a - u) / 0.4); bgm[i:j] += x * e * g
def kick(at, g):
    u = t(0.35); f = 45 + 90 * np.exp(-u * 30); place(bgm, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 9) * g, at)
def hat(at, g):
    u = t(0.05); place(bgm, rng.standard_normal(len(u)) * np.exp(-u * 120) * g, at)
chords = [(110, 164.8, 220, 261.6), (87.3, 130.8, 174.6, 220), (130.8, 196, 261.6, 329.6), (98, 146.8, 196, 246.9)]
for k in range(10):  # Act 01 tension drone (0-5.0 s, silence 5.0-5.4 is cut below)
    pad((55, 82.4), 0 + k * 0.5, min(5.0, 0.5 + k * 0.5), 0.05)
pad((55, 110, 164.8), 0, 5.0, 0.07)
for k in range(18):  # Act 02 (6-15 s) chord bed, half-time pulse
    pad(chords[(k // 4) % 4], 6 + k * 0.5, 6.5 + k * 0.5, 0.05)
    if k % 2 == 0: kick(6 + k * 0.5, 0.55)
for k in range(24):  # Act 03 (15-27 s) full beat
    pad(chords[(k // 2) % 4], 15 + k * 0.5, 15.5 + k * 0.5, 0.06); kick(15 + k * 0.5, 0.8)
    hat(15.25 + k * 0.5, 0.18)
for k in range(16):  # Act 04 (27.4-35 s) muffled
    pad(chords[(k // 4) % 4], 27.4 + k * 0.5, 27.9 + k * 0.5, 0.06); kick(27.4 + k * 0.5, 0.45)
bgm[int(5.0 * SR):int(5.4 * SR)] = 0           # strategic silence
bgm[int(27.0 * SR):int(27.4 * SR)] = 0           # 0.4 s silence before Act 04
i = int(27.4 * SR); bgm[i:] = onepole_lp(bgm[i:], 520)   # low-pass muffled finale
bgm = np.tanh(bgm * 1.4)
save("bgm_standin_120bpm.wav", bgm, -6.0, "audio/bgm")

# ---- voice: "Laptop ledu ... PC ledu" (TTS cut teaser_v218_s1.wav 0.00-2.20 s) ---------------
src = os.path.join(ROOT, "..", "assets", "channel-brand", "audio", "source", "teaser_v218_s1.wav")
v = load(src)[: int(2.2 * SR)]
save("laptop_pc_ledu.wav", v, -1.0, "audio/voice")

# ---- film grain tile ------------------------------------------------------------------------
from PIL import Image
g = (rng.standard_normal((512, 512)) * 38 + 128).clip(0, 255).astype(np.uint8)
Image.fromarray(g, "L").save(os.path.join(PUB, "fx", "grain.png"), optimize=True)
print("fx/grain.png")
