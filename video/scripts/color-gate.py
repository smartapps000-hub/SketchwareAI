#!/usr/bin/env python3
"""color-gate.py - the mandatory colour quality gate before ANY final render is approved (owner, 9 Dec 2026; video/docs/styleguide.md section 17).

It samples exported frames against the intended scene palette (video/config/color-roles.json) and prints MEASURED numbers. It never claims an exact original
grade, LUT, light or layer alpha: the reference colours are decoded composite pixels of flattened MP4s (see the roles file `honesty` block).

  color-gate.py --selftest                                   proves every check on synthetic frames
  color-gate.py --report IMAGE [IMAGE...]                    top colour clusters of each image with the nearest palette token (no pass / fail)
  color-gate.py --manifest scenes.json [--video V.mp4 | --frames DIR] [--out report.json]    run the checks of every scene

Manifest (JSON): {"scenes": [{"name": "...", "frame": "stills/f0420.png" | "time": 7.0, "checks": [ {...}, ... ]}]}. `frame` is relative to --frames (or absolute);
`time` (seconds) needs --video (one frame is extracted with ffmpeg). Boxes are [x, y, w, h], normalized 0..1 when every value is <= 1, else pixels. Checks:
  {"type":"stage","expect":"aitechapp_overrides.studio_stage","tol":6,"margin":0.02}       median of the four border strips (or of "box") vs the stage token; the studio vignette makes borders ~9 levels darker: use "box" or tol 12
  {"type":"swatch","box":[..],"expect":"#E6DEC9","tol":10}                                  median colour of a box vs a token (paper card, bezel, logo material ...)
  {"type":"contrast","box":[..],"min":7.0}                                                 text in a box: background = median, ink = 1st / 99th luminance percentile; WCAG ratio
  {"type":"ramp","p0":[x,y],"p1":[x,y],"expect":["#878787","#A4A4A4","#C2C2C2","#E5E5E5"],"tol":18,"max_chroma":14}   shadow falloff from the object outward: monotonic, no coloured halo, near the ramp
  {"type":"orange_share","max":0.15,"box":[..]}                                            share of orange / terracotta pixels (no global orange tint)
  {"type":"keyline","box":[..],"min_light_contrast":3.0}                                  deep-turmeric highlight: on a light backdrop it needs an ink keyline (turmeric alone is about 2:1)
  {"type":"accent_share","tokens":["aitechapp_overrides.kumkum_leather_red"],"tol":28,"max":0.06,"box":[..]}   share of an accent family (Kumkum red, deep turmeric ...) in the frame or a box: a highlight never floods a frame (run it on the overlay layer or a box outside the screen content: calendar sheets carry their own reds and yellows)
  {"type":"palette","min_share":0.02,"tol":24,"strict":false}                              dominant clusters with no palette token within tol: WARN (FAIL when strict)
Result per check: PASS / WARN / FAIL. Exit status 1 when any FAIL, 2 on a usage error.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROLES = os.path.join(HERE, "..", "config", "color-roles.json")
INK = "#111114"
TURMERIC = ("#E5A500", "#D99B00")


# ----------------------------------------------------------------------------- colour helpers
def hex2rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=float)


def rgb2hex(c):
    return "#%02X%02X%02X" % tuple(int(round(float(v))) for v in c)


def lin(c):
    c = np.asarray(c, dtype=float) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lum(c):
    r, g, b = lin(c[..., 0]), lin(c[..., 1]), lin(c[..., 2])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def wcag(a, b):
    la, lb = float(lum(np.asarray(a, dtype=float))), float(lum(np.asarray(b, dtype=float)))
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


def chroma(c):
    c = np.asarray(c, dtype=float)
    return float(c.max() - c.min())


def maxdiff(a, b):
    return float(np.max(np.abs(np.asarray(a, dtype=float) - np.asarray(b, dtype=float))))


def load_tokens(path=ROLES):
    """flat {dotted name: [rgb, ...]} of every colour in color-roles.json (reference + AiTechApp overrides)."""
    d = json.load(open(path, encoding="utf-8"))
    out = {}

    def walk(node, name):
        if isinstance(node, dict):
            hexes = []
            for k in ("hex", "alt", "pressed_or_ring_shade"):
                if isinstance(node.get(k), str) and node[k].startswith("#"):
                    hexes.append(node[k])
            for k in ("hexes", "hex_range"):
                if isinstance(node.get(k), list):
                    hexes += [h for h in node[k] if isinstance(h, str) and h.startswith("#")]
            if hexes and name:
                out[name] = [hex2rgb(h) for h in hexes]
            for k, v in node.items():
                if k in ("roles", "quality_gate", "honesty", "banned", "owner_directive", "source_files", "contrast"):
                    continue
                walk(v, (name + "." if name else "") + k)

    walk({"reference": d["reference"], "aitechapp_overrides": d["aitechapp_overrides"]}, "")
    return out


def resolve(spec, tokens):
    if isinstance(spec, str) and spec.startswith("#"):
        return [hex2rgb(spec)]
    if spec in tokens:
        return tokens[spec]
    raise KeyError("unknown colour token %r (use a #hex or a dotted name from color-roles.json)" % spec)


def nearest(rgb, tokens):
    best, bd = None, 1e9
    for name, cols in tokens.items():
        for c in cols:
            d = float(np.linalg.norm(np.asarray(rgb, dtype=float) - c))
            if d < bd:
                best, bd = name, d
    return best, bd


# ----------------------------------------------------------------------------- image helpers
def box_px(img, box):
    h, w = img.shape[:2]
    x, y, bw, bh = box
    if max(box) <= 1.0:
        x, y, bw, bh = x * w, y * h, bw * w, bh * h
    x0, y0 = int(max(0, round(x))), int(max(0, round(y)))
    x1, y1 = int(min(w, round(x + bw))), int(min(h, round(y + bh)))
    if x1 <= x0 or y1 <= y0:
        raise ValueError("empty box %r" % (box,))
    return x0, y0, x1, y1


def crop(img, box):
    x0, y0, x1, y1 = box_px(img, box)
    return img[y0:y1, x0:x1]


def pt_px(img, p):
    h, w = img.shape[:2]
    return (p[0] * w, p[1] * h) if max(p) <= 1.0 else (float(p[0]), float(p[1]))


def median_rgb(px):
    return np.median(px.reshape(-1, 3), axis=0)


def clusters(img, top=8, levels=8):
    """whole-frame clusters like the owner's audit: 8-level channel bins, median observed RGB, share in %."""
    q = (img.astype(np.int32) // levels)
    key = q[..., 0] * 65536 + q[..., 1] * 256 + q[..., 2]
    ids, inv, counts = np.unique(key.ravel(), return_inverse=True, return_counts=True)
    order = np.argsort(-counts)[:top]
    flat = img.reshape(-1, 3)
    res = []
    for o in order:
        sel = flat[inv == o]
        res.append((median_rgb(sel), 100.0 * counts[o] / key.size))
    return res


def dilate(mask, r):
    out = mask.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx or dy:
                out |= np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
    return out


# ----------------------------------------------------------------------------- checks: each returns (status, message)
def worst(a, b):
    order = {"PASS": 0, "WARN": 1, "FAIL": 2}
    return a if order[a] >= order[b] else b


def check_stage(img, c, tokens):
    """stage colour: the median of a clean `box` when given, else of the four border strips. The approved studio canvas carries a 15-20 % vignette, so its
    border strips read about 9 levels darker than the stage (measured on the v1 hook: #EDECEF on #F5F5F7): give a box of bare stage, or tol 12 for borders."""
    h, w = img.shape[:2]
    if c.get("box"):
        med = median_rgb(crop(img, c["box"]))
        where = "box"
    else:
        m = c.get("margin", 0.02)
        mh, mw = max(2, int(h * m)), max(2, int(w * m))
        strips = [img[:mh, :], img[-mh:, :], img[:, :mw], img[:, -mw:]]
        med = median_rgb(np.concatenate([s.reshape(-1, 3) for s in strips]))
        where = "border median"
    exp = resolve(c["expect"], tokens)
    tol = c.get("tol", 6)
    d = min(maxdiff(med, e) for e in exp)
    st = "PASS" if d <= tol else ("WARN" if d <= 2 * tol else "FAIL")
    return st, "stage (%s) %s vs %s: max channel difference %.0f (tol %d)" % (where, rgb2hex(med), c["expect"], d, tol)


def check_swatch(img, c, tokens):
    med = median_rgb(crop(img, c["box"]))
    exp = resolve(c["expect"], tokens)
    tol = c.get("tol", 10)
    d = min(maxdiff(med, e) for e in exp)
    st = "PASS" if d <= tol else ("WARN" if d <= 2 * tol else "FAIL")
    return st, "swatch %s vs %s: max channel difference %.0f (tol %d)" % (rgb2hex(med), c["expect"], d, tol)


def check_contrast(img, c, tokens):
    px = crop(img, c["box"]).reshape(-1, 3).astype(float)
    bg = np.median(px, axis=0)
    l = lum(px)
    bgl = float(lum(bg))
    ink = px[np.argmin(l)] if bgl > 0.4 else px[np.argmax(l)]
    # robust: use the 1st / 99th percentile luminance pixel so a single stray pixel cannot decide
    idx = np.argsort(l)
    ink = px[idx[max(0, int(len(idx) * 0.01))]] if bgl > 0.4 else px[idx[min(len(idx) - 1, int(len(idx) * 0.99))]]
    r = wcag(ink, bg)
    mn = c.get("min", 7.0)
    st = "PASS" if r >= mn else ("WARN" if r >= mn * 0.8 else "FAIL")
    return st, "contrast ink %s on %s = %.2f:1 (min %.1f)" % (rgb2hex(ink), rgb2hex(bg), r, mn)


def check_ramp(img, c, tokens):
    x0, y0 = pt_px(img, c["p0"])
    x1, y1 = pt_px(img, c["p1"])
    n = max(len(c.get("expect", [])), 6)
    vals = []
    for t in np.linspace(0, 1, n):
        x, y = int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t))
        x, y = min(max(x, 1), img.shape[1] - 2), min(max(y, 1), img.shape[0] - 2)
        vals.append(median_rgb(img[y - 1:y + 2, x - 1:x + 2]))
    lums = [float(lum(v)) for v in vals]
    mono = all(lums[i + 1] >= lums[i] - 0.01 for i in range(len(lums) - 1))
    halo = max(chroma(v) for v in vals)
    maxc = c.get("max_chroma", 14)
    msg = "ramp %s" % " -> ".join(rgb2hex(v) for v in vals)
    st = "PASS"
    if not mono:
        st = "FAIL"
        msg += " | not monotonic (a shadow must lighten away from the object)"
    if halo > maxc:
        st = "FAIL"
        msg += " | coloured halo: chroma %.0f > %d (shadows are neutral transparent dark layers)" % (halo, maxc)
    exp = c.get("expect")
    if exp and st == "PASS":
        tol = c.get("tol", 18)
        pos = np.linspace(0, n - 1, len(exp)).round().astype(int)
        devs = [maxdiff(vals[p], hex2rgb(e)) for p, e in zip(pos, exp)]
        if max(devs) > tol * 2:
            st = "FAIL"
        elif max(devs) > tol:
            st = "WARN"
        msg += " | vs expected ramp: worst channel difference %.0f (tol %d)" % (max(devs), tol)
    return st, msg


