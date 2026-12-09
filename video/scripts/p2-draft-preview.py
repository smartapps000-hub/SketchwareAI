#!/usr/bin/env python3
"""Part 2 DRAFT preview (720p30 animatic): the mixed draft master + one card per spoken line (Telugu + its phonetic line, design-skill 0b),
the owner's face-cam welcome clip at p2-welcome, a progress bar and a clock.  It is a VOICE / TIMING check, not the Part 2 picture
(the sheets, phone and cursor scenes are not built yet).  Password cards show a PLACEHOLDER chip, never the halves (Rule B).

Usage: wv/bin/python scripts/p2-draft-preview.py --dir DIR_WITH_plan.json_captions.json_master.wav --face-clip CLIP.mp4 --out preview.mp4
Fonts: Noto Sans Telugu 800 (OFL, video/public/fonts, converted woff2 -> ttf in the work dir), DejaVu Sans for Latin text and digits.
Draft previews may be 720p; EVERY final production render is native 4K 3840x2160 (CLAUDE.md, "Render quality rule").
"""
import argparse, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1280, 720, 30
INK, CANVAS, ORANGE, GOLD, MUTED = (17, 17, 20), (245, 245, 247), (255, 121, 0), (255, 194, 71), (96, 96, 108)
HERE = os.path.dirname(os.path.abspath(__file__))
WOFF = os.path.join(HERE, "..", "public", "fonts", "noto-sans-telugu-telugu-800-normal.woff2")
LATIN = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
LATIN_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
TELUGU_RANGE = re.compile(r"[ఀ-౿‌‍]")


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        raise RuntimeError(" ".join(cmd[:3]) + "\n" + r.stderr[-1500:])
    return r


def te_font_path(work):
    ttf = os.path.join(work, "NotoSansTelugu-ExtraBold.ttf")
    if not os.path.exists(ttf):
        from fontTools.ttLib import TTFont
        f = TTFont(WOFF)
        f.flavor = None
        f.save(ttf)
    return ttf


class Fonts:
    def __init__(self, work, te_px, la_px):
        self.te = ImageFont.truetype(te_font_path(work), te_px, layout_engine=ImageFont.Layout.RAQM)
        self.la = ImageFont.truetype(LATIN, int(la_px), layout_engine=ImageFont.Layout.RAQM)

    def runs(self, text):
        out, cur, kind = [], "", None
        for ch in text:
            k = "te" if TELUGU_RANGE.match(ch) else ("sp" if ch == " " else "la")
            if k == "sp":
                k = kind or "la"
            if k != kind and cur:
                out.append((cur, kind))
                cur = ""
            kind = k
            cur += ch
        if cur:
            out.append((cur, kind))
        return out

    def width(self, text):
        return sum((self.te if k == "te" else self.la).getlength(s) for s, k in self.runs(text))

    def draw(self, d, xy, text, fill):
        x, y = xy
        for s, k in self.runs(text):
            f = self.te if k == "te" else self.la
            d.text((x, y), s, font=f, fill=fill, anchor="ls")
            x += f.getlength(s)


