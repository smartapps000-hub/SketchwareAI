# Video pipeline roadmap (`@aitechapp`)

> Created 8 Dec 2026. The owner's directive named this file as if it existed; it did not exist in `smartapps000-hub/SketchwareAI`,
> `Telugu-voice-apk` (video-project-sources branch), `aitechapp-calendars` or the vendored skill repository (searched by file name).
> If an older copy lives somewhere else, merge sections 1 and 2 into it. Every fact below is from `CLAUDE.md` section 14 (Rules A-L) and
> `video/docs/`; nothing here overrides them.

## 1. GitHub token and anti-leak rules (every session, every repository)

* `$GH_TOKEN` is the owner's encrypted runtime variable. A session reads it from the environment, never asks for it again, and prompts the
  owner only when it is **missing in a brand-new environment** (once, through `request_credential`, never pasted into chat).
* Use it for GitHub Releases and their assets on repositories owned by `smartapps000-hub` (`aitechapp-calendars`, `SketchwareAI`, the private
  voice repository, repositories created later), with `gh api` or `curl -K -` (header from stdin). Never print, echo, log, `set -x`, write it to a
  file, script, URL, commit, release text, memory or report. Never put a ZIP password in any of those either.
* **Sanctioned Release route (9 Dec 2026, worked):** push `publish-calendar-releases.yml` to `smartapps000-hub/aitechapp-calendars` with a normal
  git push (repository attached through `add_repo`), start it with `workflow_dispatch` (`both`); the workflow makes the Releases with its own
  `github.token`. Live: `2027-part1` and `2027-part2`, checked with `video/scripts/direct-link-check.sh`.
* **Harness limit (8 Dec 2026):** the session proxy answers HTTP 403 "Creating, editing, or deleting releases is not permitted for this session
  type" even with a valid token. One attempt per repository per session; on the 403 stop and hand the owner
  `video/hosting/part2-direct-download/release-workflow.yml` (run from his phone) or the Releases page steps. No other route.
* Before every push: `bash video/scripts/install-hooks.sh` (once per clone), then the pre-push hook scans every outgoing commit for
  `github_pat_`, `ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_` and the live token values (`video/scripts/secret-scan.sh`, prints path:line only), and
  `pw-tool.py check` runs for the Part 2 password folder when `PW_CHECK_DIR` is set. Full text: CLAUDE.md Rule L.

## 1b. Private password vault (the lookup path, no passwords in this file)

* The Part 1 and Part 2 ZIP passwords live only in the owner's PRIVATE repository `smartapps000-hub/Telugu-voice-apk`, branch
  `video-project-sources`, file `secrets/calendar-passwords.md`. When the owner asks for a password, a session attaches that repository
  (`add_repo`) and reads it:
  `gh api "repos/smartapps000-hub/Telugu-voice-apk/contents/secrets/calendar-passwords.md?ref=video-project-sources" --jq .content | base64 -d`,
  then gives it to him in the reply only. Writes go by `git push` to that branch, and only after `gh api repos/smartapps000-hub/Telugu-voice-apk
  --jq .private` prints `true`. Never copy a password into a public file, a release, a YouTube text, a commit or a branch name (CLAUDE.md Rules B, M).

## 1c. Standard assets and render quality

* **Face welcome clip:** `assets/brand/face-intro-welcome.mp4` (registry `assets/brand/manifest.json`): the owner's own, **uncut** "Hi everyone, welcome back to the
  AiTechApp" (3.48 s, speech 0.0-3.14 s), from `dyRD6po4Ckw` 17.27-20.75 s, with a very soft vignette (`face-intro-welcome-plain.mp4` = no vignette). The
  standard human-face welcome for every video (Part 2: `p2-welcome`). 16:9, never cropped, his voice untouched, never replaced by an avatar. The first version
  lost its audio after "Hi everyone" (my fade bug), fixed 9 Dec 2026: check the dB envelope and a transcript after any re-cut. Listen once to confirm "App" vs
  "Apps" (the captions say "Apps").
* **Render quality rule (9 Dec 2026):** draft previews may be fast 720p; **every final production render must be native 4K 3840x2160 (60 fps)
  before it goes to YouTube, never 1080p or 720p** (CLAUDE.md Rule C). Part 2's draft: `video/scripts/p2-draft-voice.py` + `p2-draft-preview.py`
  (history: the voice is now Google AI Studio `Charon`, section 1d / `video/docs/part2-tts-charon.md`).

## 1d. Token saving: "Generate Only What Is Requested" and "Ask Before Heavy Runs" (owner, 9 Dec 2026, permanent)

* **Generate Only What Is Requested.** Never auto-render full preview videos or run heavy multi-minute pipelines unless explicitly instructed. Produce only
  the asset the current review step needs (script only, audio only, intro clip only). A render nobody asked for is a defect.
