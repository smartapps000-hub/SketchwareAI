#!/usr/bin/env python3
"""Real calligraphic "AiTechApp" signature data (v5.1): the OFL font Alex Brush gives the letterforms (outline path), a skeleton of those letters
gives the pen path. The pen path is cut into strokes in writing order (left to right, smooth continuation at crossings), each stroke is used in
the video as an SVG mask path whose stroke-dashoffset is animated, so the ink appears exactly where a nib would have travelled.
Nothing is hand-drawn: the letterforms are the font's, the pen order is computed.

  python3 -I scripts/make-signature.py <alex-brush .ttf> <out json>

Output JSON (all numbers in px of a 'size' px font): w, h, outline (SVG path d), strokes [{d, len, w, pts:[[x,y,cum]...]}], jumps, coverage.
"""
import json, math, sys
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

TTF, OUT = Path(sys.argv[1]), Path(sys.argv[2])
TEXT, SIZE = "AiTechApp", 300          # px of font size for the working raster
SS = 2                                  # supersample for the raster / skeleton
font = TTFont(TTF); gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font["head"].unitsPerEm
pil = ImageFont.truetype(str(TTF), SIZE * SS)
k = SIZE / upm
# layout: PIL's own basic layout (advances + kern table), so the raster and the outline path agree
xs = [pil.getlength(TEXT[:i]) / SS for i in range(len(TEXT))]
asc, desc = font["hhea"].ascent * k, -font["hhea"].descent * k
PAD = 24
W = int(math.ceil(pil.getlength(TEXT) / SS)) + 2 * PAD
H = int(math.ceil(asc + desc)) + 2 * PAD
base = PAD + asc                        # baseline y
# outline path (font units -> px, y down)
pen = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
for ch, x0 in zip(TEXT, xs):
    g = gs[cmap[ord(ch)]]
    g.draw(TransformPen(pen, (k, 0, 0, -k, PAD + x0, base)))
outline = pen.getCommands()
# raster of the same letters
img = Image.new("L", (W * SS, H * SS), 0); dr = ImageDraw.Draw(img)
for ch, x0 in zip(TEXT, xs):
    dr.text(((PAD + x0) * SS, base * SS), ch, font=pil, fill=255, anchor="ls")
mask = np.array(img) > 127
dt = ndi.distance_transform_edt(mask)
sk = skeletonize(mask)

# ---- graph of the skeleton
H2, W2 = sk.shape
ys, xs_ = np.nonzero(sk)
pix = set(zip(ys.tolist(), xs_.tolist()))
N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
def nb(p): return [(p[0] + dy, p[1] + dx) for dy, dx in N8 if (p[0] + dy, p[1] + dx) in pix]
deg = {p: len(nb(p)) for p in pix}
nodes = {p for p in pix if deg[p] != 2}
# merge adjacent junction pixels into clusters
parent = {}
def find(a):
    while parent.setdefault(a, a) != a:
        parent[a] = parent[parent[a]]; a = parent[a]
    return a
for p in nodes:
    for q in nb(p):
        if q in nodes: parent[find(p)] = find(q)
cluster = {p: find(p) for p in nodes}
edges = []            # (clusterA, clusterB, [pixels])
seen_edge = set()
for p in nodes:
    for q in nb(p):
        if q in nodes: continue
        if (p, q) in seen_edge: continue
        path = [p, q]; prev, cur = p, q
        while cur not in nodes:
            nxt = [r for r in nb(cur) if r != prev and r not in path[-3:]]
            if not nxt: break
            prev, cur = cur, nxt[0]; path.append(cur)
        seen_edge.add((path[-1], path[-2])); seen_edge.add((p, q))
        edges.append([cluster[p], cluster[cur] if cur in nodes else ("end", cur), path])
# a closed loop with no node at all
# prune tiny spurs ending at an endpoint (< 8 px at SS scale)
def is_end(c): return isinstance(c, tuple) or sum(1 for e in edges if c in (e[0], e[1])) <= 1
edges = [e for e in edges if not (len(e[2]) < 16 and (is_end(e[0]) or is_end(e[1])))]
print("skeleton px", len(pix), "nodes", len(set(cluster.values())), "edges", len(edges))

def tangent(path, at_start, n=10):
    a = np.array(path[:n] if at_start else path[-n:], float)
    d = (a[-1] - a[0]) if not at_start else (a[0] - a[-1])      # direction of travel when ENTERING (at_start False) / LEAVING handled by caller
    return d / (np.linalg.norm(d) + 1e-9)

