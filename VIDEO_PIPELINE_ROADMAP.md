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
* **Harness limit (8 Dec 2026):** the session proxy answers HTTP 403 "Creating, editing, or deleting releases is not permitted for this session
  type" even with a valid token. One attempt per repository per session; on the 403 stop and hand the owner
  `video/hosting/part2-direct-download/release-workflow.yml` (run from his phone) or the Releases page steps. No other route.
* Before every push: `bash video/scripts/install-hooks.sh` (once per clone), then the pre-push hook scans every outgoing commit for
  `github_pat_`, `ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_` and the live token values (`video/scripts/secret-scan.sh`, prints path:line only), and
  `pw-tool.py check` runs for the Part 2 password folder when `PW_CHECK_DIR` is set. Full text: CLAUDE.md Rule L.

## 2. Release train

| Step | State on 8 Dec 2026 | Next action | Owner decision needed |
|---|---|---|---|
| Part 1 (Jan-Jun) ZIP + video `O4ixLYN2Bsk` | public since 7 Dec, link `tinyurl.com/23ema5zj`, video untouched | wait for about 24 h of Studio data | confirm, then swap the description link to the direct Release URL and post the pinned comment (`video/docs/part1-pinned-comment-password.md`) |
| Part 1 clean-named ZIP `2027-Telugu-Calendar-Part1-Jan-Jun.zip` | same bytes as the published ZIP (65,652,749 bytes, sha256 `08377ee7...052250e`); not yet a Release asset | owner publishes the Release (workflow or Releases page) | none |
| Part 2 (Jul-Dec) sheets | logo frame `shape22` unlocked in all six; August shows Krishnashtami 24 (AP) / 25 / 26 (TS); December adds 26 Dec (TS); English tags only on those three rows; optional holidays skipped | none | TTD's Plavanga Panchangam does not exist yet (the published one ends 6 Apr 2027): re-check the dates when it appears |
| Part 2 ZIP `2027-Telugu-Calendar-Part2-Jul-Dec.zip` | built with a fresh password kept outside every repository, credit note inside | owner publishes the Release | give him the password in the report only |
| Part 2 video | script final (`video/docs/part2-script-final.md`), recording by the owner | render native 4K 60 fps with `--sfx-cap` audio and the password cards after the voice exists | his voice recording |
| Next video `p2-more` | promised in Part 2: A4 print at home + a calendar from scratch | script after Part 2 is public | none |
| 2028 parts | no measurable search volume yet | re-check vidIQ mid 2027 | none |
| Channel funnel (playlist, cards, end screen, pinned comment, About text) | Studio-only steps, texts in `video/docs/youtube-studio-handover.md` | owner does them | yes |

## 3. Definition of done for any release video

Rules A-L of CLAUDE.md section 14: password only on screen in two places (Rule A/B), native 4K 60 fps (C), the owner report (D), SEO by
Opus from the channel's own analytics (E), text-free thumbnail bases and the Clean High-CTR type (F), funnel (G), `yt-*` pre-production (H),
ZIP = PLP + true-4K PNG (I), the channel assistant (J), the eight decisions (K), the token and leak guard (L). Never touch `O4ixLYN2Bsk` or
`main` without the owner's word.
