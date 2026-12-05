#!/usr/bin/env python3
"""Mask-based colour grade of the owner's face-cam bubble (owner, 5 Dec 2026: "a little colour grade, face masking, not over,
a black shadow on the face, removing it is not enough, improve it about 10 %").

The bubble is a round cut-out of the phone's front camera: a pale wall behind a face that the camera exposed for the wall,
so the face is dark and one side sits in shadow. Only the face is graded (skin mask, holes filled, feathered); the pale
backdrop, the ring and the rest of the screen are untouched.

  python3 face-grade.py frame.png out_dir [--strength 0.10]      # finds the bubble with a Hough circle, writes before / after

Grade (in Lab): fill light = relative lift of L that is stronger where the large-scale light map is darker (the shadow
side) and protected in the highlights; the strength is solved so that the mean face L rises by `strength` (10 %); a small warm
shift (a* +1.5, b* +2.5 at full mask) and 12 % clarity. Needs opencv-python(-headless), numpy.
"""
import argparse, os, sys
import cv2, numpy as np


def find_bubble(bgr):
    g = cv2.GaussianBlur(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (9, 9), 2)
    c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=200, param1=90, param2=40, minRadius=85, maxRadius=125)
    if c is None:
        raise SystemExit("no bubble found")
    # the bubble is the circle whose inside is mostly pale (the wall)
    best = None
    for x, y, r in c[0]:
        yy, xx = np.ogrid[: bgr.shape[0], : bgr.shape[1]]
        m = (xx - x) ** 2 + (yy - y) ** 2 < (r * 0.9) ** 2
        pale = (cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)[m] > 180).mean()
        if best is None or pale > best[0]:
            best = (pale, int(x), int(y), int(r))
    return best[1:]


def face_mask(bgr, cx, cy, r):
    h, w = bgr.shape[:2]
    yy, xx = np.ogrid[:h, :w]
    disc = ((xx - cx) ** 2 + (yy - cy) ** 2 < (r - 4) ** 2).astype(np.uint8)
    ycc = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb)
    skin = ((ycc[..., 1] >= 133) & (ycc[..., 1] <= 178) & (ycc[..., 2] >= 80) & (ycc[..., 2] <= 128) & (ycc[..., 0] > 25) & (ycc[..., 0] < 215)).astype(np.uint8) & disc
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    skin = cv2.morphologyEx(skin, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(skin)
    if n < 2:
        raise SystemExit("no face found")
    k = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    comp = (lab == k).astype(np.uint8)
    cnts, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = cv2.convexHull(max(cnts, key=cv2.contourArea))
    m = np.zeros((h, w), np.uint8)
    cv2.fillConvexPoly(m, hull, 1)           # eyes, brows, moustache are inside the hull: they get the same light
    m = cv2.erode(m, np.ones((5, 5), np.uint8))
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7)
    return np.clip(m * 1.6, 0, 1) * disc, comp


def grade(bgr, cx, cy, r, strength=0.10):
    mask, _ = face_mask(bgr, cx, cy, r)
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    inside = mask > 0.5
    # light map: masked blur of L (normalised so the backdrop does not leak in)
    num = cv2.GaussianBlur(L * mask, (0, 0), 14)
    den = cv2.GaussianBlur(mask, (0, 0), 14) + 1e-6
    lightmap = num / den
    ref = np.percentile(lightmap[inside], 85)
    shade = np.clip((ref - lightmap) / (ref + 1e-6) * 2.2, 0, 1)      # 0 = lit side, 1 = deep shadow
    prot = 1 - (np.clip(L, 0, 255) / 255.0) ** 2                      # protect highlights
    clar = L - cv2.GaussianBlur(L, (0, 0), 3)
    target = L[inside].mean() * (1 + strength)

    def out_L(a):
        Ln = L * (1 + a * (0.4 + 0.6 * shade) * prot) + 0.12 * clar
        return L * (1 - mask) + np.clip(Ln, 0, 255) * mask

    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2
        if out_L(mid)[inside].mean() < target:
            lo = mid
        else:
            hi = mid
    L2 = out_L(hi)
    A2 = A + 1.5 * mask
    B2 = B + 2.5 * mask
    out = cv2.cvtColor(np.stack([L2, A2, B2], -1).clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    stats = {
        "face_pixels": int(inside.sum()),
        "meanL_before": float(L[inside].mean()), "meanL_after": float(L2[inside].mean()),
        "shadow_p10_before": float(np.percentile(L[inside], 10)), "shadow_p10_after": float(np.percentile(L2[inside], 10)),
        "lit_p90_before": float(np.percentile(L[inside], 90)), "lit_p90_after": float(np.percentile(L2[inside], 90)),
        "a_before": float(A[inside].mean() - 128), "a_after": float(A2[inside].mean() - 128),
        "b_before": float(B[inside].mean() - 128), "b_after": float(B2[inside].mean() - 128),
    }
    return out, mask, stats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frame")
    ap.add_argument("out")
    ap.add_argument("--strength", type=float, default=0.10)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    img = cv2.imread(a.frame)
    cx, cy, r = find_bubble(img)
    out, mask, st = grade(img, cx, cy, r, a.strength)
    pad = r + 12
    crop = lambda im: im[max(cy - pad, 0) : cy + pad, max(cx - pad, 0) : cx + pad]
    base = os.path.splitext(os.path.basename(a.frame))[0]
    cv2.imwrite(os.path.join(a.out, base + "_before.png"), crop(img))
    cv2.imwrite(os.path.join(a.out, base + "_after.png"), crop(out))
    print(base, "bubble", (cx, cy, r), {k: round(v, 1) for k, v in st.items()})


if __name__ == "__main__":
    main()
