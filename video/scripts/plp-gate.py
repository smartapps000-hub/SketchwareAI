#!/usr/bin/env python3
"""Pre-Render Visual Defect Gate for the PixelLab tutorial (design-skill: "Pre-Render Visual & Audio Defect Gate").

Renders still frames of every scene (local t = 0.35 s, 0.9 s, every ~5 s, and 0.4 s before the end) from the current bundle with the
GateProbe switched on and reports, per frame:
  CLASH    two text boxes from different elements overlap (> 8 % of the smaller one)
  OUTSIDE  text leaves the 1920 x 1080 canvas
  SPARSE   fewer than two visible objects (text boxes + pictures + shadowed cards): an empty or lone-word frame
  BLANK    fewer than 0.4 % of the pixels differ from the studio canvas
  COVER    a caption hidden under a picture, or an arrow running through a caption
  CLIPPED  text cut off sideways by a phone screen / card edge (a hard-cut word)
  SAMEAS   a scene frame at +5 s that has not changed (blurred 96 x 54 frames: mean difference < 1 level and < 1 % of the cells moved):
           a frozen hold; the slow grid drift does not count as change
Usage:  python3 scripts/plp-gate.py [scene ids ...] [--every 5] [--jobs 3]     (bundle: /tmp/plp-bundle, rebuild after every TSX edit)
Exit code 1 when any defect is found. Stills land in $GATE_DIR (default /tmp/plp-gate)."""
import json, os, subprocess, sys, threading, http.server, socketserver
import numpy as np
try:
    import cv2
except ImportError:
    print("needs opencv (use the wv/bin/python)"); sys.exit(2)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("GATE_DIR", "/tmp/plp-gate")
os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{ROOT}/src/data/plpTimeline.json"))
SC = {s["id"]: s for s in TL["scenes"]}
args = [a for a in sys.argv[1:] if not a.startswith("--")]
every = 5.0
jobs = 3
for i, a in enumerate(sys.argv):
    if a == "--every": every = float(sys.argv[i + 1]); args = [x for x in args if x != sys.argv[i + 1]]
    if a == "--jobs": jobs = int(sys.argv[i + 1]); args = [x for x in args if x != sys.argv[i + 1]]
VERBOSE = "--verbose" in sys.argv
ids = args or [s["id"] for s in TL["scenes"]]

got = {}
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get("content-length", 0)); body = self.rfile.read(n).decode()
        try: d = json.loads(body); got[d["frame"]] = d
        except Exception: pass
        self.send_response(204); self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers()
    def do_OPTIONS(self):
        self.send_response(204); self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Access-Control-Allow-Methods", "POST"); self.send_header("Access-Control-Allow-Headers", "*"); self.end_headers()
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), H); srv.daemon_threads = True
PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

samples = []   # (scene id, t, frame)
for i in ids:
    s = SC[i]; dur = s["frames"] / 60
    ts = {0.35, 0.9, max(0.4, dur - 0.4)}
    t = every
    while t < dur - 0.6: ts.add(round(t, 2)); t += every
    for t in sorted(x for x in ts if x < dur - 0.05):
        samples.append((i, t, int(round((s["start"] + t) * 60))))
print(f"{len(samples)} frames in {len(ids)} scenes")

def shot(smp):
    i, t, fr = smp
    out = f"{OUT}/{i}_{t:.2f}.png"
    props = json.dumps({"gate": True, "gatePort": PORT})
    r = subprocess.run(["npx", "remotion", "still", os.environ.get("BUNDLE", "/tmp/plp-bundle"), "PlpTutorial", out, f"--frame={fr}", f"--props={props}", "--log=error", "--scale=0.5"],
                       cwd=ROOT, capture_output=True, text=True, timeout=300)
    return smp, out, r.returncode

from concurrent.futures import ThreadPoolExecutor
bad = 0
rows = []
with ThreadPoolExecutor(jobs) as ex:
    for smp, out, rc in ex.map(shot, samples):
        rows.append((smp, out, rc))
canvas = np.array([245, 245, 247], np.float32)
prev = {}
for (i, t, fr), out, rc in rows:
    flags = []
    if rc != 0 or not os.path.exists(out): flags.append("RENDER-FAILED"); print(f"{i}@{t:.2f}  {flags}"); bad += 1; continue
    im = cv2.imread(out).astype(np.float32)[:, :, ::-1]
    d1 = np.abs(im - canvas).max(axis=2)
    d2 = np.abs(im - np.array([229, 229, 234], np.float32)).max(axis=2)
    content = float(((d1 > 26) & (d2 > 26)).mean())
    g = got.get(fr, {})
    if g and g.get("ink", 0) + g.get("objs", 0) < 2: flags.append(f"SPARSE(text {g.get('ink')}, objects {g.get('objs')})")   # no exemptions: fix the scene, not the gate
    if content < 0.004: flags.append(f"BLANK({content*100:.1f}%)")
    if g.get("clash"): flags.append("CLASH " + "; ".join(g["clash"][:3]))
    if g.get("cut"): flags.append("CLIPPED " + "; ".join(g["cut"][:3]))
    if g.get("cover"): flags.append("COVER " + "; ".join(g["cover"][:3]))
    if g.get("outside"): flags.append("OUTSIDE " + ", ".join(g["outside"][:3]))
    if not g: flags.append("NO-PROBE")
    # 96 x 54 and blurred: the slow background drift (grid, parallax) moves a few pixels and must not count as "alive"
    small = cv2.GaussianBlur(cv2.resize(im, (96, 54), interpolation=cv2.INTER_AREA), (5, 5), 0).astype(np.float32)
    k = (i, round(t - every, 2))
    if every >= 2.0 and k in prev:   # SAMEAS compares with the sample `every` s earlier: only meaningful at the 5 s spacing
        md = float(np.abs(small - prev[k]).mean()); big = float((np.abs(small - prev[k]).max(axis=2) > 12).mean())
        if VERBOSE: print(f"    {i}@{t:.2f} vs {k[1]}s: mean diff {md:.2f}, {big*100:.1f}% of the 96x54 cells changed")
        if md < 1.0 and big < 0.01: flags.append(f"SAMEAS@{k[1]}s(mean {md:.2f})")
    prev[(i, t)] = small
    if VERBOSE: print(f"  {i}@{t:.2f} ink={g.get('ink')} objs={g.get('objs')} content={content*100:.1f}% root={g.get('root')} seq={g.get('sc')}")
    if flags: bad += 1; print(f"{i}@{t:.2f}  " + " | ".join(flags))
print(f"GATE: {len(rows)} frames checked, {bad} with defects")
sys.exit(1 if bad else 0)
