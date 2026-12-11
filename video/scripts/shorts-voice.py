#!/usr/bin/env python3
"""shorts-voice.py - voice of the two vertical Shorts (Part 1 / Part 2 festivals + PLP), [KEY: VOICE] v3.

  shorts-voice.py gen  --out DIR [--only short1|short2] [--force]   one Gemini request per Short (Charon, v3 style prompt), raw wav
  shorts-voice.py post --out DIR                                     -14 LUFS gain-only (+ transparent peak guard), mono, report.json
  shorts-voice.py align --out DIR                                    word times by CTC forced alignment (MMS_FA), words.json per Short

Text: props/shorts-part1-part2-script.json (te = TTS input, tl = Tanglish caption words, same index). Keys only from
~/.config/aitechapp/secrets.env through p2-charon-tts.py (never printed). No DSP beyond the gain and the peak guard.
"""
import argparse, importlib.util, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SPEC = os.path.join(ROOT, "props", "shorts-part1-part2-script.json")


def mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def spec():
    return json.load(open(SPEC, encoding="utf-8"))


def cmd_gen(a):
    tts = mod("p2tts", "p2-charon-tts.py")
    takes = mod("takes", "p2-charon-takes.py")
    os.makedirs(a.out, exist_ok=True)
    pool = tts.load_key()
    st = takes.style()
    for sid in ("short1", "short2"):
        if a.only and sid != a.only:
            continue
        path = os.path.join(a.out, sid + ".raw.wav")
        if os.path.exists(path) and not a.force:
            print("skip (exists)", path)
            continue
        text = spec()[sid]["te"]
        print("%s: %d words, one request ..." % (sid, len(text.split())), flush=True)
        pcm, rate = tts.synth(text, tts.DEFAULT_MODEL, tts.VOICE, st, pool)
        tts.write_wav(path, pcm, rate)
        print("%s: %.2f s at %d Hz" % (sid, len(pcm) / 2 / rate, rate), flush=True)


def cmd_post(a):
    takes = mod("takes", "p2-charon-takes.py")
    import numpy as np, soundfile as sf, pyloudnorm as pn
    rep = {}
    for sid in ("short1", "short2"):
        raw = os.path.join(a.out, sid + ".raw.wav")
        if not os.path.exists(raw):
            continue
        x, rate = sf.read(raw, dtype="float64")
        x = x if x.ndim == 1 else x.mean(axis=1)
        y, g, before, info = takes.level(x, rate)
        sf.write(os.path.join(a.out, sid + ".wav"), y, rate, subtype="PCM_16")
        n = len(spec()[sid]["te"].split())
        rep[sid] = {"seconds": round(len(x) / rate, 2), "words": n, "wpm": round(n / (len(x) / rate) * 60, 1), "lufs_before": round(before, 2),
                    "gain_db": round(float(g), 2), "lufs_after": round(float(pn.Meter(rate).integrated_loudness(y)), 2), "limiter": info,
                    "peak_db": round(20 * float(np.log10(np.max(np.abs(y)) + 1e-9)), 2), "f0_median_hz": takes.pitch_median(y, rate)}
        print(sid, rep[sid])
    json.dump(rep, open(os.path.join(a.out, "report.json"), "w"), indent=1)


def cmd_align(a):
    fa = mod("fa", "p2-forced-align.py")
    for sid in ("short1", "short2"):
        wav = os.path.join(a.out, sid + ".wav")
        if not os.path.exists(wav):
            continue
        md = os.path.join(a.out, sid + ".md")
        open(md, "w", encoding="utf-8").write("### take-a\n```text\n%s\n```\n### take-b\n```text\n\n```\n" % spec()[sid]["te"])
        out = os.path.join(a.out, sid + ".align.json")
        sys.argv = ["fa", "--wav", wav, "--md", md, "--out", out]
        fa.main()
        w = json.load(open(out, encoding="utf-8"))["words"]
        tl = spec()[sid]["tl"].split()
        te = spec()[sid]["te"].split()
        assert len(w) == len(te) == len(tl), (sid, len(w), len(te), len(tl))
        words = [{"i": i, "te": te[i], "tl": tl[i], "s": w[i]["s"], "e": w[i]["e"], "score": w[i]["score"]} for i in range(len(tl))]
        json.dump({"audio": sid + ".wav", "words": words}, open(os.path.join(a.out, sid + ".words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(sid, "words", len(words), "low", sum(1 for x in words if x["score"] < 0.5))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    g = sp.add_parser("gen"); g.add_argument("--out", required=True); g.add_argument("--only", default=""); g.add_argument("--force", action="store_true")
    p = sp.add_parser("post"); p.add_argument("--out", required=True)
    l = sp.add_parser("align"); l.add_argument("--out", required=True)
    a = ap.parse_args()
    {"gen": cmd_gen, "post": cmd_post, "align": cmd_align}[a.cmd](a)


if __name__ == "__main__":
    main()
