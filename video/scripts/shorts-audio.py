#!/usr/bin/env python3
"""shorts-audio.py - timeline + audio master of the two vertical Shorts.

  shorts-audio.py --voice-dir DIR --out-dir DIR

Reads DIR/short{1,2}.wav (-14 LUFS voice from shorts-voice.py post) and short{1,2}.words.json (forced alignment).
Writes src/data/shortsTimeline.json (tracked: word times on the VIDEO clock, gap, sting, total) and OUT/short{1,2}_mix.wav
(48 kHz, dual mono): voice (gain only) + one 1.0 s screenshot hold after the "list ikkade undi" sentence + private-pack SFX
(public/assets/p2hook/sfx, git-ignored) + the synthesized stand-in BGM about 24 dB under the voice + the owner's
jaihind_sting.wav; master = one gain to -14 LUFS (+ the transparent peak guard of p2-charon-takes.py), measured on the delivered dual-mono stereo.
"""
import argparse, importlib.util, json, os
import numpy as np, soundfile as sf, pyloudnorm as pn
import scipy.signal as ss
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REPO = os.path.dirname(ROOT)
SR = 48000
SFX = os.path.join(ROOT, "public", "assets", "p2hook", "sfx")
BGM = os.path.join(ROOT, "public", "audio", "bgm", "bgm_standin_120bpm.wav")
STING = os.path.join(REPO, "assets", "channel-brand", "audio", "cuts", "jaihind_sting.wav")
V0 = 0.12          # voice start on the video clock
GAP = 1.0          # screenshot hold inserted after the month-list sentence
HOLD = 2.0         # CTA hold after the last word, before the sting
STING_CUT = 1.55   # hard cut inside the sting (Sting.tsx timing)
GAP_AFTER = {"short1": 22, "short2": 21}   # word index of "undi." ending the list sentence


