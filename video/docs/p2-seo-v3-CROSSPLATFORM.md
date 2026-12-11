# Part 2 (`M0jnoB1Ovh4`, Jul–Dec 2027): cross-platform trend audit and metadata V3

Status: **written 11 Dec 2026, about 10:15–10:40 UTC (15:45–16:10 IST), by an Opus audit subagent. Nothing applied.** No YouTube write, no
privacy change, no thumbnail upload, no comment, no commit. The upload / update step reads `p2-youtube-metadata-V3.json` (same schema as V2).
No password appears here (Rule B). vidIQ credits: **110 used (527 → 417)**, cap was 120.

Labels used below: **measured** = I read the number myself from a tool this session; **visible** = shown on a public page / search result,
not an engagement count; **inferred** = my judgement, not data.

## 1. Method and reach

| Platform | Route | Result |
|---|---|---|
| Reddit | Agent Reach `reddit search --backend public-web`, 7 queries over the four pillars | **Reached.** Nothing on any pillar in the last 7 days; newest relevant posts are Oct 2026 (r/DigitalPlanner "2027 Calendar – LETS GO", 22 Oct). Scores / comment counts are not returned by the public backend. "pixellab" and "plp file pixellab" return only **PixelLab AI** (pixel-art game tool) threads in r/aigamedev: confirms the V2 ambiguity. Indian calendar-printing threads are old (r/hyderabad 30 Nov 2025, r/Trivandrum Jan 2026). |
| X (Twitter) | Agent Reach `twitter` (not used: measured unusable before); `WebSearch` with x.com; `agent-reach read` on a post | **Partly reached.** Search surfaces post texts; reading a post hits X's login wall, so **no engagement numbers**. Dates decoded from post ids. |
| Instagram | Agent Reach `instagram` needs a logged-in browser (not available); `WebSearch` with instagram.com | **Not reached.** Search returned only unrelated profiles; no reel or post on any pillar surfaced. No claim about Instagram trends is made. |
| Google | Google Trends India daily RSS (`trends.google.com/trending/rss?geo=IN`, fetched 10:26 UTC); `WebSearch`; Agent Reach `web search` (Exa) | **Reached.** Trends RSS top 10 has **no calendar, PixelLab or festival term** (cricket, Bigg Boss, rasi phalalu, gold price …). Web: TS / AP 2027 holiday G.O.s published 30 Nov–2 Dec (news), free Telugu calendar 2027 PDF sites rank for "2027 calendar Telugu", **no PLP calendar page ranks** for "2027 calendar PLP pixellab". |
| YouTube | vidIQ trending (recentVph), search (viewCount), hourly stats, keyword research, title scores | **Reached.** Main evidence (sections 2–3). |

## 2. Deliverable A – what is active now, by pillar, and the hook it uses

