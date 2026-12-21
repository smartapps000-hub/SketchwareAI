#!/usr/bin/env python3
"""Master clock of the full tutorial: reads public/vo/<TURN_ID>.wav when it exists (measured length) and otherwise a reading-speed estimate, applies the
stage-banter rhythm of SKILL.md (B_START = A_END + 280 ms, T04 + 500 ms), and writes src/panch/timeline.json with the turns, caption chunks, reaction cuts,
SFX cue list (names only: the audio script resolves them to verified CC0 files), password / i-card windows.

  python3 -I scripts/panch_timeline.py <video dir>        (writes <video>/src/panch/timeline.json)
"""
import json, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import panch_script as P

ROOT = Path(sys.argv[1]); FPS = 30
VO = ROOT / "public" / "vo"
TEASER = 300                                  # 00:00-00:10 teaser (frames)
START = 10.0 + 0.20                           # narration starts cleanly after 00:10.0
TAIL = 0.30                                   # the WAV tail pad of scripts/gemini-api.mjs (600 ms after the sign-off)

def measured(tid):
    f = VO / f"{tid}.wav"
    if not f.exists(): return None
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True)
    try: return max(0.2, float(r.stdout.strip()) - TAIL)      # speech length (the pad is silence)
    except ValueError: return None

# SKILL.md audition patterns: group -> (A_END offset sfx, B_END offsets..), all relative to measured turn ends.  reaction_cut = visual 700 ms.
PATTERN = {
  "T01": dict(a=[(0.0, "vinyl_record_scratch", 0.13)], b=[(0.04, "pen_scribble", 0.22)], react=0.28),
  "T02": dict(a=[(0.05, "wrong_buzzer", 0.14)], b=[(0.08, "ui_pop", 0.14)], react=0.25),
  "T03": dict(a=[(0.0, "vinyl_record_scratch", 0.17)], b=[(0.07, "ui_whoosh", 0.16)], react=0.28),
  "T04": dict(a=[], b=[(0.06, "rimshot", 0.16)], react=0.26, gap=0.5, snap=(0.0, 0.16)),
  "T05": dict(a=[(0.0, "wrong_buzzer", 0.18)], b=[(0.07, "ui_pop", 0.12)], react=0.25),
  "T06": dict(a=[], b=[(0.05, "rimshot", 0.18)], react=0.26, snap=(0.08, 0.16)),
  "T07": dict(a=[(0.0, "vinyl_record_scratch", 0.13)], b=[(0.04, "pen_scribble", 0.22)], react=0.28),
  "T08": dict(a=[], b=[(0.05, "rimshot", 0.18)], react=0.26, snap=(0.08, 0.16)),
  "T09": dict(a=[(0.05, "ui_pop", 0.10)], b=[(0.06, "ui_pop", 0.10)], react=0.24),
  "T10": dict(a=[], b=[], react=None),
  "T11": dict(a=[], b=[], react=None),
  "T12": dict(a=[(0.05, "ui_pop", 0.09)], b=[], react=0.08),
}
BANTER_GAP = 0.28
BEAT_GAP = 0.40                               # major beat shift (H after a punch / group change), 350-450 ms
REACT_HOLD = 0.70

turns = []; t = START
prev = None
sfx = []; react = []; snaps = []
for tid, spk, text in P.TURNS:
    grp = tid[:3]; pat = PATTERN[grp]
    est = P.estimate_seconds(spk, text); m = measured(tid)
    dur = m if m else est
    if prev is None: gap = 0.0
    else:
        pg, pspk = prev["id"][:3], prev["spk"]
        if pspk == "A" and spk == "B" and pg == grp: gap = pat.get("gap", BANTER_GAP)
        elif pspk == "B" and PATTERN[pg]["react"] is not None: gap = PATTERN[pg]["react"] + REACT_HOLD * (1.0 if PATTERN[pg]["react"] > 0.1 else 0.0) + 0.0   # reaction cut sits between the punch and the next beat
        else: gap = BEAT_GAP
    if prev is not None and prev["spk"] == "B" and PATTERN[prev["id"][:3]]["react"] is None: gap = BEAT_GAP
    t += gap
    f0 = round(t * FPS)
    chunks = P.caption_chunks(text)
    wsum = sum(c[1] for c in chunks) or 1
    cap = []; acc = 0.0
    for txt, w in chunks:
        a = acc / wsum; b = (acc + w) / wsum; acc += w
        cap.append([round((t + a * dur) * FPS), round((t + b * dur) * FPS), txt])
    row = dict(id=tid, spk=spk, voice=P.VOICE[spk], tag=P.TAG[spk], pan=P.PAN[spk], t0=round(t, 3), dur=round(dur, 3), t1=round(t + dur, 3), f0=f0, f1=round((t + dur) * FPS),
               measured=bool(m), est=round(est, 3), vo=(f"vo/{tid}.wav" if m else None), cap=cap)
    turns.append(row)
    # banter cues (SKILL.md): A turn followed by its B turn
    if prev is not None and prev["spk"] == "A" and spk == "B" and prev["id"][:3] == grp:
        for off, name, mx in pat["a"]: sfx.append(dict(t=round(prev["t1"] + off, 3), name=name, max=mx, pan=-0.12, turn=prev["id"], rel="A_END"))
        if pat.get("snap"): snaps.append(dict(t=round(prev["t1"] + pat["snap"][0], 3), dur=pat["snap"][1], turn=prev["id"]))
    if spk == "B" and pat["react"] is not None:
        for off, name, mx in pat["b"]: sfx.append(dict(t=round(t + dur + off, 3), name=name, max=mx, pan=0.12, turn=tid, rel="B_END"))
        # reaction cut 700 ms (not in T12-02 where the trophy payoff needs the UI clear: shorter 8 ms offset kept as the pattern says)
        react.append(dict(f0=round((t + dur + pat["react"]) * FPS), f1=round((t + dur + pat["react"] + REACT_HOLD) * FPS), turn=tid, who="A"))
    prev = row; t += dur
