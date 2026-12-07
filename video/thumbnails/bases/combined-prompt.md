# One combined thumbnail from the three bases: image-model prompt (owner's request, 7 Dec 2026)

PART 1 ONLY. The 3D bevel / emboss, warm shadows and gold look below were asked for Part 1's thumbnail. Part 2 thumbnails follow the
mandatory clean standard in `part2-clean-prompt.md` (flat stroke-free type, one #FFE600 hook rectangle, neutral lighting, no glow).

The owner uploads all three text-free bases to ChatGPT's image model at once and wants ONE thumbnail, not three. Upload order:

1. `Base1_Main_CalendarFan_TextFree_1280x720.png` (cream / gold background + fan of six sheets) = the canvas
2. `Base2_Chitti_TextFree_1280x720.png` (Chitti in the red chair) = a product to cut out
3. `Base3_ShopName_TextFree_1280x720.png` (phone + shop-name strip) = a product to cut out

`assets/youtube-thumbnails/part1-bases/Combined_LayoutGuide_NOT_FINAL_1280x720.png` is my own check that this layout fits (rough
cut-outs + coloured boxes where the text goes). Attach it as a fourth image only if the model places things wrongly, and tell it
"layout guide only, do not copy the boxes".

How the owner's (voice-transcribed, partly ambiguous) message was read: backgrounds stay, only a soft shine is added to them; the
letters get bevel / emboss 3D; an "AI TECH APPS" tag next to the channel logo (design is mine); the Telugu title as custom
cinematic lettering ("సెల్యులర్ గ్రాఫిక్స్" read as cinematic graphics); the Telugu word క్యాలెండర్ is already in the Telugu line, and the
English "CALENDAR .PLP" is a tappable-looking button. One background (image 1's) is used; if the owner meant all three backgrounds
blended in one frame, that is a different prompt.

Shadows and the reference: the owner's "yellow colour theory" short is https://youtube.com/shorts/FVTfYBPyoAw (found 7 Dec 2026 from his
link; vidIQ transcript). It says: highlight ONE key word on a yellow background, keep negative space, shadows and background lighting
make it cinematic, and use WHITE light, not yellow / warm (warm shade is what makes a thumbnail look like "AI slop"). The shadow block
below was written BEFORE that link arrived, from (a) the owner's own pasted three-layer shadow, (b) the repo's recorded Balu's View rule
"tight contact shadows + soft directional shadows" (design-skill, 6 Dec 2026) and (c) one measured fact: yellow on this cream is
1.07:1, so the dark outline and the shadow carry the legibility. Its warm-brown shadows and gold 3D letters CONFLICT with the short's
white-light advice; they stay here only because Part 1's thumbnail was asked that way. For a thumbnail that follows the short, use
the clean standard (`typography-prompt.md` master prompt, `part2-clean-prompt.md`) on a neutral backdrop instead.

## Prompt (paste as is, after attaching the three images in the order above)

Create ONE YouTube thumbnail, 16:9 landscape (1280x720), by combining the three attached images. If your canvas is not exactly 16:9,
keep everything inside the central 16:9 area and extend the background; it will be cropped to 16:9 afterwards. All positions below
are percentages of that 16:9 frame (x from the left, y from the top).

BASE. Use image 1 as the canvas. Keep its cream-to-gold background, the fan of six calendar sheets, the blue and green PixelLab
icons falling behind the sheets (flat, see-through) and the round AiTechApp logo in the top-left corner EXACTLY as they are: same
colours, positions and sharpness. Do not redraw, restyle, recolour or blur them. The only change to the background is a soft shine:
one broad diagonal band of white light (about 15 % of the width, 12-18 % opacity, soft edges) sweeping from the upper-left to the
lower-right across the background BEHIND the sheets, plus a very gentle gloss gradient along the top edge. No sparkles, stars,
glints, lens flares, particles or bokeh.

ADD TWO PRODUCTS, cut out cleanly from images 2 and 3 with their own edges (do not redraw them):
- Chitti from image 2 (the man in the navy suit with the app-icon head, in the red chair, holding the crowned icon): bottom-right,
  x 71-99 %, y 52-93 %, in front of the right end of the fan. Keep "2026 - 2027" on his chair and the small round logo as they are.
- The phone with the calendar and the shop-name strip from image 3, tilted 4 degrees: x 51-76 %, y 51-98 %, in front of the lower-left
  of the fan, the strip card overlapping the phone's bottom edge as in image 3.
The calendar fan stays the hero: at least 60 % of it stays visible. If it gets crowded, drop the phone first, then make Chitti smaller;
never make the text smaller.

TAG next to the logo: a compact pill "AI TECH APPS" at x 14.5-32 %, y 6.5-13.5 % (centred on the logo's height): dark glass-black
(#14110E to #2A2118), thin gold border (#FFD34D to #FF9900), a small gold rounded square at its left holding "AI" in dark brown,
then "TECH APPS" in heavy white caps. Soft glossy top highlight, no glow.

TEXT, all in the left column, left edge on x = 6 %, left-aligned; nothing (outline, extrusion, shadow included) may pass x = 50 %:
- Row 1, y 18-36 %: "2027".
- Row 2, y 39-57 %: the Telugu line "తెలుగు క్యాలెండర్" in real Unicode Telugu, one line, fitted between x 6 % and 50 %. Copy it character
  by character: తె·లు·గు  క్యా·లెం·డ·ర్ (క్యా = క + ్ + య + ా). Custom cinematic title lettering, hand-built and not a stock-font look, heavy
  and legible, every vowel sign and conjunct intact, no Latin look-alike letters, no calligraphic script.
- Row 3, y 63-79 %, x 6-44 %: a glossy 3D tappable BUTTON (rounded pill, bright top highlight, thicker darker lower edge so it looks
  pressable) reading "CALENDAR .PLP" in bold caps, "CALENDAR" in white and ".PLP" in #FFE600; a round gold disc with a download
  arrow at its left end; a small hand-pointer tap cursor on its lower-right corner with two thin flat ripple rings. Under the button,
  y 81-87 %, one small line "EDITABLE · FREE DOWNLOAD" in white with a thin dark outline.

LETTER LOOK for rows 1 and 2, Baahubali-style cinematic yellow 3D with bevel and emboss:
- Face: vertical gradient #FFF033 (top) to #FF9900 (bottom). Row 2: white #FFFFFF in the top third blending into #FFE600, bottom #FFB000.
- Bevel / emboss: chiselled edge, 3 px light #FFFBD0 on the top-left, 3 px amber #B35A00 on the bottom-right, one thin white specular
  line along the top edges only, a slight inner emboss.
- Outline: 6 px dark maroon-black #2B0600, continuous, never closing a counter. (Yellow on this cream is only 1.07:1 contrast, so the
  dark outline is what makes it readable: keep the face saturated, never pale.)
- Extrusion: solid depth 12 px toward the lower-right at 45 degrees, stepping #A64B00 to #6B2A00 to #3A0D00.
- Fonts: row 1 an ultra-heavy display sans (Archivo Black / Anton class), numerals about 130 px tall at 1280 px width; row 2 a heavy
  Telugu sans (Noto Sans Telugu Black / Anek Telugu ExtraBold class) about 90 px tall.

SHADOWS, one light and one logic: a single key light from the upper-left, so EVERY shadow in the image (letters, button, Chitti, phone,
sheets) falls toward the lower-right at the same angle.
- A yellow object's shadow is never grey and never cold: build it warm and deep, orange-brown to maroon (the extrusion above), then a
  warm umber cast shadow #3A1A00.
- Letters, three layers: tight contact offset (6,8) blur 4, #1A0500 at 85 %; middle (14,18) blur 14, #3A1A00 at 60 %; long soft
  (26,34) blur 34, #3A1A00 at 40 %.
- Chitti and the phone: a tight contact shadow right under their base plus one soft directional shadow (offset about 14 right / 16
  down, blur 10, #3A1A00 at 45 %).
- No glow behind anything: the background is light.

DO NOT add any other text, numbers, logos, watermarks, emoji, frames, or a backing box behind the letters; do not change the AiTechApp
logo; no sparkles or four-point glints (a lone four-point sparkle reads as another company's logo); no blur on any text.
EXACT TEXTS, nothing else: "AI TECH APPS", "2027", "తెలుగు క్యాలెండర్", "CALENDAR .PLP", "EDITABLE · FREE DOWNLOAD".

CHECK before output: at 160x90 px "2027" reads at once; all text blocks share the x = 6 % edge; the Telugu has no broken conjuncts
(zoom in); nothing on the left crosses x = 50 %; the fan is still recognisable.

## Follow-up prompts

- Telugu broken: "Redo ONLY row 2, same style, same position. The text is exactly: తె·లు·గు  క్యా·లెం·డ·ర్ (తెలుగు క్యాలెండర్). Copy the
  characters; do not substitute look-alikes. Change nothing else."
- Too crowded on the right: "Remove the phone with the shop-name strip, keep everything else exactly."
- Shine too strong: "Lower the background shine to 8 % opacity, change nothing else."

## After generating

Resize / crop to exactly 1280x720 (a 3:2 result loses about 8 % at the top and bottom), zoom into the Telugu, then
`vidiq_score_thumbnail`, and only with the owner's word `vidiq_update_video_thumbnail`. Live V1 and the `O4ixLYN2Bsk` schedule are
untouched.
