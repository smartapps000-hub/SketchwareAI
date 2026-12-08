# Part 2 (Jul-Dec 2027) pre-launch audit and combined decision, 8 Dec 2026

Built for the owner's "launch today" request. It sits before the final script (`part2-script-final.md`). Nothing was rendered, uploaded or
changed on YouTube; `O4ixLYN2Bsk` (title, thumbnail, schedule, description) and `main` are untouched; **no password is in this file** (Rule B).
Every number below was read from a tool result on 7-8 Dec 2026 and is named with its source; where a number could not be read it says so.

## 0. Verdict

**Part 2 cannot be published today.** What exists: the research, this audit, a final-draft Telugu script. What does not exist and cannot be made
by a session alone: his voice (the Telugu is my draft, unchecked by a Telugu reader), the Part 2 timeline variant of `plp-build.py`, the audio and its
gates, the native 4K 60 fps render (about 4x the 1080p time, Rule C), the real password halves, the 6 PLP + 6 4K PNG ZIP, its hosted short link, Rule E / F / G
packaging and a Private upload. One more blocker is his own rule, not tooling: Part 1 has under 24 hours of Studio data, and Part 2 production does not start before that and his word.
A date would be a guess; the order of work is in section 8.

## 1. What this audit rests on, and what it does not

| Source | What was read |
|---|---|
| vidIQ YouTube search (IN) x3 | 15 + 13 + 3 listed videos for Telugu calendar / PixelLab / PLP / 2027 queries |
| vidIQ keyword research (IN) | 31 terms around "2027 telugu calendar" |
| vidIQ outliers, "telugu calendar design", one year | 12 breakout long-form videos |
| vidIQ comments | his `bJINWrq5MU0` (17 threads), a Telugu PixelLab calendar tutorial `U1tTtGK6-Vg` (14), a 2027 calendar file video `FtPtyVXuKKc` (40) |
| vidIQ transcripts | his `ahw40OWwAUY`, `66st2ex0R9k`, `bJINWrq5MU0` (Telugu captions, approximate) |
| The six Jul-Dec PLP files | fonts embedded, text layers, festival table (`part2-script-draft.md` section 1) |
| Web search (US-only, not Google) | festival dates of 2027, and whether Part 1 surfaces in web results |

Not available: **Part 1's own analytics.** The traffic-source report for 7-8 Dec returned no rows (YouTube Analytics lags one to two days), so CTR, retention
and the traffic mix of `O4ixLYN2Bsk` are unknown. Competitor Telugu captions come back auto-detected as Hindi and are unreadable, so competitor hooks are judged
from titles, descriptions, view counts and comments, not from their spoken words. All view counts are snapshots of that moment.

## 2. The niche: hooks, intros, pacing, keywords, presentation

**Who is winning, by what is measurable.**
- Telugu festival-date and calendar **Shorts** carry the big numbers: "karthika masam 2026 starting and ending dates", 19 s, 420,752 views on a 16,000-subscriber channel; a
  Marathi Mahalaxmi calendar 2027 Short, 32 s, 784,697 views; a Telugu "2027 పంచాంగం క్యాలెండర్ PSDs" Short, 50 s, 7,706 views (its description: a WhatsApp number and a Telugu-script title).
  Their hook is the product or the date list itself, with no intro. Shorts do not count toward the 4,000 watch hours; they feed discovery.
- Telugu PixelLab calendar **tutorials** are small and old: Vicky Creations Telugu, "How To Create Telugu Calendar || Calendar Editing || Pixellab Tutorial", 3:33-15:46,
  151-737 views each (2023-2025). Their comments ask for the PLP file, the link or the PNGs (6 of 14 threads on the one read), and are not answered with a file. Part 1 / Part 2 are the only ones in this
  set that ship the PLP.
- The one-year outlier list for "telugu calendar design" is **one channel** (SURESH FANCY & HOMENEEDS, 1.7K subscribers): twelve videos of 2:39-3:14, 1.1K-4.6K views,
  7.7x-422x its own median, 0.5-1.4 % engagement. The sample is thin: it says short, festival-timed videos work for a small channel, not more.
- The only comparable "file behind a password shown in the video" is Nur Designs (Indonesian CorelDRAW 2027 calendar, 15:16, 27,166 views). Its 40 comments are the single best lesson
  for Part 2 (section 4).

