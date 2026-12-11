# Part 2 (`M0jnoB1Ovh4`, Jul–Dec 2027): SEO re-audit and metadata V2

Status: **written 11 Dec 2026 (around 10:05 UTC = 15:35 IST) by an Opus audit subagent; nothing applied.** No YouTube write, no privacy change, no
thumbnail upload, no comment. The upload / update step reads `p2-youtube-metadata-V2.json` (same schema as `p2-youtube-metadata-FINAL.json`, plus
`thumbnail_telugu_line`, `title_alternatives`, `notes`). No password appears here (Rule B). vidIQ credits: **150 used (746 → 596)**, cap was 250.

## 1. Method (what was measured, what was inferred)

- Candidates: `vidiq_trending_videos` (recentVph, long + short, "2027 calendar"; long, "telugu calendar 2027 festivals"), `vidiq_youtube_search`
  (viewCount order, published since 1–5 Dec: "2027 telugu calendar", "pixellab calendar design 2027", "pixellab plp file", "calendar design 2027 mobile",
  "calendar design pixellab", "2027 calendar कैलेंडर 2027"), then `vidiq_get_videos_by_ids` on 15 finalists.
- Live momentum: `vidiq_video_stats` hourly snapshots for 6 finalists + Part 1. **Measured** = views difference between two vidIQ snapshots divided by the
  hours between them. "vidIQ latest VPH" = the single value vidIQ returns, not re-measured by me (lower confidence). vidIQ snapshots are irregular (1–6 h apart),
  so "since 10:00 AM IST (04:30 UTC)" uses the nearest snapshot and says which.
- Traffic sources of other channels are not public. Everything about them below is **inferred** from curve shape, format, title and engagement, and labelled so.
- Keyword data: `vidiq_keyword_research`, country IN, 10 calls (research + one matching_terms).

## 2. Top 2 videos with live organic momentum today

### Winner 1 (long-form, the direct match): `zViA2fFGYAo`
- **Title:** January 2027 calendar | january 2027 telugu calendar | january 2027 festivals | 2026 January
- **Channel:** Mana Kitchen and Vlogs (42.8K subscribers) · **URL:** https://youtu.be/zViA2fFGYAo · 8:53, long-form
- **Uploaded:** 4 Dec 2026 11:15 UTC (16:45 IST), 7 days old · **Views:** 29,641 (snapshot 11 Dec 09:44 UTC), 209 likes, 1 comment
- **Live VPH (measured, high confidence):** 2,309/h (07:34→08:41 UTC) and 2,075/h (08:41→09:44 UTC) = the last two hours. Since 11:38 IST (06:08 UTC, the first
  snapshot after 10 AM IST): +6,682 views in 3.6 h = **1,856/h**. Since 08:23 IST (02:53 UTC): +8,585 in 6.85 h. Last 25 h (10 Dec 08:44 → 11 Dec 09:44 UTC):
  **+13,832**. Lifetime average 178/h, so it is accelerating a week after upload.
- **Daily rhythm (measured):** surges 10 Dec 05:00–12:30 UTC (10:30–18:00 IST) and again today from ~05:00 UTC; overnight (18:37 → 02:53 UTC) only +277.
- **Traffic-source insight (inferred):** the rise starts every Indian morning and dies every night, and repeats on day 6–7: the shape of YouTube search + home
  browse by people looking up Sankranti / Bhogi dates, not of a link drop (a share gives one step, as Part 1 showed). Very low comments (1) and 0.7 % likes fit
  look-it-up viewers. vidIQ gives no source split for another channel's video.
- **Title formula (fill-in):** `<Month> <Year> calendar | <month> <year> telugu calendar | <month> <year> festivals | <alt phrasing>` = the exact search phrases
  stacked with pipes, English lower-case, no hook words.
