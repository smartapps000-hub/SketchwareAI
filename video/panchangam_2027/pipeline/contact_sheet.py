import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
SP = Path('/tmp/scratch'); V = SP / 'full' / 'panchangam_2027_full_preview_720p.mp4'; TMP = SP / 'full' / 'cs'; TMP.mkdir(exist_ok=True)
TL = json.load(open(SP / 'wt_noether/video/src/panch/timeline.json')); FPS = 30
def grab(f):
    p = TMP / f'f{f}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-ss', f'{f / FPS:.4f}', '-i', str(V), '-frames:v', '1', str(p)], check=True)
    return Image.open(p).convert('RGB')
def mmss(f): s = int(f / FPS); return f'{s // 60:02d}:{s % 60:02d}'
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
T = {t['id']: t for t in TL['turns']}
mid = lambda i, q=0.55: T[i]['f0'] + int((T[i]['f1'] - T[i]['f0']) * q)
pw = TL['pw']; ic = TL['icard']
o = T['T12-03']; sig_end = round(o['f0'] + (o['f1'] - o['f0']) * 0.46) + 40
panels = [
  ('1  Teaser: AiTechApp cursive pen signature', 298),
  ('2  A-roll comedy trio + 3-round tracker', mid('T01-03', 0.6)),
  ('3  Comic micro-gags (suitcase / wobble / stamp / tag)', [mid('T03-02'), mid('T05-02'), mid('T06-03'), mid('T08-02')]),
  ('4  Password card 1/2 (T03-03)', pw[0]['f0'] + 40),
  ('5  360° Jan exploded orbit (T04-03)', mid('T04-03', 0.5)),
  ('6  C-roll: PixelLab layer lock (real screen)', mid('T05-03', 0.4)),
  ('7  T06-05 i-Card pointer · starts ' + ic['turn_start_mmss'], ic['f0'] + 40),
  ('8  T08 resolution microscope (200px vs 4500x6000)', mid('T08-03', 0.75)),
  ('9  T10 12-month carousel + aitechapp.in', mid('T10-01', 0.95)),
  ('10 Password card 2/2 (T11-01)', pw[1]['f0'] + 40),
  ('11 T12 outro: cursive AiTechApp signature', sig_end),
  ('12 VERIFY', None),
]
tw, th = 640, 360; cols, rows = 4, 3; head = 28
sheet = Image.new('RGB', (cols * tw, rows * (th + head)), (24, 20, 16)); d = ImageDraw.Draw(sheet)
for i, (name, f) in enumerate(panels):
    x, y = (i % cols) * tw, (i // cols) * (th + head)
    d.text((x + 8, y + 5), name, fill=(255, 226, 160), font=font)
    if f is None:
        d.rectangle([x, y + head, x + tw - 1, y + head + th - 1], fill=(244, 238, 226))
        d.text((x + 14, y + head + 8), '38/38 turns in the timeline (T01-01 ... T12-03)', fill=(20, 20, 20), font=font)
        for k, t in enumerate(TL['turns']):
            cx, cy = x + 14 + (k % 6) * 104, y + head + 40 + (k // 6) * 26
            d.text((cx, cy), 'v ' + t['id'], fill=(22, 120, 60), font=small)
        d.text((x + 14, y + head + 40 + 7 * 26 + 2), f"T06-05 i-Card: turn starts {ic['turn_start_mmss']} (card phrase {ic['phrase_mmss']})", fill=(20, 20, 20), font=small)
        d.text((x + 14, y + head + 40 + 7 * 26 + 22), f"Passwords: PASSWORD 1/2 at {mmss(pw[0]['f0'])}, 2/2 at {mmss(pw[1]['f0'])}", fill=(20, 20, 20), font=small)
        d.text((x + 14, y + head + 40 + 7 * 26 + 42), f"Total {TL['total_s']:.2f} s, {TL['total']} frames; Short window {TL['short_window']['from_s']:.0f}-{TL['short_window']['to_s']:.0f} s", fill=(20, 20, 20), font=small)
        continue
    if isinstance(f, list):
        for k, ff in enumerate(f):
            im = grab(ff).resize((tw // 2, th // 2)); sheet.paste(im, (x + (k % 2) * (tw // 2), y + head + (k // 2) * (th // 2)))
        continue
    sheet.paste(grab(f).resize((tw, th)), (x, y + head))
    d.text((x + tw - 62, y + 5), mmss(f), fill=(255, 255, 255), font=font)
sheet.save(SP / 'full' / 'contact_sheet_full_12panel.jpg', quality=90)
print('ok')
