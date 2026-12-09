# Hook library (reusable hook bank for @aitechapp calendar, PLP / PSD and font videos)

Created 9 Dec 2026 on the owner's directive ("rebuild hooks using top Indian calendar video benchmarks"). Referenced from
`VIDEO_PIPELINE_ROADMAP.md`. Every template uses the three placeholders the owner named:

| Placeholder | Fill with | Example |
|---|---|---|
| `[TOPIC]` | what the video is about (Telugu noun) | `తెలుగు క్యాలెండర్`, `పంచాంగం క్యాలెండర్`, `ANU ఫాంట్స్` |
| `[FILE_TYPE: PLP/PSD/Font]` | the file type the ZIP / download really holds | `PLP`, `PSD`, `Font` |
| `[YEAR]` | the calendar year | `2027` |

**Rules that win over any template** (Rules A-M in `CLAUDE.md` section 14, design-skill 00 / 0b, `yt-script` / `yt-package`):
1. **Never claim what the download does not hold.** The Part 1 / Part 2 ZIPs hold PLP + 4K PNG: **no PSD, no CDR, no font files**. Write
   `[FILE_TYPE: PLP]` there; `PSD` and `Font` are for packs that really contain them.
2. **"Free" belongs to the files**, not to printing (paper, ink and a print shop cost money). Say "100% ఫ్రీ ఫైల్స్", never "free printing".
3. **No earnings promise** ("income", "lakhs", "guaranteed"). A shop owner may print and sell calendars (his own credit wording, Rule K1); nothing else is promised.
4. **A hook opens one question and the same beat pays it**: every open loop below names the beat that closes it. No loop is left open at the end of a video except the one explicit
   "next video" line (`p2-more`).
5. **First 15 s**: confirm the click, open a question, prove the payoff on screen. No channel intro, no subscribe pitch before 0:45 (Rule H). The face-clip welcome stays at about 0:16 (Rule K3).
6. **No like-gating of the download** ("100 likes and I upload the update" was in `bJINWrq5MU0`, 2026). The Part 2 welcome says the download has nothing to do with likes.
7. The password is never spoken, hinted or written here (Rule B). Mid-roll lines may say *that* it is on screen, never what it is.
8. Brand spelling "ఏఐటెక్ యాప్ / AiTechApp" (no trailing s, Rule K3). Jai Hind sting is the last beat of every video (design-skill 00).
9. The Telugu below is my draft for the owner to read aloud and correct; no Telugu reader has checked it.

## 1. What the research read (9 Dec 2026, vidIQ, India, search by views)

Honest coverage first. vidIQ's search answered the English / Latin-script queries and returned **nothing** for the Hindi (Devanagari, Hinglish) and Telugu-script
queries, so the language mix below is what surfaced, not a planned sample. Two full transcripts were read; the rest is titles and descriptions only (marked).

