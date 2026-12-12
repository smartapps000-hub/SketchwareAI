"""Part 2 (Jul-Dec 2027) thumbnails V6 at native 3840x2160: the 3-line high-curiosity variant (audit B1 + B2) and the
refined V4 "Alt 2" (October front fan), both on the Clean High-CTR standard.

Usage:  python -I p2_v6_compose.py <out dir> <scratch dir> [threeline|threeline_b|alt2 ...]

What is new against V5 (the type stays flat, stroke-free, left-aligned at x = 6 %, one #FFE600 box with #000000 text):
 - product layer only: true 3D camera perspective on the real 2880x3840 print sheets (rotateY / rotateX around the card centre,
   pinhole projection, rendered at 2x and Lanczos-downscaled: never upscaled), depth order back -> front, no motion blur;
 - studio light on the product: key light from the upper-left (a soft falloff across each card, darker away from the light),
   a thin warm-white rim / edge specular on the lit edges of the sheets and on the phone frame, a soft neutral-warm radial glow
   behind the hero, ONE restrained light glint across the lead sheet; warm golden highlights live only inside the product mask
   (the backdrop and the text zone stay neutral white / light grey);
 - logo row = the round AiTechApp emblem WITHOUT the "AI TECH APPS" lettering (video/public/brand/aitechapp_emblem_clean.png)
   + both PixelLab icons; falling PixelLab icons flat, translucent, behind the product (Rule F);
 - the shop strip is marked with a PixelLab-style selection box (an annotation of the real sheet; no shop name is invented,
   Rule O); the phone shows the real PixelLab toolbar (owner's screenshot) over the same real sheet;
 - x 86-100 % / y 84-100 % (YouTube's timestamp corner) carries nothing to read (audit B11).
Fonts (OFL, video/public/fonts): Noto Sans Telugu 900, Anton 400, Archivo Black 400, Open Sauce One 800. Text is set by
Chromium (p2_v5_text.mjs) so Telugu is shaped by HarfBuzz.
"""
import sys, json, math, pathlib, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
spec = importlib.util.spec_from_file_location("v5", HERE / "p2_v5_compose.py")
V5 = importlib.util.module_from_spec(spec); spec.loader.exec_module(V5)
P1 = V5.P1
W, H = V5.W, V5.H
INK = V5.INK
EMBLEM = ROOT / "video/public/brand/aitechapp_emblem_clean.png"
UI = V5.UI
RIM = (255, 247, 232)           # warm-white edge specular
TURMERIC = V5.TURMERIC


# ------------------------------------------------------------------ 3D perspective
def _coeffs(dst, src):
    """PIL PERSPECTIVE coefficients mapping output (dst) quad -> input (src) quad."""
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()


def project(w, h, ry, rx, rz=0.0, f=3.2):
    """Corners of a w x h card rotated ry (yaw, +: right edge away), rx (pitch, +: top edge away), rz (roll) and viewed
    by a pinhole camera at distance f * max(w, h). Returns 4 (x, y) points around (0, 0) + per-corner depth."""
    D = f * max(w, h)
    a, b, c = math.radians(ry), math.radians(rx), math.radians(rz)
    pts, zs = [], []
    for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)):
        x, y = x * math.cos(c) - y * math.sin(c), x * math.sin(c) + y * math.cos(c)
        X, Z = x * math.cos(a), x * math.sin(a)                       # yaw: +ry pushes the right edge away
        Y, Z = y * math.cos(b) + Z * math.sin(b), -y * math.sin(b) + Z * math.cos(b)   # pitch: +rx pushes the top away
        s = D / (D + Z)
        pts.append((X * s, Y * s)); zs.append(Z)
    return pts, zs


