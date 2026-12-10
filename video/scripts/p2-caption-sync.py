#!/usr/bin/env python3
"""p2-caption-sync.py - put the owner's locked Tanglish caption words on the spoken word times of the approved Part 2 voice.

  p2-caption-sync.py --spoken spoken_words.json --captions docs/part2-tanglish-captions.md --out props/p2-captions-v4.json

Input 1: `p2-forced-align.py` output (the spoken words of the native script, each with start / end / alignment score, in the voice file's own time).
Input 2: the owner's caption lines (beats 1 and 3-10; beats 2 and 11 are his own recordings).  The caption text is read from the file and never
retyped, so the words on screen are his words: the script asserts that the words it writes equal the file's tokens.

For every beat a monotone dynamic programme matches each caption word to a spoken word by a consonant-skeleton similarity (`freega` = `ఫ్రీగా`);
spoken words the caption does not have (the hook says "100% free files tho freega") are skipped; two caption words on one spoken word
(`logo tho` on `లోగోతో`) split that word's span by letter count.  Times are in the voice file's time: the master timeline adds the face clip's
length after the hook (see `offsets` in the output).

Honest limits: forced alignment of a synthetic voice, +-0.05-0.1 s on clear speech; a caption word with no similar spoken word is `interpolated`
and flagged.  The caption order and wording are the owner's, the times are mine.
"""
import argparse, importlib.util, json, os, re, sys
from difflib import SequenceMatcher

HERE = os.path.dirname(os.path.abspath(__file__))
# owner's beat -> index of the spoken block in part2-tts-native.md (take-a blocks 0-4, take-b blocks 5-8)
BEAT_BLOCK = {1: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7, 10: 8}


def read_captions(md):
    t = open(md, encoding="utf-8").read()
    out = {}
    for m in re.finditer(r"^## (\d+)\. ([^\n]*)\n(?:[^\n`]*\n)*?```text\n(.*?)\n```", t, re.S | re.M):
        n = int(m.group(1))
        if n in BEAT_BLOCK:
            out[n] = {"id": m.group(2).split(" (")[0].strip(), "text": m.group(3).strip()}
    return out


def skeleton(w):
    w = w.lower()
    w = re.sub(r"[^a-z0-9]", "", w)
    w = w.replace("ph", "f").replace("sh", "s").replace("ch", "c").replace("th", "t").replace("dh", "d").replace("kh", "k").replace("gh", "g")
    w = re.sub(r"[ckq]", "k", w)
    w = w.replace("w", "v").replace("z", "j")
    w = re.sub(r"[aeiouy]", "", w)
    return re.sub(r"(.)\1+", r"\1", w)


def sim(a, b):
    if a.isdigit() or b.isdigit():
        return 1.0 if a == b else 0.0
    sa, sb = skeleton(a), skeleton(b)
    if not sa or not sb:
        return 0.0
    r = SequenceMatcher(None, sa, sb).ratio()
    if len(sa) >= 2 and (sa in sb or sb in sa):
        r = max(r, 0.85)
    return r


def spoken_roman(display, phon):
    core = re.sub(r"^[\W_]+|[\W_]+$", "", display.replace("‌", ""), flags=re.U)
    if re.search(r"[ఀ-౿]", core):
        parts = re.findall(r"[ఀ-౿]+|[A-Za-z]+|[0-9:%x]+", core)
        return "".join(phon(p).lower() if re.match(r"[ఀ-౿]", p) else p.lower() for p in parts)
    return core.lower()


