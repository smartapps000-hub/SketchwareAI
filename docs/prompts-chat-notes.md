# prompts.chat playbook (living notes)

Owner's directive of 12 Dec 2026. Skill: `.claude/skills/prompts-chat-pro-converter/SKILL.md`. Rule: CLAUDE.md section 15.
**prompts.chat is a benchmark and conversion aid. It never overrides the locked AiTechApp brand or the Permanent Shorts
Theme (`assets/reference-themes/shorts-permanent-theme/THEME-SPEC-AND-AUDIT.md`) without the owner's explicit approval.**
Keep this file short and factual: every session appends, nobody rewrites history.

## 1. Reach (verified 12 Dec 2026)

| Route | Result |
|---|---|
| `.mcp.json` server `prompts-chat` = HTTP `https://prompts.chat/api/mcp` (added with `claude mcp add --scope project --transport http`) | registered; `claude mcp list` says "Pending approval" like the repo's other two project servers: the owner approves once when Claude Code asks; tools show up after a restart |
| Direct JSON-RPC to the endpoint (what the MCP client does) | `initialize` OK (server `prompts-chat` 1.1.0, protocol 2025-03-26, capabilities tools + prompts + resources); `tools/list` = 17 tools; `prompts/list` OK; `resources/templates/list` = `prompts-chat://prompts/{id}`, `prompts-chat://skills/{id}`, `prompts-chat://skills/{id}/files/{+path}`; `tools/call search_prompts` and `get_prompt` OK |
| `scripts/pc.py` (stdlib client for the same endpoint + REST fallback) | `tools`, `search`, `get`, `skills`, `skill`, `bots`, `sweep` all ran |
| REST `https://prompts.chat/api/prompts?q=...&perPage=...` | HTTP 200 |
| stdio fallback `npx -y @fkadev/prompts.chat-mcp` (v1.0.9) | answered `initialize` over stdio |

Tools (read): `search_prompts` (query, limit, cursor, type, category, tag), `get_prompt` (id, variables, fill_variables), `search_skills`,
`get_skill`, `search_bots`, `get_bot`, `list_teams`, `get_team`. Write tools exist (`save_prompt`, `save_skill`, `save_bot`, `save_team`,
skill-file tools, `list_my_bots`, `get_my_bot`): they need an API key and publish, so this repo never calls them.
Note: the owner's pasted `.mcp.json` snippet had the URL wrapped as a Markdown link; the real value is the plain URL.

## 2. What the library actually offers for our three jobs (12 Dec 2026)

Search is a plain keyword match: `youtube thumbnail` -> 0, `thumbnail` -> 10, `hook` / `retention` / `title` -> DevOps, finance and cooking items.
About 100 unique hits were read by title; the useful ones were opened in full. Honest summary:

- **Thumbnails: no real YouTube-thumbnail prompt exists.** The item titled "Thumbnail" (`cmx1n9upy0001kz07gsdgn06o`) is 241 characters about a
  "human anatomy thumbnail specialist" and contains no method. The nearest structural analogue is a box-cover brief (below).
- **Scripts: two usable skeletons**, both short and generic (no Telugu, no mobile, no numbers on pacing).
- **Editing / motion / Shorts: nothing that matches our engine.** Items are AI-video-generator prompts (Seedance-style) or 5-bullet "strategy" text.
- **Agent Skills (`search_skills`)**: nothing for thumbnails or scripts. Possibly useful as checklists only: "SRT Subtitle Quality Checker"
  (`cmv3hwc18000gig06d3n01f6b`, captions QA idea), "Podcast Show Notes Structurer" (`cmv6d0ibo0007l806us5xyx7r`, chapters/SEO shape).
  "YouTube Video Downloader Skill" (`cmucueum40007gm0apndiva40`) is NOT to be used: third-party media never enters this repository (CLAUDE.md section 13).

## 3. Verdict ledger (append rows; one row per item compared)

Verdict words: **Ours stronger** (keep ours) / **Merge** (take one element) / **Theirs stronger** / **N/A**.