* **Ask Before Heavy Runs.** Before a step that needs heavy tokens or compute (a full Remotion render, large multi-video downloads, many paid vidIQ calls,
  a model download), ask one short line first and wait. Light work just runs.
* **Review order:** voice → clips → script → his approval → picture; the session stops at the approval point (CLAUDE.md Rule N).
* **Hook bank:** `video/docs/hook-library.md` (opening / mid-roll / closing hooks with `[TOPIC]`, `[FILE_TYPE: PLP/PSD/Font]`, `[YEAR]`; the research behind them;
  the dual-ring callout spec; the Telugu pronunciation map). Read it before writing any new video's first 15 s; the Part 2 script (third revision) uses it.

## 1e. Visual, SFX, mute-test and community-theme rules (owner, 9 Dec 2026, permanent)

Full text: `.claude/skills/aitechapp-video-style/SKILL.md` (load it for any video plan, storyboard, preview or render). In short: **Mute-Test** (every beat understandable with the sound off: kinetic Telugu
phonetic subtitles, word-synced B-rolls, cursor taps, UI click SFX); visuals above Part 1 (**3D emboss + metallic gold / silver diagonal light-sweep** on the sheets and headings); the **riffle card-shuffle layer cascade** with
paper SFX (never omitted) and the Alight Motion paper-pull / pointer-arrow reference (the owner has to name the two promo videos: the two shorts that looked like them, `8yVcl_CYK5o` and `RL8N81M3qRg`, are static posters); authentic **shop / Hindu temple / Christian (Dec 25, Advent, John 3:16) / Islamic (Milad-un-Nabi, Hijri,
Jummah)** themes on the same sheet; `ANU FONTS` / `TELUGU FONTS` chips; and the signature story arc. Voice: Google AI Studio `Charon`, profile in `video/config/voice-profile.json`, built by
`video/scripts/p2-charon-tts.py` + `p2-charon-mix.py` (measured by `voice-profile-build.py`); the Gemini key lives only in `~/.config/aitechapp/secrets.env` (outside Git; the container is ephemeral, so a new session needs it again).
Rule N applies to all of it: no full render without his yes.

## 2. Release train

| Step | State on 8 Dec 2026 | Next action | Owner decision needed |
|---|---|---|---|
| Part 1 (Jan-Jun) ZIP + video `O4ixLYN2Bsk` | public since 7 Dec, link `tinyurl.com/23ema5zj`, video untouched | wait for about 24 h of Studio data | confirm, then swap the description link to the direct Release URL and post the pinned comment (`video/docs/part1-pinned-comment-password.md`) |
| Part 1 clean-named ZIP `2027-Telugu-Calendar-Part1-Jan-Jun.zip` | same bytes as the published ZIP (65,652,749 bytes, sha256 `08377ee7...052250e`); **live as Release `2027-part1` (9 Dec), link checked** | none | none |
| Part 2 (Jul-Dec) sheets | logo frame `shape22` unlocked in all six; August shows Krishnashtami 24 (AP) / 25 / 26 (TS); December adds 26 Dec (TS); English tags only on those three rows; optional holidays skipped | none | TTD's Plavanga Panchangam does not exist yet (the published one ends 6 Apr 2027): re-check the dates when it appears |
| Part 2 ZIP `2027-Telugu-Calendar-Part2-Jul-Dec.zip` | built with a fresh password (private vault, section 1b), credit note inside; **live as Release `2027-part2` (9 Dec), link checked** | none | none |
| Part 2 video | script third revision 9 Dec (new `p2-hook` = his two hook lines, three retention hooks, face clip at `p2-welcome`); phonetic `Charon` text ready (`part2-tts-charon.md`); **no audio and no render until he approves the voice and script** (Rule N) | his approval of the script and the `Charon` voice; then, only on his yes, a 720p DRAFT / native 4K 60 fps render with `--sfx-cap` audio and the password cards | his approval, his voice recording |
| Next video `p2-more` | promised in Part 2: A4 print at home + a calendar from scratch | script after Part 2 is public | none |
| 2028 parts | no measurable search volume yet | re-check vidIQ mid 2027 | none |
| Channel funnel (playlist, cards, end screen, pinned comment, About text) | Studio-only steps, texts in `video/docs/youtube-studio-handover.md` | owner does them | yes |

## 3. Definition of done for any release video

Rules A-L of CLAUDE.md section 14: password only on screen in two places (Rule A/B), native 4K 60 fps (C), the owner report (D), SEO by
Opus from the channel's own analytics (E), text-free thumbnail bases and the Clean High-CTR type (F), funnel (G), `yt-*` pre-production (H),
ZIP = PLP + true-4K PNG (I), the channel assistant (J), the eight decisions (K), the token and leak guard (L). Never touch `O4ixLYN2Bsk` or
`main` without the owner's word.
