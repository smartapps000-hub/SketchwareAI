# Part 2: the owner's two PixelLab screen recordings (received 9 Dec 2026)

Machine-readable twin: `video/config/p2-recording-segments.json` (segment ids, windows, speeds, coverage matrix). The two MP4s are
**private working media**: they live in `video/public/assets/p2rec/` (gitignored, like `out/p2rec/`) and never enter the repository.

| Rec | File (his Drive upload) | Size | Length | Format |
|---|---|---|---|---|
| A | `screen-20261209-221241.mp4` | 59.2 MB | 6:31 | 576x1280 portrait, H.264, variable frame rate (about 28.5 fps), no audio |
| B | `screen-20261209-222020.mp4` | 55.1 MB | 6:45 | 576x1280 portrait, H.264, variable frame rate (about 27.5 fps), no audio |

Both were downloaded, size- and hash-checked, and confirmed to the owner on 9 Dec so he can set the Drive links to Restricted.

## What is usable

About 715 s of the 786 s are clean (24 segments, 20 usable). Frame content rectangle: x 0, y 72, w 576, h 1076 (a black band above the
toolbar and Android's three-button bar below the tool row): crop or letterbox to it, never stretch.

| Segment | Recording window | What it shows | Speed in the edit |
|---|---|---|---|
| A01-A03 | A 0:02-0:24 | start screen, menu "open .plp", file picker with `AiTechApp_2027_*.plp`, the OPEN ONLY / OPEN AND ADD dialog | 1x-1.5x |
| A05 | A 0:30-0:55 | August sheet opens, zoom to the "YOUR COMPANY / SHOP NAME HERE" strip | 1x |
| A06-A09 | A 0:55-4:45 | layers panel scrolls: shop-strip layers, locked grid rows, festival rows at 210-500 % zoom | 3x-6x |
| A10 | A 4:45-4:59 | text edit dialog, Telugu keyboard, the row "స్వాతంత్ర్య దినోత్సవం"; the tool row (relative position, size, padding, colour) flashes at 5:05 | 1x |
| A11-A12 | A 5:00-6:29 | font selector (85+Anu fonts, Telugu-Fonts-150+, AnekTelugu), font applied, zoom out | 1x-2x |
| B01-B05 | B 0:02-2:15 | zoom into the August festival column, layers panel with 4K artwork rows, Telugu text typed, font list, text tools | 1x-3x |
| B07, B09-B11 | B 2:50-3:05 and 3:30-6:40 | layers at 100 %, 500 % zoom into the 29 / 30 / 31 cells, Telugu values typed into festival rows, result view | 1x-5x |

## Set aside (never used)

| Segment | Why |
|---|---|
| A04 (A 0:24-0:30) | the file picker scrolls past personal folder names; hard-cut from A03 to A05 |
| B06, B08 (B 2:15-2:50, 3:05-3:30) | the text-effects toolbar and effects row show Emboss / 3D text; the phone reported "Pixellab Emboss crashed" later in the same recording, so these are never presented as a working feature |
| B12 (B 6:40-6:45) | notification shade: an incoming call with **a contact's name and photo** and the crash notice. Private: not used anywhere, not described further |

Caveats: segment edges are plus or minus 1-2 s except the hard scene changes listed in the JSON; the recordings are variable frame
rate, so a segment is only ever **sped up**, never slowed; a 576 px-wide capture inside a 1080p phone is at or under native size, inside the
4K master about 1.5x (Lanczos plus a light unsharp; the soft look is a physical limit of the source). His own "AI Tech Apps YOUTUBE" chip text
in PixelLab's toolbar is real UI and stays; the written brand in captions is "AiTechApp".

## Coverage of the Part 2 steps

| Step in the script | Source |
|---|---|
| open a `.plp`, the sheet loads, zoom to the shop strip | A01-A05, B01 (real footage) |
| layers panel: locked grid rows, unlocked festival rows | A06-A09, B02, B07, B09 (the lock icons are visible; no tap on a lock is shown) |
| Position / Relative position tools | partly: the tool row shows only briefly at A 5:05 |
| type Telugu text with the keyboard | A10, B03, B10 |
| font selector, Anu fonts and Telugu fonts | A11, B04 |
| Save as image, Format PNG, Dimensions Ultra | Part 1's real screenshots (`video/public/assets/tutorial/ui/03`, `05`, `06`, `06b`), stills not footage |
| Christian (December) and Muslim (August) edits | animated in Remotion from the real `.plp` layers, never an invented app screen |
| **size field 40 (shop name) and 25 (sub-header), Center align** | **MISSING** in both recordings |
| **logo layer: unhide, pick the logo, size 130 x 84** | **MISSING** (the logo rows are visible in the layer list at A06 by name and thumbnail only) |

Checked on 9 Dec for reuse before asking for anything new: Part 1's six UI stills (layers panel, Save as image, export dialogs: no size field,
no logo panel); the auto-captions of `lCM8dSZgyhk` (PixelLab with Anu fonts, 3D / emboss presets) and of `Y3NJx1-KIaY` (converting text to Anu in MS Word,
then pasting into PixelLab): neither mentions a size field, alignment or an unhide step (captions are approximate and the picture itself was not
watched, so this is a text check only). The two missing steps are
specific to the Part 2 calendar sheets (header size 40, sub-header size 25, the hidden logo layer `shape22` at 130 x 84), so no older video
can contain them. The exact request is in `part2-pixellab-asset-request.md`, section F.

## Colour at the scene build

Tap rings, active tool focus boxes and value callouts (40, 25, 130 x 84, PNG, Ultra) use the deep turmeric `#E5A500` / `#D99B00` with an ink
keyline on light surfaces (styleguide section 17); terracotta `#D77656` / `#DB7455` only in the localized spots named there. The native Show
Taps circles in the footage are faint grey rings: the turmeric ring is drawn on top at the tap time. `scripts/color-gate.py` runs before any render.
