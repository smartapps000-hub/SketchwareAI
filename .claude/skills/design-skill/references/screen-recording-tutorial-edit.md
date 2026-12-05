# Screen-recording tutorial edit pattern (PixelLab, PicsArt, Canva, any app tutorial)

The owner's tutorials are raw phone screen recordings (portrait, burned-in face-cam bubble, narration in Telugu, long
pauses and a static ending). This is how a real human editor turns one into a 16:9 YouTube video, with the tools of the
`video/` Remotion engine. Measured example: `video/docs/pixellab-tutorial-analysis.md`. Session, model and render
discipline: `video/docs/lean-workflow.md`. Mandatory ending: `jai-hind-ending.md` (design-skill rule 00).

## 1. Look at the recording before planning (cheap, picture-only)
- `ffprobe`: size, fps (a **variable frame rate** recording must be conformed to constant 60 fps first), audio layout.
- Scene-change list (`select='gt(scene,0.18)'` on a 180 px copy), one frame every 8 s on a labelled contact sheet,
  `silencedetect` (-35 dB, 0.6 s) and `ebur128` for speech share, pauses and loudness. Never read the video frame by frame.
- Write a raw-time table: time, what happens, edit note. Mark pauses over 5 s and any static stretch over 20 s.

## 2. Structure of the finished video
1. Cold open 0-6 s: the finished result plus one hook line (never the idle home screen).
2. Channel intro (owner's `intro_video`, limit its peak to -1 dBTP) or a 2 s cut of it.
3. One chapter per tutorial step; each step = title card on the left, the phone in the middle, callout / zoom on the right.
4. Mid-video like / subscribe reminder, end card with the subscribe overlay and the pinned-comment link line, then the
   Jai Hind sting as the very last beat.

## 3. Picture rules
- Canvas = the studio canvas of `real-human-editing.md` (M1); the phone recording sits in a borderless, notch-free
  device (M6) about 1000 px tall; nothing important in the 5 % safe margin.
- Punch-ins on the item being explained (1.0 to 1.5-1.8x, heavy spring 0.9-1.2 Hz, M3); a tap highlight where the finger
  lands; whip or elevator-door transitions between steps (M7, M11); speed ramp 4-8x over scrolling and loading.
- Burned-in face-cam: crop or punch in so it never hides the explained item; do not add a second face; re-record the
  face separately next time. Text on screen = phonetic English letters for spoken Telugu (rule 0b), never Telugu script.
- A static stretch is never left as is: slow pan, month grid from other clips, highlighted fields, callouts.

## 4. Sound rules (M10, M17)
- Noise reduction on the narration, pauses over 0.25 s tightened to 0.15 s, breaths trimmed, voice -16 LUFS, music -20 to
  -23 dB ducked under it, effects never before their visual, 0.3-0.5 s silence before a reveal, master -14 LUFS /
  -1 dBTP (`scripts/finish.mjs`). Chroma-key overlays carry their own audio: check peaks before using it.

## 5. Chroma-key overlays
The owner's like / subscribe clips are green-screen: `like_and_comment_subscribe_video1` key #00FF01,
`..._video2` key #61FC01 (a different green: key each with its own colour, similarity about 0.12-0.2, then despill).
Place them over the picture, never full-screen, bottom-centre inside the safe area, with the owner's recorded voice line
(`My_own_voice_like_and_comment_...wav`, private sources).

## 6. Logos and brands
The app being taught (PixelLab, PicsArt ...) may appear as its icon: use the official icon from the private sources
repo (`sources/images/`), never redraw it, never a look-alike. Third-party logo files stay in the private repository
(CLAUDE.md section 13: no third-party media in the public repo); the public skill names the file and where to fetch it.
Chitti's head can be the tutorial's app icon (the owner's 2025-26 Photoshop Touch Chitti did this).

## 7. Gates and render
Plan (this pattern + the analysis table) -> picture lock (`bash scripts/preview.sh` contact sheet of the cut) -> sound ->
10 s half-res sample (`scripts/sample.sh`) -> master only after the owner says "I'm ready". Encode libx264 crf 15,
yuv420p BT.709, AAC 320 kb/s, +faststart.

## 8. Packaging
Chapters from the cut timeline (first at 0:00, at least three, at least 10 s each), 3 titles / 3 thumbnails /
description / tags per `youtube-reach-seo.md`; this long-form video is the kind that earns watch hours
(`watch-hours-roadmap.md`).

## 9. Calendar previews for the PixelLab tutorial (owner's own work, 5 Dec 2026)
The owner's 12 AiTechApp 2027 calendar PLPs are in the private sources repo (`sources/pixellab-calendars/`: originals, 2880 x 3840 previews, hero art). Render any
`.plp` with `video/scripts/plp-render.py <file.plp> <out.png> --scale 2`. Use a preview as the cold-open hook (first 6 s, before the intro) and as mid-video cutaways
(the finished page after a step, the six-month grid over a pause). Show them as cards with the measured entrance (`insiderforce-layer-breakdown.md`); the first scene
built that way is `video/src/scenes/PlpHook.tsx`. The Jan-Jun zip password the video should say aloud is in the private `links.md`.

## 10. Two voices in one tutorial (owner's 50/50 rule, 5 Dec 2026)
His screen-recording voice carries the practical steps, the Google AI Studio voice carries hooks, feature highlights, passwords, the download guide and the CTA.
Never let the switch be heard: compare 1/3-octave long-term spectra of speech frames only, fit a matching EQ on the weaker voice (the phone recording was
3-7 dB boxy at 126-800 Hz and 10-14 dB short at 5-6.4 kHz; mean gap 4.27 -> 1.90 dB), add the same pink-noise room tone under both (digital-silence pauses sound like a
gate), then -14 LUFS / -1 dBTP. Chains and numbers: `video/docs/pixellab-tutorial-5050-plan.md`. Local Whisper cannot transcribe Telugu: ask for the AI script text.
Baked-in face-cam bubbles: composite the owner's own page render (OpenCV `matchTemplate` on blurred grayscale) under a feathered disc; only where a known page shows.
Passwords: show each on a callout card that rises on the spoken name; whenever a zip password is set, state the zip file name and the full password in the chat.
