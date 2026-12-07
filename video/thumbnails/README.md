# YouTube thumbnails (1280x720, < 2 MB)

Sources are HTML + CSS in the rendered video's theme (`src/engine/tokens.ts`: canvas #F5F5F7, ink #111114,
#FF7900 -> #FFC247, 56 px dot grid). Fonts, all OFL-1.1: Archivo Black / Anton hero, Open Sauce One, Noto Sans Telugu Black
(`public/fonts/`, licence `OFL-NotoSansTelugu.txt`). Own brands only (AiTechApp emblem, Chitti).

- `part1/v1_main.html` Main: six Jan-Jun sheets fanned, "2027 / తెలుగు క్యాలెండర్", FREE .PLP + 4K PNG
- `part1/v2_chitti.html` Chitti, "PRINT. PUBLISH. SELL."
- `part1/v3_shopname.html` phone editing the SHOP NAME strip, "మీ షాప్ పేరు"

Render: `node thumbnails/render.mjs thumbnails/part1 <out dir>` (Chromium at 2x, Lanczos down to 1280x720, JPG q92 + PNG).
The calendar sheets (`public/assets/calendars/`) and the shop-strip layer (`public/assets/tutorial/Jan_shop.png`) are the owner's
private sources (git-ignored, `scripts/fetch-sources.sh`). Final JPGs: `assets/youtube-thumbnails/part1/`.
For Part 2 copy `part1/` to `part2/` and swap the month images (07-12) and the "PART 1 · JAN–JUN" tag.

## Text-free bases (7 Dec 2026, owner: stop rendering final text with HTML / CSS)

`bases/` builds three clean 1280x720 bases with the three logos and the falling, vertically motion-blurred PixelLab icons, and
`bases/typography-prompt.md` is the image-model prompt that adds the Baahubali-style yellow 3D type. See `bases/README.md`; the rule
is CLAUDE.md section 14 Rule F. The `part1/` HTML files above are the earlier text-in-HTML versions (V1 is the live thumbnail).
