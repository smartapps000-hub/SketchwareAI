# Image-model typography prompt for the text-free bases (owner's workflow, 7 Dec 2026)

**DEFAULT = CLEAN HIGH-CTR TYPOGRAPHY** (owner's mandatory override, 7 Dec 2026). Part 2 (July-December 2027) and every thumbnail made
from now on use the master prompt below: flat stroke-free type, ONE #FFE600 hook rectangle, neutral white lighting, soft drop shadows,
no 3D, no outline, no glow. The heavy Baahubali-style 3D look is kept only in the appendix at the bottom as the **Part 1 legacy** prompt
(Part 1's own combined prompt is `combined-prompt.md`); never use it for Part 2. Base notes, the QA checklist and the script are in
`part2-clean-prompt.md`.

HTML / CSS is not used for the final thumbnail text. The three bases (`assets/youtube-thumbnails/part1-bases/` for Part 1, the neutral
Part 2 bases built the same way) are text-free; the image model adds the type. Use a model with an edit / reference mode, attach ONE
base, paste the master prompt. If the tool has a mask, paint only x 60-660 px, y 120-580 px: the model then cannot touch the icons, the
logo or the product.

## Why this style (the owner's reference short)

https://youtube.com/shorts/FVTfYBPyoAw (vidIQ transcript, Telugu, read 7 Dec 2026). What it says, in short:
- An "AI slop" thumbnail = dark neon, greenish-blue shades, strokes everywhere and under the text. Viewers read it as AI at once.
- The fix is in the prompt: (1) NEGATIVE SPACING: do not fill the background with elements; (2) highlight the key word with a YELLOW
  background: the eye goes to yellow first (western creators, for example Iman Gadzhi, highlight one word in yellow in every thumbnail);
  (3) shadows and background lighting matter: light on the subject plus a proper background shadow gives the cinematic feel;
  (4) use WHITE lighting, not yellow / warm: AI slop carries too much warm shade, white light reads as a real shoot.

## The owner's three points (what the prompt below implements)

1. Left zone x 6-50 % = clean negative space, crisp white lighting, natural soft drop shadows. No heavy outlines, no neon glints, no
   warm yellow colour cast over the image.
2. Clean, stroke-free bold typography strictly left-aligned at x = 6 %, highlighting ONLY ONE key hook phrase inside a solid
   bright-yellow (#FFE600) rectangle with pure black (#000000) bold text.
3. The flat, translucent falling PixelLab icons stay BEHIND the product layer as in Rule F (CLAUDE.md section 14).

## Master prompt (one base attached at a time; paste as is)

EDIT the attached 1280x720 YouTube thumbnail base. Keep EVERY pixel outside the text rows below exactly as it is: the neutral studio
background and its lighting, the product on the right, the soft drop shadows, the blue and green PixelLab icons (flat, translucent,
behind the product), and the round AiTechApp logo in the top-left. Do not redraw, recolour, relight, move or crop anything. Do not add
any warm or yellow colour cast, glow, halo, outline, bevel, emboss, extrusion, metallic finish, neon glint, sparkle or star.

LIGHTING. Crisp neutral WHITE studio light, never yellow or warm. Any shadow is natural, soft and directional (one key light from the
upper-left, shadow falling to the lower-right). Keep the text zone as clean negative space: nothing is added there except the text.

LAYOUT (canvas 1280x720). Text lives ONLY in x 6-50 % (77-640 px), strictly LEFT-ALIGNED to the single edge x = 6 % (77 px), ragged
right. Nothing may cross x = 50 %. All rows share that edge; even vertical rhythm; clean negative space around them.
- Row 1, y 18-36 % (130-259 px): "2027".
- Row 2, y 39-57 % (281-410 px): the Telugu line "తెలుగు క్యాలెండర్", one line, fitted between x 77 and 640 px. Copy it character by
  character: తె·లు·గు  క్యా·లెం·డ·ర్ (క్యా = క + ్ + య + ా). Real Unicode Telugu, every conjunct and vowel sign intact, no Latin
  look-alike letters.
- Row 3, y 63-79 % (454-569 px): the ONE hook highlight, "FREE .PLP + 4K PNG".

TYPOGRAPHY. Clean, bold, stroke-free, flat letters: no outline, no shadow, no gradient, no 3D, no texture. Rows 1 and 2 in solid
#111114 (near-black). Row 1 an ultra-heavy sans (Archivo Black / Anton class), numerals about 130 px tall. Row 2 a heavy Telugu sans
(Noto Sans Telugu Black / Anek Telugu ExtraBold class), about 90 px tall.

SINGLE HOOK HIGHLIGHT. Exactly ONE phrase is highlighted: row 3, "FREE .PLP + 4K PNG". A clean solid RECTANGLE (square corners, or
at most 4 px radius) in bright yellow #FFE600, flat fill, tight padding of about 16 px around the text, left edge on x = 77 px.
Text inside it pure black #000000, bold heavy sans, about 70 px tall. No gradient, no metallic or coloured border, no glow, no
shadow on the rectangle. Rows 1 and 2 stay unboxed with no background of any kind.

EXACT TEXT, nothing else: "2027", "తెలుగు క్యాలెండర్", "FREE .PLP + 4K PNG". Do not translate, transliterate, abbreviate, correct or
add words, numbers or symbols.

CHECK before output: only one yellow rectangle exists; at 160x90 px "2027" and the hook read at once; nothing crosses x = 50 %; no
outline, glow or cast anywhere; the product, its colours and the lighting are untouched; the Telugu has no broken conjuncts.

Notes. Rows 1-2 in #111114 assume the neutral light backdrop of the Part 2 bases (about #F7F8FA to #E9EBEF, contrast about 16:1). If a
base turns out darker, say so before changing the text colour. The hook text changes per thumbnail (one phrase, 2-4 words); everything
else in the prompt stays.

## After generating (mandatory, reject and revise on any failure)

1. `python3 video/thumbnails/bases/qa_part2.py <base.png> <result.png> --preview /tmp/prev160.png` (checks in `part2-clean-prompt.md`).
2. Zoom into the Telugu: image models often break conjuncts (క్యా, ండ, ర్). If one is wrong, regenerate only that row with a mask;
   do not accept a close-looking glyph. Look for hidden heavy outlines, a warm cast or a second highlight.
3. `vidiq_score_thumbnail` on each; the best clean one is the Main; `vidiq_update_video_thumbnail` only with the owner's word.
4. If the model changed the product or the lighting: keep its text zone only and paste it onto the untouched base (a soft 40 px blend
   at x = 50-54 %), then run the script again.

Follow-up prompts:
- Telugu broken: "Redo ONLY row 2, same position and style (flat solid #111114, no stroke). The text is exactly: తె·లు·గు  క్యా·లెం·డ·ర్
  (తెలుగు క్యాలెండర్). Copy the characters; no look-alikes. Change nothing else."
- Anything heavy crept in: "Remove all outlines, shadows, glows and gradients from the text. Flat solid colour only. Change nothing else."
- A second box appeared: "Keep the yellow #FFE600 rectangle only behind 'FREE .PLP + 4K PNG'; remove every other box or highlight."
- Warm cast: "Make the lighting neutral white. Remove every yellow or orange cast and glow. Do not change the product's own colours."

PixelLab's icons are third-party app logos shown nominatively (what the tutorial teaches).

---

# APPENDIX: Part 1 legacy prompt (heavy Baahubali-style 3D). PART 1 ONLY, never for Part 2.

Kept as the record of what the owner asked for Part 1's bases on 7 Dec 2026, before the clean override. For ONE thumbnail built from all
three Part 1 bases use `combined-prompt.md`. The Part 1 bases are warm (cream / gold, slate with a warm glow, orange-gold), which is why
this look needed a heavy outline; the reference short above calls exactly that combination "AI slop".

No saved "Baahubali" brief exists in the repository or the private sources (searched 7 Dec 2026, the second time including PDFs, every
reference clip and the filenames; the first search used a wrong folder). The look below is the owner's pasted spec (#FFF033 / #FFE600
-> #FF9900, 5 px dark maroon-black outline, block extrusion, multi-layer shadow, warm glow) on top of the channel's gold 3D recipe in
`.claude/skills/design-skill/references/channel-style-ai-tech-apps.md`.

## Master prompt (Part 1 legacy)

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

## Per-base blocks (Part 1 bases; contrast measured on each base's left zone, WCAG ratio of the mean background)

- **Base 1 (cream / gold, `Base1_Main_CalendarFan_TextFree`)**: right limit 666 px. Yellow #FFE600 on this background is 1.07:1 and
  white 1.35:1, so the dark outline (13.7:1) carries the legibility: outline 6 px, keep the face saturated (never pale), shadow layer 3
  at .55, no extra glow, no light backing.
- **Base 2 (dark slate / warm glow, `Base2_Chitti_TextFree`)**: right limit 691 px (54 %); the Chitti art starts at x about 695.
  Yellow is 12.2:1, white 15.5:1: use the master look, glow 15 %, shadow layer 3 at .30. The base shows "2026 - 2027" on the chair
  (part of Chitti's artwork); leave it.
- **Base 3 (orange-gold, `Base3_ShopName_TextFree`)**: right limit 666 px. Yellow is 2.36:1, white 2.99:1, maroon 6.2:1: outline 6 px,
  shadow layer 1 at .95, row 2 face white for its top 60 %. The dark-emerald badge keeps its gold border.

After generating a Part 1 result: check the Telugu zoomed in, `vidiq_score_thumbnail` on each, pick the Main,
`vidiq_update_video_thumbnail` only with the owner's word (Part 1's live V1 thumbnail and the schedule stay untouched).
