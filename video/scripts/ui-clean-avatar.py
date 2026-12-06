#!/usr/bin/env python3
"""Paints the old "Ai Tech Apps YOUTUBE" avatar pill (second toolbar row, left) out of the owner's real PixelLab screenshots s02-s06
(owner's rule: no "AI TECH APPS" mark; Opus audit, 6 Dec 2026). The toolbar row is a flat colour (#333333, dimmed #141414 while a dialog is open):
the pill's box is filled with the median colour of a clean strip of the same row and its border feathered by a small inpaint.
Usage: python3 scripts/ui-clean-avatar.py [DIR=public/assets/tutorial/ui]   (in place; keep the unpatched files outside the folder first)
The screenshots themselves are the owner's private material and stay git-ignored."""
import sys, os, cv2, numpy as np
d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public/assets/tutorial/ui")
x0, x1, y0, y1 = 6, 238, 252, 384
for f in ["s02.png", "s03.png", "s03c.png", "s04.png", "s05.png", "s06.png"]:
    p = os.path.join(d, f)
    im = cv2.imread(p)
    col = np.median(im[y0:y1, 246:312].reshape(-1, 3), axis=0)
    out = im.copy()
    out[y0:y1, x0:x1] = col
    mask = np.zeros(im.shape[:2], np.uint8)
    mask[y0:y1, x0:x1] = 255
    edge = cv2.dilate(mask, np.ones((9, 9), np.uint8)) - cv2.erode(mask, np.ones((9, 9), np.uint8))
    cv2.imwrite(p, cv2.inpaint(out, edge, 3, cv2.INPAINT_TELEA))
    print(f, "painted", col.astype(int).tolist())
