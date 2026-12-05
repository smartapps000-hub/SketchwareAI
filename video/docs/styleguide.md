# Style guide: Sketchware AI / AiTechApp videos

The house rules for every piece the engine makes, consolidated 5 Dec 2026 from the owner's 18 editing
modules. Full module text and source links: `.claude/skills/design-skill/references/real-human-editing.md`.
Values here are what the code uses; when a module and the code differ, the difference is listed under
"Open decisions" at the end, never silently changed.

## 1. Canvas (M1, M6)

| Token | Value | Where |
|---|---|---|
| Studio canvas | `#F5F5F7` | `C.canvas` |
| Vignette | `#E5E5EA`, 15-20 % | `C.vignette`, `Canvas.tsx` |
| Ink | `#111114` (M15; 17.3:1 on the canvas) | `C.ink` |
| Upcoming word | `#D1D1D6` at 18 % | `C.inkUpcoming`, `TYPE.upcomingOpacity` |
| Video accent (glows, highlights, accent words, hearts, vortex, sparks) | `#FF7900` -> `#FFC247` (brand, M9 / M15) | `C.accent`, `C.accentGold` |
| App colours, only inside the app icon and the phone's app UI | `#F4511E`; CTA `#D34115`; amber `#FF7A29`; green `#22C55E` | `C.orange`, `C.cta`, `C.amber`, `C.appGreen` |
| Success on the canvas (checks, badges) | `#16A34A` (M15; 3.0:1, for shapes and icons) | `C.green` |
| Crown / badge gold | `#FFC247` -> `#C98A00` | `C.gold`, `C.goldDeep` |
| Watermark | `aitechapp.in`, 22-28 % | `Canvas.tsx` |

- Grid: 56 px dots, radial mask around the active device. 0 % behind pure text; lines 18-22 % and
  crosshairs 28-35 % behind devices; drift 2-4 px.
- Depth (M6): no flat 2D boxes. Hero objects get real 3D (`src/three/Stage3D.tsx`: softbox reflections,
  warm key with soft shadows, cool rim, contact shadow), or in 2D: contact shadow + rim light + depth of
  field on what is behind. Bevel and gobo / rim light on hero objects (M12).
- Corners: Sketchware AI launcher tile top-right, AiTechApp emblem bottom-left, real colours inside the
  safe margins; a mark fades while a caption uses its corner. Only our own brands; no look-alike of any
  other company's logo (the 10-petal starburst is banned). Never redraw a logo (M15).
- Phone: borderless and notch-free; the v2.1.8 UI is drawn in code inside it (M2, M6).
- Contrast: text at least 4.5:1 against what is behind it (M15).
- Safe areas: 5-8 % from every edge; in 9:16 keep the bottom 250 px clear (M15).

## 2. Type (M1, M13, M14)

| Role | Font (all OFL-1.1) | Token | Use |
|---|---|---|---|
| Body | Open Sauce One 400/500/700/800 (+ italics) | `F.body` | 85-90 % of all words |
| Hero, condensed | Anton | `F.display` | uppercase hero words |
| Hero, wide | Archivo Black | `F.heroWide` | one-word slams, lockup |
| Story + accent | Fraunces 400/600/700/900 + italics | `F.story` | storytelling lines, italic accents |
| UI | Plus Jakarta Sans 500/700/800 | `F.ui` | app UI inside the phone |
| UI numbers | Space Grotesk 500/700 | `F.uiTech` | counters, versions, badges |
| Code | JetBrains Mono 400/700 | `F.mono` | code cards |

- Scale contrast: setup words 1.0x Regular; one focal word per line at 1.35-1.75x Bold.
- Italic only on action verbs, direct appeals (Subscribe) and momentum bridges.
- At most 5 words per line; two-font gap-fill (hero word in Anton / Archivo Black, the rest in Open
  Sauce One or Fraunces italic). Captions in the Koussay layer: 2 words, no duplicates (M17).
- Ten minimal layouts (corners, mids, centre, lockups); consecutive beats never share one (M14).
- On-screen text is Telugu phonetic in English letters (`npm run check:text` refuses Telugu script).
- Blacklist is retired (no licence file). Its zip stays in the private sources repo, marked
  do-not-publish.

## 3. Motion (M3, M6, M7, M8, M11; code in `src/utils/springs.ts`)

