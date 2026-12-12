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

## 4. Scorecard and recheck of our current work

See section 5 (written from the Opus audit of 12 Dec 2026).

## 5. Improvement backlog

See section 5 (written from the Opus audit of 12 Dec 2026).

## 6. Conversion formulas

See `.claude/skills/prompts-chat-pro-converter/references/conversion-formulas.md`.

## 7. Prompt log (newest first)

_No conversions yet. Every converted prompt is appended here: date, domain, raw topic, final prompt or its file path._

## 8. Session log

- 12 Dec 2026: server registered and verified, library benchmarked, ledger above written. Audit and formulas follow in the next commit.
