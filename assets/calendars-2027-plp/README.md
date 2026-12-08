# AiTechApp 2027 Telugu calendars (editable PixelLab .plp + 4K print PNG)

Download packs for the AiTechApp YouTube tutorial "2027 Telugu Calendar - Editable PixelLab (.plp) Tutorial".

| Pack | File | Contents |
|---|---|---|
| Part 1 (January - June) | `part1-jan-jun/AiTechApp_2027_Calendars_Jan-Jun_PLP.zip` | 6 PixelLab `.plp` print masters + 6 print-ready 4K PNG sheets (`*_Print_Master_4K.png`), January to June 2027 |
| Part 2 (July - December) | `part2-jul-dec/2027-Telugu-Calendar-Part2-Jul-Dec.zip` (63,734,972 bytes, sha256 `664e410d63413a7d0eaf35b93eb312d6b47e386d5929160e2f2d9df053ae154b`, commit `be91a56a4052268a3a9f66ee08d45dab19074515`) | 6 PixelLab `.plp` print masters + 6 print-ready 4K PNG sheets, July to December 2027 |

Every release ZIP holds both the editable `.plp` source and the print-ready PNG of each sheet (CLAUDE.md section 14, Rule I).
Each PNG is 2880 x 3840 px (portrait 3:4, the sheet's native ratio), 8-bit sRGB RGB without alpha, sRGB chunk, 300 DPI.
That is 9.6 x 12.8 in at 300 DPI; it prints on A4 at about 348 DPI (scaled to fit the width) and on larger sizes down to
about 240 DPI at 12 x 16 in. The sheets are rendered from the `.plp` files by `video/scripts/plp-render.py` at the "ultra"
scale (2x the 1440 x 1920 canvas); they are not PixelLab's own export, so a user's own PixelLab "Save 4K PNG" after editing
stays the way to print a personalised sheet.

The ZIP is password protected (the password is shown in two parts inside the video; it is never written in the video
description or in this repository; it keeps casual downloads out, it is not real security).

How to use on a phone: download the ZIP, extract it with ZArchiver (enter the password). To print a sheet as it is,
open the `*_Print_Master_4K.png` in the gallery and print it (HP Smart, Mopria or AirPrint). To personalise it, open
PixelLab, tap the three dots at the top right, choose "Open .plp file", edit the layers (shop name, customer logo,
artwork, dates, festival names) and save as a 4K PNG.

Link history: the first Part 1 pack (PLP only, 34,748,484 bytes, commit `c23b291`) is superseded; its short link
`tinyurl.com/22zdxeko` cannot be edited and still serves that PLP-only file, so it must not be given out any more.

Part 2 history: the first Part 2 pack (commit `904b6da`, 63,747,631 bytes, Telugu-letter state labels on the sheets) is
**retired permanently** (owner's word, 8 Dec 2026). The commit stays in the repository history, which is not rewritten;
its file at this path was replaced by the pack of `be91a56`, which is the only Part 2 pack: it adds the English "(AP)" /
"(TS)" tags on the three corrected festival rows only, and leaves every other row as the owner made it. Never link, host
or release the `904b6da` file.
