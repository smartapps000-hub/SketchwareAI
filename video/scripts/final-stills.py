#!/usr/bin/env python3
"""Cut the ten verification stills out of the FINAL MP4 and build the one 10-panel contact sheet (owner's v1.9.0 hard rule 4: VISUAL_STILLS_CHECK).

    python3 scripts/final-stills.py --assembly out/preview/christian9/assembly.json --video <final.mp4> --out out/final-v1.9.0/stills --sheet <contact.jpg>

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
    fps = asm['fps']
    turns = {t['id']: t for sc in asm['scenes'] for t in sc['turns']}
    broll = {}
    for sc in asm['scenes']:
        for b in (sc['stage'].get('broll') or []):
            broll.setdefault(b['kind'], []).append(b)

    def word(turn, roman, nth=0):
        ws = [w for p in turns[turn]['phrases'] for w in p['words']]
        hits = [i for i, w in enumerate(ws) if w['roman'].lower() == roman]
        i = hits[nth]
        return ws, i

    ws, i = word('C12-04', 'white')
    after = ws[i + 1] if i + 1 < len(ws) else ws[i]
    ws14, j = word('C01-14', 'talatikkagaa')
    meme13 = next(sc['stage']['meme'] for sc in asm['scenes'] if (sc['stage'].get('meme') or {}).get('pattern') == 13)
    meme18 = next(sc['stage']['meme'] for sc in asm['scenes'] if (sc['stage'].get('meme') or {}).get('pattern') == 18)
    return [
        ('s01_hero_sheets', 5.0, '00:05', 'opening hero: crisp calendar sheet, ambient actors'),
        ('s02_madam_insult_meme13', meme13['start_f'] / fps + 1.45, '00:21', 'Madam "nuvvu denikee panikiraavuraa!" + meme #13 pill'),
        ('s03_talatikkagaa', ws14[j]['start_f'] / fps + 0.2, '00:49', '"talatikkagaa" caption, strip of six sheets'),
        ('s04_meme18_fan', meme18['start_f'] / fps + 0.6, '00:59', 'meme #18 pill over the six-sheet fan, no accent sound before it'),
        ('s05_fan_no_orbit', 80.0, '01:25', 'six-sheet fan, no orbit / no Sketchware leak'),
        ('s06_layers_pull_apart', broll['exploded_layers'][0]['start_f'] / fps + 3.4, '02:21', 'PULL-APART VIEW: five layer names readable'),
        ('s07_s09_transition', 232.0, '04:05', 'S09 crossfade, no ghost actors'),
        ('s08_workflow', broll['workflow'][0]['start_f'] / fps + 2.5, '04:58', 'whole-workflow diagram, no callout collision'),
        ('s09_chart_2_mins', broll['chart_compare'][0]['start_f'] / fps + 2.6, '05:15', 'Tinycharts finished: "2 Mins" whole'),
        ('s10_white_kyaalendar', after['start_f'] / fps + 0.25, '05:43', 'caption "white kyaalendar"'),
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
