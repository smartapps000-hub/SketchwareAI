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

## 12. Pre-Render Visual & Audio Defect Gate (owner, 6 Dec 2026; rules 11-20 in the design-skill SKILL.md)

Run in this order before every full render (they need the built bundle: `npx remotion bundle src/index.ts --out-dir=/tmp/plp-bundle`, and the scratch Python with numpy / opencv / soundfile):

| Check | Tool | Pass |
|---|---|---|
| Text collisions, text outside 1920 x 1080, `COVER` (caption under a picture, arrow through a caption, measured on the revealed part of the stroke), `CLIPPED` (a word cut sideways by a screen edge; boxes are clip-aware) | `scripts/plp-gate.py` (`GateProbe` posts the real ink rectangles of every visible text node; line boxes are cut to 72 % so tight lines are not flagged) | none, > 8 % overlap of the smaller box counts |
| Blank / lone-word frames | same script: text boxes + pictures + shadowed cards >= 2 at 0.35 s and later (no exemption: the intro shows wordmark and logo by 0.3 s) | none |
| Frozen holds | same script compares every sample with the one 5 s earlier on blurred 96 x 54 frames (`SAMEAS`: mean difference < 1 level and < 1 % of the cells moved; the slow grid drift is not life); after the render `ffmpeg -i master.mp4 -vf freezedetect=n=-50dB:d=3 -an -f null -` | none (3 s on the real video) |
| Loudness, clicks, silences | `scripts/plp-audio-gate.py PLAN MASTER.wav` | -14 +-0.5 LUFS, true peak <= -1, 0 clicks at the voice splices (step < 6 x local p95), no window < -58 dB of 0.25 s, every voice cut in the source's own silence (`CUT`, envelope 27 dB under speech), no gap between voice pieces over 0.6 s outside the intro, no 4 s without a sound effect, bed 2-5 %, report not older than the plan, `SFXLEVEL` (owner, 7 Dec 2026: effects at least 6 dB under the voice: whole video by stem LUFS, peak <= 0.7 x the voice peak, and every cue that starts under speech in its first 400 ms; a report without these keys is refused; the 6 dB is never lowered to pass) |
| Ending | last voice piece = the owner's clip, 100 %; picture holds 0.85 s; nothing after | measured in `plp_plan.json` marks + waveform |
| Real screens | every `AppS` screen name in `plpTimeline.json` is `r01-r06` (real) except the listed coded ones (picker, menu, dialog, projects, ZArchiver list) | the reply names the coded screens |
| Secrets | `git grep` for each full zip password (listed only in the private `links.md`) and `git grep -n -i epidemic` return nothing in tracked files; passwords live in the private `links.md` and the chat (an old board file held them until 6 Dec 2026 and earlier commits of this branch still show them: tell the owner) | 0 hits |
| Review | contact sheets of every changed scene (`$S/sheet.py`), then a separate Opus 5.5 audit of plan, stills, gate logs and audio report | no open finding |

Camera and layer-zoom model (real screens): 360 x 800 phone space, `cam` keys `{t, cx, cy, s}`, anchors `"@x,y"`; keep every zoom inside the frame of the widest thing on the coded screen (the file picker is 316 of 360 px: `s <= 1.12`; other screens `s <= 1.6`) so no label is cut (gate `CLIPPED`), move the camera 0.5-0.8 s before the cursor arrives, never zoom into a black band (check the status-bar crop). Calendar layer zoom (`CalZoom`): region -> zoom in (0.5 s) -> orange box + label pill -> slow 5 % creep while held -> zoom out; the label pill sits above the panel, titles on one line (56 px when longer than 22 characters).
Scene opening rule in `plp-build.py`: first anchors at 0.05-0.2 s (cards `a0 = 0.05`, chips at the word onset minus 0.05, password cards `lead = first word - 0.04`); long voice-only scenes (likes, commercial) carry looping objects and a Chitti cameo.

## 13. The closing: meaning first (owner, 6 Dec 2026; rule 22 in the design-skill SKILL.md)