| Pillar | Item (date) | Platform / numbers | Hook pattern | Label |
|---|---|---|---|---|
| P1 evergreen calendar | `zViA2fFGYAo` "January 2027 calendar \| january 2027 telugu calendar \| …" (4 Dec) | YouTube long, 29,641 views, ≈2,000 views/h | month + year phrases stacked with pipes; thumbnail = real wall sheet + huge "2027 జనవరి" + "పండుగలు / ముఖ్యమైన రోజులు" | measured |
| P1 evergreen (non-2027) | `O03IXLGDfv0` "Important days in December 2026 \| December 2026 Good Days …" (29 Nov) | YouTube long 10:03, 77,173 views, outlier 106×, 406/h | current-month "good days / important days"; same thumbnail grammar (real sheet left, Telugu month-year right on red) | measured |
| P1 / festivals | `H10HbX610WE` "2027 జనవరి నెలలో వచ్చే ముఖ్యమైన పండుగలు తేదీలు" | YouTube Short, 247,814, 2,320/h | Telugu-script "2027 … పండుగలు తేదీలు" | measured |
| P1 / festivals | `I8efe8ZwLH4` "2027 లో పెళ్లిళ్లు తేదీలు ఇవే" (3 Dec) | Short 16 s, 479,969, ≈200/h now (2,550/h at 03:09 UTC) | declarative "… తేదీలు ఇవే" (these are the dates) | measured |
| P1 / festivals | `nuVS2MqF6ZA`, `T1MAuKaUQa4`, `5VHn2R6hGGc`, `AsCHc3wrnAM`, `NqwNsoWrIs4` | Shorts 40K–248K each, 3–8 days old | "2027 (లో వచ్చే) పండుగలు / పండుగల తేదీలు", "ఇవే!" | measured (views), visible (titles) |
| P1 news peg | TS 2027 general / optional holidays (G.O.Rt.1743) and AP 2027 holidays (G.O.Rt.2231), 30 Nov–2 Dec | news sites (ABP Telugu 1 Dec, teacherap 30 Nov, ascent-hr 2 Dec); X post by Telugu360 30 Nov; YouTube `TndBXU46Vq8` 41,780 | "2027 holiday calendar is out" | visible; YouTube views measured |
| P1 English | `F05Fv5pUS_I` "Do you know all the important Hindu festival dates in 2027? Save this calendar!" | Short, 8,894, 18 comments | question + "Save this" | measured |
| P2 PixelLab | no PixelLab-editing video trending since 1 Nov (vidIQ trending, strict terms: 0 rows) | – | – | measured (absence) |
| P3 PLP | Part 1 `O4ixLYN2Bsk` is still the **#1 result by views** for "pixellab plp file calendar 2027" since 20 Nov; others: Marathi `K5QBo6_4U8I` 176 views ("Only ₹99", regular ₹499), Bengali Sujon Tech 46–86 (₹100 per file) | YouTube | price anchors: competitors **sell** PLP packs; "free" is a real differentiator | measured |
| P4 printing / product | `QryiZ8jcaj0` "How Everyday Calendars Are Made! #calendar #2027" (4 Dec) | Short, 1,151,584, ≈22,800/h | "How <object> is made" + real human hands + product in bulk, year readable on the object | measured |
| P4 DIY | `wVkK_cEfkto` "Diy 2027 desk Calendar" (10 Dec) | Short, 63,170, 2,814/h vidIQ latest | make-it-yourself | vidIQ latest only |
| P4 community | `b9utj5M4EK4` "Marathi Calendar ला मिळतंय भरभरून प्रेम!" | Short, 44,420, 35 comments | regional-language pride + "love from buyers" | measured |

### Reusable hook patterns for our title / thumbnail / first 15 seconds

1. **Month + year in the viewer's script as the biggest word** – "2027 జనవరి" (Winner 1), "డిసెంబర్-2026" (`O03IXLGDfv0`). Ours: "2027" + "జూలై – డిసెంబర్". *Evidence measured; transfer inferred.*
2. **The payoff word పండుగలు (festivals / important days)** – in the title of every live Telugu 2027 Short above and on Winner 1's thumbnail. Ours: "2027 తెలుగు క్యాలెండర్ పండుగలు" in the title and first line. *Measured (titles).*
3. **Declarative "ఇవే!" (here they are)** – `I8efe8ZwLH4` (480K), `NqwNsoWrIs4`. First 15 s line: "2027 జూలై నుంచి డిసెంబర్ వరకు పండుగలు ఇవే – మీ షాప్ పేరుతో రెడీ." *Inferred transfer.*
4. **The real printed object in bulk + a human hand** – `QryiZ8jcaj0`. Thumbnail product = our sheets as a fresh printed stack; a Part 2 Short = "How a shop calendar is made on a phone". *Measured mover; transfer inferred.*
5. **Recognition anchor: the familiar Telugu wall-sheet grid** – all three long-form thumbnails above use it. Our front sheet must read as "a Telugu wall calendar" at 160×90. *Visible.*
6. **"Free" against a paid market** – PLP packs are sold at ₹99–₹499 / ₹100 per file in other languages. Keep "Free" in the title and the hook; never name a competitor. English line: "Free editable 2027 calendar files – no payment." *Measured (descriptions).*
7. **"Save this calendar" / share prompt** – `F05Fv5pUS_I`. Use a save / share ask at the end, not a reward. *Measured.*
8. **News peg (use carefully)** – 2027 holiday G.O.s are fresh in TS / AP news. Only usable as "2027 festival dates" wording; our sheets were not checked against the G.O. holiday lists, so **never claim "Government holidays included"**. *Visible; caution mine.*

Not a usable hook: Godavari Pushkaralu 26 Jun–7 Jul 2027 (X posts, Nov 2026) falls in July, but I did not check whether the July sheet shows it: do not claim it until it is checked on the sheet.

## 3. Deliverable B – top 2 climbing videos today

The freshest vidIQ snapshot for both is from about 09:40 UTC; I polled again at about 10:35 UTC and vidIQ had nothing newer. So the per-hour rates are from snapshots
I measured myself, but the newest one is about an hour old.

