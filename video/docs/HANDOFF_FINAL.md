# Hand-off: video #1 `christian-2027-standalone`, FINAL LOCK v1.9.0 (17 Dec 2026)

Branch: `claude/great-noether-r1utqn` (public repository `smartapps000-hub/SketchwareAI`). No pull request was opened; `main` and `binaries` are untouched.
This file replaces the v1.8.0 hand-off: the framed cast cards are gone. CLAUDE.md section 20 holds the rules; this file holds the commands and the honest state.

## What the cut is
* 1920 x 1080, 60 fps, H.264 High + AAC 48 kHz stereo, **5:28** (19,695 frames). Script v1.5.0 / v1.6.0 text with the v1.9.0 line fixes, 50 TTS turns
  (all `gemini-3.8-flash-lite-tts`), 33 scenes. One MP4, faststart, no archive parts.
* **Characters are background only** (`engine/autodynamic/AmbientActor.tsx`): no box, card, border, shadow or ring; opacity 0.30 for the speaker (hard cap 0.32), 0.16 for silent
  listeners (cap 0.18), smooth fades, desaturated and warm-blended, a feathered bottom mask into `#F5F5F7`, no rotation. They sit on z-layer `cast` (2) below the
  foreground layer (30) that holds sheets, phone, chips, memes, inserts and captions (`AutoStageDirector.Z`).
* **Six real 2027 Christian sheets in the opening** (`engine/autodynamic/SheetShowcase.tsx`, `plan_sheet_runs` in `assemble.py`): hero 0-17.3 s (one sheet at a time, dims
  only while the chat bubble / receipt are in), a slow six-sheet strip 17.3-51.65 s, a 3 x 2 fan 51.65-88.9 s, a pop whoosh / pop on each entry.