- Replaces the old poster closing (giant Blacklist "JAI HIND, JAI BHARAT" with a tricolour fill): nothing about it may come back (no giant type, Bodoni slogan, ribbons, gold texture, white flash, shake).
- Picture first: five beats on one continuous camera path (`CAM_A` for A-C, a motivated cut at `hindAt - 0.12` s, `CAM_D` for D-E), all in `src/scenes/PlpOutro.tsx` on `src/engine/CinemaRig.tsx` (perspective 1200 px, planes Z -300 back crowd, -120 arrivals, -60 flag, 0 Chitti + identity, +20 hearts, +120 soft foreground; the camera has 1-2 px of breath on every axis, never a dead stop).
- Timing (scene seconds, from the owner's clip): Mee 0.12, andari 0.48, premabhimanaltho 0.84, mee 2.04, AiTechApp 2.52, Jai Hind 3.16, Jai Bharat 3.90, speech end 4.42, scene end 5.33 (0.91 s of settle). The identity returns at 4.2-4.55 s and the picture rests until the end.
- Grid: lit dots are circles of the canvas dot radius (`2.1 x min(1.4, gridBoost)`) at the lattice nodes (`-28 + drift + 56 k`); horizontal arms Kumkuma #DF142A, vertical arms Pasupu #FFC247; nine nodes per arm travel in 0.6 s and arrive together on the node under the circle; they return along the same paths in 0.4 s, finishing before the flag cut.
- Light: a 45-degree soft key from the upper left (silhouette gradients, cast shadows fall right), a warm rear rim (gold edge strokes + a glow plane far behind), a neutral fill; three grounding shadows under every body (contact, directional, ambient); the floor pool and the circle's glow answer the brand frame.
- Tests (all three, on contact sheets of 12 frames): mute, textless (`textless` prop), full picture + sound. Gate: `BUNDLE=... plp-gate.py outro --every 0.4`.
- People are neutral silhouettes (varied heights and hair, scarf bands in the studio colours); the flag is drawn in code to the official proportions. Not built, and told to the owner: real photographed flag footage and real crowd footage (none was supplied), a salute (the mascot artwork has no arm to move).

## 14. Dense gate (owner's gate rules, 6 Dec 2026; rule 24 in the design-skill SKILL.md)
Run `plp-gate.py --every 0.7` once on the final bundle after the five-second gate: menu zoom must keep the whole panel inside the phone screen, arrow tips stop at the target edge plus a gap, measured pills re-measure on resize. One transitional frame right after a page swap is judged and reported, not exempted.

## 15. Surgical polish (owner's second review, 6 Dec 2026; rule 25 in the design-skill SKILL.md)
- w17 (.PLP + 4K): six ready-made 4K month sheets slide out from behind the 4K badge in a fan (`SheetFan`, spring 1.5 Hz, sheets 200 x 267, rotation k x 7.5 degrees, deep three-part shadow) on the word "4K".
- h1: the second "ee app use chesi" (raw 24.2-26.45) is cut (`ZCUT`); h2: the two unlabeled PixelLab icons top-right are removed; h3 -> h4 `cont`: no gap, no phone re-entry; h5 ends before "pin to pin kuda nenu" (raw 155.3).
- l1 is gone from its place between h5 and h6a: its 50-likes / A4-printer / calendar-at-home callout (cards, odometer, paper loop) plays at the end of l2 under "Print it. Publish it. Sell it.", with three parallax calendar layers behind; its voice is the clean ranges 317.0-330.0 and 335.3-340.5 (no double "already", no clipped "oka i but").
- h6a: the shop-name line is scrolled to, then read in two chained zooms ("YOUR COMPANY", "SHOP NAME HERE"), the way the customer logo is.
- Typography: `Key` on "ZIP", "add", "projects", "4K", "layer", "Sell it.", "MAKE IT AT HOME"; grounded logos in w17 and h1.

## 16. Motion Master (M19; the owner's upgraded skill of 9 Dec 2026, `.claude/skills/aitechapp-motion-master/`)

Vendored unchanged except for the owner's colour add-on of 9 Dec 2026 (two files in `references/` copied byte-identical, plus a new section 14 appended to its SKILL.md; nothing was removed): otherwise never edit its files, adjust here. It was built from three studied vertical shorts (131 visual peaks and
645 UNLABELLED audio transients in its CSVs: review aids, not an SFX library). It teaches editing mechanics. The exact font, camera,
editing app and sound effects of the originals cannot be recovered from a flattened MP4 and are never claimed. The three originals
are third-party: private sources repo only. Where the skill and this guide differ, the table decides (project rules win unless the
owner's latest word says otherwise).

| Topic | Motion Master | AiTechApp decision |
|---|---|---|
| Output | native 60 fps, 1080p landscape for tutorials | his 9 Dec message asks a native 1080p60 master: used for that deliverable. Rule C (YouTube upload master native 4K) is NOT repealed: asked once (Open decisions) |
| Stage and colour | neutral #F4F4F4, muted terracotta accent | keep #F5F5F7, ink #111114, #FF7900 -> #FFC247, green #16A34A; Kumkuma #DF142A only for impact pulses; warm UI colour stays inside the UI card |
| Word reveal | reserved glyph layout (no reflow), 6-12 f, 6-14 px rise, 2-4 px blur | adopted for every explanation line; the hero slam keeps `textRise` (0.4-0.6 em out of 8-22 px blur) and kinetic captions keep `wordSnap` |
| Weight and slant | semantic (bold = number / topic / action / result, italic = instruction / contrast), chosen at layout time | adopted; only weights and italics really loaded in `fonts.ts`; never a synthetic slant; box and baseline stay fixed across weights |
| Black pill | one payoff, white text, mask reveal | adopted, at most one per scene |
| Grid | 56 px pitch, dot r 1-2 px at 1080, opacity ramps 8-18 f at scene boundaries, none behind pure text | same as section 1 + the ramp; ONE active crosshair; native-size lit dots only in a one-shot converge / impact / reverse at constant per-edge speed; never a wave in text-only shots |
| Chapter pivot | radial arc: anchor 0.50 W / 1.03 H, rotate 18-45 deg -> 0, settle 18-32 f | new, for major topic shifts only; designed match cuts stay the default |
| Phone wrap | the SAME scene at the SAME local time becomes the phone screen; screen + bezel share one transform | adopted. **Zero notch, zero cutout, zero chin: the skill's `PhoneWrap` example draws a notch and is not used as written** |
| Scroll | fixed outer card, unclipped shadow, clipped inner viewport, offset clamped to content - viewport, target-anchored highlights | adopted; never CSS autoplay or wall-clock scroll; only real screens or real long artwork (never an invented screen) |
| External evidence card | own clip, shadow, scroll clock, entry side; only after the phone action it explains | adopted; never collides with the phone or a caption |
| Paper stack | 3-6 f arrival stagger, 1-3 deg flex, contact shadow tightens on landing, a small rebound only where justified | adopted inside the riffle cascade of `aitechapp-video-style` section 3; dates and artwork never distorted |
| Metal / bevel | "no fake metallic bevels, no gratuitous flares" | the owner's 9 Dec rule (3D emboss + gold / silver sweep on calendar sheets) stays on the sheets only, subtle, tied to the key light; nowhere else |
| Shadows | contact 2-4 px .12-.20; directional 8-18 right / 12-28 down, blur 18-28, .12-.22; ambient 50-80 px .05-.12 (at 1080 width) | the three grounding shadows use these as starting ranges; tighten on landing, spread on lift; always drawn outside the clip |
| Camera | perspective 1200 px; background z -300, hero 0, foreground +120; UI tilt 0-4 deg; no filters or overflow on a preserve-3d ancestor | adopted for the 2.5D stage; real 3D (`Stage3D`) only for hero objects; a lens name is never claimed |
| BGM | 2 % under speech, 4-5 % in pauses, max 5 % (6 % only approved) | identical to section 11 (0.02-0.03 floor, 0.05 ceiling) |
| SFX | material map (text soft accent, card thud, whoosh, paper rustle, click, scroll tick, count ticks), >= 6 dB under the voice, onset within 1-2 f, never the same pop per word | same as the SFXLEVEL gate; the map is new; only own or licensed sounds, never source audio |
| Captions | phonetic or Telugu script by project | phonetic Tanglish only (rule 0b), the owner's exact lines |
| HyperFrames | optional if verified | not installed, no verified gain: Remotion stays the only timeline |
| QA | cue manifest, mute / audio-only / full, collisions in projected space, loudness, tail | adds to the gates of sections 12 and 14; mute test stays mandatory |

Profiles are chosen per scene: A type-first (words, pill, pivot, phone wrap), B UI + mascot (counts, anchored selection, cursor,
checklist), C material + product (warm page in a fixed crop with inner scroll, staggered cards, paper). Pacing alternates a neutral
text-only shot with a richer object shot; leave readable holds (0.4-2.5 s); never animate every object all the time.

Decisions (owner, 9 Dec 2026, later the same day): (1) **1080p60 = draft previews, native 4K (Rule C) = the final YouTube master**; both stay;
(2) **the gold / silver sweep stays on the calendar sheets AND a subtle, organic, background-merged silver specular sheen is added on the PixelLab logo and on the
3D phone's transitions** (zero-notch screen kept, a sleek curved edge shine, no heavy boxy bezel); the minor squared-off pill edge at frame 543 is fixed;
(3) word reveal: DECIDED by the motion-lab renders: captions use an OPAQUE rise (no opacity fade, no blur) because the skill's opacity + blur
reveal breaks the 7:1 caption contrast at every frame; the 2-4 px blur is allowed only on non-caption display text.

Corrections to the skill's untested `MotionPrimitives.tsx` (fixed in `src/engine/motion/`, `docs/motion-lab-checkpoint.md`): `PhoneWrap` draws a notch
(removed); `MaskedViewport` never clamps the scroll and keeps drawing highlights that scrolled off (clamped, hidden off-screen); `GridStage` pulses by
distance and draws crosshair lines (all trails now arrive on one frame at constant per-edge speed, lit dots keep the native diameter; they need
enough opacity to read at full frame); `KineticText` fades in (opaque rise instead); the pill shadow was clipped (own unclipped layer). A black
pill must hug the words revealed so far (`pillHug`): a reserved empty tail before the next word is a defect. Import from `../engine/motion/index`.
First application: `P2HookMaster` (Part 2 hook, 14.1 s, native 1920x1080 60 fps, `docs/p2-hook-master-plan.md`): per phrase ONE mechanic beyond the
captions; PhoneWrap, ExternalCard and CameraStage were deliberately not used where the meaning did not call for them.

## 17. Source colour audit and colour roles (owner, 9 Dec 2026; `video/config/color-roles.json`, gate `video/scripts/color-gate.py`)

Source: the owner's audit of the three ORIGINAL reference MP4s (`.claude/skills/aitechapp-motion-master/references/three-video-color-audit.md` + the per-second CSV, copied
unchanged). It is merged into the Motion Master skill (its new section 14) without removing a motion rule or the Roman Telugu (Tanglish) caption standard.

