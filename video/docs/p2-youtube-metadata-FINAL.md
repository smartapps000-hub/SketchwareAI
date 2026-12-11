# Part 2 (Jul–Dec 2027) – YouTube metadata FINAL (research + packaging)

Status: **written 11 Dec 2026 by an Opus subagent; nothing applied.** No upload, no `vidiq_update_video`, no YouTube write. The upload script reads `p2-youtube-metadata-FINAL.json` (same text as section 6).
No password appears here (Rule B). Brand "AiTechApp" (K3). Download = the direct GitHub Release link only (K6). vidIQ credits used: **100** (851 → 751).

## A. Part 1 plateau audit (`O4ixLYN2Bsk`, public 7 Dec 12:00 UTC, 5:20)

### What the data says (vidIQ + YouTube Analytics via vidIQ; Analytics rows only cover 7–8 Dec: YouTube's 2–3 day lag)

Views curve (vidIQ hourly snapshots): 6 (+17 min) → 137 (16:38 UTC, 7 Dec) → 262 (19:32) → **flat 0 VPH 20:35–23:00** → 309 → 467 (8 Dec 06:39) → 656 (8 Dec 16:08) → 706 (9 Dec 01:24) → 784 (10 Dec 00:39) → 815 (11 Dec 02:23, still 815 at 08:12). The rises come in steps (+118 in one hour at 18:42, +63 at 03:39, +81 at 16:08 on 8 Dec), each followed by hours of zero: the shape of link drops into groups, not of a recommendation curve. Since 9 Dec it runs at 0–20 views a day.

Traffic sources, 7–8 Dec (views / engaged views / avg view duration):

| Source | Views | Engaged | Avg dur. | Note |
|---|---|---|---|---|
| SUBSCRIBER (home / subscriptions feed of subscribers) | 522 | **128** | 79 s | 378 on day 1, 144 on day 2 |
| EXT_URL | 125 | 125 | 91 s | WhatsApp 99, WhatsApp Business 19, com.whatsapp 3, whatsapp.w4b 1, Creator Studio 1, other 1 |
| YT_SEARCH | 27 | **5** | 18 s | only one term reported: "2027 telugu" (1 view) |
| NO_LINK_OTHER | 22 | 22 | 105 s | direct / pasted link |
| RELATED_VIDEO (suggested) | 20 | 19 | 78 s | 4 on day 1, 16 on day 2 |
| NOTIFICATION 7 · YT_CHANNEL 7 · YT_OTHER_PAGE 6 · PLAYLIST 3 · HASHTAGS 1 | | | | |

