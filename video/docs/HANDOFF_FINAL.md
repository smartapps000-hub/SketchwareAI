# Hand-off: video #1 `christian-2027-standalone`, v2.0.0 RELEASE (18-19 Dec 2026)

Branch: `claude/great-noether-r1utqn` (public repository `smartapps000-hub/SketchwareAI`). No pull request was opened; `main` and `binaries` are untouched.
This file replaces the v1.9.0 hand-off. CLAUDE.md section 21 holds the rules (section 20 the v1.9.0 base); this file holds the commands and the honest state.

## What the cut is
* 1920 x 1080, 60 fps, H.264 High@L4.2 + AAC 48 kHz stereo, **5:17.4** (19,045 frames), 39.6 MB, -15.0 LUFS, -1.30 dBTP, one MP4 (`out/final-v2.0.0/Sketchware_AI_Christian_2027_Calendar_v2.0.0.mp4`, not in git).
  50 TTS turns (all `gemini-3.8-flash-lite-tts`), 33 scenes. Everything of v1.9.0 stays (background-only cast, six-sheet opening, Telugu meme pills, gates).
* **Six fixes** (CLAUDE.md section 21): the 00:54 "laugh" = the bibhatsa sting (`stage.no_sting`), meme pills = Telugu punchline only and clear of the PRINT SHOP header, S08D shows the Layers panel
  with the header lock (no save-as popup), jpg -> png dialogs swap instantly, C01-15 "గెంటేస్తా" re-rolled, order chat types faster and the workflow card holds about 4.5 s.
* **No empty dot grid:** situation scenes keep the next demo's phone on screen (`stage.preroll`) with word-locked hints, chips and CC0 UI sounds; micro-graphics `ZipBurst` (S02S) and
  `DateWarn` (S04S); a 31.7 s finale end screen (six sheets + three Telugu badges). Longest foreground-free stretch 1.9 s (gate `NO_EMPTY_FOREGROUND`, limit 3.0 s).
* Pacing: `tighten_pauses.py --min-ms 300 --target-ms 220` (119 cuts, 36.6 s) -> tts-v7.

## The fail-closed gate (nine gates)
`python3 scripts/final-gates.py --assembly out/preview/christian10/assembly.json --manifest out/tts-v7/christian/manifest.json --final <mp4> --stills out/final-v2.0.0/stills --sheet out/final-v2.0.0/contact_sheet_10_stills.jpg --inspection out/final-v2.0.0/inspection.json`
-> NO_CHARACTER_BOXES, BG_OPACITY_CAP, NO_SKETCHWARE_LEAK, NO_TRUNCATED_TINYCHARTS, NO_DEBUG_HUD, AUDIO_GATES (now with the no-sting check and runtime 5:10-5:20), VISUAL_STILLS_CHECK
(ten stills from `scripts/final-stills.py`: 00:17 / 00:54 / 01:36 / 02:05 / 03:36 / 04:13 / 04:34 / 05:05 / 05:22 + a situation fill), NO_EMPTY_FOREGROUND, V2_POLISH. Result: ALL 9 PASS
(`out/final-v2.0.0/gates.txt`). Exit code 1 means **do not deliver**.

## Re-render
```
cd video
python3 engine/rivalry/christian_script.py && python3 engine/rivalry/episode.py check --timeline scripts/christian-timeline.json --scripts scripts
# TTS (one turn: add --only C01-15 and drop --resume), from the repo root:
node scripts/gemini-api.mjs skit video/out/tts-v5/christian-skit.json --out video/out/tts-v5/christian --resume --model gemini-3.8-flash-lite-tts
python3 engine/rivalry/analyze.py out/tts-v5/christian/manifest.json --fps 60 --out out/tts-v5/analysis.json
python3 engine/rivalry/tighten_pauses.py out/tts-v5/christian/manifest.json out/tts-v5/analysis.json --out out/tts-v7/christian --min-ms 300 --target-ms 220
python3 engine/rivalry/analyze.py out/tts-v7/christian/manifest.json --fps 60 --out out/tts-v7/analysis.json
python3 engine/rivalry/captions.py out/tts-v7/christian/manifest.json --analysis out/tts-v7/analysis.json --out out/tts-v7/captions.json
node ../scripts/gemini-api.mjs verify out/tts-v7/christian/manifest.json --model gemini-3.1-flash-lite     # ~4 min, from the repo root with video/ prefix
python3 engine/rivalry/assemble.py --timeline scripts/christian-timeline.json --manifest out/tts-v7/christian/manifest.json --analysis out/tts-v7/analysis.json \
  --captions out/tts-v7/captions.json --layers out/plp/christian-layers.json --out out/preview/christian10 --mode draft --sfx-manifest engine/rivalry/sfx-manifest.json
export REMOTION_BROWSER=/opt/pw-browsers/chromium PATH=$PWD/node_modules/.bin:$PATH
MASTER=1 SCALE=1 CRF=18 CHUNK=2700 bash scripts/preview-rivalry.sh out/preview/christian10     # 8 chunks, about 5 min each; a container restart kills it: run the same line again
bash out/final-v2.0.0/encode.sh      # two-pass, level 4.2 (1080p60 does not fit level 4.1)
python3 scripts/final-stills.py --assembly out/preview/christian10/assembly.json --video <mp4> --out out/final-v2.0.0/stills --sheet out/final-v2.0.0/contact_sheet_10_stills.jpg
python3 -I scripts/build-sources.py out/tts-v7/christian/manifest.json out/preview/christian10/assembly.json
```
Do not edit `src/` or `engine/autodynamic/*.tsx` while chunks render. Private media (plates, poses, PixelLab layers, `plp-pages`, Mixkit beds) come from `bash scripts/fetch-sources.sh`
after `add_repo smartapps000-hub/Telugu-voice-apk`.

## Schedule
**Not scheduled by Claude** (no YouTube upload scope here; vidIQ upload costs credits and needs the owner's yes). `docs/youtube-christian-2027.md` holds the title, description with chapters,
tags, pinned comment and thumbnail text; schedule in Studio for **2026-12-19 17:35 IST** (`publishAt = 2026-12-19T17:35:00+05:30`). The live video `M0jnoB1Ovh4` was not touched.

## Honest limits
* **Nobody has listened** to the voices, the Mixkit beds, the CC0 Foley or the synthesized accents; every audio claim is machine-measured. The C01-15 "గెంటేస్తా" fix is judged by four
  transcription votes, which are noisy on that word: the owner's ear decides. `verify` flags C02-03 / C06-02 / C08-03 / C10-03 / C12-05 for coverage (tails >= 0.88).
* The V9.2 accents tap / success_chime / error_tick / low_pulse / rimshot / scratch are **synthesized** (CC0 pack); the rest of the accents are Openverse CC0 recordings.
* No lip-sync, no expression change (single-pose plates), no cartoon switch. The phone wallpaper of the home-screen capture shows grey vertical streaks (the owner's screenshot as supplied).
* H.264 level 4.1 cannot carry 1920x1080 at 60 fps; the file is High@L4.2.

## Not in git, on purpose
The finished MP4 holds the owner's likeness, his private PixelLab screenshots and Mixkit beds whose licence body nobody has read, so it is delivered as a file,
never committed to this public repository.
