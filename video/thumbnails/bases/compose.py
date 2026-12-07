"""Part 1 base images, step 2 of 2: adds the three logos to the text-free 2x renders from render.mjs.
Usage: python3 compose.py <dir with v1_base_fan@2x.png ...> <out dir>
 - AiTechApp channel logo, sharp, top-left inside the 6 % margin (never blurred, never shadowed by a trail)
 - blue + green PixelLab icons falling from the top edge into the right zone, strictly vertical motion blur
   (downward-moving object: ghost trail above it, speed streaks, a crisp leading edge), contact + ground shadows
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
    return im.resize((d, d), Image.LANCZOS)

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

def falling_icon(canvas, path, cx, cy, d, tilt, trail, streak_rgb, glow=None, seed=1):
    """cx, cy, d, trail in 1x pixels; the icon's centre sits at (cx, cy); it moves DOWN, so the smear is above it."""
    rnd = random.Random(seed)
    cx, cy, d, trail = cx * S, cy * S, d * S, trail * S
    ic = square_icon(path, d).rotate(tilt, resample=Image.BICUBIC, expand=True)
    w, h = ic.size
    r = d / 2

    # ---- shadows first (under everything of this icon) ----
    sh = shadow_layer((W, H), [
        ("e", (cx - r * .98 + .12 * d, cy - r * .98 + .22 * d, cx + r * .98 + .12 * d, cy + r * .98 + .22 * d), .55, .12 * d),   # contact / drop
        ("e", (cx - .62 * d + .20 * d, cy + .82 * d, cx + .62 * d + .20 * d, cy + 1.14 * d), .50, .15 * d),                     # ground
    ])
    over_into(canvas, sh, 0, 0)
    if glow:
        gr, gg, gb, ga = glow
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).ellipse((cx - r * 1.12, cy - r * 1.12, cx + r * 1.12, cy + r * 1.12), fill=int(255 * ga))
        m = m.filter(ImageFilter.GaussianBlur(.17 * d))
        a = np.asarray(m, dtype=np.float32) / 255.0
        lay = np.zeros((H, W, 4), np.float32)
        lay[..., 0], lay[..., 1], lay[..., 2], lay[..., 3] = gr * a, gg * a, gb * a, a
        over_into(canvas, lay, 0, 0)

    # ---- patch geometry: icon bottom-aligned, trail above ----
    pad = int(.3 * w)
    PH, PW = h + trail + 2 * pad, w + 2 * pad
    obj = premult(ic)
    # 1) ghost trail: shifted copies, weights fall off with distance, normalised to a 0.6 peak
    acc = np.zeros((PH, PW, 4), np.float32)
    N = max(10, trail // (3 * S))
    for i in range(N):
        t = trail * i / (N - 1)
        wgt = (1.0 - i / (N - 1)) ** 1.35
        y = pad + trail - int(round(t))
        acc[y:y + h, pad:pad + w] += obj * wgt
    peak = acc[..., 3].max()
    acc *= 0.80 / max(peak, 1e-6)
    acc = np.clip(acc, 0, 1)
    # 2) speed streaks (thin vertical lines above the icon, fading upward)
    st = np.zeros((PH, PW, 4), np.float32)
    top_y = pad + trail                       # y of the icon patch's top edge
    icx = pad + w / 2
    sr, sg, sb = streak_rgb
    for k in range(16):
        fx = rnd.uniform(-.46, .46)           # across the icon's width
        x = int(icx + fx * d)
        lw = int(rnd.uniform(1.6, 4.2) * S)
        edge = np.sqrt(max(r * r - (fx * d) ** 2, 0.0))   # circle height at this x: line starts at the rim
        y_start = int(pad + trail + h / 2 - edge + .12 * d)
        ln = int(rnd.uniform(.40, 1.0) * (trail + .45 * d))
        a0 = rnd.uniform(.35, .6)
        for yy in range(max(y_start - ln, 0), y_start):
            f = (y_start - yy) / ln
            st[yy, x:x + lw, 0] = sr * a0 * (1 - f)
            st[yy, x:x + lw, 1] = sg * a0 * (1 - f)
            st[yy, x:x + lw, 2] = sb * a0 * (1 - f)
            st[yy, x:x + lw, 3] = a0 * (1 - f)
    st = blur_arr(st, .9 * S)
    # 3) the object itself: a light vertical blur on a copy under the crisp one (leading edge stays readable)
    soft = np.zeros_like(acc)
    soft[pad + trail:pad + trail + h, pad:pad + w] = obj
    soft_im = Image.fromarray((np.clip(soft, 0, 1) * 255).astype(np.uint8), "RGBA")
    # vertical-only blur: average of small up shifts
    sacc = np.zeros_like(soft)
    K = 14
    for k in range(K):
        sacc[:PH - 2 * S * k] += soft[2 * S * k:]
    soft = np.clip(sacc / K * 1.5, 0, 1)
    patch = acc
    patch = st + patch * (1 - st[..., 3:4])
    patch = soft * 0.85 + patch * (1 - soft[..., 3:4] * 0.85)
    crisp = np.zeros_like(acc)
    ramp = np.clip(0.50 + 0.50 * np.arange(h, dtype=np.float32) / (0.55 * h), 0.50, 1.0)[:, None, None] * 0.97   # trailing (top) edge smeared, leading (bottom) edge crisp
    crisp[pad + trail:pad + trail + h, pad:pad + w] = obj * ramp
    patch = crisp + patch * (1 - crisp[..., 3:4])
    px = int(cx - PW / 2)
    py = int(cy - (pad + trail + h / 2))
    over_into(canvas, patch, px, py)

def logo(canvas, d=92, x=77, y=26):
    im = Image.open(LOGO).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width - s) // 2 + s, (im.height - s) // 2 + s)).resize((d * S, d * S), Image.LANCZOS)
    X, Y = x * S, y * S
    sh = shadow_layer((W, H), [("e", (X + 2 * S, Y + 5 * S, X + d * S - 2 * S, Y + d * S + 3 * S), .42, 5 * S)])
    over_into(canvas, sh, 0, 0)
    ring = Image.new("RGBA", (d * S + 2 * S, d * S + 2 * S), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((0, 0, ring.width - 1, ring.height - 1), outline=(255, 255, 255, 150), width=2 * S)
    over_into(canvas, premult(ring), X - 1 * S, Y - 1 * S)
    over_into(canvas, premult(im), X, Y)       # untouched pixels: sharp

BASES = {
    "v1_base_fan": dict(
        blue=dict(cx=846, cy=184, d=148, tilt=-11, trail=150),
        green=dict(cx=1138, cy=214, d=130, tilt=9, trail=196), glow=None),
    "v2_base_chitti": dict(
        blue=dict(cx=786, cy=124, d=134, tilt=-10, trail=130),
        green=dict(cx=1160, cy=160, d=126, tilt=8, trail=176), glow=(0.55, 1.0, 0.30, 0.55)),
    "v3_base_shopname": dict(
        blue=dict(cx=788, cy=200, d=144, tilt=-10, trail=172),
        green=dict(cx=1160, cy=152, d=126, tilt=9, trail=130), glow=None),
}

def main(src, out):
    src, out = pathlib.Path(src), pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    for name, cfg in BASES.items():
        bg = Image.open(src / f"{name}@2x.png").convert("RGB")
        assert bg.size == (W, H), bg.size
        arr = np.asarray(bg, dtype=np.float32) / 255.0
        canvas = np.dstack([arr, np.ones((H, W), np.float32)])
        gl = cfg["glow"]
        falling_icon(canvas, BLUE, **cfg["blue"], streak_rgb=(0.50, 0.78, 1.0), glow=((0.35, 0.65, 1.0, 0.35) if gl else None), seed=3)
        falling_icon(canvas, GREEN, **cfg["green"], streak_rgb=(0.55, 1.0, 0.35), glow=gl, seed=7)
        logo(canvas)
        final = Image.fromarray((np.clip(canvas[..., :3], 0, 1) * 255 + .5).astype(np.uint8), "RGB").resize((1280, 720), Image.LANCZOS)
        final.save(out / f"{name}.png", optimize=True)
        final.save(out / f"{name}.jpg", quality=93, optimize=True, progressive=True, subsampling=0)
        print("composed", name)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
