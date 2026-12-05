#!/usr/bin/env python3
"""Render a PixelLab project (.plp) to a full-page PNG without PixelLab.

A .plp is a zip: data.plab (JSON: canvas size, objectsIds = z-order bottom to top, objectsBundle), res/A#### images,
res/F_* fonts, thumb (240 x 320 preview). The owner's calendar templates use only two object kinds: image shapes
(position, size, res/<shapeReference>) and plain text (position, size, per-range font and colour). Anything else
(rotation, strokes, 3D, curves, backgrounds) is reported, not guessed.

  python3 scripts/plp-render.py <file.plp> <out.png> [--scale 2] [--k 1.0] [--dy 0] [--dyk 0.14] [--group NAME] [--keep DIR]
--group {base,art,header,grid,panel,shop,footer} = transparent PNG of one editable layer group (for the layer-by-layer board).
--scale 2 = PixelLab's "ultra" size (2880 x 3840 for the 1440 x 1920 canvas). --k = text size factor, --dy / --dyk = vertical
text offset in canvas px (fixed / fraction of the font size) (calibrated against the built-in thumb: see --check).  --check prints the difference to thumb.
"""
import argparse, json, html, os, shutil, subprocess, sys, tempfile, zipfile

def argb(v):
    v = int(v) & 0xFFFFFFFF
    return f"rgba({(v >> 16) & 255},{(v >> 8) & 255},{v & 255},{((v >> 24) & 255) / 255:.3f})"

def per_char(intervals, n, key, default):
    arr = [default] * n
    for iv in (intervals or {}).values():
        for i in range(max(0, iv["textsIntervalsStart"]), min(n, iv["textsIntervalsEnd"])):
            arr[i] = iv.get(key, default)
    return arr

GROUPS = {  # the editable layers of the owner's calendar template, by canvas area (1440 x 1920)
    "base": lambda oid, o, x, y: oid.startswith("shape") and o["shapeReference"] in ("A0111", "A0110"),
    "art": lambda oid, o, x, y: y < 520,
    "header": lambda oid, o, x, y: 520 <= y < 700,
    "grid": lambda oid, o, x, y: 700 <= y < 1725 and x < 1040,
    "panel": lambda oid, o, x, y: 700 <= y < 1725 and x >= 1040,
    "shop": lambda oid, o, x, y: 1725 <= y < 1840,
    "footer": lambda oid, o, x, y: y >= 1840,
}

def keep_group(name):
    others = [g for g in GROUPS if g != "base"]
    def keep(oid, o):
        x, y = float(o["shapeX"]), float(o["shapeY"])
        if GROUPS["base"](oid, o, x, y):
            return name == "base"
        return name != "base" and GROUPS[name](oid, o, x, y)
    return keep