| Video | Channel (subs) | Views | How read | What it shows |
|---|---|---|---|---|
| `wSqnHAjERvs` Free 2026 Calendar PSD Download & Add Calendar… (Hindi, 7:35) | DG Pik (24.1k) | 7.0k, outlier 8.6 | **full transcript** | result first, whole promise in one breath, "don't miss a second", mid-roll "free, no password, go download now", seller upsell at 3:30, signature sign-off |
| `bJINWrq5MU0` Make Your Own 2026 Calendar with PixelLab (Telugu, 4:00) | @aitechapp (own) | - | **full transcript** | no hook: the first sentence starts mid-thought; the topic sentence is at 0:17; closing = open loop to a from-scratch video + "100 likes" gate + Jai Hind |
| `hRiCnJYEZJA` Don't Buy a Calendar! Make Your Own 2027 Calendar… Free & Easy (6:17) | Rj Album Design (6.5k) | 16.7k, outlier 2.0, 8.2 views/h | title + description (transcript unreadable: caption language mix-up) | negative command + DIY + "free & easy"; 12 months, print-ready, free PSD |
| `eX6u9hVmtOE` 2027 telugu panchangam calendar 12pages psd open files (Telugu, 51 s) | Hari Photography (4.9k) | 49.5k, 47 views/h | title + description only | product-opened-in-the-title, a 51 s showcase, a phone number as the call to action |
| `FtPtyVXuKKc` Desain Kalender 2027 … Free CDR CorelDRAW (15:16, Indonesian) | Nur Designs (10.1k) | 27.8k, 111 comments, outlier 2.8 | title + description | CorelDRAW file; **the password is 7 characters shown in a corner of the video** (the same on-screen mechanic as ours) |
| `9vakEKIgcfQ` calendar 2026 psd free download (Tamil, 4:40) | Zha digital tamizh (40.5k) | 13.5k | description | password "in 3 places", "watch the full video" |
| `ruTN7JORmcw` 2026 Daily Calendar Design PSD (Tamil, 7:09) | Sri Talks (3.0k) | 5.7k, outlier 6.1 | description | password rule "watch the full video", file size and format spelled out |
| `tNHULHwF7Do` Canva-வில் 2027 Calendar உருவாக்குவது எப்படி (Tamil, 4:15) | Tamil Graphics Learning (70) | 557, outlier 20.6 | description | the pull is a **service angle**: logo + business details on the calendar, offered to local clients |
| `o7Eq_Yo0qOE` 2026 Calendar PLP Design Bangla (4:41) | AJJ Tech (1.6k) | 2.0k | description | "learn graphic design or earn from calendar design", PLP unzip / download problem videos linked |
| `ekFfayw4W7c` How to Make a 2027 Calendar in Canva (3:24) | Bellatiki (49) | 938 | description | step chapters with timestamps (Log in → Open template → Change fonts → Add artwork) |
| `1BVscev9dRo`, `5ZOWPMHY_QA`, `IzHnjV3wuqE` | Hari Photography, Choice Your Graphics, Shobuj | 7.8k / 39.4k / 42.8k | titles | 28-50 s showcases and an 18-minute Photoshop walk-through both pull views |

What cannot be concluded: views and outlier scores are correlations, not proof of why a hook worked; most channels sell or link the files in the description, so nothing here says
which opening line made a video work. No Indian-language **CorelDRAW** tutorial surfaced in the top results by views (the CorelDRAW hits were Indonesian). Use the formulas as
starting points and read the viewer's retention curve (`yt-retention`) once Part 2 has real data.

## 2. Opening hooks (the first 15 s; one is chosen per video, never stacked beyond two)

Each entry: formula, evidence, Telugu template, English line (for `hookscore.py`, which reads English), the beat that pays it, the on-screen proof.