### Winner 1 (long-form, on topic): `zViA2fFGYAo`
- **Title:** January 2027 calendar | january 2027 telugu calendar | january 2027 festivals | 2026 January
- **Channel:** Mana Kitchen and Vlogs (42.8K) · **URL:** https://youtu.be/zViA2fFGYAo · 8:53 · **uploaded** 4 Dec 2026 11:15 UTC
- **Views:** 29,641 (11 Dec 09:44 UTC), 209 likes, 1 comment
- **Views per hour (measured from two snapshots each):** 06:08→07:34 UTC +1,921 = **1,342/h**; 07:34→08:41 +2,604 = **2,309/h**; 08:41→09:44 +2,157 = **2,066/h**.
  From 06:08 to 09:44: +6,682 in 3.6 h = 1,855/h. Lifetime average 178/h, so it is speeding up on day 7.
- **Where its views come from (inferred):** search and the home feed for Sankranti / Bhogi dates. It rises every Indian morning and falls off at night,
  and it has very few comments (people look up a date and leave). vidIQ shows no traffic-source split for another channel's video.
- **Title formula:** `<Month> <Year> calendar | <month> <year> telugu calendar | <month> <year> festivals | <alt phrasing>`
- **Tags:** January calendar 2027 · January 2027 calendar · January 2027 telugu calendar · January telugu calendar 2027 · 2027 January calendar ·
  important days in january 2027 · January 2027 festivals. **Hashtags:** #january2027 #january2027calender #telugucalender #2027januarycalender
  #2027festvals #2027calendar #2027januaryfestivals … (the misspellings are the channel's own).
- **Thumbnail** (`/home/user/SketchwareAI/video/out/p2-seo-audit/thumbs/v3/zViA2fFGYAo.jpg`, git-ignored): the left 40 % is a real Telugu wall-calendar sheet
  (yellow date cells, coloured weekday tiles, a Vishnu image, a green "2027 జనవరి JANUARY" header). On the right, on dark red, sits a huge cream-yellow "2027 జనవరి"
  with a heavy black drop, then white "పండుగలు" and "ముఖ్యమైన రోజులు". A blue band at the bottom lists festivals (Bhogi, Sankranti, Kanuma, Uttarayanam,
  Republic Day). **Why it works:** you recognise it at once, the month and year are in your own script, the contrast is high, and the payoff is concrete.
  **What we take:** the real sheet as the product, and the month and year in Telugu script. **What we leave:** about 20 words of clutter and the warm red
  (the Clean High-CTR rule forbids both).

### Winner 2 (a Short, the strongest live mover in pillar 4): `QryiZ8jcaj0`
- **Title:** How Everyday Calendars Are Made! #calendar #2027 · **Channel:** Industrial Eats (247K) · **URL:** https://youtube.com/shorts/QryiZ8jcaj0 · 1:34
- **Uploaded** 4 Dec 2026 12:00 UTC · **Views:** 1,151,584 (09:39 UTC), 8,945 likes, 44 comments
- **Views per hour (measured):** 06:38→07:40 UTC +16,394 = **15,762/h**; 07:40→08:36 +17,412 = **18,880/h**; 08:36→09:39 +24,022 = **22,770/h**. The rate keeps rising,
  which is a second wave a week after upload.
- **This winner is a Short.** No long-form video in any pillar comes close. The only on-topic long-form videos that are climbing are Winner 1 and `O03IXLGDfv0`
  (406/h, about the current month, not 2027). Its value for us is the angle and the picture, not a slot as a suggested video.
- **Where its views come from (inferred):** the Shorts feed. People enjoy watching how things are made; nobody searches for it.
- **Title formula:** `How <Everyday Object> Is/Are Made! #<object> #<year>`
- **Tags:** none (vidIQ returns none). **Hashtags:** #industry #streetfood #manufacturing #art #skill #bts #asmr #industrialeats #indianfood #handcraft, plus #calendar #2027 in the title.
- **Thumbnail** (`/home/user/SketchwareAI/video/out/p2-seo-audit/thumbs/v3/QryiZ8jcaj0.jpg`): a vertical frame on a blurred 16:9 fill. A woman in a blue saree squares
  two tall stacks of freshly printed daily-calendar pads. "2-1-2027" is printed huge on them. A cutting machine and paper stacks stand behind her, the factory
  light is bright and neutral, and there is no overlay text. **Why it works:** a real person's hands and a real product in bulk, the year readable on the object,
  clean white light. **What we take:** our sheets shown as a printed product, with the year readable on the sheet.

### Runners-up

