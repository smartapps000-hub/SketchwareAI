#!/usr/bin/env python3
"""shorts-audio.py (v3, Rule Q theme lock + 12 Dec 2026 forensics) - timeline + audio master of the two vertical Shorts.

  shorts-audio.py --voice-dir DIR --out-dir DIR [--sfx-dir public/assets/shorts-sfx] [--csv FILE]

Reads DIR/short{1,2}.wav (voice, 48 kHz, -14 LUFS), DIR/short{1,2}.words.json (word times) and DIR/align_short{1,2}.json
(caption phrases with start_ms / end_ms, same voice-file clock). Everything is moved to the VIDEO clock by V0 (the voice file
starts V0 s into the video).

Writes src/data/shortsTimeline.json (tracked: words, caption phrases, scene starts, SFX cue times for the picture's glints, CTA,
total) and OUT/short{1,2}_mix.wav (48 kHz, 24 bit, dual mono) + OUT/audio-report.json (+ a CSV of every cue with --csv).

Mix: voice on top (gain only); the own synthesized bed (bed_synth_106bpm_36s_loop) ducked while words are spoken, levelled so the
bed stem alone measures BED_LUFS in the delivered master, faded out over the last 0.6 s; the licence-verified SFX pack
(SFX-LICENCE-MANIFEST: Pixabay Content License / CC0 / own synthesis; the raw files are git-ignored under public/assets/shorts-sfx).
Cue timing follows the measured reference template (forensics 13h): whoosh ~+150 ms after the cut, card whoosh at motion start
(+55 ms), word pop on the word frame (-13 ms), CTA drop ~140 ms before the card lands. Levels are dB of the cue's peak under the
voice's peak. At most 3 counted cues in any 10 s; glint pings (<= -30 dB) are logged but not counted. No sting in Shorts.
Master: one gain to -14 LUFS on the dual-mono stereo, then the transparent look-ahead limiter to a -1.6 dBFS sample ceiling.
"""
import argparse, csv, importlib.util, json, os
import numpy as np, soundfile as sf, pyloudnorm as pn
import scipy.signal as ss
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SR = 48000
V0 = 0.10          # voice start on the video clock (the voice file itself has ~0.095 s lead-in: first word at ~0.195 s)
TAIL = {"short1": 1.35, "short2": 1.75}   # hold after the last word (CTA card keeps moving)
CTA_LEN = 5.6      # CTA end card = the last 5.6 s
PART_CARD = 3.0    # the static PART 1 / PART 2 card: exactly 3.0 s (owner, 12 Dec 2026)
BED_LUFS = -26.0   # bed stem alone in the delivered master
DUCK = 4.0         # extra dB under the voice while a word is spoken
BED = "bed_synth_106bpm_36s_loop.wav"

# scene starts: (name, word index, lead s) ; "payoff+" scenes are fixed offsets
SCENES = {
    "short1": [("hook", None, 0.0), ("photo", 11, 0.15), ("proof", 19, 0.14), ("bullets", 32, 0.10), ("value", 40, 0.12), ("payoff", 49, 0.12)],
    "short2": [("hook", None, 0.0), ("one", 11, 0.15), ("comm", 18, 0.30), ("proof", 24, 0.14), ("bullets", 34, 0.10), ("value", 47, 0.12),
               ("payoff", 56, 0.12)],
}
# caption pills: ONE word range per scene at most (theme: one #111114 pill per scene); none where the scene body has its own dark pill
PILLS = {
    "short1": [[6, 6], [15, 16], [23, 24], [38, 39], [47, 48], [57, 57]],
    "short2": [[6, 6], [31, 32], [44, 44], [54, 55], [65, 65]],
}
FLIP1, FLIP2_END, SETTLE = 0.22, 1.25, 1.30   # hook flip choreography (Shorts.tsx WallCalendar uses the same numbers)
THUD_IN_FILE = 0.74   # calendar_flip_thud.wav: flip peak at 0.20 s, thud peak at 0.74 s (measured)
CTA_DROP_PEAK = 0.03  # cta_drop_thud_bright.wav: hit at 0.03 s


