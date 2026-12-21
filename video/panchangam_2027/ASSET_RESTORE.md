# panchangam_2027 — restore checklist

This folder holds the **code** for the AiTechApp 2027 Traditional B&W Panchangam videos (the 8 s teaser `CalHook`, the full `PanchFull` timeline, audio mixers, Blender and piece-partition scripts). It holds no media, no keys and no passwords. The repository is public.

## 0. Gate first (counts and booleans only, never print values)

```
n=0; for i in 1 2 3 4 5 6 7; do [ -n "$(printenv GEMINI_API_KEY_$i)" ] && n=$((n+1)); done; echo "$n/7 GEMINI keys visible"; [ -n "$BWCAL_ZIP_PASSWORD" ] && echo "BWCAL_ZIP_PASSWORD: SET" || echo "BWCAL_ZIP_PASSWORD: MISSING"
```

At `0/7` or `MISSING`: stop with one line. Add `GEMINI_API_KEY_1..7` and `BWCAL_ZIP_PASSWORD` to the **"Sketchware Ai"** environment variables, then open a **new** session (variables only reach a session when it starts).

## 1. Base branch (the code needs it)

The code imports `video/engine/autodynamic/*` and `F.te` from `video/src/engine/tokens.ts`. They exist on `origin/claude/great-noether-r1utqn` (tip `75278f5`, contains `5179e48`) and not on the main-based dev branch. Checked on 21 Dec 2026: a clean checkout of that branch + this folder + `install.py` passes `npx tsc --noEmit` (exit 0).

```
git fetch origin claude/great-noether-r1utqn claude/confident-mayer-tnh9yr
git checkout -b wip/panch-v2 origin/claude/great-noether-r1utqn
git checkout origin/claude/confident-mayer-tnh9yr -- video/panchangam_2027 video/scripts/gemini_keys.py video/scripts/tts_rotate.py video/scripts/panch_script.py
python3 video/panchangam_2027/install.py      # copies src/ + scripts/, registers CalSample, CalExplode, CalHook, PanchFull in Root.tsx, ignores public/calendar/
cd video && npm ci
```

Push only to `claude/confident-mayer-tnh9yr`. Never commit keys, `BWCAL_ZIP_PASSWORD`, media (`.mp4 .wav .mp3 .png .jpg .zip .plp .blend`) or the private H01–H03 photos.

## 2. Private sources repo (`smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`; `add_repo` it, read only)

| Need | Private path | Put it at |
|---|---|---|
| Logos, unaltered: `aitechapp.png` 2000x2000, `pixellab_original.png` 860x909, `za.png` 1536x1536 (sha256 starts f7f60116, da8975a4, af66dcd3) | `sources/character-pack-v9-2/pack/v9/logos/` | `video/public/calendar/logos/` |
| PixelLab UI step frames, 1080x2400 | `sources/references/pixellab-ui-steps/*.png` (+ `derived/s01_home_folder_emblem_painted_for_video.png`) | run `video/scripts/make-pixellab-frames.py` (on the base branch) to make `video/public/captures/pixellab/*` |
| Foley `ui_pop` (Freesound 258269) and `ui_whoosh` (389440) | CC0, staged by `video/scripts/stage-openverse-foley.py` (on the base branch) | `video/public/sfx/cc0/foley/` |

## 3. NOT in any repo — the owner must re-attach in chat

The 12 V10 B&W sheets (4500x6000 PNG) and `Traditional_BW_Calendar_Editable_PLP.zip` (2,824,098 bytes, sha256 starts df70c55a532d; holds `AiTechApp_2027_01_January_V10.plp` … `12_December_V10.plp`). Name them `NN_<Month>_2027_BW.png` in a scratch `png_in/` folder (the scripts in `pieces/` read `png_in/01_January_2027_BW.png`) and check the size and sha256 prefix:

```
01_January 1619905 9611d6251b51   02_February 1520593 1f746953cfca   03_March 1624211 371f262a86de
04_April 1604895 02c3d68baf04     05_May 1579104 0fbd09d345e1        06_June 1605106 d71ad2a21190
07_July 1570360 e26607870a6d      08_August 1725588 36cf554b3171     09_September 1571438 d43c5f5e209e
10_October 1640449 59efb618ba4f   11_November 1568286 f30c2e1e7e17   12_December 1466932 fcd5de71b609
```