| Video | Channel | Views | Age | Views/h (method) | Pillar |
|---|---|---|---|---|---|
| `O03IXLGDfv0` Important days in December 2026 (long 10:03) | Daily Health and More 266K | 77,173 | 12 d | 406/h measured 01:17→10:27 UTC | 1 evergreen, Telugu long |
| `H10HbX610WE` 2027 జనవరి … పండుగలు తేదీలు (Short) | Sivasupriya vlogs 176K | 247,814 | 3 d | 2,320/h measured 06:07→09:17 | 1 / festivals |
| `b1pMRYC7vD0` December 2026 calendar \| telugu calendar (long 9:00) | SWARNA'S SWEET HOME 107K | 65,122 | 11 d | 202/h measured 09:14→10:27 | 1 evergreen, Telugu long |
| `nuVS2MqF6ZA` 2027 festivals \|\| 2027 తెలుగు పండుగలు (Short) | Shiva Danassu 10.1K | 247,633 | 3 d | 543/h measured 02:18→10:04 (falling) | 1 / festivals |
| `I8efe8ZwLH4` 2027 లో పెళ్లిళ్లు తేదీలు ఇవే (Short) | GVR Study Circle 34.4K | 479,969 | 8 d | 204/h measured 09:17→10:27 | 1 adjacent |
| `wVkK_cEfkto` Diy 2027 desk Calendar (Short) | misty art 260K | 63,170 | 1 d | 2,814/h vidIQ latest only (lower confidence) | 4 DIY |
| `-t8q4LIdy-w` The Grocery Sale Calendar … 2027 (English long) | Tried & True 103K | 40,562 | 2 d | 1,159/h vidIQ lifetime avg (lower confidence) | 1, off-niche (US) |
| *Reference:* Part 1 `O4ixLYN2Bsk` | AiTechApp 1.76K | 818 | 4 d | 5.25/h vidIQ latest | 2 / 3 |

## 4. Keyword table (vidIQ, country IN, 11 Dec 2026)

| Keyword | Volume | Competition | Overall | Monthly searches | Note |
|---|---|---|---|---|---|
| 2027 calendar / calendar 2027 | 79 | 38 / 36 | 72 / 73 | 194,938 (IN 100,103, 54 %) | growth +143.1 % (same as V2) |
| january 2027 calendar | 59 | 41 | 59 | 9,174 | **new:** month terms grow as the month approaches |
| july … december 2027 calendar | 0 | 27–34 | 26–29 | < 750 | expected for months 7–12 months away; kept in "Related searches", cost nothing |
| V2's table (calendar design 75, calendar making 72, PixelLab rows, PLP rows < 750) | – | – | – | – | not re-pulled; still stands as V2 reported |

Inference: Winner 1 lives on "January 2027" searches that are about 9K a month now. The July–December phrases should rise the same way from about June 2027.
So the month list in the description is a long bet that costs nothing.

## 5. Corrections to V2

