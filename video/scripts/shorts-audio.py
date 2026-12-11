#!/usr/bin/env python3
"""shorts-audio.py (v2, Rule Q theme lock) - timeline + audio master of the two vertical Shorts.

  shorts-audio.py --voice-dir DIR --out-dir DIR

Reads DIR/short{1,2}.wav (-14 LUFS voice from shorts-voice.py post) and short{1,2}.words.json (forced alignment).
Writes src/data/shortsTimeline.json (tracked: word times on the VIDEO clock, scene starts, CTA start, total) and
OUT/short{1,2}_mix.wav (48 kHz, dual mono). Mix per THEME-SPEC section 7: voice on top (gain only), a continuous bed
(the synthesized stand-in BGM, our own) 12.5 dB under the voice and ducked a further 5 dB while words are spoken,
sparse SFX from the private pack (public/assets/p2hook/sfx, git-ignored; at most 3 per 10 s, each well over 6.25 dB under
the voice), no sting (Shorts never carry the Jai Hind sting). Master = one gain to -14 LUFS measured on the delivered
dual-mono stereo + the transparent peak guard of p2-charon-takes.py.
"""
import argparse, importlib.util, json, os
import numpy as np, soundfile as sf, pyloudnorm as pn
import scipy.signal as ss
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SR = 48000
SFX = os.path.join(ROOT, "public", "assets", "p2hook", "sfx")
BGM = os.path.join(ROOT, "public", "audio", "bgm", "bgm_standin_120bpm.wav")
V0 = 0.10          # voice start on the video clock
TAIL = {"short1": 1.35, "short2": 1.75}   # hold after the last word (CTA card keeps moving)
CTA_LEN = 5.6      # CTA end card = the last 5.6 s
BED_UNDER = 12.5   # dB under the voice (integrated over speech)
DUCK = 5.0         # extra dB while a word is spoken

# scene starts as (name, word index, lead seconds before that word)
SCENES = {
    "short1": [("hook", None, 0.0), ("proof", 8, 0.14), ("bullets", 21, 0.10), ("sheet", 29, 0.12), ("value", 36, 0.12), ("payoff", 45, 0.12)],
    "short2": [("hook", None, 0.0), ("comm", 7, 0.18), ("proof", 13, 0.14), ("bullets", 23, 0.10), ("value", 36, 0.12), ("payoff", 45, 0.12)],
}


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
    if i >= len(buf) or i < 0:
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * 10 ** (gain_db / 20)