**Hooks / intros.** Competitor spoken hooks could not be read (captions unreadable, section 1), so this is judged from titles and descriptions only: titles name the product or the result
("Free CDR template", "Calendar PSDs", "How To Create Telugu Calendar") and the Telugu Short's description leads with what the file is and a WhatsApp number. Nothing here shows how they open. His own openers are on record
(`ahw40OWwAUY`: a question-style promise with "Welcome back to the AI Tech Apps" inside the first 20 s, then the same hook said again after a music sting at 1:12). Part 2 keeps his question formula, proves it in 15 s
with the shop name swapping on the December sheet, and puts the welcome line after the proof (script `p2-hook`, `p2-welcome`).
`hookscore.py` rates the English hook lines 39-55 ("WEAK" to "WORKABLE"): an honest calendar hook has no number and no stakes, so the score is advisory (Rule H).

**Pacing and length.** Outliers are about 3 minutes; Part 1 was 5:19.7; the Part 2 script is about 3:45-4:20 of speech and a realistic 4:45-5:30 cut (runtime table at the end of the script).

**Keywords (vidIQ, country IN, 8 Dec 2026).** "2027 calendar": volume 78, competition 38, overall 72, about 170,510 searches a month, +124.6 %, IN 56 % / BD 13 % / US 8 %.
"2027 telugu calendar": volume 0, competition 31, overall 28, "<750" a month. "telugu calendar 2027": competition 26, overall 30. "telugu calendar design": competition 20, overall 32.
"2027 calendar design": competition 37, overall 25. Every other Telugu month / psd / pdf / cdr term: no measurable volume. Reading: the Telugu terms are **uncontested but too small to
measure**; the big, growing demand is the generic English "2027 calendar". So the title leads with "2027 Telugu Calendar" (keeps series identity and the small exact match), the tag set and
the description's first lines carry "2027 calendar", "calendar design", "PixelLab", "PLP", and one Telugu-script line carries the Telugu-script searches vidIQ cannot see. Rule E (Opus SEO) picks the final tags
at packaging time; no term here is a promise.

**Presentation.** Competitors are screen recordings; ours is code-drawn UI plus the finished sheets. The six Jul-Dec sheets carry the festival art (Vitthala, Lakshmi-Krishna, Ganesha, Durga,
Shiva-Parvati, Vishnu-Lakshmi): the thumbnail and the `p2-fest` beat use that, because the Telugu festival names are what a Telugu viewer scans for.

## 3. Why Part 1 is not in Google Search yet, and what can be done

What was observed: in vidIQ's YouTube search, Part 1 is the first result for "2027 telugu calendar design pixellab" (373 views at that snapshot, 8 Dec 03:43 UTC, about 15.7 hours after it went public).
A US web search of its exact title returned unrelated template sites; that tool is not Google India and proves nothing either way. **Whether Google has indexed the watch page is unverified.**

