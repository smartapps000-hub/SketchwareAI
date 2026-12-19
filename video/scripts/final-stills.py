#!/usr/bin/env python3
"""Cut the ten verification stills out of the FINAL MP4 and build the one 10-panel contact sheet (owner's v1.9.0 hard rule 4: VISUAL_STILLS_CHECK; v2.0.0 anchors: the 18 Dec 2026 micro-polish moments).

    python3 scripts/final-stills.py --assembly out/preview/christian10/assembly.json --video <final.mp4> --out out/final-v2.0.0/stills --sheet <contact.jpg>

The ten anchors are CONTENT anchors: the directive named timestamps of the v1.8.0 cut (00:05, 00:21, 00:49, 00:59, 01:25, 02:21, 04:05, 04:58,
05:15, 05:43); v1.9.0 is shorter, so every anchor is looked up in assembly.json by what it must show (a turn, a word, a b-roll window) and the
panel label carries both the new time and the directive's time. Standard library + Pillow + ffmpeg; the stills are read from the encoded MP4,
not from the renderer, so what is inspected is what is delivered.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path


def anchors(asm):
    """v2.0.0: the nine moments of the owner's 18 Dec 2026 micro-polish directive (00:17, 00:54, 01:36, 02:05, 03:36, 04:13, 04:34, 05:05, 05:22) plus one situation-scene fill."""
    fps = asm['fps']
    turns = {t['id']: t for sc in asm['scenes'] for t in sc['turns']}
    scenes = {sc['id']: sc for sc in asm['scenes']}
    memes = {(sc['stage'].get('meme') or {}).get('pattern'): sc['stage']['meme'] for sc in asm['scenes'] if sc['stage'].get('meme')}
    broll = {}
    for sc in asm['scenes']:
        for b in (sc['stage'].get('broll') or []):
            broll.setdefault(b['kind'], []).append(b)
    tap = lambda sid, target: next(t for t in scenes[sid]['stage']['taps'] if t['target'] == target)
    badge = lambda kind: next(b for b in asm['finale']['badges'] if b['kind'] == kind)
    zb, dw = scenes['S02S']['stage']['zip_burst'], scenes['S04S']['stage']['date_warn']
    s09 = scenes['S09S']
    return [
        ('s01_meme13_clear_of_header', memes[13]['start_f'] / fps + 1.0, '00:17', 'meme #13 pill: only the Telugu punchline, clear of the PRINT SHOP header'),
        ('s02_c01_08_no_laugh', turns['C01-08']['speech_start_f'] / fps + 0.3, '00:54', 'start of "nuvvu teesey vellipo!" (the bibhatsa sting that sounded like a laugh is gone)'),
        ('s03_zip_burst', zb['open_f'] / fps + 0.7, '01:36', 'ZIP box burst: six .plp file cards fly out'),
        ('s04_date_lock', dw['ok_f'] / fps + 0.6, '02:05', 'sample date box snaps to a green lock, Layers panel first'),
        ('s05_layers_header_lock', tap('S08D', 'lock2')['tap_f'] / fps + 0.7, '03:36', 'Layers panel with the Header artwork row and its lock highlighted (no save-as popup)'),
        ('s06_png_dialog_crisp', tap('S10D', 'png')['tap_f'] / fps + 0.8, '04:13', 'PNG save-as dialog alone, one crisp swap (no "transppggncys")'),
        ('s07_workflow_built', broll['workflow'][0]['start_f'] / fps + 4.0, '04:34', 'THE WHOLE WORKFLOW fully built and still on screen'),
        ('s08_finale_link', badge('link')['start_f'] / fps + 1.4, '05:05', 'end screen: six-sheet grid + the free-link badge'),
        ('s09_finale_next', badge('next')['start_f'] / fps + 1.4, '05:22', 'end screen: comment badge + next-video teaser card'),
        ('s10_situation_fill', (s09['start_f'] + s09['end_f']) / 2 / fps, 'extra', 'a situation scene (S09S): the phone, a hint ring and chips instead of an empty dot grid'),
    ]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--assembly', required=True)
    ap.add_argument('--video', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--sheet', required=True)
    a = ap.parse_args()
    asm = json.loads(Path(a.assembly).read_text())
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob('*.png'):
        old.unlink()
    plan = anchors(asm)
    for name, t, _, _ in plan:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.3f' % t, '-i', a.video, '-frames:v', '1', str(out / (name + '.png'))], check=True)
    from PIL import Image, ImageDraw, ImageFont
    font = None
    for cand in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if Path(cand).exists():
            font = ImageFont.truetype(cand, 26)
            small = ImageFont.truetype(cand.replace('-Bold', ''), 20) if Path(cand.replace('-Bold', '')).exists() else font
            break
    if font is None:
        font = small = ImageFont.load_default()
    cw, ch, gap, head = 800, 450, 16, 64
    cols, rows = 2, 5
    W, H = cols * cw + (cols + 1) * gap, rows * (ch + head) + (rows + 1) * gap
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    for k, (name, t, req, what) in enumerate(plan):
        r, c = divmod(k, cols)
        x, y = gap + c * (cw + gap), gap + r * (ch + head + gap)
        im = Image.open(out / (name + '.png')).convert('RGB').resize((cw, ch), Image.LANCZOS)
        sheet.paste(im, (x, y + head))
        d.text((x, y + 2), '%d  %d:%02d.%d  (asked %s)' % (k + 1, int(t) // 60, int(t) % 60, int(t * 10) % 10, req), font=font, fill=(255, 196, 71))
        d.text((x, y + 35), what, font=small, fill=(235, 235, 240))
    sheet.save(a.sheet, 'JPEG', quality=90)
    print('wrote %d stills -> %s and %s (%dx%d)' % (len(plan), out, a.sheet, W, H))
    for name, t, req, what in plan:
        print('  %-28s %7.2f s  (directive %s)  %s' % (name, t, req, what))


if __name__ == '__main__':
    sys.exit(main())
