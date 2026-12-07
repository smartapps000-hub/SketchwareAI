"""Part 2 thumbnail pre-export QA (owner's "Clean High-CTR Typography" override, 7 Dec 2026).
Usage: python3 qa_part2.py <text-free base.png> <generated thumbnail.png> [--preview <out.png>]
Exit code 0 = every measurable check passed, 1 = at least one failed (reject and revise).
Measured here: size, product zone unchanged and no colour cast, exactly one #FFE600 rectangle with black text, nothing crossing
x = 50 %, no orange / amber glow in the text zone, darkest text vs the background at 160x90. NOT measurable (look at the preview
and the zoomed image): Telugu conjuncts and vowel signs, "no heavy outline" (a thin dark rim cannot be told from the letter),
visual hierarchy, a clean Photoshop-style edge. Image models regenerate the whole picture, so the product zone is compared with
tolerance (a re-encode passes, a recoloured or moved product fails); where it fails, paste the model's text zone onto the
untouched base."""
import sys
import numpy as np
from PIL import Image

W, H = 1280, 720
TEXT_RIGHT = 0.50          # typography lives in x 6-50 %
PRODUCT_LEFT = 0.54        # product / background fidelity is judged from here (a small gutter after the text zone)
YELLOW = np.array([255, 230, 0], dtype=np.float32)


def load(path):
    im = Image.open(path).convert("RGB")
    if abs(im.width / im.height - 16 / 9) > 0.01:
        raise SystemExit("FAIL aspect: %dx%d is not 16:9" % im.size)
    return im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im


def lum(a):
    c = a.astype(np.float32) / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def components(mask):
    """4-connected components of a boolean mask (no scipy): returns a list of (area, (x0, y0, x1, y1))."""
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    out = []
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not seen[y, x]:
                stack = [(y, x)]
                seen[y, x] = True
                n, x0, y0, x1, y1 = 0, x, y, x, y
                while stack:
                    cy, cx = stack.pop()
                    n += 1
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            stack.append((ny, nx))
                out.append((n, (x0, y0, x1, y1)))
    return out


