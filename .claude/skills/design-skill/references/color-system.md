# Color System: Combinations, Matching, and Proportions

Use with `signature-style.md` (the references) and `color-grading.md` (video). Color theory points below were cross-checked with professional sources (60-30-10 distribution, complementary and analogous harmony, orange with blue or teal); contrast numbers were computed with the WCAG formula.

## 1. Proportion rule: 60-30-10 plus neutrals

- 60% dominant: white or warm off-white background (signature style), or the brand color in full-bleed designs.
- 30% secondary: near-black text and objects, or a tint of the brand color (peach), or a cool neutral grey.
- 10% accent: the saturated brand color on the one thing that must be seen first (key word, hero object, CTA, icons).
- Neutrals (white, greys) breathe outside the rule. In the signature style the accent often grows to 15 to 25% when the hero object is orange; stay under about 35% unless the design is a full-bleed orange poster (Image 1 style).

## 2. Orange scale (build all variants from one base)

| Step | Hex | Use |
|---|---|---|
| 50 | `#FFF4EB` | Page tint, soft background glow |
| 100 | `#FFE3D0` | Big background circles, footer pill, glass chips |
| 200 | `#FFC7A1` | Peach gradient stop, soft shadows |
| 300 | `#FFA566` | Mesh gradient highlight |
| 400 | `#FF8A33` | Gradient end for headlines |
| 500 | `#FF6A00` | Brand orange (default) |
| 600 | `#E84000` | Deeper orange for text on white, button fill with white text |
| 700 | `#C2410C` | Small orange text on white, pressed states |
| 800 | `#8F2D05` | Shadows on orange objects, warm brown accents |
| 900 | `#4A2410` | Warm brown ink on cream |

Gradient recipes:
- Headline fill: `linear-gradient(180deg, #FF5A1F 0%, #FF8A1F 100%)` (Image 2 style).
- Full-bleed poster: base `#FF6A00`, darker corner `#D35705` via radial gradient at top-left, 12 to 18% opacity black vignette, optional 3% noise.
- Soft glow: radial `#FFE3D0` to transparent, 40 to 60% of canvas, behind the hero object.
- Mesh (Image 12): 3 to 4 blurred circles (`#FF6A00`, `#FFA566`, `#FFE3D0`) with 120 to 200 px blur on white.

## 3. Neutrals

| Name | Hex | Use |
|---|---|---|
| Ink | `#1A1210` | Headlines and body (warm near-black) |
| Charcoal | `#2B2523` | Secondary text, icons |
| Mid grey | `#8C8A86` | Captions, inactive |
| Light grey | `#D9DCDB` / `#BDBDBD` | Letters behind a subject, dividers |
| Paper | `#F4F4F4` / `#F8F4E8` / `#FDF9F3` | Backgrounds |
| White | `#FFFFFF` | Highest-key background |
Prefer tinted neutrals (warm greys with orange) over cool pure grey when the accent is orange; use cool greys when the second color is blue.

## 4. Harmonies with orange (tested combinations)

| Scheme | Palette | Feeling | Seen in |
|---|---|---|---|
| Mono + neutrals (default) | Orange, white, ink | Bold, clean, energetic | Most references |
| Complementary (blue/teal) | Orange `#FF6A00` + navy `#14274E` or teal `#0E6E8C` + white | Professional, trustworthy, high contrast | KN Digi Tech footer, teal CURRENT poster, pale blue paper boats |
| Complementary (light) | Orange + pale blue-grey background `#DCE4F0` | Calm background, orange pops | Stand Out boats |
| Analogous warm | Red-orange `#E84000`, orange `#FF6A00`, amber `#F2A33A` | Warm, festive, food, sale | Melting clock, festive posters |
| Split-complementary | Orange + deep teal + muted violet `#5B4B8A` | Creative and playful | Use sparingly |
| Mono swap | Crimson `#CD0719`, green `#2F473A`, pink `#E82858`, blue `#1C4FD8` + ink + white | Brand re-skin with the same layout | Red Reach poster, green billboard, pink crab |
| Dark premium | Near-black `#0B0F1A` + orange + white | Tech, product showcase, video | Phone mockup video backgrounds |

Matching tips:
- Keep one temperature dominant: warm accent plus cool neutral, or warm everything. Mixing two saturated hues of equal weight creates tension; make one of them 3x smaller.
- Echo the accent in 2 to 3 small places (icons, underline, bullet, CTA) so the eye travels.
- Match subject clothing, props or the product to the accent for the tonal trick used in the top references; use a neutral contrast color on small parts (white shoes, black trousers).
- Tint shadows toward the accent (`#8F2D05` at 25 to 35%) rather than pure grey on orange objects.
- Selective color: one orange hero among grey or white elements (chess king, bird, boat, walkers).

## 5. Contrast (computed WCAG ratios)

| Text on background | Ratio | Verdict |
|---|---|---|
| Ink `#1A1210` on white | 18.5 | Perfect |
| Ink on orange `#FF6A00` | 6.4 | Good for body and small text |
| White on orange `#FF6A00` | 2.9 | Large and extra-bold only (hero words), add subtle shadow or use deeper orange |
| White on deep orange `#E84000` | 4.1 | OK for large text, use for buttons and pills |
| Orange `#FF6A00` on white | 2.9 | Hero words 100 px+ at weight 800+ only |
| Deep orange `#E84000` on white | 4.1 | Good for large, borderline for small |
| Orange text small on white | use `#C2410C` | 5.2, passes body text |
| Orange `#FF6A00` on navy `#14274E` | 5.1 | Good |
| White on navy `#14274E` | 14.7 | Excellent |
| White on crimson `#CD0719` | 5.8 | Good |
| Yellow `#F2C230` on green `#2F473A` | 6.0 | Good |
| Light grey `#BDBDBD` on white | 1.9 | Decorative only, never text |

Thumbnail rule: because phones show 160 px thumbnails, use `#FF6A00` or `#E84000` only for 200 px+ extra-bold words; put small phrases in ink or white with a dark outline.

## 6. Color by purpose

- Tutorial / tech / app: orange + white + ink; secondary blue chips for UI.
- Motivation / sports: orange + cream + warm grey; letters in orange with grey depth layers.
- Finance / trust: navy + orange accent + white.
- Festival / greetings: orange + cream + red or deep maroon `#7A1F12` + gold `#F2C230`; keep layout D structure.
- Food / lifestyle: warm analogous (orange, amber, tomato red) with cream.
- Education / kids: orange + sky blue `#BFE3F5` + yellow `#FFD54A`, rounded fonts.
- Luxury / editorial: cream, ink, one muted orange `#C2410C`, serif italic accent.

## 7. Dark mode and video backgrounds

Dark navy `#0B0F1A` to charcoal `#1B1F2A` backgrounds with a soft purple or blue rim light work for device showcases (see reference video). Orange on dark: use `#FF7A1A` slightly lighter than the light-mode orange to keep contrast above 6:1; white text on dark; avoid pure black `#000` flat areas, add a gentle vignette and grain.

## 8. Color checklist before delivery

- One accent family only (plus neutrals)
- Accent used on the first-read element and echoed 2 to 3 times
- Every text/background pair meets the table above for its size
- Skin tones in photos stay natural: do not tint people orange; only clothing and props get the brand color
- Colors named by hex in the final summary
