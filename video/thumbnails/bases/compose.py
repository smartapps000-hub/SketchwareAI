"""Part 1 base images, step 2 of 2: puts the falling icons BETWEEN the background and the product, then the logo on top.
Usage: LAYERS=1 node thumbnails/render.mjs thumbnails/bases <work dir>   (writes <name>_bg@2x.png + <name>_fg@2x.png)
       python3 compose.py <work dir> <out dir>
 - blue + green PixelLab icons fall from the top edge in the BACKGROUND: flat, translucent (they merge with the background),
   strictly vertical motion blur (ghost trail above, speed streaks, a smeared trailing edge), no shadow, no glow, no 3D;
   the product (sheets / Chitti / phone) is drawn over them, so an icon never lands on an element, it slides behind it
 - the AiTechApp channel logo stays sharp, top-left inside the 6 % margin
 - exports 1280x720 PNG + JPG (Lanczos from 2x)
PixelLab icons are third-party app logos shown nominatively (what the tutorial is about)."""
import sys, pathlib, random
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

S = 2
W, H = 1280 * S, 720 * S
ROOT = pathlib.Path(__file__).resolve().parents[2]
BLUE = ROOT / "public/assets/brands/pixellab_original_logo.png"
GREEN = ROOT / "public/assets/brands/Green_Pixellab_logo_hires.png"
LOGO = ROOT / "public/brand/aitechapp_logo.png"

def square_icon(path, d):
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    # the source PNGs carry a white-matted anti-aliasing fringe (e.g. alpha 140, colour 158,200,240 on the blue icon's rim): erode it, then re-soften
    im.putalpha(im.getchannel("A").filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(1.0)))
    # resize in premultiplied space (RGBa): resizing straight RGBA smears the transparent border's colour into a light ring
    return im.convert("RGBa").resize((d, d), Image.LANCZOS).convert("RGBA")

def premult(im):
    a = np.asarray(im.convert("RGBA"), dtype=np.float32) / 255.0
    a[..., :3] *= a[..., 3:4]
    return a

def over_into(canvas, patch, x, y):
    """canvas, patch: premultiplied float arrays; patch top-left at (x, y); clipped."""
    ph, pw = patch.shape[:2]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + pw, canvas.shape[1]), min(y + ph, canvas.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    src = patch[y0 - y:y1 - y, x0 - x:x1 - x]
    dst = canvas[y0:y1, x0:x1]
    canvas[y0:y1, x0:x1] = src + dst * (1.0 - src[..., 3:4])

def blur_arr(a, r):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), "RGBA")
    im = im.filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, dtype=np.float32) / 255.0

def shadow_layer(size, shapes, rgba=(0, 0, 0)):
    """shapes: list of (kind, bbox, alpha, blur). Returns premultiplied float array of size (w,h)."""
    out = np.zeros((size[1], size[0], 4), np.float32)
    for kind, bbox, alpha, blur in shapes:
        m = Image.new("L", size, 0)
        ImageDraw.Draw(m).ellipse(bbox, fill=int(255 * alpha))
        m = m.filter(ImageFilter.GaussianBlur(blur))
        a = np.asarray(m, dtype=np.float32) / 255.0
        lay = np.zeros_like(out)
        lay[..., 3] = a
        out = lay + out * (1 - a[..., None])
    return out