* **Pacing:** `engine/rivalry/tighten_pauses.py` shortens in-turn pauses of 400 ms or more to 300 ms (88 cuts, 24.9 s); the four 450 ms rasa breaths stay.
* **Meme labels** in Telugu script (the owner's text) on `engine/rivalry/christian_script.py` memes #13 #18 #4 #94 #96; #9 carries my own line.
* **Tinycharts** finish at 2.0 s and hold 2.15 s; **Teardown** holds 3.05 s with a flat right-hand legend. The Orbit previews and every Build / Blocks tile are deleted.
* **Found in the stills of the first full render and fixed before delivery:** the print-shop workers walked behind the see-through actors (a dark smear inside a face): `Factory` now fades a worker
  within `AMBIENT.slot * 0.38` px of any actor's seat (`workerVisibility`, `RivalryStage.shopAvoid`); the workflow diagram's step cards were 38 px tall for a 25 px label + 15 px sub line (text crossed
  the outline): `SeeCodeFlow` card is `h - 62` tall. Only chunks 0, 1, 6, 7 held those frames and were rendered again.
* **Audio:** the 00:59 record scratch is removed (nothing within 0.5 s before "nuvvu teesey vellipo"); Madam C01-02 = "నువ్వు దేనికీ పనికిరావురా!", C01-14 "తలతిక్కగా",
  C11-02 now ends "ఉద్యోగం భద్రం!" (the English-sounding "జాబ్ సేఫ్" was read as English by the transcriber twice); caption "white kyaalendar". Master -15 LUFS / -1.5 dBTP.

## The fail-closed gate
`python3 scripts/final-gates.py --assembly out/preview/christian9/assembly.json --manifest out/tts-v6/christian/manifest.json --final <mp4> --stills <dir> --sheet <jpg> --inspection <json>`
prints PASS / FAIL for NO_CHARACTER_BOXES, BG_OPACITY_CAP (runs `scripts/gate/ambient-sweep.cjs` over every frame), NO_SKETCHWARE_LEAK, NO_TRUNCATED_TINYCHARTS
(`scripts/gate/chart-ssr.cjs` server-renders the chart; a negative control at 1.5 s must read "2 M"), NO_DEBUG_HUD, AUDIO_GATES (tsc, test:rivalry, test:engines, check:text,
episode.py check, gemini-api tests, captions, the 00:59 window, one TTS model, 50 / 50 turns transcribed, runtime 5:25-5:35 and, with `--final`, ffprobe + loudness + size) and
VISUAL_STILLS_CHECK (ten stills, one contact sheet, a written inspection per still). It exits non-zero if any gate fails: **do not deliver then.**

## Re-render
```
cd video
python3 engine/rivalry/christian_script.py && python3 engine/rivalry/episode.py check --timeline scripts/christian-timeline.json --scripts scripts
python3 engine/rivalry/episode.py skit --timeline scripts/christian-timeline.json --scripts scripts --prefix christian --out out/tts-v5/christian-skit.json
node ../scripts/gemini-api.mjs skit out/tts-v5/christian-skit.json --out out/tts-v5/christian --resume --model gemini-3.8-flash-lite-tts   # from the repo root
python3 engine/rivalry/analyze.py out/tts-v5/christian/manifest.json --fps 60 --out out/tts-v5/analysis.json
python3 engine/rivalry/tighten_pauses.py out/tts-v5/christian/manifest.json out/tts-v5/analysis.json --out out/tts-v6/christian --min-ms 400 --target-ms 300
python3 engine/rivalry/analyze.py out/tts-v6/christian/manifest.json --fps 60 --out out/tts-v6/analysis.json
python3 engine/rivalry/captions.py out/tts-v6/christian/manifest.json --analysis out/tts-v6/analysis.json --out out/tts-v6/captions.json
python3 engine/rivalry/assemble.py --timeline scripts/christian-timeline.json --manifest out/tts-v6/christian/manifest.json --analysis out/tts-v6/analysis.json \
  --captions out/tts-v6/captions.json --layers out/plp/christian-layers.json --out out/preview/christian9 --mode draft --sfx-manifest engine/rivalry/sfx-manifest.json
export REMOTION_BROWSER=/opt/pw-browsers/chromium PATH=$PWD/node_modules/.bin:$PATH
MASTER=1 SCALE=1 CRF=18 CHUNK=2700 bash scripts/preview-rivalry.sh out/preview/christian9     # 8 chunks, about 5 min each on 4 CPUs
# one-bundle stills of a not-yet-rendered frame list:  node scripts/stills-rivalry.mjs out/preview/christian9 out/stills 0.6667 <frame...>
# final encode (two-pass, level 4.2 because 1080p60 does not fit level 4.1), stills + sheet:  python3 scripts/final-stills.py --assembly ... --video <mp4> --out <dir> --sheet <jpg>
python3 -I scripts/build-sources.py out/tts-v6/christian/manifest.json out/preview/christian9/assembly.json
```
Do not edit `src/` or `engine/autodynamic/*.tsx` while chunks render: each chunk bundles the sources again. Private media (plates, poses, PixelLab layers, `plp-pages`, Mixkit beds)
come from `bash scripts/fetch-sources.sh` after `add_repo smartapps000-hub/Telugu-voice-apk`.

## Honest limits
* **Nobody has listened** to the voices, the Mixkit beds, the CC0 Foley or the synthesized accents; every audio claim is machine-measured (loudness, transcription, cue times).
* The V9.2 accents tap / success_chime / error_tick / low_pulse / rimshot / scratch are **synthesized** (CC0 pack); ui_pop / ui_whoosh / touch_tap / receipt / cloth / paper are Openverse CC0 recordings.
* No lip-sync, no expression change (single-pose plates), no cartoon switch. The code-drawn views (ZArchiver file list, project grid) carry no "illustrative" tag any more.
* H.264 level 4.1 cannot carry 1920x1080 at 60 fps (it stops at about 1080p30); the file is High@L4.2. A level-4.1 label would be non-conformant.

## Not in git, on purpose
The finished MP4 holds the owner's likeness, his private PixelLab screenshots and Mixkit beds whose licence body nobody has read, so it is delivered as a file,
never committed to this public repository (a copy may sit in the private `Telugu-voice-apk` repository under `deliveries/`).
