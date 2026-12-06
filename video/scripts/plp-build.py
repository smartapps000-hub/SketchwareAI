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
# the brand is one word on screen: "AI Tech App" (three spoken tokens) -> "AiTechApp" on the first token (audit 6 Dec 2026)
for _k, _ph in PHON.items():
    for _i in range(len(_ph) - 2):
        if [x.lower() for x in _ph[_i:_i + 3]] == ["ai", "tech", "app"]:
            _ph[_i], _ph[_i + 1], _ph[_i + 2] = "AiTechApp", "", ""
ASR = json.load(open(f"{SCR}/asr/rec_asr10.json"))
HW = [(w["s"], w["e"], w["w"].strip()) for s in ASR for w in s["words"] if w["w"].strip()]

# Acoustic cut snapping (owner, 6 Dec 2026: clipped trailing syllables "iyandi", "ree", "choo"): an ASR word end is only an estimate,
# so a cut never lands inside speech.  The end of a chunk moves on to the first real silence (>= 60 ms below SIL_DB, at most 0.45 s
# later); the start of a chunk moves back out of a word when it would begin mid-syllable (at most 0.25 s).  Envelope: 10 ms RMS of the
# raw recording (`voice/rec_env10ms.npy`, written once by the analysis step).
ENV = None
_ep = f"{SCR}/voice/rec_env10ms.npy"
if os.path.exists(_ep):
    import numpy as _np
    ENV = _np.load(_ep)
SIL_DB = -50.0
def _quiet(i, n=1):
    return all(i + k < len(ENV) and ENV[i + k] < SIL_DB for k in range(n))
def snap_end(e, limit=0.45):
    if ENV is None:
        return e + 0.10
    i0 = int(round(e * 100))
    for j in range(i0, i0 + int(limit * 100)):
        if _quiet(j, 6):
            return round(j * 0.01 + 0.05, 3)
    for j in range(i0 + int(limit * 100), i0 + 100):          # speech runs on: take the end of that word (audit 6 Dec 2026: cuts inside "chesi")
        if _quiet(j, 6):
            return round(j * 0.01 + 0.05, 3)
    for j in range(i0, i0 - 60, -1):                           # no silence ahead: back off to the one before the word
        if _quiet(j, 6):
            return round(j * 0.01 + 0.05, 3)
    return round(e + 0.10, 3)
def env_runs(a, b, gap=0.22):
    """speech runs (raw s) between a and b read from the envelope: a quiet stretch of `gap` s or more ends a run (pacing and cuts follow the
    real pauses, not the ASR word times, which stretch across pauses)"""
    i0, i1 = int(round((a - 0.35) * 100)), int(round((b + 0.45) * 100))
    lo, hi = max(0, i0) * 0.01, min(len(ENV), i1) * 0.01          # a run touching the scan window began / goes on outside it: not a real pause
    runs, cur, quiet = [], None, 0
    for i in range(max(0, i0), min(len(ENV), i1)):
        if ENV[i] >= SIL_DB:
            if cur is None:
                cur = [i, i]
            cur[1] = i; quiet = 0
        else:
            quiet += 1
            if cur is not None and quiet >= int(gap * 100):
                runs.append((cur[0] * 0.01, (cur[1] + 1) * 0.01)); cur = None
    if cur is not None:
        runs.append((cur[0] * 0.01, (cur[1] + 1) * 0.01))
    out = []
    for (rs, re_) in runs:
        if re_ < a - 0.02 or rs > b + 0.02:
            continue
        fs, fe = rs > lo + 0.011 and rs >= a - 0.35, re_ < hi - 0.011 and re_ <= b + 0.45          # free = the run is bounded by a real pause, so a 60 ms roll-in / roll-out is silence
        out.append((rs if fs else a, re_ if fe else b, fs, fe))
    return out
def snap_start(s, limit=0.25):
    if ENV is None:
        return s - 0.05
    i0 = int(round(s * 100))
    if _quiet(i0 - 3, 4):
        return round(s - 0.05, 3)            # already in a pause: keep the usual 50 ms pre-roll
    for j in range(i0, i0 - int(limit * 100), -1):
        if _quiet(j, 4):
            return round(j * 0.01 + 0.03, 3)
    return round(s - 0.05, 3)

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
def make_pages(ks, to_local, max_chars=19, max_lines=3, max_words=8, skip=()):
    pages = []
    cur = None
    def flush():
        nonlocal cur
        if cur and cur["lines"]:
            pages.append(cur)
        cur = None
    for k in ks:
        for (p, s, e) in phon_words(k):
            if p.lower() in skip:
                continue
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
INTRO = 4.0     # coded intro (owner, 6 Dec 2026: the old intro clip carried "AI TECH APPS", a generic YouTube mark and a jarring beat)
add_scene("intro", "intro", HOOK, HOOK + INTRO, {"emblemAt": 0.0, "wordAt": 0.22, "tagAt": 0.9, "subAt": 1.7, "subTap": 2.7})
# the wordmark and the tagline are on screen from the first third of a second (gate: no lone-logo frame at the open of a scene)
cue(HOOK + 0.02, "whoosh_a", -15); cue(HOOK + 0.40, "thud_a", -17)
cue(HOOK + 0.22, "text_pop", -16); cue(HOOK + 0.90, "pop_b", -18)
cue(HOOK + 1.70, "whoosh_b", -18); cue(HOOK + 2.70, "tap", -16); cue(HOOK + 2.78, "chime_a", -17)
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
                 "cards": [0.22, 0.4, 0.58]}
        cue(EA(aw(6, "rendu")) - 0.02, "pop_b", -17); cue(EA(aw(7, "modati")) - 0.02, "pop_a", -16)
        c0 = st + 0.22
        for j in range(6):
            cue(c0 + j * 0.28 + 0.02, "whoosh_a" if j % 2 == 0 else "whoosh_b", -19)
            cue(c0 + j * 0.28 + 0.30, "thud_a" if j % 2 == 0 else "thud_b", -21)
    elif kind == "art":
        a3 = aw(8, "3D")
        a0 = 0.05
        props = {"cards": [round(a0, 3), round(a0 + 0.5, 3), round(a0 + 1.0, 3)],
                 "gold": round(L(aw(8, "gold")) - 0.05, 3), "colour": round(L(aw(8, "colour")) - 0.05, 3), "title": round(L(a3) - 0.05, 3)}
        for j in range(3):
            cue(st + a0 + j * 0.5 - 0.03, "whoosh_b", -17); cue(st + a0 + j * 0.5 + 0.27, "thud_a", -20)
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
        props = {"mostAt": 0.18, "imgAt": round(L(aw(10, "images")) - 0.05, 3), "kaduAt": round(L(aw(10, "kadu")) - 0.05, 3), "greenAt": round(L(a) - 0.05, 3), "origAt": round(L(a) + 0.20, 3), "plpAt": round(L(aw(10, "PLP")) - 0.05, 3), "edAt": round(L(aw(10, "editable")) - 0.05, 3), "exitAt": round(en - st - 0.55, 3)}
        cue(st + 0.16, "text_pop", -16)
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
        lead = max(0.02, L(SENT[ks[0]][0]) - 0.04)
        props = {"part": "1A" if kind == "pw1a" else "1B", "at": round(lead, 3), "typeAt": round(lead + 0.55, 3)}
        cue(EA(SENT[ks[0]][0]) - 0.04, "whoosh_a", -14); cue(EA(SENT[ks[0]][0]) + 0.30, "thud_a", -16)
        cue(EA(SENT[ks[0]][0]) + 0.52, "chime_a" if kind == "pw1a" else "chime_b", -13)
        cue(EA(SENT[ks[0]][0]) + 0.56, "tick_soft", -20)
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
        props = {"plpAt": 0.10, "fourAt": 0.55, "picsAt": round(L(aw(17, "pack")) - 0.05, 3), "t0": 0.0, "k4": round(L(aw(17, "4K")) - 0.05, 3),
                 "stackAt": round(max(1.0, L(aw(17, "4K")) - 0.10), 3)}
        cue(st + 0.08, "whoosh_a", -15); cue(st + 0.60, "tick_soft", -19)
        cue(st + 0.53, "phone_thud", -17); cue(EA(aw(17, "4K")) + 0.05, "text_pop", -15)
        cue(EA(aw(17, "pack")) - 0.03, "whoosh_b", -16); cue(EA(aw(17, "pack")) + 0.50, "tick_soft", -20)
        cue(st + max(1.0, L(aw(17, "4K")) - 0.10) + 0.02, "whoosh_b", -17); cue(st + max(1.0, L(aw(17, "4K")) - 0.10) + 0.45, "tick_soft", -21)    # the sheets slide out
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
    add_scene(gid, kind, st, en, props, cap, make_pages(ks, L, *PAGE_CFG[cap], skip=("12",) if kind == "twelve" else ()))
    if i > 0 and kind not in ("welcome", "twelve", "parts", "pw1a", "pw1b", "slots", "crowns", "pinspace", "panch", "download", "editions"):
        cue(st + 0.0, "whoosh_c", -19)