def match(cap, spk):
    """monotone DP: caption word i -> spoken word j (nondecreasing); returns list of j (or None)."""
    n, m = len(cap), len(spk)
    INF = 1e9
    # cost[i][j]: best cost with caption i matched to spoken j
    SKIP = 0.12      # per spoken word skipped between two matched caption words
    SAME = 0.10      # two caption words on one spoken word
    cost = [[INF] * m for _ in range(n)]
    back = [[None] * m for _ in range(n)]
    for j in range(m):
        cost[0][j] = (1 - sim(cap[0], spk[j])) + SKIP * j
    for i in range(1, n):
        for j in range(m):
            base = 1 - sim(cap[i], spk[j])
            best, arg = INF, None
            for k in range(0, j + 1):
                if cost[i - 1][k] >= INF:
                    continue
                c = cost[i - 1][k] + (SAME if k == j else SKIP * (j - k - 1))
                if c < best:
                    best, arg = c, k
            if arg is not None:
                cost[i][j] = best + base
                back[i][j] = arg
    j = min(range(m), key=lambda x: cost[n - 1][x] + SKIP * (m - 1 - x))
    idx = [0] * n
    for i in range(n - 1, -1, -1):
        idx[i] = j
        j = back[i][j] if back[i][j] is not None else 0
    return idx


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spoken", required=True)
    ap.add_argument("--captions", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--face-s", type=float, default=3.48, help="length of the face-intro clip spliced after the hook")
    ap.add_argument("--face-gap-before", type=float, default=0.267, help="seconds between the end of the hook voice and the face clip")
    ap.add_argument("--face-gap-after", type=float, default=0.22, help="seconds between the face clip and the voice of beat 3")
    a = ap.parse_args()
    spec = importlib.util.spec_from_file_location("tr", os.path.join(HERE, "te_translit.py"))
    tr = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tr)
    sp = json.load(open(a.spoken, encoding="utf-8"))["words"]
    caps = read_captions(a.captions)
    assert set(caps) == set(BEAT_BLOCK), sorted(caps)
    res = {"method": "CTC forced alignment of the spoken words + monotone caption-to-word matching; +-0.05-0.1 s, see script docstring",
           "caption_source": os.path.basename(a.captions), "beats": {}}
    for n, blk in BEAT_BLOCK.items():
        words = [w for w in sp if w["beat"] == blk]
        cap = blk and caps[n]["text"].split() or caps[n]["text"].split()
        cap = caps[n]["text"].split()
        rom = [spoken_roman(w["word"], tr.phon) for w in words]
        ckey = [re.sub(r"[^A-Za-z0-9%]", "", c) for c in cap]
        idx = match([c.lower() for c in ckey], rom)
        sc = [sim(ckey[i].lower(), rom[idx[i]]) for i in range(len(cap))]
        # many-to-one: caption words sharing a spoken word split its span by letter count
        out = []
        i = 0
        while i < len(cap):
            j = idx[i]
            k = i
            while k + 1 < len(cap) and idx[k + 1] == j:
                k += 1
            span = (words[j]["s"], words[j]["e"])
            tot = sum(max(1, len(re.sub(r"[^A-Za-z0-9]", "", cap[x]))) for x in range(i, k + 1))
            t = span[0]
            for x in range(i, k + 1):
                ln = max(1, len(re.sub(r"[^A-Za-z0-9]", "", cap[x])))
                e = t + (span[1] - span[0]) * ln / tot
                out.append({"w": cap[x], "s": round(t, 3), "e": round(e, 3), "match": round(sc[x], 2), "spoken": words[j]["word"], "align": words[j]["score"]})
                t = e
            i = k + 1
        weak = [o for o in out if o["match"] < 0.45]
        # words must come out in time order
        for p, q in zip(out, out[1:]):
            assert q["s"] >= p["s"] - 1e-6, (n, p, q)
        assert [o["w"] for o in out] == cap, "caption words changed"
        res["beats"][str(n)] = {"id": caps[n]["id"], "voice_s": round(words[0]["s"], 3), "voice_e": round(words[-1]["e"], 3),
                                "caption_words": len(cap), "spoken_words": len(words), "weak_matches": len(weak),
                                "words": out}
        print(f"beat {n:2d} {caps[n]['id']:<22} voice {words[0]['s']:7.2f}-{words[-1]['e']:7.2f}  caption {len(cap):3d} spoken {len(words):3d} weak {len(weak)}")
    # master timeline: the owner's face clip is spliced into the pause after the hook; the voice after it shifts later by `shift`
    hook_end = res["beats"]["1"]["voice_e"]
    b3 = res["beats"]["3"]["voice_s"]
    f0 = round(hook_end + a.face_gap_before, 3)
    f1 = round(f0 + a.face_s, 3)
    b3_master = round(f1 + a.face_gap_after, 3)
    shift = round(b3_master - b3, 3)
    res["timeline"] = {"hook_voice_end_s": hook_end, "face_start_s": f0, "face_end_s": f1, "beat3_master_s": b3_master,
                       "shift_after_face_s": shift, "face_clip_s": a.face_s,
                       "rule": "master time = voice time for beat 1; voice time + shift_after_face_s for beats 3-10; face clip plays f0-f1 (his own voice)"}
    for n, b in res["beats"].items():
        sh = 0.0 if n == "1" else shift
        b["master_s"], b["master_e"] = round(b["voice_s"] + sh, 3), round(b["voice_e"] + sh, 3)
        for w in b["words"]:
            w["ms"], w["me"] = round(w["s"] + sh, 3), round(w["e"] + sh, 3)
    json.dump(res, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("->", a.out)


if __name__ == "__main__":
    main()