**1. The sample "Light Steel" palette is banned as a reference.** Reference-mode colours are only the ones decoded from the three MP4s (table below and `color-roles.json`
`reference`). A palette that was not decoded from them may never stand in for them.

**2. Two separate layers of colour; never mixed in one table.**
- *Reference colours* (measured, composite pixels): stage `#F4F4F4` (V1, V3) / `#F6F6F6` (V2) / `#ECECEC` (late book and brand sequence); terracotta `#D77656` (V1, V3) / `#DB7455` (V2),
  folder fill `#E38057`; paper `#E6DEC9` / `#EAE2CD`; dark cards and pills `#0B0E17` / `#1B1B1B` / `#262626` (+ `#242424`); grid intersections `#D2D2D2`-`#DCDCDC`; V3 card shadow
  ramp `#878787 -> #A4A4A4 -> #C2C2C2 -> #E5E5E5`; round-logo material `#FFFFFF` / `#E3E3E3`, dark curved edge `#52524F`, cast shadow `#C3C3C3 -> #EAEAEA`; phone bezel `#2B2A2D`,
  screen `#F4F4F4`; selection edge `#B60B15`, scan highlight `#FFDAC5`; defocus greys `#DDDDDD` / `#C2C2C2` / `#E4E4E4` / `#D3D3D3`.
