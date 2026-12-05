#!/usr/bin/env python3
"""PixelLab tutorial (Part 1) master: edit decision list -> src/data/plpTimeline.json (picture) + audio plan (voice pieces, SFX cues).

One source of truth: every visual event (pop, arrow, tap, card landing, chime) is defined here with its time, the Remotion scenes read
`props` from the JSON and the audio script (plp-audio.py) reads `cues` + `voice`.  Times: seconds on the edit timeline.
The AI clip is the backbone (forced alignment `align/ai_words.json`, phonetic English-letter words `tl/ai_phonetic.json`); the owner's recording
contributes only practical segments the AI script lacks (ASR word times `asr/rec_asr10.json`), pauses > 0.30 s shortened.
Inputs live in the session scratchpad (SCR) and are never committed; the JSON written here holds no Telugu script and no password text
beyond the two spoken halves that the video itself shows on purpose.
"""
import json, os, sys, math, collections

SCR = os.environ.get("PLP_SCR", "/tmp/claude-0/s/666680018065/scratchpad")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data")
FPS = 60

ALIGN = json.load(open(f"{SCR}/align/ai_words.json"))
PHON = json.load(open(f"{SCR}/tl/ai_phonetic.json"))
ASR = json.load(open(f"{SCR}/asr/rec_asr10.json"))
HW = [(w["s"], w["e"], w["w"].strip()) for s in ASR for w in s["words"] if w["w"].strip()]

# ------------------------------------------------------------------------------------------------------------------------
# AI clip helpers
# ------------------------------------------------------------------------------------------------------------------------
BY = collections.defaultdict(list)
for w in ALIGN:
    BY[w["sent"]].append(w)
SENT = {k: (v[0]["start"], v[-1]["end"]) for k, v in BY.items()}
def phon_words(k):
    ph = PHON[str(k)]
    return [(ph[i], BY[k][i]["start"], BY[k][i]["end"]) for i in range(len(BY[k])) if i < len(ph) and ph[i].strip()]
