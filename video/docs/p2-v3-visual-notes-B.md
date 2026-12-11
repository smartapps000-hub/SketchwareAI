# P2Master v3, visual builder B: notes (11 Dec 2026)

Clock untouched (18,000 f, every segment start unchanged). Files: src/scenes/P2Master.tsx, src/scenes/p2/{Captions,Communities,
ThemeSheets,Password,Tour}.tsx, src/data/p2-caption-emphasis.json (new), src/data/p2cues/{p2-edit-communities,p2-pw1-hold,p2-pw2-hold}.json.
Agent A's files and registry.tsx were not edited.

## 1. Kinetic captions (Captions.tsx + p2-caption-emphasis.json)
- Part 1 pattern: setup words regular 500, key words grow 1.6x-2.2x (Anton caps for numbers / file types, 900 italic for actions,
  800 bold for nouns). Base sizes 58 / 52 / 47 / 43 px (was 66-42 with no growth). Per phrase at most 2 grown words (rank, then
  earliest), at most one pill (turmeric #E5A500 + ink keyline + ink text, or kumkum #B60B15 + white text), never pills on two phrases
  in a row. Phrase cap 9 words; 1-2 lines (if a phrase needs 3 lines, grown words are capped at 1.6x; if still 3, it keeps 3 at 43 px).
- Words still reveal on their master `ms`; a grown word pops 1.14 -> 1 over 10 f; a pill wipes in left -> right.
- Plate unchanged (bottom-left, ink on near-white, hidden in hold / face / outro), max text width 800 px (ends left of x 1000).
- Moved for the bigger plate: Pw1 NOTE IT DOWN and Pw2 join hint to y 596 (they sat under the caption plate).

## 2. Gap bridging (P2Master.tsx)
- 14 non-zero gaps (0.08-0.86 s). Each outgoing segment's Sequence runs gap + 12 f longer; the component gets a Segment whose end is
  40 f past the cut (its own exit fade never starts in the gap); a 1.2 % push keeps the tail moving. The incoming segment fades IN
  0 -> 1 over 12 f (0.2 s) on top (needed: Showcase draws an opaque background from frame 0). Face clip: holds its last frame for the
  0.22 s gap and cuts hard (no fade on his footage, no fade-in of p2-context-hook over it).
- Side effect: components that read seg.frames / end_f (Tour, Context, Showcase, EditBase slot 2, Montage, Unlock, A4Teaser) see an
  end up to ~1.7 s later; the scenes checked in stills look right, others only at gap frames.

## 3. Beat 8 template sync (Communities.tsx + ThemeSheets.tsx), segment p2-edit-communities (start 150.038)
- ThemedSheet got an optional `edit` (typed fraction per day label / header / sub / Hijri line, selection keyline, festive pop);
  without it the sheet is drawn finished (Montage unchanged).
- Christian template = sheet face from 168.31 ('Andulo', seg 18.272): 0.35 s wipe with ink + turmeric edge. Sunday Worship labels
  168.95-170.1, tap + Christmas Day 171.24-171.78 (cell turns festive 171.78), Christmas Eve 172.6, Watch Night 173.1, size 25 badge
  174.4, camera to title band + church name 177.3-178.7, scripture strip + John 3:16 179.4-181.2, full view + sheen + READY 182.4.
- Muslim template = sheet face from 184.11 ('Adevidhanga', seg 34.072): same wipe. Slow push 184.1-188.25, title band Hijri line
  189.35-190.2, Aug 15 Milad-un-Nabi* 190.78-191.5 (festive), Friday Jumma labels 193.0-194.2, size 25 badge 194.5, masjid name
  196.3-197.5, full view + READY 198.49, sheen 198.6. Save / format / Ultra / ZIP after 200.35 unchanged.
- Base December sheet (layers unlocked, tap 166.85) stays until the wipe; the base-sheet row / strip typing and the late
  TemplateReveal were removed (old helpers left in the file, unused). Cues re-timed: 40 events (hero card_snap 0 dB at both wipes,
  -3 dB typing / clicks / pops / dings / metal_shimmer at the events above).

## 4. Password holds (Password.tsx), p2-pw1-hold / p2-pw2-hold (6.0 s each, unchanged length)
- Card 2A / 2B exactly 2.0 s (halves still only from getInputProps().pw via PwP2), 0.25 s crossfade, then 3.75 s of the owner's real
  recording in PhoneChassis (x 700, tilt 9, same props as other scenes) + a REAL PIXELLAB tag + 3 callout pills (ink keyline, turmeric
  value chip).
  - hold 1: Rec A 236.0 s at 3x (A09 zoom 214 % -> 500 % into festival cells -> layers). Pills ZOOM 214% (2.35), 4K DETAIL 500% (4.0),
    EVERY CELL A LAYER (5.5).
  - hold 2: Rec B 324.0 s at 3x (B10 layers -> edit popup -> text dialog typing a row value). Pills UNLOCKED ROWS (2.35), TAP EDIT
    (3.9), TYPE YOUR TEXT (4.6).
  - Not overlapping EditBase windows (A 4.8-55, 92-105, 112; B 72.9-100, 139-148); no notification-shade segment used.
- Cues: ding 0.4 (-6), card_snap 2.0 (0), whoosh 2.05, pop per pill (-3), metal_shimmer 4.05 (hold 1), typing 4.75 (hold 2).

## 5. Tour (Tour.tsx)
- Continuous push (h x (1 - 0.0035 t)) + small sinusoidal drift on top of the elevator-door keys, so no 0.5 s window is static.

## Verified (1080p stills, no props: password cards show PLACEHOLDER) in out/p2master/v3B/
- cap_*.png (22 caption states), gap*_mid / gap*_xf (every gap), sc_* (context -> showcase crossfade), com_* (168.2-201.0 incl.
  168.4 / 169.0 / 184.2 / 185.0 / 199.0), p2-pw*-hold_* (6 frames each). tsc --noEmit and check:text clean.

## Not done / not verified
- Motion between stills (Tour drift, wipes, pill pops) only checked by code + single frames; no video render.
- Milad cell sits near the card's left edge in its close-up; Hijri / Milad / Jumma texts stay SAMPLE text (chip on screen).
- Caption plate vs A's new phone / meme layouts not re-checked after A's changes.
