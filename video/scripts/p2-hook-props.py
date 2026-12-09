#!/usr/bin/env python3
"""p2-hook-props.py - word times for the Part 2 hook captions, written in the OWNER's exact Telugu Phonetic (Tanglish) line (9 Dec 2026).

  p2-hook-props.py --wav out/p2-hook_dry.wav --free 9.01,9.35 --free 9.70,10.20 --out props/p2-hook-preview.json

The caption words are the owner's Beat 1 line, verbatim, never a translation and never my own transliteration:
  Designerla chuttu tirige pani lekunda, mee peru, mee branding logo tho 2027 Premium Universal Calendar ni mee mobile lone 100% free files tho freega ela create chesukovalo ee simple shortcut steps lo chuddam.
The spoken Telugu has 33 words (docs/part2-tts-charon.md, p2-hook); a caption word can cover one spoken word, share one with a neighbour
("pani lekunda", "logo tho", "Calendar ni", "mobile lone" are one spoken word each) or span several ("2027" = 4 spoken words, "100%" = 2).
Times come from the audio's syllable nuclei (about +-0.2 s per word, NOT forced alignment); a spoken word's interval is split evenly between its caption words.
Requires numpy scipy soundfile praat-parselmouth.
"""
import argparse, importlib.util, json, os
import numpy as np
import scipy.signal as ss
import soundfile as sf
import parselmouth

HERE = os.path.dirname(os.path.abspath(__file__))

# (caption words, number of spoken words they cover, share-with-neighbour split count)
# groups: each entry = (list of caption words, spoken words consumed). When several caption words sit on ONE spoken word they split its interval.
GROUPS = [
    (["Designerla"], 1), (["chuttu"], 1), (["tirige"], 1), (["pani", "lekunda,"], 1),
    (["mee"], 1), (["peru,"], 1), (["mee"], 1), (["branding"], 1), (["logo", "tho"], 1),
    (["2027"], 4), (["Premium"], 1), (["Universal"], 1), (["Calendar", "ni"], 1), (["mee"], 1), (["mobile", "lone"], 1),
    (["100%"], 2), (["free"], 1), (["files"], 1), (["tho"], 1), (["freega"], 1), (["ela"], 1), (["create"], 1), (["chesukovalo"], 1),
    (["ee"], 1), (["simple"], 1), (["shortcut"], 1), (["steps"], 1), (["lo"], 1), (["chuddam."], 1),
]
OWNER_LINE = ("Designerla chuttu tirige pani lekunda, mee peru, mee branding logo tho 2027 Premium Universal Calendar ni mee mobile lone "
              "100% free files tho freega ela create chesukovalo ee simple shortcut steps lo chuddam.")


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
    return max(n, 1)


def spoken_words(md, beat):
    spec = importlib.util.spec_from_file_location("tts", os.path.join(HERE, "p2-charon-tts.py"))
    tts = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tts)
    return tts.beat_blocks(md)[beat].split()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wav", required=True)
    ap.add_argument("--md", default=os.path.join(HERE, "..", "docs", "part2-tts-charon.md"))
    ap.add_argument("--beat", default="p2-hook")
    ap.add_argument("--free", action="append", default=[], help="a start,end window (s) of the spoken 'free' words, from the mix report")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    spoken = spoken_words(a.md, a.beat)
    assert " ".join(w for g, _ in GROUPS for w in g) == OWNER_LINE, "caption words differ from the owner's line"
    assert sum(n for _, n in GROUPS) == len(spoken), (sum(n for _, n in GROUPS), len(spoken))
    x, sr = sf.read(a.wav, dtype="float64")
    x = x if x.ndim == 1 else x.mean(axis=1)
    iv = parselmouth.Sound(x, sampling_frequency=sr).to_intensity(minimum_pitch=70, time_step=0.01)
    v, t = iv.values[0], iv.xs()
    pk, _ = ss.find_peaks(v, height=np.percentile(v, 99) - 25, prominence=2.0)
    tt = t[pk]
    K = len(tt)
    total = sum(aksharas(w) for w in spoken)
    times, acc = [], 0
    for w in spoken:
        s = aksharas(w)
        k0 = min(int(round(acc / total * K)), K - 1)
        k1 = min(max(k0, int(round((acc + s) / total * K)) - 1), K - 1)
        times.append((float(tt[k0] - 0.08), float(tt[k1] + 0.15)))
        acc += s
    words, j = [], 0
    for caption, n in GROUPS:
        s0, e0 = times[j][0], times[j + n - 1][1]
        m = len(caption)
        for i, cw in enumerate(caption):
            cs = s0 + (e0 - s0) * i / m
            ce = s0 + (e0 - s0) * (i + 1) / m
            words.append({"w": cw, "phon": cw, "s": round(max(0.0, cs), 3), "e": round(ce, 3)})
        j += n
    free = [[float(p.split(",")[0]), float(p.split(",")[1])] for p in a.free]
    json.dump({"words": words, "free": free, "nuclei": K, "written_syllables": total, "audio_s": round(len(x) / sr, 2),
               "caption_text": OWNER_LINE,
               "method": "syllable-nucleus mapping, about +-0.2 s per word, not forced alignment; caption words are the owner's Tanglish line verbatim"},
              open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("caption words:", len(words), "spoken words:", len(spoken), "nuclei", K, "->", a.out)


if __name__ == "__main__":
    main()
