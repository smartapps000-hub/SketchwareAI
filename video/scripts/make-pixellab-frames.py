#!/usr/bin/env python3
"""Stage the owner's REAL PixelLab phone screenshots as layers for the tutorial's phone (v1.7.0).

The screenshots are the owner's own phone captures (his hand marks painted out) and show a third-party app, so they live only in the private
sources repository (sources/references/pixellab-ui-steps/); this script reads them from there and writes git-ignored layers to
public/captures/pixellab/. Nothing it writes is ever committed (video/.gitignore).

  python3 -I scripts/make-pixellab-frames.py <pixellab-ui-steps folder> <video/public folder>

Layers (all 1080 x 2400 phone pixels unless noted):
  chrome.png       the app's real top toolbar (screenshot 02) and bottom tray + tool bar (screenshot 03) with the canvas cut out (transparent)
  layers_panel.png the real layers panel of the owner's June 2027 file, lock / pencil / eye / bin icons (screenshot 02, 592 x 1590)
  menu_save.png    the real "save as project / save as image" popup (screenshot 03)
  dlg_jpg.png      the real export card, jpg + custom size (screenshot 04); dlg_png.png the same card on png + ultra (screenshot 06)
  home_folder.png  the owner's home-screen folder with the AiTech, ZArchiver and PixelLab icons (the emblem-painted copy from derived/)
Honest note: these are stills of the real interface used as the surface of a coded animation (taps are choreography), not a screen recording.
"""
import sys
from pathlib import Path
from PIL import Image

src, pub = Path(sys.argv[1]), Path(sys.argv[2])
full = src / 'full_1080x2400'
out = pub / 'captures' / 'pixellab'
out.mkdir(parents=True, exist_ok=True)
rd = lambda name: Image.open(full / name).convert('RGB')
s02, s03, s04, s06 = rd('02_pixellab_layers_panel_june2027.png'), rd('03_pixellab_save_as_image_menu.png'), rd('04_pixellab_export_jpg_custom.png'), rd('06_pixellab_export_png_ultra_ready.png')

CANVAS_TOP, CANVAS_BOT = 386, 1728
chrome = Image.new('RGBA', (1080, 2400), (0, 0, 0, 0))
chrome.paste(s02.crop((0, 0, 1080, CANVAS_TOP)).convert('RGBA'), (0, 0))
chrome.paste(s03.crop((0, CANVAS_BOT, 1080, 2400)).convert('RGBA'), (0, CANVAS_BOT))
chrome.save(out / 'chrome.png', optimize=True)
s02.crop((0, 396, 592, 1986)).save(out / 'layers_panel.png', optimize=True)
s03.crop((284, 262, 766, 478)).save(out / 'menu_save.png', optimize=True)
s04.crop((47, 445, 1033, 1835)).save(out / 'dlg_jpg.png', optimize=True)
s06.crop((47, 545, 1033, 1735)).save(out / 'dlg_png.png', optimize=True)
home = src / 'derived' / 's01_home_folder_emblem_painted_for_video.png'
Image.open(home if home.exists() else full / '01_home_folder_zarchiver_pixellab.png').convert('RGB').save(out / 'home_folder.jpg', quality=92)
print('wrote', sorted(p.name for p in out.iterdir()), '->', out)