Audience retention (YouTube's curve for 7–11 Dec, 100 points): 94 % at 1 % → 74 % at 4 % (13 s) → **48 % at 10 % (32 s)** → 40 % at 20 % (64 s) → bumps back to 48 % at 23 % (74 s) → 36 % at 30 % → 26 % at 50 % → 19 % at 70 % → 9 % at the end. Average view ≈ 24.7 % (79 s of 320 s). The bumps sit on the password cards of `plpTimeline.json`: card 1A `pw1a` 72.4–77.0 s (23 % = 74 s) and card 1B `pw1b` 100.7–104.4 s (31–33 %): viewers scrub to the cards.

**Not knowable from vidIQ here:** impressions and impression click-through rate (thumbnail CTR), browse-feed impressions, unique viewers, and the per-source retention split. `vidiq_channel_analytics_extended` (thumbnail_ctr) answered `extension_not_connected`: it needs the vidIQ browser extension signed in to the channel's Google account. **Ask the owner for two Studio exports:** (1) Analytics → Reach → "Impressions and how they led to watch time" + Traffic source: types, last 7 days, for `O4ixLYN2Bsk`; (2) Analytics → Engagement → Audience retention (download). No number below is invented; the causes are inferences from the tables above.

### Most likely causes, ranked

1. **The views were pushed, not pulled, and the push ran out.** For: 647 of 740 analysed views (87 %) came from the subscriber feed and WhatsApp; search gave 27, suggested 20. The step-then-zero curve matches link drops. Against: day 2 suggested rose from 4 to 16, so YouTube did test it a little. → Without a search or suggested engine, a calendar video stops when sharing stops.
2. **The subscriber feed was the wrong audience, so YouTube got a "not interested" signal.** For: only 128 of 522 subscriber-feed views (24.5 %) were engaged views (since Aug 2026 a view counts from the first frame, so feed autoplay inflates views); the channel was built on Telugu font Shorts and font tutorials, whose viewers are not shop-calendar printers. Against: no CTR / impressions to confirm (Studio only). → Part 2 must earn its first impressions from people who search calendar terms, and the first 15 s must tell a cold viewer this is for them.
3. **The title is written for PixelLab insiders, while the 2027 calendar demand is festival dates in Telugu.** For: the competitor scan (B) — every Telugu "2027 calendar" video with more than 100K views since November names festivals and months (2027 పండుగలు, January 2027 festivals, Bhogi, Sankranti) and most are 6–75 s Shorts; the PLP / CDR calendar-file niche tops out at 1.7K views (Part 1, 818 views, is already the top PLP result in that window). "Editable PixelLab (.plp) Tutorial" matched one search term. Against: festival-name titles scored lower in vidIQ for our channel (86 / 83 vs 91), so the fix goes in the description, tags, Telugu words and the thumbnail, not by turning the title into a festival list.
4. **The opening loses half of the cold viewers in 32 s.** For: 48 % left by 10 %; search viewers stayed 18 s on average. Against: 40–48 % holding to 74 s is normal for a 5-minute tutorial; part of the drop is password-seekers scrubbing. → Show a finished July–December sheet with a shop name in the first 3 s and say what the viewer gets before any welcome.
5. **The password-card design invites scrubbing**, which shortens real watch time (the 23 % and 31 % bumps). Keep the two-part cards, but make the reason to watch the next 30 s explicit (each card is followed by a step the viewer needs).

### Concrete fixes for Part 2
- **Title:** keep the subject + year first ("Telugu Calendar 2027 Part 2 (July–December)"), 91 in vidIQ; festival names go into line 2 of the description, the tags and the Telugu thumbnail line.
- **Thumbnail:** one finished July–December sheet with a visible shop name (the product as proof), Telugu "తెలుగు క్యాలెండర్ 2027" big, one yellow hook "JUL–DEC FREE"; readable at 160×90; no PixelLab interface clutter.
- **First 15 s:** finished sheet + shop name + "July to December, free, edit on your phone" before the welcome clip (already the `p2-hook` beat: keep it, do not let it grow past 16 s).
- **Description:** two keyword lines that name the months and the big Jul–Dec festivals that are really on the sheets (Vinayaka Chavithi 4 Sep, Vijayadashami 9 Oct, Deepavali 29 Oct, Karthika Pournami 14 Nov, Christmas 25 Dec, per `part2-festival-dates-check.md`), Telugu-script search phrases, and the direct link high up.
- **Distribution (owner's hands):** share Part 2 in calendar-printer / DTP groups rather than font groups; a 30–45 s vertical Short cut from the hook pointing to the long video catches the Shorts demand seen in B; add both parts to the 2027-2028 playlist (Rule G).

## B. Telugu 2027 calendar videos around 6–11 Dec 2026

Views as read 11 Dec (vidIQ search / video metadata); views per day = views ÷ days since publish (rounded). VPH = vidIQ's latest views-per-hour where given. Only vidIQ data; youtube.com was not opened.

| # | Title (short) | Channel | Published | Views | Views/day | Length | Hook | Why it is likely recommended |
|---|---|---|---|---|---|---|---|---|
| 1 | 2027 జనవరి నెలలో వచ్చే ముఖ్యమైన పండుగలు తేదీలు (`H10HbX610WE`) | Sivasupriya vlogs (176K) | 8 Dec | 247,814 | ≈ 82,600 (VPH 3,349) | 1:15 Short | month + "important festivals + dates" in Telugu script | Shorts feed; everyday-use question (when is Bhogi?) for every Telugu family; Telugu script |
| 2 | 2027లో వచ్చే పండుగలు (`T1MAuKaUQa4`) | CRAZYBROTHERSLOVE (15.5K) | 5 Dec (evening IST) | 129,309 | ≈ 21,500 (VPH 944) | 0:14 Short | "festivals coming in 2027" | same need, 14 s, loopable |
| 3 | 2027 పండుగల క్యాలెండర్ (`dPHFKa1mHa8`) | Amira (1.65K) | 8 Nov | 985,999 | ≈ 29,900 | 0:15 Short | "2027 festival calendar" | 262× outlier from a tiny channel: topic, not the channel, carries it |
| 4 | 2027 సంవత్సర పండుగలు – తేదీలతో కూడిన పూర్తి క్యాలెండర్ (`mj0LcRoVTCk`) | mana Divya kathalu (2.2K) | 26 Nov | 664,976 | ≈ 44,300 | 0:15 Short | "full calendar with dates" | 417× outlier; devotional framing |
| 5 | 2027 క్యాలెండర్ వచ్చేసింది..తెలుగు పండుగలు సెలవు రోజులు పూర్తి list (`SZeCo9tWX9E`) | Eekshupuri stories (27.7K) | 20 Nov | 320,872 | ≈ 15,300 | 2:49 | "the 2027 calendar has arrived" + full holiday list | 105× outlier; "has arrived" newness + list promise; only long-ish one in the top group |
| 6 | January 2027 Calendar \| January 2027 Festivals \| January 2027 telugu calendar \| Bhogi \| Sankranti2027 (`9niJUgnG0Qo`) | SWARNA'S SWEET HOME (107K) | 7 Dec | 5,283 | ≈ 1,320 (VPH 54) | 10:05 | month + festival names stacked with pipes | the only long-form Telugu month calendar in the window; search-style title |
| 7 | 2027 Daily Calendar Available ☺️ (`zixx7EcZlFc`) | kuttysabi Photography (10.7K) | 5 Dec | 432,539 | ≈ 72,100 (VPH 1,535) | 0:15 Short | a finished physical calendar product shown | product reveal; 2 % likes; photography-shop audience close to ours |
| 8 | 2027 Calendar Cdr File Free Download (`3uxHe07774M`) | Sw Graphics Design (789) | 18 Nov | 920 | ≈ 40 | 29:29 | "free download" + password shown in 2 parts in the video | the closest format to ours (file + two-part password); 52 comments = password questions |
| 9 | Marathi Calendar 2027 PLP File … Only ₹99 (`K5QBo6_4U8I`) | Visual Art Graphics (36.8K) | 5 Dec | 174 | ≈ 29 | 1:30 | PLP file, paid | same file niche, other language: the PLP niche is small everywhere |
| 10 | Part 1 for comparison (`O4ixLYN2Bsk`) | AiTechApp (1.76K) | 7 Dec | 818 | ≈ 205 | 5:20 | English "Editable PixelLab (.plp) Tutorial" | top PLP-calendar result in the window |

### Patterns that win (and what we copy honestly)
1. **Telugu script + the year first** ("2027 పండుగలు", "2027 క్యాలెండర్") in the title or first line: every 100K+ Telugu video does it. → Telugu line on the thumbnail and Telugu search phrases in the description and the pinned comment; the title stays English (scored best for our channel).
2. **Months and festival names as the payoff** (January, Bhogi, Sankranti): concrete dates people need. → Our Jul–Dec festivals that are really on the sheets go in description line 2 and the tags.
3. **"Has arrived / available" newness** (వచ్చేసింది, "Available"). → "Part 2 is here" energy in the hook and the Community post; not in the title (it would push the subject past 40 characters).
4. **Show the finished product** (kuttysabi's physical calendar, 2 % likes). → Thumbnail = a finished sheet with a shop name, not an app screen.
5. **Shorts carry the topic** (the top 7 are 6–75 s). → A Part 2 Short (Rule H `/yt-shorts`, Jai Hind sting) pointing to the long video is the main lever for Shorts-feed reach; long-form search / suggested comes from the description and tags.
What we do not copy: 30–60 stuffed hashtags in the title (spam signal), AI-labelled festival lists, paid files, clickbait claims.

## C. Title choice

| Title | Chars | vidIQ (11 Dec, channel-aware) |
|---|---|---|
| **Telugu Calendar 2027 Part 2 (July–December) \| Free PLP Files for PixelLab in Mobile** | 83 | **91** (chosen; same as the draft, re-scored today) |
| Telugu Calendar 2027 July–December \| Dasara, Deepavali, Christmas \| Free PixelLab PLP | 85 | 86 (alternative 1: festival pattern) |
| 2027 Telugu Calendar Jul–Dec \| Vinayaka Chavithi to Christmas \| Free PixelLab PLP | 81 | 83 (alternative 2) |
| Telugu Calendar 2027 July–December \| Free PixelLab PLP + 4K PNG \| Add Your Shop Name | 84 | 82 |
| Telugu Calendar 2027 Part 2 (July–December) \| Free PixelLab PLP Files + 4K PNG in Mobile | 89 | 88 (over 85: rejected) |

No variant beat the draft's 91, so the draft title stays; the festival evidence from B goes into the description, tags and thumbnail instead. Subject and year sit in the first 20 characters.

## D. Thumbnail brief (nobody builds it now; Clean High-CTR override + Rule F)

- Canvas 1280×720, neutral white / light-grey studio backdrop, crisp white light, soft drop shadows; no warm cast, no neon, no stroke, no bevel.
- Left zone x 6–50 %, everything left-aligned at x = 6 %: row 1 "2027" (y 18–36 %); row 2 Telugu "తెలుగు క్యాలెండర్ పార్ట్ 2" (y 39–57 %, correct conjuncts, checked zoomed); row 3 the ONE hook in a solid #FFE600 rectangle with #000000 bold text: **JUL–DEC FREE** (y 63–79 %). Nothing else boxed.
- Right zone x 52–96 %: a fanned stack of the real July–December sheets, front sheet October or December (Deepavali / Christmas visible), with a sample shop-name strip filled in (the proof from B pattern 4); the two flat translucent PixelLab icons fall behind the stack (Rule F), channel logo top-left.
- QA: `qa_part2.py`, readable at 160×90, exactly one yellow hook; score with `vidiq_score_thumbnail` before setting it.
- Pairing with the title: the title says "Part 2 (July–December) … Free PLP", the thumbnail says it in Telugu and shows the product; the hook repeats only the two facts that decide the click (months + free).

## E. Notes and decisions for the owner
- **100-likes line**: included as asked (warm, no date, no other promise). The password-free ZIP does not exist yet; YouTube's spam policy covers "incentivised engagement" — keep the wording as a thank-you, and make the file real when the count is reached.
- **A4 / next video**: removed everywhere (description, chapters). The 4:12 chapter is "The important thing at the end".
- **Festival names** in the description are only those on the sheets per `part2-festival-dates-check.md`; the Krishnashtami variants are not named.
- Chapter starts re-checked against `video/src/data/p2MasterClock.json` (300.0 s): 0:00 `p2-hook` 0.000, 0:16 face 16.100, 0:39 `p2-showcase` 39.590, 1:01 `p2-tour` 61.261, 1:13 `p2-pw1` 73.491, 1:25 `p2-edit-base` 85.159, 2:13 `p2-pw2` 133.506, 2:30 `p2-edit-communities` 150.038, 3:38 `p2-download-mid` 218.180, 4:12 `p2-ending` 252.886; shortest chapter 11.7 s. A new voice or cut moves them: re-derive.
- Font-video titles re-fetched 11 Dec: `ahw40OWwAUY` is now "Can ANU FONTS Really Change Your Telugu Design Game Forever? | Anu subhakankshalu ONE Font" (the draft had the shorter old title).
- Description 4490 characters (limit 4,900); tags 21 tags, 471 counted YouTube's way (limit 500); 5 hashtags at the end, no channel name next to a year.
- Regex checks run on title, description and tags: no "tinyurl", "is.gd", "raw.githubusercontent", "A4", "AI Tech", "next video", "password is/:", "aitechapp.in", "2028", no channel-name-plus-year; the only 8+ character lower-case tokens are ordinary words, URL parts, the phone number and the e-mail user.
- Ask the owner for the two Studio exports (section A) before judging Part 2's packaging after launch.

## F. Final text

**Title:** Telugu Calendar 2027 Part 2 (July–December) | Free PLP Files for PixelLab in Mobile

**Thumbnail hook:** JUL–DEC FREE

**Description:**
```
Telugu Calendar 2027 Part 2 – July to December 2027 – as free, fully editable PixelLab PLP files plus print-ready 4K PNG sheets: Telugu panchangam details, festival names and gold emboss frames on every month.
Vinayaka Chavithi, Dasara (Vijayadashami), Deepavali, Karthika Pournami and Christmas are already on the sheets. Add your shop name, phone number and logo in PixelLab on your phone, then print, publish or sell it – for shops, temples, churches and mosques.

🔗 DOWNLOAD (one tap) – Part 2 · Jul–Dec · PLP + 4K PNG ZIP (63.7 MB):
https://github.com/smartapps000-hub/aitechapp-calendars/releases/download/2027-part2/2027-Telugu-Calendar-Part2-Jul-Dec.zip
📂 Inside: 6 editable PixelLab .plp calendar files + 6 print-ready 4K PNG sheets (2880×3840 px, sRGB, 300 DPI), July–December 2027
🔑 Both parts of the password are shown on screen in this video – watch it, note both parts and enter them joined.

📅 Part 1 (January–June 2027) video: https://youtu.be/O4ixLYN2Bsk
Part 1 · Jan–Jun ZIP (65.7 MB): https://github.com/smartapps000-hub/aitechapp-calendars/releases/download/2027-part1/2027-Telugu-Calendar-Part1-Jan-Jun.zip

❤️ Thank you for every like! Once this video reaches 100 likes, a password-free ZIP link will be unlocked right here in the description.

📲 HOW TO USE (on your phone)
1. Tap the download link above and save the ZIP.
2. Open ZArchiver → long-press the ZIP → Extract here → enter the two password parts from the video, joined together.
3. Open PixelLab → three dots (top right) → Open .plp file.
4. Type your shop name in the header layer (size 40), phone number and address in the sub-header (size 25, centre align), then unhide the logo layer and place your logo without background in the 130×84 frame. Keep the date grid locked so the print margins stay correct.
5. Festival rows are unlocked: type your own dates and names (size 25) for a shop, temple, church or mosque edition.
6. Save image → PNG → Ultra for a 4K print. No time to edit? Print the ready-made 4K PNG from the ZIP.

✍️ LOVE ANU FONTS / TELUGU FONTS?
Every text layer stays editable, so you can restyle the shop name and festival text with your own Anu Fonts or Telugu fonts. This video does not show font installation – the step-by-step font videos are linked just below.

📚 Step-by-Step Telugu Fonts for This Calendar
• The Best Free Telugu Fonts for PixelLab | anu fonts mobile: https://youtu.be/4FAnS3Hv92g
• Anu fonts 6.0 | how to download install pixellab anu fonts: https://youtu.be/66st2ex0R9k
• Can ANU FONTS Really Change Your Telugu Design Game Forever? | Anu subhakankshalu ONE Font: https://youtu.be/ahw40OWwAUY

✅ FREE TO USE – THE RULES
• Local shops, businesses and individuals may print, publish and sell calendars made from these files under their own shop name and logo. Keeping the @aitechapp footer credit is appreciated.
• Creators and YouTubers who share or feature these files must credit @aitechapp (AiTechApp) and link this video, so viewers download from its description.
• Re-uploading or reselling the raw ZIP, PLP or PNG files is not allowed.

Chapters
0:00 Your own 2027 Telugu calendar on your phone
0:16 Welcome – Part 2, July to December
0:39 One calendar for shops, temples, churches, mosques
1:01 Zoomed 4K detail tour
1:13 Password part 1 on screen
1:25 Shop name, phone number and logo in PixelLab
2:13 Password part 2 on screen
2:30 Christian and Muslim editions + save 4K PNG
3:38 Download links, free-use rules and the 100-likes gift
4:12 The important thing at the end

🔎 Popular on this channel: Telugu fonts free download · Anu Fonts Telugu free download · Telugu fonts · how to download Telugu fonts · Telugu fonts for PixelLab · Anu Fonts in mobile · PixelLab Telugu fonts download · how to add Telugu fonts in PixelLab · PixelLab editing

Related searches: Telugu calendar 2027 · 2027 Telugu calendar · 2027 calendar · calendar 2027 · 2027 Telugu festivals · 2027 పండుగలు · తెలుగు క్యాలెండర్ 2027 · Telugu panchangam 2027 · Telugu festival calendar · calendar design in PixelLab · PLP file for PixelLab · PixelLab PLP file free download · how to edit PLP file · calendar design in mobile

📞 CONTACT & LINKS
💬 WhatsApp: 7702570900 · https://wa.me/message/BIR5U72XZA4NF1
✉️ Mail: aitechapps4@gmail.com
▶️ YouTube channel: https://www.youtube.com/@AiTechApp?sub_confirmation=1
📢 WhatsApp channel (app and font downloads): https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E

#TeluguCalendar2027 #PixelLab #PLPFile #CalendarDesign #TeluguPanchangam
```

**Tags:**
```
Telugu calendar 2027, 2027 Telugu calendar, 2027 calendar, calendar 2027, Telugu calendar, 2027 Telugu festivals, Telugu festival calendar, Telugu panchangam 2027, PLP file for PixelLab, PixelLab PLP file free download, calendar design in PixelLab, PixelLab calendar design, editable calendar PLP, how to edit PLP file, calendar design, calendar design tutorial, calendar design in mobile, PixelLab tutorial Telugu, PixelLab editing, PixelLab, AiTechApp
```

**Hashtags (already the last line of the description):** #TeluguCalendar2027 #PixelLab #PLPFile #CalendarDesign #TeluguPanchangam