- **Tags (vidIQ):** January calendar 2027 · January 2027 calendar · January 2027 telugu calendar · January telugu calendar 2027 · 2027 January calendar ·
  important days in january 2027 · January 2027 festivals. **Hashtags (description):** #january2027 #january2027calender #telugucalender #2027januarycalender
  #impartentdaysinjanuary2027 #2027festvals #2027calendar #2027januaryfestivals #januarycalender2027 #manakitchenandvlogs #january2027calendertelugu
  #january2027telugucalender #2027januarytelugucalender (misspellings kept as written).
- **Thumbnail** (`video/out/p2-seo-audit/thumbs/zViA2fFGYAo.jpg`, git-ignored): left 40 % = the real, familiar Telugu wall-calendar sheet (yellow date cells,
  coloured weekday tiles, Vishnu image, "2027 జనవరి" header); right = deep red background with huge yellow-cream "2027 జనవరి" with a heavy black shadow and
  white "పండుగలు / ముఖ్యమైన రోజులు"; bottom band dark blue with white festival names (Bhogi, Sankranti, Kanuma …). About 20 words of text.
  **Why it is clicked:** instant recognition (the sheet every Telugu home hangs), the month + year in the viewer's script answers "is this what I searched?" in
  under a second, maximum contrast (yellow on red, white on blue), and a concrete payoff list. **Transferable to our clean format:** show OUR real sheet large and
  unmistakably a Telugu calendar (date grid visible at 160×90), the Telugu year phrase big in the left zone, one high-contrast hook; **not** transferable:
  the clutter, the 20 words, the warm red cast (Clean High-CTR forbids it).

### Winner 2 (Short, flagged): `QryiZ8jcaj0` — strongest on-topic mover across all pillars
- **Title:** How Everyday Calendars Are Made! #calendar #2027
- **Channel:** Industrial Eats (247K) · **URL:** https://youtube.com/shorts/QryiZ8jcaj0 · **a Short** (1:34), Indian calendar print factory
- **Uploaded:** 4 Dec 2026 12:00 UTC · **Views:** 1,151,584 (11 Dec 09:39 UTC), 8,945 likes, 44 comments
- **Live VPH (measured, high confidence):** since 10:11 IST (04:41 UTC): +85,423 in 4.97 h = **17,190/h**, rising each hour to **22,878/h** in the last hour
  (08:36→09:39 UTC). Last 21 h (10 Dec 12:40 → 11 Dec 09:39 UTC): +308,311. A second wave a week after upload.
- **Why a Short:** it is the largest live mover touching pillar 4 (calendar making / printing) and is clearly stronger than every long-form candidate; among
  Telugu-language Shorts the best live one is `H10HbX610WE` (runner-up 1). A long video is not shown "under" a Short in the Shorts feed, so its value for us is
  the angle and the picture, not a suggested-video slot.