- *AiTechApp overrides* (approved, separate): studio stage `#F5F5F7`, ink `#111114`, saffron `#FF7900` -> Pasupu `#FFC247`, Kumkuma `#DF142A` (impact pulses only), green `#16A34A`, the
  AiTechApp emblem (no trailing s), PixelLab icons, the calendar gold / silver aesthetic and silver sheen, and **deep turmeric (ముదురు పసుపు) `#E5A500` / `#D99B00`**.
  The reference supplies timing and role behaviour, never our branding. Where a scene is AiTechApp-branded the override wins.

**3. Reconstruct each colour by its role and timing (13 roles in `color-roles.json`, none graded together).** Background and neutral transitions; regular and emphasized type;
dot grid and crosshairs (subtle, may vanish on text-only and UI scenes, never forced); round-logo material and lighting; mascot and radial graphics (terracotta only in corner motifs and
the radial chapter, never a tint on the white scene); phone bezel and zero-notch screen mask; paper cards (inside their clipped mask, independent of the outer stage); internal scrolling
content (real UI colours, never re-graded); contact / directional / ambient shadows; UI selection highlights; logo entry, exit and masking; defocus transitions; closing background and
brand reveal. Every layer stays independently configurable: there is no single global grade.

**4. Shadows are transparent dark layers** (black / near-black at low alpha, blurred, drawn outside the clip) fitted so the render reproduces the composite ramp; the sampled composite
colour is never painted as an opaque shadow. Fitted opacity / blur / offset are labelled recommended, never presented as the original's values.

