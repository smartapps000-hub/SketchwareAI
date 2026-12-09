# P2HookMaster v2: plan and checkpoint (9 Dec 2026, Opus visual lead; uncommitted, silent, native 1920x1080 60 fps)

Owner's list of 9 Dec 2026 (eight items + colour), applied to `src/scenes/P2HookMaster.tsx` (14.1 s, 846 f). Every beat still
comes from the word times (`src/data/p2HookTimes.ts`: `masterTimes().v2`), so the picture and the cue list follow a regenerated
voice. `P2HookPreview.tsx` untouched; the v1 render and `out/p2hook-master/cues.json` are kept.

## Plan (per owner item)

1. Silver sheen, one key light (upper left, the same light the shadows fall from): PixelLab logo tile = round-logo material
   (#FFFFFF -> #E3E3E3, #52524F curved inner edge, transparent-dark cast shadow right-down) with a soft-light + screen band clipped
   to the tile (passes at 0.3 s, "2027", "100%", flip + 0.8 s); sheets keep the existing gold / silver sweep (nothing added);
   phone rail = curved silver (half-cylinder shading: diffuse + tight specular lobe following the body's turn) plus a sweeping edge
   shine at the spin, the landing and the 360 flip.
2. Slim glass callouts (`Callout`: 50-108 px tall, 1 px white edge, frosted fill, transparent-dark shadow stack) replace the
   invoice box, the giant 2027, the 100% FREE block and the step tiles. "100% free" stays ONE black pill in the caption
   (`pillHug`); its ends are rounded on every frame (KineticText fix below).
3. Phone screen = the owner's own recordings via `OffthreadVideo` (`trimBefore`, `playbackRate` 4, muted): 221241 from 0:42.3
   (Aug sheet zooming into the SHOP NAME strip) during D, 222020 from 0:24.0 (layers panel scrolling) during E, until the flip's
   half; the real save-menu / export screenshots after it. Status bar (y < 74) and navigation bar (y > 1144) cropped: 576 x 1070 =
   the screen box's own aspect (no stretch, no letterbox, 1 px a side). Live focus zoom / pan on top (1.10 / 1.16). Deep turmeric
   ripples, one at a time: tap on the layers icon (dark toolbar, plain ring), touch-down + drag on the light layer rows and tap on
   "save as image" (light menu): 2 px ink keyline outside the turmeric stroke there.
4. Curved silver-titanium side rail with rounded corner wrap (26 rounded slices), a resting yaw of -8 deg so the rail and its
   shine stay in view; front unchanged: zero notch, zero cutout, zero chin, uniform 9 px micro-bezel, no brand mark.
5. Dashed loop arrow: solid mask stroke drawn on with stroke-dashoffset (44 f), visible ink dashes (16 / 13) keep marching, a
   small loop, head lands left of "save as image" on its beat.
6. Template line "YOUR COMPANY / SHOP NAME HERE" + "(ADVT SPACE)" fades out completely (feathered cream patch kept between the
   strip's double rules, so the top is never cut) between the chip pop and the chip flight, i.e. before the print lands. Left zone
   filled on purpose: C callouts (2027 / Jul-Dec / month chip row) through C and D, E callouts at 00:10, F step callouts + arrow.
   Captions: strictly sequential (old plate gone one frame before the next).
7. Invoice: every amount is `₹ ????`; Sri Lakshmi Digital Studio and the SL mark stay on the sheet.
8. Cues: `masterCues()` = v1 cues minus the replaced visuals + every v2 event (kinds kept; new kinds `shimmer`, `edge_shine`);
   `node scripts/p2-hook-cues.mjs --master` writes `out/p2hook-master/cues_v2.json` (`--out=` overrides).
9. Colour: stage #F5F5F7 and ink #111114 kept, no global grade, layers separate, shadows transparent dark, grid untouched,
   no orange tint; turmeric only on the screen ripples.

## Checkpoint

See the bottom of this file (filled after the render).