t_cur = EA(A_E) + 0.35
PART_A_END = t_cur

# ------------------------------------------------------------------------------------------------------------------------
# his recording: practical segments, natural cuts (pad 0.05 before / 0.10 after, pauses > 0.30 s -> 0.15 s, long on-screen pauses 0.5 s)
# ------------------------------------------------------------------------------------------------------------------------
HIS = []   # chunks {s,e (raw), at (edit)}
PAUSE_SPLIT = 0.22      # a raw pause longer than this is cut out (tighter pacing, owner 6 Dec 2026; was 0.30)
SCREEN_BEAT = 0.30      # a long raw pause (> 1.5 s: the owner is tapping) keeps a short beat (was 0.35)
def his_run(ranges, start, gap_between=0.06):
    """cut `ranges` (raw seconds) into speech chunks starting at `start`; returns (end, map) with map raw->edit.
    A range may be (a, b) (words from the ASR, cuts snapped to silence) or (a, b, "x") (exactly a-b: the ASR is unreliable there)."""
    t = start
    chunks = []
    for ri, rg in enumerate(ranges):
        a, b = rg[0], rg[1]
        nxt = ranges[ri + 1][0] if ri + 1 < len(ranges) else None
        lim_end = (nxt - 0.03) if (nxt is not None and nxt > b) else b + 0.45     # a range that follows an earlier recording time (the relocated callout) is limited only by its own end
        if len(rg) > 2 and rg[2] == "x":
            runs = [(a, b)]
            explicit = True
        else:
            explicit = False
            ws = [w for w in HW if w[0] >= a - 0.06 and w[1] <= b + 0.06]
            if not ws:
                raise SystemExit(f"no words in {a}-{b}")
            if ENV is not None:
                runs = env_runs(a, b)
                if not runs:
                    raise SystemExit(f"no speech in {a}-{b}")
            else:
                runs = []
                cs, ce = ws[0][0], ws[0][1]
                for w in ws[1:]:
                    if w[0] - ce > PAUSE_SPLIT:
                        runs.append((cs, ce)); cs = w[0]
                    ce = max(ce, w[1])
                runs.append((cs, ce))
        prev_end = None
        for run in runs:
            cs, ce = run[0], run[1]
            fs, fe = (run[2], run[3]) if len(run) > 2 else (False, False)
            if explicit:
                rs, re_ = snap_start(cs), snap_end(ce - 0.05)
            else:
                rs = cs - 0.06 if fs else max(snap_start(cs), a - 0.05)
                re_ = min(ce + 0.06 if fe else snap_end(ce), lim_end)
            re_ = max(re_, ce + 0.04)
            if chunks and rs < chunks[-1]["e"] and abs(chunks[-1]["e"] - chunks[-1]["s"]) > 0 and rs > chunks[-1]["s"]:
                rs = chunks[-1]["e"]
            if prev_end is not None:
                raw_gap = cs - prev_end
                extra = SCREEN_BEAT if raw_gap > 1.5 else 0.0     # on-screen action keeps a short beat
                t += extra
            chunks.append({"s": round(rs, 3), "e": round(re_, 3), "at": round(t, 3), "pause_raw": 0.0 if prev_end is None else round(cs - prev_end, 2)})
            t += re_ - rs
            prev_end = ce
        t += rg[3] if len(rg) > 3 else gap_between     # (a, b, "", gap): a breath after this range
    # two chunks that join in continuous speech (a cut that removes nothing) are one chunk: no gap, no splice
    merged, shift = [], 0.0
    for c in chunks:
        c = dict(c)
        if merged:
            p = merged[-1]
            plen = p["e"] - p["s"]
            if -0.05 <= c["s"] - p["e"] <= 0.03 and c["at"] - shift - (p["at"] + plen) < 0.45:
                shift += c["at"] - shift - (p["at"] + plen) + (p["e"] - c["s"])
                p["e"] = c["e"]
                continue
        c["at"] = round(c["at"] - shift, 3)
        merged.append(c)
    return t - shift - gap_between, merged

def emap(chunks):
    """raw time -> edit time. A raw time inside a cut-out pause is spread over the pause that remains (so two events 0.4 s apart in the
    recording stay in the same order and a little apart instead of landing on one frame)."""
    def f(raw):
        for c in chunks:
            if c["s"] - 1e-6 <= raw <= c["e"] + 1e-6:
                return c["at"] + (raw - c["s"])
        for i, c in enumerate(chunks):
            if c["s"] > raw:
                if i == 0:
                    return c["at"]
                p = chunks[i - 1]
                pe = p["at"] + (p["e"] - p["s"])
                span = c["s"] - p["e"]
                fr = 0.0 if span <= 0 else min(1.0, max(0.0, (raw - p["e"]) / span))
                return pe + fr * max(0.0, c["at"] - pe)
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
    app = props.get("app") if isinstance(props, dict) else None
    if app:                                   # keys must run forward in time: tighter pauses can fold two raw times onto one frame
        for name, gap in (("cam", 0.12), ("cursor", 0.0)):
            ks = sorted(app.get(name, []), key=lambda k: k["t"])
            fixed = []
            for k in ks:
                if fixed and gap and k["t"] < fixed[-1]["t"] + gap:
                    k = dict(k, t=round(fixed[-1]["t"] + gap, 3))
                fixed.append(k)
            if fixed:
                app[name] = fixed
    add_scene(id, kind, start, end_scene, props, cap)
    return end_scene

