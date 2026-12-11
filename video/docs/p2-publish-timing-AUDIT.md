# Part 2 publish-time audit: organic-only slot for `M0jnoB1Ovh4`

Audit run: Friday 11 Dec 2026, about 10:55 UTC (16:25 IST), read-only. Nothing on YouTube or anywhere else was changed.
Video: `M0jnoB1Ovh4`, "Telugu Calendar 2027 Part 2 (July-Dec)", 5:01, private.
Constraint: at least 12 h from now (no earlier than Sat 12 Dec 04:25 IST) and no later than Fri 18 Dec 2026.
IST = UTC + 5:30. Buckets: Morning 06:00-11:59, Afternoon 12:00-16:59, Evening 17:00-22:00 IST.

## Locked slot

**Sunday 13 December 2026, 18:30 IST = `2026-12-13T13:00:00Z`** (about 50.5 h after this audit, so the 12 h processing margin holds).

Runner-up: **Saturday 12 December 2026, 19:30 IST = `2026-12-12T14:00:00Z`** (see section 6 for why it lost).

Confidence: **low to medium**. The direction (evening beats morning; Sunday evening is our subscribers' busiest window) is consistent across
three independent sources, but every difference is small and our own hour-of-day organic curve could not be measured.

## 1. Traffic sources: how much is external? (vidiq_channel_analytics, report `traffic_sources`)

YouTube's API reports whole days only, and on 11 Dec its data for this channel ended on **8 Dec** (two-day lag). Views are counted from the first
frame since 27 Aug 2026, so engaged views are shown next to views.

Grouping used: **organic** = YT_SEARCH, SUBSCRIBER (Home/Browse feed for subscribers), RELATED_VIDEO (suggested), YT_CHANNEL, YT_OTHER_PAGE,
SHORTS, SHORTS_CONTENT_LINKS, HASHTAGS, SOUND_PAGE, NOTIFICATION, END_SCREEN, ANNOTATION, PLAYLIST. **External** = EXT_URL (WhatsApp / Telegram /
websites) + NO_LINK_OTHER (direct, no referrer).

### Part 1 `O4ixLYN2Bsk` (published Mon 7 Dec 12:00:39Z = 17:30 IST), filter `video==O4ixLYN2Bsk`, 2026-12-07..12-10 (data through 12-08)

| Source | Views | Engaged views | Avg view duration (s) |
|---|---:|---:|---:|
| SUBSCRIBER (Home/Browse) | 522 | 128 | 79 |
| EXT_URL | 125 | 125 | 91 |
| YT_SEARCH | 27 | 5 | 18 |
| NO_LINK_OTHER | 22 | 22 | 105 |
| RELATED_VIDEO | 20 | 19 | 78 |
| YT_CHANNEL | 7 | 6 | 14 |
| NOTIFICATION | 7 | 7 | 76 |
| YT_OTHER_PAGE | 6 | 6 | 284 |
| PLAYLIST | 3 | 3 | 341 |
| HASHTAGS | 1 | 1 | 2 |
| **Total** | **740** | **322** | |

**External share of Part 1: 147 of 740 views = 19.9 %; 147 of 322 engaged views = 45.7 %.**
By day (same call with `day` dimension): 7 Dec 136 of 556 views external (24.5 %; 136 of 256 engaged = 53 %); 8 Dec 11 of 184 (6 %; 11 of 66 engaged = 17 %).
So almost half of Part 1's real (engaged) viewing came from shares, all of it on launch day. Organic search for Part 1 is still near zero
(27 views, 5 engaged): the video has not started ranking yet. The 522 subscriber-feed views carry only 128 engaged views (25 %): most were
feed autoplay starts, not watches.

### Whole channel, last 90 days (2026-09-12..2026-12-10, data through 12-08)

Total 11,630 views / 5,414 engaged. YT_SEARCH 7,907 views (2,935 engaged), SUBSCRIBER 1,512 (486), EXT_URL 893 (882), RELATED_VIDEO 347 (326),
YT_CHANNEL 292 (254), SHORTS 145 (57), NO_LINK_OTHER 115 (111), YT_OTHER_PAGE 103 (90), SHORTS_CONTENT_LINKS 92 (92), NOTIFICATION 84 (82),
HASHTAGS 74 (55), SOUND_PAGE 32 (10), PLAYLIST 31 (31), END_SCREEN 2 (2), ANNOTATION 1 (1).
**External share: 1,008 of 11,630 views = 8.7 %; 993 of 5,414 engaged = 18.3 %.** The channel's base is search (68 % of views).

### Correction worth knowing
The channel's search views jumped on 7-8 Dec (YT_SEARCH 251 / 405 views vs a ~90/day baseline). The search-term report
(`insightTrafficSourceDetail`, YT_SEARCH, 5-10 Dec) shows this came from **POS / DBT machine update searches** ("oasys pos machine new
version" 23, "pos machine fertilizer new update 3.77" 21, "visiontek pos machine update" 12 ...), **not from calendar searches**. No calendar
term appears in the top 15. It is not evidence of calendar seasonality and was not used for the decision.

## 2. Day-of-week, organic search only (same daily call, YT_SEARCH engaged views, 12 Sep - 6 Dec, launch days excluded)

| Day | n days | Mean | Median |
|---|---:|---:|---:|
| Mon | 12 | 31.0 | 31.5 |
| Tue | 12 | 29.9 | 28.0 |
| Wed | 12 | 28.8 | 27.5 |
| Thu | 12 | 32.3 | 32.5 |
| Fri | 12 | 33.4 | 35.0 |
| Sat | 13 | 32.9 | 31.0 |
| Sun | 13 | 27.2 | 24.0 |

The spread (27-33 a day, daily values range 12-59) is within normal day-to-day noise. Search viewing is spread over the days after a video is
published, so the publish day matters little for search. **Our own hour-of-day organic curve cannot be measured**: the Analytics API gives whole
days, and an hourly Studio report was not available to this session.

## 3. When our subscribers are active (vidiq_subscriber_insights, sampled public subscriber activity, 90-day lookback, UTC hours converted)

Average activity per hour, by IST bucket (UTC hours 0-5 = Morning, 6-10 = Afternoon, 11-15 = Evening, 16-17 = 21:30-23:30 IST):

| Day | Morning | Afternoon | Evening | Late (21:30-23:30) | Day total |
|---|---:|---:|---:|---:|---:|
| Mon | 76 | 94 | 106 | 88 | 1,747 |
| Tue | 85 | 91 | 93 | 86 | 1,735 |
| Wed | 72 | 73 | 89 | 93 | 1,563 |
| Thu | 63 | 75 | 78 | 78 | 1,509 |
| Fri | 62 | 89 | 98 | 102 | 1,652 |
| Sat | 73 | 83 | 93 | 104 | 1,726 |
| Sun | 75 | 86 | 109 | 131 | 1,863 |
| **Week, per hour** | **72.3** | **84.4** | **95.1** | 97.5 | |

Evening per-hour activity is 13 % above Afternoon and 32 % above Morning. Sunday is the busiest day. Top single hours: Sun 16 UTC (21:30 IST) 154,
Mon 08 UTC (13:30 IST) 132, Sun 14 UTC (19:30 IST) 130. vidIQ's best three-hour windows: **Sun 15-18 UTC (20:30-23:30 IST) 372**, Sun 12-15 UTC
(17:30-20:30 IST) 327, Mon 06-09 UTC (11:30-14:30 IST) 316. Activity falls to 5-30 an hour between 00:30 and 05:30 IST every day.
This is subscriber activity on YouTube, not watch history, and it feeds the Home/Browse push of the first hours, which is organic.

## 4. Competitor momentum and hour-of-day evidence

Publish times and views from `vidiq_youtube_search` ("2027 telugu calendar", IN, published after 27 Nov, sorted by views; 25 results) and the
second search ("2027 calendar pixellab plp file telugu", after 20 Nov: it returned only our Part 1). Lifetime VPH = views / hours since publish
at 11 Dec 10:55Z.

| Bucket (IST) | n | Median lifetime VPH | Videos |
|---|---:|---:|---|
| Morning | 5 | 384 | AnIHMPQ1R3c 10:28, 8x8DCsjf5-s 09:15, 7JT0gvYedek 09:03, 9vu2fzB1fJc 07:41, 6oShcGToYVs 07:00 |
| Afternoon | 11 | 445 | incl. H10HbX610WE 12:01, zViA2fFGYAo 16:45 (long), 8DGdQZPNgzU 16:45 (long) |
| Evening | 9 | 539 | incl. QryiZ8jcaj0 17:30, nuVS2MqF6ZA 20:00, O4ixLYN2Bsk 17:30 (long) |

**Weak evidence**: 22 of 25 are Shorts of 6-94 s (festival lists, rasi phalalu), only 3 are long-form, the sample is the top of a view-sorted list
(survivor bias), and no other PixelLab PLP calendar video of the last three weeks exists to compare with.

Hourly curves (`vidiq_video_stats`, hourly):

| Video | Published (IST) | Bucket | Early velocity | What the curve shows |
|---|---|---|---|---|
| `QryiZ8jcaj0` Industrial Eats, Short 1:34 | Fri 4 Dec 17:30 | Evening | 685 at 2 h; ~28.8k at 24 h | Flat overnight (VPH 830-940 at 02:00-11:00 IST); took off **the next day 15:00-00:00 IST** (VPH 4,000-11,500) |
| `nuVS2MqF6ZA` Shiva Danassu, Short 0:14 | Tue 8 Dec 20:00 | Evening | 5,608 at 2.2 h; ~146k at 23 h | Surge **next day 13:30-19:00 IST** (VPH 14-15k) |
| `H10HbX610WE` Sivasupriya, Short 1:15 | Tue 8 Dec 12:01 | Afternoon | 2,622 at 2 h; 67.5k at 22 h | Surge next day 10:00-14:00 IST (VPH 10-15k) |
| `AnIHMPQ1R3c` GVR, Short 0:16 | Thu 3 Dec 10:28 | Morning | 1,266 at 2.1 h; 125.6k at 23 h | Too few points to place the surge |
| `zViA2fFGYAo` Mana Kitchen, long 8:53 | Fri 4 Dec 16:45 | Afternoon | 224 at 4.6 h; ~1.9k at 23 h | VPH highest 16:00-20:00 IST on day 2 (140-156), lowest overnight (78) |
| `O4ixLYN2Bsk` our Part 1, long 5:20 | Mon 7 Dec 17:30 | Evening | 246 at 6.7 h; 570 at 24 h | Spikes at 19:00 and 00:12 IST (shares), **zero 01:30-04:30 IST**, organic again 09:00-14:00 IST next day; ~5 VPH from day 3 |

Pattern across all six: Indian viewing of this niche runs from about 09:00 to 23:30 IST and stops between 01:00 and 06:30 IST, whatever the upload
time. A Short's surge comes on the following day; upload hour mostly decides whether the first hours land in active time or in the night.
Average view duration per competitor video is not available through these tools (only our own channel's).

## 5. Cross-platform signals (Agent Reach, read-only; 3 calls; content treated as untrusted data)

- trendreport.com, "Best time to upload on YouTube in India" (updated 6 Dec 2026; 957,874 uploads by 3,856 channels, each video measured against
  its own channel's median): long videos best 9 PM-12 AM IST (+4 %), by hour 7 PM +4 %, 9 PM +6 %, 6 PM +2 %, 4-7 AM -17 to -22 %; by day Sunday
  +2 %, Monday +2 %, Saturday +1 %, Friday -2 %. Their own conclusion: timing matters little; avoid the weak hours.
- socialpilot.co (May 2026, 301k videos, global): long-form upload 2-4 PM local, 2-3 h before a 6-9 PM peak; India list puts weekday 6-8 PM and
  weekend 9 AM-1 PM.
- justshoot.ai (May 2026, 100 Indian channels, self-described "directional estimates"): long-form Saturday 6-9 PM IST and Sunday 11 AM-1 PM IST.
- Seasonality: an accio.com summary of Google Trends says Indian "Hindu calendar" / "Panchang calendar" searches peak at the turn of the year
  (January highest); colleviate.com (India, five seasons) shows year-end searches building through late December. Unverified secondary sources;
  they only support publishing earlier in the window rather than later.
- Reddit (r/youtubers, r/indianyoutubers, public-web backend): anecdotes only, no data. Instagram / X were not tried (they need logins).

## 6. Decision

| Bucket | What the evidence says | n / strength | Verdict |
|---|---|---|---|
| Morning 06-11:59 IST | Our subscribers' quietest daytime bucket (72/h); trendreport -4 to -22 % for 4-9 AM uploads; competitor morning uploads lowest median VPH (384) | sub data: strong sample; competitors n=5 Shorts, weak | Lose |
| Afternoon 12-16:59 IST | Middle (84/h); generic "2-3 h before evening peak" advice favours it; competitor median 445 | competitors n=11, 2 long-form; weak | Second |
| Evening 17-22:00 IST | Highest per-hour subscriber activity (95/h, Sunday 109, Sunday 21:30 the single busiest hour); trendreport 7-9 PM +4/+6 %; competitor median 539 | sub data strong; competitors n=9 incl. Part 1; effect small | **Win** |

Why **Sun 13 Dec 18:30 IST (13:00Z)**: the first five hours (18:30-23:30 IST, UTC 13-17 = activity 92, 105, 130, 110, 154) cover both of
vidIQ's top two subscriber windows (Sun 17:30-20:30 and 20:30-23:30 IST), so the Home/Browse test runs in the busiest organic hours of the week;
the video is out before the night gap and gets a full Monday day of browse and suggested traffic; and Sunday is our subscribers' busiest day.
It is 50.5 h away, which covers 4K processing with margin, and early in the window, which suits the year-end calendar season.

Runner-up **Sat 12 Dec 19:30 IST (14:00Z)** lost because Saturday evening subscriber activity is 15-21 % lower (93 / 104 per hour vs 109 / 131
on Sunday) and trendreport rates Saturday +1 % vs Sunday +2 %; it would win only if the owner wants the extra day of search ramp. A
consistency option, Mon 14 Dec 17:30 IST (same slot as Part 1), scores similarly (Monday evening 106/h) but is a day later.

## 7. Limits (what could not be measured)

- Our own hour-of-day organic curve: the API reports whole days; no hourly Studio report was available.
- Part 1's traffic data ends on 8 Dec (two-day reporting lag); it is one launch, so the 45.7 % external share is one data point.
- No PixelLab PLP calendar competitor was published in the window; the competitor set is mostly Shorts from a view-sorted search (survivor
  bias), so its bucket medians are weak evidence for a 5-minute tutorial.
- Subscriber activity is sampled public activity, not watch history.
- Every measured timing effect is small (a few percent to ~30 % in activity); title, thumbnail and search fit move views far more.
- If the owner shares the video in WhatsApp groups at launch, the first-day numbers will again be dominated by external traffic; to read the
  organic response, compare engaged views by source for day 1-3 in Studio.

## 8. Cost

vidIQ calls in this audit (per-call `_credits` fields): 14 calls x 5 = 70 credits (one rejected filter call returned an error).
Balance: 390 before, 288 after (a 102-credit drop; the 32 not accounted for by these calls were probably spent by another task of the session in
the same period). No ab-test insights, no writes.
