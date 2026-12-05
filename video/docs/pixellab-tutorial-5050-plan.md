# PixelLab calendar tutorial, Part 1 (Jan-Jun): 50/50 dual-voice audio + visual edit plan (5 Dec 2026)

Plan and picture-lock only. **No master, no sound render.** Pieces already built: contact sheet `out/boards/boards_sheet.png`
(git-ignored; boards from `src/scenes/PlpBoards.tsx`, hook from `src/scenes/PlpHook.tsx`), A/B voice samples
`out/voice/voice_match_BEFORE.wav` / `voice_match_AFTER.wav`. Source analysis: `pixellab-tutorial-analysis.md`; pattern:
`.claude/skills/design-skill/references/screen-recording-tutorial-edit.md`; caption + entrance numbers:
`reference-insiderforce-agentvolt.md`. Zip passwords are given in the chat and kept in the private `links.md`; the
password cards on screen show them on purpose (the video says them aloud).

## 1. Voice blend (measured on the two files)

| Voice | File | Raw | Without dead silence | Phrases |
|---|---|---|---|---|
| Owner, screen recording | `XRecorder_20261205_01.mp4` | 7:15 (435.1 s) | about 4:54 (pauses over 0.25 s cut to 0.15 s, the 9 s / 8 s / 6 s gaps gone) | 195 |
| Google AI Studio | `Generated Audio December 05, 2026 - 2_56AM.wav` | 2:29 (149.3 s) | about 2:13 | 44 |

Today's ratio is **69 / 31** (294 s : 133 s). Reaching 50 / 50 without shortening anything he asked to keep needs
**about 2:41 more AI-voice script** (about 4:54 each, a video of about 9:48 before music-only beats), or, if the owner
accepts dropping repeated explanations from his own take, a smaller pair such as 3:20 each (about 6:40). Both need
the text of the AI Studio clip: local speech-to-text cannot read Telugu (Whisper-small returned garbage), so
**what the AI voice already says is unknown to me** and the 133 s may already cover some of the sections below.

The AI voice takes (in this order of priority): hook + intro, what you get (3D calendar, panchangam, layers, 4K PNG
and PicsArt), both password announcements, the aitechapp.in download guide, the closing CTA. His voice takes: ZArchiver
extract, open PixelLab, import `.plp` (**Open only** vs **Open and add**), layer-by-layer editing, export.

**Acoustic match (measured, one chain per voice, same room-tone bed under both).** Long-term average spectra (1/3
octave, speech frames only) were compared: against the AI voice the phone recording has 3-7 dB more at 126-800 Hz (boxy) and
10-14 dB less at 5-6.4 kHz (no air). Mean absolute gap between the two voices **4.27 dB before, 1.90 dB after** (largest
14.2 dB at 6.4 kHz before, 5.1 dB at 125 Hz after).
- Owner: `highpass 60 Hz`, `afftdn nr=12 nf=-55`, matching EQ of 17 bands (Q 2.6; cuts of 2-3 dB across 126-800 Hz, +4.2 dB at
  5 kHz and +6.3 dB at 6.4 kHz where the phone mic lost the air), `acompressor -26 dB / 2.6:1`, `deesser`.
- AI: `highpass 70 Hz`, `highshelf 5 kHz -3 dB`, `deesser`, `acompressor -24 dB / 2:1`.
- Shared pink-noise room tone at about -60 dB under both (his pauses are digital silence at -88 dB: without a bed the
  switch between the voices is heard as a gate opening).
- Master -14 LUFS / -1 dBTP (his raw is -27 LUFS). Listen to the two A/B files first.

## 2. Scene list (picture first; times are targets, set after the voice script is fixed)