def hv(tt, n, db=-18):
    cue(tt, n, db)

TAP = "tap"
# H1: archive manager (raw 19.7-29.4). Real home screen first (ZArchiver icon), then the coded ZArchiver screens, then the ZArchiver ->
# PixelLab flow (ZArchiver logo, .zip badge, arrow, PixelLab logos).
ZCUT = (24.45, 26.2)      # raw seconds removed from h1: the repeated phrase "ee app use chesi" (owner 6 Dec 2026)
def R(x):
    """an event that sat inside the removed phrase moves to just after the join (a small spread keeps their order)"""
    return x if not (ZCUT[0] < x < ZCUT[1]) else ZCUT[1] + (x - ZCUT[0]) * 0.3
def p_zip(L0, E0, st):
    L = lambda x: L0(R(x))
    E = lambda x: E0(R(x))
    raw = lambda x: E(x)
    for x, n in [(21.4, TAP), (22.9, TAP), (25.5, TAP)]:
        cue(raw(x), n, -17)
    cue(raw(23.4), "type_burst", -22); cue(st + 0.02, "whoosh_a", -15); cue(st + 0.35, "thud_b", -18)
    cue(raw(22.1), "pop_a", -17); cue(raw(24.0), "pop_b", -17); cue(raw(26.5), "chime_micro", -21)
    cue(st + 0.30, "arrow_move", -24); cue(st + 0.80, "pop_a", -18)
    cue(raw(23.2) - 0.03, "whoosh_b", -17); cue(raw(23.2) + 0.45, "pop_b", -17)
    cue(raw(24.8) - 0.02, "pop_a", -16); cue(raw(24.8) + 0.12, "click_soft", -20)
    cue(raw(26.4), "arrow_move", -24); cue(raw(27.0) - 0.03, "whoosh_a", -16); cue(raw(27.0) + 0.50, "pop_b", -17); cue(raw(27.25) + 0.50, "pop_a", -17)
    return {"step": "STEP 1", "title": "Extract the ZIP", "key": "ZIP", "app": {
        "screens": [{"t": 0, "name": "r01"}, {"t": L(21.0), "name": "zip"}, {"t": L(22.0), "name": "zipmenu"}, {"t": L(23.0), "name": "zippw"}, {"t": L(25.8), "name": "zipdone"}],
        "cursor": [{"t": 0.0, "to": "@160,380"}, {"t": 0.8, "to": "@144,296", "tap": False}, {"t": L(20.4), "to": "z.zip"}, {"t": L(21.4), "to": "z.zip", "tap": True}, {"t": L(22.8), "to": "z.extract", "tap": True}, {"t": L(25.4), "to": "z.ok", "tap": True}],
        "typed": [{"t": L(23.3 + 0.1 * i), "n": i + 1} for i in range(12)],
        "hl": [{"t0": 0.25, "t1": L(20.7), "to": "@144,296", "w": 78, "h": 96}, {"t0": L(21.0), "t1": L(21.9), "to": "z.zip", "w": 340, "h": 64}]},
        "items": [{"at": 0.35, "text": "ZArchiver — Unzip .zip File", "hideAt": L(21.0)}, {"at": L(21.2), "text": "Long-press the ZIP"}, {"at": L(22.6), "text": "Extract here"}, {"at": L(24.0), "text": "Enter the password"}, {"at": L(26.5), "text": "Folder of .plp files"}],
        "arrows": [{"at": 0.3, "from": [1010, 420], "toA": "@144,296", "hideAt": L(20.6), "shorten": 60}, {"at": L(22.3), "from": [1080, 640], "toA": "z.extract", "hideAt": L(23.0)}],
        "zx": {"logoAt": L(23.2), "zipAt": L(24.8), "arrowAt": L(26.4), "plpAt": L(27.0), "exitAt": max(L(28.9), L(27.0) + 1.2)}}
t_cur = his_scene("h1", "app", [(19.7, ZCUT[0] - 0.05), (ZCUT[1], 29.4)], t_cur + 0.0, p_zip)
t_cur += 0.15
cue(t_cur + 0.0, "whoosh_c", -17)

# H2: PixelLab, menu, open .plp (raw 31.0-59.2 + 59.7-69.2). Real home screen with the PixelLab icon, then the real canvas.
def p_open(L, E, st):
    for x, n in [(32.0, "pop_a"), (39.0, "pop_b"), (45.5, "arrow_move"), (47.2, TAP), (53.2, TAP), (66.0, TAP), (50.5, "pop_a")]:
        cue(E(x), n, -17 if n != "arrow_move" else -24)
    cue(E(54.9), "whoosh_b", -18); cue(E(67.0), "whoosh_b", -18); cue(st + 0.02, "whoosh_a", -15)
    cue(E(32.0) - 0.03, "arrow_move", -23); cue(E(32.0) + 0.50, "pop_b", -17); cue(E(34.4), TAP, -17); cue(E(35.9), "whoosh_c", -19)
    return {"step": "STEP 2", "title": "Open the .plp file", "app": {
        "screens": [{"t": 0, "name": "r01"}, {"t": L(35.9), "name": "r03c"}, {"t": L(47.4), "name": "menu"}, {"t": L(54.9), "name": "picker"}, {"t": L(67.0), "name": "picker2"}],
        "image": 5,
        "cam": [{"t": 0, "cx": 180, "cy": 400, "s": 1.0}, {"t": L(37.0), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(40.5), "cx": 150, "cy": 560, "s": 1.3}, {"t": L(44.0), "cx": 150, "cy": 560, "s": 1.3},   # x 150: the "my projects" label sits at the screen's left edge (gate CLIPPED)
               
                {"t": L(45.0), "cx": 235, "cy": 190, "s": 1.7}, {"t": L(47.2), "cx": 235, "cy": 190, "s": 1.7}, {"t": L(47.9), "cx": 232, "cy": 250, "s": 1.3}, {"t": L(48.6), "cx": 232, "cy": 250, "s": 1.3}, {"t": L(49.4), "cx": 180, "cy": 400, "s": 1.0},   # the menu (x 112-352) must stay whole: at 1.7 the screen edge cut the first letters of every row (dense gate CLIPPED)
                {"t": L(55.6), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(56.6), "cx": 180, "cy": 400, "s": 1.08}, {"t": L(58.2), "cx": 180, "cy": 400, "s": 1.12}, {"t": L(60.4), "cx": 180, "cy": 400, "s": 1.12}, {"t": L(62.6), "cx": 180, "cy": 400, "s": 1.08}, {"t": L(63.4), "cx": 180, "cy": 400, "s": 1.12},
                {"t": L(66.6), "cx": 180, "cy": 400, "s": 1.12}, {"t": L(67.4), "cx": 180, "cy": 400, "s": 1.0}],   # the picker is 316 of the screen's 360 wide: a zoom above 1.12 cuts its text at the screen edge (gate CLIPPED)
        "cursor": [{"t": L(31.0), "to": "@170,380"}, {"t": L(32.3), "to": "@213,296"}, {"t": L(34.4), "to": "@213,296", "tap": True}, {"t": L(44.0), "to": "myprojects"}, {"t": L(47.2), "to": "dots", "tap": True}, {"t": L(53.2), "to": "m.open", "tap": True}, {"t": L(66.0), "to": "p.folder", "tap": True}],
        "hl": [{"t0": L(32.0), "t1": L(35.5), "to": "@213,296", "w": 78, "h": 96}, {"t0": L(45.3), "t1": L(47.2), "to": "dots", "w": 46, "h": 46}, {"t0": L(50.2), "t1": L(53.2), "to": "m.open", "w": 232, "h": 34}, {"t0": L(58.0), "t1": L(59.6), "to": "p.jan", "w": 300, "h": 44}, {"t0": L(59.7), "t1": L(61.3), "to": "p.feb", "w": 300, "h": 44}, {"t0": L(63.0), "t1": L(66.0), "to": "p.folder", "w": 300, "h": 44}]},
        "items": [{"at": L(32.3), "text": "PixelLab — Edit .plp File", "hideAt": L(36.0)}, {"at": L(39.0), "text": "The ZIP holds .plp files"}, {"at": L(45.5), "text": "Three dots, top right"}, {"at": L(50.5), "text": "open .plp file"}, {"at": L(56.8), "text": "Browse to the unzipped folder"}, {"at": L(63.1), "text": "Pick your folder"}],
        "arrows": [{"at": L(32.2), "from": [1010, 420], "toA": "@213,296", "hideAt": L(35.3), "shorten": 60},
                   {"at": L(45.5), "from": [1010, 330], "toA": "dots", "hideAt": L(48.5)},
                   {"at": L(50.3), "from": [1020, 560], "toA": "m.open", "hideAt": L(54.0)}]}