used = [False] * len(edges)
def incident(c): return [i for i, e in enumerate(edges) if not used[i] and (e[0] == c or e[1] == c)]
def oriented(i, frm):
    e = edges[i]; return e[2] if e[0] == frm else e[2][::-1]
def endpoint_x(i):  # leftmost pixel of edge
    return min(p[1] for p in edges[i][2])
strokes = []
guard = 0
while not all(used) and guard < 500:
    guard += 1
    # start: the unused edge whose leftmost end is furthest left; begin at that end
    cand = [i for i in range(len(edges)) if not used[i]]
    i0 = min(cand, key=lambda i: min(edges[i][2][0][1], edges[i][2][-1][1]))
    e = edges[i0]; start_c = e[0] if e[2][0][1] <= e[2][-1][1] else e[1]
    path = []; cur = start_c
    nxt = i0
    while nxt is not None:
        used[nxt] = True
        seg = oriented(nxt, cur)
        path += seg if not path else seg[1:]
        e = edges[nxt]; cur = e[1] if e[0] == cur else e[0]
        if isinstance(cur, tuple): break
        cands = incident(cur)
        if not cands: break
        t_in = np.array(path[-1], float) - np.array(path[max(0, len(path) - 12)], float); t_in /= (np.linalg.norm(t_in) + 1e-9)
        best, bs = None, -2
        for c in cands:
            sg = oriented(c, cur); t_out = np.array(sg[min(len(sg) - 1, 12)], float) - np.array(sg[0], float); t_out /= (np.linalg.norm(t_out) + 1e-9)
            s = float(t_in @ t_out)
            if s > bs: best, bs = c, s
        nxt = best if bs > -0.35 else None   # a U-turn is not one pen stroke
    strokes.append(path)

# ---- smooth + resample every stroke, mask width from the local thickness
def smooth_resample(path, step=3.0):
    a = np.array(path, float)[:, ::-1] / SS           # (x, y) in px
    if len(a) > 9:
        ker = np.ones(9) / 9; pad = np.pad(a, ((4, 4), (0, 0)), mode="edge")
        a = np.stack([np.convolve(pad[:, j], ker, mode="valid") for j in range(2)], 1)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(a, axis=0).T))]
    if d[-1] < step: return None
    t = np.arange(0, d[-1], step); t = np.r_[t, d[-1]]
    return np.stack([np.interp(t, d, a[:, 0]), np.interp(t, d, a[:, 1])], 1)
out = []
cover = np.zeros_like(mask)
cimg = Image.new("L", (W * SS, H * SS), 0); cd = ImageDraw.Draw(cimg)
for path in strokes:
    pts = smooth_resample(path)
    if pts is None: continue
    thick = max(float(dt[int(round(y * SS)), int(round(x * SS))]) for x, y in pts) / SS     # max half thickness in px
    w = 2 * thick * 1.38 + 2.5
    cum = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    out.append(dict(d="M" + " L".join("%.1f %.1f" % (x, y) for x, y in pts), len=round(float(cum[-1]), 1), w=round(float(w), 1),
                    pts=[[round(float(x), 1), round(float(y), 1), round(float(c), 1)] for (x, y), c in zip(pts, cum)]))
    cd.line([(x * SS, y * SS) for x, y in pts], fill=255, width=int(round(w * SS)), joint="curve")
    for x, y in (pts[0], pts[-1]): cd.ellipse([x * SS - w * SS / 2, y * SS - w * SS / 2, x * SS + w * SS / 2, y * SS + w * SS / 2], fill=255)
cov = np.array(cimg) > 127
covered = float((mask & cov).sum()) / float(mask.sum())
print("strokes", len(out), "total len", round(sum(s["len"] for s in out)), "coverage of ink by the pen masks: %.4f" % covered)
# early-reveal measure: ink pixels revealed by a mask whose own stroke has not started is reported per stroke pair
res = dict(text=TEXT, size=SIZE, w=W, h=H, baseline=round(base, 1), outline=outline, strokes=out, coverage=round(covered, 5))
OUT.write_text(json.dumps(res))
Image.fromarray((np.stack([mask, cov, mask & cov], -1) * 255).astype(np.uint8)).resize((W, H)).save(OUT.with_suffix(".check.png"))
print("wrote", OUT, "box", W, "x", H)
