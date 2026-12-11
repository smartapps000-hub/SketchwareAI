#!/usr/bin/env python3
"""shorts-clips.py - cut the owner's REAL PixelLab screen recordings for the two Shorts (Rule O: no improvised screen).

  shorts-clips.py            reads src/data/shortsTimeline.json, writes public/assets/p2rec/shorts/<sid>_c<N>.mp4 (git-ignored,
                             private media) and src/data/shortsClips.json (tracked: file, start on the video clock, length, source window)

Sources (docs/p2-recording-segments.md): A = screen-20261209-221241.mp4, B = screen-20261209-222020.mp4 (576x1280, VFR ~28 fps, no audio).
Each window is cropped to the content rectangle (576x1076 at y 72: no black band, no Android nav bar), only ever sped UP (VFR source),
and re-timed to a constant 60 fps clip of exactly the length its slot needs. Segments B06 / B08 / B12 / A04 are never used.
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REC = os.path.join(ROOT, "public", "assets", "p2rec")
OUT = os.path.join(REC, "shorts")
SRC = {"A": "screen-20261209-221241.mp4", "B": "screen-20261209-222020.mp4"}
TL = json.load(open(os.path.join(ROOT, "src", "data", "shortsTimeline.json"), encoding="utf-8"))

# (source, window start s, slot end): slot end = ("w", word index, offset) | ("scene", name, offset); the slot starts where the previous ends
PLAN = {
    "short1": {"start": ("scene", "proof", 0.0), "clips": [
        ("A", 33.5, ("w", 15, -0.20), "August sheet opened in PixelLab"),
        ("A", 45.5, ("w", 19, 0.00), "zoom into the YOUR COMPANY / SHOP NAME HERE strip with the logo badge"),
        ("A", 58.0, ("w", 26, 0.00), "layers panel: shop strip, LOGO BADGE, AiTechApp layers"),
        ("A", 288.6, ("scene", "sheet", 0.0), "text edit dialog, Telugu keyboard, typing"),
    ]},
    "short2": {"start": ("scene", "proof", 0.0), "clips": [
        ("B", 1.0, ("w", 17, 0.00), "August sheet in PixelLab, zoom starts"),
        ("B", 7.0, ("scene", "bullets", 0.0), "zoom into the festival column"),
        ("B", 24.0, ("w", 30, 0.00), "layers panel: 4K artwork, festival rows"),
        ("B", 104.0, ("scene", "value", 0.0), "festival panel (పండుగలు / సెలవులు) with the edit tool row"),
    ]},
}
SPEED = {"short1": [3.0, 4.5, 4.7, 2.5], "short2": [2.5, 4.3, 4.8, 4.2]}


def at(sid, ref):
    kind, key, off = ref
    tl = TL[sid]
    return (tl["words"][key]["s"] if kind == "w" else tl["scenes"][key]) + off


def main():
    os.makedirs(OUT, exist_ok=True)
    res = {}
    for sid, p in PLAN.items():
        t = at(sid, p["start"])
        lst = []
        for n, (src, a, end, what) in enumerate(p["clips"]):
            e = at(sid, end)
            dur = round(e - t, 4)
            sp = SPEED[sid][n]
            win = round(dur * sp, 3)
            f = "%s_c%d.mp4" % (sid, n + 1)
            vf = "crop=576:1076:0:72,setpts=(PTS-STARTPTS)/%g,fps=60,format=yuv420p" % sp
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(win + 0.5), "-i", os.path.join(REC, SRC[src]), "-vf", vf,
                            "-t", str(dur + 0.05), "-an", "-c:v", "libx264", "-crf", "16", "-preset", "fast", os.path.join(OUT, f)], check=True)
            lst.append({"file": "assets/p2rec/shorts/" + f, "at": round(t, 4), "dur": dur, "source": SRC[src], "window": [a, round(a + win, 2)], "speed": sp, "shows": what})
            print(sid, f, "at %.2f dur %.2f  %s %.1f-%.1f x%.1f" % (t, dur, src, a, a + win, sp))
            t = e
        res[sid] = lst
    json.dump(res, open(os.path.join(ROOT, "src", "data", "shortsClips.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
