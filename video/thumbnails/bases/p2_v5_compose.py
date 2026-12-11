"""Part 2 (Jul-Dec 2027) thumbnails V5: three distinct compositions at native 3840x2160.

Usage:  python -I p2_v5_compose.py <out dir> <scratch dir> [v1 v2 v3]

 - every calendar sheet comes from the native 2880x3840 print PNGs (video/public/assets/p2sheets/png), Lanczos-downscaled
   once (rotated cards: rotated at 2x, then Lanczos to 1x); nothing is upscaled;
 - all text is set by Chromium (p2_v5_text.mjs: Noto Sans Telugu 900 / Anton / Archivo Black / Open Sauce One from
   video/public/fonts) as a transparent 3840x2160 layer, so Telugu conjuncts are shaped by HarfBuzz;
 - Clean High-CTR rules: neutral white light, flat stroke-free type in ink #111114, exactly ONE #FFE600 box with #000000
   text, soft drop shadows only; Rule F: AiTechApp round logo + both PixelLab icons sharp top-left, translucent falling
   PixelLab icons behind the product (V1);
 - the phone in V1 is bezel-less (no notch, no cutout, no chin); its screen = the real PixelLab top toolbar (cropped from
   the owner's screenshot video/public/assets/tutorial/ui/02_pixellab_layers_panel_june2027.png) + our real sheet;
 - V3's community labels point at what the sheets really carry: December's banner has the Christmas tree and crib,
   August's festival list has Milad-un-Nabi (15 Aug), October's banner the temple gopuram, every sheet the shop strip.
Outputs per variant: *_3840x2160.png, *_1920x1080.jpg (< 2 MB), *_1280x720.jpg; plus Part2_V5_board.jpg.
"""
import sys, json, pathlib, subprocess, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SHEETS = ROOT / "video/public/assets/p2sheets/png"
FONTS = ROOT / "video/public/fonts"
UI = ROOT / "video/public/assets/tutorial/ui/02_pixellab_layers_panel_june2027.png"
BLUE = ROOT / "video/public/assets/brands/pixellab_original_logo.png"
GREEN = ROOT / "video/public/assets/brands/Green_Pixellab_logo_hires.png"
LOGO = ROOT / "video/public/brand/aitechapp_logo.png"
W, H = 3840, 2160
INK = "#111114"
TURMERIC = (229, 165, 0)
# ThemedSheet stills (video/src/scenes/p2/ThemeSheets.tsx) rendered with
#   npx remotion still src/index.ts ThemeStill <dir>/<kind>.png --props='{"kind":"<kind>"}'   (kind = christian | muslim)
THEME_DIR = None

spec = importlib.util.spec_from_file_location("p1compose", HERE / "compose.py")
P1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(P1)
P1.S = 3   # its falling_icon takes 1280x720 coordinates and multiplies by S

# ------------------------------------------------------------------ sheet -> card
# sheet px -> card px: crop (20, 250, 2860, 3820), then an 84 px paper border => card = sheet + (64, -166)
CROP = (20, 250, 2860, 3820)
BORDER = 84
_native = {}


def native_card(month):
    if month not in _native:
        if month in ("christian", "muslim"):      # community theme sheets: Remotion still "ThemeStill" (2880x3840, full bleed)
            im = Image.open(THEME_DIR / f"{month}.png").convert("RGB")
        else:
            im = Image.open(SHEETS / f"AiTechApp_2027_{month}_Print_Master_4K.png").convert("RGB").crop(CROP)
        c = Image.new("RGB", (im.width + 2 * BORDER, im.height + 2 * BORDER), (252, 252, 250))
        c.paste(im, (BORDER, BORDER))
        ImageDraw.Draw(c).rectangle((0, 0, c.width - 1, c.height - 1), outline=(214, 214, 214), width=6)
        _native[month] = c.convert("RGBA")
    return _native[month]


def sheet_to_card(x, y):
    return x - CROP[0] + BORDER, y - CROP[1] + BORDER