t_cur = his_scene("h2", "app", [(31.0, 59.2), (59.7, 69.2)], t_cur, p_open)
t_cur += 0.15

# H3: Open only vs Open and add (raw 79.7-115.2)
def p_add(L, E, st):
    for x, n in [(80.6, TAP), (81.5, TAP), (83.9, "whoosh_b"), (84.4, "pop_a"), (89.7, "pop_b"), (96.4, TAP), (104.5, TAP), (111.8, TAP), (98.2, "chime_micro"), (101.8, "chime_micro")]:
        cue(E(x), n, -17 if n not in ("chime_micro",) else -21)
    cue(E(84.4) + 0.2, "arrow_move", -24); cue(E(89.7) + 0.2, "arrow_move", -24)
    cue(st + 0.02, "whoosh_a", -15)
    return {"step": "STEP 3", "title": "Open only or Open and add", "key": "add", "app": {
        "screens": [{"t": 0, "name": "picker2"}, {"t": L(83.9), "name": "dialog"}, {"t": L(96.8), "name": "r03c"}, {"t": L(105.0), "name": "projects"}, {"t": L(108.6), "name": "r03c"}, {"t": L(111.0), "name": "menu"}, {"t": L(113.6), "name": "picker"}],
        "image": 5, "addedAt": L(96.8),
        "checked": [{"t": L(80.6), "rows": [0]}, {"t": L(81.7), "rows": [0, 2]}],
        "cursor": [{"t": L(79.9), "to": "p.jan"}, {"t": L(80.6), "to": "p.jan", "tap": True}, {"t": L(81.5), "to": "p.mar", "tap": True}, {"t": L(88.9), "to": "d.only"}, {"t": L(96.4), "to": "d.add", "tap": True},
                   {"t": L(104.0), "to": "myprojects"}, {"t": L(104.6), "to": "myprojects", "tap": True}, {"t": L(111.4), "to": "dots"}, {"t": L(111.8), "to": "dots", "tap": True}],
        "hl": [{"t0": L(84.3), "t1": L(89.6), "to": "d.only", "w": 120, "h": 44}, {"t0": L(89.7), "t1": L(99.5), "to": "d.add", "w": 150, "h": 44}, {"t0": L(111.9), "t1": L(113.4), "to": "m.open", "w": 232, "h": 34}]},
        "cards": [{"at": L(84.5), "to": L(89.6), "head": "OPEN ONLY", "text": "Just opens it. Not saved to your projects."},
                  {"at": L(89.8), "to": L(103.0), "head": "OPEN AND ADD", "text": "Opens it and keeps it in my projects."}],
        "items": [{"at": L(80.5), "text": "Tick January to March"}, {"at": L(101.8), "text": "Added perfectly"}],
        "arrows": [{"at": L(84.6), "from": [1010, 450], "toA": "d.only", "hideAt": L(89.0), "bend": -0.6},
                   {"at": L(89.9), "from": [1010, 640], "toA": "d.add", "hideAt": L(98.5), "shorten": 96}]}
t_cur = his_scene("h3", "app", [(79.7, 115.2)], t_cur, p_add)
t_cur += 0.0          # h4 continues on the same phone (no gap, no re-entry: owner 6 Dec 2026)

# H4: my projects (raw 117.3-129.5)
def p_proj(L, E, st):
    for x, n in [(118.4, "pop_a"), (123.8, "pop_b"), (124.9, "pop_a")]:
        cue(E(x), n, -17)
    cue(st + 0.02, "whoosh_c", -16)
    return {"step": "STEP 3", "title": "Where your projects go", "key": "projects", "cont": True, "app": {
        "screens": [{"t": 0, "name": "projects"}], "image": 5, "addedAt": 0,
        "cursor": [{"t": L(118.0), "to": "pr.1"}, {"t": L(118.8), "to": "pr.0", "tap": True}],
        "hl": [{"t0": L(118.4), "t1": L(122.4), "to": "pr.0", "w": 300, "h": 62}]},
        "items": [{"at": L(118.4), "text": "March Printable Master 1"}, {"at": L(123.8), "text": "Add: stays here"}, {"at": L(124.9), "text": "Only open: not saved"}],
        "arrows": [{"at": L(118.5), "from": [1010, 330], "toA": "pr.0", "hideAt": L(123.0)}]}
t_cur = his_scene("h4", "app", [(117.3, 129.5)], t_cur, p_proj)
t_cur += 0.15