def hsv(a):
    c = a.astype(np.float32) / 255.0
    mx, mn = c.max(-1), c.min(-1)
    d = mx - mn + 1e-6
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    preview = sys.argv[sys.argv.index("--preview") + 1] if "--preview" in sys.argv else None
    if preview and preview in args:
        args.remove(preview)
    base, gen = np.asarray(load(args[0])), np.asarray(load(args[1]))
    results = []

    def check(name, ok, detail):
        results.append(ok)
        print(("PASS " if ok else "FAIL ") + name + ": " + detail)

    xt, xp = int(W * TEXT_RIGHT), int(W * PRODUCT_LEFT)

    # 1. product zone: same picture, same colours (tolerant of an image model's re-encode)
    pb, pg = base[:, xp:].astype(np.float32), gen[:, xp:].astype(np.float32)
    sb, sg = np.asarray(Image.fromarray(base[:, xp:]).resize((100, 90), Image.BOX), np.float32), np.asarray(
        Image.fromarray(gen[:, xp:]).resize((100, 90), Image.BOX), np.float32)
    mad = float(np.abs(sb - sg).mean())
    corr = float(np.corrcoef(lum(sb.astype(np.uint8)).ravel(), lum(sg.astype(np.uint8)).ravel())[0, 1])
    cast = (pg.reshape(-1, 3).mean(0) - pb.reshape(-1, 3).mean(0))
    check("product zone unchanged", mad <= 8 and corr >= 0.97, "mean diff %.1f/255 (<= 8), luminance correlation %.3f (>= 0.97)" % (mad, corr))
    check("product colours accurate (no cast)", float(np.abs(cast).max()) <= 6, "mean RGB shift %s (each <= 6)" % [round(float(v), 1) for v in cast])

    # 2. the text zone background keeps the base's lighting (no warm yellow cast)
    zl, zb = gen[:, :xt].reshape(-1, 3), base[:, :xt].reshape(-1, 3)
    shift = np.median(zl, 0) - np.median(zb, 0)
    check("text zone lighting", float(np.abs(shift).max()) <= 10, "median background shift %s (each <= 10)" % [round(float(v), 1) for v in shift])

    # 3. no orange / amber glow around the letters (the one highlight is #FFE600, hue about 54, not 15-40)
    z = gen[:, :xt]
    h, s, v = hsv(z)
    glow = float(((h >= 12) & (h <= 40) & (s > 0.45) & (v > 0.55)).mean())
    check("no orange glow / warm halo", glow <= 0.003, "%.2f %% of the text zone is orange-amber (<= 0.30 %%)" % (glow * 100))

    # 4. exactly one clean #FFE600 rectangle, black text inside, nothing yellow elsewhere
    d = np.abs(z.astype(np.float32) - YELLOW).max(-1)
    ym = (d <= 45)[::3, ::3]
    comps = [c for c in components(ym) if c[0] >= 120]
    ok = len(comps) == 1
    detail = "%d yellow region(s) of real size (need exactly 1)" % len(comps)
    if comps:
        _, (x0, y0, x1, y1) = comps[0]
        area = (x1 - x0 + 1) * (y1 - y0 + 1)
        box = z[y0 * 3:(y1 + 1) * 3, x0 * 3:(x1 + 1) * 3]
        yfill = float((np.abs(box.astype(np.float32) - YELLOW).max(-1) <= 45).mean())
        black = float((box.max(-1) <= 60).mean())
        rect = comps[0][0] / area >= 0.55 and yfill >= 0.45
        detail += "; box %d,%d-%d,%d px, yellow %.0f %%, black text %.1f %%" % (x0 * 3, y0 * 3, x1 * 3, y1 * 3, yfill * 100, black * 100)
        ok = ok and rect and black >= 0.04
        if not rect:
            detail += " (not a solid rectangle)"
        if black < 0.04:
            detail += " (no black text inside)"
    check("exactly one hook highlight", ok, detail)

    # 5. nothing of the typography crosses x = 50 % (compare the gutter with the base)
    gut = np.abs(gen[:, xt:xp].astype(np.float32) - base[:, xt:xp].astype(np.float32))
    dark_or_yellow = float(((gen[:, xt:xp].max(-1) <= 70) | (np.abs(gen[:, xt:xp].astype(np.float32) - YELLOW).max(-1) <= 45)).mean())
    base_dark = float(((base[:, xt:xp].max(-1) <= 70) | (np.abs(base[:, xt:xp].astype(np.float32) - YELLOW).max(-1) <= 45)).mean())
    check("no text / product collision", dark_or_yellow - base_dark <= 0.004 and float(gut.mean()) <= 10,
          "new dark / yellow pixels in the 50-54 %% gutter %.2f %% (<= 0.40 %%), mean diff %.1f" % ((dark_or_yellow - base_dark) * 100, float(gut.mean())))

    # 6. readable at 160x90: the darkest text against the background
    small = np.asarray(Image.fromarray(gen).resize((160, 90), Image.BOX))[:, : int(160 * TEXT_RIGHT)]
    l = lum(small)
    bg, ink = float(np.median(l)), float(np.percentile(l, 1.5))
    ratio = (max(bg, ink) + 0.05) / (min(bg, ink) + 0.05)
    check("readable at 160x90", ratio >= 7, "darkest 1.5 %% vs median background contrast %.1f:1 (>= 7)" % ratio)

    if preview:
        Image.fromarray(gen).resize((160, 90), Image.BOX).resize((640, 360), Image.NEAREST).save(preview)
        print("preview (160x90 shown at 4x): " + preview)
    print("MANUAL: Telugu conjuncts / vowel signs zoomed in; no heavy outline; hierarchy; clean Photoshop-style edges.")
    ok_all = all(results)
    print("RESULT: " + ("PASS (then the manual items)" if ok_all else "REJECT and revise"))
    sys.exit(0 if ok_all else 1)


main()
