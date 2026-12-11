#!/usr/bin/env python3
"""Frame QA for @aitechapp Shorts against the permanent Shorts theme (theme-tokens.json).

Usage:  <python with numpy + cv2> -I video/scripts/shorts-theme-check.py <render.mp4> \
            [assets/reference-themes/shorts-permanent-theme/theme-tokens.json] [--json]

Checks (each PASS / FAIL, exit code 1 on any FAIL):
  duration   32-40 s (tokens.duration_s)
  canvas     modal bright colour of frames sampled at 2 fps within deltaE76 <= max of the canvas hex,
             on at least min_frames_on_canvas_fraction of the samples (full-bleed proof frames may differ)
  cadence    longest run of still frames (mean abs diff < still_threshold on a 180x320 grey copy)
             <= max_still_s, and longest gap between significant changes (> significant_threshold)
             <= max_gap_significant_change_s; also reports the share of moving frames
  bottom     Canny edge density in the bottom 250 px (scaled to 1920 high) <= edge_density_max,
             in the last cta_last_s[1] seconds <= cta_edge_density_max
  loudness   ffmpeg ebur128 integrated loudness within target +- tolerance, true peak <= max
  sting      heuristic only: the last 1.2 s must not be > sting_rise_lu_flag LU louder (momentary)
             than the median of the 5 s before it. LIMITATION: it cannot tell a Jai Hind sting from
             any other loud ending, nor detect a quiet sting; a human still watches the last 3 s.
Not checked here (needs eyes or other tools): caption contrast 7:1 per word, Tanglish wording,
phone notch, real app screens, brand spelling. See THEME-SPEC-AND-AUDIT.md section 10.
"""
import json
import os
import re
import subprocess
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_TOKENS = os.path.join(HERE, "..", "..", "assets", "reference-themes",
                              "shorts-permanent-theme", "theme-tokens.json")


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64)