# H5: export 4K PNG ultra (raw 133-156.5): the owner's real PixelLab screenshots 03 -> 04 -> 05 -> 06, a camera that follows the
# tap, the toast and the saved high-resolution calendar photo.
def p_export(L, E, st):
    for x, n in [(139.5, TAP), (140.9, TAP), (146.3, TAP), (143.2, "pop_a"), (144.9, "pop_b"), (147.0, "pop_a"), (149.4, "pop_b")]:
        cue(E(x), n, -17)
    cue(E(144.7) + 0.05, "click_soft", -19)
    cue(st + 0.02, "whoosh_a", -15)
    cue(E(138.7), "whoosh_c", -21); cue(E(140.5), "whoosh_c", -21); cue(E(144.1), "whoosh_c", -21); cue(E(145.9), "whoosh_c", -21)
    cue(E(146.45), "chime_a", -13); cue(E(146.5), "pop_a", -17)          # saved: the celebratory chime on SAVE TO GALLERY
    cue(E(146.7), "whoosh_b", -17); cue(E(146.7) + 0.35, "thud_a", -19); cue(E(146.7) + 0.55, "pop_b", -17)
    toast = L(146.45)
    return {"step": "STEP 4", "title": "Save the 4K PNG", "key": "4K", "app": {
        "screens": [{"t": 0, "name": "r03c"}, {"t": L(139.7), "name": "r03"}, {"t": L(141.2), "name": "r04"}, {"t": L(143.5), "name": "r05"}, {"t": L(145.4), "name": "r06"}],
        "cam": [{"t": 0, "cx": 180, "cy": 400, "s": 1.0}, {"t": L(138.5), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(139.2), "cx": 150, "cy": 215, "s": 1.9}, {"t": L(140.6), "cx": 170, "cy": 215, "s": 1.9},
                {"t": L(141.2), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(148.6), "cx": 180, "cy": 400, "s": 1.0}],   # the export dialog (real screenshots 04-06) is as wide as the screen: any zoom cut the first letters of its rows and the SAVE / SHARE buttons (Opus audit, 6 Dec)
        "cursor": [{"t": L(137.6), "to": "@200,300"}, {"t": L(139.4), "to": "@113,68", "tap": True}, {"t": L(140.5), "to": "@171,141"}, {"t": L(140.9), "to": "@171,141", "tap": True},
                   {"t": L(142.6), "to": "@200,327"}, {"t": L(144.0), "to": "@213,419", "tap": True}, {"t": L(144.9), "to": "@145,384", "tap": True}, {"t": L(146.3), "to": "@127,547", "tap": True}],
        "hl": [{"t0": L(138.7), "t1": L(139.5), "to": "@113,68", "w": 44, "h": 44}, {"t0": L(140.2), "t1": L(141.0), "to": "@171,141", "w": 130, "h": 32},
               {"t0": L(142.4), "t1": L(143.4), "to": "@200,327", "w": 300, "h": 36}, {"t0": L(143.8), "t1": L(144.9), "to": "@213,419", "w": 300, "h": 36},
               {"t0": L(144.8), "t1": L(145.4), "to": "@145,384", "w": 110, "h": 28}, {"t0": L(145.6), "t1": L(146.4), "to": "@127,547", "w": 170, "h": 40}],
        "toast": {"t": toast, "text": "Saved to Gallery"}},
        "items": [{"at": L(139.5), "text": "Save, then Save as image", "hideAt": L(146.5)}, {"at": L(143.2), "text": "Format: PNG", "hideAt": L(146.5)}, {"at": L(144.9), "text": "Dimensions: ultra", "hideAt": L(146.5)},
                  {"at": L(147.6), "text": "Saved in the gallery", "icon": "check", "slot": 0}, {"at": L(150.4), "text": "Full 4K, no crop", "slot": 1}],   # the first three chips are gone by then: these two take the top slots (they sat under the photo at slots 3-4)
        "saved": {"at": L(146.7)},
        "tags": [], "arrows": []}
t_cur = his_scene("h5", "app", [(133.0, 155.3)], t_cur, p_export)
t_cur += 0.15
cue(t_cur, "whoosh_c", -16)

# L1 (50 likes / A4 printer at home) moved into L2 (owner 6 Dec 2026: it interrupted the export -> layers flow); see p_comm.

# H6: layers (raw 167.3-210, 269.3-281.0, 302.0-311.5). The real layers panel plus the real calendar photo with a camera that zooms
# in, highlights and zooms out on one layer at a time.
CAL_IMG = "assets/calendars/06_June_2880x3840.jpg"
R_ART = (0.50, 0.19, 0.93, 0.26)
R_SHOP = (0.50, 0.915, 0.66, 0.06)
R_SHOP_L = (0.36, 0.915, 0.34, 0.06)      # "YOUR COMPANY" (the line is 0.20-0.80 of the sheet wide)
R_SHOP_R = (0.64, 0.915, 0.34, 0.06)      # "SHOP NAME HERE"
R_LOGO = (0.78, 0.973, 0.30, 0.05)
R_DATES = (0.38, 0.60, 0.62, 0.42)
R_FEST = (0.82, 0.47, 0.30, 0.26)
R_BANNER = (0.50, 0.325, 0.95, 0.075)
def region(r, t0, t1, label, sub=None, chain=False):
    d = {"t0": round(t0, 3), "t1": round(t1, 3), "cx": r[0], "cy": r[1], "w": r[2], "h": r[3], "label": label}
    if sub:
        d["sub"] = sub
    if chain:
        d["chain"] = True         # the camera pans on from the previous region without zooming out first
    return d
def zoom_cues(E, st, regs):
    for r in regs:
        cue(st + r["t0"] - 0.02, "whoosh_c", -20); cue(st + r["t0"] + 0.38, "pop_a", -18); cue(st + r["t1"] - 0.30, "whoosh_b", -22)
def p_layers_a(L, E, st):
    for x, n in [(170.8, TAP), (178.0, TAP), (200.4, TAP)]:
        cue(E(x), n, -17)
    cue(E(170.9) + 0.1, "whoosh_b", -18); cue(st + 0.02, "whoosh_a", -15)
    tight = lambda r, k: [r[0], r[1], r[2] * k, r[3] * k]
    mid = lambda a, b: (a + b) / 2
    regs = [region(R_ART, L(175.3), mid(L(175.3), L(185.2)), "Artwork", "swap or resize"), region(tight(R_ART, 0.6), mid(L(175.3), L(185.2)) + 0.05, L(185.2), "Artwork", "closer: swap or resize"),
            region(R_SHOP, L(185.6), L(187.5), "Shop name", "edit text and size"),
            region(R_SHOP_L, L(187.5), L(189.4), "Shop name", "edit text and size", chain=True), region(R_SHOP_R, L(189.4), L(191.3), "Shop name", "edit text and size", chain=True),
            region(R_LOGO, L(191.5), L(195.9), "Customer logo", "badge slot"),
            region(R_DATES, L(196.0), mid(L(196.0), L(204.0)), "Dates and panchangam", "lock or hide"), region(tight(R_DATES, 0.62), mid(L(196.0), L(204.0)) + 0.05, L(204.0), "Dates and panchangam", "closer: every line"),
            region([0.5, 0.5, 1.0, 1.0], L(204.3), L(209.5), "Everything stays editable", "layer by layer")]
    zoom_cues(E, st, regs)
    cue(E(170.4), "pop_a", -17)
    return {"step": "STEP 5", "title": "Edit every layer", "key": "layer", "app": {
        "screens": [{"t": 0, "name": "r03c"}, {"t": L(171.8), "name": "r02"}],
        "cam": [{"t": 0, "cx": 180, "cy": 400, "s": 1.0}, {"t": L(171.8), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(174.8), "cx": 160, "cy": 330, "s": 1.35}, {"t": L(185.4), "cx": 160, "cy": 410, "s": 1.35},
                {"t": L(191.4), "cx": 160, "cy": 500, "s": 1.35}, {"t": L(198.5), "cx": 150, "cy": 330, "s": 1.5}, {"t": L(204.5), "cx": 180, "cy": 400, "s": 1.0}],
        "cursor": [{"t": L(169.5), "to": "@200,300"}, {"t": L(170.9), "to": "layersBtn", "tap": True}, {"t": L(177.9), "to": "@176,324", "tap": True}, {"t": L(185.0), "to": "@180,400"}, {"t": L(200.3), "to": "@140,253", "tap": True}],
        "hl": [{"t0": L(170.3), "t1": L(171.6), "to": "layersBtn", "w": 46, "h": 46}, {"t0": L(175.1), "t1": L(185.2), "to": "@180,324", "w": 340, "h": 62}, {"t0": L(185.4), "t1": L(191.3), "to": "@180,400", "w": 340, "h": 62},
               {"t0": L(191.4), "t1": L(195.9), "to": "@180,473", "w": 340, "h": 62}, {"t0": L(196.0), "t1": L(198.6), "to": "@180,551", "w": 340, "h": 62}, {"t0": L(198.7), "t1": L(201.5), "to": "@140,253", "w": 44, "h": 40}]},
        "cal": {"image": CAL_IMG, "regions": regs, "x": 1330},   # right of the chip column: at 1120 the card hid the chip "Open the layers"
        "items": [{"at": L(170.5), "text": "Open the layers", "hideAt": L(174.5)}], "arrows": [{"at": L(170.6), "from": [1020, 300], "toA": "layersBtn", "hideAt": L(173.5)}]}