| Rule | Value | Function |
|---|---|---|
| Heavy spring | 0.9-1.2 Hz, damping 0.55-0.8 (default 1.05 / 0.62) | `HEAVY`, `sp` |
| UI spring | 2.0-2.6 Hz, damping 0.38-0.5 (default 2.3 / 0.44) | `UI`, `sp` |
| Pop-in | blur 10 px -> 0 in 0.2 s, from scale 0.3-0.6 | `popIn` |
| Text rise | 0.4-0.6 em out of an 8-22 px blur, ease-out-expo | `textRise` |
| Word snap | 18 % -> 100 % on the syllable | `wordSnap` |
| Elevator-door ease | cubic-bezier(0.65, 0, 0.35, 1) | `elevatorDoor` |
| Holds | 0.4-0.8 s after every move | `HOLD_S` |
| Inertial bounce (AE Expression 1) | amp 0.06, freq 1.8, decay 5 | `inertialBounce` |
| Per-character bounce (AE Expression 2) | delay 0.05, a 150, f 2.1, d 8 | `charBounce` |
| Ramp Up selector | Ease Low 100 %, Ease High 25 % | `rampUp` |
| Button press | 1.0 -> 0.92 -> 1.0, exposure dip -2.3 stops | `buttonPress` |
| Cursor | cubic bezier path, arrow rotated to the tangent | `bezierCursor` |
| Counters | rolled, printed with `.toFixed` | `counter` |
| Hit-stop | picture holds 2 frames, audio on the real clock | `hitStop` |
| Shake | decaying, seeded | `shake` |
| Whip-pan | speed-ramped, horizontal blur up to 60 px | `whip` |
| Slow-mo settle | rate 0.35 for 0.6 s, last move of a shot | `slowSettle` |
| Antennas | dip 0.08 s, damped swing, overshoot, settle | `antenna` |
| Breathing | 2.5 s cycle | `breathe` |

- Living canvas: multi-sine drift 1-3 px, odometer rolls, sheen sweeps, touch ripples, grain, one
  signature detail per scene, depth-split layers.