def load(path):
    x, r = sf.read(path, dtype="float64", always_2d=True)
    x = x.mean(axis=1)
    if r != SR:
        g = gcd(r, SR)
        x = ss.resample_poly(x, SR // g, r // g)
    return x


def peak_norm(x, db):
    return x * (10 ** (db / 20) / max(1e-9, np.max(np.abs(x))))


def place(buf, x, t, gain_db=0.0):
    i = int(round(t * SR))
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * 10 ** (gain_db / 20)


def fade(x, a=0.006, b=0.03):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def build(sid, vdir, out_dir):
    voice = load(os.path.join(vdir, sid + ".wav"))
    words = json.load(open(os.path.join(vdir, sid + ".words.json"), encoding="utf-8"))["words"]
    gi = GAP_AFTER[sid]
    cut = (words[gi]["e"] + words[gi + 1]["s"]) / 2
    ci = int(round(cut * SR))
    v_a, v_b = fade(voice[:ci], 0.0, 0.012), fade(voice[ci:], 0.012, 0.03)
    def vt(t):  # voice-file time -> video time
        return V0 + t + (GAP if t >= cut else 0.0)
    vw = [{"i": w["i"], "tl": w["tl"], "s": round(vt(w["s"]), 3), "e": round(vt(w["e"]), 3)} for w in words]
    last = vw[-1]["e"]
    sting_at = round(last + HOLD, 3)
    total = round(sting_at + 1.80, 3)
    n = int(round(total * SR))
    vbus = np.zeros(n); place(vbus, v_a, V0); place(vbus, v_b, V0 + cut + GAP)

    sfx = np.zeros(n)
    S = lambda f: load(os.path.join(SFX, f))
    flip = [S("paper_flip_2.wav"), S("flip.wav"), S("spin_flip_2.wav")]
    pop, click, slide, whoosh, swipe, typing, chalk = S("pop_up_1.wav"), S("click_mouse_1.wav"), S("paper_slide.mp3"), S("whoosh_deep_5.wav"), S("swipe_1.wav"), S("typing.wav"), S("chalk_slide.mp3")
    cues = []
    def cue(name, x, t, db): cues.append((name, round(t, 3), db)); place(sfx, fade(peak_norm(x, db)), t)
    for k in range(6):                                    # riffle of the six sheets in the hook (tak-tak-tak)
        cue("riffle%d" % k, flip[k % 3][: int(0.35 * SR)], 0.05 + 0.16 * k, -24)
    fest = {"short1": [12, 13, 15, 16], "short2": [12, 14, 15, 16]}[sid]
    for k, i in enumerate(fest):                          # festival row highlight
        cue("fest%d" % k, click, vw[i]["s"] - 0.03, -22)
    cue("grid", slide, vt(cut) - 0.02, -18)               # six-panel grid lands in the screenshot hold
    pix = 27 if sid == "short1" else 26                   # "PixelLab": phone enters
    cue("phone", swipe, vw[pix]["s"] - 0.25, -24)
    if sid == "short1":
        for k in range(10):                               # shop name typed on the strip
            cue("type%d" % k, typing, vw[31]["s"] + 0.11 * k, -26)
    else:
        for k, i in enumerate([30, 32, 34, 36]):          # shop / temple / church / masjid sheets
            cue("comm%d" % k, flip[k % 2][: int(0.4 * SR)], vw[i]["s"] - 0.06, -22)
    free = 43 if sid == "short1" else 41
    cue("stamp", pop, vw[free]["s"] - 0.04, -20)
    cue("cta", chalk, vw[-7]["s"] - 0.05, -22)            # "Full video" arrow
    cue("pre-sting", whoosh[: int(0.5 * SR)], sting_at - 0.25, -16)

    sting = load(STING)
    place(vbus, sting * 10 ** (1.5 / 20), sting_at)       # owner's own sting take, +1.5 dB for impact (design-skill jai-hind 5.6)

    bgm = load(BGM)
    reps = int(np.ceil(n / len(bgm))) + 1
    bed = np.tile(bgm, reps)[:n]
    meter = pn.Meter(SR)
    vl = meter.integrated_loudness(vbus[: int(last * SR)])
    bl = meter.integrated_loudness(bed)
    bed *= 10 ** ((vl - 24.0 - bl) / 20)                  # ~24 dB under the voice (about 6 % amplitude)
    env = np.ones(n)
    a = int((sting_at - 0.2) * SR); b = int((sting_at + STING_CUT) * SR)
    env[a:] = np.linspace(1, 0.4, len(env[a:]))           # duck 8 dB into the sting
    env[b:] = 0.0                                         # hard stop on the cut
    env[: int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))
    bed *= env
    sfx[b + int(0.02 * SR):] = 0.0
    mix = vbus + sfx + bed
    takes_spec = importlib.util.spec_from_file_location("takes", os.path.join(HERE, "p2-charon-takes.py"))
    takes = importlib.util.module_from_spec(takes_spec); takes_spec.loader.exec_module(takes)
    y, g, before, info = takes.level(mix, SR)
    st = np.stack([y, y], axis=1)                         # dual mono: the meter sums both channels (+3 dB), so trim to -14 LUFS as delivered
    st *= 10 ** ((-14.0 - meter.integrated_loudness(st)) / 20)
    os.makedirs(out_dir, exist_ok=True)
    sf.write(os.path.join(out_dir, sid + "_mix.wav"), st, SR, subtype="PCM_24")
    rep = {"lufs_stereo": round(float(meter.integrated_loudness(st)), 2), "lufs_mono_before_trim": round(float(meter.integrated_loudness(y)), 2), "peak_db": round(20 * float(np.log10(np.max(np.abs(st)))), 2), "gain_db": round(float(g), 2), "limiter": info,
           "bgm_under_voice_db": 24.0, "cues": cues}
    return {"fps": 60, "total": total, "frames": int(round(total * 60)), "v0": V0, "gapAt": round(vt(cut) - GAP, 3), "gap": GAP,
            "stingAt": sting_at, "stingCut": STING_CUT, "lastWordEnd": last, "words": vw}, rep


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    a = ap.parse_args()
    tl, reps = {}, {}
    for sid in ("short1", "short2"):
        tl[sid], reps[sid] = build(sid, a.voice_dir, a.out_dir)
        print(sid, "total", tl[sid]["total"], "sting", tl[sid]["stingAt"], json.dumps({k: v for k, v in reps[sid].items() if k != "cues"}))
    json.dump(tl, open(os.path.join(ROOT, "src", "data", "shortsTimeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(reps, open(os.path.join(a.out_dir, "audio-report.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
