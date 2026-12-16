#!/usr/bin/env python3
"""Cut the waist-up pose cut-outs the framed cast (v1.8.0) draws inside its studio cards.

Reads private media only (git-ignored outputs): the V4 reference sheets R01 / R02 / R13 (Chitti, 1448 x 1086 with alpha) and the V9.2 concept /
neutral plates already in public/v9/reference (samba, ananya, editor, chitti concept).  Writes trimmed RGBA PNGs to public/v9/poses/<actor>/<pose>.png
and poses.json (pixel sizes + head width, which the TypeScript side uses to give every Chitti pose the same head size).

Nothing is redrawn and nothing is mirrored: each pose is the supplied picture cropped to its own alpha box (the largest connected piece inside a hand-set box,
so the sheet's gold frames and label pills are left out).  Chitti's poses come from the sheets (upscaled with Lanczos by the card: the R02 / R01 figures are
small, about 50 px of head, and look softer than the R13 / concept ones, which are crisp).  The humans have ONE clean pose each (arms at the sides, waist-up):
the pack has no other clean pose of them (the editor's crying / irritated / celebrating variants carry painted mouths and sliced sleeves, the rig arm layers
leave sleeveless shoulders).

    python3 make-poses.py <character-pack-v4 dir> [public_dir]
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

pack = Path(sys.argv[1])
pub = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).resolve().parents[1] / 'public')
ref, out = pub / 'v9' / 'reference', pub / 'v9' / 'poses'
for d in ('chitti', 'samba', 'ananya', 'editor'):
    (out / d).mkdir(parents=True, exist_ok=True)
meta = {}


def largest_piece(im: Image.Image, grow: int = 7) -> Image.Image:
    """Keep the biggest connected piece of the alpha mask (bridged by `grow` px), drop everything else, crop to it."""
    a = np.array(im)[:, :, 3]
    solid = a > 24
    lab, n = ndimage.label(ndimage.binary_dilation(solid, iterations=grow))
    if n == 0:
        return im
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    keep = lab == (1 + int(np.argmax(sizes)))
    arr = np.array(im)
    arr[:, :, 3] = np.where(keep & solid, arr[:, :, 3], 0)
    res = Image.fromarray(arr)
    return res.crop(res.getbbox())


def head_box(im: Image.Image):
    """(width, centre x, top y) of the glossy head: near-black glass plus its orange rim, the biggest such blob in the top 45 % of the figure."""
    arr = np.array(im.convert('RGBA')).astype(int)
    h = arr.shape[0]
    r, g, b, al = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    black = arr[:, :, :3].max(axis=2) < 52
    rim = (r > 170) & (g > 70) & (g < 175) & (b < 70)
    mask = (al > 200) & (black | rim)
    mask[int(h * 0.45):] = False
    lab, n = ndimage.label(ndimage.binary_closing(mask, iterations=2))
    if n == 0:
        return im.width // 2, im.width // 2, 0
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    ys, xs = np.where(lab == (1 + int(np.argmax(sizes))))
    return int(xs.max() - xs.min() + 1), int((xs.max() + xs.min()) // 2), int(ys.min())


HEAD_UP = 150   # the small R02 figures (36-60 px of head) are enlarged once, here, to this head width with a mild unsharp mask (browsers would blur them more)


def save(actor: str, name: str, im: Image.Image, head: bool = False):
    entry = {}
    if head:
        hw, hx, hy = head_box(im)
        if hw < 100 and name.startswith('r02_'):
            k = HEAD_UP / hw
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
            hw, hx, hy = head_box(im)
        entry = {'head': hw, 'hx': hx, 'hy': hy}
    im.save(out / actor / (name + '.png'), optimize=True)
    meta.setdefault(actor, {})[name] = {'w': im.width, 'h': im.height, **entry}


def sheet(name: str) -> Image.Image:
    return Image.open(pack / 'references' / (name + '.png')).convert('RGBA')


# ---- Chitti: R02 (actions row y 95-365, emotions row y 450-585), R13 (two crisp figures), the concept plate -----------------------------------
r02, r13 = sheet('R02'), sheet('R13')
R02_BOX = {  # waist-up boxes (x0, y0, x1, y1) in the 1448 x 1086 sheet
    'neutral': (360, 99, 475, 262), 'present': (495, 99, 660, 262), 'point': (630, 99, 765, 262), 'index_up': (765, 99, 905, 262),
    'explain': (905, 99, 1055, 262), 'phone_r02': (1060, 99, 1175, 262), 'idea': (1180, 88, 1290, 262), 'thumbs': (1300, 99, 1415, 262),
    'open_palms': (555, 448, 745, 590), 'happy': (735, 440, 905, 590), 'shocked': (910, 440, 1075, 590),
}
for k, box in R02_BOX.items():
    save('chitti', 'r02_' + k, largest_piece(r02.crop(box)), head=True)
# R13 (crisp): row 2, third (phone tap) and fourth (both index up) figures; row 1 second figure (3/4, hand on lapel)
save('chitti', 'phone', largest_piece(r13.crop((790, 540, 1010, 880))), head=True)
save('chitti', 'celebrate', largest_piece(r13.crop((1050, 540, 1370, 900))), head=True)
save('chitti', 'lapel', largest_piece(r13.crop((470, 0, 700, 330))), head=True)
chit = Image.open(ref / 'chitti_concept.png').convert('RGBA')
chit = chit.crop(chit.getbbox())
save('chitti', 'present', chit.crop((0, 0, chit.width, int(chit.height * 0.56))), head=True)

# ---- the humans: arms at the sides, waist-up, from the neutral sheet (Editor A, Madam, Samba) -------------------------------------------------
neutral = Image.open(ref / 'neutral_puppet_source.png').convert('RGBA')
a = np.array(neutral)[:, :, 3]
occ = (a > 20).sum(0) > 3
runs, s = [], None
for i, v in enumerate(occ):
    if v and s is None:
        s = i
    if not v and s is not None:
        runs.append((s, i)); s = None
if s is not None:
    runs.append((s, len(occ)))
figs = []
for x0, x1 in runs:
    f = neutral.crop((max(0, x0 - 6), 0, min(neutral.width, x1 + 6), neutral.height))
    figs.append(f.crop(f.getbbox()))
if len(figs) != 3:
    raise SystemExit('expected three figures on the neutral sheet, found %d' % len(figs))
for actor, f in zip(('samba', 'ananya', 'editor'), figs):
    cut = f.crop((0, 0, f.width, int(f.height * 0.60)))   # head to just under the belt
    save(actor, 'neutral', cut)
(out / 'poses.json').write_text(json.dumps(meta, indent=1) + '\n')
ts = ['// Generated by scripts/make-poses.py: pixel sizes of the pose cut-outs (numbers only; the pictures are private and git-ignored).',
      'export type PoseMeta = { w: number; h: number; head?: number; hx?: number; hy?: number };',
      'export const POSE_META: Record<string, Record<string, PoseMeta>> = ' + json.dumps(meta, indent=1) + ';', '']
(Path(__file__).resolve().parents[1] / 'engine' / 'autodynamic' / 'poseTable.ts').write_text('\n'.join(ts))
print({k: len(v) for k, v in meta.items()}, 'heads:', {k: v.get('head') for k, v in meta['chitti'].items()})
