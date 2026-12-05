# Reference study: an InsiderForce-style explainer ("real human editing"), measured 5 Dec 2026

The owner sent this clip as the picture of "real human editing": every layer in place, smooth, premium, never robotic, sound locked to
the motion, and asked for the same quality **in 16:9**. This file holds what was *measured* on it (ffprobe, ffmpeg, frame sheets every 2 s, 30 fps
frame sequences of the opening, pixel tracking). The reusable recipe is in
`.claude/skills/design-skill/references/insiderforce-layer-breakdown.md`. The clip itself is third-party (watermark "insiderforce.io"): a study
copy is in the private sources repo (`sources/references/insiderforce-agentvolt/`), **never in this repository and never used in an edit**.
Its logos (Cursor, Claude, Gemini, ChatGPT, AgentVolt, InsiderForce), voice, music and footage are not reproduced anywhere; the owner's
"use it directly if there is no copyright issue" does not apply, because there is one.

## 1. The file

122.6 s, **720 x 1280 portrait**, H.264 30 fps (~0.58 Mb/s), AAC stereo 44.1 kHz. Loudness **-12.2 LUFS** integrated, LRA 1.6 LU, true peak **+3.2 dBFS**
(a re-encoded download: clipped inter-sample peaks; our masters stay at -14 LUFS / -1 dBTP). Only **14 hard cuts** in 122 s (9.4, 14.3, 16.1, 18.9, 32.0,
35.5, 54.5, 63.1, 64.8, 72.2, 73.8, 82.0, 90.5, 96.5 s): everything else is one object turning into the next inside the same canvas.
Canvas flat **#F2F2F2** (luma 242, edge to edge), caption ink **#131313**, watermark bottom-centre on every frame.

## 2. Layer stack, back to front (every scene)

| Layer | What it is |
|---|---|
| L0 canvas | flat light grey, no gradient; a faint dotted grid only behind the opening tiles and the closing lockup (grid + soft shadow under the crown) |
| L1 hero media | one object at a time: stacked name tiles, phone/dark UI cards (rounded, long soft shadow, slight perspective), a 3D robot hand holding a keyhole token, six glass icon spheres, a document icon, a dashed cursor path to an app-store icon, a file tree card, a node diagram, the crown lockup |
| L2 shadow | part of L1, not a separate flat shape: a tight contact shadow plus a long soft shadow down-right; it grows and softens while the object is closer to the lens (entering) |
| L3 caption | lower third, one grotesque family; settled words ink, emphasis words heavier and about 1.2-1.3x; a block of 2-4 lines |
| L4 list rows | "-> bullet" rows (arrow icon + text) that stack and dim as the next row arrives |
| L5 watermark | bold, ~25 % grey, bottom-centre, never moves |
| L6 transition | most changes are morphs; the one "camera" move is a whole-canvas blur (1:38, "and MCP takes it one step further") while the diagram builds |

## 3. Measured motion

**Name tile entrance (first tile, 30 fps, pixel-tracked).** The tile arrives from the top at **1.36x** scale and settles to 1.0x; its centre y runs
35 -> 190 px (of 1280) with the remaining distance at 0.30 s = 27 %, 0.60 s = 6 %, 0.90 s = 0. That is a **critically damped spring, f = 1.73 Hz, zeta = 1.0**
(no overshoot at all; our UI preset zeta 0.44 would overshoot). The next tiles come every **0.63 s**: Claude from the lower right, Gemini from the lower left, ChatGPT
from below; the earlier tiles shift up as the stack grows. Shadow offset and blur are largest at the start and tighten as the tile lands.

**Caption words.** A word is *not* shown early: no upcoming words are visible in any of the 36 frames of 4.0-6.4 s. It appears when spoken, grey (about 55 %),
about 0.2 em low and about 12 % small, and settles to ink at its baseline with an exponential approach (**tau ~ 0.15 s**: 63 % at 0.15 s, 90 % at 0.35 s, 97 % at 0.5 s).
One word every 0.27-0.47 s in that stretch. Emphasis words ("AI", "generalist", "never") are bold and larger from the first frame. This differs from the "18 %
upcoming words" rule of the owner's Reference Archive PDF (M1) that the 35 s teaser uses: `RefCaption` implements the measured version beside it; the owner picks.

**Rhythm.** Nothing sits still: objects drift 2-4 px, cards re-stack, the next element starts before the previous one is read. Beats follow the voice phrase by phrase
(problem -> mechanism -> solution, M7); the first 8 s are a tile stack naming four tools, then phone cards, then the hand with the key.

## 4. Sound: what could and could not be measured

The mix is **voice-led and heavily compressed** (LRA 1.6 LU). The spectrogram shows continuous voice harmonics with 0.1-0.25 s gaps between phrases and a low-frequency
bed; no isolated whoosh or hit bands can be separated from the voice, and there are no stems. So the sound design of this clip **cannot be copied or measured per
effect**, and may not be used directly. We keep our own cue design: sound never before its visual (M10), a whoosh into a tonal hit on arrivals, short silences before
the key reveals, music ducked under voice (M17), master -14 LUFS / -1 dBTP.

## 5. 16:9 adaptation

Portrait "media on top, caption below" becomes **media left (about 40 % of the width), caption right**, both vertically centred; stacks grow towards the caption's
reading direction; entries come from the left, top and bottom edges so a card never crosses the text zone; the caption block never exceeds 760 px at 88 px type; the
watermark moves to the bottom centre unchanged. `src/scenes/PlpHook.tsx` is the first scene built this way.

## 6. Hook prototype for the PixelLab tutorial (picture only)

`PlpHook` (composition id, 1920 x 1080, 60 fps, 8 s): four of the owner's 2027 calendar pages (January-April, from `public/assets/calendars/`, copied from the private
repo by `scripts/fetch-sources.sh`) arrive with the measured tile motion, each pushing the earlier ones back; the caption uses `RefCaption`. Words are placeholders in phonetic
Telugu until the owner's voice exists. Check it with `npx remotion still PlpHook --frame=N out/hook/fN.png` (REMOTION_BROWSER set); no audio, no video render, no master.

## 7. Not done

Sound for the hook; the owner's voice and transcript; the PixelLab / PicsArt logo PNGs; the 9:16 cut; the full tutorial edit (plan in `pixellab-tutorial-analysis.md`
awaits his approval); the "blur transition", "icon sphere", "node diagram" and "cursor dashed path" objects are described but not built.