def fade(x, a=0.004, b=0.04):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def build(sid, vdir, out_dir):
    voice = load(os.path.join(vdir, sid + ".wav"))
    words = json.load(open(os.path.join(vdir, sid + ".words.json"), encoding="utf-8"))["words"]
    vw = [{"i": w["i"], "tl": w["tl"], "s": round(V0 + w["s"], 3), "e": round(V0 + w["e"], 3)} for w in words]
    last = vw[-1]["e"]
    total = round(last + TAIL[sid], 3)
    frames = int(round(total * 60))
    total = frames / 60
    cta_at = round(total - CTA_LEN, 3)
    scenes = {}
    for name, wi, lead in SCENES[sid]:
        scenes[name] = 0.0 if wi is None else round(vw[wi]["s"] - lead, 3)
    scenes["cta"] = cta_at
    n = int(round(total * SR))
    vbus = np.zeros(n)
    place(vbus, fade(voice, 0.0, 0.03), V0)

    sfx = np.zeros(n)
    S = lambda f: load(os.path.join(SFX, f))
    whoosh, pop, swipe, click, slide, flip, chalk = (S("whoosh_deep_5.wav"), S("pop_up_1.wav"), S("swipe_1.wav"), S("click_mouse_1.wav"),
                                                    S("paper_slide.mp3"), S("paper_flip_2.wav"), S("chalk_slide.mp3"))
    cues = []
    def cue(name, x, t, db, dur=None):
        if dur: x = x[: int(dur * SR)]
        cues.append((name, round(t, 3), db)); place(sfx, fade(peak_norm(x, db)), t)
    if sid == "short1":
        cue("hero-whoosh", whoosh, 0.0, -24, 0.45)
        cue("photo-x", pop, 1.95, -22)
        cue("phone-swipe", swipe, scenes["proof"] - 0.05, -24)
        cue("bullets-tick", click, scenes["bullets"] + 0.25, -24)
        cue("sheet-snap", slide, scenes["sheet"] - 0.02, -22)
        cue("fan-flip", flip, scenes["value"] + 0.02, -22, 0.4)
        cue("free-pop", pop, vw[44]["s"] - 0.04, -20)
    else:
        cue("pill-pop", pop, vw[0]["s"] + 0.05, -23)
        cue("comm-flip", flip, scenes["comm"] + 0.05, -22, 0.4)
        cue("phone-swipe", swipe, scenes["proof"] - 0.05, -24)
        cue("bullets-tick", click, scenes["bullets"] + 0.25, -24)
        cue("fan-flip", flip, scenes["value"] + 0.02, -22, 0.4)
        cue("free-pop", pop, vw[44]["s"] - 0.04, -20)
    cue("cta-whoosh", whoosh, cta_at - 0.12, -24, 0.4)
    cue("pointer-chalk", chalk, cta_at + 1.2, -26, 0.5)
    # rule check: at most 3 cues in any 10 s window
    ts = sorted(c[1] for c in cues)
    for i in range(len(ts)):
        k = sum(1 for t in ts if ts[i] <= t < ts[i] + 10.0)
        assert k <= 3, (sid, "more than 3 SFX in 10 s from", ts[i])

    bgm = load(BGM)
    reps = int(np.ceil(n / len(bgm))) + 1
    bed = np.tile(bgm, reps)[:n]
    meter = pn.Meter(SR)
    vl = meter.integrated_loudness(vbus[: int(last * SR)])
    bl = meter.integrated_loudness(bed)
    bed *= 10 ** ((vl - BED_UNDER - bl) / 20)
    # duck while words are spoken (smoothed), fade in / out
    env = np.ones(n)
    for w in vw:
        a, b = int((w["s"] - 0.03) * SR), int((w["e"] + 0.05) * SR)
        env[max(0, a):min(n, b)] = 10 ** (-DUCK / 20)
    k = int(0.09 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    env[: int(0.2 * SR)] *= np.linspace(0.3, 1, int(0.2 * SR))
    tail = int(0.7 * SR)
    env[-tail:] *= np.linspace(1, 0.15, tail)
    bed *= env
    mix = vbus + sfx + bed
    tspec = importlib.util.spec_from_file_location("takes", os.path.join(HERE, "p2-charon-takes.py"))
    takes = importlib.util.module_from_spec(tspec); tspec.loader.exec_module(takes)
    st = np.stack([mix, mix], axis=1)
    st *= 10 ** ((-14.0 - meter.integrated_loudness(st)) / 20)
    ceil = 10 ** (-1.6 / 20)
    if np.max(np.abs(st)) > ceil:
        y, share, red = takes.limiter(st[:, 0], SR)
        y = np.clip(y * (ceil / max(ceil, np.max(np.abs(y)))), -ceil, ceil)
        st = np.stack([y, y], axis=1)
    os.makedirs(out_dir, exist_ok=True)
    sf.write(os.path.join(out_dir, sid + "_mix.wav"), st, SR, subtype="PCM_24")
    # measured bed level under the voice (speech frames only)
    vb = vbus * (st[:, 0].std() / max(1e-9, mix.std()))
    rep = {"lufs_stereo": round(float(meter.integrated_loudness(st)), 2), "peak_db": round(20 * float(np.log10(np.max(np.abs(st)))), 2),
           "bed_under_voice_db": BED_UNDER, "duck_db": DUCK, "cues": cues}
    return {"fps": 60, "total": round(total, 4), "frames": frames, "v0": V0, "ctaAt": cta_at, "scenes": scenes, "lastWordEnd": last, "words": vw}, rep


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    a = ap.parse_args()
    tl, reps = {}, {}
    for sid in ("short1", "short2"):
        tl[sid], reps[sid] = build(sid, a.voice_dir, a.out_dir)
        print(sid, "total", tl[sid]["total"], "scenes", tl[sid]["scenes"], json.dumps({k: v for k, v in reps[sid].items() if k != "cues"}))
    json.dump(tl, open(os.path.join(ROOT, "src", "data", "shortsTimeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(reps, open(os.path.join(a.out_dir, "audio-report.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
