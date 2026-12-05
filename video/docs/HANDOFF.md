# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)
Updated: 5 Dec 2026 (sixth session part), branch `ccr-02355d3d-3bedst`.

## State
- Teaser v2.1.8 (35 s) + Jai Hind sting built earlier; film clips OFF (`MEMES[].file` null); lean workflow live; Sonnet default.
- **PixelLab calendar tutorial Part 1 (Jan-Jun): FULL MASTER built on the owner's "I'm ready"** (6:21.5, 1920x1080, 60 fps, crf 15, yuv420p, +faststart, -14 LUFS / -1 dBTP).
  Output (git-ignored): `out/master/PlpTutorial_Part1_master.mp4`; chunks `out/master/chunk_NN.mp4`; audio `public/assets/tutorial/master_audio.wav`.
- Single source of truth: `python3 scripts/plp-build.py` (edit decision list: voice pieces, scenes, captions, SFX cues) -> `src/data/plpTimeline.json` (tracked) + `scratchpad/mst/plp_plan.json`
  (plan for the audio). Scenes: `src/scenes/PlpMaster.tsx` (+ `PlpApp.tsx` coded PixelLab / ZArchiver UI, `src/engine/Glide.tsx` logo glide, dashed arrows, cursor, ThinPhone).
- Render: `bash scripts/plp-render.sh 2300 3` (resumable chunks, ~3.5-5 min each on 4 CPUs). Audio: `wv/bin/python scripts/plp-audio.py --plan PLAN --rec rec48.wav --gen gen48.wav`
  (his voice: highpass 60 + light afftdn only; both voices -16 LUFS then his x1.04, AI x0.975; synthesized BGM <= 5 % (2.5 % under speech); SFX from the private library by name).
- Mux: ffmpeg concat copy of the chunks + master wav -> AAC 320k (`-t 381.5333`).
- Zips (in `out/`, git-ignored): `AiTechApp_2027_Calendars_Jan-Jun_PLP.zip`, `AiTechApp_2027_Calendars_Jul-Dec_PLP.zip`; passwords only in the private `links.md` and the chat.
- Plan / rules: `docs/pixellab-tutorial-5050-plan.md`, `docs/styleguide.md` and `.claude/skills/design-skill/SKILL.md` (permanent quality checklist, locked 5 Dec).

## Known gaps (told to the owner)
- Voice share 59.8 % his / 40.2 % AI (AI E1-E12 audio does not exist); "50 likes" segment at 61-69 % (starts a little under 65 %); no per-word captions for his voice (step titles / callouts only).
- PixelLab / ZArchiver screens are coded (face-cam is burned into every recording; inpainting failed); SFX picked by spectrum, not auditioned; library SFX licence unknown (never in the repo); BGM synthesized.
- Password halves: only 1A / 1B are shown (2A / 2B appear locked); E5 / E7 "verify vs real PixelLab" lines not applicable (E-clips absent).

## Waiting for the owner
1. Watch the master: voices, SFX levels, BGM level, the likes segment position, the coded UI look. Corrections name a `MARKERS` / scene id (`plpTimeline.json` ids w3..w26, h1..h6c, l1, l2) and touch only that scene.

## Commands
- `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`, `add_repo smartapps000-hub/Telugu-voice-apk`, `bash scripts/fetch-sources.sh`.
