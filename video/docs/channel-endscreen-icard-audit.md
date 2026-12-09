# Channel End-Screen / i-Card audit (@aitechapp), 9 Dec 2026

Data: `vidiq_channel_analytics` top_videos, 9 Dec 2025 - 9 Dec 2026, sorted by watch minutes (5 credits), titles and
descriptions from `vidiq_get_videos_by_ids` (5 credits). Both are public reads; nothing on YouTube was changed.

**What no tool can do (checked 7 Dec 2026, Rule G):** read or set an end screen, an i-card, a pinned comment or a Community
post. The YouTube Data API and vidIQ have no endpoint for them. So the audit below is "what should be there", not "what is
there": the owner confirms each slot in Studio, and the table's last column is his tick box.

## Which videos can have them

- End screens and cards need a long-form video (end screens: at least 25 s). Shorts cannot have either.
- `4FAnS3Hv92g` (1:27, 6,440 min, rank 1 by watch time) and `iTCRNbL4vNo` (0:58) are **Shorts**: they are skipped. Their only
  lever is the description banner and a pinned comment.
- `7LlUrFz7S-M` (Visiontek, 1:44) is a colleague utility video (design-skill rule 02): not part of any growth funnel.
- Top two **long-form** by watch time: `ahw40OWwAUY` (5:28, 3,471 min) and `nGwlSTEw4uU` (7:47, 3,298 min).
  Next in line if the owner wants more slots: `n_pff_YsAek` (Canva thumbnails, 15:28, 3,010 min), `wpYkegYzBAc`
  (long-shadow effect, 7:14, 2,737 min), `3Eh2kRg4G7A` (10:07), `30a4rihca4I` (12:06), `66st2ex0R9k` (6:19).

## The 4-slot checklist

Every end screen: last 20 s of the video, at most 4 elements, always one video or playlist element plus Subscribe.
Every i-card: at most 5 per video, placed at the sentence that names the topic, never before the download / open / save steps.

| # | Video | Length | End screen (last 20 s) | i-cards | Description banner | Done in Studio |
|---|---|---|---|---|---|---|
| 1 | **Part 1** `O4ixLYN2Bsk` (public) | 5:20 | 5:00-5:20: video `ahw40OWwAUY` (Part 2 once it is public) + the 2027-2028 playlist (when it exists) + Subscribe | 3:30 -> `66st2ex0R9k` (font install, "edit every layer" chapter); 4:15 -> `bJINWrq5MU0` (previous calendar video, "Print it. Publish it. Sell it."); 4:47 -> the playlist ("next part" chapter; before the playlist exists: `ahw40OWwAUY`) | own video | [ ] |
| 2 | **Part 2** (Jul-Dec 2027, not rendered) | about 5-6 min | last 20 s: Part 1 `O4ixLYN2Bsk` + the playlist + `ahw40OWwAUY` + Subscribe | times come from the Part 2 `plpTimeline.json` once the master exists: card 1 at the font chapter -> `66st2ex0R9k`; card 2 at the print / sell chapter -> `bJINWrq5MU0`; card 3 at the "more" chapter -> Part 1 | own video | [ ] placeholder |
| 3 | **`ahw40OWwAUY`** Can ANU FONTS Really Change Your Telugu Design Game Forever? | 5:28 | about 5:08-5:28: Part 1 `O4ixLYN2Bsk` + `66st2ex0R9k` (install walk-through) + Subscribe | one card to Part 1 where the video talks about using the fonts in a design; card 2 -> `66st2ex0R9k` at the download / install mention (exact seconds: read in Studio's timeline, or I read the transcript for 1-2 credits on his word) | **already has** the Part 1 line (first line); it says "live today 5:30 PM IST" - stale, see below | [ ] |
| 4 | **`nGwlSTEw4uU`** 5 Secrets Telugu Designers Use with Anu Fonts Daily | 7:47 | about 7:27-7:47: Part 1 `O4ixLYN2Bsk` + `ahw40OWwAUY` + Subscribe | one card to Part 1 at the "use it in a design" part, one to `66st2ex0R9k` at the install mention | **missing** (4,718 of 5,000 characters, 282 free: a one-line banner fits) | [ ] |

## Description state of the cross-links (read today)

| Video | Part 1 line present | Characters | Note |
|---|---|---|---|
| `4FAnS3Hv92g` (Short) | yes | 3,082 | banner says "live today, 7 Dec 2026, 5:30 PM IST" |
| `ahw40OWwAUY` | yes | 4,988 | 12 characters of headroom; one-line "live today" banner |
| `66st2ex0R9k` | yes | 4,214 | banner says "live today, 7 Dec 2026, 5:30 PM IST" |
| `nGwlSTEw4uU` | **no** | 4,718 | 282 free |
| `n_pff_YsAek` | no | 4,355 | different topic (Canva thumbnails): optional |
| `3Eh2kRg4G7A`, `30a4rihca4I`, `wpYkegYzBAc`, `iTCRNbL4vNo` | no | 3,745-4,947 | optional; `3Eh2kRg4G7A` has 53 free, `30a4rihca4I` 106 |

Two things to decide (Rule N: one line, then I run it; nothing was written):

1. **Stale wording.** Three banners say "live today ... 5:30 PM IST" and today is 9 Dec. Suggested text, which stays true from now on:
   `🆕 NEW: 2027 Telugu Calendar – Free Editable PixelLab PLP Files (Part 1, Jan–Jun): https://www.youtube.com/watch?v=O4ixLYN2Bsk`
   (`ahw40OWwAUY` has only 12 characters of headroom, so there the line must be the same length or shorter than today's.)
2. **`nGwlSTEw4uU` banner**, the only top long-form video without it: the same line, put first, with one blank line after it.

Each edit is one `vidiq_update_video` call (a full-description replacement: re-read the text, change only the first line,
keep the rest byte for byte) at 5 credits. Balance after today's reads: about 1,142.

## Studio steps for the owner (about 4 minutes a video, phone or desktop)

1. Studio -> Content -> pick the video -> Editor -> **End screen** -> Add element -> Video (choose "Choose video", paste the
   id) -> Playlist / Subscribe -> drag the elements so they sit on the video's last 20 s -> Save.
2. Same page -> **Cards** (the "i" icon) -> Add card -> Video -> choose the video -> set the time by dragging or typing it -> Save.
3. A Studio **Test & Compare** on `O4ixLYN2Bsk` may be running: do not change its title or thumbnail; end screens and cards
   are not part of that test.
4. Pinned comment on `O4ixLYN2Bsk` (Studio only): the text is in `video/docs/part1-pinned-comment-password.md`'s sibling
   `youtube-studio-handover.md`, with the **direct GitHub Release link**, not the TinyURL (owner, 9 Dec 2026). No password in it.

## Limits (stated plainly)

- I cannot see whether any of these elements already exist. The checklist is the plan; "Done in Studio" is his tick.
- The playlist `PLAYLIST_ID` does not exist yet (Rule G): until he creates it, card 3 on Part 1 points to `ahw40OWwAUY`
  and the end screens use two videos plus Subscribe.
- Part 2's card times are placeholders until its timeline exists.