def orange_mask(img):
    f = img.astype(float) / 255.0
    mx, mn = f.max(axis=2), f.min(axis=2)
    d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    hue = np.zeros_like(mx)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    m1 = (mx == r) & (d > 0)
    hue[m1] = (60 * ((g - b)[m1] / d[m1])) % 360
    return (hue >= 8) & (hue <= 42) & (s >= 0.35) & (mx >= 0.45)


def check_orange(img, c, tokens):
    a = crop(img, c["box"]) if c.get("box") else img
    share = float(orange_mask(a).mean())
    mx = c.get("max", 0.15)
    st = "PASS" if share <= mx else ("WARN" if share <= mx * 1.5 else "FAIL")
    return st, "orange / terracotta pixels %.1f %% of the %s (max %.0f %%): no global orange tint" % (share * 100, "box" if c.get("box") else "frame", mx * 100)


def check_accent_share(img, c, tokens):
    a = crop(img, c["box"]) if c.get("box") else img
    cols = []
    for sp in c["tokens"]:
        cols += resolve(sp, tokens)
    tol = c.get("tol", 28)
    px = a.reshape(-1, 3).astype(float)
    m = np.zeros(len(px), dtype=bool)
    for col in cols:
        m |= np.abs(px - np.asarray(col, dtype=float)).max(axis=1) <= tol
    share = float(m.mean())
    mx = c.get("max", 0.06)
    st = "PASS" if share <= mx else ("WARN" if share <= mx * 1.5 else "FAIL")
    return st, "accent pixels (%s) %.1f %% of the %s (max %.0f %%): a highlight never floods a frame" % (", ".join(c["tokens"]), share * 100, "box" if c.get("box") else "frame", mx * 100)