def aw(k, token, nth=0):
    """aligned start (s) of the nth phonetic word equal to token (case-insensitive) in sentence k"""
    hits = [s for (p, s, e) in phon_words(k) if p.lower() == token.lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word {token!r} #{nth} not in sentence {k}: {[p for p,_,_ in phon_words(k)]}")
    return hits[nth]

# ------------------------------------------------------------------------------------------------------------------------
# the edit
# ------------------------------------------------------------------------------------------------------------------------
voice = []   # audio pieces {src, s, e, at}
scenes = []  # {id, kind, start, dur, props, cap}
cues = []    # {t, n, db}
def cue(t, n, db=0.0):
    cues.append({"t": round(t, 3), "n": n, "db": db})

def add_scene(id, kind, start, end, props=None, cap="none", pages=None):
    scenes.append({"id": id, "kind": kind, "start": round(start, 3), "dur": round(end - start, 3), "props": props or {}, "cap": cap, "pages": pages or []})
    return scenes[-1]

EM = {"shop", "customer", "logo", "printing", "plp", "editable", "password", "4k", "png", "like", "share", "subscribe", "12", "2027", "mobile", "download", "gold", "3d", "web", "description"}
PAGE_CFG = {"bottom": (30, 2, 9), "right": (19, 3, 8), "bottomleft": (30, 2, 9), "none": (19, 3, 8)}
def make_pages(ks, to_local, max_chars=19, max_lines=3, max_words=8):
    pages = []
    cur = None
    def flush():
        nonlocal cur
        if cur and cur["lines"]:
            pages.append(cur)
        cur = None
    for k in ks:
        for (p, s, e) in phon_words(k):
            at = to_local(s) - 0.05
            if cur is None:
                cur = {"from": at, "lines": [[]], "n": 0, "em": False, "last": to_local(e)}
            line = cur["lines"][-1]
            used = sum(len(x["w"]) + 1 for x in line)
            if line and used + len(p) > max_chars:
                if len(cur["lines"]) >= max_lines or cur["n"] >= max_words:
                    flush()
                    cur = {"from": at, "lines": [[]], "n": 0, "em": False, "last": to_local(e)}
                else:
                    cur["lines"].append([])
                line = cur["lines"][-1]
            em = (p.lower() in EM) and not cur["em"]
            if em:
                cur["em"] = True
            line.append({"w": p, "at": round(at, 3), "em": em})
            cur["n"] += 1
            cur["last"] = to_local(e)
        # sentence end: close the page so a sentence never shares a page with the next one
        flush()
    out = []
    for i, pg in enumerate(pages):
        to = pages[i + 1]["from"] if i + 1 < len(pages) else pg["last"] + 0.9
        out.append({"from": round(pg["from"], 3), "to": round(max(to, pg["last"] + 0.15), 3), "lines": pg["lines"]})
    return out

# ---- hook (the approved 10.4 s sample scene) ----------------------------------------------------------------------------
HOOK = 10.4
voice.append({"src": "ai", "s": 0.0, "e": 9.95, "at": 0.2, "id": "hook"})
add_scene("hook", "hook", 0.0, HOOK)
V = lambda a: a + 0.2 - 0.05          # same convention as PlpSample
for i, a in enumerate([0.0, 0.7, 1.4, 2.1, 2.8, 3.5]):
    cue(a + 0.02, "whoosh_a" if i % 2 == 0 else "whoosh_b", -17)
    cue(a + 0.30, "thud_a" if i % 2 == 0 else "thud_b", -19 + (i % 3))
for tag_at, nm in [(V(3.98), "pop_a"), (V(5.22), "pop_b"), (V(7.04), "pop_a")]:
    cue(tag_at + 0.03, nm, -16)
    cue(tag_at + 0.12, "click_soft", -22)
cue(V(8.4), "whoosh_c", -14)
cue(V(8.62) + 0.05, "phone_whoosh", -13)
cue(V(8.62) + 0.55, "phone_thud", -14)

# ---- channel intro -----------------------------------------------------------------------------------------------------
INTRO = 7.15
add_scene("intro", "intro", HOOK, HOOK + INTRO)
voice.append({"src": "intro", "s": 0.0, "e": INTRO, "at": HOOK, "id": "intro"})
t_cur = HOOK + INTRO + 0.30

# ---- AI part A: S3-S22 contiguous ---------------------------------------------------------------------------------------
A_S, A_E = SENT[3][0] - 0.05, SENT[22][1] + 0.18
AT0 = t_cur
EA = lambda x: AT0 + (x - A_S)
voice.append({"src": "ai", "s": round(A_S, 3), "e": round(A_E, 3), "at": round(AT0, 3), "id": "aiA"})
GROUPS = [
    ("w3", "welcome", [3]), ("w4", "audience", [4]), ("w5", "twelve", [5]), ("w67", "parts", [6, 7]), ("w8", "art", [8]),
    ("w9", "panch", [9]), ("w10", "editions", [10]), ("w11", "layers", [11]), ("w12", "pw1a", [12, 13]), ("w14", "crowns", [14, 15]),
    ("w16", "pinspace", [16]), ("w17", "fourk", [17]), ("w18", "pw1b", [18]), ("w19", "slots", [19, 20]), ("w21", "download", [21, 22]),
]
bounds = []
for i, (gid, kind, ks) in enumerate(GROUPS):
    bounds.append(AT0 if i == 0 else EA(SENT[ks[0]][0] - 0.22))
bounds.append(EA(A_E))
CAP_MODE = {"welcome": "right", "audience": "right", "twelve": "bottom", "parts": "right", "art": "bottom", "panch": "bottom", "editions": "bottom", "layers": "none",
            "pw1a": "bottom", "crowns": "right", "pinspace": "right", "fourk": "bottom", "pw1b": "bottom", "slots": "bottom", "download": "bottom"}
for i, (gid, kind, ks) in enumerate(GROUPS):
    st, en = bounds[i], bounds[i + 1]
    L = (lambda st: (lambda x: EA(x) - st))(st)           # aligned seconds -> local seconds
    props = {}
    k0 = ks[0]
    if kind == "welcome":
        props = {"emblemAt": 0.0}
        cue(st + 0.02, "whoosh_a", -15); cue(st + 0.62, "thud_a", -17)
    elif kind == "audience":
        chips = [("Printing shops", aw(4, "Printing")), ("Graphic designers", aw(4, "graphic")), ("Photo studios", aw(4, "photo")), ("Business owners", aw(4, "business"))]
        props = {"chips": [{"text": c, "at": round(L(a) - 0.05, 3)} for c, a in chips], "titleAt": round(L(aw(4, "2027")) - 0.05, 3)}
        for c, a in chips:
            cue(EA(a) - 0.02, "pop_a", -17)
        cue(EA(aw(4, "2027")) - 0.02, "text_pop", -15); cue(EA(aw(4, "master")) + 0.05, "chime_micro", -22)
    elif kind == "twelve":
        a0 = aw(5, "January")
        props = {"at0": round(L(a0) - 0.05, 3), "step": 0.15, "badgeAt": round(L(aw(5, "12", 0)) - 0.05, 3), "badge2At": round(L(aw(5, "premium")) - 0.05, 3)}
        for j in range(12):
            cue(EA(a0) + j * 0.15 + 0.02, "tick_soft", -22)
        cue(EA(aw(5, "12", 0)) - 0.02, "text_pop", -16); cue(EA(aw(5, "designs")) - 0.0, "chime_micro", -21)
    elif kind == "parts":
        props = {"p2": round(L(aw(6, "rendu")) - 0.05, 3), "p1": round(L(aw(7, "modati")) - 0.05, 3),
                 "cards": [round(L(aw(7, t)) - 0.05 + d, 3) for t, d in [("January", 0.0), ("nunchi", 0.18), ("June", 0.36)]]}
        cue(EA(aw(6, "rendu")) - 0.02, "pop_b", -17); cue(EA(aw(7, "modati")) - 0.02, "pop_a", -16)
        c0 = EA(aw(7, "January")) - 0.05
        for j in range(6):
            cue(c0 + j * 0.28 + 0.02, "whoosh_a" if j % 2 == 0 else "whoosh_b", -19)
            cue(c0 + j * 0.28 + 0.30, "thud_a" if j % 2 == 0 else "thud_b", -21)
    elif kind == "art":
        a3 = aw(8, "3D")
        props = {"cards": [round(L(a3) - 0.05 + 0.0, 3), round(L(a3) - 0.05 + 0.45, 3), round(L(a3) - 0.05 + 0.9, 3)],
                 "gold": round(L(aw(8, "gold")) - 0.05, 3), "colour": round(L(aw(8, "colour")) - 0.05, 3), "title": round(L(a3) - 0.05, 3)}
        for j in range(3):
            cue(EA(a3) + j * 0.45 - 0.03, "whoosh_b", -17); cue(EA(a3) + j * 0.45 + 0.27, "thud_a", -20)
        cue(EA(aw(8, "gold")) - 0.04, "arrow_move", -24); cue(EA(aw(8, "gold")) + 0.60, "tick_soft", -20)
        cue(EA(aw(8, "colour")) - 0.04, "pop_b", -17); cue(EA(a3) - 0.02, "text_pop", -17)
    elif kind == "panch":
        props = {"focus": round(L(aw(9, "pandugalu")) - 0.05, 3), "labels": [
            {"text": "Festivals", "at": round(L(aw(9, "pandugalu")) - 0.05, 3), "k": "fest"},
            {"text": "Tithi", "at": round(L(aw(9, "tithulu")) - 0.05, 3), "k": "tithi"},
            {"text": "Nakshatra", "at": round(L(aw(9, "nakshatralu")) - 0.05, 3), "k": "nak"},
            {"text": "Rahukalam", "at": round(L(aw(9, "rahukalam")) - 0.05, 3), "k": "rahu"}]}
        for tk in ["pandugalu", "tithulu", "nakshatralu", "rahukalam"]:
            cue(EA(aw(9, tk)) - 0.04, "arrow_move", -24); cue(EA(aw(9, tk)) + 0.50, "pop_a", -17)
        cue(st + 0.02, "whoosh_c", -15)
    elif kind == "editions":
        a = aw(10, "Pixel")
        props = {"mostAt": round(L(aw(10, "mukhyamaina")) - 0.05, 3), "imgAt": round(L(aw(10, "images")) - 0.05, 3), "kaduAt": round(L(aw(10, "kadu")) - 0.05, 3), "greenAt": round(L(a) - 0.05, 3), "origAt": round(L(a) + 0.20, 3), "plpAt": round(L(aw(10, "PLP")) - 0.05, 3), "edAt": round(L(aw(10, "editable")) - 0.05, 3), "exitAt": round(en - st - 0.55, 3)}
        cue(EA(aw(10, "mukhyamaina")) - 0.03, "text_pop", -16)
        cue(EA(aw(10, "images")) - 0.03, "pop_a", -17); cue(EA(aw(10, "kadu")) - 0.02, "thud_a", -17)
        cue(EA(a) - 0.03, "whoosh_a", -15); cue(EA(a) + 0.50, "tick_soft", -19)
        cue(EA(a) + 0.20, "whoosh_b", -15); cue(EA(a) + 0.70, "tick_soft", -19)
        cue(EA(aw(10, "PLP")) - 0.03, "text_pop", -15); cue(EA(aw(10, "editable")) - 0.03, "chime_micro", -21)
    elif kind == "layers":
        names = [("shop", aw(11, "shop")), ("logo", aw(11, "logo")), ("art", aw(11, "advertisement")), ("grid", aw(11, "vivaralanu")), ("panel", aw(11, "mee", 1)), ("header", aw(11, "marchukovachu"))]
        props = {"rows": [{"id": n, "at": round(L(a) - 0.05, 3)} for n, a in names], "t0": round(L(aw(11, "Ante")) - 0.1, 3)}
        for n, a in names:
            cue(EA(a) - 0.04, "pop_a" if n in ("shop", "logo", "grid") else "pop_b", -17)
        cue(EA(aw(11, "Ante")) - 0.1, "whoosh_a", -16); cue(EA(aw(11, "Ante")) + 0.35, "thud_b", -19)
    elif kind in ("pw1a", "pw1b"):
        lead = L(SENT[ks[0]][0]) + 0.10
        props = {"part": "1A" if kind == "pw1a" else "1B", "at": round(lead, 3), "typeAt": round(lead + 0.55, 3)}
        cue(EA(SENT[ks[0]][0]) + 0.10 - 0.0, "whoosh_a", -14); cue(EA(SENT[ks[0]][0]) + 0.45, "thud_a", -16)
        cue(EA(SENT[ks[0]][0]) + 0.62, "chime_a" if kind == "pw1a" else "chime_b", -13)
        cue(EA(SENT[ks[0]][0]) + 0.62 + 0.04, "tick_soft", -20)
        if kind == "pw1a":
            cue(EA(aw(13, "note")) - 0.02, "text_pop", -18)
    elif kind == "crowns":
        props = {"cardAt": 0.05, "arrowAt": round(L(aw(15, "Devatala")) - 0.05, 3), "labelAt": round(L(aw(15, "kireetalu")) - 0.05, 3), "k1": round(L(aw(14, "pratyekamaina")) - 0.05, 3)}
        cue(st + 0.05, "whoosh_b", -15); cue(st + 0.40, "thud_a", -17)
        cue(EA(aw(15, "Devatala")) - 0.03, "arrow_move", -23); cue(EA(aw(15, "Devatala")) + 0.80, "tick_soft", -19); cue(EA(aw(15, "kireetalu")) - 0.02, "pop_b", -17)
    elif kind == "pinspace":
        props = {"arrowAt": round(L(aw(16, "pin")) - 0.05, 3), "labelAt": round(L(aw(16, "white")) - 0.05, 3), "cardAt": 0.0}
        cue(st + 0.04, "whoosh_a", -16)
        cue(EA(aw(16, "pin")) - 0.03, "arrow_move", -23); cue(EA(aw(16, "pin")) + 0.80, "tick_soft", -19); cue(EA(aw(16, "white")) - 0.02, "pop_b", -17)
    elif kind == "fourk":
        props = {"plpAt": round(L(aw(17, "PLP")) - 0.05, 3), "fourAt": round(L(aw(17, "4K")) - 0.05, 3), "picsAt": round(L(aw(17, "pack")) - 0.05, 3), "t0": 0.0}
        cue(EA(aw(17, "PLP")) - 0.03, "whoosh_a", -15); cue(EA(aw(17, "PLP")) + 0.50, "tick_soft", -19)
        cue(EA(aw(17, "4K")) - 0.03, "phone_thud", -17); cue(EA(aw(17, "4K")) + 0.05, "text_pop", -15)
        cue(EA(aw(17, "pack")) - 0.03, "whoosh_b", -16); cue(EA(aw(17, "pack")) + 0.50, "tick_soft", -20)
    elif kind == "slots":
        props = {"s1": 0.1, "s2": 0.55, "lock": round(L(aw(20, "migilina")) - 0.05, 3), "first2": round(L(aw(20, "Modati")) - 0.05, 3), "t4": round(L(aw(19, "nalugu")) - 0.05, 3)}
        cue(st + 0.02, "whoosh_c", -15)
        cue(st + 0.10 + 0.25, "thud_a", -18); cue(st + 0.55 + 0.25, "thud_b", -18)
        cue(EA(aw(19, "nalugu")) - 0.02, "pop_b", -17)
        cue(EA(aw(20, "migilina")) + 0.02, "click_soft", -17)
    elif kind == "download":
        props = {"browserAt": 0.05, "descAt": round(L(aw(21, "description")) - 0.05, 3), "arrowAt": round(L(aw(21, "link")) - 0.05, 3),
                 "siteAt": round(L(aw(22, "Leda")) - 0.05, 3), "typeAt": round(L(aw(22, "neruga")) - 0.05, 3), "tapAt": round(L(aw(21, "click")) + 0.15, 3)}
        cue(st + 0.04, "whoosh_a", -15); cue(st + 0.35, "thud_a", -18)
        cue(EA(aw(21, "link")) - 0.03, "arrow_move", -23); cue(EA(aw(21, "link")) + 0.80, "tick_soft", -19)
        cue(EA(aw(21, "click")) + 0.15, "tap", -16)
        cue(EA(aw(22, "neruga")) - 0.0, "type_burst", -20)
        cue(EA(aw(22, "website")) + 0.05, "pop_a", -17)
    if gid not in ("w10",):
        pass
    cap = CAP_MODE[kind]
    add_scene(gid, kind, st, en, props, cap, make_pages(ks, L, *PAGE_CFG[cap]))
    if i > 0 and kind not in ("welcome", "twelve", "parts", "pw1a", "pw1b", "slots", "crowns", "pinspace", "panch", "download", "editions"):
        cue(st + 0.0, "whoosh_c", -19)
t_cur = EA(A_E) + 0.35
PART_A_END = t_cur

# ------------------------------------------------------------------------------------------------------------------------
# his recording: practical segments, natural cuts (pad 0.05 before / 0.10 after, pauses > 0.30 s -> 0.15 s, long on-screen pauses 0.5 s)
# ------------------------------------------------------------------------------------------------------------------------
HIS = []   # chunks {s,e (raw), at (edit)}
def his_run(ranges, start, gap_between=0.12):
    """cut `ranges` (raw seconds) into speech chunks starting at `start`; returns (end, map) with map raw->edit"""
    t = start
    chunks = []
    for (a, b) in ranges:
        ws = [w for w in HW if w[0] >= a - 0.06 and w[1] <= b + 0.06]
        if not ws:
            raise SystemExit(f"no words in {a}-{b}")
        runs = []
        cs, ce = ws[0][0], ws[0][1]
        for w in ws[1:]:
            if w[0] - ce > 0.30:
                runs.append((cs, ce)); cs = w[0]
            ce = max(ce, w[1])
        runs.append((cs, ce))
        prev_end = None
        for (cs, ce) in runs:
            rs, re_ = max(a - 0.05, cs - 0.05), min(b + 0.10, ce + 0.10)
            if prev_end is not None:
                raw_gap = cs - prev_end
                extra = 0.35 if raw_gap > 1.5 else 0.0     # on-screen action keeps a half-second beat
                t += extra
            chunks.append({"s": round(rs, 3), "e": round(re_, 3), "at": round(t, 3), "pause_raw": 0.0 if prev_end is None else round(cs - prev_end, 2)})
            t += re_ - rs
            prev_end = ce
        t += gap_between
    return t - gap_between, chunks

def emap(chunks):
    def f(raw):
        for c in chunks:
            if c["s"] - 1e-6 <= raw <= c["e"] + 1e-6:
                return c["at"] + (raw - c["s"])
        for c in chunks:
            if c["s"] > raw:
                return c["at"]
        return chunks[-1]["at"] + (chunks[-1]["e"] - chunks[-1]["s"])
    return f

def his_scene(id, kind, ranges, start, build_props, cap="none"):
    end, chunks = his_run(ranges, start)
    E = emap(chunks)
    for c in chunks:
        voice.append({"src": "his", "s": c["s"], "e": c["e"], "at": c["at"], "id": id})
    end_scene = end + 0.12
    LOC = lambda raw: round(E(raw) - start, 3)
    props = build_props(LOC, E, start)
    add_scene(id, kind, start, end_scene, props, cap)
    return end_scene

def hv(tt, n, db=-18):
    cue(tt, n, db)

TAP = "tap"
# H1: archive manager (raw 19.7-29.4)
def p_zip(L, E, st):
    raw = lambda x: E(x)
    cues_ = [(21.4, TAP), (22.9, TAP), (25.5, TAP)]
    for x, n in cues_:
        cue(raw(x), n, -17)
    cue(raw(23.4), "type_burst", -22); cue(st + 0.02, "whoosh_a", -15); cue(st + 0.35, "thud_b", -18)
    cue(raw(22.1), "pop_a", -17); cue(raw(23.7), "pop_b", -17); cue(raw(26.5), "chime_micro", -21)
    return {"step": "STEP 1", "title": "Extract the ZIP", "app": {
        "screens": [{"t": 0, "name": "zip"}, {"t": L(22.0), "name": "zipmenu"}, {"t": L(23.0), "name": "zippw"}, {"t": L(25.8), "name": "zipdone"}],
        "cursor": [{"t": L(20.4), "to": "z.zip"}, {"t": L(21.4), "to": "z.zip", "tap": True}, {"t": L(22.8), "to": "z.extract", "tap": True}, {"t": L(25.4), "to": "z.ok", "tap": True}],
        "typed": [{"t": L(23.3 + 0.1 * i), "n": i + 1} for i in range(12)],
        "hl": [{"t0": L(20.1), "t1": L(21.9), "to": "z.zip", "w": 340, "h": 64}]},
        "items": [{"at": L(21.2), "text": "Long-press the ZIP"}, {"at": L(22.6), "text": "Extract here"}, {"at": L(24.0), "text": "Enter the password"}, {"at": L(26.5), "text": "Folder of .plp files"}],
        "arrows": [{"at": L(22.3), "from": [1080, 640], "toA": "z.extract", "hideAt": L(24.0)}]}
t_cur = his_scene("h1", "app", [(19.7, 29.4)], t_cur + 0.0, p_zip)
t_cur += 0.15
cue(t_cur + 0.0, "whoosh_c", -17)

# H2: PixelLab, menu, open .plp (raw 31.0-59.2 + 59.7-69.2)
def p_open(L, E, st):
    for x, n in [(32.0, "pop_a"), (39.0, "pop_b"), (45.5, "arrow_move"), (47.2, TAP), (53.2, TAP), (66.0, TAP), (50.5, "pop_a")]:
        cue(E(x), n, -17 if n != "arrow_move" else -24)
    cue(E(54.9), "whoosh_b", -18); cue(E(67.0), "whoosh_b", -18); cue(st + 0.02, "whoosh_a", -15)
    return {"step": "STEP 2", "title": "Open the .plp file", "app": {
        "screens": [{"t": 0, "name": "canvas"}, {"t": L(47.4), "name": "menu"}, {"t": L(54.9), "name": "picker"}, {"t": L(67.0), "name": "picker2"}],
        "image": 3,
        "cursor": [{"t": L(44.0), "to": "myprojects"}, {"t": L(47.2), "to": "dots", "tap": True}, {"t": L(53.2), "to": "m.open", "tap": True}, {"t": L(66.0), "to": "p.folder", "tap": True}],
        "hl": [{"t0": L(45.3), "t1": L(47.2), "to": "dots", "w": 46, "h": 46}, {"t0": L(50.2), "t1": L(53.2), "to": "m.open", "w": 232, "h": 34}, {"t0": L(63.0), "t1": L(66.0), "to": "p.folder", "w": 300, "h": 44}]},
        "logos": {"greenAt": L(32.0), "origAt": L(32.5), "exitAt": L(37.0)},
        "items": [{"at": L(39.0), "text": "The ZIP holds .plp files"}, {"at": L(45.5), "text": "Three dots, top right"}, {"at": L(50.5), "text": "open .plp file"}, {"at": L(63.1), "text": "Pick your folder"}],
        "arrows": [{"at": L(45.5), "from": [1010, 330], "toA": "dots", "hideAt": L(48.5)},
                   {"at": L(50.3), "from": [1020, 560], "toA": "m.open", "hideAt": L(54.0)}]}
t_cur = his_scene("h2", "app", [(31.0, 59.2), (59.7, 69.2)], t_cur, p_open)
t_cur += 0.15

# H3: Open only vs Open and add (raw 79.7-115.2)
def p_add(L, E, st):
    for x, n in [(80.6, TAP), (81.5, TAP), (83.9, "whoosh_b"), (84.4, "pop_a"), (89.7, "pop_b"), (96.4, TAP), (104.5, TAP), (111.8, TAP), (98.2, "chime_micro"), (101.8, "chime_micro")]:
        cue(E(x), n, -17 if n not in ("chime_micro",) else -21)
    cue(E(84.4) + 0.2, "arrow_move", -24); cue(E(89.7) + 0.2, "arrow_move", -24)
    cue(st + 0.02, "whoosh_a", -15)
    return {"step": "STEP 3", "title": "Open only or Open and add", "app": {
        "screens": [{"t": 0, "name": "picker2"}, {"t": L(83.9), "name": "dialog"}, {"t": L(96.8), "name": "canvas"}, {"t": L(105.0), "name": "projects"}, {"t": L(108.6), "name": "canvas"}, {"t": L(111.0), "name": "menu"}, {"t": L(113.6), "name": "picker"}],
        "image": 2, "addedAt": L(96.8),
        "checked": [{"t": L(80.6), "rows": [0]}, {"t": L(81.7), "rows": [0, 2]}],
        "cursor": [{"t": L(79.9), "to": "p.jan"}, {"t": L(80.6), "to": "p.jan", "tap": True}, {"t": L(81.5), "to": "p.mar", "tap": True}, {"t": L(88.9), "to": "d.only"}, {"t": L(96.4), "to": "d.add", "tap": True},
                   {"t": L(104.0), "to": "myprojects"}, {"t": L(104.6), "to": "myprojects", "tap": True}, {"t": L(111.4), "to": "dots"}, {"t": L(111.8), "to": "dots", "tap": True}],
        "hl": [{"t0": L(84.3), "t1": L(89.6), "to": "d.only", "w": 120, "h": 44}, {"t0": L(89.7), "t1": L(99.5), "to": "d.add", "w": 150, "h": 44}, {"t0": L(111.9), "t1": L(113.4), "to": "m.open", "w": 232, "h": 34}]},
        "cards": [{"at": L(84.5), "to": L(89.6), "head": "OPEN ONLY", "text": "Just opens it. Not saved to your projects."},
                  {"at": L(89.8), "to": L(103.0), "head": "OPEN AND ADD", "text": "Opens it and keeps it in my projects."}],
        "items": [{"at": L(80.5), "text": "Tick January to March"}, {"at": L(101.8), "text": "Added perfectly"}],
        "arrows": [{"at": L(84.6), "from": [1010, 450], "toA": "d.only", "hideAt": L(89.0)},
                   {"at": L(89.9), "from": [1010, 640], "toA": "d.add", "hideAt": L(98.5)}]}
t_cur = his_scene("h3", "app", [(79.7, 115.2)], t_cur, p_add)
t_cur += 0.15

# H4: my projects (raw 117.3-129.5)
def p_proj(L, E, st):
    for x, n in [(118.4, "pop_a"), (123.8, "pop_b"), (124.9, "pop_a")]:
        cue(E(x), n, -17)
    cue(st + 0.02, "whoosh_c", -16)
    return {"step": "STEP 3", "title": "Where your projects go", "app": {
        "screens": [{"t": 0, "name": "projects"}], "image": 2, "addedAt": 0,
        "cursor": [{"t": L(118.0), "to": "pr.1"}, {"t": L(118.8), "to": "pr.0", "tap": True}],
        "hl": [{"t0": L(118.4), "t1": L(122.4), "to": "pr.0", "w": 300, "h": 62}]},
        "items": [{"at": L(118.4), "text": "March Printable Master 1"}, {"at": L(123.8), "text": "Add: stays here"}, {"at": L(124.9), "text": "Only open: not saved"}],
        "arrows": [{"at": L(118.5), "from": [1010, 330], "toA": "pr.0", "hideAt": L(123.0)}]}
t_cur = his_scene("h4", "app", [(117.3, 129.5)], t_cur, p_proj)
t_cur += 0.15

# H5: export 4K PNG ultra (raw 133-156.5)
def p_export(L, E, st):
    for x, n in [(139.5, TAP), (140.9, TAP), (146.4, TAP), (143.2, "pop_a"), (144.9, "pop_b"), (146.5, "chime_a"), (147.0, "pop_a"), (149.4, "pop_b"), (155.8, "pop_a")]:
        cue(E(x), n, -17 if n != "chime_a" else -15)
    cue(E(144.7) + 0.05, "click_soft", -19)
    cue(st + 0.02, "whoosh_a", -15)
    return {"step": "STEP 4", "title": "Save the 4K PNG", "app": {
        "screens": [{"t": 0, "name": "canvas"}, {"t": L(139.7), "name": "savemenu"}, {"t": L(141.2), "name": "export"}],
        "image": 2, "exportDim": [{"t": 0, "v": "normal"}, {"t": L(144.9), "v": "ultra"}],
        "cursor": [{"t": L(137.0), "to": "myprojects"}, {"t": L(139.4), "to": "save", "tap": True}, {"t": L(140.9), "to": "sm.image", "tap": True}, {"t": L(143.4), "to": "e.format"}, {"t": L(144.8), "to": "e.dim", "tap": True}, {"t": L(146.4), "to": "e.gallery", "tap": True}],
        "hl": [{"t0": L(143.0), "t1": L(144.6), "to": "e.format", "w": 300, "h": 40}, {"t0": L(144.7), "t1": L(146.0), "to": "e.dim", "w": 300, "h": 40}, {"t0": L(146.1), "t1": L(148.0), "to": "e.gallery", "w": 160, "h": 42}]},
        "items": [{"at": L(139.5), "text": "Save, then Save as image"}, {"at": L(143.2), "text": "Format: PNG"}, {"at": L(144.9), "text": "Dimensions: ultra"}, {"at": L(147.0), "text": "Print it"}, {"at": L(149.4), "text": "No change needed? Print as it is"}],
        "badge": {"at": L(146.5), "text": "4K PNG"},
        "arrows": [{"at": L(143.3), "from": [1010, 520], "toA": "e.format", "hideAt": L(146.0)}]}
t_cur = his_scene("h5", "app", [(133.0, 156.5)], t_cur, p_export)
t_cur += 0.15
cue(t_cur, "whoosh_c", -16)

# L1: 50 likes and A4 printing at home (raw 311.6-342.3)
LIKE_START = t_cur
def p_likes(L, E, st):
    for x, n in [(317.4, "pop_a"), (318.6, "chime_a"), (324.0, "pop_b"), (327.6, "pop_a"), (336.0, "pop_b"), (340.0, "pop_a")]:
        cue(E(x), n, -16 if n != "chime_a" else -14)
    cue(st + 0.02, "whoosh_a", -15)
    return {"like": L(317.0), "fifty": L(318.5), "a4": L(323.9), "home": L(328.2), "again": L(341.5), "line1": L(312.8), "count0": L(317.4), "count1": L(318.8)}
t_cur = his_scene("l1", "likes", [(311.6, 342.3)], t_cur, p_likes)
LIKE_END = t_cur
t_cur += 0.15

# H6: layers (raw 167.3-210, 269.3-281.0, 302.0-311.5)
def p_layers_a(L, E, st):
    for x, n in [(170.8, TAP), (175.3, "pop_a"), (178.0, TAP), (185.6, "pop_b"), (191.5, "pop_a"), (196.0, "pop_b"), (200.4, TAP)]:
        cue(E(x), n, -17)
    cue(E(170.9) + 0.1, "whoosh_b", -18); cue(st + 0.02, "whoosh_a", -15)
    return {"step": "STEP 5", "title": "Edit every layer", "app": {
        "screens": [{"t": 0, "name": "canvas"}, {"t": L(171.8), "name": "layers"}], "image": 0,
        "cursor": [{"t": L(169.5), "to": "myprojects"}, {"t": L(170.9), "to": "layersBtn", "tap": True}, {"t": L(177.9), "to": "l.edit", "tap": True}, {"t": L(185.0), "to": "l.0"}, {"t": L(200.3), "to": "l.lock", "tap": True}],
        "layerHl": [{"t0": L(175.1), "t1": L(185.2), "row": 2}, {"t0": L(185.4), "t1": L(191.3), "row": 0}, {"t0": L(191.4), "t1": L(195.9), "row": 1}, {"t0": L(196.0), "t1": L(198.6), "row": 3}],
        "hl": [{"t0": L(170.3), "t1": L(171.6), "to": "layersBtn", "w": 46, "h": 46}, {"t0": L(198.7), "t1": L(201.5), "to": "l.lock", "w": 40, "h": 36}]},
        "items": [{"at": L(170.5), "text": "Open the layers"}, {"at": L(175.3), "text": "Artwork: change its size or swap it"}, {"at": L(185.6), "text": "Shop name and its size"}, {"at": L(191.5), "text": "Your brand band"}, {"at": L(196.0), "text": "Dates and lock / hide"}],
        "arrows": [{"at": L(170.6), "from": [1020, 300], "toA": "layersBtn", "hideAt": L(173.5)},
                   {"at": L(175.4), "from": [1010, 560], "toA": "l.2", "hideAt": L(180.0)}]}
t_cur = his_scene("h6a", "app", [(167.3, 210.0)], t_cur, p_layers_a)
t_cur += 0.15
def p_layers_b(L, E, st):
    for x, n in [(270.5, "pop_a"), (273.4, "pop_b"), (277.6, "chime_micro")]:
        cue(E(x), n, -17 if n != "chime_micro" else -21)
    cue(st + 0.02, "whoosh_c", -17)
    return {"step": "STEP 6", "title": "Zoom in and check", "zoom": {"at": L(270.4), "to": 1.7}, "app": {
        "screens": [{"t": 0, "name": "canvas"}], "image": 0,
        "cursor": [{"t": L(269.6), "to": "myprojects"}, {"t": L(270.6), "to": "dots"}],
        "hl": []},
        "items": [{"at": L(270.5), "text": "Zoom in and check"}, {"at": L(273.4), "text": "Sharp, no issue"}, {"at": L(277.6), "text": "Alignment is exact"}], "arrows": []}
t_cur = his_scene("h6b", "app", [(269.3, 281.0)], t_cur, p_layers_b)
t_cur += 0.15
def p_layers_c(L, E, st):
    for x, n in [(302.8, "pop_a"), (305.5, "pop_b"), (309.4, "pop_a")]:
        cue(E(x), n, -17)
    cue(st + 0.02, "whoosh_c", -17)
    return {"step": "STEP 7", "title": "Festival names, plans, dates", "app": {
        "screens": [{"t": 0, "name": "layers"}], "image": 0,
        "layerHl": [{"t0": L(302.6), "t1": L(305.3), "row": 4}, {"t0": L(305.4), "t1": L(309.1), "row": 5}, {"t0": L(309.2), "t1": L(311.6), "row": 3}],
        "cursor": [{"t": L(302.3), "to": "l.3"}, {"t": L(302.8), "to": "l.4", "tap": True}, {"t": L(305.6), "to": "l.5"}, {"t": L(309.3), "to": "l.3", "tap": True}], "hl": []},
        "items": [{"at": L(302.8), "text": "Festival names"}, {"at": L(305.5), "text": "Banner and plans"}, {"at": L(309.4), "text": "Every date"}], "arrows": []}
t_cur = his_scene("h6c", "app", [(302.0, 311.5)], t_cur, p_layers_c)
t_cur += 0.15

# L2: commercial teaser (raw 379.4-401.9)
def p_comm(L, E, st):
    for x, n in [(380.6, "pop_a"), (382.7, "pop_b"), (387.7, "pop_a"), (391.4, "pop_b"), (394.3, "pop_a"), (395.3, "pop_b"), (400.2, "chime_micro")]:
        cue(E(x), n, -17 if n != "chime_micro" else -21)
    cue(st + 0.02, "whoosh_a", -15); cue(st + 0.35, "thud_a", -18)
    return {"head": L(379.8), "chips": [{"at": L(380.6), "text": "Print it"}, {"at": L(382.7), "text": "Sell it commercially"}, {"at": L(387.7), "text": "Publish it"},
                                        {"at": L(391.4), "text": "Local shops"}, {"at": L(394.3), "text": "Customers"}, {"at": L(395.3), "text": "Leaders"}], "next": L(399.9)}
t_cur = his_scene("l2", "commercial", [(379.4, 401.9)], t_cur, p_comm)
t_cur += 0.35
HIS_END = t_cur

# ------------------------------------------------------------------------------------------------------------------------
# AI tail: S23-S28, S30, then the owner's own Jai Hind
# ------------------------------------------------------------------------------------------------------------------------
B_S, B_E = SENT[23][0] - 0.05, SENT[28][1] + 0.20
BT0 = t_cur
EB = lambda x: BT0 + (x - B_S)
voice.append({"src": "ai", "s": round(B_S, 3), "e": round(B_E, 3), "at": round(BT0, 3), "id": "aiB"})
tail = [("w23", "part2a", [23], EB(B_S)), ("w24", "part2b", [24, 25], EB(SENT[24][0] - 0.22)), ("w26", "cta", [26, 27, 28], EB(SENT[26][0] - 0.22))]
tail_ends = [tail[1][3], tail[2][3], EB(B_E)]
for i, (gid, kind, ks, st) in enumerate(tail):
    en = tail_ends[i]
    L = (lambda st: (lambda x: EB(x) - st))(st)
    props = {}
    if kind == "part2a":
        props = {"cards": [round(L(aw(23, "modati")) - 0.05 + j * 0.12, 3) for j in range(6)], "check": round(L(aw(23, "matrame")) - 0.05, 3)}
        cue(st + 0.02, "whoosh_a", -15)
        for j in range(6):
            cue(EB(aw(23, "modati")) - 0.05 + j * 0.12 + 0.02, "tick_soft", -21)
        cue(EB(aw(23, "matrame")) - 0.03, "chime_micro", -20)
    elif kind == "part2b":
        fest = [("Vinayaka Chavithi", "Vinayaka"), ("Dasara", "dasara"), ("Deepavali", "deepavali"), ("Karthika Masam", "kartika")]
        props = {"chips": [{"text": a, "at": round(L(aw(24, b)) - 0.05, 3)} for a, b in fest], "cards": round(L(aw(24, "migilina")) - 0.05, 3), "part2": round(L(aw(24, "Part")) - 0.05, 3),
                 "pin": round(L(aw(25, "pinned")) - 0.05, 3), "link": round(L(aw(25, "link")) - 0.05, 3)}
        cue(st + 0.02, "whoosh_a", -15)
        for a, b in fest:
            cue(EB(aw(24, b)) - 0.03, "pop_a" if b in ("Vinayaka", "deepavali") else "pop_b", -17)
        cue(EB(aw(24, "migilina")) - 0.03, "whoosh_b", -16); cue(EB(aw(24, "migilina")) + 0.30, "thud_a", -18)
        cue(EB(aw(25, "pinned")) - 0.02, "arrow_move", -23); cue(EB(aw(25, "pinned")) + 0.70, "tick_soft", -19); cue(EB(aw(25, "pinned")) + 0.72, "pop_b", -17)
    else:
        props = {"like": round(L(aw(26, "like")) - 0.15, 3), "share": round(L(aw(27, "share")) - 0.15, 3), "sub": round(L(aw(28, "subscribe")) - 0.15, 3),
                 "likeIn": 0.05, "shareIn": round(L(SENT[27][0]) - 0.1, 3), "subIn": round(L(SENT[28][0]) - 0.1, 3), "tap": [round(L(aw(26, "like")) + 0.05, 3), round(L(aw(27, "share")) + 0.05, 3), round(L(aw(28, "subscribe")) + 0.05, 3)]}
        cue(st + 0.02, "whoosh_a", -15)
        for w_, sk in [(26, "like"), (27, "share"), (28, "subscribe")]:
            cue(EB(aw(w_, sk)) - 0.03, "whoosh_b", -17); cue(EB(aw(w_, sk)) + 0.05, "tap", -15); cue(EB(aw(w_, sk)) + 0.10, "chime_micro", -20)
    cap = {"part2a": "bottom", "part2b": "right", "cta": "bottom"}[kind]
    add_scene(gid, kind, st, en, props, cap, make_pages(ks, L, *PAGE_CFG[cap]))
t_cur = EB(B_E)

# S30 "mee AI tech app" + the owner's Jai Hind sting
C_S, C_E = SENT[30][0] - 0.05, SENT[30][1] + 0.20
CT0 = t_cur + 0.30
voice.append({"src": "ai", "s": round(C_S, 3), "e": round(C_E, 3), "at": round(CT0, 3), "id": "aiC"})
LOCK_START = CT0 - 0.30
LOCK_END = CT0 + (C_E - C_S) + 0.55
add_scene("lockup", "lockup", LOCK_START, LOCK_END, {"emblemAt": 0.05, "textAt": round(0.3 + 0.1, 3), "words": [round(0.3 + (SENT[30][0] - C_S) + 0.15 * j, 3) for j in range(4)]}, "none", make_pages([30], lambda x: CT0 + (x - C_S) - LOCK_START))
cue(LOCK_START + 0.05, "whoosh_a", -14); cue(LOCK_START + 0.45, "thud_a", -15)
JH = 5.55
JH_ACTIVE = (0.06, 5.04)
JH_START = LOCK_END
voice.append({"src": "jaihind", "s": 0.0, "e": JH, "at": round(JH_START, 3), "id": "jaihind"})
JH_END = JH_START + 5.3
add_scene("jaihind", "jaihind", JH_START, JH_END, {})
TOTAL = JH_END

# ------------------------------------------------------------------------------------------------------------------------
# output
# ------------------------------------------------------------------------------------------------------------------------
os.makedirs(OUT, exist_ok=True)
for s in scenes:
    s["f0"] = int(round(s["start"] * FPS))
for i, s in enumerate(scenes):
    nxt = scenes[i + 1]["f0"] if i + 1 < len(scenes) else int(round(TOTAL * FPS))
    s["frames"] = max(1, nxt - s["f0"])
timeline = {"fps": FPS, "total": round(TOTAL, 3), "frames": int(round(TOTAL * FPS)), "scenes": scenes}
json.dump(timeline, open(os.path.join(OUT, "plpTimeline.json"), "w"), ensure_ascii=True, separators=(",", ":"))
plan = {"total": round(TOTAL, 3), "voice": voice, "cues": sorted(cues, key=lambda c: c["t"]),
        "marks": {"hook": [0, HOOK], "intro": [HOOK, HOOK + INTRO], "aiA": [AT0, PART_A_END], "his": [PART_A_END, HIS_END], "likes": [LIKE_START, LIKE_END], "aiB": [BT0, EB(B_E)], "lockup": [LOCK_START, LOCK_END], "jaihind": [JH_START, JH_END]}}
os.makedirs(f"{SCR}/mst", exist_ok=True)
json.dump(plan, open(f"{SCR}/mst/plp_plan.json", "w"), indent=1)
print(f"total {TOTAL:.2f}s = {int(TOTAL//60)}:{TOTAL%60:05.2f}  frames {timeline['frames']}  scenes {len(scenes)}  cues {len(cues)}  voice pieces {len(voice)}")
print(f"likes segment {LIKE_START:.1f}-{LIKE_END:.1f}  = {100*LIKE_START/TOTAL:.1f}% - {100*LIKE_END/TOTAL:.1f}% of the video")
his_sum = sum(v["e"] - v["s"] for v in voice if v["src"] == "his")
ai_sum = sum(v["e"] - v["s"] for v in voice if v["src"] == "ai")
print(f"his speech {his_sum:.1f}s  ai speech {ai_sum:.1f}s  -> his share {100*his_sum/(his_sum+ai_sum):.1f}%")
for s in scenes:
    print(f"  {s['id']:7s} {s['kind']:10s} {s['start']:7.2f} +{s['dur']:6.2f}  pages {len(s['pages'])}")