**O1. Brand-name hook (owner's line A)**: `Want [YEAR] [TOPIC] with your name and logo?`
- Telugu: `మీ పేరు మీద, మీ బ్రాండింగ్ లోగోతో [YEAR] కస్టమ్ [TOPIC] క్రియేట్ చేసుకోవాలనుకుంటున్నారా? అయితే ఈ వీడియో మీకోసమే!`
- English: "Want a custom 2027 calendar with your own name and your own brand logo? Then this video is for you." `hookscore.py` 46 WEAK: it answers itself ("this video is for you"), the
  weakest property is curiosity. Kept as the owner's line; pair it with O2 (below) which carries the open question.
- Evidence: the shop / business / local-client angle recurs (Tamil Graphics Learning, AJJ Tech). Paid by: the shop-name strip swap on screen at 0:02-0:08 (`p2-hook`).

**O2. The "do you know how" question (owner's line B)**: `Do you know how to edit a premium free [FILE_TYPE: PLP/PSD/Font] file on your phone and print it?`
- Telugu (calendar): `మొబైల్‌లోనే 100% ఫ్రీ ప్రీమియం [FILE_TYPE: PLP/PSD/Font] ఫైల్ ని పిక్సెల్ ల్యాబ్ లో ఎడిట్ చేసి ప్రింట్ తీసుకోవడం ఎలాగో తెలుసా?`
- English: "Do you know how to edit a premium 100% free PLP file in PixelLab on your phone and print it?" `hookscore.py` 57 WORKABLE (the best of six variants tried; "The Question" formula).
- The owner's original said "100% ఉచితంగా ప్రింట్ తీసుకోవడం" (free printing) and "PLP / PSD". Two truthful edits: the **free** sits on the file, and **PLP** only (Part 2 holds no PSD). He decides.
- Paid by: the rest of the video (download → open → edit → save 4K PNG). Variant for font packs: replace `ప్రింట్ తీసుకోవడం` by `మీ డిజైన్ లో వాడటం`.

**O3. Pain hook (the old `p2-hook`)**: `Tired of redesigning [TOPIC] from scratch every year?`
- Telugu: `ప్రతి సంవత్సరం [TOPIC] ని మళ్ళీ మొదటి నుంచి డిజైన్ చేసి విసిగిపోయారా?`
- English: "Stop redesigning your calendar from scratch every year." `hookscore.py` 42 WEAK (no number, no payoff). Use only if followed by a proof line within 4 s.

**O4. "Don't buy it, make it" (negative command + DIY)**: evidence `hRiCnJYEZJA` (outlier 2.0 on a 6.5k channel).
- Telugu: `[TOPIC] కొనకండి! [YEAR] [TOPIC] ని మీరే మొబైల్ లో చేసుకోండి, [FILE_TYPE: PLP/PSD/Font] ఫైల్స్ ఫ్రీ.`
- English: "Don't buy a calendar. Edit a free 2027 PLP file on your phone and print it with your own shop name." `hookscore.py` 45 WEAK, but the title form is proven; use as a title / thumbnail hook (the
  Clean High-CTR thumbnail keeps ONE highlighted phrase) before using it spoken.

**O5. Result-first promise stack (DG Pik)**: the whole outcome in one breath, then "don't miss a second".
- Telugu: `ఇదిగో [YEAR] [TOPIC] [FILE_TYPE: PLP/PSD/Font] ఫైల్స్, ఫుల్లీ ఎడిటబుల్. డౌన్లోడ్ నుంచి ఎడిట్, ప్రింట్ వరకు అంతా ఈ వీడియోలోనే చూపిస్తా. ఒక్క సెకను కూడా మిస్ అవ్వకండి.`
- English: "This 2027 Telugu calendar is 100% print ready: free PLP files you edit in PixelLab on your phone, from download to print, all in this video." `hookscore.py` 47 WEAK (specific, but no question).
- Best after a 3-second visual proof; weakest alone.

**O6. Product opened in 3 s (Hari Photography, 51 s showcase, 49.5k views)**: the first frame is the finished sheet, no title card, no voice for 1.5 s. Not a line, a rule: **the first sound
is the product on screen, then the question.** (`p2-hook` opens on the December sheet.)

**O7. Local-client / service angle (Tamil Graphics Learning, AJJ Tech)**: for shop owners and DTP centres.
- Telugu: `మీ కస్టమర్ల పేరు, లోగోతో [YEAR] [TOPIC] చేసి ఇచ్చేయొచ్చు, అది కూడా మొబైల్ లోనే.` (no income number, Rule 3)
- Use in the pinned comment / description before using it spoken.

Recommended pairing for calendar videos: **O6 visual → O1 → O2** (Part 2's `p2-hook`), with O4 as the title / thumbnail hook and O5 in the description's first two lines.

## 3. Mid-roll retention hooks (short, 3-8 s, placed where the curve usually dips)

A mid-roll hook is one line that names what is coming within the next 20 s and is then paid by the very next lines.

| ID | Where | Telugu | Pays in |
|---|---|---|---|
| **M1** (shape: "this ONE thing fits three people") | `p2-time`, first line | `ఈ ఒక్క షీట్ షాప్ కి, గుడికి, చర్చికి ముగ్గురికీ ఎలా సరిపోతుందో చూడండి.` | the three-strip callout (shop · temple · church) in the same beat |
| **M2** (shape: "don't be scared of the big number") | `p2-layers`, first line | `లేయర్స్ చూసి భయపడకండి!` | "about 300 layers, only four to change" in the next line |
| **M3** (shape: "no time? then…") | `p2-fourk`, first line | `ఎడిట్ చేసే టైమ్ కూడా లేదా? అయితే ఇది చూడండి.` | the ready 4K PNG ("print without editing") in the next line |
| M4 (the password cards) | before a card | `పాస్‌వర్డ్ భాగం స్క్రీన్ మీద కనిపిస్తుంది, పాజ్ చేసి నోట్ చేసుకోండి.` | the card (already in `p2-pw2a` / `p2-pw2b`) |
| M5 (the loop that makes people finish) | around 60 % | `చివర్లో ఒక ముఖ్యమైన విషయం ఉంది, ఈ వీడియో మిస్ అవ్వకండి.` | only when the "creators must credit" line really sits there (`p2-commercial`) |

Evidence: the password-in-the-video mechanic is the common retention device in this niche (Nur Designs, Zha digital tamizh, Sri Talks: "watch the full video for the password"); DG Pik's
mid-roll "free, no password, go and download it now" works against it, which is why ours says the files are free **and** that the password is on screen.

## 4. Closing hooks

| ID | Telugu | Notes |
|---|---|---|
| **C1** next-video loop | `ఇంట్లో A4 ప్రింటర్ తో క్యాలెండర్ ఎలా చేసుకోవాలో నెక్స్ట్ వీడియోలో చెప్తా.` (`p2-more`, kept) | promised in Part 1 and Part 2; the tutorial itself is not in this video (Rule K2) |
| **C2** one question for the comments | `మీ షాప్ పేరు ఏంటి? కామెంట్ చేయండి.` | same question as the pinned comment (Rule G); never a gate |
| **C3** sign-off | `ఈ వీడియోకి ఇంతే ఫ్రెండ్స్. లైక్ షేర్ సబ్స్క్రైబ్ అసలు మర్చిపోవద్దు.` (`p2-cta`, kept) | the three asks stay (Rule K3) |
| **C4** last beat | `జై హింద్, జై భారత్` sting (his own recording) | always last |

## 5. Callout pulse ring (design spec; nothing is built or rendered)

Dual-ring "mic pulse" around a callout chip (`100% FREE FILES`, `మొబైల్‌లోనే ఎడిట్ & ప్రింట్`, `మీ బ్రాండింగ్ లోగోతో`):
- the chip itself: ink `#111114` on `#FFC247`, one line, whole at 360 dp (`F` fonts from `tokens.ts`), Telugu in a Telugu font;
- two concentric rounded-rectangle outlines behind the chip, stroke 3 px `#FF7900` → `#FFC247`, first ring at the stressed word's frame, the second **0.25 s** later, each 0.9 s,
  scale 1.0 → 1.9, opacity 0.55 → 0, the elevator-door ease from `springs.ts`; they never cross the safe margins or the corner logos;
- one pulse per callout (no looping), no sound effect under the voice (`--sfx-cap` stays on);
- timing comes from the measured voice track (Rule H), not from the plan below.

## 6. Pronunciation map for text-to-speech (Google AI Studio `Charon`; used by `part2-tts-charon.md`)

| Written | Say it as (Telugu spelling) |
|---|---|
| 2027 | రెండు వేల ఇరవై ఏడు |
| 100% | హండ్రెడ్ పర్సెంట్ |
| PixelLab | పిక్సెల్ ల్యాబ్ |
| PLP | పి ఎల్ పి |
| PSD | పి ఎస్ డి |
| 4K PNG | ఫోర్ కే పి ఎన్ జి |
| ZIP | జిప్ |
| @aitechapp | ఎట్ ది రేట్ ఏఐటెక్ యాప్ |
| AiTechApp | ఏఐటెక్ యాప్ |
| A4 | ఏ ఫోర్ |
| AP / TS | ఏ పి / టి ఎస్ |
| 63.7 MB / 60.8 MB | అరవై మూడు పాయింట్ ఏడు ఎమ్ బి / అరవై పాయింట్ ఎనిమిది ఎమ్ బి |
| 300 | మూడు వందలు |

## 7. Change log

- 9 Dec 2026: created; two English hooks scored with `hookscore.py`; research notes above; owner's two hook lines used in `part2-script-final.md` (third revision).
- 9 Dec 2026 (evening): the owner's finalized `p2-hook` (one 30-word line: no designers, your name and logo, 2027 premium universal calendar on the phone, 100 % free files) replaced the two-line O1 + O2 version in `part2-script-final.md` (4th revision); O1-O7 stay as the bank.