def falling_icon(canvas, path, cx, cy, d, tilt, trail, streak_rgb, opacity=0.6, seed=1):
    """cx, cy, d, trail in 1x pixels; the icon's centre sits at (cx, cy); it moves DOWN, so the smear is above it.
    Flat: no shadow, no glow. Everything is scaled by `opacity` so the icon merges with the background."""
    rnd = random.Random(seed)
    cx, cy, d, trail = cx * S, cy * S, d * S, trail * S
    ic = square_icon(path, d).convert("RGBa").rotate(tilt, resample=Image.BICUBIC, expand=True).convert("RGBA")
    w, h = ic.size
    r = d / 2
    pad = int(.3 * w)
    PH, PW = h + trail + 2 * pad, w + 2 * pad
    obj = premult(ic)
    # 1) ghost trail: shifted copies, weights fall off with distance, normalised to a 0.8 peak, softened sideways a little (it spreads)
    acc = np.zeros((PH, PW, 4), np.float32)
    N = max(10, trail // (3 * S))
    for i in range(N):
        t = trail * i / (N - 1)
        wgt = (1.0 - i / (N - 1)) ** 1.35
        y = pad + trail - int(round(t))
        acc[y:y + h, pad:pad + w] += obj * wgt
    acc *= 0.80 / max(acc[..., 3].max(), 1e-6)
    acc = blur_arr(np.clip(acc, 0, 1), 2.0 * S)
    # 2) speed streaks (thin vertical lines above the icon, fading upward)
    st = np.zeros((PH, PW, 4), np.float32)
    icx = pad + w / 2
    sr, sg, sb = streak_rgb
    for k in range(16):
        fx = rnd.uniform(-.46, .46)
        x = int(icx + fx * d)
        lw = int(rnd.uniform(1.6, 4.2) * S)
        edge = np.sqrt(max(r * r - (fx * d) ** 2, 0.0))
        y_start = int(pad + trail + h / 2 - edge)           # starts exactly on the rim
        ln = int(rnd.uniform(.40, 1.0) * (trail + .45 * d))
        a0 = rnd.uniform(.30, .55)
        for yy in range(max(y_start - ln, 0), y_start):
            f = (y_start - yy) / ln
            a = a0 * (1 - f) * min(1.0, (y_start - yy) / (0.14 * ln + 1))   # 0 at the rim, so no bright band where the lines start
            st[yy, x:x + lw, :3] = np.array([sr, sg, sb]) * a
            st[yy, x:x + lw, 3] = a
    st = blur_arr(st, 1.2 * S)
    # 3) the object: vertically smeared copy + a body whose trailing (top) edge fades, leading (bottom) edge is clean
    soft = np.zeros_like(acc)
    soft[pad + trail:pad + trail + h, pad:pad + w] = obj
    sacc = np.zeros_like(soft)
    K = 14
    for k in range(K):
        sacc[:PH - 2 * S * k] += soft[2 * S * k:]
    sa = np.clip(sacc[..., 3:4] / K * 1.5, 0, 1)                      # boost the alpha only: scaling the premultiplied colour too made the smear lighter than the icon
    soft = np.concatenate([sacc[..., :3] / np.maximum(sacc[..., 3:4], 1e-6) * sa, sa], axis=2)
    patch = st + acc * (1 - st[..., 3:4])
    patch = soft * 0.85 + patch * (1 - soft[..., 3:4] * 0.85)
    ramp = np.clip(0.80 + 0.20 * np.arange(h, dtype=np.float32) / (0.4 * h), 0.80, 1.0)[:, None, None]   # plain body: only a hint of fade at the trailing edge
    crisp = np.zeros_like(acc)
    crisp[pad + trail:pad + trail + h, pad:pad + w] = obj * ramp
    patch = crisp + patch * (1 - crisp[..., 3:4])
    patch *= opacity                                         # merge with the background
    over_into(canvas, patch, int(cx - PW / 2), int(cy - (pad + trail + h / 2)))

def logo(canvas, d=92, x=77, y=26):
    im = Image.open(LOGO).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width - s) // 2 + s, (im.height - s) // 2 + s)).convert("RGBa").resize((d * S, d * S), Image.LANCZOS).convert("RGBA")
    X, Y = x * S, y * S
    sh = shadow_layer((W, H), [("e", (X + 2 * S, Y + 5 * S, X + d * S - 2 * S, Y + d * S + 3 * S), .42, 5 * S)])
    over_into(canvas, sh, 0, 0)
    ring = Image.new("RGBA", (d * S + 2 * S, d * S + 2 * S), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((0, 0, ring.width - 1, ring.height - 1), outline=(255, 255, 255, 150), width=2 * S)
    over_into(canvas, premult(ring), X - 1 * S, Y - 1 * S)
    over_into(canvas, premult(im), X, Y)       # untouched pixels: sharp

# icon centres / sizes in 1x pixels (canvas 1280x720). Each icon sits in the background just above or beside the product; its lower part
# may slide behind a sheet / the phone (the product is drawn over it). Staggered heights and trail lengths: they fall one by one.
BASES = {
    "v1_base_fan": dict(
        blue=dict(cx=842, cy=186, d=140, tilt=-11, trail=160, opacity=0.62),
        green=dict(cx=1130, cy=208, d=124, tilt=9, trail=215, opacity=0.70)),
    "v2_base_chitti": dict(
        blue=dict(cx=808, cy=142, d=130, tilt=-10, trail=118, opacity=0.62),
        green=dict(cx=1104, cy=112, d=118, tilt=8, trail=96, opacity=0.78)),
    "v3_base_shopname": dict(
        blue=dict(cx=790, cy=226, d=140, tilt=-10, trail=200, opacity=0.72),
        green=dict(cx=1096, cy=84, d=120, tilt=9, trail=100, opacity=0.82)),
}

def main(src, out):
    src, out = pathlib.Path(src), pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    for name, cfg in BASES.items():
        bg = Image.open(src / f"{name}_bg@2x.png").convert("RGB")
        fg = Image.open(src / f"{name}_fg@2x.png").convert("RGBA")
        assert bg.size == (W, H) and fg.size == (W, H), (bg.size, fg.size)
        arr = np.asarray(bg, dtype=np.float32) / 255.0
        canvas = np.dstack([arr, np.ones((H, W), np.float32)])
        falling_icon(canvas, BLUE, **cfg["blue"], streak_rgb=(0.30, 0.60, 0.92), seed=3)
        falling_icon(canvas, GREEN, **cfg["green"], streak_rgb=(0.32, 0.80, 0.22), seed=7)
        over_into(canvas, premult(fg), 0, 0)          # the product on top of the icons
        logo(canvas)
        final = Image.fromarray((np.clip(canvas[..., :3], 0, 1) * 255 + .5).astype(np.uint8), "RGB").resize((1280, 720), Image.LANCZOS)
        final.save(out / f"{name}.png", optimize=True)
        final.save(out / f"{name}.jpg", quality=93, optimize=True, progressive=True, subsampling=0)
        print("composed", name)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
