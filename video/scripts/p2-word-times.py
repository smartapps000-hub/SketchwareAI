#!/usr/bin/env python3
"""p2-word-times.py - approximate word times of a Charon beat from its audio (syllable-nucleus mapping), for kinetic subtitles and word-synced B-rolls.

  p2-word-times.py --wav out/p2-hook_dry.wav --md video/docs/part2-tts-charon.md --beat p2-hook --display "<written Telugu text>" --out props.json

The spoken text (from part2-tts-charon.md, numbers spelled out) is cut into written syllables (aksharas); the detected intensity peaks of the audio are spread over them in proportion.
Accuracy is about +-0.2 s per word, NOT forced alignment; the output says so. The display text (with digits) is merged onto the spoken words ("2027" = four spoken words).
"""
import argparse, importlib.util, json, os, re, sys
import numpy as np
import scipy.signal as ss
import soundfile as sf
import parselmouth

HERE = os.path.dirname(os.path.abspath(__file__))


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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wav", required=True)
    ap.add_argument("--md", required=True)
    ap.add_argument("--beat", required=True)
    ap.add_argument("--display", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    spec = importlib.util.spec_from_file_location("tts", os.path.join(HERE, "p2-charon-tts.py"))
    tts = importlib.util.module_from_spec(spec); spec.loader.exec_module(tts)
    spec = importlib.util.spec_from_file_location("tr", os.path.join(HERE, "te_translit.py"))
    tr = importlib.util.module_from_spec(spec); spec.loader.exec_module(tr)
    spoken = tts.beat_blocks(a.md)[a.beat].split()
    x, sr = sf.read(a.wav, dtype="float64")
    x = x if x.ndim == 1 else x.mean(axis=1)
    snd = parselmouth.Sound(x, sampling_frequency=sr)
    iv = snd.to_intensity(minimum_pitch=70, time_step=0.01)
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
    disp = a.display.replace("‌", "").split()
    words, j = [], 0
    for d in disp:
        n = 4 if d == "2027" else 1
        s0, e0 = times[j][0], times[j + n - 1][1]
        words.append({"w": d, "phon": tr.phon(d).lower(), "s": round(max(0.0, s0), 3), "e": round(e0, 3)})
        j += n
    assert j == len(spoken), (j, len(spoken))
    json.dump({"words": words, "nuclei": K, "written_syllables": total, "audio_s": round(len(x) / sr, 2),
               "method": "syllable-nucleus mapping, about +-0.2 s per word, not forced alignment"},
              open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("words:", len(words), "nuclei", K, "syllables", total, "->", a.out)


if __name__ == "__main__":
    main()