def check_keyline(img, c, tokens):
    a = crop(img, c["box"]).astype(float)
    mask = np.zeros(a.shape[:2], dtype=bool)
    for t in TURMERIC:
        mask |= np.max(np.abs(a - hex2rgb(t)), axis=2) <= c.get("tol", 26)
    n = int(mask.sum())
    if n < c.get("min_pixels", 40):
        return "WARN", "keyline: no deep-turmeric highlight pixels found in the box (%d)" % n
    ring = dilate(mask, 3) & ~dilate(mask, 1)
    if int(ring.sum()) == 0:
        return "WARN", "keyline: no ring pixels around the highlight"
    ringpx = a[ring]
    backdrop = np.median(ringpx, axis=0)
    ink = float((np.max(np.abs(ringpx - hex2rgb(INK)), axis=1) <= 40).mean())
    # backdrop = the median of the ring unless an ink keyline dominates it: then take the outer ring (4-6 px)
    outer = dilate(mask, 6) & ~dilate(mask, 4)
    back = np.median(a[outer], axis=0) if int(outer.sum()) else backdrop
    r = wcag(hex2rgb(TURMERIC[0]), back)
    mn = c.get("min_light_contrast", 3.0)
    if r >= mn:
        return "PASS", "keyline: turmeric on its backdrop %s = %.2f:1 (>= %.1f): a plain ring is readable" % (rgb2hex(back), r, mn)
    if ink >= 0.25:
        return "PASS", "keyline: turmeric on a light backdrop %s is %.2f:1 but %.0f %% of its ring is ink #111114: keyline present" % (rgb2hex(back), r, ink * 100)
    return "FAIL", "keyline: turmeric on a light backdrop %s is only %.2f:1 and the ring has %.0f %% ink: add a 2 px #111114 keyline or a dark scrim" % (rgb2hex(back), r, ink * 100)