def card3d(month, h, ry=0.0, rx=0.0, rz=0.0, overlay=None, light=True, glint=None, rim=True):
    """Real sheet card of height ~h px with 3D perspective + studio light. Returns (RGBA image, quad in image px)."""
    nc = V5.native_card(month)
    if overlay:
        nc = nc.copy(); overlay(nc)
    w = round(h * nc.width / nc.height)
    k = 2                                           # supersample, then Lanczos down: crisp, never upscaled
    src = V5.rgba_resize(nc, (w * k, h * k))
    if light:
        src = studio_light(src, glint)
    quad, _ = project(w * k, h * k, ry, rx, rz)
    xs, ys = [p[0] for p in quad], [p[1] for p in quad]
    ox, oy = -min(xs) + 4 * k, -min(ys) + 4 * k
    ow, oh = math.ceil(max(xs) - min(xs) + 8 * k), math.ceil(max(ys) - min(ys) + 8 * k)
    dst = [(x + ox, y + oy) for x, y in quad]
    srcq = [(0, 0), (w * k, 0), (w * k, h * k), (0, h * k)]
    out = src.convert("RGBa").transform((ow, oh), Image.PERSPECTIVE, _coeffs(dst, srcq), Image.BICUBIC).convert("RGBA")
    if rim:
        out = rim_light(out, dst, k)
    small = V5.rgba_resize(out, (ow // k, oh // k))
    return small, [(x / k, y / k) for x, y in dst]


def studio_light(img, glint=None):
    """Key light from the upper-left over the flat card: up to -7 % luminance towards the lower-right, warm lift of the
    highlights near the light, and (optionally) ONE soft diagonal glint band. Works inside the card only."""
    a = np.asarray(img, np.float32)
    hgt, wid = a.shape[:2]
    yy, xx = np.mgrid[0:hgt, 0:wid].astype(np.float32)
    t = (xx / wid * 0.55 + yy / hgt * 0.45)
    shade = 1.0 - 0.07 * t
    rgb = a[..., :3] * shade[..., None]
    # warm golden lift only on bright pixels close to the key light (product-only grade)
    hi = np.clip((rgb.mean(-1) - 170) / 85, 0, 1) * np.clip(1 - t * 1.4, 0, 1)
    rgb = rgb + hi[..., None] * np.array([6.0, 3.0, -4.0])
    if glint:
        cx, wband, op = glint                      # band centre as a fraction along the diagonal, width fraction, opacity
        d = (xx / wid + yy / hgt) / 2 - cx
        band = np.exp(-(d / wband) ** 2) * op
        rgb = rgb + (255 - rgb) * band[..., None]
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def rim_light(img, quad, k):
    """Thin warm-white specular on the two lit edges (left and top) of the projected card."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tl, tr, br, bl = quad
    d.line([bl, tl, tr], fill=RIM + (235,), width=max(2, 3 * k), joint="curve")
    d.line([tr, br], fill=RIM + (70,), width=max(1, 2 * k))
    layer = layer.filter(ImageFilter.GaussianBlur(0.8 * k))
    m = np.asarray(img.getchannel("A"), np.float32) / 255
    la = np.asarray(layer, np.float32)
    la[..., 3] *= m                                   # keep the rim on the card
    out = img.copy(); out.alpha_composite(Image.fromarray(la.astype(np.uint8), "RGBA"))
    return out


def shadow3(canvas, img, x, y, light_dx=1.0):
    """Three-layer natural shadow down-right (contact, key, ambient) from the image's alpha."""
    for blur, op, dx, dy in ((6, 0.30, 4, 8), (38, 0.24, 26 * light_dx, 46), (110, 0.16, 50 * light_dx, 90)):
        pad = blur * 3
        big = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
        big.paste(img, (pad, pad))
        V5._ac(canvas, V5.shadow_of(big, blur, op), round(x - pad + dx), round(y - pad + dy))


def place(canvas, img, cx, cy, shadow=True):
    x, y = round(cx - img.width / 2), round(cy - img.height / 2)
    if shadow:
        shadow3(canvas, img, x, y)
    V5._ac(canvas, img, x, y)
    return x, y


def glow(canvas, cx, cy, r, op=0.55, col=(255, 248, 236)):
    """Soft radial light behind the hero (neutral-warm white on the near-white backdrop: a lift, never a colour cast)."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.clip(1 - np.hypot(xx - cx, (yy - cy) * 1.15) / r, 0, 1) ** 2 * op
    a = np.asarray(canvas, np.float32)
    a[..., :3] = a[..., :3] * (1 - g[..., None]) + np.array(col, np.float32) * g[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")


def shop_select(img):
    x0, y0 = V5.sheet_to_card(56, 3448); x1, y1 = V5.sheet_to_card(2824, 3672)
    select_box(img, (x0, y0, x1, y1), width=28, handle=84)


def shop_spotlight(img):
    """The one moment: the shop strip keeps full light, the rest of the sheet sits 7 % lower (a product-only light falloff),
    and the strip carries a heavier PixelLab selection."""
    x0, y0 = V5.sheet_to_card(56, 3448); x1, y1 = V5.sheet_to_card(2824, 3672)
    a = np.asarray(img, np.float32).copy()
    m = np.full(a.shape[:2], 0.93, np.float32)
    m[y0:y1, x0:x1] = 1.0
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(60)), np.float32) / 255
    a[..., :3] *= m[..., None]
    img.paste(Image.fromarray(a.astype(np.uint8), "RGBA"))
    select_box(img, (x0, y0, x1, y1), width=40, handle=112)


def select_box(img, box, width=28, handle=84, color=TURMERIC):
    """PixelLab-style selection: outline + 4 corner and 2 side handles (no top / bottom middle handle, so none covers the
    strip's own lettering)."""
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    d.rectangle(box, outline=color + (255,), width=width)
    for hx, hy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1), (x0, (y0 + y1) // 2), (x1, (y0 + y1) // 2)):
        d.rectangle((hx - handle // 2, hy - handle // 2, hx + handle // 2, hy + handle // 2), fill=(255, 255, 255, 255),
                    outline=color + (255,), width=10)


# ------------------------------------------------------------------ phone with rim light
def phone3d(month, sw=600, sh=1140, zoom_strip=False, ry=0.0, rz=-5.0):
    if not zoom_strip:
        ph = V5.phone(month, sw, sh)
    else:
        ph = phone_strip(month, sw, sh)
    # warm-white rim on the frame's lit (left / top) edge
    a = ph.getchannel("A")
    edge = Image.fromarray(np.clip(np.asarray(a, np.float32) - np.asarray(a.filter(ImageFilter.MinFilter(7)), np.float32), 0, 255).astype(np.uint8))
    hgt, wid = ph.height, ph.width
    yy, xx = np.mgrid[0:hgt, 0:wid].astype(np.float32)
    lit = np.clip(1.25 - (xx / wid * 0.9 + yy / hgt * 0.6), 0, 1)
    rim = Image.new("RGBA", ph.size, RIM + (0,))
    rim.putalpha(Image.fromarray((np.asarray(edge, np.float32) * lit * 0.85).astype(np.uint8)))
    ph.alpha_composite(rim)
    big = V5.rgba_resize(ph, (ph.width * 2, ph.height * 2)).convert("RGBa").rotate(-rz * -1, resample=Image.BICUBIC, expand=True).convert("RGBA")
    return V5.rgba_resize(big, (big.width // 2, big.height // 2))


def phone_strip(month, sw, sh):
    """Bezel-less phone (zero notch / cutout / chin): real PixelLab toolbar + the real sheet's lower part, zoomed so the
    shop strip with its selection box fills the screen width (PixelLab's pinch-zoom view)."""
    R, frame, ss = 92, 16, 2
    pw, ph_ = sw + 2 * frame, sh + 2 * frame
    body = Image.new("RGBA", (pw * ss, ph_ * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle((0, 0, pw * ss - 1, ph_ * ss - 1), R * ss, fill=(36, 37, 42, 255))
    d.rounded_rectangle((3 * ss, 3 * ss, pw * ss - 4 * ss, ph_ * ss - 4 * ss), (R - 3) * ss, outline=(120, 122, 130, 255), width=2 * ss)
    body = V5.rgba_resize(body, (pw, ph_))
    scr = Image.new("RGBA", (sw, sh), (50, 50, 50, 255))
    ui = Image.open(UI).convert("RGB")
    tb = ui.crop((0, 4, 1080, 128)); tbh = round(tb.height * sw / tb.width)
    scr.paste(tb.resize((sw, tbh), Image.LANCZOS), (0, 34))
    nc = V5.native_card(month).copy(); shop_select(nc)
    # PixelLab pinch-zoom view: the centre 62 % of the card's width fills the screen, anchored at the card's bottom edge,
    # so the selected shop strip sits low on the screen; native-res crop, downscaled only
    top = 34 + tbh
    avail = sh - top
    cxw = int(nc.width * 0.62)
    x0 = (nc.width - cxw) // 2
    ch = int(cxw * avail / sw)
    crop = nc.crop((x0, nc.height - ch, x0 + cxw, nc.height))
    scr.alpha_composite(V5.rgba_resize(crop, (sw, avail)), (0, top))
    m = Image.new("L", (sw * ss, sh * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, sw * ss - 1, sh * ss - 1), (R - frame) * ss, fill=255)
    scr.putalpha(m.resize((sw, sh), Image.LANCZOS))
    body.alpha_composite(scr, (frame, frame))
    return body


# ------------------------------------------------------------------ logos (emblem without lettering)
def emblem(d):
    im = Image.open(EMBLEM).convert("RGBA")
    im = im.crop((84, 80, 570, 565))
    s = min(im.size); im = im.crop((0, 0, s, s))
    im = V5.rgba_resize(im, (d * 2, d * 2))
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).ellipse((2, 2, im.width - 3, im.height - 3), fill=255)
    im.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel("A")), np.asarray(m)).astype(np.uint8)))
    ring = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((2, 2, im.width - 3, im.height - 3), outline=(206, 207, 212, 255), width=6)
    im.alpha_composite(ring)
    return V5.rgba_resize(im, (d, d))


def logo_row(canvas, x=230, y=86, d=210, wordmark=True):
    lg = emblem(d)
    V5.paste_c(canvas, lg, x + d / 2, y + d / 2, sdy=10, blur=14, sop=0.26)
    icd = round(d * 0.78)
    bx = x + d + (560 if wordmark else 40)
    for i, p in enumerate((V5.BLUE, V5.GREEN)):
        ic = P1.square_icon(p, icd)
        V5.paste_c(canvas, ic, bx + i * (icd + 26) + icd / 2, y + d / 2, sdy=8, blur=12, sop=0.22)
    return x + d + 34


def backdrop(gx, gy):
    cv = V5.background(glow_xy=(gx, gy), glow_r=1600)
    return cv


# ------------------------------------------------------------------ V6 three-line (one moment: YOUR shop name goes here)
def threeline(scratch, hook="FREE PLP", hook_font="AB", tag="threeline"):
    cv = backdrop(2900, 980)
    cv = glow(cv, 2860, 1020, 1250, op=0.60)
    cv = V5.falling(cv, "blue", 2240, 150, 96, -11, 140, 0.42, 3)
    cv = V5.falling(cv, "green", 3620, 120, 86, 9, 120, 0.46, 7)
    # one back sheet for depth (December, further away, darker in the key light), then the hero October sheet
    back, _ = card3d("December", 1520, ry=22, rx=4, rz=3.5, light=True, rim=True)
    place(cv, back, 3260, 900)
    hero, _ = card3d("October", 1830, ry=-16, rx=5, rz=-2.0, overlay=shop_spotlight, glint=(0.30, 0.055, 0.14))
    place(cv, hero, 2845, 1000)
    ph = phone3d("October", 560, 1040, zoom_strip=True, rz=-6)
    place(cv, ph, 3510, 1170)
    logo_row(cv, wordmark=False)
    hook_css = "font:176px AB" if hook_font == "AB" else "font:900 160px TE"
    body = f"""
<div class="t sh" id=yr style="left:212px;top:300px;font:740px/1 AN;letter-spacing:8px">2027</div>
<div class="t sh" id=te2 data-maxw=1680 style="left:230px;top:1120px;font:900 210px TE">మీ షాప్ పేరుతో</div>
<div class=hook id=hook style="left:230px;top:1500px;padding:40px 62px 36px;{hook_css}">{hook}</div>
"""
    txt, boxes = V5.render_text(body, scratch, tag)
    cv.convert("RGB").save(pathlib.Path(scratch) / f"{tag}_base.png")
    cv.alpha_composite(txt)
    return cv, boxes


def threeline_b(scratch):
    return threeline(scratch, hook="మొబైల్‌లోనే!", hook_font="TE", tag="threeline_b")


# ------------------------------------------------------------------ V6 Alt 2 (refined V4 Alt 2: October front fan)
def alt2(scratch):
    cv = backdrop(2900, 1000)
    cv = glow(cv, 2820, 1020, 1350, op=0.55)
    cv = V5.falling(cv, "blue", 2180, 150, 96, -11, 140, 0.42, 3)
    cv = V5.falling(cv, "green", 3660, 110, 86, 9, 120, 0.46, 7)
    # back -> front, each with its own camera angle (same camera, so the fan reads as one 3D stack)
    for month, h, ry, rx, rz, cx, cy in (("July", 1400, -24, 4, -7, 2710, 1040),
                                         ("August", 1400, 24, 4, 8, 3460, 960),
                                         ("December", 1500, 8, 4, 2.5, 3060, 880)):
        c, _ = card3d(month, h, ry, rx, rz)
        place(cv, c, cx, cy)
    hero, _ = card3d("October", 1660, ry=-12, rx=5, rz=-3.0, overlay=shop_select, glint=(0.30, 0.055, 0.14))
    place(cv, hero, 2880, 1080)
    ph = phone3d("October", 540, 1020, zoom_strip=False, rz=-6)
    place(cv, ph, 3530, 1060)
    wx = logo_row(cv, wordmark=True)
    body = f"""
<div class=t id=brand style="left:{wx}px;top:142px;font:800 92px OS;letter-spacing:-1px">AiTechApp</div>
<div class="t sh" id=yr style="left:214px;top:360px;font:640px/1 AN;letter-spacing:7px">2027</div>
<div class="t sh" id=te2 data-maxw=1680 style="left:230px;top:1060px;font:900 210px TE">తెలుగు క్యాలెండర్</div>
<div class="t" id=part data-maxw=1680 style="left:236px;top:1395px;font:120px AB;color:#3A3A3A;letter-spacing:2px">PART 2 • JULY – DEC</div>
<div class=hook id=hook style="left:230px;top:1600px;padding:36px 56px 32px;font:150px AB">100% FREE PLP</div>
"""
    txt, boxes = V5.render_text(body, scratch, "alt2")
    cv.convert("RGB").save(pathlib.Path(scratch) / "alt2_base.png")
    cv.alpha_composite(txt)
    return cv, boxes


def export(cv, out, stem):
    rgb = cv.convert("RGB")
    rgb.save(out / f"{stem}_4K.png", optimize=True)
    fhd = rgb.resize((1920, 1080), Image.LANCZOS)
    for q in range(95, 60, -3):
        p = out / f"{stem}_1920x1080.jpg"
        fhd.save(p, quality=q, optimize=True, progressive=True, subsampling=0)
        if p.stat().st_size < 1_950_000:
            break
    hd = rgb.resize((1280, 720), Image.LANCZOS)
    for q in range(94, 60, -3):
        p = out / f"{stem}_1280x720.jpg"
        hd.save(p, quality=q, optimize=True, progressive=True, subsampling=0)
        if p.stat().st_size < 1_900_000:
            break


NAMES = {"threeline": "Part2_V6_ThreeLine", "threeline_b": "Part2_V6_ThreeLine_B", "alt2": "Part2_V6_Alt2"}


def main():
    out = pathlib.Path(sys.argv[1]); scratch = pathlib.Path(sys.argv[2])
    V5.THEME_DIR = scratch / "theme"
    out.mkdir(parents=True, exist_ok=True); scratch.mkdir(parents=True, exist_ok=True)
    for v in sys.argv[3:] or list(NAMES):
        cv, boxes = globals()[v](scratch)
        export(cv, out, NAMES[v])
        (scratch / f"{v}_boxes.json").write_text(json.dumps(boxes, indent=1))
        print("done", v, json.dumps(boxes))


if __name__ == "__main__":
    main()
