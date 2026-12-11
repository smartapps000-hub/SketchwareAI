# P2 master v3: visual notes of builder A (11 Dec 2026, owner's final directive)

Segment-relative times (s from the segment start; the hook starts at master 0). Cue gain_db only encodes priority (0 = HERO, -3 = UI).

## Phone chassis (src/engine/PhoneChassis.tsx, all scenes that use it)
- Yaw clamped to +-16 deg; slab 40 px deep (26 rail slices: machined chamfer at both edges, per-slice brushed streaks, key-light lobe
  that slides with the yaw), so the rail width visibly changes with the tilt. Screen 412 x 872 / content 412 x 816 unchanged. Zero cutout.
- Continuous float (`float`, default 1): yaw +-1.9, pitch +-0.9, roll +-0.5 deg, bob +-4 px. Never frozen.
- Entry: spring (first peak at entryDur) scale 0.6 -> 1, rise 150 px, roll -14 -> 0, yaw +-20 -> rest (clamped), after P2Preview30's phone
  entry minus its banned 270-degree spin. New exit (`exitFrame`, `exitDur`): drop 220 px, shrink 32 %, yaw away 22 deg, fade.
- Diagonal shine (158 deg band) every 240 f (4 s), 54 f per pass, on the metal ring, the black glass bezel (under the opaque screen box)
  and the rails only; never on the screen. Suppressed until the entry spring passes 0.6. `chassisShineFrames(sweepPhase, from, to)`.
- Silver ring/rail toned down (#E6EAEE / #A3ACB6 / #78818B ...) so the white shine reads.

## Events and cues
| segment | t (s) | event | cue added / changed |
|---|---|---|---|
| p2-hook | 9.750 | chassis spring entry | existing whoosh -> gain 0 (HERO) |
| p2-hook | 10.417 | metal shine 1 (sweepPhase moved to the landing) | metal_shimmer -3 (old "sparkle" sweeps removed) |
| p2-hook | 11.357 | Telugu slab whips in (frame 681) | whoosh_deep_5 -3 |
| p2-hook | 11.483 | slab impact, 2-frame hit-stop (689-691), water-wave ripple + shake start | impact 0, wave_thud 0, boom -3 at 11.50 (old FREE boom/impact/pop removed) |
| p2-hook | 11.483-12.517 | ripple decays (62 f, filter mounted only then); shake 38 f | - |
| p2-hook | 12.817 | slab crash-exit (to 13.017) | whoosh_deep_5 -3 |
| p2-hook | 13.083 | tilt swing -13 -> +13 -> -13 | existing swipe |
| p2-hook | 14.417 | metal shine 2 | metal_shimmer -3 |
| p2-hook | 15.767 | chassis exit (last 20 f) | whoosh_deep_5 -3 |
| p2-showcase | 11.883 (master 51.463, "chesamu") | WHAT A DESIGN! in / 12.000 settle / 13.350 out | pop 0 (old wow at 12.32 moved), wow -3, card_snap -3, whoosh -3 |
| p2-community-montage | 2.300 / 2.417 / 3.767 | HI DARLING! in / settle / out | pop -> 0, card_snap -3, whoosh -3 |
| p2-likes-unlock | 3.000 / 3.117 / 4.467 | WOW! in / settle / out | pop -> 0, card_snap -3, whoosh -3 |
| p2-a4-teaser | 4.750 / 4.867 / 6.217 | MIND BLOWN! in / settle / out | pop moved 4.80 -> 4.75 and 0, card_snap -3, whoosh -3 |

Not added (B owns these cue files; for the orchestrator): metal_shimmer at p2-edit-base 4, 8, ..., 44 s; p2-edit-communities
52, 56, 60 s (phone from 50.31 s); p2-pw1-hold and p2-pw2-hold 4.0 s (Password.tsx hold phone, entry 2.0 s).
p2-hook.json was edited by hand; `hookCuesP2()` (hookTimes.ts) now emits the metal_shimmer cues but not the slam cues: regenerating
the file from it would drop the slam / exit cues above.

## Memes (src/scenes/p2/Reactions.tsx ReactionCard)
- Five kinds: ఫ్రీగా slam (FreeSlam) + wow / darling / blown / design (new). Center-stage, scale 1.02-1.1 = about 40-45 % of the width,
  100 f each (crash-zoom in 7 f with blur + shake, >= 1.3 s hold with bob, 12 f crash-zoom OUT), soft spotlight disc, Chitti head
  medallion (owner's artwork, head box clipped to the circle). Placements avoid the ZIP card, password halves and caption plate:
  design (880, 470) in Showcase over the left callouts; WOW (680, 560) over the opened lock; darling (960, 600) over the four sheets;
  blown (1380, 720).
- FreeSlam: bold Telugu "ఫ్రీగా" (Noto Sans Telugu Black, public/fonts/noto-sans-telugu-telugu-900-normal.woff2 + OFL file, family
  NotoSansTeluguMeme in fonts.ts) + "!" in Anton, small Latin "100%" tag. Shaping checked against HarfBuzz/raqm (same glyphs).
  The word lives only in src/scenes/p2/teluguMeme.ts; scripts/check-text.mjs allowlists exactly that file.
- WaveRipple: SVG feImage (radial sine rings, R/G channels) + feTurbulence -> feDisplacementMap, scale 80 decaying; ShakeWrap gained
  `len` / `rot` (defaults unchanged for other callers).

## Micro-motion
Unlock: lock + ZIP card float, whole-stage push 3.5 %. A4 teaser: whole-stage push 4 %. Context: whole-stage push 3.5 %, comment
bubble bob 6 px + 1.1 deg rock. Hook phone: chassis float. Showcase / Montage already moved (7-9 % pixels change per 0.5 s).

## Deviations / not done
- The P2Meme "a4" sticker (A4 BIG PRINT SECRET!, 6.9 s) is kept as it was. No new screens. EditBase / Communities / Tour not touched (B).
- Verified only with stills (out/p2master/v3A/); no video render, so the shine pass, ripple and exits were not seen in motion.