def rgb_to_lab(rgb):
    c = np.asarray(rgb, dtype=np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = m @ c / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def delta_e(a, b):
    return float(np.linalg.norm(rgb_to_lab(a) - rgb_to_lab(b)))


def scan_video(path, tok):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        sys.exit(f"cannot open {path}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    w, h = int(cap.get(3)), int(cap.get(4))
    aw, ah = tok["cadence"]["analysis_size"]
    band = int(round(tok["safe_px"]["bottom_clear"] * h / 1920.0))
    step = max(1, int(round(fps / 2)))  # 2 samples per second for colour and bottom band
    diffs, samples, prev, i = [], [], None, 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(fr, (aw, ah), interpolation=cv2.INTER_AREA),
                         cv2.COLOR_BGR2GRAY).astype(np.float32)
        diffs.append(0.0 if prev is None else float(np.mean(np.abs(g - prev))))
        prev = g
        if i % step == 0:
            px = fr.reshape(-1, 3)
            bright = px[px.mean(1) > 200]
            mode = None
            if len(bright) > 0.2 * len(px):
                q = (bright // 2) * 2
                u, c = np.unique(q, axis=0, return_counts=True)
                mode = u[c.argmax()][::-1].astype(float)  # BGR -> RGB
            bot = cv2.cvtColor(fr[h - band:], cv2.COLOR_BGR2GRAY)
            edges = cv2.Canny(bot, 80, 160)
            samples.append((i / fps, mode, float(np.mean(edges > 0))))
        i += 1
    return fps, w, h, i, np.array(diffs), samples


def longest_run(mask, fps):
    best = cur = 0
    for m in mask:
        cur = cur + 1 if m else 0
        best = max(best, cur)
    return best / fps


def longest_gap(idx, n, fps):
    pts = np.concatenate([[0], idx, [n - 1]])
    return float(np.max(np.diff(pts)) / fps) if len(pts) > 1 else n / fps


def loudness(path):
    out = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", path, "-af",
                          "ebur128=peak=true:metadata=0", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summ = out[out.rfind("Summary:"):]
    i_m = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
    p_m = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summ)
    mom = []  # (time s, momentary loudness LUFS) from the per-frame ebur128 log lines
    for line in out.splitlines():
        mm = re.search(r"t:\s*([\d.]+).*?\sM:\s*(-?[\d.]+)", line)
        if mm:
            mom.append((float(mm.group(1)), float(mm.group(2))))
    integ = float(i_m.group(1)) if i_m else None
    peak = float(p_m.group(1)) if p_m and p_m.group(1) != "-inf" else None
    return integ, peak, mom


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv
    if not args:
        sys.exit(__doc__)
    path = args[0]
    tok = json.load(open(args[1] if len(args) > 1 else DEFAULT_TOKENS))
    fps, w, h, n, d, samples = scan_video(path, tok)
    dur = n / fps
    res = {"file": os.path.basename(path), "size": f"{w}x{h}", "fps": round(fps, 3),
           "duration_s": round(dur, 2), "checks": {}}
    C = res["checks"]

    lo, hi = tok["duration_s"]["min"], tok["duration_s"]["max"]
    C["duration"] = {"pass": lo <= dur <= hi, "value": round(dur, 2), "want": [lo, hi]}

    canvas = hex_rgb(tok["canvas"]["hex"])
    des = [delta_e(m, canvas) for _, m, _ in samples if m is not None]
    ok_share = float(np.mean([x <= tok["canvas"]["max_delta_e76"] for x in des])) if des else 0.0
    C["canvas"] = {"pass": ok_share >= tok["canvas"]["min_frames_on_canvas_fraction"],
                   "share_on_canvas": round(ok_share, 3),
                   "median_delta_e": round(float(np.median(des)), 2) if des else None,
                   "want_share": tok["canvas"]["min_frames_on_canvas_fraction"]}

    cd = tok["cadence"]
    still = longest_run(d < cd["still_threshold_meandiff"], fps)
    sig_idx = np.where(d > cd["significant_threshold_meandiff"])[0]
    gap = longest_gap(sig_idx, n, fps)
    moving = float(np.mean(d >= cd["still_threshold_meandiff"]))
    C["cadence"] = {"pass": still <= cd["max_still_s"] and gap <= cd["max_gap_significant_change_s"],
                    "longest_still_s": round(still, 2), "want_still_max": cd["max_still_s"],
                    "longest_gap_significant_s": round(gap, 2),
                    "want_gap_max": cd["max_gap_significant_change_s"],
                    "moving_frames_fraction": round(moving, 3),
                    "hard_cuts_per_s": round(float(np.sum(d > 18) / dur), 3)}

    cta_from = dur - tok["cadence"]["cta_last_s"][1]
    bb = tok["bottom_band"]
    body = [e for t, _, e in samples if t < cta_from]
    cta = [e for t, _, e in samples if t >= cta_from]
    worst_body = max(body) if body else 0.0
    worst_cta = max(cta) if cta else 0.0
    C["bottom_250px"] = {"pass": worst_body <= bb["edge_density_max"] and worst_cta <= bb["cta_edge_density_max"],
                         "max_edge_density_body": round(worst_body, 4),
                         "max_edge_density_cta": round(worst_cta, 4),
                         "want": [bb["edge_density_max"], bb["cta_edge_density_max"]]}

    au = tok["audio"]
    integ, peak, mom = loudness(path)
    C["loudness"] = {"pass": integ is not None and abs(integ - au["integrated_lufs"]) <= au["lufs_tolerance"]
                     and (peak is None or peak <= au["true_peak_max_dbtp"]),
                     "integrated_lufs": integ, "true_peak_dbtp": peak,
                     "want": [au["integrated_lufs"] - au["lufs_tolerance"],
                              au["integrated_lufs"] + au["lufs_tolerance"], au["true_peak_max_dbtp"]]}

    last = [m for t, m in mom if t > dur - 1.2]
    before = [m for t, m in mom if dur - 6.2 < t <= dur - 1.2]
    rise = (max(last) - float(np.median(before))) if last and before else None
    C["no_sting_heuristic"] = {"pass": rise is None or rise <= au["sting_rise_lu_flag"],
                               "last_1_2s_rise_lu": None if rise is None else round(rise, 2),
                               "note": "heuristic: loudness bump in the last 1.2 s only; watch the end"}

    res["pass"] = all(v["pass"] for v in C.values())
    if as_json:
        print(json.dumps(res, indent=2))
    else:
        print(f"{res['file']}  {res['size']} @ {res['fps']} fps, {res['duration_s']} s")
        for k, v in C.items():
            extra = ", ".join(f"{a}={b}" for a, b in v.items() if a != "pass")
            print(f"  {'PASS' if v['pass'] else 'FAIL'}  {k:20s} {extra}")
        print("OVERALL", "PASS" if res["pass"] else "FAIL")
    sys.exit(0 if res["pass"] else 1)


if __name__ == "__main__":
    main()