t_cur = his_scene("h6a", "app", [(167.3, 210.0)], t_cur, p_layers_a)
t_cur += 0.15
def p_layers_b(L, E, st):
    for x, n in [(270.5, "pop_a"), (273.4, "pop_b"), (277.6, "chime_micro")]:
        cue(E(x), n, -17 if n != "chime_micro" else -21)
    cue(st + 0.02, "whoosh_c", -17)
    regs = [region((0.38, 0.60, 0.30, 0.12), L(270.4), L(274.0), "Sharp, no issue", "zoom to the pixel"), region((0.82, 0.47, 0.28, 0.10), L(274.2), L(277.4), "Every word clear"),
            region(R_BANNER, L(277.5), L(280.9), "Alignment is exact")]
    zoom_cues(E, st, regs)
    return {"step": "STEP 6", "title": "Zoom in and check", "app": {
        "screens": [{"t": 0, "name": "r03c"}],
        "cam": [{"t": 0, "cx": 180, "cy": 400, "s": 1.0}, {"t": L(270.5), "cx": 140, "cy": 330, "s": 1.6}, {"t": L(274.0), "cx": 220, "cy": 330, "s": 1.9}, {"t": L(277.4), "cx": 180, "cy": 250, "s": 1.4}, {"t": L(280.5), "cx": 180, "cy": 400, "s": 1.0}],
        "cursor": [{"t": L(269.6), "to": "@200,500"}, {"t": L(270.6), "to": "@150,330"}, {"t": L(274.2), "to": "@230,330"}],
        "hl": []},
        "cal": {"image": CAL_IMG, "regions": regs},
        "items": [], "arrows": []}
t_cur = his_scene("h6b", "app", [(269.43, 281.0)], t_cur, p_layers_b)
t_cur += 0.15
def p_layers_c(L, E, st):
    for x, n in [(302.8, "pop_a"), (305.5, "pop_b"), (309.4, "pop_a")]:
        cue(E(x), n, -17)
    cue(st + 0.02, "whoosh_c", -17)
    regs = [region(R_FEST, L(302.6), L(305.3), "Festival names"), region(R_BANNER, L(305.4), L(309.1), "Month banner and plans"), region(R_DATES, L(309.2), L(311.6), "Every date")]
    zoom_cues(E, st, regs)
    return {"step": "STEP 7", "title": "Festival names, plans, dates", "flip": True, "app": {
        "screens": [{"t": 0, "name": "r02"}],
        "cam": [{"t": 0, "cx": 180, "cy": 400, "s": 1.0}, {"t": L(302.4), "cx": 180, "cy": 400, "s": 1.0}, {"t": L(303.2), "cx": 160, "cy": 440, "s": 1.4}, {"t": L(309.1), "cx": 160, "cy": 480, "s": 1.4}, {"t": L(311.4), "cx": 180, "cy": 400, "s": 1.0}],
        "hl": [{"t0": L(302.6), "t1": L(305.3), "to": "@180,400", "w": 340, "h": 62}, {"t0": L(305.4), "t1": L(309.1), "to": "@180,473", "w": 340, "h": 62}, {"t0": L(309.2), "t1": L(311.6), "to": "@180,551", "w": 340, "h": 62}],
        "cursor": [{"t": L(302.3), "to": "@180,330"}, {"t": L(302.8), "to": "@180,400", "tap": True}, {"t": L(305.6), "to": "@180,473"}, {"t": L(309.3), "to": "@180,551", "tap": True}]},
        "cal": {"image": CAL_IMG, "regions": regs, "accent": "#FFC247"},
        "items": [], "arrows": []}
t_cur = his_scene("h6c", "app", [(302.0, 311.5)], t_cur, p_layers_c)
t_cur += 0.15

# L2: commercial teaser (raw 379.4-401.9) + the relocated callout "50 likes -> A4 printer at home" (raw 317-340, owner 6 Dec 2026: it
# interrupted the export -> layers flow; the stumbles "pin to pin kuda nenu" (155.8), the double "already" (332.5-335.3) and the clipped "oka i but"
# (341.5+) are not in the cut ranges any more)
def p_comm(L, E, st):
    for x, n in [(380.6, "pop_a"), (382.7, "pop_b"), (387.7, "pop_a"), (391.4, "pop_b"), (394.3, "pop_a"), (395.3, "pop_b"), (400.2, "chime_micro")]:
        cue(E(x), n, -17 if n != "chime_micro" else -21)
    cue(st + 0.02, "whoosh_a", -15); cue(st + 0.35, "thud_a", -18)
    # the callout (raw times inside the kept ranges only: E() of a time outside them would fall back to the scene start)
    global LIKE_START
    LIKE_START = E(317.3)
    c0 = E(317.4)
    for x, n in [(317.4, "pop_a"), (324.0, "pop_b"), (328.2, "pop_a"), (336.0, "pop_b")]:
        cue(E(x), n, -16)
    cue(E(318.7), "chime_a", -14)
    def inv(y):
        lo, hi = 0.0, 1.0
        for _ in range(40):
            mid = (lo + hi) / 2
            v = 4 * mid ** 3 if mid < 0.5 else 1 - (-2 * mid + 2) ** 3 / 2
            lo, hi = (mid, hi) if v < y else (lo, mid)
        return (lo + hi) / 2
    for k in range(1, 26):                                           # odometer: one tick for every 2 likes while 0 -> 50 runs
        cue(c0 + 1.3 * inv(2 * k / 50), "tick_soft", -23 + (3 if k == 25 else 0))
    for x in (317.3, 323.9, 328.2):
        cue(E(x) + 0.25, "thud_a" if x != 323.9 else "thud_b", -18); cue(E(x) - 0.03, "whoosh_b", -18)
    cue(E(339.9), "chime_micro", -20)
    cue(E(320.9) - 0.01, "pop_b", -18); cue(E(320.9) + 0.12, "chime_micro", -22)      # the near layer of calendars arrives
    k0 = E(323.9) + 0.8
    kk = 0
    while k0 + 3.4 * kk < E(340.3) - 0.6:                           # the paper loop: a sheet every 3.4 s
        cue(k0 + 3.4 * kk + 0.02, "whoosh_b", -24); cue(k0 + 3.4 * kk + 0.55, "pop_a", -24)
        kk += 1
    return {"head": 0.04, "chips": [{"at": L(380.6), "text": "Print it"}, {"at": L(382.7), "text": "Sell it commercially"}, {"at": L(387.7), "text": "Publish it"},
                                        {"at": L(391.4), "text": "Local shops"}, {"at": L(394.3), "text": "Customers"}, {"at": L(395.3), "text": "Leaders"}], "next": L(399.9), "sellAt": L(382.7) - 0.05,
            "call": {"at": round(L(317.3) - 0.1, 3), "like": L(317.3), "count0": L(317.4), "count1": L(318.7), "a4": L(323.9), "home": L(328.2), "again": L(339.9), "layer2": L(320.9)}}
