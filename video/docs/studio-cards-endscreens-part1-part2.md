# Cards + end screens + pinned comments: Part 1 <-> Part 2 (Studio only, 14 Dec 2026)

No tool can create a YouTube card, an end screen or a pinned comment (checked again 14 Dec: vidIQ, IFTTT and the YouTube API have none;
Rule G). Everything below is typed in YouTube Studio by the owner; the seconds come from the Part 2 master clock
(`src/data/p2MasterClock.json`, 299.996 s) and the forced-aligned captions (`props/p2-captions-v4.json`), not from guesses.
The descriptions of both videos were already edited on 14 Dec (`p1-p2-crosslinks-APPLIED-14dec.json`).

Studio path (phone: Studio app -> the video -> pencil -> Cards / End screen; desktop: Content -> the video -> Editor):
**Cards** = the "i" icon, Add card -> Video -> pick the video -> set the time -> Save. At most 5 per video; teaser text 30 characters at most.
**End screen** = Add element -> Video (Choose video) / Subscribe -> drag to the last seconds -> Save. Only public videos can be linked; both are public.

## Why this matters (measured, not guessed)

- Part 2's own voice sends viewers to a card twice: at **0:26.9** "Part 1 ... video card lo untadi" (the screen even draws a mock card
  "PART 1 · JAN–JUN 2027 · VIDEO CARD (i)") and at **1:40-1:44** "the font install videos are here in the card and in the description".
  If those two real cards do not exist, the video points at nothing.
- Part 1's description had no link to Part 2 until today (it only said "comes next"): about 850 Part 1 viewers had no route to Part 2.
- Part 1's first two days (vidIQ Studio analytics, 7-8 Dec): 739 views, 521 from the subscriber feed, 125 from external links (your own
  shares), only 27 from search. Average view duration was 79-91 s of 320 s (25-29 %), so a card at 4:45 or an end screen at 5:00 is seen by a
  minority: the early cards and the description links carry the funnel.

## Part 2 `M0jnoB1Ovh4` (5:01)

| # | Time | Card to | Teaser (<= 30 characters) | Why this second |
|---|---|---|---|---|
| 1 | **0:26** | `https://youtu.be/O4ixLYN2Bsk` (Part 1) | `Part 1 · Jan–Jun 2027` | the voice says "video card lo untadi" at 0:26.9 |
| 2 | **1:40** | `https://youtu.be/66st2ex0R9k` (Anu fonts 6.0 install) | `Install Anu Fonts` | the voice says "install videolu ikkada card lo" at 1:43 |

End screen **4:54 to the end (about 7 s)**: the A4 teaser (4:42-4:54) fills the whole frame, so the end screen starts on the outro, the
last 6 s (Chitti bottom-left, logo centre, caption top-left, crowd bottom-right). Elements: Video -> Part 1 (`O4ixLYN2Bsk`) large in the
top-right (about x 58-92 %, y 8-46 %), Subscribe under it (about y 48-62 %), optional second video tile `66st2ex0R9k`. Check the
preview in Studio: nothing may sit on the captions or the logo. A longer end-screen window would need a re-render (heavy: Rule N, ask first).

## Part 1 `O4ixLYN2Bsk` (5:20)

| # | Time | Card to | Teaser | Why this second |
|---|---|---|---|---|
| 1 | **1:15** (optional, my suggestion) | `https://youtu.be/M0jnoB1Ovh4` (Part 2) | `Part 2 · Jul–Dec 2027` | before the average viewer leaves (about 1:20-1:30) |
| 2 | **3:30** | `https://youtu.be/66st2ex0R9k` | `Install Anu Fonts` | "Edit every layer" chapter (3:22) |
| 3 | **4:45** | `https://youtu.be/M0jnoB1Ovh4` (Part 2) | `Part 2 · Jul–Dec 2027` | chapter "Part 2 (July to December) next" |

End screen **5:00-5:20**: Video -> Part 2 (`M0jnoB1Ovh4`) large, a second video tile `ahw40OWwAUY` (or `66st2ex0R9k`), Subscribe at the
bottom centre. The old plan's 4:15 card to `bJINWrq5MU0` is dropped (three cards are enough; add it back if you want).

## Pinned comments (post as the channel, then Pin; no password in either)

Part 1:
```
📌 Part 2 (July–December 2027) is out: https://youtu.be/M0jnoB1Ovh4
Direct downloads are in the description (Part 1 and Part 2). Each ZIP's password is shown on screen inside its own video.
పార్ట్ 2 (జూలై–డిసెంబర్) వచ్చేసింది 👆 డౌన్‌లోడ్ లింక్స్ డిస్క్రిప్షన్ లో ఉన్నాయి.
Which Telugu font will you use for your shop name? 👇
```

Part 2:
```
📌 Part 1 (January–June 2027): https://youtu.be/O4ixLYN2Bsk
Both ZIP links are in the description. Each ZIP's password is shown on screen inside its own video.
ఫాంట్స్ ఇన్‌స్టాల్ వీడియో: https://youtu.be/66st2ex0R9k
Which month's sheet will you print first? 👇
```

## Bonus: the cheapest lever for Part 2's first days

Part 1 got 125 of its first 739 views from external links. If Part 2 has not been announced on the WhatsApp channel / Community tab yet,
a two-line post with `https://youtu.be/M0jnoB1Ovh4` and the Part 2 thumbnail is the quickest push (a post carries one attachment; the
video card shows the thumbnail by itself). I cannot see whether it was posted.

## Limits (plain)

- I cannot see whether any card or end screen already exists; this file is the plan, the tick is yours.
- Part 2's traffic sources and retention were empty in vidIQ's analytics on 14 Dec (reports lag a day or two); re-read them then.
- A Test & Compare on Part 2's thumbnail may be running: cards, end screens and descriptions are not part of that test.