**5. Composite is not source.** All reference numbers are decoded composite RGB from flattened MP4s (8-level cluster medians, single-pixel samples at about n+0.3 s). Source-layer opacity,
lighting, LUT and blend mode are never claimed. Anti-aliased edge pixels and fade-in text are not tokens. UI, imagery and brand colours inside screenshots are local content colours.

**6. PixelLab screen-recording scenes (owner, 9 Dec 2026).**
- Terracotta (`#D77656` / `#DB7455`) only in its proper localized spots: motifs, pointers, callout accents. Never a recolour of the screen; never text (2.89:1 on `#F4F4F4`).
- **Deep turmeric `#E5A500` (ring / pressed shade `#D99B00`) is locked here as an AiTechApp override** (it is not in the three reference MP4s and is never presented as source-derived). It marks
  ACTIVE highlights only: tap rings (Show Taps), active-tool focus boxes, key value callouts (`40`, `25`, `130x84`, `PNG`, `Ultra`). One active highlight at a time.
- **Measured contrast (WCAG, computed 9 Dec 2026):** turmeric on dark PixelLab panels 7.97-8.92:1 (passes); turmeric on white 2.16:1, on `#F4F4F4` 1.97:1, on the cream sheet 1.96:1 (FAILS 3:1).
  So on a light surface a turmeric ring or box gets a 2 px ink `#111114` keyline outside the stroke, or sits on a dark scrim; it is never turmeric alone. A label on turmeric is ink
  (8.72:1), never white (2.16:1).

**7. Mandatory colour quality gate (permanent, before ANY final render is approved).** Run `python3 video/scripts/color-gate.py --video <render.mp4> --manifest <scene manifest>` (or
`--frames <dir>`): it samples exported frames against the intended scene palette and prints MEASURED numbers for background (edge median vs the stage token), typography contrast (WCAG
>= 7:1 for captions), card surface, shadow falloff (monotonic, transparent-dark, no coloured halo), logo integration (material range), turmeric highlight keyline on light surfaces, whole-frame
orange share (no global orange tint), and off-palette dominant clusters. A FAIL blocks the render approval; a WARN is reported to the owner. The gate never states an exact original grade, LUT, light or
layer alpha. Run it in addition to sections 12 and 14.

**8. Context-aware accent roles (owner, 9 Dec 2026 night; tokens `color-roles.json` `aitechapp_overrides.kumkum_leather_red` + `context_roles`).** Three accents, each with its own job, chosen by
timing and meaning, never a flood of a frame, kept apart from the three reference MP4 palettes and tuned to the neutral stage (`#F4F4F4` / `#F6F6F6` reference, `#F5F5F7` studio override).

