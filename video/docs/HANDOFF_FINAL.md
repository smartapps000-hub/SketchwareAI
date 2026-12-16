# Hand-off: video #1 `christian-2027-standalone`, final cut v1.8.0 (16 Dec 2026)

This file did not exist on the branch when the take-over directive named it; it is written now so the next session starts from facts.
Branch: `claude/great-noether-r1utqn` (public repository `smartapps000-hub/SketchwareAI`). No pull request was opened; `main` and `binaries` are untouched.

## What the cut is
* 1920 x 1080, 60 fps, H.264 + AAC, about 5:55. Script v1.5.0 / v1.6.0 text, 50 TTS turns (`gemini-3.8-flash-lite-tts`), 33 scenes.
* **Framed cast (v1.8.0):** every character is a waist-up cut-out inside a rounded studio card (`engine/autodynamic/CastCard.tsx`): soft shadow,
  spring entrance, breathing scale 1.00 -> 1.015, orange focus ring on the speaker (red for Madam's scolds), listeners dimmed by `/effects spotlight`.
  Card widths and positions come from `AutoStageDirector.cardRow / cardArea` (the phone, chips and inserts keep their own zones).
* **Captions:** one line, kinetic, ink `#111114` on a bottom 18 % floor fade into `#F5F5F7` (`CAPTION_FADE_H`).
* **Audio:** Gemini TTS voices, cleared Mixkit beds + CC0 accents (see `engine/rivalry/sources.json`), 450 ms breaths at four Navarasa changes
  (`stage.breath` on S01B Madam's entry, S01F Samba's entry, S10D the 4K reveal, S12A the finale), 80-120 ms gaps everywhere else.
  Mastered by `scripts/master-audio.sh`: -15.0 LUFS integrated, -1.5 dBTP (measured with ffmpeg ebur128).

## What exists and what does not (poses)
* **Chitti** has real multi-pose cut-outs (R01 / R02 / R13 sheets and the concept plate): open palms, lapel, presenting / pointing, phone, explaining,
  index-fingers-up (finale), shrug. R02 poses are small in the sheet (about 50 px of head) and are upscaled once: softer than the R13 / concept ones.
* **Madam, Samba and Editor A have ONE clean pose each** (arms at the sides). `A01_Ananya_Concept.png` ("07 Disagree / Hand Stop") and the "D01 Dynamic
  Poses" sheet named in the directive do **not exist** in the private repository, in the V4 / V9.2 packs or in Google Drive (searched). The rig's arm layers
  leave sleeveless shoulders and the editor's crying / irritated / celebrating variants carry painted mouths: both unusable. Variety for the humans comes from the
  closer chest-up crop on emotional lines, card motion (Madam's lunge and shake, Editor A's sob) and the focus ring. Drop the missing sheets into
  `sources/character-pack-v4/` and add their boxes to `scripts/make-poses.py`; the pose table (`engine/autodynamic/poseTable.ts`) regenerates.
* **No head nod:** the 2-3 degree nod of Chitti was not built, because the standing rule is "zero rotation anywhere" (tested in `test-stage-director.cjs`).
  Breathing and a speaking push replace it.
* No lip-sync, no expression change, no cartoon switch (all declined or impossible with the supplied plates).

## Re-render
```
cd video
python3 engine/rivalry/christian_script.py && python3 engine/rivalry/episode.py check --timeline scripts/christian-timeline.json --scripts scripts
python3 engine/rivalry/assemble.py --timeline scripts/christian-timeline.json --manifest out/tts-v5/christian/manifest.json --analysis out/tts-v5/analysis.json \
  --captions out/tts-v5/captions.json --layers out/plp/christian-layers.json --out out/preview/christian7 --mode draft --sfx-manifest engine/rivalry/sfx-manifest.json
export REMOTION_BROWSER=/opt/pw-browsers/chromium PATH=$PWD/node_modules/.bin:$PATH
MASTER=1 SCALE=1 CRF=18 CHUNK=2700 bash scripts/preview-rivalry.sh out/preview/christian7     # about 4 min per chunk on 4 CPUs, 8 chunks
python3 -I scripts/build-sources.py
```
Do not edit `src/` or `engine/autodynamic/*.tsx` while chunks render: each chunk bundles the sources again. Private media (poses, plates, PixelLab layers, Mixkit beds)
come from `bash scripts/fetch-sources.sh` after `add_repo smartapps000-hub/Telugu-voice-apk`.

## Not in git, on purpose
The finished MP4 holds the owner's likeness, his private PixelLab screenshots and Mixkit beds whose licence body nobody has read, so it is delivered
as a file, never committed to this public repository. Nobody has listened to the voices, beds or Foley; every claim above about audio is machine-measured.