total_s = t + 1.2                              # outro settle
total = TEASER + 0 + round(max(0, total_s - 10.0) * FPS) + 0
total = round(total_s * FPS)

def turn(tid): return next(x for x in turns if x["id"] == tid)
def phrase_at(tid, frac0, frac1):
    x = turn(tid); return round((x["t0"] + frac0 * x["dur"]) * FPS), round((x["t0"] + frac1 * x["dur"]) * FPS)
def frac_of(tid, phrase_start, phrase_end=None):
    """syllable-weighted position of a phrase inside a turn (uniform speaking rate assumption; replaced by STT word times when real audio arrives)"""
    text = next(x[2] for x in P.TURNS if x[0] == tid)
    i = text.index(phrase_start); j = i + len(phrase_end or phrase_start) if phrase_end is None else text.index(phrase_end) + len(phrase_end)
    tot = max(1, P.syllables(text)); return P.syllables(text[:i]) / tot, P.syllables(text[:j]) / tot

pw = []
a0, a1 = frac_of("T03-03", "ఇప్పుడు స్క్రీన్ మీద కనిపిస్తున్న పాస్‌వర్డ్‌తో")
x = turn("T03-03"); s0 = round((x["t0"] + a0 * x["dur"] - 0.35) * FPS)
pw.append(dict(badge="PASSWORD 1/2", turn="T03-03", f0=s0, f1=s0 + round(5.0 * FPS), phrase_f0=round((x["t0"] + a0 * x["dur"]) * FPS)))
b0, b1 = frac_of("T11-01", "జిప్ పాస్‌వర్డ్ రెండోసారి ఇప్పుడే స్క్రీన్ మీద కనిపిస్తోంది")
x = turn("T11-01"); s1 = round((x["t0"] + b0 * x["dur"] - 0.35) * FPS)
pw.append(dict(badge="PASSWORD 2/2", turn="T11-01", f0=s1, f1=s1 + round(5.0 * FPS), phrase_f0=round((x["t0"] + b0 * x["dur"]) * FPS)))
c0, c1 = frac_of("T06-05", "ఇప్పుడే పైన ఐ కార్డ్‌లో పడుతుంది")
x = turn("T06-05")
icard = dict(turn="T06-05", turn_start_s=x["t0"], turn_start_mmss="%02d:%02d" % divmod(int(x["t0"]), 60), phrase_s=round(x["t0"] + c0 * x["dur"], 2),
             phrase_mmss="%02d:%02d" % divmod(int(x["t0"] + c0 * x["dur"]), 60), f0=round((x["t0"] + max(0, c0 - 0.06) * x["dur"]) * FPS), f1=x["f1"] + 12)
# ~60-90 s bonus Short window: the cleanest self-contained stretch = the T04-T05 layers + lock story
sh0, sh1 = turn("T04-01")["t0"], turn("T05-03")["t1"]
midpoint = total_s / 2

groups = []
for g in sorted({x["id"][:3] for x in turns}):
    xs = [x for x in turns if x["id"].startswith(g)]; groups.append(dict(id=g, f0=xs[0]["f0"], f1=xs[-1]["f1"]))
out = dict(fps=FPS, total=total, total_s=round(total_s, 2), teaser=TEASER, turns=turns, groups=groups, sfx=sorted(sfx, key=lambda s: s["t"]), react=react, snaps=snaps, pw=pw, icard=icard,
           short_window=dict(from_s=round(sh0, 1), to_s=round(sh1, 1), len_s=round(sh1 - sh0, 1)), midpoint_s=round(midpoint, 1), measured=sum(1 for x in turns if x["measured"]), n=len(turns))
(ROOT / "src" / "panch").mkdir(parents=True, exist_ok=True)
(ROOT / "src" / "panch" / "timeline.json").write_text(json.dumps(out, ensure_ascii=False, indent=0))
print("turns", len(turns), "measured", out["measured"], "total", out["total_s"], "s =", total, "frames; midpoint", out["midpoint_s"], "s")
print("T06-05 starts", icard["turn_start_mmss"], f"({icard['turn_start_s']} s)", "i-card phrase", icard["phrase_mmss"], "| pw", [(p["badge"], round(p["f0"] / FPS, 1)) for p in pw], "| short", out["short_window"])