def rgba_resize(im, size):
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def make_card(month, h, rot=0.0, overlay=None):
    """Card of height h (px, final), rotated rot degrees (CCW). overlay(draw_img, scale) draws on the native card first."""
    nc = native_card(month)
    if overlay:
        nc = nc.copy(); overlay(nc)
    w = round(h * nc.width / nc.height)
    if abs(rot) < 1e-3:
        return rgba_resize(nc, (w, h))
    big = rgba_resize(nc, (2 * w, 2 * h)).convert("RGBa").rotate(rot, resample=Image.BICUBIC, expand=True).convert("RGBA")
    return rgba_resize(big, (big.width // 2, big.height // 2))


def select_box(img, box, width=16, handle=46, color=TURMERIC, label=None):
    """PixelLab-style selection outline (plain rectangle + square handles) in native card px."""
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    d.rectangle(box, outline=color + (255,), width=width)
    for hx in (x0, (x0 + x1) // 2, x1):
        for hy in (y0, (y0 + y1) // 2, y1):
            if hx == (x0 + x1) // 2 and hy == (y0 + y1) // 2:
                continue
            d.rectangle((hx - handle // 2, hy - handle // 2, hx + handle // 2, hy + handle // 2), fill=(255, 255, 255, 255),
                        outline=color + (255,), width=10)


# ------------------------------------------------------------------ canvas helpers
def background(glow_xy=(2800, 1000), glow_r=1500, top=(255, 255, 255), bottom=(236, 237, 241)):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = yy / H
    base = np.array(top, np.float32) * (1 - t[..., None]) + np.array(bottom, np.float32) * t[..., None]
    d = np.hypot(xx - glow_xy[0], yy - glow_xy[1]) / glow_r
    g = np.clip(1 - d, 0, 1) ** 2 * 10.0               # soft neutral white light behind the product
    base = np.clip(base + g[..., None], 0, 255)
    return Image.fromarray(base.astype(np.uint8), "RGB").convert("RGBA")


def shadow_of(img, blur=40, opacity=0.34, color=(18, 18, 26)):
    a = img.getchannel("A").filter(ImageFilter.GaussianBlur(blur))
    a = a.point(lambda v: int(v * opacity))
    s = Image.new("RGBA", img.size, color + (0,))
    s.putalpha(a)
    return s


def paste_c(canvas, img, cx, cy, shadow=True, sdx=0, sdy=34, blur=46, sop=0.32):
    x, y = round(cx - img.width / 2), round(cy - img.height / 2)
    if shadow:
        pad = blur * 3
        big = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
        big.paste(img, (pad, pad))
        _ac(canvas, shadow_of(big, blur, sop), x - pad + sdx, y - pad + sdy)
    _ac(canvas, img, x, y)
    return x, y


def _ac(canvas, img, x, y):
    """alpha_composite with negative / overflowing offsets."""
    x0, y0 = max(0, -x), max(0, -y)
    x1, y1 = min(img.width, canvas.width - x), min(img.height, canvas.height - y)
    if x1 <= x0 or y1 <= y0:
        return
    canvas.alpha_composite(img.crop((x0, y0, x1, y1)), (x + x0, y + y0))


def round_img(path, d):
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width - s) // 2 + s, (im.height - s) // 2 + s))
    return rgba_resize(im, (d, d))


def logo_row(canvas, x=230, y=86, d=210):
    """AiTechApp round logo + both PixelLab icons, sharp, top-left (Rule F three-logo set)."""
    lg = round_img(LOGO, d)
    paste_c(canvas, lg, x + d / 2, y + d / 2, sdy=10, blur=14, sop=0.30)
    icd = round(d * 0.78)
    bx = x + d + 560          # after the "AiTechApp" wordmark (rendered by the text layer at x + d + 34)
    for i, p in enumerate((BLUE, GREEN)):
        ic = P1.square_icon(p, icd)
        paste_c(canvas, ic, bx + i * (icd + 26) + icd / 2, y + d / 2, sdy=8, blur=12, sop=0.22)
    return x + d + 34, bx


# ------------------------------------------------------------------ text layer (Chromium)
FONT_CSS = f"""
@font-face {{ font-family: TE; src: url(file://{FONTS}/noto-sans-telugu-telugu-900-normal.woff2); font-weight: 900; }}
@font-face {{ font-family: TE8; src: url(file://{FONTS}/noto-sans-telugu-telugu-800-normal.woff2); font-weight: 800; }}
@font-face {{ font-family: AN; src: url(file://{FONTS}/anton-latin-400-normal.woff2); }}
@font-face {{ font-family: AB; src: url(file://{FONTS}/archivo-black-latin-400-normal.woff2); }}
@font-face {{ font-family: OS; src: url(file://{FONTS}/open-sauce-one-latin-800-normal.woff2); font-weight: 800; }}
@font-face {{ font-family: OS7; src: url(file://{FONTS}/open-sauce-one-latin-700-normal.woff2); font-weight: 700; }}
html, body {{ margin: 0; width: 3840px; height: 2160px; background: transparent; overflow: hidden; }}
.t {{ position: absolute; white-space: nowrap; color: {INK}; line-height: 1; }}
.sh {{ text-shadow: 0 10px 26px rgba(17,17,20,.16), 0 2px 4px rgba(17,17,20,.10); }}
.hook {{ position: absolute; background: #FFE600; color: #000; white-space: nowrap; line-height: 1;
        box-shadow: 0 18px 40px rgba(17,17,20,.18); }}
"""


def render_text(html_body, scratch, name):
    hp = pathlib.Path(scratch) / f"{name}.html"
    hp.write_text(f"<!doctype html><html><head><meta charset='utf-8'><style>{FONT_CSS}</style></head><body>{html_body}</body></html>",
                  encoding="utf-8")
    out = pathlib.Path(scratch) / f"{name}_text.png"
    r = subprocess.run(["node", str(HERE / "p2_v5_text.mjs"), str(hp), str(out)], capture_output=True, text=True, check=True)
    boxes = {b["id"]: b for b in json.loads(r.stdout.strip().splitlines()[-1])}
    return Image.open(out).convert("RGBA"), boxes


# ------------------------------------------------------------------ phone (bezel-less, zero notch / cutout / chin)
def phone(month, sw=620, sh=1180):
    R = 92
    frame = 16
    pw, ph = sw + 2 * frame, sh + 2 * frame
    ss = 2
    body = Image.new("RGBA", (pw * ss, ph * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle((0, 0, pw * ss - 1, ph * ss - 1), R * ss, fill=(36, 37, 42, 255))
    d.rounded_rectangle((3 * ss, 3 * ss, pw * ss - 4 * ss, ph * ss - 4 * ss), (R - 3) * ss, outline=(120, 122, 130, 255), width=2 * ss)
    body = rgba_resize(body, (pw, ph))
    # screen
    scr = Image.new("RGBA", (sw, sh), (50, 50, 50, 255))
    ui = Image.open(UI).convert("RGB")
    tb = ui.crop((0, 4, 1080, 128))
    tbh = round(tb.height * sw / tb.width)
    scr.paste(tb.resize((sw, tbh), Image.LANCZOS), (0, 34))
    ImageDraw.Draw(scr).rectangle((0, 0, sw, 34), fill=(50, 50, 50, 255))
    mx = 26

    def ov(img):
        bx0, by0 = sheet_to_card(56, 3448); bx1, by1 = sheet_to_card(2824, 3672)
        select_box(img, (bx0, by0, bx1, by1), width=22, handle=70)
    cw = sw - 2 * mx
    c = make_card(month, round(cw * native_card(month).height / native_card(month).width), 0, ov)
    cy = 34 + tbh + (sh - 34 - tbh - c.height) // 2
    scr.alpha_composite(c, (mx, cy))
    # rounded screen mask
    m = Image.new("L", (sw * ss, sh * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, sw * ss - 1, sh * ss - 1), (R - frame) * ss, fill=255)
    scr.putalpha(m.resize((sw, sh), Image.LANCZOS))
    body.alpha_composite(scr, (frame, frame))
    # faint glass sheen
    g = Image.new("RGBA", body.size, (255, 255, 255, 0))
    gd = ImageDraw.Draw(g)
    gd.polygon([(0, 0), (pw * 0.55, 0), (pw * 0.15, ph * 0.42), (0, ph * 0.42)], fill=(255, 255, 255, 16))
    gm = Image.new("L", body.size, 0); ImageDraw.Draw(gm).rounded_rectangle((frame, frame, pw - frame, ph - frame), R - frame, fill=255)
    g.putalpha(Image.fromarray((np.asarray(g.getchannel("A"), np.float32) * np.asarray(gm, np.float32) / 255).astype(np.uint8)))
    body.alpha_composite(g)
    return body


def falling(canvas, which, cx, cy, d, tilt, trail, opacity, seed):
    arr = np.asarray(canvas, np.float32) / 255.0
    arr = arr.copy(); arr[..., :3] *= arr[..., 3:4]
    path, rgb = (BLUE, (0.30, 0.60, 0.92)) if which == "blue" else (GREEN, (0.32, 0.80, 0.22))
    P1.falling_icon(arr, path, cx, cy, d, tilt, trail, rgb, opacity=opacity, seed=seed)
    a = np.clip(arr[..., 3:4], 1e-6, 1)
    out = np.dstack([arr[..., :3] / a, arr[..., 3:4]])
    return Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), "RGBA")


# ------------------------------------------------------------------ V1 Foreground
def v1(scratch):
    cv = background(glow_xy=(2850, 1000))
    cv = falling(cv, "blue", 728, 168, 92, -11, 130, 0.46, 3)
    cv = falling(cv, "green", 1200, 112, 84, 9, 105, 0.50, 7)
    # fanned real sheets (back to front)
    for month, h, rot, cx, cy in (("September", 1540, 9, 2660, 1250), ("August", 1560, -7, 3290, 1200),
                                  ("October", 1640, 2.5, 2940, 1230)):
        paste_c(cv, make_card(month, h, rot), cx, cy, sdy=40, blur=50, sop=0.30)
    ph = phone("October").rotate(-6, resample=Image.BICUBIC, expand=True)
    paste_c(cv, ph, 3440, 1440, sdx=-10, sdy=46, blur=50, sop=0.40)
    wx, _ = logo_row(cv)
    body = f"""
<div class=t id=brand style="left:{wx}px;top:142px;font:800 92px OS;letter-spacing:-1px">AiTechApp</div>
<div class="t sh" id=te1 data-maxw=1700 style="left:230px;top:400px;font:800 128px TE8;color:#8A1C1C">పండుగలు &amp; తిథులు</div>
<div class="t sh" id=yr style="left:222px;top:560px;font:540px/1 AN;letter-spacing:6px">2027</div>
<div class="t sh" id=te2 data-maxw=1640 style="left:230px;top:1130px;font:900 214px TE">తెలుగు క్యాలెండర్</div>
<div class="t" id=part data-maxw=1700 style="left:234px;top:1450px;font:96px AB;color:#3A3A40;letter-spacing:2px">PART 2 • JULY – DEC</div>
<div class=hook id=hook style="left:230px;top:1640px;padding:34px 52px 30px;font:150px AB">100% FREE PLP</div>
<div class="t" id=sub style="left:236px;top:1900px;font:700 74px OS7;color:#3A3A40">FREE DOWNLOAD • 4K PRINT READY</div>
"""
    txt, boxes = render_text(body, scratch, "v1")
    cv.convert("RGB").save(pathlib.Path(scratch) / f"{sys._getframe().f_code.co_name}_base.png")
    cv.alpha_composite(txt)
    return cv, boxes


# ------------------------------------------------------------------ V2 Split comparison
def v2(scratch):
    cv = background(glow_xy=(2900, 1300), glow_r=1300)
    TOP = 560
    # left panel: editor-dark workspace with the raw layer view
    d = ImageDraw.Draw(cv)
    d.rectangle((0, TOP, 1919, H), fill=(40, 40, 44, 255))
    # faint 56 px workspace grid on the dark panel
    for x in range(0, 1920, 56):
        d.line((x, TOP, x, H), fill=(48, 48, 53, 255), width=2)
    for y in range(TOP, H, 56):
        d.line((0, y, 1919, y), fill=(48, 48, 53, 255), width=2)

    def layers(img):
        boxes = [(40, 256, 2848, 1152), (60, 1176, 790, 1372), (300, 1400, 2062, 3440), (2078, 1406, 2850, 2780),
                 (56, 3448, 2824, 3672), (2240, 776, 2768, 1026), (104, 712, 568, 1006)]
        for b in boxes:
            x0, y0 = sheet_to_card(b[0], b[1]); x1, y1 = sheet_to_card(b[2], b[3])
            select_box(img, (x0, y0, x1, y1), width=26, handle=84)
    LH = 2300
    lc = make_card("October", LH, 0, layers)
    # dim the art a little so the selection boxes read (it is the "editing" side)
    dim = Image.new("RGBA", lc.size, (20, 20, 24, 46)); dim.putalpha(Image.fromarray((np.asarray(lc.getchannel("A")) * 0.18).astype(np.uint8)))
    lc.alpha_composite(dim)
    k = LH / native_card("October").height
    LX, LY = 150, TOP + 170
    lcr = lc.crop((0, 0, min(lc.width, 1770 - LX), min(lc.height, H - LY)))
    paste_c(cv, lcr, LX + lcr.width / 2, LY + lcr.height / 2, sdy=24, blur=34, sop=0.55)
    def at(sx, sy):
        cx_, cy_ = sheet_to_card(sx, sy)
        return round(LX + cx_ * k), round(LY + cy_ * k)
    chip = "position:absolute;background:#E5A500;color:#111114;font:52px AB;padding:12px 22px 10px;border-radius:12px;white-space:nowrap;line-height:1"
    c1, c2, c3, c4 = at(40, 256), at(60, 1176), at(2078, 1406), at(104, 712)
    # repaint the light header over any overflow, then the right finished print
    hdr = background(glow_xy=(2900, 1300), glow_r=1300).crop((0, 0, W, TOP))
    cv.alpha_composite(hdr, (0, 0))
    rc = make_card("October", 1500, -2.5)
    paste_c(cv, rc, 2880, TOP + 50 + rc.height / 2, sdy=40, blur=50, sop=0.34)
    # divider + arrow badge
    d = ImageDraw.Draw(cv)
    d.rectangle((1914, TOP, 1926, H), fill=(255, 255, 255, 255))
    ss = 4; r = 120
    b = Image.new("RGBA", (2 * r * ss, 2 * r * ss), (0, 0, 0, 0)); bd = ImageDraw.Draw(b)
    bd.ellipse((0, 0, 2 * r * ss - 1, 2 * r * ss - 1), fill=(255, 121, 0, 255))
    cx = cy = r * ss; k = ss
    bd.polygon([(cx - 62 * k, cy - 18 * k), (cx + 8 * k, cy - 18 * k), (cx + 8 * k, cy - 52 * k), (cx + 70 * k, cy),
                (cx + 8 * k, cy + 52 * k), (cx + 8 * k, cy + 18 * k), (cx - 62 * k, cy + 18 * k)], fill=(255, 255, 255, 255))
    b = rgba_resize(b, (2 * r, 2 * r))
    paste_c(cv, b, 1920, 1420, sdy=14, blur=20, sop=0.35)
    wx, _ = logo_row(cv, y=70, d=190)  # icons start after the wordmark
    body = f"""
<div class=t id=brand style="left:{wx - 18}px;top:118px;font:800 84px OS;letter-spacing:-1px">AiTechApp</div>
<div class="t sh" id=yr style="left:230px;top:300px;font:230px/1 AN;letter-spacing:4px">2027</div>
<div class="t sh" id=te2 data-maxw=1250 style="left:740px;top:300px;font:900 168px TE">తెలుగు క్యాలెండర్</div>
<div class=hook id=hook style="left:2190px;top:130px;padding:30px 48px 26px;font:172px AB">100% FREE PLP</div>
<div class="t" id=part style="left:2196px;top:420px;font:84px AB;color:#3A3A40;letter-spacing:2px">PART 2 • JULY – DEC • 4K PRINT</div>
<div id=k1 style="{chip};left:{c1[0] + 30}px;top:{c1[1] - 74}px">IMAGE</div>
<div id=k2 style="{chip};left:{c2[0] + 30}px;top:{c2[1] - 74}px">TEXT</div>
<div id=k3 style="{chip};left:{c3[0] + 30}px;top:{c3[1] - 74}px">TEXT</div>
<div id=k4 style="{chip};left:{c4[0] + 20}px;top:{c4[1] - 74}px">IMAGE</div>
<div class="t" id=lab1 style="left:120px;top:{TOP + 40}px;font:900 70px TE;color:#fff">లేయర్స్ ఎడిట్ <span style="font:70px AB">• PLP</span></div>
"""
    txt, boxes = render_text(body, scratch, "v2")
    cv.convert("RGB").save(pathlib.Path(scratch) / f"{sys._getframe().f_code.co_name}_base.png")
    cv.alpha_composite(txt)
    return cv, boxes


# ------------------------------------------------------------------ V3 4-in-1 communities
def loupe(src_img, box, d, ring=TURMERIC):
    """Circle loupe of a native-resolution crop (downscaled only)."""
    crop = src_img.crop(box)
    s = min(crop.size); crop = crop.crop(((crop.width - s) // 2, (crop.height - s) // 2, (crop.width - s) // 2 + s, (crop.height - s) // 2 + s))
    crop = rgba_resize(crop.convert("RGBA"), (d, d))
    ss = 4
    m = Image.new("L", (d * ss, d * ss), 0); ImageDraw.Draw(m).ellipse((0, 0, d * ss - 1, d * ss - 1), fill=255)
    crop.putalpha(m.resize((d, d), Image.LANCZOS))
    out = Image.new("RGBA", (d + 40, d + 40), (0, 0, 0, 0))
    rr = Image.new("RGBA", ((d + 40) * ss, (d + 40) * ss), (0, 0, 0, 0))
    ImageDraw.Draw(rr).ellipse((0, 0, (d + 40) * ss - 1, (d + 40) * ss - 1), fill=(255, 255, 255, 255))
    ImageDraw.Draw(rr).ellipse((8 * ss, 8 * ss, (d + 32) * ss, (d + 32) * ss), fill=ring + (255,))
    out.alpha_composite(rgba_resize(rr, (d + 40, d + 40)))
    out.alpha_composite(crop, (20, 20))
    return out


def tag_loupe(src_img, box, pad=26, ring=TURMERIC):
    """Rounded native-resolution (1:1) crop in a white tag with a turmeric rim."""
    crop = src_img.crop(box).convert("RGBA")
    w, h = crop.width + 2 * pad, crop.height + 2 * pad
    ss = 4
    t = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    d.rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), 30 * ss, fill=ring + (255,))
    d.rounded_rectangle((10 * ss, 10 * ss, (w - 10) * ss, (h - 10) * ss), 22 * ss, fill=(255, 255, 255, 255))
    t = rgba_resize(t, (w, h))
    t.alpha_composite(crop, (pad, pad))
    return t


def v3(scratch):
    cv = background(glow_xy=(2850, 1080), glow_r=1600)
    cv = falling(cv, "blue", 630, 92, 84, -11, 110, 0.48, 3)
    cv = falling(cv, "green", 1262, 70, 78, 9, 90, 0.52, 7)

    def shopbox(img):
        x0, y0 = sheet_to_card(56, 3448); x1, y1 = sheet_to_card(2824, 3672)
        select_box(img, (x0, y0, x1, y1), width=30, handle=96)
    # 2 x 2 scattered fan, every banner whole: real shop sheet (July, shop strip), real temple sheet (October, gopuram +
    # Dasara), coded church (ThemedSheet christian) and masjid (ThemedSheet muslim) sheets: no Hindu deity art on those two
    cards = [("July", -3.0, 2370, 560, shopbox, "SHOP", "షాప్"), ("October", 2.5, 3310, 560, None, "TEMPLE", "గుడి"),
             ("muslim", 2.0, 2370, 1600, None, "MASJID", "మసీదు"), ("christian", -2.5, 3310, 1600, None, "CHURCH", "చర్చి")]
    HC = 1000
    for month, rot, cx, cy, ov, en, te in cards:
        paste_c(cv, make_card(month, HC, rot, ov), cx, cy, sdy=36, blur=44, sop=0.30)
    wx, _ = logo_row(cv)
    chips = ""
    for i, (month, rot, cx, cy, ov, en, te) in enumerate(cards):
        chips += (f"<div class=t id=chip{i} style=\"left:{cx}px;top:{cy + 150}px;transform:translate(-50%,-50%) rotate({-rot}deg);"
                  f"background:{INK};color:#fff;padding:30px 50px 24px;border-radius:80px;font:104px AB;"
                  f"box-shadow:0 16px 34px rgba(17,17,20,.30)\">{en} <span style=\"font:900 84px TE;color:#FFC247\">{te}</span></div>")
    body = f"""
<div class=t id=brand style="left:{wx}px;top:142px;font:800 92px OS;letter-spacing:-1px">AiTechApp</div>
<div class=hook id=hook style="left:230px;top:440px;padding:20px 54px 30px;font:470px/1 AN;letter-spacing:6px">4 IN 1</div>
<div class="t sh" id=te1 data-maxw=1420 style="left:234px;top:1080px;font:900 132px TE">షాప్ • గుడి • చర్చి • మసీదు</div>
<div class="t sh" id=te2 data-maxw=1420 style="left:234px;top:1290px;font:900 112px TE;color:#3A3A40">అందరికీ ఒకే క్యాలెండర్</div>
<div class="t" id=badge data-maxw=1420 style="left:230px;top:1560px;background:{INK};color:#fff;border-radius:80px;padding:34px 54px 30px 196px;font:900 84px TE"><span style="font:84px AB">2027</span> తెలుగు క్యాలెండర్ <span style="font:84px AB">• FREE PLP</span></div>
<div class="t" id=part style="left:236px;top:1840px;font:84px AB;color:#3A3A40;letter-spacing:2px">PART 2 • JULY – DEC</div>
{chips}
"""
    txt, boxes = render_text(body, scratch, "v3")
    cv.convert("RGB").save(pathlib.Path(scratch) / "v3_base.png")
    cv.alpha_composite(txt)
    b = boxes["badge"]
    ic = P1.square_icon(BLUE, b["h"] - 44)
    cv.alpha_composite(ic, (b["x"] + 30, b["y"] + 22))
    return cv, boxes


def export(cv, out, stem):
    rgb = cv.convert("RGB")
    p4 = out / f"{stem}_3840x2160.png"; rgb.save(p4, optimize=True)
    fhd = rgb.resize((1920, 1080), Image.LANCZOS)
    q = 95
    while True:
        p = out / f"{stem}_1920x1080.jpg"
        fhd.save(p, quality=q, optimize=True, progressive=True, subsampling=0)
        if p.stat().st_size < 1_950_000 or q < 70:
            break
        q -= 3
    hd = rgb.resize((1280, 720), Image.LANCZOS)
    hd.save(out / f"{stem}_1280x720.jpg", quality=93, optimize=True, progressive=True, subsampling=0)
    return hd


def main():
    global THEME_DIR
    out = pathlib.Path(sys.argv[1]); scratch = pathlib.Path(sys.argv[2])
    THEME_DIR = scratch / "theme"
    out.mkdir(parents=True, exist_ok=True); scratch.mkdir(parents=True, exist_ok=True)
    which = sys.argv[3:] or ["v1", "v2", "v3"]
    names = {"v1": "Part2_V5_V1_Foreground", "v2": "Part2_V5_V2_Split", "v3": "Part2_V5_V3_4in1"}
    for v in which:
        cv, boxes = globals()[v](scratch)
        export(cv, out, names[v])
        (scratch / f"{v}_boxes.json").write_text(json.dumps(boxes, indent=1))
        print("done", v)
    hds = [out / f"{names[v]}_1280x720.jpg" for v in ("v1", "v2", "v3")]
    if all(p.exists() for p in hds):
        board = Image.new("RGB", (1280 * 3 + 40, 720 + 20), (24, 24, 28))
        for i, p in enumerate(hds):
            board.paste(Image.open(p), (10 + i * 1290, 10))
        q = 90
        while True:
            board.save(out / "Part2_V5_board.jpg", quality=q, optimize=True, progressive=True)
            if (out / "Part2_V5_board.jpg").stat().st_size < 1_450_000 or q < 60:
                break
            q -= 5


if __name__ == "__main__":
    main()