def build(plp, work, k, dy, dyk, keep=None, transparent=False):
    z = zipfile.ZipFile(plp)
    for n in z.namelist():
        out = os.path.join(work, n.lstrip("/"))
        if os.path.realpath(out).startswith(os.path.realpath(work) + os.sep):  # zip-slip guard
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "wb").write(z.read(n))
    d = json.load(open(os.path.join(work, "data.plab")))
    W, H = int(d["bgWidth"]), int(d["bgHeight"])
    ob, notes = d["objectsBundle"], []
    fonts = sorted({os.path.basename(iv["textsIntervalsFont"]) for o in ob.values() if "textTextFont" in o
                    for iv in o["textTextFont"].values() if "textsIntervalsFont" in iv})
    css = "".join(f'@font-face{{font-family:"{f}";src:url("res/{f}")}}' for f in fonts)
    body = []
    for oid in d["objectsIds"]:
        o = ob[oid]
        if str(o.get("objectHidden")) == "True" or (keep and not keep(oid, o)):
            continue
        if oid.startswith("shape"):
            if float(o["shapeRotation"]) or str(o["shapeStrokeEnabled"]) == "True" or str(o.get("shapeOpacity")) != "100":
                notes.append(f"{oid}: rotation/stroke/opacity ignored")
            body.append(f'<img src="res/{o["shapeReference"]}" style="left:{o["shapeX"]}px;top:{o["shapeY"]}px;'
                        f'width:{float(o["shapeWidth"])}px;height:{float(o["shapeHeight"])}px">')
        elif oid.startswith("text"):
            for flag in ("textStrokeEnabled", "textOuterEnabled", "textThreeDEnabled", "textBgEnabled", "textEmbossEnabled",
                         "textReflectionEnabled", "textInnerEnabled", "textThreeDShadowEnabled", "textOuterGlowEnabled"):
                if str(o.get(flag)) == "True":
                    notes.append(f"{oid}: {flag} ignored")
            s = o["textTextString"]; n = len(s)
            fnt = per_char(o["textTextFont"], n, "textsIntervalsFont", "")
            col = per_char(o["textTextColor"], n, "textsIntervalsColor", -16777216)
            runs, i = [], 0
            while i < n:
                j = i
                while j < n and fnt[j] == fnt[i] and col[j] == col[i] and s[j] != "\n":
                    j += 1
                if j == i:
                    j = i + 1
                runs.append((s[i:j], os.path.basename(fnt[i]) if fnt[i] else "", col[i]))
                i = j
            spans = "".join(("<br>" if t == "\n" else f'<span style="font-family:\'{f}\';color:{argb(c)}">{html.escape(t)}</span>')
                            for t, f, c in runs)
            body.append(f'<div style="left:{o["shapeX"]}px;top:{float(o["shapeY"]) + dy - dyk * float(o["textTextSize"])}px;font-size:{float(o["textTextSize"]) * k}px;'
                        f'opacity:{float(o["textOpacity"]) / 100}">{spans}</div>')
    page = (f'<!doctype html><meta charset="utf-8"><style>{css}html,body{{margin:0;background:{'transparent' if transparent else '#fff'}}}'
            f'body{{width:{W}px;height:{H}px;position:relative;overflow:hidden}}'
            f'img,div{{position:absolute;white-space:pre;line-height:normal}}</style>{"".join(body)}')
    open(os.path.join(work, "page.html"), "w", encoding="utf-8").write(page)
    return W, H, notes

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plp"); ap.add_argument("out")
    ap.add_argument("--scale", type=float, default=2); ap.add_argument("--k", type=float, default=1.0)
    ap.add_argument("--dy", type=float, default=0.0); ap.add_argument("--dyk", type=float, default=0.14); ap.add_argument("--keep"); ap.add_argument("--check", action="store_true")
    ap.add_argument("--group", choices=sorted(GROUPS), help="draw only one editable layer group, transparent background (base, art, header, grid, panel, shop, footer)")
    a = ap.parse_args()
    work = a.keep or tempfile.mkdtemp(prefix="plp-")
    os.makedirs(work, exist_ok=True)
    W, H, notes = build(a.plp, work, a.k, a.dy, a.dyk, keep_group(a.group) if a.group else None, bool(a.group))
    here = os.path.dirname(os.path.abspath(__file__))
    subprocess.run(["node", os.path.join(here, "plp-shot.cjs"), os.path.join(work, "page.html"), a.out, str(W), str(H), str(a.scale)] + (["transparent"] if a.group else []), check=True)
    for n in sorted(set(notes))[:10]:
        print("note:", n)
    if a.check:
        from PIL import Image, ImageChops, ImageStat
        mine = Image.open(a.out).convert("L").resize((240, 320), Image.LANCZOS)
        ref = Image.open(os.path.join(work, "thumb")).convert("L")
        print("mean abs diff to thumb: %.2f / 255" % ImageStat.Stat(ImageChops.difference(mine, ref)).mean[0])
    if not a.keep:
        shutil.rmtree(work, ignore_errors=True)

if __name__ == "__main__":
    main()
