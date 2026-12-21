#!/usr/bin/env python3
"""Install the panchangam_2027 code into the Remotion project (video/), idempotently.

Run from anywhere:  python3 video/panchangam_2027/install.py
It copies src/ and scripts/ into video/, registers the compositions in video/src/Root.tsx
and adds public/calendar/ to video/.gitignore. It never touches media, keys or passwords.
"""
import re, shutil
from pathlib import Path

BASE = Path(__file__).resolve().parent
VIDEO = BASE.parent
IMPORTS = [
    'import { CalSample, CalExplode, TOTAL, TOTAL_EXPLODE } from "./calendar/CalendarTeaser";',
    'import { CalHook, HOOK_TOTAL } from "./calendar/CalendarHook";',
    'import { PanchFull } from "./panch/PanchFull";',
    'import { TLN } from "./panch/common";',
]
COMPS = """    {/* AiTechApp 2027 calendar teaser (Gate 2 stills, Gate 3 8 s sample), 1280 x 720 @ 30 fps */}
    <Composition id="CalSample" component={CalSample} durationInFrames={TOTAL} fps={30} width={1280} height={720} />
    <Composition id="CalExplode" component={CalExplode} durationInFrames={TOTAL_EXPLODE} fps={30} width={1280} height={720} />
    <Composition id="CalHook" component={CalHook} durationInFrames={HOOK_TOTAL} fps={30} width={1280} height={720} />
    <Composition id="PanchFull" component={PanchFull} durationInFrames={TLN.total} fps={30} width={1280} height={720} />
"""

def copy_tree(sub):
    n = 0
    for f in sorted((BASE / sub).rglob("*")):
        if f.is_file():
            dest = VIDEO / sub / f.relative_to(BASE / sub)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, dest); n += 1
    print(f"copied {n} files into video/{sub}/")

copy_tree("src"); copy_tree("scripts")

root = VIDEO / "src" / "Root.tsx"; t = root.read_text()
if "PanchFull" in t:
    print("Root.tsx: already registered")
else:
    last_imp = max(m.end() for m in re.finditer(r'^import .*;$', t, re.M))
    t = t[:last_imp] + "\n" + "\n".join(IMPORTS) + t[last_imp:]
    i = t.rindex("</>")
    t = t[:i] + COMPS + t[i:]
    root.write_text(t); print("Root.tsx: registered CalSample, CalExplode, CalHook, PanchFull")

gi = VIDEO / ".gitignore"; g = gi.read_text()
if "public/calendar/" not in g:
    gi.write_text(g.rstrip("\n") + "\n\n# 2027 calendar teaser: owner's PixelLab sheets (down-scaled textures) and logos staged from the private sources repo\npublic/calendar/\n")
    print(".gitignore: added public/calendar/")