Then `pieces/build_asm.py` / `build_sprites.py` partition the January sheet into its layers (`asmPieces.json` is committed). The four `video/public/panch/jan_*.png` crops were cut ad hoc from the January sheet and have no script: redo them. The 05:30 rebuild replaces the 101 loose layers with 10–12 registered slab groups rendered in Blender.

The scripts hard-code their scratch folder as `/tmp/scratch` (with `wt_noether/video` as the Remotion project): point it at your own scratch dir, or symlink `/tmp/scratch`.

## 4. Fonts (all OFL-1.1)

| Font | How |
|---|---|
| Cinzel Bold | `npm pack @expo-google-fonts/cinzel@0.4.2` → `700Bold/Cinzel_700Bold.ttf` |
| Playfair Display Black | `npm pack @expo-google-fonts/playfair-display@0.4.2` → `900Black/PlayfairDisplay_900Black.ttf`; `blender/build_contours_v4.py` expects the name `PlayfairDisplay-Black.ttf` in its `F` folder |
| Anek Telugu 700 / 800 | `npm pack @fontsource/anek-telugu@5.3.1` → `files/anek-telugu-telugu-{700,800}-normal.woff2` → `video/public/fonts/` (+ the OFL text) |
| Alex Brush / Allura | `@fontsource/alex-brush@5.3.1`, `@fontsource/allura@5.3.1`. `scripts/make-signature.py` names Alex Brush in its header; `src/calendar/sigAllura.json` is committed, so no font is needed unless you regenerate. The new 58–60° signature is hand-authored. |

## 5. Freesound CC0 audio

`python3 video/panchangam_2027/restore_freesound.py video/public/sfx/freesound` downloads the 32 listed previews (`freesound_ids.json`) into `raw/<id>.mp3` and checks size + SHA-256. Every listed page shows CC0 1.0 (`creativecommons.org/publicdomain/zero/1.0`).

| ID | Sound | Author |
|---|---|---|
| 713517 | Perspire (Loop), corporate bed | see `freesound_ids.json` |
| 148850 | Tanpura in E | iluppai |
| 448458 | bansuri flute rag jog | Ninad_P |
| 274316 | Ghanta leather mallet (Jai Hind) | the_very_Real_Horst |
| 256508 | Riffle Card Shuffle | Kodack |
| 751337 | Signing a piece of paper (pen; window 0.4–0.9 s) | ffffollron |
| 274129 / 650842 / 132418 | banter cues: vinyl scratch / wrong buzzer / rimshot | jameswrowles / -Andreas / Sajmund |

Mixer: `python3 scripts/panch-audio-mix.py <FS_DIR> <timeline.json> <teaser.wav> <vo dir> <out dir>`. Teaser master: `scripts/calendar-hook-audio-v51.py` via `pipeline/runaudio51.sh`.

## 6. Voices

`python3 video/scripts/tts_rotate.py` → `video/public/vo/<ID>.wav` (38 turns; `gemini-3.8-flash-tts`, fallback `gemini-3.8-flash-lite-tts`; A=Puck, B=Fenrir, H=Charon; rotates over every loaded key on 429/403/503). Convert 24 kHz → 48 kHz and use the measured durations as the master clock.

## 7. Render, Blender

- Timeline: `python3 scripts/panch_timeline.py` → `src/panch/timeline.json`. Render in resumable chunks with `pipeline/render_chunks.sh` (`--concurrency=1`, 1280x720, 30 fps). `pipeline/finalize.sh` muxes and checks.
- Blender: `python3.13 -m venv v && v/bin/pip install bpy==5.3.1`. Eevee needs `libegl1 libgl1-mesa-dri` and then runs on llvmpipe at about 27 s/frame: **use CPU Cycles + OpenImageDenoise at 16 samples** (measured 21 Dec 2026, 4 CPUs, 720p: 101 planes 9.0 s, 12 planes 2.5 s per frame). See `blender/bpy_smoke_stack*.py`. Use Cycles only for the hero windows (T04-03 about 6–8 s, T10-01 about 8–10 s) and push the camera in Remotion.
- No Blender MCP is attached to cloud sessions; script `bpy` directly.
