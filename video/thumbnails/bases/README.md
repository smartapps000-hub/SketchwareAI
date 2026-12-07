# Text-free 1280x720 bases (owner's workflow, 7 Dec 2026)

Final thumbnail text is NOT rendered with HTML / CSS any more: three clean bases are made here, the type is added by an image model
with `typography-prompt.md`.

1. `v1_base_fan.html`, `v2_base_chitti.html`, `v3_base_shopname.html`: background + product only, no text, no logos. Left zone x 77-666
   px (52 %; Base 2: 691 px, 54 %) stays empty (soft shade only); the product sits in the right zone to x 1229 (96 %).
2. `node thumbnails/render.mjs thumbnails/bases <work dir>` renders them at 2x (`<name>@2x.png`).
3. `python3 thumbnails/bases/compose.py <work dir> <out dir>` adds the three logos and writes 1280x720 PNG + JPG:
   the round AiTechApp logo sharp top-left (92 px at x 77, y 26, untouched pixels), and the blue + green PixelLab icons
   falling from the top edge into the right zone: strictly vertical motion blur (ghost trail above the icon, speed streaks, a
   smeared trailing edge and a crisp leading edge), contact + ground shadows, a rim glow on dark bases.
   Check: the left zone (x 77-666, y 130-650) differs from the clean render by at most 4 levels (resampling noise).
4. Finals: `assets/youtube-thumbnails/part1-bases/` (PNG lossless for the image model, JPG copies).

Sources not in git: `public/assets/calendars/`, `public/assets/tutorial/Jan_shop.png`, `public/assets/brands/*Pixellab*`
(private sources repo; `scripts/fetch-sources.sh`). Part 2: copy the three HTML files, swap the calendar images (07-12).
