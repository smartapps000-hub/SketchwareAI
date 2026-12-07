# Text-free 1280x720 bases (owner's workflow, 7 Dec 2026)

Final thumbnail text is NOT rendered with HTML / CSS any more: three clean bases are made here, the type is added by an image model
with `typography-prompt.md` (one base at a time; its DEFAULT master prompt is the owner's Clean High-CTR Typography: flat stroke-free type
at x = 6 %, ONE #FFE600 hook rectangle, neutral white light, no 3D / outline / glow; reference short
https://youtube.com/shorts/FVTfYBPyoAw). `part2-clean-prompt.md` holds the standard, the base notes and the pre-export QA with
`qa_part2.py`. Part 1 legacy only: the heavy 3D prompt (appendix of `typography-prompt.md`) and `combined-prompt.md` (ONE thumbnail from
all three bases: image 1 is the canvas, Chitti and the phone are cut out of images 2 and 3; layout checked in
`assets/youtube-thumbnails/part1-bases/Combined_LayoutGuide_NOT_FINAL_1280x720.png`).

1. `v1_base_fan.html`, `v2_base_chitti.html`, `v3_base_shopname.html`: background + product only, no text, no logos. Left zone x 77-666
   px (52 %; Base 2: 691 px, 54 %) stays empty (soft shade only); the product sits in the right zone to x 1229 (96 %).
2. `LAYERS=1 node thumbnails/render.mjs thumbnails/bases <work dir>` renders each base twice at 2x: `<name>_bg@2x.png` (background only)
   and `<name>_fg@2x.png` (product only, transparent).
3. `python3 thumbnails/bases/compose.py <work dir> <out dir>` stacks background -> falling icons -> product -> logo and writes
   1280x720 PNG + JPG. The blue + green PixelLab icons fall from the top edge **behind** the product (owner, 7 Dec 2026: they must not
   land on the elements): flat, translucent (opacity 0.62-0.82 so they merge with the background), no shadow, no glow, no 3D; a strictly
   vertical motion blur (a ghost trail that fades upward and spreads sideways a little, speed streaks, a smeared trailing edge); their
   lower part slides behind a sheet / the phone, staggered heights so they fall one by one. The round AiTechApp logo stays sharp
   top-left (92 px at x 77, y 26, untouched pixels, a thin white ring and a small shadow so it reads on the cream base).
   Compose notes: resize / rotate icons in premultiplied space (RGBa) and erode the white-matted rim of the source PNGs, or a light ring
   appears; boost the smear's alpha only, never its premultiplied colour (that made a bright band). Check: the left zone (x 77-600,
   y 130-650) differs from the clean background by at most 4 levels; only the product's own soft glow reaches x 635-666.
4. Finals: `assets/youtube-thumbnails/part1-bases/` (PNG lossless for the image model, JPG copies).

Sources not in git: `public/assets/calendars/`, `public/assets/tutorial/Jan_shop.png`, `public/assets/brands/*Pixellab*`
(private sources repo; `scripts/fetch-sources.sh`). Part 2: copy the three HTML files, swap the calendar images (07-12) and re-colour the backdrop neutral white / light-grey (about #F7F8FA to #E9EBEF, soft drop shadows, no warm glow; see `part2-clean-prompt.md`).
