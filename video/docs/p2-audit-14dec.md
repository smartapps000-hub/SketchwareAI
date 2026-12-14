# Part 2 (`M0jnoB1Ovh4`) audit, 14 Dec 2026 (owner's directive; 0 vidIQ credits spent on it)

Written at about 26-28 h after Part 2 went public (Sun 13 Dec 12:00 IST). Part 2 shows 93 views at my last read and 103 in the owner's screen.
**No title, thumbnail or other video setting was changed by this audit** (reasons in section 5). Facts and guesses are kept apart.

## 1. Measured facts

| Fact | Number | Source |
|---|---|---|
| Part 1 first two days (7-8 Dec) | 739 views, subscribers 521 (70 %), external links 125, YouTube search 27, related 20, notifications 7 | `vidiq_channel_analytics` (traffic sources), 14 Dec |
| Part 1 average view | 79-91 s of 320 s (24.6-33 % of the video) | same |
| Part 2 at about 26 h | 93-103 views, 10 likes, 8 comments, 3.9 views / hour, outlier score 1.19 | `vidiq_get_videos_by_ids`, owner's screen |
| Part 2 traffic sources and retention | **not available yet** (YouTube Analytics lags 1-2 days: empty rows on 13 and 14 Dec) | `vidiq_channel_analytics` |
| Part 2 release slot | Sun 13 Dec 12:00 IST (06:30 UTC): outside the audience peaks (Sun 15-18, Mon 06-09, Mon 12-15 UTC); Part 1 went out Mon 7 Dec 12:00 UTC (a peak) | vidIQ subscriber-activity read, Dec |
| Links between the two videos | Part 1's description had **no** Part 2 link until the 14 Dec edit (about 850 viewers had no route); both descriptions now carry both videos and both direct ZIP links | `p1-p2-crosslinks-APPLIED-14dec.json` |
| Titles | identical pattern, Part 1 and Part 2, "Part n (...)" last; vidIQ scored the live title 84 and the earlier draft "Telugu Calendar 2027 Part 2 (July-December) \| Free PLP Files for PixelLab in Mobile" 91 (11 Dec) | `p2-youtube-metadata-FINAL.md` section C |
| Thumbnails | live V6 ThreeLine scored 45, V4 Alt 2 scored 57 on vidIQ's heuristic (it predicts nothing about CTR) | HANDOFF 12 Dec |

## 2. The owner's four suspicions, checked

1. **"Part 2" in the title costs new browse viewers.** Plausible, not proven: the title already starts with the subject and year ("2027 Telugu Calendar", first 20 characters) and
   puts "Part 2 (Jul-Dec)" last; no CTR exists for either video (CTR is Studio-only). A rename would also break the pair with Part 1.
2. **"38-second delayed hook before live editing proof."** The direction is right, the number is close: in the master (`p2MasterClock.json`) the hook is 0:00-0:16,
   the context hook runs to 0:39, the six finished sheets appear at 0:39.6, and the **first real PixelLab editing footage is at 1:25** (`edit-base`). So the proof of
   "you edit it on your phone" comes late. Fixing it means re-cutting the picture and a new native 4K render: a heavy run that waits for his yes (Rule N). It is for Part 3 and the Christian video, not a silent re-upload of Part 2.
3. **V6 thumbnail vs V4 Alt 2 (57).** The 45 vs 57 gap is vidIQ's heuristic only. The real answer is Studio's Test & Compare (section 4).
4. **Missing cards at 0:24 and 1:56.** The aligned voice track puts the two spoken card pointers at **0:26.9** ("Modati bhagam January nunchi June video **card** lo untadi", Part 1)
   and **1:44.3** ("Vaati install videolu ikkada **card** lo mariyu description lo unnai", font installs). There is no spoken card mention at 1:56. Place card 1 at 0:26 and card 2 at 1:42-1:44 (the teaser
   shows a few seconds before the "i"; anything within about 3 s before the spoken word is right). The earlier guide's 1:40 is inside that window.