Likely causes (reasoning, not measurement): the video is hours old, on a 1,760-subscriber channel with no links pointing at it; Google usually lists a new YouTube page only after it crawls it
(days to weeks), and a Telugu / English mixed query has few competing pages, so it should rank once indexed. Within his control and organic:
1. Test on his phone in a few days: Google the exact title and "2027 Telugu calendar PixelLab PLP". If absent after about 10 days, the fixes below matter more.
2. A crawlable page that embeds the video and carries a few words of real text: the ready `aitechapp-2027-telugu-calendar-page.html`. `aitechapp.in` answered HTTP 520 on 7 and 8 Dec: he must restore the origin first.
3. Make the playlist public (Rule G), pin the comment, add the cards: these create internal links YouTube and Google both follow.
4. Upload a corrected Telugu subtitle file in Studio (the auto-caption wrote `aitechapp.in` wrongly): captions are crawled text.
5. One Telugu-script line near the top of the description (a competitor's Telugu-script title draws 7.7K views); keep the English keywords first. Only after his word, and not before the 24 hours of Studio data.
6. Nothing artificial: no view services, no self-view loops, no comment pods.

## 4. What viewers get wrong, and how Part 2 answers it

| Viewer problem | Evidence (source) | Part 2 answer | Status |
|---|---|---|---|
| Password typed wrong: look-alike letters (i, l, 1; c, C; v, V), capitals, "tried 37 times", "file corrupted" | 40 comments on Nur Designs `FtPtyVXuKKc` (competitor) | the Part 2 generator picks 31 look-alike-free lower-case characters (`pw-tool.py gen`); each half sits on its own card for at least 8 s, large type, no sound effect under it; "type exactly as shown, joined, no space"; ZIP size told so a truncated download is noticed; the fixed reply (Rule J) | designed, not yet seen by a viewer. The voice never says "lower case" or a length: that would be a hint (Rule B) |
| "PLP ekkada? link?" | 6 of 17 threads on his `bJINWrq5MU0`; 5 of 14 on a competitor | link sentence in the first 40 s and again at `p2-download`; "no likes needed" | in script |
| Link locked behind likes frustrates | his replies "100 like complete after given Link update"; his own `ahw40OWwAUY` asks 100 likes + 100 comments at 0:39 | Part 2: download never depends on a like (matches Part 1) | in script |
| Missing fonts, broken Telugu | no viewer evidence yet | all six PLPs embed 8 fonts each (`F_tebold`, `F_rahusemi`, `F_serif`, `F_enbold`, `F_te`, `F_en`, `F_cond`, `F_heading`); `data.plab` uses them (`F_rahusemi` 93 times, `F_tebold` 44, `F_serif` 33, `F_enbold` 30). **Not tested on a phone without Anu Fonts installed.** The font line in `p2-layers` is tagged `[VERIFY FIRST]` | needs one phone test |
| Low print resolution / margins | none yet | 6 PNGs of 2880 x 3840, sRGB, 300 DPI tag (about 348 DPI on A4 at full width); no bleed or trim marks: a flex or offset shop may want 3 mm bleed | limit stated, not fixed |
| Which text to replace (shop name, phone, logo) | none yet | `p2-hook` shows the swap; `p2-app` re-teaches it; the "YOUR COMPANY / SHOP NAME HERE (ADVT SPACE)" strip is the one place. A logo layer inside the strip was **not checked** | question 8 |
| "Four password parts" (Part 1, scene w19) | read from Part 1's own timeline, not a viewer | `p2-slots` states: join the two parts shown here; Jan-Jun's ZIP has its own password | `[OWNER PICK]` |
| "Double digits crowd" when building a calendar from scratch | 1 English-language comment on `bJINWrq5MU0` | not in Part 2; his `bJINWrq5MU0` closing promise ("next video: from scratch", behind 100 likes) and Part 1's A4 promise are still open | owner decision |
| Short link shows a preview page | `tinyurl.com/23ema5zj` answered 302 to `tinyurl.com/preview/download/23ema5zj` (a 14,016-byte HTML page) to this session's plain curl on 8 Dec; other tinyurl links redirect straight | test on his phone. If it shows a preview, viewers need one more tap. A changed link needs a new tinyurl and a description edit (his word). Not worked around | open |

## 5. His voice and pace, measured

Three non-Part-1 videos, YouTube's Telugu captions (approximate; counted as whitespace tokens, so compare only against his own numbers):
- `ahw40OWwAUY`: 613 words in 328 s = **112 wpm**; the tutorial part (1:28 to the end) 108 wpm; per 15-20 s stretch the cold open and the asks run 117-180 wpm, the demo stretches 80-135 wpm (he slows down where he points at the screen).
- `66st2ex0R9k`: 689 words in 379 s = **109 wpm**.
- `bJINWrq5MU0` (a live demo with long pauses): 326 words in 249 s = **79 wpm**.

What makes it sound like him, and not like an announcer (from the transcripts): colloquial Telangana endings (ఉంటది, అవుద్ది, దొరుకుద్ది), English tool words as they are, the pointer words (ఇదిగోండి, ఇక్కడ చూడండి, చూసారా,
కదా, ఓకేనా, అన్నమాట), the promise repeated once ("పూర్తిగా చెప్తాను"), one action per sentence, the payoff kept ("లాస్ట్ లో చెప్తాను" then he does). What reads stiff: written-Telugu connectives, long compound sentences, a re-read hook. The final script uses
the first set only and keeps lines to one action. His like / comment target habit (100 + 100) is not in the script. New to `voice.md` (verified in the transcripts today): "ఈరోజు వీడియోలో చూద్దాం" (`66st2ex0R9k`, twice) and his "next video" promise pattern.

## 6. Channel, vidIQ and audience (from the standing record plus today's reads)

Audience 100 % India; 1,760 subscribers; public watch hours 709.8 of 4,000 (8,000 for new applicants from 1 Feb 2027: re-check before quoting). YouTube search brought 37,328 of the last 12 months' views, 25,552
of those from Shorts; end screens 56, cards 37, playlists 223: the funnel (Rule G) is the unused lever. His font tutorials are the proven demand (`4FAnS3Hv92g` 31,463 views, `ahw40OWwAUY` 7,231,
`66st2ex0R9k` 1,175); calendar videos are new (`bJINWrq5MU0` 565, Part 1 373 at the snapshot). Part 2 therefore does two jobs: it serves the 2027 shop season, and it carries viewers to Part 1 and to the font videos.
Bridge to Part 1: a YouTube card at `p2-welcome` (about 0:30) and again at `p2-app` (3:28); Part 2's description opens with the Part 1 link; Part 1's description gets the Part 2 link only on his word (its title,
thumbnail and schedule are never touched). vidIQ credits 1,364 (renewal 12 Dec).

## 7. Editing and audio setup

- Pipeline as Part 1: AI-voice backbone + his own recorded segments and closer, code-drawn app scenes `h1-h6c`, the six sheets, native 3840 x 2160 at 60 fps, -14 LUFS / -1 dBTP, crf 15, no memes, no third-party media.
- **SFXLEVEL (effects at least 6 dB under the voice, never lowered).** Three readings: stem LUFS gap, SFX peak under 0.7 x the voice peak, and the first 400 ms of every cue that starts under speech. Part 1: 17.7 dB overall and
  peak 0.15 x, **but 9 of 485 cues within 6 dB** (worst: a whoosh at 179.6 s, -0.17 dB). Part 2 must pass all three. A per-cue gain cap for cues that start under speech is needed in `plp-audio.py` (an opt-in flag, so Part 1's re-run stays bit-identical); not written yet.
- Password cards: sound never before the visual, 0.3-0.5 s silence before each card, nothing under the voice line, hold at least 8 s, halves read back from the rendered frames (Rule A).
- "జై హింద్, జై భారత్" is the last beat (design-skill 00). Colours, fonts and corner marks follow `styleguide.md`; only our own brands.

## 8. Combined decision

1. **Do not launch today.** Honest earliest sequence, no dates promised: (a) he settles the questions below and reads the Telugu; (b) a session builds the Part 2 timeline and the SFX cap, runs audio + gates;
   (c) the real password halves are generated outside the repository, the render runs at native 4K (long: chunked, resumable); (d) cards read back, ZIP built and checked (Rule I), hosted, short link checked;
   (e) Rule E / F / G packaging, Private upload (or his schedule, at least 12 hours ahead for 4K processing; vidIQ's best window is Monday 17:30-20:30 IST), and a YouTube verification link only if vidIQ asks for it again; (f) Rule D report.
2. **Part 1 stays exactly as published** until about 24 hours of Studio CTR and retention exist and he says so.
3. **Hook:** question first ("how do I print a Telugu calendar for the second half of 2027 without designing it again"), proven by the shop-name swap on the December sheet; the welcome line after the proof.
4. **Title pattern:** "2027 Telugu Calendar – Editable PixelLab (.plp) Tutorial | Part 2 (Jul–Dec)", with Rule E's tags and one Telugu-script line in the description.
5. **Password:** brand-new, shown only on the cards, never spoken character by character, never described.
6. **One idea per beat, 3:45-4:20 of speech, a realistic 4:45-5:30 picture.**

## 9. Decisions only he can make

1. Credit wording (Option 1 or 2 in `part2-script-draft.md` section 7) and whether to forbid re-uploading the files themselves. Nothing is added until he approves.
2. Part 1's A4-at-home promise (and `bJINWrq5MU0`'s from-scratch promise): a segment here (`p2-more`, 13 words), a separate video, or dropped.
3. Keep the welcome line at 0:16? One closing ask or three?
4. Say "Jan-Jun's ZIP has its own password" (answers the "four parts" line) or leave Part 1's line alone?
5. A combined 12-month ZIP: not planned; say if he wants one.
6. Festival dates to check against his panchangam before print: Deepavali (sheet 29 Oct; a general calendar lists 28 Oct for South India), Devutthana Ekadashi (sheet 10 Nov; one source 9 Nov), Saddula Bathukamma (sheet 7 Oct; two sources 30 Sep), Tholi Ekadashi (sheet 14 Jul; I found no source). Vinayaka Chavithi 4 Sep, Dasara 9 Oct, Karthika Pournami 14 Nov match the sources I found. The sheets are his data; I have not changed them.
7. Test `tinyurl.com/23ema5zj` on his phone (preview page?), restore `aitechapp.in`, upload the corrected Telugu subtitles.
8. Does the shop strip hold a logo image layer? (the script says shop name and phone only until then.)
9. A phone test of one PLP on a device without Anu Fonts (fonts are embedded, never run on a phone by me).
10. Who reads the Telugu: I wrote it from his transcripts; no Telugu reader has checked it.

## 10. Not verified, plainly

Google indexing of Part 1; any viewer-side behaviour of the short link; Part 1's CTR / retention; a phone opening the PLPs with embedded fonts; the festival dates above; the Telugu wording and spelling; competitor spoken hooks.
