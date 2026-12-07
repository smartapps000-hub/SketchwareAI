# Thumbnails and social graphics

## Clean High-CTR Typography (the user's own channel: default for every YouTube thumbnail, owner's rule of 7 Dec 2026)

Reference: the owner's short https://youtube.com/shorts/FVTfYBPyoAw. "AI slop" = dark neon, greenish-blue shades, strokes everywhere and
under the text, warm / yellow shade. The fix, in the owner's words: negative spacing (do not fill the background with elements),
highlight the key word on a yellow background (the eye goes to yellow first), shadows and background lighting for the cinematic
feel, and white lighting instead of yellow / warm. This section OVERRIDES the "strong outline or shadow" text advice and the gold 3D
recipes below, unless the user explicitly asks for that look or for Part 1.
1. **Left zone x 6-50 % = negative space.** Only type in it. Crisp neutral white studio light, natural soft directional drop shadows
   (key light upper-left, shadow lower-right), product colours exact; no heavy outline, no neon glint, no glow, no warm yellow cast.
2. **Type:** clean, bold, stroke-free, flat, left-aligned at x = 6 % (77 px of 1280). Rows 1-2 solid `#111114` on a neutral light base; no
   bevel, emboss, extrusion, gradient or metallic finish. Telugu in real Unicode (Noto Sans Telugu Black / Anek Telugu ExtraBold), every
   conjunct and vowel sign intact.
3. **ONE hook:** exactly one key phrase (2-4 words) on a solid `#FFE600` rectangle (square corners or at most 4 px radius, about 16 px
   padding) with pure `#000000` bold text; no gradient, metallic border or glow; everything else unboxed.
4. **PixelLab / app icons** (Rule F in `CLAUDE.md` section 14): flat, translucent, behind the product layer, soft opacity falloff and
   directional motion blur, never hard opaque foreground objects.
5. **QA before export (reject and revise on failure):** exactly one highlighted hook, zero text / product collisions, zero heavy outlines or
   glows, neutral white lighting and accurate product colours, readable at 160 x 90, clear hierarchy; run
   `python3 video/thumbnails/bases/qa_part2.py <base> <result>` and zoom into the Telugu.
Files (repository): `video/thumbnails/bases/typography-prompt.md` (master prompt for an image model), `part2-clean-prompt.md` (standard,
base notes, QA), `qa_part2.py`; Part 1's heavy 3D prompt is that file's appendix and `combined-prompt.md`, Part 1 only.

## YouTube thumbnails (1280 x 720)
Thumbnails are judged at about 160 px wide on a phone. Design for that.
- **One idea, one focal point.** Subject (face, device, or object) on one side, 3 to 5 words of text on the other.
- **Text:** 3 to 5 words max, heavy bold sans, 100 px+ cap height at full size, high contrast with the background (for the user's own channel: flat and stroke-free per the Clean High-CTR section above, no heavy outline). The text should add to the title, not repeat it.
- **Faces and emotion:** if a face is used, crop tight, eyes in the upper third, clear expression, subtle rim light or outline to separate from the background.
- **Background:** simple, blurred, or gradient. Keep it distinct from the subject in both color and brightness.
- **Color:** two or three colors. High saturation accent (yellow, red, cyan) against a darker or neutral base. Keep colors consistent across a channel so the thumbnails are recognizable as a set.
- **Templates:** for a channel, define a repeatable system: fixed logo position, text style, border or shape, accent color. Vary only the subject and the headline.
- Avoid the bottom-right corner (the duration badge covers it) and the very edges.
- Test: shrink to 160 x 90. If you can't read the text or tell what it's about, simplify.

## Social posts and carousels
- Hook on slide one: a bold promise or question in large type. One idea per slide.
- Carousel: consistent grid, numbering or progress cue, last slide has the call to action.
- Keep text inside safe margins; stories and reels cover the top 14% and bottom 20% with UI.
- Brand elements (logo, handle) small and consistently placed; do not let them compete with the message.
- Use one image treatment (duotone, rounded masks, outlined cutouts) across a set.

## Banners and covers
Center-weight the important content; platforms crop differently on mobile and desktop. Include the channel/brand name, a short tagline, and a posting schedule or call to action only if space allows.

## Deliver
Export PNG at exact dimensions (JPG for file-size limits). Provide a second variation with a different color or text hook for A/B testing when useful.