| prompts.chat item (id) | Technique worth knowing | Our counterpart | Verdict |
|---|---|---|---|
| Board Game Box Cover Art Director (`cmuxrxkhy0009oy06cnqi87qb`) | "Shelf test" from 3 m; one focal moment chosen against two alternatives with a reason; title area kept calm; depth layers; an explicit "avoid" variable; "not colour alone" check; final image prompt of 120-180 words | `video/thumbnails/bases/typography-prompt.md`, `part2-clean-prompt.md`, Rule F, `qa_part2.py` | **Ours stronger** on typography, Telugu shaping, the one-yellow-hook rule, numeric zone map and a measuring QA script. **Merge:** (1) a written "two alternatives considered" line per thumbnail concept; (2) a greyscale check (does the hook still read without colour). |
| YouTube Script Engine - High Retention (`cmowr7ps10001jr04z7iclqf6`) | Hook 0-10 s, setup 10-30 s, 3-5 segments each ending in a curiosity loop, a mid-script pattern interrupt, final insight, CTA matched to a goal; variables topic / audience / style / tone / CTA | `yt-script` (21 hook formulas, scored, retention beats), `hook-library.md`, `part2-script-final.md` | **Ours stronger** (scored hooks, beats mapped to MARKERS, Telugu spoken-line rules). **Merge:** a named "re-engagement slot" at the midpoint in every long-form plan (see audit). |
| Cinematic Video Essay Director (`cmlu7m0so0001jl046b8hxh9o`, 2 votes) | Chapter runtime shares in %, per-chapter B-roll / camera / sound directive, one counter-intuitive "aha" insight, 3 titles + 3 thumbnail concepts | `yt-package`, design-skill reach package, `aitechapp-video-style` | **Merge:** runtime % per chapter and one stated "aha" line in plans. Cinematic B-roll is N/A (our scenes are code-drawn). |
| Don't press the red button (`cmxd9aeyd000dl007cdf4h0aj`) | Packaging block first; a locked style block pasted verbatim into every image prompt; one beat = one clip; one sound cue per beat | `typography-prompt.md` (locked master prompt), `CUES` in `videoData.ts` | **Ours equal/stronger** (cues are timed and measured). **Merge:** keep a single "locked style block" at the top of every image-model prompt (already how Rule F works: say so in the conversion output). Kids' story content N/A. |
| Viral YouTube Shorts Prompt Optimizer (`cmv8u3ofi0007kx06jghws9ya`) | 714 characters: hook in the first second, timestamps, a separate negative prompt, 9:16, 15-20 s | `THEME-SPEC-AND-AUDIT.md` (cadence, first word <= 0.5 s, bottom 250 px, -14 LUFS, 32-40 s) | **Ours stronger.** Only the separate negative-prompt line is worth copying, and only for AI-generated B-roll. |
| Reverse-Engineering Vox's Hybrid Video Strategy (`cmowmlpgf0007jp04a6bw8t27`) | Five bullets: kinetic type, flat animation, tactile sound, colour theory, repurposing | design-skill modules M1-M18, motion-master, Shorts theme | **Ours stronger** (measured numbers, rigs, gates). |
| Glowing Lightbulb to Screenplay Pages MG (`cmx4kylte0005lb08kmyh1cz3`) | Time-ranged scenes (0-1 s, 1-2.5 s ...), named fast transitions, one style line with hex colours, "no text, no logos" | Remotion scenes in `video/src/` (code, not prompts) | **Merge as a format** for any AI-generated B-roll or sticker clip prompt (time ranges + transition lines + no-text line). N/A for Remotion scenes. |
| Cinematic Image-to-Video Motion Control Prompt Builder (`cmwwoa76w0001jq089obs442x`) | Four slots in under 80 words: camera move, subject motion, environment motion, continuity guardrails | none (we do not use image-to-video) | **Merge only if** an image-to-video tool is ever used; otherwise N/A. |
| my video skill (`cmvqn3vn80004l508u2j46xtp`) | Role + technical spec + three palette options with hex + motion language + "no baked-in text in generated assets" | Rule F (text-free bases), `aitechapp-video-style`, Rule O | **Ours equal** (same no-baked-in-text rule, stricter palette lock). Nothing to take. |
| Thumbnail (`cmx1n9upy0001kz07gsdgn06o`) | none (241 characters) | n/a | **N/A.** |
| Institutional Video Production Expert (`cmqjjwi650001l504n4jq0vnx`), Casual Code Explanation Video Script (`cmqxkeith0005jp04jzsqj5r6`) | generic role prompts | `yt-script` | **Ours stronger.** |
| Searches for camera, lighting, cinematic, colour grading, sound effects (12 Dec 2026, 3D-camera / lighting / grade / SFX directive) | only AI-video-generation prompts (Seedance-style shot lists, camera-move vocabulary) and image prompts; nothing usable for Remotion 3D camera, light rigs, grading or SFX sourcing | `references/motion-graphics.md`, `color-grading.md`, motion-master, Shorts theme tokens, the new 3D / lighting / grade / 4-tier SFX rules in Rule Q | **N/A for this domain; ours stronger.** Only the vocabulary (push-in, parallax, rim light) was already ours. Nothing merged. |
| `pc.py search instagram` (13 Dec 2026, Instagram Reel caption / search wording) | nothing: 10 hits, only an Instagram-UI torn-paper image prompt (`cmv6z8pag000kl8063oxcbk97`) and an Open Graph tag checker (`cmvw34oc30001la0888uhvm7n`, link previews, not Instagram search) | `docs` row 7 of `video/docs/instagram-reels-pack.md` (vidIQ Instagram outlier data + `yt-seo` three-queries test) | **N/A.** prompts.chat has no Instagram caption / search item; ours rests on measured outliers instead. |

