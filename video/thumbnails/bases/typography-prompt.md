# Image-model typography prompt for the text-free bases (owner's workflow, 7 Dec 2026)

PART 1 ONLY: the heavy 3D look below is superseded for Part 2 thumbnails by the owner's Clean High-CTR Typography override
(`part2-clean-prompt.md`).

HTML / CSS is no longer used for the final thumbnail text. The three bases in `assets/youtube-thumbnails/part1-bases/` are
text-free; the model adds the type. Use an image model with an edit / reference mode, attach ONE base, paste the master prompt,
then the block for that base. If the tool has a mask, paint only x 60-680 px (Base 2: 60-705), y 120-580 px: the model then cannot
touch the icons, the logo or the product.

For ONE thumbnail built from all three bases (owner's later request) use `combined-prompt.md` instead of this file.

No saved "Baahubali" brief exists in the repository or the private sources (searched 7 Dec 2026, the second time including PDFs, every
reference clip and the filenames; the first search used a wrong folder). The look below is the owner's
pasted spec (#FFF033 / #FFE600 -> #FF9900, 5 px dark maroon-black outline, block extrusion, multi-layer shadow, warm glow) on top of
the channel's gold 3D recipe in `.claude/skills/design-skill/references/channel-style-ai-tech-apps.md`.

## Master prompt

EDIT the attached 1280x720 YouTube thumbnail base. Keep EVERY pixel outside the three text boxes below exactly as it is: the
background, the right-hand visual zone (calendars / Chitti / phone), the blue and green PixelLab icons (flat, translucent, falling behind the
product with a vertical motion blur and no shadow), and the round AiTechApp logo in the top-left corner. Do not redraw, recolour, move, crop, restyle or add anything on
the right (x > 666 px) or over the logo (x < 190 px, y < 135 px). Add only the text below, in the empty left zone.

LAYOUT (canvas 1280x720). All rows are LEFT-ALIGNED to ONE vertical edge at x = 77 px (6 %), ragged right. Nothing, including the
outline, 3D extrusion, shadow and glow, may pass x = 666 px (52 %).
- Row 1, y 130-259 px (18-36 %): the four characters "2027".
- Row 2, y 281-410 px (39-57 %): the Telugu line "తెలుగు క్యాలెండర్", one line, no wrap, fitted between x 77 and 666 px.
- Row 3, y 454-569 px (63-79 %): a pill badge with the text "FREE .PLP + 4K PNG".
Even vertical rhythm, clean negative space, zero overlap with the right zone, the falling icons or their streaks.

LOOK, Baahubali-style cinematic yellow 3D lettering (rows 1 and 2):
- Face: vertical gradient, #FFF033 (top) to #FF9900 (bottom). Row 2: crisp white #FFFFFF at the top third blending into #FFE600,
  bottom #FFB000.
- Bevel: chiselled metallic edge, 2-3 px light edge #FFFBD0 on the top-left, 2-3 px amber #B35A00 on the bottom-right, one thin
  white specular line along the top edges only.
- Outline: 5 px dark maroon-black #2B0600 outside the face, continuous, never closing a counter.
- Extrusion: solid block depth 10-14 px toward the bottom-right at 45 degrees, stepping from #A64B00 to #3A0D00.
- Shadow, three layers: offset (6,8) blur 4 rgba(0,0,0,.85); (14,18) blur 14 rgba(0,0,0,.65); (26,34) blur 34 rgba(0,0,0,.45).
  Warm glow #FFB000 at 25 %, blur 24 px, behind the letters only.
- Fonts: row 1 an ultra-heavy display sans (Archivo Black / Anton class), numerals about 130 px tall. Row 2 a heavy Telugu sans (Noto
  Sans Telugu Black / Anek Telugu ExtraBold class), about 90 px; every conjunct and vowel sign intact, no calligraphic script.
- Badge: dark-emerald pill (gradient #064E3B to #022C22), 4 px gold border (gradient #FFD34D to #FF9900), soft inner highlight,
  the same drop shadow as the letters; about 90 px tall, up to 540 px wide, its left edge on x = 77 px. Text in a bold heavy sans with
  a thin dark outline: "FREE" in #FFE600, ".PLP + 4K PNG" in #FFFFFF.

EXACT TEXT, nothing else: `2027` / `తెలుగు క్యాలెండర్` / `FREE .PLP + 4K PNG`. Do not translate, transliterate, abbreviate, correct
or add words, numbers or symbols.

DO NOT add logos, watermarks, sparkles, star or four-point glints (a lone four-point sparkle reads as another company's logo), lens
flares, emoji, extra captions, a backing box behind rows 1-2, a frame around the image, or any blur on the text.

CHECK before output: at 160x90 px "2027" reads at once; all three rows share the x = 77 px edge; the Telugu line has no broken
conjuncts (zoom in); nothing crosses x = 666 px.

## Per-base blocks (contrast measured on each base's left zone, WCAG ratio of the mean background)

- **Base 1 (cream / gold, `Base1_Main_CalendarFan_TextFree`)**: right limit 666 px. Yellow #FFE600 on this background is 1.07:1 and
  white 1.35:1, so the dark outline (13.7:1) carries the legibility: outline 6 px, keep the face saturated (never pale), shadow layer 3
  at .55, no extra glow, no light backing.
- **Base 2 (dark slate / warm glow, `Base2_Chitti_TextFree`)**: right limit 691 px (54 %); the Chitti art starts at x about 695.
  Yellow is 12.2:1, white 15.5:1: use the master look, glow 15 %, shadow layer 3 at .30. The base shows "2026 - 2027" on the chair
  (part of Chitti's artwork); leave it.
- **Base 3 (orange-gold, `Base3_ShopName_TextFree`)**: right limit 666 px. Yellow is 2.36:1, white 2.99:1, maroon 6.2:1: outline 6 px,
  shadow layer 1 at .95, row 2 face white for its top 60 %. The dark-emerald badge keeps its gold border.

## After generating

Check the Telugu line zoomed in: image models often break Telugu conjuncts (క్యా, ండ, ర్). If one is wrong, regenerate only that
row with a mask; do not accept a close-looking glyph. Then `vidiq_score_thumbnail` on each, pick the Main, `vidiq_update_video_thumbnail`.
PixelLab's icons are third-party app logos shown nominatively (what the tutorial teaches).