- **Traffic-source insight (inferred):** Shorts feed (format, 0.8 % likes, 44 comments on 1.15M = passive scrolling); "how it's made" curiosity, no search intent.
- **Title formula:** `How <Everyday Object> Is/Are Made! #<object> #<year>` (curiosity + process + year hashtag).
- **Tags:** none (vidIQ returns null). **Hashtags:** #industry #streetfood #manufacturing #art #skill #bts #asmr #industrialeats #indianfood #handcraft
  (+ #calendar #2027 in the title).
- **Thumbnail** (`video/out/p2-seo-audit/thumbs/QryiZ8jcaj0.jpg`, vertical frame on a blurred 16:9 fill): a woman worker in a saree squares two tall stacks of
  freshly printed daily-calendar pads with huge "2-1-2027" dates; cutting machine and paper stacks behind; bright neutral factory light; no overlay text.
  **Why it is clicked:** a real human hand + a physical product in bulk (proof and scale), the year readable on the object itself, clean white light, zero text.
  **Transferable:** the product as a real printed object (a printed sheet / stack, not an app screen), neutral white light, the year readable on the product.

## 3. Runners-up

| Title (short) | Channel | Views | Age | VPH (method) | Pillar |
|---|---|---|---|---|---|
| 2027 జనవరి నెలలో వచ్చే ముఖ్యమైన పండుగలు తేదీలు (`H10HbX610WE`, Short 1:15) | Sivasupriya vlogs 176K | 247,814 | 3 d | 2,321/h measured 06:07→09:17 UTC, rising | 5 / 1 Telugu |
| 2027 में कौन-सा त्योहार कब आएगा? (`5kxjogtvRIc`, Hindi Short 6 s) | Radha_Krishan_Sakhi 99K | 2,380,929 | 4 d | 10,750/h measured 04:19→10:04 UTC, falling (27,874 at 02:09) | 5 / 1 Hindi |
| 2027 festivals \|\| 2027 తెలుగు పండుగలు (`nuVS2MqF6ZA`, Short 14 s) | Shiva Danassu 10.1K | 247,633 | 3 d | 543/h measured 02:17→10:03 UTC | 5 Telugu |
| 2027 జనవరిలో వచ్చే పండుగలు ఇవే! (`NqwNsoWrIs4`, Short 6 s) | Mahipal P 4.5K | 55,723 | 1.5 d | 106/h measured today (peak 8,682/h on 10 Dec) | 5 Telugu |
| 🌸 2027 के सभी प्रमुख त्योहारों की पूरी लिस्ट (`UOmdAMcDEu4`, Short 11 s) | Festival Update India 53.2K | 214,673 | 3 d | 2,788/h vidIQ latest (not re-measured) | 5 Hindi |
| 2027 Daily Calendar Available (`zixx7EcZlFc`, Short 15 s) | kuttysabi Photography 10.7K | 432,539 | 6 d | 1,535/h vidIQ latest (not re-measured) | 4 product reveal |
| 2027 జనవరి పండుగలు \|January 2027 calender (`XT5GD4_dFvg`, Short 1:28) | SWARNA'S SWEET HOME 107K | 10,990 | 2 d | 211/h vidIQ latest | 1 / 5 Telugu |
| January 2027 Calendar\|…\|Bhogi\|Sankranti2027 (`9niJUgnG0Qo`, 10:05) | SWARNA'S SWEET HOME 107K | 5,283 | 4 d | 54/h vidIQ latest | 1 Telugu long |
| *Reference:* Part 1 `O4ixLYN2Bsk` (5:20) | AiTechApp 1.76K | 818 | 4 d | ≈2/h measured (9 Dec 01:24 → 11 Dec 09:17: +112) | 2 / 3 |

PLP pillar check: every 2027-calendar PLP / CDR video found since 1 Dec has under 500 views (Bengali Sujon Tech 45–86, MIJAN BP 24 151, Marathi ₹99 PLP 174,
Hindi CDR 56). Part 1 is the **first result by views** for "pixellab calendar design 2027" and "calendar design pixellab". The PLP niche is too small to reach
2,000 views alone: the reach must come from the calendar pillar (1 + 5).

## 4. Keyword table (vidIQ, country IN, 11 Dec 2026)

| Keyword | Pillar | Volume | Competition | Overall | Monthly (all / IN) | Growth |
|---|---|---|---|---|---|---|
| 2027 calendar | 5 | 79 | 38 | 72 | 194,938 / 97,525 | +143.1 % |
| calendar 2027 | 5 | 79 | 36 | 73 | 194,938 / 97,525 | n/a |
| calendar design | 1 | 72 | 22 | 75 | 69,801 / 12,106 | +49.9 % |
| calendar making | 1 / 4 | 72 | 27 | 72 | 61,779 / 24,847 | n/a |
| how to make calendar | 1 | 78 | 24 | 77 | 166,071 / 42,661 | n/a (**not used**: the video edits ready files; a from-scratch video is a separate promise, Rule K2) |
| pixellab | 2 | 82 | 39 | 74 | 315,854 / 22,168 | daily −33.7 % — **ambiguous**: all related rows are the PixelLab AI pixel-art game tool |
| how to use pixellab | 2 | 65 | 16 | 73 | 23,814 | n/a |
| pixellab tutorial | 2 | 64 | 22 | 70 | 20,106 | n/a |
| pixellab editing | 2 | 62 | 18 | 70 | 14,046 | +32.7 % |
| make calendar 2027 | 1 / 5 | 62 | 22 | 68 | 13,441 | n/a |
| 2027 telugu panchangam calendar psd files | 3 | 56 | 27 | 63 | 5,318 | n/a (PSD: tool not used, signal only) |
| calendar design pixellab / in pixellab | 2 | 0 | 18 / 22 | 33 / 31 | < 750 | — |
| free plp files / pixellab plp file / free plp file | 3 | 0 | 19 / 15 / 16 | 32 / 34 / 34 | < 750 | — |
| shop calendar design · calendar printing | 4 | 0 | n/a · 40 | n/a · 24 | < 750 | — |
| telugu calendar 2027 · 2027 telugu calendar · telugu panchangam 2027 · 2027 telugu festivals | 1 / 5 | 0 | 26 · 31 · 25 · 26 | 30 · 28 · 30 · 29 | < 750 | — |
| 2027 తెలుగు క్యాలెండర్ · telugu calendar 2027 plp | 1 / 5 | 0 | n/a | n/a | < 750 | — |

**Opus override:** vidIQ reports every Telugu calendar phrase under 750 searches a month, while in the same week Telugu calendar videos collected 247K,
247K, 188K and 129K views and `zViA2fFGYAo` is gaining about 2,000 views an hour on exactly those phrases. vidIQ's Telugu (and Telugu-script) search
coverage is plainly undercounted, so for pillar 1 / 5 the live video evidence beats the volume column: the Telugu phrases lead the title and tags anyway, the
high-volume English pan-India terms ("2027 calendar", "calendar design", "calendar making") come next, and the PLP terms (pillar 3) stay as precise
long-tail matches at the end, where they cost nothing.

## 5. Re-audit of `p2-youtube-metadata-FINAL` (corrections)

1. **Part 1 plateau: confirmed with fresh data.** 706 views (9 Dec 01:24 UTC) → 818 (11 Dec 09:17 UTC): +112 in 56 h; +25 in the last 24 h; most hours 0.
   New evidence: while the Telugu calendar audience was active today (`zViA2fFGYAo` +13,832 in 25 h), Part 1 got 25 views, so Part 1 sits outside that
   audience's search / suggested set. The traffic-source table in FINAL (7–8 Dec) was **not re-pulled** (no new Analytics call); it stands as reported.
2. **Wrong: the 100-likes line.** FINAL wrote "Once this video reaches 100 likes, a password-free ZIP link will be unlocked right here in the description."
   That promises a download for likes (YouTube's incentivised-engagement / spam policy) and announces a ZIP that does not exist. V2: a thank-you only, no
   promise, no password-free mention. **Open for the owner:** the voice at 3:38 (`p2-download-mid`, `part2-tts-charon.md` line 46) still says the no-password
   ZIP link goes into the description at 100 likes; either make that file real when it happens or re-cut the line before publishing.
3. **Changed: chapter 3:38 title** "Download links, free-use rules and the 100-likes gift" → "Download links and free-use rules" (same timestamp; "gift" was the
   same like-reward framing). All 10 timestamps unchanged.
4. **Stale: title choice.** FINAL concluded festival / Telugu-led titles score lower (86 / 83 vs 91). Re-scored today with the Telugu-script phrase:
   **98** (chosen) and 97, vs FINAL's 91. FINAL's title had no Telugu at all while every winning Telugu calendar video leads with Telugu script.
5. **Missed: the long-form Telugu month calendar.** FINAL named `9niJUgnG0Qo` (5,283 views) "the only long-form Telugu month calendar in the window". It missed
   `zViA2fFGYAo` (8:53), already 20,992 at 00:38 UTC today and now the strongest live long-form match (≈2,000/h). Long-form demand for Telugu calendars is real,
   so "Shorts carry the topic" was only half true.
6. **Stale numbers:** "2027 calendar 72 (+127 %)" is now +143.1 %; "calendar design 74 (+48 %)" is 75 (+49.9 %); "PLP file for PixelLab 68" (Rule E record) does not
   hold: every PLP phrase is under 750 searches with overall 32–34. Competitor rows T1MAuKaUQa4 (129,309) and H10HbX610WE (247,814) match today's vidIQ snapshot;
   rows 3–5, 8 of FINAL's table were outside today's window and not re-checked.
7. **Weak: hashtags.** FINAL's first three (shown above the title) were #TeluguCalendar2027 #PixelLab #PLPFile: #PixelLab is ambiguous (PixelLab AI pixel-art tool)
   and #PLPFile tiny. V2 first three: #TeluguCalendar2027 #2027Calendar #CalendarDesign; 7 in total incl. a Telugu-script hashtag.
8. **Weak: tags.** FINAL had no Telugu script, no pillar 4 (calendar making / shop calendar / printing), no "free PLP files", and "editable calendar PLP",
   "how to edit PLP file", "calendar design tutorial" (no volume). V2 re-ordered by measured volume and pillar (section 7).
9. **Kept as correct:** chapters and their starts (`p2MasterClock.json`), the direct Release links, the password hint line, the K1 rules, the font funnel and the
   honest "does not show font installation" bridge, the festival names (all on the sheets per `part2-festival-dates-check.md`), Part 1 as top PLP result.

## 6. Reasoning for V2

- **To be shown next to `zViA2fFGYAo`:** suggested placement follows shared viewers and matching words. V2 carries the same exact phrases in the title (Telugu),
  the first two description lines and tags ("Telugu calendar 2027", "2027 Telugu calendar", "2027 calendar", "calendar 2027", "2027 Telugu festivals",
  "Telugu panchangam 2027"), and adds the month phrases "July / August / … / December 2027 Telugu calendar": the winner proves people search month by month,
  and our six sheets are exactly those months, so each month's search wave (from June 2027 on) can find this video for a year.
- **Part 2 in the title** keeps the series link to Part 1 (playlist, suggested chain); the Telugu phrase does the cold-search work.
- **Pillar 4** (shop calendar, printing press, calendar making) is in the description's first lines and a short "For printing press owners …" line, because the
  video's real buyer is the shop / printer and Winner 2 shows how big the "calendar as a printed product" curiosity is.
- **Publish timing (inference):** the Telugu calendar audience rises from about 10:30 IST and peaks in the afternoon (both days of `zViA2fFGYAo`), matching vidIQ's
  earlier best-time finding (Mon 06–09 UTC). A publish around 11:00–12:00 IST puts the first impressions in that window.
- **Short teaser (owner's call):** the Telugu Shorts that move are festival-date Shorts on the familiar sheet. A Part 2 Short showing the July–December sheet with
  its festivals (no password), pointing to the long video, is the honest way into that feed.

## 7. Final V2 text (full text in `p2-youtube-metadata-V2.json`)

**Title (chosen, vidIQ 98, 89 chars):** Telugu Calendar 2027 Part 2 (July–Dec) | 2027 తెలుగు క్యాలెండర్ | Free PixelLab PLP Files
Alternatives: "2027 Telugu Calendar July–December | 2027 తెలుగు క్యాలెండర్ | Free PixelLab PLP Files" (97) · "Telugu Calendar 2027 July–December | Free PLP + 4K PNG |
Shop Calendar Design in PixelLab" (83). FINAL's title for comparison: 91.

**Hashtags (last line, 7):** #TeluguCalendar2027 #2027Calendar #CalendarDesign #2027తెలుగుక్యాలెండర్ #PixelLab #PLPFile #TeluguPanchangam

**Tags (22, 473 counted YouTube's way):** Telugu calendar 2027, 2027 తెలుగు క్యాలెండర్, 2027 calendar, calendar 2027, 2027 Telugu calendar, calendar design,
calendar design in PixelLab, PixelLab calendar design, calendar making, shop calendar design, calendar printing, PLP file for PixelLab, free PLP files,
PixelLab PLP file free download, PixelLab tutorial, PixelLab editing, how to use PixelLab, Telugu panchangam 2027, 2027 Telugu festivals, festival calendar 2027,
2027 పండుగలు, AiTechApp

**Thumbnail:** hook **JUL–DEC FREE** (the single #FFE600 rectangle, black bold text); Telugu support line **2027 తెలుగు క్యాలెండర్**.
Image-model direction: 1280×720, neutral white / light-grey studio backdrop, crisp white light, soft natural drop shadows, no warm cast, no neon, no stroke, no
bevel. Left zone x 6–50 % is clean negative space with all type flush-left at x = 6 %: row 1 "2027" (y 18–36 %), row 2 "2027 తెలుగు క్యాలెండర్" with correct
conjuncts (y 39–57 %), row 3 the ONE #FFE600 rectangle "JUL–DEC FREE" in black bold (y 63–79 %). Right zone x 52–96 %: our real July–December sheets as a
printed product, fanned like a fresh print run (learned from Winner 2: a physical printed object, year readable on it), the front sheet large enough that its
Telugu date grid and month header read as "a Telugu wall calendar" at 160×90 (learned from Winner 1: instant recognition), with a sample shop-name strip filled
in. The flat, translucent blue and green PixelLab icons fall behind the stack with vertical motion trails (Rule F); the three logos sharp top-left. One accent
colour only, maximum contrast, nothing crosses x = 50 %. QA with `qa_part2.py` and `vidiq_score_thumbnail` before setting it.

## 8. Checks run (script `verify_v2.py`, scratchpad; all PASS on V2)

Title 89 chars, "Telugu Calendar 2027" in the first 40 · description 4,858 characters (4,869 UTF-16 units) ≤ 4,900 · Part 2 Release link, Part 1 video link, Part 1
Release link present · no tinyurl / is.gd / raw.githubusercontent / aitechapp.in / "next video" / A4 / "AI Tech" / "AiTechApps" (e-mail excluded) / 2028 /
password-free / without password / unlock-a-ZIP / "password is" / "password:" / gift · password hint line present, no 100-likes promise · font funnel
`66st2ex0R9k` `4FAnS3Hv92g` `ahw40OWwAUY` and "does not show font installation" · K1 rules · Rule E brand-next-to-year regex clean · 10 chapters at the FINAL
starts, shortest 12 s · 7 hashtags only on the last line · tags 473 ≤ 500 · hook 3 words · no password-like token. The same script on FINAL fails 5 checks
(password-free, gift, unlock, 100-likes promise, no Telugu in title). `video/scripts/secret-scan.sh --tree`: clean.

## 9. Honest limits

- CTR, impressions, traffic sources and retention of our own videos need the owner's Studio exports (Reach: impressions + CTR + traffic source types; Engagement:
  audience retention). vidIQ's extended analytics needs the browser extension.
- Live VPH comes from vidIQ snapshots 1–6 h apart; "since 10 AM IST" uses the nearest snapshot (06:08 UTC for Winner 1, 04:41 UTC for Winner 2).
- Other channels' traffic sources are inferred, not measured.
- vidIQ undercounts Telugu search volume (section 4), so Telugu keyword numbers are not usable as volumes.
- Nothing guarantees 2,000 views. In our control: the Telugu title + thumbnail pairing, the first 15 seconds, the publish hour, putting both parts in the playlist,
  a Part 2 Short into the festival-Shorts feed, and sharing in printer / DTP groups instead of font groups. Not in our control: whether YouTube tests the video
  in the Telugu calendar browse feed.
