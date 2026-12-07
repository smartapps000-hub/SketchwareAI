# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)
Updated: 6 Dec 2026 (ninth session part, surgical polish), branch `ccr-02355d3d-3bedst`.

## State
- **PixelLab calendar tutorial Part 1 (Jan-Jun): master v4** = v3 + the owner's second review (rule 25): w17 sheet fan, h1 phrase trim, h2 icons off, h3->h4 `cont`, h5 tail trim, l1 moved into l2 (callout + layered calendars), h6a shop-name scroll + chained zooms, `Key` words, grounded logos. 5:19.7, 1920x1080, 60 fps, crf 15, -14 LUFS / -1.3 dBTP. Chunks 0-1 unchanged, 2-8 re-rendered (the trims shift the timeline).
  Output (git-ignored): `out/master/AiTechApp_2027_Calendar_Part1_FINAL_1080p60.mp4` (410 MB; + `..._review_720p.mp4`, `..._YouTube_1080p60_crf18.mp4` 270 MB, `..._YouTube_4K_2160p60.mp4` 668 MB, Lanczos upscale, -14 LUFS); audio `public/assets/tutorial/master_audio.wav`.
- Single source of truth: `python3 scripts/plp-build.py` -> `src/data/plpTimeline.json` (tracked) + `$S/mst/plp_plan.json`. **Every build run changes the plan: rerun `plp-audio.py`, then `plp-audio-gate.py`** (it refuses a stale report).
  Scenes: `src/scenes/PlpMaster.tsx`, `PlpApp.tsx` (coded picker/menu/dialog/projects), `PlpExtras.tsx` (intro, CalZoom, SavedPhoto, ZipFlow), `PlpOutro.tsx` (closing), `src/engine/{CinemaRig,Glide,Chitti,Canvas,GateProbe}.tsx`.
- Gates (design-skill rules 11-24): bundle -> `wv/bin/python scripts/plp-gate.py --jobs 4` (5 s stills) **and once `--every 0.7`** (dense: found the h2 menu clip, the h3 arrow over a label, the CalZoom pill measure); outro: mute / textless (`--props='{"textless":true}'`) / full.
- Render: `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `BUNDLE=/tmp/plpbundle npx remotion bundle ...`, `bash scripts/plp-render.sh 2300 3` (resumable chunks; delete only the chunks a fix touched), `bash scripts/plp-final.sh`.
- Closing kit (V7.0): `CinemaRig` / `Plane` / `GroundShadow` / `GridLights` / `dofBlur` / `moveBlur`. Only the closing uses it; the other 30 scenes keep the approved 2D camera.

## Known gaps (told to the owner)
- Coded screens (no capture exists): ZArchiver list/menu/dialog, PixelLab picker/menu/dialog/projects; real screenshots r01-r06/r03c elsewhere. The raw XRecorder video was never received, so the "authentic PNG export sequence" was not rebuilt.
- Not built from V7.0: paper-choreography modules, full CinemaRig for all scenes, StudioLightingRig module, RackFocus/MotionSfxBus/SpeechAwareBgm/RenderQualityGate as separate modules, the hook stays the approved sample.
- Outro people are silhouettes, the flag is drawn in code (no footage, no mascot salute). s01 shows the AiTechApp emblem painted over the old icon; the old "Ai Tech Apps YOUTUBE" avatar is painted out of s02-s06 (`scripts/ui-clean-avatar.py`). SFX picked by spectrum, not auditioned; BGM synthesized; Telugu ASR approximate; w10@3.5 s is a 0.1 s caption-page swap and 29 cuts open with a 0.07-0.37 s empty studio (rule 13 allows 0.35 s; judged, reported).
- Old zip passwords are in git history (157e0c6, 4a6b5d1): change them or authorize a history rewrite.

## Waiting for the owner
1. Part 1 `O4ixLYN2Bsk` is uploaded Private, scheduled Mon 7 Dec 2026 12:00 UTC (5:30 PM IST); ZIP + `tinyurl.com/22zdxeko` verified (HTTP 200, sha256 ok; is.gd is blocked in India: never use it). SEO (Opus subagent, 7 Dec): 23 tags / 8 hashtags / keyword description saved, schedule intact. Thumbnails V1 Main / V2 Chitti / V3 shop name: `assets/youtube-thumbnails/part1/`, sources `video/thumbnails/` (V1 is live; the owner runs Studio Test & Compare). Text-free bases + typography prompt (Rule F, 7 Dec): `assets/youtube-thumbnails/part1-bases/`, `video/thumbnails/bases/` (the owner puts the type on with an image model; none scored or set on the video yet). One combined thumbnail from all three bases: `video/thumbnails/bases/combined-prompt.md` (+ `Combined_LayoutGuide_NOT_FINAL`); its shadows are NOT from the owner's yellow-colour-theory short, which was never found (asked him for the link / file). Icons now flat + translucent BEHIND the product (owner's correction). Verified PNG links (commit f55b7ec, HTTP 200, sha ok): Base 1 `tinyurl.com/25rdepkj`, Base 2 `tinyurl.com/2xj7226n`, Base 3 `tinyurl.com/24amd2tb` (the first set, cb68382, is superseded). Corrections name a scene id (`plpTimeline.json`) and touch only that scene.
2. Standing rules A-D, hosting / upload / best-time facts and the automatic Part 2 pipeline: `CLAUDE.md` section 14 (read it first; no password in any tracked file). The YouTube verification link is the only step the owner must tap.

## Commands
- `add_repo smartapps000-hub/Telugu-voice-apk`, `bash scripts/fetch-sources.sh`, `cd video && npm ci`.