## 3. Studio-only steps (no tool can set a card, end screen, pinned comment, playlist or Community post: re-confirmed 14 Dec)

| What | Part 2 `M0jnoB1Ovh4` | Part 1 `O4ixLYN2Bsk` |
|---|---|---|
| Card 1 | **0:26** -> Part 1 (`O4ixLYN2Bsk`), teaser "Part 1 - Jan-Jun 2027" | **1:15** (optional) -> Part 2 (`M0jnoB1Ovh4`) |
| Card 2 | **1:42-1:44** -> `66st2ex0R9k` (Anu fonts install), teaser "Install Anu Fonts" | **3:30** -> `66st2ex0R9k` |
| Card 3 | none | **4:45** -> Part 2 |
| End screen | **4:54 to the end (about 7 s, the outro zone)**: Video element -> Part 1 large top right, Subscribe under it, optional `66st2ex0R9k` tile | **5:00-5:20**: Part 2 large, `ahw40OWwAUY` (or `66st2ex0R9k`), Subscribe bottom centre |
| Pinned comment | text in `studio-cards-endscreens-part1-part2.md` (no password) | same file |

Full step-by-step and the texts: `video/docs/studio-cards-endscreens-part1-part2.md` (pushed 14 Dec).

## 4. Zero-credit optimisation the owner can run himself: Studio "Test & Compare"

It measures what vidIQ's heuristic cannot (CTR and watch time). Do not run two tests at once and do not edit the title or thumbnail by API while one runs.

- **Thumbnail test (recommended first):** A = the live V6 ThreeLine; B = `assets/youtube-thumbnails/part2-v4/Part2_V4_Alt2_1280x720.jpg` (482 KB, 1280x720, under 2 MB).
- **Title test (second, after the thumbnail result):**
  - A (live): `2027 Telugu Calendar – Editable PixelLab (.plp) Tutorial | Part 2 (Jul–Dec)` (75 characters, vidIQ 84)
  - B: `Telugu Calendar 2027 Part 2 (July–December) | Free PLP Files for PixelLab in Mobile` (83 characters, vidIQ 91 on 11 Dec)
  - C: `2027 Telugu Calendar Jul–Dec | Vinayaka Chavithi to Christmas | Free PixelLab PLP` (81 characters, vidIQ 83)
  (Characters counted by hand; a page that shows the live count is Studio itself.)
- With about 100 views a day a test needs time to separate the variants: promote the video where Part 1 got 125 external views in two days (WhatsApp channel, Community post: ready texts in `launch-promo-pack-part1.md`).

## 5. Why nothing was written to YouTube today

1. **Part 2's real numbers do not exist yet** (traffic sources, impressions, CTR, retention). Changing a title on a guess destroys the baseline the test needs.
2. **A Studio Test & Compare may already be running** and the API cannot see it (Rule G / the owner's standing rule: never overwrite title or thumbnail by API then). Checking costs 5 credits and needs the vidIQ browser extension.
3. **Credits**: balance **42** (add-on credits; renewal on 18 Dec 13:53 UTC). A title or thumbnail write is 5 credits each; the Christian video needs 15-20 for upload and metadata and the owner capped the rest as buffer.
4. The cross-link edits (done earlier today, 10 credits) already fixed the one measurable leak: Part 1's viewers had no route to Part 2.

If he still wants a title swap by API: say which variant (B is the best scored); it is one `vidiq_update_video` call, 5 credits, and I will first re-read the live title.

## 6. What to look at on 16-17 Dec (free, in Studio)

Part 2 -> Analytics -> Reach (traffic sources, impressions, CTR) and Engagement -> Audience retention (download the CSV): then `retention.py` and the Part 3 / Christian cut can use a real curve (Rule H). Send the CSV or a screenshot of the first 90 seconds.