t_cur = his_scene("l2", "commercial", [(379.4, 401.9, "", 0.30), (317.0, 330.0, "", 0.06), (335.3, 340.5)], t_cur, p_comm)
LIKE_END = t_cur
t_cur += 0.35
HIS_END = t_cur

# ------------------------------------------------------------------------------------------------------------------------
# AI tail: S23-S28, S30, then the owner's own Jai Hind
# ------------------------------------------------------------------------------------------------------------------------
B_S, B_E = SENT[23][0] - 0.12, SENT[28][1] + 0.20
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
        props = {"cards": [round(0.14 + j * 0.12, 3) for j in range(6)], "check": round(L(aw(23, "matrame")) - 0.05, 3)}
        cue(st + 0.02, "whoosh_a", -15)
        for j in range(6):
            cue(st + 0.14 + j * 0.12 + 0.02, "tick_soft", -21)
        cue(EB(aw(23, "matrame")) - 0.03, "chime_micro", -20)
    elif kind == "part2b":
        fest = [("Vinayaka Chavithi", "Vinayaka"), ("Dasara", "dasara"), ("Deepavali", "deepavali"), ("Karthika Masam", "kartika")]
        props = {"chips": [{"text": a, "at": round(L(aw(24, b)) - 0.05, 3)} for a, b in fest], "cards": 0.14, "part2": 0.30, "part2Word": round(L(aw(24, "Part")) - 0.05, 3), "boom": round(L(aw(24, "migilina")) - 0.05, 3),
                 "pin": round(L(aw(25, "pinned")) - 0.05, 3), "link": round(L(aw(25, "link")) - 0.05, 3)}
        cue(st + 0.02, "whoosh_a", -15)
        for a, b in fest:
            cue(EB(aw(24, b)) - 0.03, "pop_a" if b in ("Vinayaka", "deepavali") else "pop_b", -17)
        cue(st + 0.14, "whoosh_b", -16); cue(st + 0.44, "thud_a", -18)
        cue(EB(aw(25, "pinned")) - 0.02, "arrow_move", -23); cue(EB(aw(25, "pinned")) + 0.70, "tick_soft", -19); cue(EB(aw(25, "pinned")) + 0.72, "pop_b", -17)
    else:
        props = {"like": round(L(aw(26, "like")) - 0.15, 3), "share": round(L(aw(27, "share")) - 0.15, 3), "sub": round(L(aw(28, "subscribe")) - 0.15, 3),
                 "likeIn": 0.05, "shareIn": round(L(SENT[27][0]) - 0.1, 3), "subIn": round(L(SENT[28][0]) - 0.1, 3), "tap": [round(L(aw(26, "like")) + 0.05, 3), round(L(aw(27, "share")) + 0.05, 3), round(L(aw(28, "subscribe")) + 0.05, 3)]}
        cue(st + 0.02, "whoosh_a", -15)
        for w_, sk in [(26, "like"), (27, "share"), (28, "subscribe")]:
            cue(EB(aw(w_, sk)) - 0.03, "whoosh_b", -17); cue(EB(aw(w_, sk)) + 0.05, "tap", -15); cue(EB(aw(w_, sk)) + 0.10, "chime_micro", -20)
    cap = {"part2a": "bottom", "part2b": "right", "cta": "bottom"}[kind]
    skip_words = ("vinayaka", "chaviti", "chavithi", "dasara", "deepavali", "kartika", "karthika", "masam") if kind == "part2b" else ()   # the chips already show the festival names: never twice (audit 6 Dec 2026)
    add_scene(gid, kind, st, en, props, cap, make_pages(ks, L, *PAGE_CFG[cap], skip=skip_words))
t_cur = EB(B_E)

# Closing (owner, 6 Dec 2026): the AI voice stops on "... subscribe chesukondi." (no AI "mee AI tech app", no AI Jai Hind). The owner's own
# clip "Mee andari premabhimanaltho mee AiTechApp ... Jai Hind, Jai Bharat!" plays 100 % (raw 0.30-4.78 s of the file: speech 0.42-4.72),
# the picture is built on its words (measured from its envelope) and holds 0.85 s after the last syllable.
OUT_START = t_cur + 0.25
OUT_CLIP = (0.30, 4.78)
OUT_VOICE = OUT_CLIP[1] - OUT_CLIP[0]
OUT_HOLD = 0.85
O = lambda clip_t: round(clip_t - OUT_CLIP[0], 3)       # time in the clip -> scene time
voice.append({"src": "jaihind", "s": OUT_CLIP[0], "e": OUT_CLIP[1], "at": round(OUT_START, 3), "id": "outro"})
OUT_END = OUT_START + OUT_VOICE + OUT_HOLD
# the closing's picture (src/scenes/PlpOutro.tsx, 6 Dec 2026 "emotional cinematic outro"): A people arrive (Mee andari), B camera moves in on Chitti and
# hearts of light reach him (premabhimanaltho), C grid dots converge and the AiTechApp circle ignites (mee AiTechApp), D cut to the flag (Jai Hind),
# E pull-back to everyone together (Jai Bharat), settle. Words are small captions only, never the meaning.
words = [[{"w": "Mee", "at": O(0.42) - 0.05, "em": False}, {"w": "andari", "at": O(0.78) - 0.05, "em": False},
          {"w": "premabhimanaltho,", "at": O(1.14) - 0.05, "em": True}],
         [{"w": "mee", "at": O(2.34) - 0.05, "em": False}, {"w": "AiTechApp,", "at": O(2.82) - 0.05, "em": True}],
         [{"w": "Jai Hind,", "at": O(3.46) - 0.05, "em": False}, {"w": "Jai Bharat!", "at": O(4.20) - 0.05, "em": True}]]
OUT_PROPS = {"startAt": O(0.42), "premaAt": O(1.14), "meeAt": O(2.34), "brandAt": O(2.82), "hindAt": O(3.46), "bharatAt": O(4.20), "speechEnd": O(4.72)}
add_scene("outro", "outro", OUT_START, OUT_END, OUT_PROPS, "none",
          [{"from": 0.02, "to": round(OUT_VOICE + OUT_HOLD, 3), "lines": [[{**w, "at": round(w["at"], 3)} for w in ln] for ln in words]}])
