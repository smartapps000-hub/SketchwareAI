# Part 2 (Jul-Dec 2027) thumbnails V6: 3-line high-curiosity variant + refined V4 "Alt 2"

Built 12 Dec 2026 by `video/thumbnails/bases/p2_v6_compose.py` (re-run: `python -I p2_v6_compose.py <out dir> <scratch dir>
[threeline threeline_b alt2]`; it imports the helpers of `p2_v5_compose.py` and sets the type with `p2_v5_text.mjs` in Chromium).
Nothing here is uploaded or set on YouTube. The title of M0jnoB1Ovh4 is unchanged (`video/docs/p2-youtube-metadata-V3.json`).

| File | What it is |
|---|---|
| `Part2_V6_ThreeLine_4K.png` / `_1920x1080.jpg` / `_1280x720.jpg` | Audit B1 + B2: one moment, exactly three text lines, hook box **FREE PLP** |
| `Part2_V6_ThreeLine_B_*` | the same picture, hook box **మొబైల్‌లోనే!** ("on the phone itself!") |
| `Part2_V6_Alt2_*` | refined V4 Alt 2 (October front fan) on the Clean High-CTR standard |
| `Part2_V6_board.jpg` | the three side by side at 1280x720 |
| `Part2_V6_160x90_and_greyscale_check.png` | each at 160x90 (shown at 3x) in colour and greyscale |

All 4K files are native 3840x2160 RGB; the 1280x720 upload JPGs are about 0.33 MB, the 1920x1080 JPGs about 0.7 MB.

## Three-line variant (B1 + B2)

- Line 1 `2027` (Anton 400, 740 px at 4K, ink #111114; digit height about 29 % of the frame).
- Line 2 `మీ షాప్ పేరుతో` ("with YOUR shop name", Noto Sans Telugu 900, 210 px, #111114).
- Line 3 one #FFE600 box with #000000 text: `FREE PLP` (Archivo Black 176 px) or, in B, `మొబైల్‌లోనే!` (Noto Sans Telugu 900, 160 px, ZWNJ after ల్).
- Logo row: the round AiTechApp emblem without lettering (`video/public/brand/aitechapp_emblem_clean.png`, thin #CECFD4 ring)
  + the blue and green PixelLab icons, no wordmark (so only three text lines exist).
- The moment: the real October sheet's blank "YOUR COMPANY / SHOP NAME HERE" strip carries a PixelLab-style turmeric (#E5A500)
  selection, keeps full light while the rest of the sheet sits 7 % lower; the phone shows the real PixelLab toolbar (owner's
  screenshot `02_pixellab_layers_panel_june2027.png`) over the same real sheet zoomed to the strip. No shop name is invented (Rule O).
- Title pairing: the title says what (Telugu calendar 2027, Part 2, free PLP); the thumbnail adds the reason to click (your own
  shop name on it) and leaves "how?" open. Rejected moments: the six-month fan (a product shot, nothing changes) and the phone alone
  (no result shown).

## Refined Alt 2

Same fan as V4 Alt 2 (October front; December, July, August behind; phone with October) but on the clean standard: the red
"పండుగలు & తిథులు" ribbon, the gold 3D lettering, the red ribbon, the "మొబైల్ లోనే ఎడిట్ చేయండి!" line, the 4K badge, the
community list and the "EDIT ANY NAME & LOGO" callout are gone. Text: wordmark `AiTechApp` (Open Sauce One 800), `2027` (Anton
640 px), `తెలుగు క్యాలెండర్` (Noto Sans Telugu 900, 210 px), `PART 2 • JULY – DEC` (Archivo Black 120 px, #3A3A3A), hook box
`100% FREE PLP` (#FFE600 / #000000, Archivo Black 150 px). The October strip carries the turmeric selection.

## Product layer (both)

Real 2880x3840 print sheets (`video/public/assets/p2sheets/png/`) only, supersampled at 2x and Lanczos-downscaled (nothing upscaled):
true pinhole 3D perspective per card (rotateY -24..+24°, rotateX 4-5°, small roll), depth order back to front, no motion blur;
key light from the upper-left (up to -7 % falloff across each card), a thin warm-white rim (#FFF7E8) on the lit edges of each sheet
and on the phone frame, a soft neutral-warm radial glow (#FFF8EC) behind the hero, one diagonal glint across the lead sheet (14 %),
warm highlights only inside the sheets; three-layer down-right shadows. Backdrop neutral white #FFFFFF -> #ECEDF1. Falling PixelLab
icons flat, translucent, behind the product (Rule F). Bezel-less phone: no notch, no cutout, no chin.

## Checks (12 Dec 2026)

- `qa_part2.py <text-free base> <4K>`: all three PASS (one highlight, no orange glow, text-zone lighting, gutter, 160x90 contrast
  16.5:1). The product-zone checks pass trivially because the base comes from the same build.
- Product starts at x = 54.9 % (ThreeLine) / 55.2 % (Alt2); all type ends before x = 50 %.
- Timestamp corner x 86-100 % / y 84-100 %: no product or text there (darkest pixel 155/255, shadow gradient only).
- Telugu checked at 100 %: మీ, షాప్ (virama), పేరుతో, తెలుగు క్యాలెండర్ (క్యా, ండ, ర్), మొబైల్‌లోనే: correct.
- Greyscale: every line stays readable (black on near-white / black on light grey).
- At 160x90 the "2027" and Telugu line read; the selection on the shop strip does not (it is a full-size detail).

## vidIQ scores (model opinion, not CTR; 5 credits each, 15 spent)

| Thumbnail | Score | vidIQ's main complaints |
|---|---|---|
| Part2_V6_Alt2 | **49** | mild: empty space, brightness |
| Part2_V6_ThreeLine | 45 | "too bright / washed out" -38, "too much empty space" -38, no arrow cue -12 |
| Part2_V6_ThreeLine_B | 40 | the same |

For comparison: V4 Alt2 (warm 3D gold) 57, V5 V1 47. vidIQ's model penalises exactly what the owner's Clean High-CTR standard asks
for (white light, negative space), so these scores do not decide between the two styles; a Studio Test & Compare would (audit B14).
