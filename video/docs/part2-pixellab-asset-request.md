# Part 2: PixelLab screen-recording and screenshot request (pre-render checklist, 9 Dec 2026)

Why this exists: the owner's rule "never improvise, fake or paste a placeholder inside the phone screen". Every scene that shows the PixelLab
app waits for a real picture of it. Nothing below is built until the file arrives; until then the scene uses only the real screenshots already
in the repository and is marked as such. Nothing here is rendered yet (Rule N).

## A. What we already have (real, do not re-record)

`video/public/assets/tutorial/ui/` (the owner's Part 1 screenshots of PixelLab and ZArchiver):

| File | What it shows | Used for |
|---|---|---|
| `01_home_folder_zarchiver_pixellab.png` | home screen with the ZArchiver and PixelLab icons | opening the ZIP / project |
| `02_pixellab_layers_panel_june2027.png` | PixelLab with the June sheet and the layers panel | the 14 s hook phone screen, beat 6 |
| `03_pixellab_save_as_image_menu.png` | Save as image menu | beat 8, last step |
| `04_pixellab_export_jpg_custom.png` | export dialog, JPG, custom size | (reference) |
| `05_pixellab_dimensions_ultra_dropdown.png` | Dimensions dropdown with Ultra | beat 8, last step |
| `06_pixellab_export_png_ultra_ready.png`, `06b_..._checked.png` | PNG + Ultra ready / ticked | beat 8, last step |

Brand pictures already present: PixelLab original blue icon and green icon (`public/assets/brands/`), AiTechApp emblem (`public/brand/aitechapp_emblem_clean.png`).

## B. How to record (applies to every clip)

- Portrait, the phone's own resolution; 60 fps if the recorder offers it, else 30. **No sound** (mic off): a silent screen recording.
- Show touches ON (Developer options, "Show taps", or the recorder's touch dots) so every tap is visible. Do Not Disturb ON so no notification slides in.
- No personal data on screen: use sample text ("Sri Sai Stores", a dummy phone number and address), never your real number, address or any password.
  **Never type or show the ZIP password in a recording** (Rule B: it appears only on the video's own cards).
- Slow and deliberate: one action, hold the result for 1 second, then the next. No pinch-zoom, no scrolling back and forth. Keep 2 seconds of stillness at the start and end of each clip.
- File name: `P2_<take>_<what>.mp4` as in the table. Send it in this chat (or tell me the Drive file name). I will not crop away the status bar: the screen is shown whole inside the phone.

## C. Two takes cover everything (about 2 minutes in all)

### Take 1, `P2_T1_base-edit.mp4` (beat 6, `p2-edit-base`; 70-80 s)
Do these in order; the right column is the spoken Tanglish phrase it matches (from `part2-tanglish-captions.md`).

| # | Action on the phone | Show clearly | Spoken phrase |
|---|---|---|---|
| 1 | In ZArchiver open the extracted July `.plp`, open it in PixelLab; the sheet loads | the full sheet | `Ippudu PixelLab lo ee calendar grid ela set chesamo` |
| 2 | Open the Position and Relative position tools on a date box, then tap the lock on the grid layers in the layers panel | the tools, then the lock icon closed | `position mariyu relative position tools tho align chesi lock chesamu` |
| 3 | Tap the layers icon, select the header (shop name) layer, set the font size field to **40**, type the sample shop name | the number 40 in the size field, the new name | `header name layer select chesi 40 font size lo mee peru type cheyandi` |
| 4 | Select the sub-header (phone / address) layer, set the size to **25**, tap Center align, type the sample lines | the number 25, the centred text | `sub-header lo phone number mariyu address ni 25 size lo center align cheyandi` |
| 5 | Tap the font selector, scroll the installed Anu fonts and Telugu fonts, pick one | the font list with Anu fonts | `Anu fonts mariyu Telugu fonts kuda apply chesukovachu` |
| 6 | In the layers panel find the hidden logo layer, tap its thumbnail, unhide it (eye icon), pick your background-less logo, set the size to **130 x 84** | width 130 and height 84 in the fields, the logo in the strip | `logo layer thumbnail meeda tap chesi unhide chesi ... 130x84 size lo vesukondi` |

### Take 2, `P2_T2_communities-export.mp4` (beat 8, `p2-edit-communities`; 55-65 s)

| # | Action on the phone | Show clearly | Spoken phrase |
|---|---|---|---|
| 1 | Open the December `.plp`; open the layers panel and scroll to the festival rows | no lock icons on the festival rows (already unlocked) | `December month sheet open chesi ... pandugala text varusalu munde unlock ayi untai` |
| 2 | Tap a row and edit it with sample Christian text (Sunday worship dates, December 25 Christmas) at size **25**; then the sub-header: church name and "John 3:16" | size 25, the edited rows, the sub-header | `December 25 Christmas ... 25 font size lo type chesi ... Yohanu 3:16` |
| 3 | Open the August `.plp`; edit sample Hijri dates, Milad un Nabi, Friday Jummah timings at size **25**; sub-header: mosque name | size 25, the edited rows | `August month sheet ... Hijri tedilu ... Jumma prarthana samayalanu 25 size lo edit chesi` |
| 4 | Tap Save, Save as image, set Format to PNG, Dimensions to Ultra, tap Save | PNG and Ultra visible, then the saved message | `Save Image nokki format PNG, dimensions Ultra petti save cheste` |

If you prefer separate short clips, name them `P2_T1_1_open.mp4` ... `P2_T2_4_export.mp4` in the same order.

## D. Beats that need no app recording

Beat 1 hook (uses screenshot 02), beat 3 and 4 (the sheets are rendered from the `.plp` files), beats 5 and 7 (password cards drawn in code, halves read at render time), beat 9
(link / likes cards drawn in code), beat 10 (reveal cards drawn in code), beat 2 and 11 (his own face clip and recorded outro).

## E. Three small decisions only the owner can make

1. The sample shop name and the logo to show in Take 1 (a neutral sample, or the AiTechApp emblem): I will not invent either.
2. Whether the festival-row edits in Take 2 use the exact sample text you want on screen (Christmas / Advent Sundays / John 3:16; Milad un Nabi / Jummah): tell me if your wording differs.
3. If PixelLab's screen differs from screenshot 02 after an update (new layout), record Take 1 anyway: the new recording replaces screenshot 02 in the hook phone.
