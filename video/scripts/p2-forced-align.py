#!/usr/bin/env python3
"""p2-forced-align.py - word times of the owner's approved Part 2 voice track by CTC forced alignment (torchaudio MMS_FA, romanised text).

  p2-forced-align.py --wav approved.wav --md docs/part2-tts-native.md --out spoken_words.json

The spoken text is the owner's native-Telugu script (`part2-tts-native.md`, take-a then take-b, beats split at "...").  Each Telugu word is
romanised (te_translit.phon), English words stay as written, numerals are spelled the way Charon says them (NUMERALS below).  The MMS_FA model
(wav2vec2, 1100+ languages, romanised input) is run over the whole track in overlapping windows, the emissions are stitched, and ONE CTC Viterbi
alignment gives every word its start / end and a confidence score.  Words with a low score are listed: check them by eye in the caption sync.

Honest limits: this is alignment of the text to the sound, not a transcript; a word the speaker skipped or said differently gets a low score; the
hook / numeral spellings are my guesses of how the numbers are said (check `numerals_used`).  Accuracy is about +-0.05-0.1 s per word on clear speech.
"""
import argparse, importlib.util, json, os, re, sys
import numpy as np
import torch, torchaudio

HERE = os.path.dirname(os.path.abspath(__file__))

# how a numeral token is spoken in the approved track, in order of appearance (None = take the last entry for every further use)
NUMERALS = {
    "2027": ["two thousand twenty seven"],
    "100%": ["hundred percent"],
    "100": ["hundred"],
    "25": ["twenty five"],
    "40": ["forty"],
    "50": ["fifty"],
    "3": ["three"],
    "3:16": ["three sixteen"],
    "4K": ["four k"],
    "A4": ["a four"],
    "130x84": ["hundred thirty by eighty four"],
    "1": ["one"],
    "2": ["two"],
    "4": ["four"],
}


def load_blocks(md):
    t = open(md, encoding="utf-8").read()
    out = []
    for name in ("take-a", "take-b"):
        i = t.index("### " + name)
        j = t.index("```text", i) + 7
        k = t.index("```", j)
        out += [p.strip() for p in t[j:k].strip().split("...")]
    return out


def tokens_of(block, phon):
    """-> list of (display word, romanised words for the aligner)."""
    seen = {}
    res = []
    for w in block.split():
        core = re.sub(r"^[\W_]+|[\W_]+$", "", w.replace("‌", "").replace("‍", ""), flags=re.U)
        if not core:
            continue
        if re.search(r"[ఀ-౿]", core):
            # Telugu word, possibly glued to a Latin or digit tail: split on script change
            parts = re.findall(r"[ఀ-౿]+|[A-Za-z]+|[0-9:%x]+", core)
            rom = []
            for p in parts:
                if re.match(r"[ఀ-౿]", p):
                    rom.append(re.sub(r"[^a-z']", "", phon(p).lower()))
                else:
                    rom.append(re.sub(r"[^a-z']", "", p.lower()))
            res.append((w, [r for r in rom if r]))
        elif re.search(r"[0-9]", core):
            lst = NUMERALS.get(core, [core])
            n = seen.get(core, 0)
            seen[core] = n + 1
            spoken = lst[min(n, len(lst) - 1)]
            res.append((w, spoken.split()))
        else:
            res.append((w, [re.sub(r"[^a-z']", "", core.lower())]))
    return [(d, [r for r in rom if r]) for d, rom in res if any(rom)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wav", required=True)
    ap.add_argument("--md", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--win", type=float, default=24.0)
    ap.add_argument("--hop", type=float, default=20.0)
    a = ap.parse_args()
    spec = importlib.util.spec_from_file_location("tr", os.path.join(HERE, "te_translit.py"))
    tr = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tr)

    blocks = load_blocks(a.md)
    flat, beat_of = [], []
    di = 0
    for bi, b in enumerate(blocks):
        for d, rom in tokens_of(b, tr.phon):
            for r in rom:
                flat.append(r)
                beat_of.append((bi, d, di))
            di += 1
    print("beat blocks", len(blocks), "aligner words", len(flat), flush=True)

    bundle = torchaudio.pipelines.MMS_FA
    model = bundle.get_model(with_star=False).eval()
    tokenizer = bundle.get_tokenizer()
    aligner = bundle.get_aligner()
    import soundfile as sf
    x, sr = sf.read(a.wav, dtype="float32")
    x = x if x.ndim == 1 else x.mean(axis=1)
    wav = torchaudio.functional.resample(torch.from_numpy(x)[None], sr, bundle.sample_rate)
    total = wav.size(1)
    S = bundle.sample_rate
    win, hop = int(a.win * S), int(a.hop * S)
    ems, starts, lens = [], [], []
    pos = 0
    with torch.inference_mode():
        while True:
            seg = wav[:, pos:pos + win]
            if seg.size(1) < 2 * 400:
                break
            e, _ = model(seg)
            ems.append(e[0])
            starts.append(pos / S)
            lens.append(seg.size(1) / S)
            print("window", round(pos / S, 1), "frames", e.size(1), flush=True)
            if pos + win >= total:
                break
            pos += hop
    # stitch: each window keeps the frames from the middle of its overlap with the previous window to the middle of the overlap with the next
    keep, ftimes = [], []
    for i, e in enumerate(ems):
        n = e.size(0)
        spf_i = lens[i] / n
        lo_t = starts[i] if i == 0 else (starts[i] + (starts[i - 1] + lens[i - 1])) / 2
        hi_t = starts[i] + lens[i] if i == len(ems) - 1 else (starts[i + 1] + (starts[i] + lens[i])) / 2
        f_lo, f_hi = int(round((lo_t - starts[i]) / spf_i)), int(round((hi_t - starts[i]) / spf_i))
        keep.append(e[f_lo:f_hi])
        ftimes += [starts[i] + f * spf_i for f in range(f_lo, f_hi)]
    emission = torch.cat(keep, dim=0)[None]
    ftimes = np.array(ftimes + [ftimes[-1] + (ftimes[-1] - ftimes[-2])])
    print("emission frames", emission.size(1), flush=True)

    toks = tokenizer(flat)
    spans = aligner(emission[0], toks)
    words = []
    for (bi, d, di), sp in zip(beat_of, spans):
        s = float(ftimes[sp[0].start])
        e = float(ftimes[min(sp[-1].end, len(ftimes) - 1)])
        score = float(sum(t.score * (t.end - t.start) for t in sp) / max(1, sum(t.end - t.start for t in sp)))
        words.append({"beat": bi, "i": di, "word": d, "s": round(s, 3), "e": round(e, 3), "score": round(score, 3), "_w": e - s})
    merged = []
    for w in words:
        if merged and merged[-1]["i"] == w["i"]:
            m = merged[-1]
            tw = m["_w"] + w["_w"]
            m["score"] = round((m["score"] * m["_w"] + w["score"] * w["_w"]) / tw, 3) if tw > 0 else m["score"]
            m["e"] = w["e"]
            m["_w"] = tw
        else:
            merged.append(dict(w))
    words = merged
    for w in words:
        w.pop("_w", None)
    low = [w for w in words if w["score"] < 0.5]
    json.dump({"method": "CTC forced alignment, torchaudio MMS_FA, romanised native script",
               "audio_s": round(total / S, 2), "aligner_words": len(flat), "low_score_words": len(low),
               "words": words}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("words", len(words), "low-score (<0.5)", len(low), "->", a.out)


if __name__ == "__main__":
    main()
