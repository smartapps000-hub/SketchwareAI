# @aitechapp Shorts: permanent theme spec and reference audit

Single standard for every vertical Short / Reel made for the channel. Machine-readable tokens: `theme-tokens.json` (same folder).
Frame QA: `video/scripts/shorts-theme-check.py`. Everything below was measured on the seven reference Shorts (labels R1-R7) with
OpenCV / NumPy / ffmpeg on 11 Dec 2026 and checked against contact sheets by eye. The references themselves are third-party and are
never in this repository (section 12). This file describes their *style* in words and numbers only: no frames, scripts, logos,
characters, product names, music or fonts of theirs are copied.

## 1. Purpose and lock status

- **Locked, permanent, single Shorts standard** (owner's order of 11 Dec 2026: "study the exact visual design system, pacing, kinetic
  typography and hook structure ... lock this as the single permanent Shorts theme standard"). It merges the owner's own theme
  breakdown with the frame measurements; where the frames disagreed with the breakdown, section 1a says so and the measured value wins
  unless it breaks a channel rule (then the channel rule wins and the reason is given).
- Scope: Shorts / Reels only (1080x1920). Long videos keep the design-skill, styleguide and Rules C, N, O, P as before.
- Future sessions build from this file. They never ask the owner for Shorts theme, style, layout or reference input (section 11).

### 1a. Owner's breakdown vs the frames

| Owner's point | Measured | Locked as |
|---|---|---|
| Off-white #F6F6F6 canvas | Modal background #F2F2F2 in 5 of 7, #F4F4F4 (R2), #F6F6F6 (R3), #FEFEFE (R4) | #F6F6F6 (his value, inside the measured range), QA tolerance deltaE76 <= 3 |
| Faint dotted / plus-sign grid | Two grid kinds, both real: a plus-sign field (pitch 64 px at 720 wide = 96 px at 1080, arm ~10 px = 15 px, grey ~#DADADA on #F6F6F6) and a dotted-line square grid with dots at the crossings (pitch ~115 px at 720 = ~170 px). **Not always on**: it shows behind the focal object in some scenes, radially faded, and the stage is plain in others | Plus field 96 px default, dotted-square as the alternate; per-scene, never in every scene |
| Soft realistic 3D drop shadows | Confirmed. Down-right in most scenes (one card measured down-left: one light per scene, not per video). Peak darkening 33 % at the edge, half decay ~24 px at 720 (~36 px at 1080), reach ~90 px (~135 px); 1-2 px bright rim on the top-left edge of light cards | Three-layer shadow in section 4 |
| Beat-synced bold dark headlines, secondary words muted grey | Partly. Lines mix Regular and Bold (and Bold Italic) words in one line; **the grey is mostly a reveal state**: each arriving word starts light grey (lum ~170-180, about #AEAEAE) and darkens to ink over ~0.65 s (tau ~0.23 s). Ink is #0A0A0A-#1C1C1C | Word-ink fade kept, but the start grey is #505050 (7.4:1 on #F6F6F6) because Rule O demands 7:1 at every frame; the references' #8C-#B0 greys (2.2-3.1:1) are not copied |
| Black highlight pills behind key words | Present in only 2 of 7 (R2, R7): white text in a near-black (#0F0F0F-#1C1C1C) rounded pill with a soft shadow, one per scene | Accent, max one pill per scene, not on every line |
| Sparkle bullet markers | Confirmed: four-point star bullets in R3, R4, R5, R7 (list items arrive one by one) | Kept (own drawn star, ink colour) |
| Crisp badges | Confirmed: white pill badges with an icon and a bold label, stacked, each with the three-layer shadow and a top-left rim (R1 hook) | Kept |
| Floating UI cards that slide, pop, parallax with spring easing | Confirmed. Measured slide-in: overshoot then one rebound, zeta ~0.33, natural frequency ~2.1 Hz, settled in ~19 frames at 30 fps (0.63 s). Lines already on screen are pushed down in ~5 frames when a new line arrives | Springs in section 5 |
| Zero dead air, a new change every 0.4-0.8 s | Word-level: yes (words arrive at speech rate). Measured: 76-88 % of frames move (median 84 %); the longest fully still run is 1.07-2.33 s (median 1.47 s); bigger change onsets every 0.57-1.40 s (median 1.15 s); hard cuts only 0.19-0.43 per second (median 0.25, one every ~4 s) | Max still 1.5 s, max gap between significant changes 3.0 s, word changes every 0.3-0.6 s, scene change every 2-5 s |
| Hard hook in the first 3-5 s | Confirmed: first text at 0.0-0.57 s (median 0.03 s), a hero object on screen at 0.0-1.0 s in all seven, the hook sentence complete by ~2 s | Section 6a / 8 |
| Last 5-6 s call to action | Confirmed and identical in all seven: a 3-5 s follow card (median 4.0 s) preceded by a 3-6 s "comment a keyword / get the file" block | Our CTA = last 5-6 s (section 6e) |
| (not in the breakdown) Sound | Continuous music bed under the voice (no silence over 0.25 s at -40 dB in 6 of 7), bed 11-14 dB under the voice median, very few hard SFX hits (1-4 per video); visual changes line up with audio onsets no more than chance (5-25 % within 67 ms) | Section 7 |
| (not in the breakdown) Footer | A grey site mark at 85-88 % height in every frame | Bottom-left "AiTechApp" above the 250 px clear zone |

"6 videos": the owner attached seven; R2 and R3 share a topic. All seven were measured.

## 2. Canvas and grid tokens (1080x1920)

- Canvas `#F6F6F6`, flat, no vignette except a 0.4 s soft grey fade on the very last frames (seen once, optional).
- Grid A (default) plus-sign field: pitch 96 px, arm 15 px, stroke 2 px, `#DADADA` (black at ~11 %). Grid B dotted square: pitch 170 px,
  2 px dashed lines, 9 px dots at the crossings, same grey. Mask: radial, full strength behind the focal object, 0 at the frame edges.
  Fade in/out over 12-18 frames at 60 fps at scene boundaries; 40-60 % of scenes show a grid, the rest are plain.
- This 96 px pitch is a **Shorts-only** override of styleguide section 16's 56 px long-video grid (measured from the owner's references;
  the long-video rule is unchanged). The single active crosshair rule is not used in Shorts.
- The references' corner radial motif and orange mascot are their creator's identity marks: never reproduced. Our accents are the
  brand colours (`#FF7900` -> `#FFC247`), turmeric `#E5A500` for PixelLab highlights, green `#16A34A` for checks.

## 3. Typography system

- Captions are the owner's **Tanglish lines** (Telugu phonetic in Latin letters) exactly as written; never Telugu script, never an
  English translation (Rules 0b / O). No example captions are written by a session.
- Fonts (OFL, `video/src/engine/tokens.ts`): body `F.body` Open Sauce One 400 / 700 / 800 and 400 / 700 italic; caps hero lines
  `F.heroWide` (Archivo Black); numbers and badges `F.uiTech` (Space Grotesk 700). No third-party fonts. The references use a neutral
  grotesque sans; its exact family is not claimed.
- Sizes at 1080x1920 (from measured ascender height as % of frame height: body 2.7-3.4 %, hero 4.0-6.1 %, footer 2.4-2.8 %):
  secondary 48-62 px, body 72-90 px, hero 104-160 px, footer 40 px. Line height 1.05 hero, 1.18 body. At most ~22 characters a line;
  lines are centred; text spans x 11-90 % (side margin at least 96 px).
- One line mixes weights by meaning: setup words 400, the key word 700-800, an instruction or contrast word 700 italic. A caps hero line
  (Archivo Black, 104-160 px) closes a beat, at most one per scene.
- Colours: ink `#111114`; arriving word starts `#505050` and darkens to ink (tau 0.23 s, done by 0.65 s) while rising 10 px -> 0;
  settled secondary words may stay `#505050`. Every caption pixel colour is >= 7:1 on the canvas at every frame.
- Pill: `#111114` fill, white text, radius 14 px, padding 24 x 10 px, soft key shadow; one pill per scene, on the hook word or the payoff.
  A turmeric `#E5A500` pill with ink text is the PixelLab-highlight variant (ink on `#E5A500` = 8.9:1).
- Sparkle bullets: own four-point star, 36 px, ink, list items arrive one per spoken item.

## 4. Shadows and depth

- One light per scene, upper-left; shadows fall down-right (a scene may mirror the light, never mix two directions).
- Three layers on every floating card, badge, phone and sheet (CSS px at 1080 wide):
  contact `3px 4px 6px rgba(0,0,0,.28)`, key `14px 22px 40px rgba(0,0,0,.22)`, ambient `24px 44px 110px rgba(0,0,0,.10)`.
  Target: 30-35 % darkening at the edge, half by ~36 px, gone by ~135 px (measured).
- Light cards and badges get a 1.5 px white rim on the top and left edges. Shadows tighten on landing and spread while a card lifts.
- Depth = 2.5D layers (background grid / cards / captions); no real 3D camera, no glow, no bevel on cards.

## 5. Motion grammar (Remotion `spring()` and `video/src/utils/springs.ts`)

| Preset | Remotion config | Measured basis | Use |
|---|---|---|---|
| `slideIn` | `{ mass: 1, stiffness: 175, damping: 9 }` | zeta 0.33, fn 2.1 Hz, overshoot then one rebound, settle 0.63 s | cards, badges, phone entering from a side (travel 15-30 % of width) |
| `popBadge` | `{ mass: 1, stiffness: 220, damping: 16 }` | proposal (zeta ~0.54) | scale 0.85 -> 1 for badges, icons |
| `linePush` | `{ mass: 1, stiffness: 320, damping: 30 }` | lines pushed in ~5 frames at 30 fps | existing lines making room |
| `wordInk` | exp fade, tau 0.23 s, rise 10 px | grey -> ink in 0.65 s | every caption word |

The same zeta / frequency in the project's closed form: `springHz(t, 2.1, 0.33)` (compare `FOLLOW = { f: 1.6, zeta: 0.32 }`).
- Entrances: words at the spoken time (word-level manifest, no early reveals), cards from the side they relate to, list items one per
  item. Exits: cut or a 6-10 frame fade/slide; the next scene's first element is on screen in the same frame.
- Parallax: grid moves at 0.3x, cards 1x, captions 1x; drift up to 12 px over a hold so no frame freezes longer than 1.5 s.
- Rhythm: word change every 0.3-0.6 s, a new object or layout every 2-5 s, a hard cut about every 4 s, at least 80 % moving frames.

## 6. Layout recipes (percent of 1080x1920; nothing below y 87.0 % = 1670 px except the canvas)

Zones: headline y 8-24 %; hero object y 22-64 %; caption block y 56-82 %; footer "AiTechApp" bottom-left at x 7.4 %, baseline y 85.4 %
(1640 px), 40 px, `#505050`. Bottom 250 px clear.

a. **Hook (0-5 s)**: hero object at 0.0 s (a real calendar sheet card or the PixelLab icon, 50-60 % W, centred, y 26-56 %) sliding in
   with `slideIn`; first word at <= 0.5 s at y 12-22 %, sentence complete by 2.0 s; the key word in the pill by 1.5-2.0 s; a second
   beat (badge stack or sheet count) at 3-4 s.
b. **Live PixelLab proof (5-20 s)**: the owner's real screen recording inside a bezel-less, zero-notch, zero-chin phone (width 56 % W =
   605 px, radius 64 px, x centred, y 16-66 %), three-layer shadow; tap rings in turmeric `#E5A500`, 0.3 s; captions at y 70-82 %; an
   optional zoom card (40 % W) of the edited text field slides in beside the phone. Rule O: no improvised screen, ever.
c. **Sheet fan**: 3-6 real portrait 3:4 sheets at 46 % W (497 x 663 px), fanned -14..+14 degrees about a pivot at (50 %, 72 %),
   4-frame stagger, each with the three layers; the riffle and paper SFX of the video-style skill may run it.
d. **Badge row / stack**: white pills 96 px high, radius 48, icon 56 px + bold label 44 px, stacked at 112 px pitch centred
   (or a row of three at 30 % W); one badge per 0.5 s; e.g. counts of PLP files, 4K PNG sheets, "free" (wording from the owner's lines).
e. **CTA end card (last 5-6 s)**: small line + italic verb + bold "AiTechApp" at y 9-16 %, the AiTechApp emblem centred y 24-52 % with
   the key shadow on the plus grid, the caps hero line at y 60-68 %, an animated 👇 pointer at x 50 %, y 72-80 % (96 px, bob 24 px
   at 1.6 Hz, pointing to the description / pinned link). No Jai Hind sting, nothing in the bottom 250 px.

## 7. Audio and sound

- Master -14 LUFS integrated (+- 1.5), true peak <= -1 dBTP (the references measured -12.1 to -17.4, median -14.2).
- Voice on top; a continuous music bed 11-14 dB under the voice median, ducked a further 4-6 dB while words are spoken; no gap of
  silence over 0.25 s.
- SFX sparse (the references use 1-4 hard hits per video): at most 3 per 10 s, a soft whoosh / tick 0-1 frame before a card lands, a
  paper snap on sheet swaps, each at least 6.25 dB under the voice (`plp-audio.py --sfx-cap`). Never a hit on every word.
- No music or SFX from the references; the channel's own sources only (CLAUDE.md section 13).

## 8. Timeline template for a 33-38 s Short (beat map)

| Time | Beat | Picture |
|---|---|---|
| 0.0-0.5 | hook object | hero sheet / icon slides in, grid fades in |
| 0.5-2.0 | hook line | words arrive, key word into the pill |
| 2.0-5.0 | second hook beat | badge stack or sheet count, one item per 0.5 s |
| 5.0-12.0 | proof part 1 | phone with the real PixelLab recording, tap rings |
| 12.0-20.0 | proof part 2 | edit result: shop name typed, zoom card, before/after |
| 20.0-25.0 | proof of value | sheet fan of the six months, sparkle list |
| 25.0-30.0 (to CTA start) | value payoff | caps hero line, pill on the payoff word |
| last 5-6 s | CTA | end card 6e with the 👇 pointer |

Scene count 8-11, hard cut about every 4 s, no still run over 1.5 s.

## 9. Per-reference audit (numbers only)

| | R1 | R2 | R3 | R4 | R5 | R6 | R7 |
|---|---|---|---|---|---|---|---|
| Size, fps | 720x1280, 30 | 480x854, 29.97 | 720x1280, 30 | 720x1280, 30 | 720x1280, 30 | 720x1280, 29.97 | 720x1280, 29.97 |
| Duration s | 122.57 | 87.92 | 76.70 | 106.17 | 90.23 | 102.04 | 99.53 |
| Hard cuts / s | 0.23 | 0.22 | 0.25 | 0.43 | 0.27 | 0.26 | 0.19 |
| Change onsets / s | 0.70 | 0.61 | 0.48 | 0.65 | 0.66 | 0.78 | 0.56 |
| Gap median / p90 s | 0.73 / 2.87 | 1.37 / 3.51 | 1.40 / 4.20 | 1.15 / 3.23 | 0.77 / 3.60 | 0.57 / 3.06 | 1.40 / 4.00 |
| Longest still s | 1.67 | 1.07 | 1.73 | 2.33 | 1.47 | 1.40 | 1.10 |
| Moving frames % | 86 | 76 | 84 | 80 | 88 | 80 | 86 |
| First text s | 0.03 | 0.23 | 0.43 | 0.00 | 0.00 | 0.57 | 0.00 |
| Canvas mode | #F2F2F2 | #F4F4F4 | #F6F6F6 | #FEFEFE | #F2F2F2 | #F2F2F2 | #F2F2F2 |
| Grid seen | dotted square | plus + square | plus | plus | plus | plain mostly | square |
| Pill | no | yes | no | no | no | no | yes |
| Sparkle bullets | no | no | yes | yes | yes | no | yes |
| Follow card starts (s before end) | 4.0 | 4.0 | 4.0 | 3.0 | 5.0 | 4.0 | 4.0 |
| Integrated LUFS | -12.2 | -17.4 | -14.2 | -16.0 | -16.9 | -12.1 | -12.5 |
| Bed under voice dB | 10.7 | 13.3 | 11.8 | 11.9 | 13.7 | 10.7 | 11.2 |
| Hard SFX hits / s | 0.033 | 0.011 | 0.026 | 0.009 | 0.011 | 0.039 | 0.020 |
| Visual onsets with an audio onset <= 67 ms | 17 % | 6 % | 19 % | 13 % | 22 % | 14 % | 25 % |

Medians: hard cuts 0.25/s, change onsets 0.65/s, gap 1.15 s, longest still 1.47 s, moving 84 %, first text 0.03 s, -14.2 LUFS.
Text (sampled lines): ink #0A0A0A-#1C1C1C; body ascender height 2.7-3.4 % H, hero 4.0-6.1 % H; text x span 11-92 %; footer at 85-88 % H.
Measured spring (R1 badge slide): overshoot 27 px, rebound 9 px, half period 7.5 frames at 30 fps. Word fade (R3): darkest pixel
lum 174 -> 10 in 20 frames. Shadow (R1 badge): edge darkening 82 lum on 242, half at ~24 px, near 0 at ~90 px (720 wide).
Method: mean absolute difference of consecutive frames at 180x320 grey (still < 0.3, significant > 1.2, hard cut > 18); modal colour of
pixels brighter than 225; grid by autocorrelation and zoomed crops; shadows by luminance profiles; audio by ffmpeg ebur128,
silencedetect and spectral-flux onsets (scipy). Change counts merge continuous motion into one onset, so word arrivals are under-counted.

## 10. Autonomous verification loop (mandatory for every Short)

1. Build the composition (1080x1920, 60 fps; 30 fps allowed for previews).
2. Render the preview at 1080x1920 (pre-authorised for Shorts, section 11).
3. `python -I video/scripts/shorts-theme-check.py <mp4>`: all of duration 32-40 s, canvas (>= 75 % of samples within deltaE76 3 of
   #F6F6F6), cadence (longest still <= 1.5 s, longest gap between significant changes <= 3.0 s, moving >= 80 % reported), bottom band
   (edge density <= 0.004, <= 0.02 in the CTA window), loudness -14 +- 1.5 LUFS and true peak <= -1 dBTP, no loudness bump in the last
   1.2 s (> 3 LU = flag) must PASS.
4. Contact sheets with ffmpeg / OpenCV (hook 0, 0.5, 1, 2, 3, 4 s; 12 body frames; last 6 s) and look at them: hero object by 0.5 s,
   first word by 0.5 s, hook complete by 2 s, CTA 6e in the last 5-6 s with the 👇 pointer, phone without a notch, only real app
   screens, "AiTechApp" spelt without s, no Telugu script or English translation in captions, no third-party logo.
5. Caption contrast: sample each caption word's darkest 10 % pixels at its first visible frame; ratio to the canvas >= 7:1.
6. Mute test (video-style skill section 1): the story reads with the sound off.
7. Any FAIL: fix only the scene responsible, re-render, repeat 3-6. Report the final check output in the delivery note.

## 11. Rules for future sessions

- Never ask the owner for Shorts theme, style, layout or reference input again: this spec and `theme-tokens.json` are the only standard.
- Rule N still applies to long 4K renders; **Shorts previews at 1080x1920 are pre-authorised** by the owner's order of 11 Dec 2026.
- Rule O holds: no improvised app screens (only his real recordings / screenshots), Tanglish captions only, bezel-less zero-notch phone,
  PixelLab icon in PixelLab Shorts, brand written "AiTechApp" (never "AiTechApps").
- The **Jai Hind sting is removed from Shorts and Reels only**; long videos keep design-skill rule 00.
- Never reproduce the references' frames, scripts, logos, characters, product names, music or fonts; describe and measure only.

## 12. Where the reference videos live

Private repository `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, path
`sources/references/shorts-permanent-theme/R1..R7` (third-party copyright: never in this public repository, CLAUDE.md section 13).

| Label | sha256 (first 16 hex) |
|---|---|
| R1 | 31243ebb241f6489 |
| R2 | 984a73e5ef506d5b |
| R3 | e90be2d2d87d3d29 |
| R4 | 02d0654232960cbc |
| R5 | a6d8f1bf4816ca9c |
| R6 | e55f898120f8a903 |
| R7 | 87315f5f2ef6b779 |

## 13. Measured addendum (12 Dec 2026, frame-by-frame forensics of R1-R7)

Numbers only, in our own words; px at 1080 wide. Method and per-reference tables are kept with the session's working files, not in this
repository (they derive from third-party videos). "alpha" = opacity of black over the canvas.

### 13a. Canvas
- Modal canvas #F2F2F2 in 5 of 7 (#F4F4F4, #F6F6F6, #FEFEFE-#FFFFFF in the others); a dimmed #ECECEC variant during blur transitions.
- No vignette on content frames (corners = edges = centre). Only the blur-dip transition darkens the edges: -12 % top / bottom, -6 %
  left / right, about 0.5 s.

### 13b. Plus grid
- Seen in 4 of 7 references (57 % of one video's frames, 22 % of another, 3 % in two); kind B (dashed square + dots) only in two hooks.
- Settled pitch 80-111 px, median 89. Plus tip-to-tip 14.6-25.1 px, median 20 (0.22-0.26 x pitch, about 10 px from centre to tip).
  Stroke 2.6-3.4 px effective (drawn ~2 px). Arm alpha 0.08-0.23, median 0.125 (= #D7D7D7 on #F6F6F6). The crossing is 1.4-2.0x as dark
  as an arm: two semi-transparent bars overlapping, not one opaque glyph.
- Mask: a soft-edged rectangle under the focal object, typically x 13-87 % W, y 31-86 % H; plateau 75-100 % out to ~300 px from its
  centre, falls to 0 within one cell (~400-500 px). Never full frame, never in the top band.
- Motion: static during holds (pitch constant to +-1 px for 3-7 s). It scales only with the camera at transitions (hook -16 / -22 % over
  1.5 s, push-in +13 / +19 % over 1.0-1.4 s, exit -60 % in 0.7 s). Drift seen once: -10 px/s vertical.
- Kind B: pitch ~98 px, dash period 24 px, dashes alpha 0.05, dots alpha 0.20.

### 13c. Cards, badges, phone
- Corner radius of rectangular cards 17-40 px, median 25, independent of card size (4-8 % of a 350-700 px card). Small cards / buttons
  42-64 px (15-26 % of height). Phone body 66 px. No border stroke, no glass / blur, opaque fills.

### 13d. Shadows
- Direction down-right at 45 deg (x ~= y offsets) in the clean cases; one scene down-left. The up-left side shows only a contact ring
  (reach 11-13 px).
- Clean 3-layer fit (dark card): key x 17 y 18 blur 28 (sigma 14) alpha 0.19; ambient x 57 y 59 blur 64 (sigma 32) alpha 0.28; contact
  ~3 px blur 6, alpha <= 0.45 (upper bound). Side profiles of dark cards: 44-60 % darkening at the edge, half by 38-44 px, gone by
  92-160 px. White badges: 34 %, half ~36 px, reach ~135 px (earlier audit).

### 13e. Motion
- 68 tracked entrances: 93 % ease out with no overshoot: 36 % of the travel at 100 ms, 59 % at 200 ms, 90 % at 434 ms, settled at
  534 ms. Equivalent: Remotion spring {mass 1, stiffness 100, damping 20} (zeta 1.0) or exponential ease-out tau 0.21 s.
- 7 % elastic: overshoot 8-32 % (median 16), zeta 0.29-0.63 (median 0.54), about 2.4 Hz, settle 0.4-0.87 s ({1, 220-230, 16}).
- Scale-ins start at 0.90-0.95 and settle without overshoot in 67-567 ms. Travel 20-515 px (median 74); 68 % vertical.

### 13f. Kinetic text
- One word every 200 ms (IQR 167-234; per reference medians 167-234) = 6 frames @30 / 12 @60, left to right at speech rate.
- Arriving word: first visible at grey level ~181 (#B5B5B5), ink 2-50 (median ~#151515); 63 % of the change in 0.20 s, 90 % in
  0.40-0.45 s; rises ~14 px (10-18) while darkening (two references drop in by 17-21 px instead). No scale pop on words.

### 13g. Transitions
- Pure cuts are 6 %. The rest are carried by motion: push (120-208 px per 6 frames, ~0.75 W/s) in ~55 %, zoom (+-9 % per 6 frames
  median, 0.60-1.13 range) in ~45 %, with a motion-blur / defocus frame in 42 %.
- Hook: camera starts at ~1.4x and pulls back to 1.0 in 0.7-1.1 s, cubic-bezier(0.05, 0.9, 0.8, 0.95) to (0.2, 0.4, 0.5, 0.85).
- Exit pull-out: x0.39 over 29 frames, ease-in-out cubic-bezier(0.45, 0, 0.05, 0.9), peak 11 % per frame. Exit push-in +13 % / 1.0 s.
- Blur dip: full-frame defocus + 6-12 % edge darkening, ~0.5 s.
- Not present: perspective tilt, layer parallax, rim light, glint sweep, glow, colour grade.

### 13h. SFX timing map (our own sounds, pack stems)
| trigger | when | length | character | level |
|---|---|---|---|---|
| word_pop | on the word's first frame (median -13 ms, IQR -75 .. +27) | ~300 ms tail, attack ~100 ms | soft tick / air puff, centroid ~3.2 kHz | ~3 dB under the voice; ~0.5 per 10 s (not every word) |
| whoosh_short | onset ~150 ms after the cut frame (straddles the move) | ~180 ms | short swish | about voice level |
| whoosh_long | ~150 ms after the cut frame (IQR 129-188) | ~485 ms, attack ~235 ms | whoosh / riser | ~2 dB under the voice |
| card_entrance | at motion start (+55 ms, IQR -77 .. +151), i.e. ~0.4 s before the card settles | ~270 ms | whoosh | ~6 dB under the voice |
| cta_drop | ~140 ms before the end card lands | ~400 ms, slow attack | riser into a soft pop | quiet |
| sparkle_bullet, calendar_flip, glint | not observed in the references | - | - | - |
Density: 1.4-3.2 audible cues per 10 s (1-9 strong hits per 90-120 s video).

### 13i. Delta vs current theme-tokens.json
| token | locked value | measured | delta / action |
|---|---|---|---|
| canvas.hex | #F6F6F6 | median #F2F2F2 (range #F2-#FF) | inside range: keep |
| grid.pitch_px | 96 | 89 (80-111) | +8 %: acceptable; 88-92 is closer |
| grid.arm_px | 15 | tip-to-tip 20 (10 per arm) | if arm_px means tip-to-tip, 25 % short: use 20 |
| grid.stroke_px | 2 | 2.6-3.4 effective | keep 2 (compression widens) |
| grid.hex | #DADADA (alpha 0.114 on #F6F6F6) | alpha 0.125 median (#D7D7D7) | close; draw two bars at alpha 0.12 so the crossing doubles |
| grid.mask | radial, 0 at frame edges | soft rectangle under the object, plateau to ~300 px, 1-cell fade | change shape |
| grid motion | parallax 0.3x, drift up to 12 px per hold | static in holds; scales with camera at transitions | drop the drift, scale with the camera |
| shadow.key | 14 / 22 / blur 40 / 0.22 | 17 / 18 / blur 28 / 0.19 (45 deg) | offsets should be ~equal x and y |
| shadow.ambient | 24 / 44 / blur 110 / 0.10 | 57 / 59 / blur 64 / 0.28 (dark cards) | ours is ~3x lighter for dark / photo cards: add a `dark` preset |
| shadow.measured_peak_darkening | 0.33 | 0.44-0.60 dark cards, 0.34 white badges | split by card tone |
| springs.slide_in | {1, 175, 9}, zeta 0.33, 32 % overshoot | 93 % no overshoot; typical {1, 100, 20} | make {1, 100, 20} the default entrance; keep elastic for <= 1 in 10 |
| springs.pop_badge | {1, 220, 16} | elastic class zeta 0.54, ~2.4 Hz | matches: use it for the elastic 7 % |
| springs.slide_in.settle | 19 frames @30 (0.63 s) | 0.53 s (0.40-0.67) | slightly long |
| word_ink_fade | start #505050, tau 0.23 s, complete 0.65 s, rise 10 px | start #B5B5B5, tau 0.20 s, 90 % at 0.43 s, rise ~14 px | keep #505050 (our 7:1 rule overrides); complete by 0.45 s; rise 12-14 px |
| cadence.word_change_every_s | 0.3-0.6 | 0.17-0.23 per word | words are faster than the token; 0.3-0.6 fits line changes |
| exits (spec 5) | cut or 6-10 frame fade / slide | 94 % motion-carried push / zoom, 42 % with motion blur | add push (~0.75 W/s) and zoom (+-9 % / 6 frames) transitions with 1-2 blur frames |
| hook (spec 6a) | hero slides in | camera pull-back 1.4x -> 1.0 in 0.7-1.1 s | add the pull-back |
| card radius | not tokenised (pill 14 px, phone 64 px) | cards 25 px, small cards 42-64 px, phone 66 px | add tokens |
| audio.sfx_max_per_10s | 3 | 1.4-3.2 | consistent: keep |
| SFX "whoosh 0-1 frame before a card lands" (spec 7) | | card whoosh starts with the motion (~0.4 s before landing); transition whoosh +150 ms after the cut | move the cue to motion start |

### 13j. 3D camera, lighting, grade
The references show **no** perspective tilt, layer parallax, rim light, glint sweep, glow or colour grade: depth is scale + shadow +
motion blur only. Where our Shorts want more, these are **our proposals, not measured**:
- Camera (ours): perspective 2400 px; tilt at most 3 deg on rotateX / rotateY during a push, back to 0 at rest; push-in 4-6 % over a
  2-4 s hold (keeps the 1.5 s still rule); parallax grid 0.3x, cards 1.0x, captions 1.0x (as tokens). Hook pull-back 1.4x -> 1.0 in 0.8 s
  with cubic-bezier(0.05, 0.9, 0.8, 0.95) is measured and may be used as is.
- Lighting (ours): keep one light upper-left; 1.5 px top-left white rim on light cards only (token); no glow.
- Glint (ours, CTA only): one diagonal 20 deg sweep, white at 12 % peak, 40 px wide, 600 ms, once per Short, synced to `glint`.
- Grade (ours): none: flat neutral canvas and true app colours (the references are ungraded).

## 14. SFX licence sources and the 4-tier waterfall (12 Dec 2026)

Shorts SFX come only from sources whose licence was read and recorded (manifest: `SFX-LICENCE-MANIFEST.json`, 12 Dec 2026):

- **Pixabay Content License** (https://pixabay.com/service/license-summary/; free, no attribution, may modify; no standalone redistribution): OxidVideos *Paper slide - Short* (478835) and *Page flip 1* (178322), SoundShelfStudio *UI Menu Slide Out* (516941), floraphonic *Minimal Pop Click UI 3* (198303) and *Swing Whoosh In Room 2* (234253), Universfield *Swoosh 07* (351043), BenKirb *Shine 9* (268911); dishantbabariya *Chalk Slide Short* (516557) also verified.
- **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/): lipalearning *soft impact.wav*, Freesound 427973.
- **Own synthesis**: the bed (106.67 BPM, 36 s loop) and the glint ping.
- **Not used**: Botanica v3/v4 and other unlabelled pack files (licence unknown, owner to confirm); vidIQ library sounds outside vidIQ compose (vidIQ Terms: Materials, all rights reserved); anything from reference videos (third-party, forbidden).
- Optional upgrade: YouTube Studio Audio Library sounds, downloaded by the owner (not reachable from a session).
- Raw files never enter this public repository; the pack lives in the private sources repository or a git-ignored folder.

The owner's 4-tier waterfall (verify the licence at every tier, record the source): **Tier 1** the local SFX Master Pack, **Tier 2** an installed SFX MCP server (vidIQ `vidiq_sound_effect_search` is free; its sounds are vidIQ "Materials", all rights reserved, so they are usable only inside vidIQ compose and were NOT downloaded; `vidiq_sound_effect_generate` costs 2 credits per 3 s and its output cannot be downloaded), **Tier 3** the YouTube Studio Audio Library (owner's signed-in Studio only: not reachable from a session), **Tier 4** verified CC0 / royalty-free (Freesound CC0, Pixabay Content License). A file whose licence cannot be read is UNVERIFIED and is not used. The background bed is always our own synthesis (copyright-safe by construction): about -26 LUFS under the voice, the whole mix -14 LUFS, true peak <= -1.0 dBTP.

## 15. Shorts v3 build record (12 Dec 2026)

The first build that applies sections 13 and 14 is recorded in `video/docs/shorts-v3-build-notes.md` (every delta against `theme-tokens.json` with its reason, per-fix evidence, QA table, honest limits) and `video/docs/shorts-v3-sfx-placement.csv`. One open delta: `moving_frames_min_fraction` 0.8 is not met (0.57 / 0.66 measured by `shorts-theme-check.py`, which reports but does not gate it; the cadence gates pass). The references hold cards still between beats, so the owner decides whether idle motion should be added.
