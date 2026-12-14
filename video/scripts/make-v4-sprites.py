#!/usr/bin/env python3
"""Turns the owner's Character Pack V4 (private) into the sprites the Remotion stage reads.

    python3 -I video/scripts/make-v4-sprites.py <pack dir> <out dir>

<pack dir>  = sources/character-pack-v4 of the private repository (scripts/fetch-sources.sh passes it)
<out dir>   = video/public/characters/v4  (git-ignored: it holds the owner's likeness and third-party logos)

Writes
  mascot/<head>_front.png, mascot/body_front_proxy.png   the navy-suit proxy with each approved head (as supplied, 290 x 535)
  developer/D01..D05*.png                                 the draft studies (as supplied)
  developer/actions/<slug>.png                            the ten D03 "Common Action Set" busts, background removed
  manifest.json                                           what was written (names, sizes, source sha256)

Nothing here redraws, recolours or mirrors a logo; the D03 cut-outs are a flood fill of the sheet's near-white
background (the collar and shirt stay: only white connected to the cell's border goes). They are low resolution
(about 126 px wide): the stage shows them as small busts, never full screen.
"""
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

SLUGS = ["welcome", "explain", "show_point", "compare", "step_by_step",
         "click_tap", "problem", "solution", "success", "call_to_action"]


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def label_centres(im, n=10):
    """x centres of the ten navy label texts under the busts (words of one label are < 18 px apart)."""
    px = im.convert("RGB").load()
    w, h = im.size
    cols = []
    for x in range(w):
        dark = 0
        for y in range(h - 34, h):
            r, g, b = px[x, y]
            if r < 110 and g < 120 and b < 150 and b >= r:
                dark += 1
        cols.append(dark > 0)
    runs, start = [], None
    for x, d in enumerate(cols + [False]):
        if d and start is None:
            start = x
        elif not d and start is not None:
            runs.append([start, x - 1])
            start = None
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < 18:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    merged = [m for m in merged if m[1] - m[0] >= 20]
    if len(merged) != n:
        raise SystemExit(f"D03: expected {n} labels, found {len(merged)}: {merged}")
    return [(a + b) // 2 for a, b in merged]


def cut_background(cell, tol=34):
    """Alpha = 0 for near-white pixels connected to the cell border (flood fill), 1px feather."""
    cell = cell.convert("RGBA")
    w, h = cell.size
    px = cell.load()
    seen = bytearray(w * h)
    stack = []

    def near_white(x, y):
        r, g, b, _ = px[x, y]
        return r >= 255 - tol and g >= 255 - tol and b >= 255 - tol

    for x in range(w):
        for y in (0, h - 1):
            if near_white(x, y):
                stack.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if near_white(x, y):
                stack.append((x, y))
    while stack:
        x, y = stack.pop()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near_white(nx, ny):
                stack.append((nx, ny))
    out = Image.new("RGBA", (w, h))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            if seen[y * w + x]:
                op[x, y] = (r, g, b, 0)
            else:
                edge = any(0 <= x + dx < w and 0 <= y + dy < h and seen[(y + dy) * w + x + dx]
                           for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                op[x, y] = (r, g, b, 150 if edge else 255)
    return drop_neighbour_bits(out)


def drop_neighbour_bits(img):
    """Keeps the biggest figure and any small part (a light bulb) that does not touch the left / right crop edge.

    The sheet's busts overlap their neighbours by a few pixels; those bits always touch the side of the crop.
    """
    w, h = img.size
    px = img.load()
    comp = [[-1] * w for _ in range(h)]
    comps = []
    for y0 in range(h):
        for x0 in range(w):
            if px[x0, y0][3] and comp[y0][x0] < 0:
                idx = len(comps)
                comp[y0][x0] = idx
                stack, area, side = [(x0, y0)], 0, False
                while stack:
                    x, y = stack.pop()
                    area += 1
                    side = side or x == 0 or x == w - 1
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] and comp[ny][nx] < 0:
                            comp[ny][nx] = idx
                            stack.append((nx, ny))
                comps.append([area, side])
    if not comps:
        return img
    biggest = max(range(len(comps)), key=lambda i: comps[i][0])
    for y in range(h):
        for x in range(w):
            i = comp[y][x]
            if i >= 0 and i != biggest and (comps[i][1] or comps[i][0] < 25):
                r, g, b, _ = px[x, y]
                px[x, y] = (r, g, b, 0)
    return img


def main(pack, out):
    pack, out = Path(pack), Path(out)
    for need in ("previews", "developer", "SHA256SUMS"):
        if not (pack / need).exists():
            raise SystemExit(f"{pack}: {need} is missing: is this sources/character-pack-v4 of the private repository?")
    (out / "mascot").mkdir(parents=True, exist_ok=True)
    (out / "developer" / "actions").mkdir(parents=True, exist_ok=True)
    manifest = {"source": "sources/character-pack-v4 (AiTechApp Cinematic Character Reference Pack V4)", "files": []}

    for f in sorted((pack / "previews").glob("*.png")):
        shutil.copyfile(f, out / "mascot" / f.name)
        with Image.open(f) as im:
            manifest["files"].append({"file": f"mascot/{f.name}", "src_sha256": sha(f), "size": list(im.size)})
    for f in sorted((pack / "developer").glob("*.png")):
        shutil.copyfile(f, out / "developer" / f.name)
        manifest["files"].append({"file": f"developer/{f.name}", "src_sha256": sha(f)})

    sheet = Image.open(pack / "developer" / "D03_actions.png").convert("RGB")
    centres = label_centres(sheet)
    top, bottom, half = 25, sheet.height - 33, 64
    for slug, cx in zip(SLUGS, centres):
        box = (max(0, cx - half), top, min(sheet.width, cx + half), bottom)
        sprite = cut_background(sheet.crop(box))
        sprite.save(out / "developer" / "actions" / f"{slug}.png", optimize=True)
        manifest["files"].append({"file": f"developer/actions/{slug}.png", "from": "D03_actions.png",
                                  "box": list(box), "size": list(sprite.size)})
    (out / "manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")
    print(f"v4 sprites: {len(manifest['files'])} files in {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