def load(path):
    x, r = sf.read(path, dtype="float64", always_2d=True)
    x = x.mean(axis=1)
    if r != SR:
        g = gcd(r, SR)
        x = ss.resample_poly(x, SR // g, r // g)
    return x


def place(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        x, i = x[-i:], 0
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


def fade(x, a=0.003, b=0.03):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def wrap(words, pills, maxc=22):
    """greedy line wrap at <= maxc characters; a caption pill (word range) is never split across lines"""
    units, k = [], 0
    while k < len(words):
        w = words[k]
        pr = next((p for p in pills if p[0] <= w["i"] <= p[1]), None)
        if pr:
            u = [x for x in words if pr[0] <= x["i"] <= pr[1]]
            units.append(u); k += len(u)
        else:
            units.append([w]); k += 1
    lines, cur = [], []
    for u in units:
        trial = " ".join([x["tl"] for x in cur + u])
        if cur and len(trial) > maxc:
            lines.append(cur); cur = list(u)
        else:
            cur += u
    if cur: lines.append(cur)
    return [[w["i"] for w in ln] for ln in lines]


def timeline(sid, vdir):
    words = json.load(open(os.path.join(vdir, sid + ".words.json"), encoding="utf-8"))["words"]
    al = json.load(open(os.path.join(vdir, "align_" + sid + ".json"), encoding="utf-8"))
    vw = [{"i": w["i"], "tl": w["tl"], "s": round(V0 + w["s"], 3), "e": round(V0 + w["e"], 3)} for w in words]
    last = vw[-1]["e"]
    frames = int(round((last + TAIL[sid]) * 60))
    total = frames / 60
    cta_at = round(total - CTA_LEN, 3)
    scenes = {}
    for name, wi, lead in SCENES[sid]:
        scenes[name] = 0.0 if wi is None else round(vw[wi]["s"] - lead, 3)
    scenes["howto"] = round(scenes["payoff"] + PART_CARD, 3)
    scenes["cta"] = cta_at
    assert scenes["howto"] < cta_at - 2.0, (sid, "no room for the how-to scene")
    phrases = []
    for p in al["phrases"]:
        a, b = p["word_range"]
        pw = vw[a:b + 1]
        assert abs(pw[0]["s"] - (V0 + p["start_ms"] / 1000)) < 0.002, (sid, p["id"], "phrase / word clock mismatch")
        phrases.append({"id": p["id"], "a": a, "b": b, "s": round(V0 + p["start_ms"] / 1000, 3), "e": round(V0 + p["end_ms"] / 1000, 3),
                        "lines": wrap(pw, PILLS[sid])})
    return {"fps": 60, "total": round(total, 4), "frames": frames, "v0": V0, "ctaAt": cta_at, "scenes": scenes, "lastWordEnd": last,
            "pills": PILLS[sid], "words": vw, "phrases": phrases}


def cue_plan(sid, tl):
    """(priority, name, file, t, rel_db, counted). Lower priority number = kept first."""
    sc, w = tl["scenes"], tl["words"]
    ws = lambda i: w[i]["s"]
    c = []
    add = lambda p, n, f, t, db, counted=True: c.append((p, n, f, round(t, 3), db, counted))
    # hook: two page flips, the thud lands on the settle frame
    add(0, "hook flip 1", "calendar_flip_only.wav", FLIP1 - 0.20 + 0.10, -22)
    add(0, "hook flip 2 + thud on settle", "calendar_flip_thud.wav", SETTLE - THUD_IN_FILE, -20)
    # CTA: drop sound ~140 ms before the FULL VIDEO pill lands (lands at cta + 0.35 + 0.30)
    land = sc["cta"] + 0.65
    add(0, "CTA drop (FULL VIDEO pill lands)", "cta_drop_thud_bright.wav", land - 0.139 - CTA_DROP_PEAK, -20)
    # scene transitions: long whoosh ~150 ms after the cut (motion-carried push / zoom)
    for n in sc:
        if n in ("hook", "cta", "howto"):
            continue
        add(2 if n in ("value", "payoff") else 4, "transition -> " + n, "whoosh_long_050.wav", sc[n] + 0.154 - 0.20, -24)
    add(3, "transition -> howto (short push)", "whoosh_short_025.wav", sc["howto"] + 0.160 - 0.07, -24)
    add(3, "transition -> cta (short push)", "whoosh_short_025.wav", sc["cta"] + 0.160 - 0.07, -24)
    # phone card entrance: paper slide at motion start (+55 ms)
    add(1 if sid == "short2" else 4, "phone card entrance", "card_entrance_paper_slide.wav", sc["proof"] + 0.055, -24)
    if sid == "short1":
        add(1, "photo X (word 'apandi')", "word_pop_tick.wav", ws(18) - 0.05 - 0.013, -24)
        for i in (32, 35, 39):
            add({32: 1, 35: 2, 39: 3}[i], "sparkle bullet (word %d)" % i, "sparkle_bullet_ting.wav", ws(i) - 0.05 - 0.16, -27)
        add(4, "free pop (word 48)", "word_pop_tick.wav", ws(48) - 0.013, -24)
        glints = [("glint FREE PLP badge", ws(41) + 0.35), ("glint 4K PRINT READY badge", ws(44) + 0.35)]
    else:
        for i in (18, 19, 20, 21):
            add(1 if i == 18 else 5, "card entrance grid (word %d)" % i, "card_entrance_glass_slide_alt.wav", ws(i) - 0.12 + 0.055, -27)
        for i in (36, 39, 44):
            add({36: 1, 39: 3, 44: 2}[i], "sparkle bullet (word %d)" % i, "sparkle_bullet_ting.wav", ws(i) - 0.05 - 0.16, -27)
        add(4, "free pop (word 55)", "word_pop_tick.wav", ws(55) - 0.013, -24)
        glints = [("glint 4K Print-Ready badge", ws(51) + 0.35), ("glint Free Download badge", ws(55) + 0.35)]
    glints.append(("glint FULL VIDEO pill", land + 0.45))
    for n, t in glints:
        add(9, n, "glint_sine_ping_synth.wav", t, -32, False)
    return c, glints


def schedule(cands, cap=3, win=10.0):
    kept, dropped = [], []
    for cue in sorted(cands, key=lambda x: (x[0], x[3])):
        if cue[5]:
            ts = [k[3] for k in kept if k[5]] + [cue[3]]
            if any(sum(1 for u in ts if a <= u < a + win) > cap for a in ts):
                dropped.append(cue); continue
        kept.append(cue)
    return sorted(kept, key=lambda x: x[3]), dropped


def build(sid, vdir, sfx_dir, out_dir):
    tl = timeline(sid, vdir)
    total = tl["total"]
    n = int(round(total * SR))
    voice = load(os.path.join(vdir, sid + ".wav"))
    vbus = np.zeros(n)
    place(vbus, fade(voice, 0.0, 0.03), V0)
    vpk = float(np.max(np.abs(vbus)))

    cands, glints = cue_plan(sid, tl)
    kept, dropped = schedule(cands)
    sfx = np.zeros(n)
    cache = {}
    rows = []
    for p, name, f, t, db, counted in kept:
        if f not in cache:
            cache[f] = load(os.path.join(sfx_dir, f))
        x = fade(cache[f])
        g = vpk * 10 ** (db / 20) / max(1e-9, float(np.max(np.abs(x))))
        place(sfx, x, t, g)
        rows.append({"time_s": t, "trigger": name, "file": f, "gain_db_under_voice_peak": db, "counted": counted})
    tl["sfx"] = [{"t": r["time_s"], "trigger": r["trigger"]} for r in rows]
    tl["glints"] = [round(t, 3) for _, t in glints]

    # bed: own synthesis, looped, ducked under words, fade in 0.25 s, fade OUT over the last 0.6 s to silence
    bgm = load(os.path.join(sfx_dir, BED))
    bed = np.tile(bgm, int(np.ceil(n / len(bgm))) + 1)[:n]
    env = np.ones(n)
    for w in tl["words"]:
        a, b = int((w["s"] - 0.03) * SR), int((w["e"] + 0.05) * SR)
        env[max(0, a):min(n, b)] = 10 ** (-DUCK / 20)
    k = int(0.09 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    env[: int(0.25 * SR)] *= np.linspace(0.2, 1, int(0.25 * SR))
    tail = int(0.6 * SR)
    env[-tail:] *= np.linspace(1, 0, tail) ** 1.5
    bed *= env

    meter = pn.Meter(SR)
    tspec = importlib.util.spec_from_file_location("takes", os.path.join(HERE, "p2-charon-takes.py"))
    takes = importlib.util.module_from_spec(tspec); tspec.loader.exec_module(takes)
    # master gain from voice + sfx + bed; bed level chosen so the bed stem alone lands at BED_LUFS after that gain (2 passes)
    bed_g = 1.0
    for _ in range(3):
        mix = vbus + sfx + bed * bed_g
        st = np.stack([mix, mix], axis=1)
        G = 10 ** ((-14.0 - meter.integrated_loudness(st)) / 20)
        bl = meter.integrated_loudness(np.stack([bed * bed_g * G] * 2, axis=1))
        bed_g *= 10 ** ((BED_LUFS - bl) / 20)
    mix = vbus + sfx + bed * bed_g
    st = np.stack([mix, mix], axis=1)
    G = 10 ** ((-14.0 - meter.integrated_loudness(st)) / 20)
    y = mix * G
    ceil = 10 ** (-1.6 / 20)
    lim = {"limited_share": 0.0, "max_reduction_db": 0.0}
    if np.max(np.abs(y)) > ceil:
        y, share, red = takes.limiter(y, SR, ceil_db=-1.6)
        y = np.clip(y, -ceil, ceil)
        lim = {"limited_share": round(share, 5), "max_reduction_db": round(red, 2)}
    st = np.stack([y, y], axis=1)
    os.makedirs(out_dir, exist_ok=True)
    sf.write(os.path.join(out_dir, sid + "_mix.wav"), st, SR, subtype="PCM_24")
    bed_stem = bed * bed_g * G
    rep = {"lufs_stereo": round(float(meter.integrated_loudness(st)), 2), "peak_db": round(20 * float(np.log10(np.max(np.abs(st)))), 2),
           "bed_stem_lufs": round(float(meter.integrated_loudness(np.stack([bed_stem] * 2, axis=1))), 2),
           "bed_last_0.6s_peak_db": round(20 * float(np.log10(max(1e-9, np.max(np.abs(bed_stem[-int(0.05 * SR):]))))), 1),
           "limiter": lim, "cues": rows, "dropped_by_density_cap": [{"t": d[3], "trigger": d[1]} for d in dropped]}
    return tl, rep


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--sfx-dir", default=os.path.join(ROOT, "public", "assets", "shorts-sfx"))
    ap.add_argument("--csv")
    a = ap.parse_args()
    tl, reps = {}, {}
    for sid in ("short1", "short2"):
        tl[sid], reps[sid] = build(sid, a.voice_dir, a.sfx_dir, a.out_dir)
        r = reps[sid]
        print(sid, "total", tl[sid]["total"], "scenes", tl[sid]["scenes"])
        print("  ", {k: v for k, v in r.items() if k not in ("cues",)})
    json.dump(tl, open(os.path.join(ROOT, "src", "data", "shortsTimeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(reps, open(os.path.join(a.out_dir, "audio-report.json"), "w"), indent=1)
    if a.csv:
        with open(a.csv, "w", newline="") as fh:
            wr = csv.writer(fh)
            wr.writerow(["short", "time_s", "trigger", "file", "gain_db_under_voice_peak", "counted_in_3_per_10s"])
            for sid in ("short1", "short2"):
                for r in reps[sid]["cues"]:
                    wr.writerow([sid, r["time_s"], r["trigger"], r["file"], r["gain_db_under_voice_peak"], r["counted"]])


if __name__ == "__main__":
    main()