def wrap(fonts, text, maxw):
    lines, cur = [], ""
    for w in text.split(" "):
        t = (cur + " " + w).strip()
        if fonts.width(t) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def card(work, c, win, idx):
    te = c["te"]
    size = 58
    while True:
        fonts = Fonts(work, size, size * 0.8)
        lines = wrap(fonts, te, W - 160)
        if len(lines) * size * 1.55 <= 330 or size <= 34:
            break
        size -= 4
    im = Image.new("RGB", (W, H), CANVAS)
    d = ImageDraw.Draw(im)
    # beat chip
    chip = c["beat"] + (("  " + win) if win else "")
    cf = ImageFont.truetype(LATIN, 24)
    cw = int(cf.getlength(chip)) + 40
    d.rounded_rectangle((60, 44, 60 + cw, 92), 24, fill=INK)
    d.text((80, 77), chip, font=cf, fill=(255, 255, 255), anchor="ls")
    for i in range(300):                                    # accent rule, orange -> gold
        t = i / 299.0
        col = tuple(int(ORANGE[k] + (GOLD[k] - ORANGE[k]) * t) for k in range(3))
        d.line((60 + i * 2, 112, 61 + i * 2, 116), fill=col, width=4)
    # Telugu
    y = 210
    for ln in lines:
        fonts.draw(d, (80, y), ln, INK)
        y += int(size * 1.55)
    # phonetic
    pf = ImageFont.truetype(LATIN_R, 26)
    ph = c.get("ph", "")
    py = max(y + 20, 470)
    words, cur, pl = ph.split(" "), "", []
    for w in words:
        t = (cur + " " + w).strip()
        if pf.getlength(t) <= W - 160 or not cur:
            cur = t
        else:
            pl.append(cur)
            cur = w
    if cur:
        pl.append(cur)
    for ln in pl[:4]:
        d.text((80, py), ln, font=pf, fill=MUTED, anchor="ls")
        py += 36
    if c["beat"] in ("p2-pw2a", "p2-pw2b"):
        label = "PASSWORD CARD " + ("2A" if c["beat"].endswith("a") else "2B")
        lf = ImageFont.truetype(LATIN, 20)
        txt = label + "  PLACEHOLDER"
        x0 = 60 + cw + 24
        d.rounded_rectangle((x0, 44, x0 + int(lf.getlength(txt)) + 40, 92), 24, fill=(214, 40, 40))
        d.text((x0 + 20, 76), txt, font=lf, fill=(255, 255, 255), anchor="ls")
    fm = ImageFont.truetype(LATIN_R, 19)
    d.text((60, H - 34), "DRAFT voice (male Telugu, pitch and pace tuned to yours) + coded cards: timing preview, not the Part 2 picture", font=fm, fill=MUTED, anchor="ls")
    p = os.path.join(work, "card_%03d.png" % idx)
    im.save(p)
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--face-clip", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    work = os.path.join(a.dir, "preview_work")
    os.makedirs(work, exist_ok=True)
    caps = json.load(open(os.path.join(a.dir, "captions.json"), encoding="utf-8"))
    plan = json.load(open(os.path.join(a.dir, "plan.json")))
    timing = {z["beat"]: z for z in json.load(open(os.path.join(a.dir, "timing.json"), encoding="utf-8"))}
    total = plan["total"]
    # segment i runs from caption i's start to caption i+1's start (the first from 0, the last to the end)
    starts = [0.0] + [c["start"] for c in caps[1:]] + [total]
    segs = []
    for i, c in enumerate(caps):
        t0, t1 = starts[i], starts[i + 1]
        if c.get("face"):
            out = os.path.join(work, "seg_%03d.mp4" % i)
            run(["ffmpeg", "-v", "error", "-y", "-i", a.face_clip, "-an", "-vf", "scale=%d:%d:flags=lanczos,fps=%d,tpad=stop_mode=clone:stop_duration=2" % (W, H, FPS),
                 "-t", "%.3f" % (t1 - t0), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", out])
        else:
            w = timing.get(c["beat"], {}).get("window_s")
            png = card(work, c, "", i)
            out = os.path.join(work, "seg_%03d.mp4" % i)
            run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", str(FPS), "-i", png, "-t", "%.3f" % (t1 - t0), "-c:v", "libx264", "-preset", "veryfast",
                 "-tune", "stillimage", "-crf", "22", "-pix_fmt", "yuv420p", out])
        segs.append(out)
    lst = os.path.join(work, "segs.txt")
    open(lst, "w").write("".join("file '%s'\n" % s for s in segs))
    silent = os.path.join(work, "silent.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])
    bar = "drawbox=x=0:y=ih-8:w='iw*t/%.3f':h=8:color=0xFF7900@1:t=fill" % total
    clock = ("drawtext=fontfile=%s:text='%%{pts\\:gmtime\\:0\\:%%M\\\\\\:%%S}':x=w-130:y=60:fontsize=30:fontcolor=0x111114:box=0" % LATIN)
    run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", os.path.join(a.dir, "master.wav"), "-vf", bar + "," + clock, "-c:v", "libx264", "-preset", "medium", "-crf", "24",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", "%.3f" % total, "-movflags", "+faststart", a.out])
    print("preview:", a.out, "%d:%02d" % (total // 60, total % 60), "%d segments" % len(segs))


if __name__ == "__main__":
    main()
