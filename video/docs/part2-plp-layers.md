# Part 2 (Jul-Dec 2027): what is inside the six `.plp` files, and which layers a shop edits

Measured 8 Dec 2026 from the owner's six source files (`AiTechApp_2027_<Month>_Print_Master.plp`) with
`video/scripts/plp-part2-prep.py` and a throw-away census script. A `.plp` is a zip: `data.plab` (compact JSON), `/res/*`
(images A0000-A0112, fonts `F_*`, badge images `X*`) and `thumb`. `objectsIds` is the z-order PixelLab lists as layers;
every id in it is one layer, hidden ones included.

## 1. Census (all six files)

| Month | Layers | Text | Image shapes | Hidden | Locked | Visible and unlocked |
|---|---|---|---|---|---|---|
| July | 310 | 221 | 89 | 7 | 97 | 206 |
| August | 330 (328 before the two tag layers) | 237 | 93 | 11 (15 before the second directive) | 101 | 220 (214 before) |
| September | 303 | 214 | 89 | 7 | 97 | 199 |
| October | 331 | 231 | 100 | 7 | 108 | 216 |
| November | 299 | 211 | 88 | 7 | 96 | 196 |
| December | 310 (307 before the 26 Dec row and its tag layer) | 221 | 89 | 7 | 97 | 206 |

Range: **299 to 331 layers per file** (Oct has the most, Nov the fewest; the count follows the number of festival rows and
badges). August had 8 more hidden layers than the others (the Andhra / Telangana Krishnashtami variants); since the second directive of 8 Dec 2026 four of them
(the 24 AP and 26 TG date + name pairs) are shown, so August has 11 hidden layers and 220 visible, unlocked ones (two of them the new "(AP)" / "(TS)" tag layers `text9211` / `text9212`; December's tag layer is `text9203`) (`plp-part2-festivals.py`, `part2-festival-dates-check.md` section 7). Everything else hidden (7 per file) is guide text for the artwork and
footer banner (`text9001` ... `text9006`) plus the logo frame (`shape22`).

## 2. Layer map by area of the sheet (1440 x 1920 canvas, same ids in all six months)

| Area | Ids | What it is | Editable on the phone? |
|---|---|---|---|
| Month artwork | `shape341` (image A0000, 1420 px wide) | the month picture at the top, replaceable | yes: swap the image |
| Header | `text333` ... `text338` | Telugu month, English month, year, Telugu year name, ayana / ruthu line, masa line | yes, but a shop rarely needs to |
| Day-name row | 14 locked texts (SUN ... SAT in English + Telugu) | column headings | locked |
| Calendar grid | 134-144 texts + 58-70 locked frames (plus the 14 locked day-name texts) | per day: number, tithi with end time, nakshatra with end time, Rahu kalam, optional badge | texts are unlocked: **do not move or retype them** |
| Special-tithi box | `text36` ... `text48` | the count of Pournami, Amavasya, Ekadashi, Sankashti with the dates of that month | yes (only if a date is corrected) |
| Festival list | `text51`, `text2186` ... (date + name pairs) | festivals and holidays of that month | yes |
| Legend / notes | `text25` ... `text33`, `text1239` ... `text1241` | symbols, Visakhapatnam local-time note, "end times" note | yes |
| **Shop strip** | **`text14`** (shop name), **`text15`** (second line / phone), **`shape22`** (logo frame, hidden) | the part a shop customises | **yes: this is the quick-edit set** |
| Strip ornaments | `shape12`, `shape13`, `shape16` ... `shape21` | frame and gold corners | locked |
| Footer credit | `text2` (`aitechapp.in`), `text4` (Like / Share / Subscribe), `text5` (@AiTechApp), `text10` / `text11` (AiTechApp / OFFICIAL CHANNEL), `shape1`, `shape7` ... `shape9` | the `@aitechapp` credit; we ask shops to keep it | yes, unlocked; we appreciate it staying |

## 3. The logo layer (`shape22`) in every file

* Before: hidden, **locked**, 90 x 70 px at (38, 1690), image A0103, on the outer frame edge where a logo would overlap the
  gold corner.
* After (`plp-part2-prep.py`): hidden, **unlocked**, **130 x 84 px at (64, 1745)**, same image A0103, inside the shop strip,
  left of the shop name, 24 px from the strip's left edge. Hidden stays on, so a shop without a logo sees nothing new and the
  six sheets render pixel-identical to the owner's originals (checked on July: difference box = none).
* How a shop uses it: open the layers, tap `shape22`, show it, replace the picture with its logo, resize (it is unlocked, so it
  can move). The 130 x 84 placeholder is a cream rounded frame the same colour as the strip.
* The script proves **only `shape22` changed** in each file (deep comparison of `data.plab`, byte-equal `/res/*`, same entry
  names and order) and refuses to write into the repository or a non-empty folder.
* **A `.plp` has no layer-name field**: PixelLab shows a layer by its type and thumbnail, not by an editable name, so a layer
  cannot be "named" at file level. What can be guaranteed is what the prep script guarantees: the same id (`shape22`), image
  (A0103) and place in all six files. The video tells the viewer how to find it (the empty cream frame in the strip).

## 4. The 10-20 second layer guide in the script (`p2-layers`)

Spoken facts, all measured above: **about 300 layers per sheet (299 to 331)**; **four edits are enough for a shop**: the shop
name (`text14`), the second line / phone number (`text15`), the logo (`shape22`) and, if wanted, the website line in the
footer. The gold frames and the grid frames are locked on purpose so a tap cannot move them; the calendar text layers
(dates, tithi, Rahu) are not locked, so the guide tells the viewer to leave them alone. The final wording is in
`part2-script-final.md`.

## 5. Not built / needs the owner

* Unhiding the AP / Telangana Krishnashtami variants, or adding Telangana's extra holidays: the owner's yes first.
* The calendar-grid texts could be locked in the files to prevent accidental moves. It would change what a creator can edit,
  so it is not done; say the word and `plp-part2-prep.py` can do it (a one-line change plus the same proof).
* The six prepared sheets (output of `plp-part2-prep.py`, outside the repository) go into the ZIP only after the owner approves
  the logo frame; the sources he sent stay untouched.

## 5. Temples and Christian congregations (second directive, 8 Dec 2026)

The same unlocked layers serve them: `text14` (name), `text15` (second line: puja timings, or a short Bible reference), `shape22` (the logo frame), the festival list rows (`text51` heading, the date / name pairs: replaced by the congregation's own feast days)
and the footer. The grid's day numbers, tithi, nakshatra and Rahu texts stay as printed (don't touch). Nothing in the sheets is Christian content; the bonus is that the layers can be changed. In PixelLab the logo layer is found by its thumbnail in the Layers list
(a cream rounded frame): the gesture "tap the thumbnail to unhide, then replace the image" is `[VERIFY FIRST]` in the script until it is tried on the phone (the file only guarantees: hidden, unlocked, 130 x 84, image A0103).