| Accent | Hex | Where | Never |
|---|---|---|---|
| **Kumkum / leather red** (కుంకుమ ఎరుపు / లెదర్ రెడ్) | `#B60B15` (strokes and shapes on the stage), `#C81D25` (the same on a dark surface, larger fills), `#A60913` (the 7:1 shade: red text, or a badge that carries a white label) | high-priority heading accents (one word or a rule), crossing-out / rejection marks (X strokes), rule and warning badges (copyright, no resale, no re-upload), auspicious Telugu / calendar highlights | a background, a caption or body colour, a tint, a glow |
| **Deep turmeric** (ముదురు పసుపు) | `#E5A500` / `#D99B00` | ACTIVE UI in PixelLab screen recordings: tap rings (Show Taps), active-tool focus frames, key value badges (`40`, `25`, `130x84`, `PNG`, `Ultra`); ink keyline on light surfaces | text, a background, two at once |
| **Terracotta orange** | `#D77656` / `#DB7455` | its reference-aligned localized spots: motifs, pointers, callout accents | a screen recolour, text |

- **Measured contrast (WCAG, computed 9 Dec 2026).** The owner's two reds are below 7:1 on the stage: `#B60B15` 6.26:1 on `#F4F4F4` (6.38 on `#F6F6F6`, 6.33 on `#F5F5F7`, 6.89 on white), `#C81D25` 5.22:1; on dark
  panels `#C81D25` is 3.28:1 on `#111114` and 3.00:1 on `#1B1B1B` (non-text shapes pass 3:1). So red is a SHAPE colour. Any red **text** or any fill under a **white label** uses `#A60913` (7.15:1 on `#F4F4F4`,
  7.28 on `#F6F6F6`, 7.87 white-on-red): the owner's own rule "keep the label, deepen the surface". Red text only at display size (a heading accent word, 40 px or more at 1080p); captions stay ink `#111114`.
  This is a deviation from the two exact hexes for text only, stated here so the 7:1 rule holds on every frame.
- **Background harmony.** A highlight takes the light of the scene: full strength only on small shapes and strokes; on the stage it sits in the same soft light and the same transparent-dark contact shadow as the
  objects around it (section 4), never a red or yellow glow, halo or drop colour; on a dark panel it uses the dark-surface shade and no glow. One accent family per element and one active highlight at a time;
  red and turmeric never share a callout (3.19:1 between them). Content colours inside a calendar sheet or a PixelLab screen are never re-graded to these tokens.
- **Gate.** `color-gate.py` carries the checks: `stage`, `contrast` (min 7), `keyline`, `palette` and, new, `accent_share` (red or turmeric at most 6 % of an overlay layer or box; run it on the overlay
  or a box outside the screen content, because a sheet carries its own reds and yellows). Selftest 22 / 22. A FAIL blocks the render approval. Rule N stays active: no full-length render.

## 18. The 3D brushed-metal phone chassis, memes and master clock (owner, 10 Dec 2026)
- **Chassis** (`src/engine/PhoneChassis.tsx`): outer body 440 x 900 px, corner radius 58 px; screen 412 x 872 px behind a 14 px black glass bezel (inner radius 46 px);
  +-18 degree perspective tilt, **no 90-degree edge-on flip**; 16 px brushed stainless / titanium side rail `#F5F7FA -> #9AA3AD -> #E2E7EC -> #6E7781`, machined side buttons,
  Dark Titanium variant `#4A4F55 -> #23262B -> #6C737C`; diagonal metallic specular sweep about every 2.5 s; zero notch, zero cutout, zero chin; real Android status bar inside.
  References (private repository `Telugu-voice-apk`, `sources/references/phone-frames/`): PrimePsd iPhone 14 Pro mockups and Nothing Phone renders; their Dynamic Island is not copied.
- **Reaction memes**: original motion graphics only (WOW!, WHAT A DESIGN!, 100 LIKES UNLOCK!, A4 BIG PRINT SECRET!), 0.9-1.4 s, turmeric / white sticker with a spring overshoot, tied to the
  script's emotion, never over captions or calendar detail, each with a punchy synthesized cue; never a third-party film clip (Rule: memes OFF in released videos stays about third-party clips).
- **Master clock**: `config/p2-master-edl.json` -> `scripts/p2-master-clock.py` -> `src/data/p2MasterClock.json` + `props/p2-captions-master.json`; non-speech "holds" (tour, password cards, montage,
  likes unlock, A4 teaser) carry music + SFX only and no Tanglish captions. Brief for the builders: `docs/p2-full-master-brief.md`.
