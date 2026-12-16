#!/usr/bin/env python3
"""Cut the whole-body character plates the video engine draws (v1.6.0): unbroken, photoreal, no layered arms, no painted mouths.

Reads the V9.2 pack's reference sheets from public/v9/reference/ (private media, fetched by fetch-sources.sh, git-ignored) and writes
trimmed RGBA PNGs to public/v9/plates/ (also git-ignored) plus plates.json (pixel sizes the TypeScript side reads).

  samba   <- reference/samba_concept.png     (the owner's concept plate; used because the owner asked for him in this video)
  ananya  <- reference/ananya_concept.png
  chitti  <- reference/chitti_concept.png    (navy suit, the Sketchware AI mark as its own head, rendered at full resolution)
  editor  <- the right-hand figure of reference/neutral_puppet_source.png (teal shirt, arms at the sides, natural face)

Nothing is redrawn: each plate is the supplied picture cropped to its own alpha box.   python3 make-plates.py [public_dir]
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

pub = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'public')
ref, out = pub / 'v9' / 'reference', pub / 'v9' / 'plates'
out.mkdir(parents=True, exist_ok=True)


def trim(im):
    return im.crop(im.getbbox())


def figures(im):
    """Column runs of the neutral sheet: one RGBA crop per standing person, left to right."""
    a = np.array(im)[:, :, 3]
    occ = (a > 20).sum(0) > 3
    runs, s = [], None
    for i, v in enumerate(occ):
        if v and s is None: s = i
        if not v and s is not None: runs.append((s, i)); s = None
    if s is not None: runs.append((s, len(occ)))
    return [trim(im.crop((max(0, x0 - 6), 0, min(im.width, x1 + 6), im.height))) for x0, x1 in runs]


sizes = {}
for name, src in (('samba', 'samba_concept.png'), ('ananya', 'ananya_concept.png'), ('chitti', 'chitti_concept.png')):
    im = trim(Image.open(ref / src).convert('RGBA'))
    im.save(out / (name + '.png'), optimize=True); sizes[name] = list(im.size)
figs = figures(Image.open(ref / 'neutral_puppet_source.png').convert('RGBA'))
if len(figs) != 3: raise SystemExit('expected three figures on the neutral sheet, found %d' % len(figs))
figs[2].save(out / 'editor.png', optimize=True); sizes['editor'] = list(figs[2].size)
(out / 'plates.json').write_text(json.dumps(sizes) + '\n')
print('plates:', sizes)