def check_palette(img, c, tokens):
    tol = c.get("tol", 24)
    ms = c.get("min_share", 0.02) * 100
    off = []
    for rgb, share in clusters(img):
        if share < ms:
            continue
        name, d = nearest(rgb, tokens)
        if d > tol:
            off.append("%s %.1f %% (nearest %s, distance %.0f)" % (rgb2hex(rgb), share, name, d))
    if not off:
        return "PASS", "palette: every cluster of at least %.0f %% has a palette token within %d" % (ms, tol)
    st = "FAIL" if c.get("strict") else "WARN"
    return st, "palette: clusters with no token within %d (may be local content colours: UI, imagery, brand marks): %s" % (tol, "; ".join(off))


CHECKS = {"stage": check_stage, "swatch": check_swatch, "contrast": check_contrast, "ramp": check_ramp, "orange_share": check_orange, "accent_share": check_accent_share, "keyline": check_keyline, "palette": check_palette}


# ----------------------------------------------------------------------------- run
def get_frame(scene, args):
    if "frame" in scene:
        p = scene["frame"]
        if not os.path.isabs(p) and args.frames:
            p = os.path.join(args.frames, p)
        return np.array(Image.open(p).convert("RGB"))
    if "time" in scene:
        if not args.video:
            raise SystemExit("scene %r has a time but no --video was given" % scene.get("name"))
        tmp = os.path.join(tempfile.mkdtemp(), "f.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(scene["time"]), "-i", args.video, "-frames:v", "1", tmp], check=True)
        return np.array(Image.open(tmp).convert("RGB"))
    raise SystemExit("scene %r needs `frame` or `time`" % scene.get("name"))


def run_manifest(args, tokens):
    man = json.load(open(args.manifest, encoding="utf-8"))
    report, rc = [], 0
    for sc in man["scenes"]:
        img = get_frame(sc, args)
        print("== %s  (%dx%d)" % (sc.get("name", "?"), img.shape[1], img.shape[0]))
        for c in sc.get("checks", []):
            try:
                st, msg = CHECKS[c["type"]](img, c, tokens)
            except Exception as e:     # a malformed check must not pass silently
                st, msg = "FAIL", "check %r could not run: %s" % (c.get("type"), e)
            print("  %-4s %s" % (st, msg))
            report.append({"scene": sc.get("name"), "check": c.get("type"), "status": st, "message": msg})
            if st == "FAIL":
                rc = 1
    if args.out:
        json.dump(report, open(args.out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    n = {k: sum(1 for r in report if r["status"] == k) for k in ("PASS", "WARN", "FAIL")}
    print("color-gate: %d PASS, %d WARN, %d FAIL" % (n["PASS"], n["WARN"], n["FAIL"]))
    return rc


def run_report(paths, tokens):
    for p in paths:
        img = np.array(Image.open(p).convert("RGB"))
        print("== %s (%dx%d): top clusters (8-level bins, median RGB, share)" % (p, img.shape[1], img.shape[0]))
        for rgb, share in clusters(img, top=8):
            name, d = nearest(rgb, tokens)
            print("   %s  %5.1f %%   nearest token %s (distance %.0f)" % (rgb2hex(rgb), share, name, d))
    return 0


# ----------------------------------------------------------------------------- selftest on synthetic frames
def selftest(tokens):
    ok = bad = 0

    def expect(name, got, want):
        nonlocal ok, bad
        good = got == want
        print(("PASS  " if good else "FAIL  ") + name + ("" if good else " (expected %s, got %s)" % (want, got)))
        ok, bad = ok + int(good), bad + int(not good)

    W, H = 640, 360
    stage = hex2rgb("#F5F5F7")

    def base(color=stage):
        return Image.new("RGB", (W, H), tuple(int(v) for v in color))

    # frame A: AiTechApp stage with a paper card and a TRANSPARENT dark shadow (neutral, falling off to the stage)
    im = base()
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rectangle([180, 100, 460, 250], fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    im.paste(Image.new("RGB", (W, H), (0, 0, 0)), (6, 12), sh)
    ImageDraw.Draw(im).rectangle([180, 100, 460, 250], fill=(230, 222, 201))
    A = np.array(im)
    expect("stage: border median of the approved stage passes", check_stage(A, {"expect": "aitechapp_overrides.studio_stage", "tol": 6}, tokens)[0], "PASS")
    expect("stage: a frame graded orange fails", check_stage(np.array(base(hex2rgb("#F0C8A8"))), {"expect": "aitechapp_overrides.studio_stage", "tol": 6}, tokens)[0], "FAIL")
    expect("stage: a clean box of stage passes with the default tolerance", check_stage(A, {"expect": "aitechapp_overrides.studio_stage", "box": [5, 5, 100, 60], "tol": 6}, tokens)[0], "PASS")
    expect("swatch: paper card matches #E6DEC9", check_swatch(A, {"box": [200, 120, 80, 60], "expect": "reference.paper.card_a", "tol": 6}, tokens)[0], "PASS")
    expect("ramp: neutral transparent shadow lightens outward and has no halo", check_ramp(A, {"p0": [300, 255], "p1": [300, 320], "max_chroma": 14}, tokens)[0], "PASS")
    # frame B: a coloured opaque halo instead of a neutral shadow
    im = base()
    ImageDraw.Draw(im).rectangle([170, 90, 470, 262], fill=(190, 120, 90))
    ImageDraw.Draw(im).rectangle([180, 100, 460, 250], fill=(230, 222, 201))
    B = np.array(im)
    expect("ramp: an opaque coloured halo fails", check_ramp(B, {"p0": [300, 252], "p1": [300, 258], "max_chroma": 14}, tokens)[0], "FAIL")
    # contrast
    im = base()
    d = ImageDraw.Draw(im)
    d.rectangle([40, 40, 300, 90], fill=(245, 245, 247))
    d.rectangle([50, 52, 280, 78], fill=(17, 17, 20))
    C = np.array(im)
    expect("contrast: ink on the light stage is >= 7:1", check_contrast(C, {"box": [40, 40, 260, 50], "min": 7.0}, tokens)[0], "PASS")
    im = base()
    d = ImageDraw.Draw(im)
    d.rectangle([50, 52, 280, 78], fill=(200, 200, 205))
    expect("contrast: faint grey text fails 7:1", check_contrast(np.array(im), {"box": [40, 40, 260, 50], "min": 7.0}, tokens)[0], "FAIL")
    # orange share
    im = base()
    ImageDraw.Draw(im).ellipse([20, 20, 120, 120], fill=(215, 118, 86))
    expect("orange_share: one terracotta motif is fine", check_orange(np.array(im), {"max": 0.15}, tokens)[0], "PASS")
    expect("orange_share: a frame mostly terracotta fails", check_orange(np.array(base(hex2rgb("#D77656"))), {"max": 0.15}, tokens)[0], "FAIL")
    # turmeric keyline on light vs dark
    def ring(bg, keyline):
        im = Image.new("RGB", (W, H), bg)
        d = ImageDraw.Draw(im)
        if keyline:
            d.ellipse([240, 110, 400, 270], outline=(17, 17, 20), width=9)
        d.ellipse([245, 115, 395, 265], outline=(229, 165, 0), width=5)
        return np.array(im)
    box = [220, 90, 200, 200]
    expect("keyline: turmeric alone on the cream sheet fails", check_keyline(ring((251, 243, 228), False), {"box": box}, tokens)[0], "FAIL")
    expect("keyline: turmeric with an ink keyline on the cream sheet passes", check_keyline(ring((251, 243, 228), True), {"box": box}, tokens)[0], "PASS")
    expect("keyline: turmeric ring on a dark PixelLab panel passes", check_keyline(ring((27, 27, 27), False), {"box": box}, tokens)[0], "PASS")
    # palette
    expect("palette: the stage + paper card frame has no off-palette cluster", check_palette(A, {}, tokens)[0], "PASS")
    im = base()
    ImageDraw.Draw(im).rectangle([0, 0, 640, 200], fill=(40, 200, 90))
    expect("palette: a large saturated green field is flagged", check_palette(np.array(im), {}, tokens)[0], "WARN")
    expect("palette: strict mode turns that into a FAIL", check_palette(np.array(im), {"strict": True}, tokens)[0], "FAIL")
    # Kumkum / leather red: shapes small, text only in the 7:1 shade, never a flood
    RED = ["aitechapp_overrides.kumkum_leather_red"]
    im = base()
    d = ImageDraw.Draw(im)
    d.line([300, 120, 340, 160], fill=(182, 11, 21), width=8)
    d.line([340, 120, 300, 160], fill=(182, 11, 21), width=8)
    expect("accent_share: a small red cross-out stroke is fine", check_accent_share(np.array(im), {"tokens": RED, "max": 0.06}, tokens)[0], "PASS")
    expect("accent_share: a frame flooded with leather red fails", check_accent_share(np.array(base(hex2rgb("#B60B15"))), {"tokens": RED, "max": 0.06}, tokens)[0], "FAIL")
    def redtext(hexcol):
        im = base()
        d = ImageDraw.Draw(im)
        d.rectangle([40, 40, 300, 90], fill=(244, 244, 244))
        d.rectangle([50, 52, 280, 78], fill=tuple(int(v) for v in hex2rgb(hexcol)))
        return np.array(im)
    expect("contrast: red text in the 7:1 shade #A60913 passes on the stage", check_contrast(redtext("#A60913"), {"box": [40, 40, 260, 50], "min": 7.0}, tokens)[0], "PASS")
    expect("contrast: red text in the plain #B60B15 (6.26:1) does not pass 7:1", check_contrast(redtext("#B60B15"), {"box": [40, 40, 260, 50], "min": 7.0}, tokens)[0], "WARN")
    expect("tokens: Kumkum / leather red is an AiTechApp override with both owner hexes", "aitechapp_overrides.kumkum_leather_red" in tokens and any(maxdiff(c, hex2rgb("#C81D25")) < 2 for c in tokens.get("aitechapp_overrides.kumkum_leather_red", [])) and not any(k.startswith("reference.") and any(maxdiff(c, hex2rgb("#C81D25")) < 2 for c in v) for k, v in tokens.items()), True)
    expect("tokens: deep turmeric is an AiTechApp override, not a reference colour", "aitechapp_overrides.deep_turmeric" in tokens and not any(k.startswith("reference.") and any(maxdiff(c, hex2rgb("#E5A500")) < 2 for c in v) for k, v in tokens.items()), True)
    print("color-gate selftest: %d passed, %d failed" % (ok, bad))
    return 0 if bad == 0 else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--report", nargs="+")
    ap.add_argument("--manifest")
    ap.add_argument("--video")
    ap.add_argument("--frames")
    ap.add_argument("--out")
    ap.add_argument("--roles", default=ROLES)
    a = ap.parse_args()
    tokens = load_tokens(a.roles)
    if a.selftest:
        sys.exit(selftest(tokens))
    if a.report:
        sys.exit(run_report(a.report, tokens))
    if a.manifest:
        sys.exit(run_manifest(a, tokens))
    ap.print_help()
    sys.exit(2)


if __name__ == "__main__":
    main()