## 4. Scorecard and recheck of our current work (Opus audit, 12 Dec 2026)

Method: an Opus agent read the assets and wrote `AUDIT.md` (scratchpad, not kept); the lead re-checked the main claims against the files
(V5 V1 viewed at 1280 x 720, Short 2 at 8.0 s, Short 1 at 0.0 s, `part2-script-final.md` lines 21-24, THEME-SPEC section 6).
**Not measured:** CTR, impressions, retention curves (none available), audio feel (nobody listened; only loudness: Short 1 -14.1 LUFS, Short 2 -14.0),
`shorts-theme-check.py` (needs cv2: run it with the venv python `$S/wv/bin/python -I`), `qa_part2.py` (needs the matching text-free base).
vidIQ scores quoted are the earlier recorded ones (a model's opinion, not CTR): V4 Main 47 / Alt2 57 / Alt3 48, V5 V1 47 / V2 46 / V3 32, earlier Part 2 B 62.
Every "will raise" below is an expectation to be tested (Studio Test & Compare), not a result.

| Area (scores 0-10) | Overall | Strong | Weak |
|---|---|---|---|
| **Thumbnails** (live V5 V1) | **5** | contrast 8 ("2027" black on near-white, black on #FFE600); mobile readability 6; hierarchy 6 | focal point 5 (three sheets + phone read as "calendar texture" at 160 x 90); clutter 5 (six text lines: red Telugu line, "2027", తెలుగు క్యాలెండర్, PART 2 line, yellow box, footer, plus logos and falling icons); curiosity 3 (it states everything, no moment, no question) |
| **Shorts / Reels** (Short 1 and 2 v2) | **6** | motion / kinetic type 7 (consistent springs, grey-to-ink words, pills); density 7 (one idea per scene) | hook speed 5 (frame 0.0 nearly empty, crossed-camera icon only at 2-4 s); legibility 6 ("mobile" half under the phone at ~8 s in Short 2; lone caption words "Ee", "aaru", "files"); cadence 5 (last ~12 s = PART card then FULL VIDEO card, two redirects); CTA 6 |
| **Long-form script and pacing** (Part 2) | **5** | caption approach 8 (his own Tanglish, word-synced, 7:1); re-engagement 6 (guess loop, password cards) | hook 4 (30 written words, about 16 s, ends "ee video ni purthiga chudandi!"; `hookscore.py` gave an English rendering 42 / WEAK, advisory only); setup 4 (0:16-0:40 housekeeping + comment ask); CTA 3 (five asks plus 50- and 100-like gates, which `hook-library.md` rule 6 and `yt-script` ("one ask") forbid); payoff proof 5 (no recorded take sets size 40 / 25, Center, unhides the logo, types 130 x 84) |

Verdict in one line: our rules and QA are stronger than anything in prompts.chat; our weak points are not style but **packaging and story**:
too many thumbnail text tiers with no "moment", an empty first second in the Shorts, and a long, plea-style hook with stacked asks in the long form.

## 5. Improvement backlog (ranked by expected impact; status column is the only thing to edit later)

"Within rules" = fits the locked rules, can be built when the owner asks. "NEEDS OWNER APPROVAL" = touches a locked rule: do not apply.

| # | Change (exact) | Status |
|---|---|---|
| B1 | Thumbnail V5 V1: delete the red "పండుగలు & తిథులు" line and the footer "FREE DOWNLOAD - 4K PRINT READY"; "2027" cap height ~140 px -> ~190 px (about 26 % of height at 1280 x 720); keep "తెలుగు క్యాలెండర్" size; ONE #FFE600 box; fold "PART 2 - JUL-DEC" into a 40 px #3A3A3A sub-line; keep the logo row (Rule F) | Within rules, proposed |
| B2 | Thumbnail: show the transformation, not the stack: ONE sheet at ~1.25x whose shop strip carries a real shop name (his own PLP edit / recording only, Rule O) + the phone at ~1.3x showing the same strip being typed; hook box = a benefit in <= 3 words (owner words the Telugu; candidate: "మీ షాప్ పేరుతో FREE"); write the chosen moment and two rejected ones before building (box-cover merge) | Within rules, proposed |
| B3 | Shorts: frame 0 is the hook: hero sheet in frame at 0.00 s (slide starts 70 % complete), crossed-camera icon at 0.30 s at ~30 % width, top headline = his own caption "mamulu photolu vadatam apandi!" with "apandi!" in the #111114 pill by 1.2 s (replaces "2027 TELUGU CALENDAR" for 0-2.5 s) | Within rules, proposed |
| B4 | Shorts: cut the PART card from ~6-7 s to 2.5 s and spend ~4 s on a before / after of the shop strip ("YOUR COMPANY / SHOP NAME HERE" -> typed name) from a real recording (one new 6-8 s recording from the owner if none exists) | Within rules, needs a recording |
| B5 | Long form: hook <= 20 words / <= 9 s, open on the finished shop calendar, end on an open question, drop "Ayithe ee video ni purthiga chudandi!" (English skeleton: "This calendar has a shop name on it - one minute ago it didn't. The file is free; the trick is one layer."; owner writes the Telugu) | Within rules, proposed |
| B6 | Long form: ONE closing ask; remove the 50-like release and the 100-like no-password link (engagement-bait reading, contradicts `hook-library.md` rule 6) | **NEEDS OWNER APPROVAL** (HANDOFF records the like gate as his decision) |
| B7 | Long form: move the guess-and-comment ask from 0:16-0:40 to right after the first payoff (~1:00-1:30) | **NEEDS OWNER APPROVAL** (part of his signature arc, `aitechapp-video-style` section 5) |
| B8 | Long form: a one-line bridge at the end of every beat + a % runtime budget before writing (hook 4, context 6, showcase 10, base edit 30, communities 25, download / credit 10, ending 10, outro 5 = 300 s) | Within rules, proposed |
| B9 | Shorts defects: lift captions to y >= 73 % (or end the phone at y 66 % as spec 6b says) so "mobile" is not under the phone; caption phrases >= 3 words and >= 1.2 s, never a lone "Ee" / "aaru" / "files" | Within rules, proposed (verified by frame) |
| B10 | Shorts safe zones against YouTube's overlay: PixelLab badge below y 260 px or into the headline row; nothing key in x 86-100 % between y 50-85 % (action buttons); top 250 px / bottom 350 px idea from the app-ad item | **NEEDS OWNER APPROVAL** (changes spec section 6: caption block y 56-82 %, footer y 85.4 %) |
| B11 | Thumbnail timestamp corner: keep x 86-100 %, y 84-100 % free of anything to read (V4 "EDIT ANY NAME & LOGO" callout and V5 V1 phone corner sit there) | Within rules, proposed |
| B12 | Record the one missing Part 2 take (size 40 / 25, Center, unhide logo, 130 x 84); until then call the callouts "example values" | Within rules, needs a recording |
| B13 | Doc hygiene: `aitechapp-video-style/SKILL.md` sections 1 and 4 still say 60 / 38 / 28 and a 1:1 logo; the files are 40 / 25 / 25 and 130 x 84 | Within rules, not edited yet |
| B14 | Settle "3D or clean" with data: Studio Test & Compare of a cleaned V5 V1 (B1 + B2) against one alternative; any 3D / metallic variant is banned by the Clean High-CTR override | Test is within rules; a 3D variant **NEEDS OWNER APPROVAL** |
| B15 | Instagram Reels: first caption line carries the search words and the festival angle ("2027 తెలుగు క్యాలెండర్ – పండుగల తేదీలతో | ... ఫ్రీ PLP, PixelLab"); applied in `video/docs/instagram-reels-pack.md` (nothing posted). Evidence: a 2027 festival-list Reel 2.2M views (171x its creator's median), wedding-date calendar 143K, CorelDRAW calendar how-to 118K; no PixelLab / PLP post in the sample | Within rules, done in the pack; test by posting and reading Instagram Insights |
| B16 | Instagram Reels: comment-for-the-link call to action (3 of 3 free-file reels in the sample use it) | **NEEDS OWNER APPROVAL** (moves downloads from the YouTube description to comments / DMs; the ZIP password must never be sent there) |

Merged from prompts.chat (and only these): "one story moment chosen against two rejected alternatives" + "not by colour alone" (box-cover item),
"each section ends with a curiosity loop" + one named mid-script interrupt (Script Engine), "% of runtime per chapter" (Video Essay Director),
"one object carries the story" + a top safe zone (10-second app ad `cmvtecmcc000hld070f81lyw3`), time-ranged scene format for AI-generated B-roll (lightbulb item).
Kept ours: Rule F and the clean-thumbnail QA, the Shorts theme tokens and QA loop, Tanglish captions, `yt-script` hook scoring.

## 6. Conversion formulas

See `.claude/skills/prompts-chat-pro-converter/references/conversion-formulas.md`.

## 7. Prompt log (newest first; append here after every conversion)

- **P-003, 13 Dec 2026, Instagram Reel first lines ("titles") and keywords, DONE in the pack (owner: "Instagram title top searches, find, use skills").** prompts.chat: one search, nothing usable (ledger row above). Evidence: vidIQ `instagram_tiktok_outlier_search` x2 (10 credits, Instagram only, Sep-Dec 2026, 15 unique posts; Instagram publishes no search volume, so these are outliers, not searches). `yt-seo` three-queries test: Reel 1 = 2027 Telugu calendar / festivals 2027 / PixelLab PLP free; Reel 2 = 2027 Telugu calendar / shop-temple-church-masjid calendar / calendar design PixelLab PLP. New first lines: Reel 1 "2027 తెలుగు క్యాలెండర్ – పండుగల తేదీలతో | మీ షాప్ పేరుతో ఫ్రీ PLP, PixelLab లో ఎడిట్"; Reel 2 "2027 తెలుగు క్యాలెండర్ జూలై–డిసెంబర్ | షాప్, టెంపుల్, చర్చి, మసీదు – ఒకే PLP ఫైల్". Not applied: comment-for-link CTA (B16). Nothing rendered, posted or published.
- **P-002, 12 Dec 2026, Shorts rebuild + thumbnails, DONE (owner's "MASTER FIX" + "EXTENDED MASTER" directives).** prompts.chat checked first (five generic searches, ledger row above): nothing applicable, so the plan is ours: forensic measurement of R1-R7, 4-tier copyright-safe SFX waterfall with a licence manifest, ms-exact caption sync from the Charon waveform, 3D camera / lighting / grade on the product layer only (type stays flat), the owner's 3-line thumbnail (B1 + B2) and the refined V4 Alt 2. The Rule Q brand and theme lock was NOT overridden: the 3D, lighting and grade rules are the owner's own addition to Rule Q. Result: Shorts v3 (both pass `shorts-theme-check.py`, -14.0 LUFS, nothing late in the caption proof), V6 thumbnails, licence-verified SFX pack, spec sections 13-15 and the Rule Q additions; verdict unchanged: prompts.chat had nothing applicable for 3D camera, lighting, grade or SFX, ours stays. Nothing was adopted from prompts.chat.
- **P-001, 12 Dec 2026, thumbnail, worked example, NOT built.** Raw topic: "next thumbnail for Part 2 after the audit". Items checked: `cmuxrxkhy0009oy06cnqi87qb`
  (merge: moment vs two alternatives, greyscale check), `cmqphqbnm000pjy04d0d78z40` (merge: a curiosity line in QA). Converted with formula A
  (`references/conversion-formulas.md`): TOPIC 2027 Telugu calendar, PART 2 Jul-Dec; ASSUMPTIONS: the shop-strip edit is the click reason, the owner has a real
  PLP edit with a shop name to use; MOMENT: the blank "YOUR COMPANY / SHOP NAME HERE" strip becoming a typed shop name; REJECTED: six-month fan (product shot, no
  change on screen), phone alone (no result); BASE: neutral white, ONE sheet x 52-96 %, phone showing the same strip being typed (his real screen only), logos
  top-left, falling icons flat and behind, nothing in x 86-100 % / y 84-100 %; TYPE: T1 "2027" cap height ~26 % of H, T2 "తెలుగు క్యాలెండర్", T3 one #FFE600 box with
  a <= 3-word benefit (owner words it), optional 40 px #3A3A3A "PART 2 - JUL-DEC"; CURIOSITY: "how did a blank strip get my name?"; QA: `qa_part2.py`, 160 x 90,
  greyscale, zoomed Telugu, then vidIQ score (5 credits) and Test & Compare. Status: proposal B1 + B2, awaiting the owner's word.

## 8. Session log

- 12 Dec 2026: server registered and verified, library benchmarked, Opus audit of thumbnails / Shorts / long form recorded in sections 4-5, formulas written
  (`references/conversion-formulas.md`). No asset was changed: the backlog waits for the owner's word. Tooling note: `shorts-theme-check.py` needs cv2
  (use the venv python), `pc.py` is the in-session client until `prompts-chat` is approved and the session restarted.