1. **Missed, and the most important: the 100-likes unlock is in the picture as well as the voice.** `video/src/data/p2MasterClock.json` has a hold
   `p2-likes-unlock` ("100 LIKES UNLOCK – 100 Likes = Without Password Zip Link unlock animation", 6.5 s after beat 9), and `part2-script-final.md` lines 21–22 and 73
   say the same. V2 flagged only the 3:38 voice line. Before publishing, either re-cut that hold and the line, or make the promise real (a reward for likes is
   engagement bait under YouTube's policy). This is the owner's decision; V3's description no longer promises it.
2. **Title:** V2's title re-scored at **98** in the same hour. Adding the Telugu festivals word scores **99** (`… | 2027 తెలుగు క్యాలెండర్ పండుగలు | Free PixelLab PLP`).
   The evidence: every live Telugu 2027 Short uses "పండుగలు", and so does Winner 1's thumbnail.
3. **Thumbnail rows:** V2's hook "JUL–DEC FREE" put the months in English inside the yellow box. The winners put the month and year in the viewer's script as the
   biggest text. V3 puts "జూలై – డిసెంబర్ క్యాలెండర్" in row 2 and makes the hook **FREE PLP + 4K** (the payoff).
4. **Missed: the evergreen current-month long-form video.** `O03IXLGDfv0` (December 2026, 77K, 106× its channel's normal) and `b1pMRYC7vD0` show that long Telugu calendar
   videos keep earning on the current month too, not only on 2027.
5. **"Thank-you" line** → the owner's warm 100-likes milestone note. It promises no download, unlock, ZIP, gift or password-free file.
6. **Hashtag 7:** #TeluguPanchangam → #2027Festivals (used across the measured Telugu Shorts). **Tags:** "2027 పండుగలు" and "Telugu calendar 2027 festivals" moved up,
   "how to use PixelLab" dropped (484 counted, ≤ 500).
7. **Confirmed unchanged from V2:** Part 1 has plateaued (818 views); it is still the #1 result for the PLP-calendar query; the PixelLab name is ambiguous on Reddit and
   in keyword data; the 10 chapter starts, the Release links, the K1 rules, the font funnel and the password hint line.

## 6. Metadata V3 (full text in `p2-youtube-metadata-V3.json`)

- **Title (chosen, vidIQ 99, 91 chars):** Telugu Calendar 2027 Part 2 (July–Dec) | 2027 తెలుగు క్యాలెండర్ పండుగలు | Free PixelLab PLP
- Alternatives: "2027 Telugu Calendar Part 2 (Jul–Dec) | తెలుగు క్యాలెండర్ 2027 | Free Shop Calendar PLP Files" (99) · "Telugu Calendar 2027 July to December | 2027 తెలుగు
  క్యాలెండర్ పండుగలు | Free PLP + 4K PNG" (98) · V2's title (98, re-scored). The chosen one keeps "Part 2" for the series link and the subject and year in the first 40 characters.
- **Hashtags (last line):** #TeluguCalendar2027 #2027Calendar #CalendarDesign #2027తెలుగుక్యాలెండర్ #PixelLab #PLPFile #2027Festivals
- **Tags (22, 484 counted):** Telugu calendar 2027, 2027 తెలుగు క్యాలెండర్, 2027 calendar, calendar 2027, 2027 Telugu calendar, 2027 పండుగలు, Telugu calendar 2027 festivals,
  calendar design, calendar design in PixelLab, PixelLab calendar design, calendar making, shop calendar design, calendar printing, PLP file for PixelLab, free PLP files,
  PixelLab PLP file free download, PixelLab tutorial, PixelLab editing, Telugu panchangam 2027, 2027 Telugu festivals, festival calendar 2027, AiTechApp
- **Milestone note:** "❤️ Our little milestone for this video: 100 likes. Every like helps more Telugu shop owners and printers find these free files – thank you!"
- **Thumbnail:** row 1 "2027"; row 2 "జూలై – డిసెంబర్ క్యాలెండర్"; ONE #FFE600 box with black "FREE PLP + 4K". On the right, our real July–December sheets as a fresh
  printed stack, with the front sheet's Telugu grid readable at 160×90. Clean High-CTR rules and Rule F unchanged. Run `qa_part2.py` and `vidiq_score_thumbnail` before setting it.
- **Checks** (scratchpad `verify_v3.py`): **ALL PASS**. Title first 40 chars, Telugu script, 3 scored alternatives, description 4,874 chars (4,885 UTF-16) ≤ 4,900, all three links,
  the exact 10 chapters (shortest 12 s), font funnel and honest line, K1 rules, password hint line, none of tinyurl / is.gd / raw.githubusercontent / AiTechApps / "next video" /
  A4 / password-free / no-password / unlock (the PixelLab "festival rows are unlocked" layer step excepted) / gift / 2028, 100-likes note without a reward, brand-next-to-year
  regex, 7 hashtags on the last line only, tags 484 ≤ 500, hook ≤ 3 words, no password-like token. `secret-scan.sh --tree`: clean.

## 7. Credits

vidIQ 527 → 417 = **110** (8 paid trending / search calls 40, 9 hourly-stats calls 45, 1 keyword call 5, 4 title scores 20; two trending calls returned nothing
and cost 0). Agent Reach, WebSearch and the Google Trends RSS cost no vidIQ credits.

## 8. Honest limits

- The newest vidIQ snapshots are from about 09:40 UTC (polled again at about 10:35, nothing newer). I could not measure "the last hour up to now".
- I could not reach Instagram. On X I saw post texts and dates but not engagement. The Reddit public backend gives no scores. A search snippet is not an engagement count.
- The traffic sources of other channels' videos are inferred. Our own CTR, impressions and retention need the owner's Studio exports.
- vidIQ undercounts Telugu search volume (V2 section 4 still applies), so the Telugu decisions rest on live video evidence.
- I did not check the sheets against the TS / AP holiday G.O.s or Godavari Pushkaralu: neither is claimed anywhere.
- Nothing guarantees 2,000 views. The levers are the Telugu title and thumbnail pairing, the first 15 seconds ("… పండుగలు ఇవే"), a Part 2 Short in the
  festival / how-it's-made feed, and removing the 100-likes unlock before publishing.