- Cuts: designed match cuts (zoom-through, push into the next scene's first frame); never a plain
  crossfade; zero debris carried across a cut.
- Entrances 2-4 frames before the word or sound they belong to (M15).
- Story spine: problem -> mechanism -> solution (M7). Locked art direction per piece.

## 4. Sound (M3, M10, M14, M17)

- Visual first, sound second (M14): build the picture, then score it. A sound never starts before its
  visual (M10). Score the gesture once (M3).
- Whoosh into a tonal end-hit: stretch 60-70 %, speed 110 %, pitch -10 semitones.
- Typing at 190 %, locked to the first and last character.
- Strategic silence 0.3-0.5 s before the 5.00 s and 27.00 s impacts (`SILENCES`).
- Real foley from the master SFX library instead of synthetic beeps (M6); 30 ms silence padding at cuts.
- Levels: voice -16 LUFS; memes played at the voice level (`MEMES[].db` from `meme-catalog.json`);
  BGM -20 to -23 dB, ducked under voice; low-pass on the final card; master -14 LUFS integrated,
  -1 dBTP true peak; `sfx-only.wav` stem with every master.
- Voiceover auto-cut (M17): word padding 0.05 s before / 0.10 s after, pauses over 0.25 s cut to
  0.15 s; re-transcribe and check "Sketchware AI", "AiTechApp", "Chitti"; word times by wav2vec2
  forced alignment (M15).

## 4b. Three layers (M17) and the teaser's fixed scene rules (M5, M6)

- Layer 1, captions: 2 words, slide up from a light blur, no punctuation, hidden while a full-screen
  scene already shows the same words.
- Layer 2, full-screen scenes: spotlight canvas (cast shadows, grain, halftone dots) -> one hero object
  -> small italic lead-in + big bold punchline -> one accent (`#FF7900` / `#DF142A`) or a hand-drawn
  circle on the focal word.
- Layer 3, glass cards: frosted or dark glass, diagonal corner gradient, light-sweep border glint, one
  big metric that reacts on the beat.
- Act 01: the knife only on "Laptop ledu" and "PC ledu"; hard jump-cut after each slice; the laptop
  halves are gone before "PC ledu" enters and every piece is gone before "MARI ELA?".
- Act 02: no phone at 6.0 s. Tools first, in order Java/Kotlin, XML/Compose, Gradle, Android SDK,
  Android Studio, wide orbits, one caption per tool (never frozen, never overlapping), golden-orange
  vortex, then the borderless notch-free phone centre screen.
- Act 03 / 04: First shot + `<PixelReveal/>` logo surge + waterfall UI + #1 crown + check; Thanks
  darling flying kiss + hug; end-frame lockup (4 x 4 grid, crown emblem, 35 deg shadow at 18 %,
  "Make sure you *Subscribe*", bold AiTechApp).

## 5. Timeline and markers (M4, M16)

- 35 s = 2,100 frames at 60 fps: Act01 0-360, Act02 360-900, Act03 900-1620, Act04 1620-2100; with the
  Jai Hind sting 2,208 frames.
- Beats are named in `MARKERS` (`videoData.ts`): `MARKER_LAPTOP_SLICE`, `MARKER_PC_SLICE`,
  `MARKER_VORTEX_PEAK`, `MARKER_FIRST_SHOT`, `MARKER_LOGO_SURGE`, `MARKER_THANKS_DARLING`,
  `MARKER_LOCKUP`. Picture, captions, SFX and memes are placed against these names.
- The 0-5 s hook gets its own SFX pass.

## 6. Render props (`defaultProps`) contract (M4)

Props that exist today: `stem` (`full | sfx | voice | music | none`), `grain`, `safeArea`,
`corners` (`logos | mono`), `jaiHindSting`, `showMascotSlotOutline`. M4 also names `audio`,
`customFonts`, `realUI`, `finalePose`, `cleanLogos` and `corners: "real" | "mono"`; each is added
together with the code it switches, never as a prop that does nothing (`stem: "none"` already covers
`audio: false`, and `corners: "logos"` is M4's `"real"`).

## 7. Checkpoints and review pieces (M3, M12, M16)

1. Plan: line-by-line page (spoken line, on-screen words, layout, motion, SFX, marker) and a two-column
   edit plan (picture | sound).
2. Storyboard: 6-frame contact sheet at 1/4 resolution; packed 16:9 read sheet.
3. Audit: the 100 % mute test (the story reads without sound), the contact sheet against this guide,
   loudness numbers, then the mistake memory.
- Full master only after the owner says "I'm ready"; approval pieces first (10 s half-res).
- Between Storyboard and Audit there is a picture lock: `bash scripts/preview.sh` (contact sheet, no audio), then
  sound, then the sample. A revision names its `MARKERS` beat and is checked with
  `node scripts/marker.mjs <MARKER> --around 0.2`. Sessions, models and token habits: `docs/lean-workflow.md`.
- Encode: libx264 crf 15, yuv420p BT.709, AAC 320 kb/s, +faststart.

## 8. Reference frames (M12)

Extract one frame every 0.5 s from a reference video for study:
`ffmpeg -i ref.mp4 -vf fps=2,scale=480:-1 frames/%04d.jpg`. The frames are third-party images: they go
in the private sources repository (`sources/references/frames/<video id>/`), never in this repository.
Write what they teach (layout, timing, colour) here as rules, not as pictures.

## 9. Folders (M12)

Engine: `public/` (served assets), `src/` (code), `docs/` (this guide), `previews/` (owner-approved
review stills), `out/` (renders, ignored). Private sources repository: `sources/references/`, `raw/`
(owner recordings), `sources/sfx/`, `exported/` (finished masters, kept off GitHub when over 95 MB).

## 10. Decisions (owner, 5 Dec 2026)

- Orange: video accents, glows and highlights use the brand `#FF7900` / `#FFC247`; `#F4511E` stays
  untouched inside the official Sketchware AI app icon and app UI (`C.accent` vs `C.orange`).
- Ink and green: M15's `#111114` / `#16A34A`. Measured on `#F5F5F7`: ink 17.3:1; `#16A34A` 3.0:1 and
  `#FF7900` 2.4:1, so both are for shapes, glows, icons and large display accents. Small text stays ink;
  small green text would need `#15803D` (4.6:1).
- Memes: **off** (owner, 5 Dec 2026: no third-party film clips in released videos; `MEMES[].file` is `null`). The beats
  at 15.2 s (Venu Madhav pose) and 27.5 s (Prabhas pose) were locked for the 35 s teaser and stay as Chitti gags. Rajinikanth, Brahmanandam and `rivalry_banter` are TBD, picked from
  `meme-catalog.json` later for the daily tutorials (`ARCHETYPE_CLIPS` in `videoData.ts`).
- Links: Drive, Docs and paid-course links are only in the private `sources/links.md`.
- No screen recordings: every app screen, block and code line in the teaser is drawn in code
  (`src/engine/App.tsx`) from the app's own tokens and strings; the scene-by-scene plan is
  `docs/teaser-blueprint.md`.

## 11. Permanent quality and anti-repeat rules (owner, 5 Dec 2026; summary in the design-skill SKILL.md)

- **SFX:** every key visual beat scored at or after its onset (whoosh + thud, click / pop with a button-press dip, password chime, arrow-glide tick); text-pop chime only on main points; files from `sources/sfx/`
  (never "Epidemic Sound" ones); the sample has the same sound as the master.
- **BGM:** amplitude ceiling 0.05 (-26 dB), speech floor 0.02-0.03 (-34 to -30 dB), smooth attack 60 ms / release 400 ms keyed on the voice envelope, low-pass on the outro; synthesised (`scripts/plp-audio.py`).
- **Voices:** light `afftdn` (nr 8 dB, nf -52 dB) + 60 Hz high-pass on his recording only; his voice x1.05, AI voice x0.975 after per-voice loudness matching to -16 LUFS; master -14 LUFS / -1 dBTP.
- **Merge:** AI script = backbone; his segments only for practical detail the AI lacks; no sentence of his that repeats an AI sentence; Jai Hind, Jai Bharat (owner's recording) last.
- **Logos:** bezel-less; at most a 1 px hairline `rgba(17,17,20,0.06)`; entrance from a margin, curved Bezier glide with 6-14 px parallax drift, spring settle (1.4 Hz / 0.8), clean exit; phone bezel 14 px.
- **Grid:** 56 px, `gridBoost` 1.9 behind devices and cards, 0 behind pure text.
- **Arrows:** dashed curved path (stroke-dasharray 3 / 16, round caps, 4 px ink), reveal over 0.7 s with an ease-in-out, arrowhead on the path tangent, SFX tick at onset and settle.
- **Colour:** mood = canvas; focal = one `#FF7900` -> `#FFC247` per beat; grouping = one colour per group; `#16A34A` = confirmation only.
- **Passwords:** split halves synced to the spoken cues, then the joined password.