# sound for the closing: soft air for every camera move, restrained touches, warm tones for warmth and the brand, a controlled resolution.
# No bass hits, no repeated pops (owner's outro rules).
oc = lambda tt, n, db: cue(OUT_START + tt, n, db)
oc(0.02, "whoosh_a", -20)                       # the wide shot opens, people walk in
oc(0.94, "tick_soft", -28); oc(1.14, "tick_soft", -28); oc(1.40, "tick_soft", -28)     # the last arrivals stop (three touches, not eight)
oc(O(1.14) + 0.02, "chime_micro", -24)          # premabhimanaltho: the first heart of light
oc(O(1.14) + 0.12, "whoosh_a", -22)             # the dolly towards Chitti
oc(1.88, "chime_micro", -27)                    # the hearts reach him
oc(O(2.82) - 0.62, "whoosh_b", -21)             # the grid dots start to travel
oc(O(2.82) - 0.04, "chime_a", -22)              # the circle ignites on the lattice node
oc(O(2.82) + 0.30, "chime_micro", -25)          # the name settles
oc(O(3.46) - 0.12, "whoosh_c", -21)             # the cut to the flag: air and cloth
oc(O(3.46) + 0.38, "whoosh_c", -26)             # the flag lifts in the light
oc(3.62, "whoosh_a", -20)                       # the pull-back to everyone
oc(4.42, "chime_a", -23)                        # the identity returns and the picture comes to rest
TOTAL = OUT_END

# ------------------------------------------------------------------------------------------------------------------------
# Visual-driven cues (audit 6 Dec 2026: 19 stretches of 4 s or more with picture action and no sound, three cues 0.3-0.5 s ahead of their
# visual). Every visual event of an app scene (screen change, camera move, highlight, cursor tap / glide, chip, arrow) and every onset
# prop of the other scenes gets a cue AT the frame it starts: a manual cue of the same family within 0.6 s before the event is moved onto
# it, otherwise a new soft cue is added.
# ------------------------------------------------------------------------------------------------------------------------
import math
_claimed = set()
def _snap_or_add(tv, names, new_name, new_db):
    best = None
    for i, c in enumerate(cues):
        if i in _claimed or c["n"] not in names:
            continue
        d = tv - c["t"]
        if -0.15 <= d <= 0.6 and (best is None or abs(d) < abs(tv - cues[best]["t"])):
            best = i
    if best is not None:
        _claimed.add(best); cues[best]["t"] = round(tv - 0.01, 3)
        return 0
    if not any(abs(c["t"] - tv) < 0.15 and c["n"] in names for c in cues):
        cue(tv - 0.01, new_name, new_db)
        _claimed.add(len(cues) - 1)
        return 1
    return 0
def _walk(o, key=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from _walk(v, k)
    elif isinstance(o, list):
        for v in o:
            yield from _walk(v, key)
    elif isinstance(o, (int, float)) and not isinstance(o, bool):
        yield key, float(o)
n_auto = 0
for sc in scenes:
    if sc["kind"] in ("hook", "intro", "outro"):
        continue
    st, dur, pr = sc["start"], sc["dur"], sc["props"]
    app = pr.get("app")
    ev = []   # (t_local, names, new cue, db)
    if app:
        for sx in app.get("screens", [])[1:]:
            ev.append((sx["t"], ("click_soft", "whoosh_b", "pop_a", "pop_b"), "click_soft", -20))
        cam = app.get("cam", [])
        for a, b in zip(cam, cam[1:]):
            if b["t"] > a["t"] and (abs(b["s"] - a["s"]) >= 0.18 or math.hypot(b["cx"] - a["cx"], b["cy"] - a["cy"]) >= 45):
                ev.append((a["t"], ("whoosh_c", "whoosh_b"), "whoosh_c", -21))
        for h in app.get("hl", []):
            ev.append((h["t0"], ("pop_a", "pop_b"), "pop_a", -20))
        cur = app.get("cursor", [])
        for k in cur:
            if k.get("tap"):
                ev.append((k["t"], ("tap",), "tap", -18))
        for a, b in zip(cur, cur[1:]):
            if b["t"] - a["t"] >= 0.5 and a.get("to") != b.get("to"):
                ev.append((a["t"], ("arrow_move",), "arrow_move", -26))
        for it in pr.get("items", []):
            ev.append((it["at"], ("pop_a", "pop_b", "text_pop"), "pop_a", -19))
        for ar in pr.get("arrows", []):
            ev.append((ar["at"], ("arrow_move",), "arrow_move", -24))
    else:
        for key, v in _walk(pr):
            kl = key.lower()
            if (key == "at" or key.endswith("At") or key == "t0") and "hide" not in kl and "exit" not in kl and 0.05 <= v <= dur - 0.2:
                ev.append((v, ("pop_a", "pop_b", "text_pop", "whoosh_b", "tick_soft"), "pop_a", -21))
    for pg in sc["pages"]:                      # every new caption page is a visual event too: a soft tick
        ev.append((pg["from"] + 0.06, ("text_pop", "pop_a", "pop_b", "tick_soft", "chime_micro"), "tick_soft", -23))
    for tl, names, nn, db in sorted(ev, key=lambda e: e[0]):
        n_auto += _snap_or_add(st + tl, names, nn, db)
print(f"visual-driven cues: {n_auto} added, {len(_claimed) - n_auto} manual cues moved onto their visual")
# stretches of 4 s or more inside a scene with no cue at all
_ct = sorted(c["t"] for c in cues)
_gaps = []
for sc in scenes:
    if sc["kind"] in ("hook", "intro"):
        continue
    a, b = sc["start"], sc["start"] + sc["dur"]
    pts = [a] + [t for t in _ct if a <= t <= b] + [b]
    for x, y in zip(pts, pts[1:]):
        if y - x >= 4.0:
            _gaps.append((sc["id"], round(x, 1), round(y, 1), round(y - x, 1)))
print("cue gaps >= 4 s:", _gaps if _gaps else "none")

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
        "marks": {"hook": [0, HOOK], "intro": [HOOK, HOOK + INTRO], "aiA": [AT0, PART_A_END], "his": [PART_A_END, HIS_END], "likes": [LIKE_START, LIKE_END], "aiB": [BT0, EB(B_E)], "outro": [OUT_START, OUT_END]}}
os.makedirs(f"{SCR}/mst", exist_ok=True)
json.dump(plan, open(f"{SCR}/mst/plp_plan.json", "w"), indent=1)
print(f"total {TOTAL:.2f}s = {int(TOTAL//60)}:{TOTAL%60:05.2f}  frames {timeline['frames']}  scenes {len(scenes)}  cues {len(cues)}  voice pieces {len(voice)}")
print(f"likes segment {LIKE_START:.1f}-{LIKE_END:.1f}  = {100*LIKE_START/TOTAL:.1f}% - {100*LIKE_END/TOTAL:.1f}% of the video")
his_sum = sum(v["e"] - v["s"] for v in voice if v["src"] == "his")
ai_sum = sum(v["e"] - v["s"] for v in voice if v["src"] == "ai")
print(f"his speech {his_sum:.1f}s  ai speech {ai_sum:.1f}s  -> his share {100*his_sum/(his_sum+ai_sum):.1f}%")
for s in scenes:
    print(f"  {s['id']:7s} {s['kind']:10s} {s['start']:7.2f} +{s['dur']:6.2f}  pages {len(s['pages'])}")