| # | Scene | Voice | Picture | Status |
|---|---|---|---|---|
| 1 | Hook, 0-8 s | AI | `PlpHook`: cards enter at 1.73 Hz critically damped, caption on the right (reference style) | built, picture only |
| 2 | Channel intro | none | `intro_video.mp4` (7.15 s, limit its +1.9 dBFS peak) | asset received |
| 3 | What you get | AI | `layers` board (exploded January, 6 numbered layers), panchangam close-up, 12-month wall | board built |
| 4 | Works in either PixelLab | AI | `editions` board: Green and Original icon side by side with `.plp` | built, Green logo is 72 px |
| 5 | 4K PNG too | AI | `fourk` board: 4K badge, PixelLab, PicsArt | built, PicsArt is a text tile (no logo) |
| 6 | Passwords | AI | `password` board: Part 1 and Part 2 cards, each rises on the spoken name and stays 3 s; repeated before the end | built |
| 7 | Download guide | AI | aitechapp.in address bar + steps drawn in code | to build |
| 8 | ZArchiver extract | owner | his screen recording of the extract step | **not in the recording: needs a clip** |
| 9 | Open PixelLab | owner | `phone` board style: raw 0:22-0:55 inside a notch-free phone, both icons float beside it | frame built |
| 10 | Import `.plp` | owner | raw 1:00-1:44 in the phone; callout on **Open only** / **Open and add** (raw 1:20-1:28) | to build |
| 11 | Layer by layer | owner + AI | raw 2:48-3:36 (artwork) and 4:32-4:56 (dates zoom) in the phone; the `layers` chips pop next to it for Shop name, Customer logo, Dates, Festival names | the raw shows artwork and dates only: shop name / logo / festival edits need a clip or a recording |
| 12 | Export 4K PNG | owner | raw 2:16-2:30 (ultra), then the `fourk` line | to build |
| 13 | The static 2:11 | owner | raw 5:04-7:15 never moves: the second month (`_03`, `_04` clips) and calendar cards cut over it | to build |
| 14 | CTA + end | AI + owner | subscribe overlays (chroma key), second password pass, Jai Hind, Jai Bharat sting | assets received |

Face-cam: the bubble is baked into the recording. Method proven on the April stretch (template-matching the owner's own calendar
render, 0.851 score, page at (36, 266) in the 720 x 1600 frame) with a feathered disc at the bubble position. It works only where a
known page is displayed; in menus, pickers and dialogs the plan is a cropped / blurred cutaway or the cleaner `_03` / `_04` clips.
Not solved for the dynamic UI: to be decided after the owner has seen how many frames carry the bubble.

Chitti stays out of the screen scenes except the CTA; the rig is not built (never paste the flat picture).

## 3. Visual rules in use
- Phone: notch-free bezel, left or right third; 16:9 frame holds media left (about 40 %), captions right.
- Cards enter from left, top and bottom only (never from the caption side); blur transition, icon spheres and the dashed cursor
  path are still to be built.
- Both PixelLab logos: Green and Original, same size and weight, never one bigger. The 72 px Green file is drawn at most 144 px.
- The PicsArt tile stays text-only until the owner sends the logo (not in the private repo, not in the 5 Dec zip).
- Corner marks: only the Sketchware AI tile and the AiTechApp emblem (no look-alike of another company).

## 4. Captions (owner's ruling, 5 Dec 2026)
Measured reference style (`RefCaption`): each word appears when it is spoken, grey about 55 % to ink `#111114` over 0.5 s, no 18 % upcoming
words, 0.2 em low, 88 % size, Telugu phonetic in English letters only. **No-duplicate rule:** a caption is hidden while full-screen text already
shows the same words (the password cards, board titles). The phonetic words in the boards are placeholders until the final voice script exists.

## 5. Sound plan (after picture lock)
Every effect starts on or after its visual onset (M10). Hook: whoosh then tonal hit on the first card, card settle ticks, silence 0.3-0.5 s
before the title. Typing sounds locked to first and last character. Music -20 dB ducked under both voices, low-pass on the final card.
Synthesised or owner-made sounds only: no film clips, no third-party packs in the public repository.

## 6. Needed from the owner
1. 50/50 target: **A** about 9:48 (add 2:41 of AI script), **B** about 6:40 (trim his repeated explanations to 3:20, AI 3:20), **C** keep 69 / 31.
2. The AI Studio script text (to see what it covers and to align captions); I can draft the extra AI lines in Telugu for AI Studio.
3. A ZArchiver extract clip (and a short clip editing Shop name, Customer logo and a festival name, if wanted).
4. PicsArt logo PNG; a larger Green PixelLab logo.
5. Approve the five boards and the hook picture; then sound; then the 10 s sample; the master only after "I'm ready".
