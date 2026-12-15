# AiTechApp Full Complete Master Pack V9.2: audit, storage and what the engine uses

Audited 15 Dec 2026 for the owner's "download, unpack and audit ... execute V1-V9.2 zero-omission 4-engine build"
directive. This page is the **honest inventory**: it lists what the pack really holds, what it does not hold, where each
piece is stored and which part of `video/engine/autodynamic/` and `video/src/engine/RivalryStage.tsx` uses it.
Nothing here claims an asset that is absent.

## 1. The file, and how a fresh session gets it

| | |
|---|---|
| Name | `AiTechApp_Full_Complete_Master_Pack_V9_2.zip` |
| Size / entries | 212,981,651 bytes, 169 entries, 213.7 MB unpacked (`unzip -t` clean, no `..` or absolute paths) |
| SHA-256 | `050080d22484f00bb5532f9a859993cbedb7f86e6efb83b9e983bcf607340b69` |
| Source | the owner's Google Drive (file id and links stay in the private `sources/links.md` and `PACK.md`, never in this public repository) |
| Private copy | `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, `sources/character-pack-v9-2/` (`PACK.md`, `SHA256SUMS`, `pack/`, `guides/`, `guides-text/`, `nested-archives.json`) |
| Public copy (this folder) | text only: the master prompt, the V9 production guide text, `VERIFICATION.md`, `LICENSE_AUDIO.txt`. The owner's full name is replaced by "Samba (owner)". |

**A fresh session, no access problem:** `add_repo smartapps000-hub/Telugu-voice-apk` (read is enough), then
`bash video/scripts/fetch-sources.sh` from this checkout. The V9.2 block verifies `SHA256SUMS`, then copies the media
the Remotion engine needs into `video/public/v9/` (git-ignored). If `add_repo` is refused: the Google Drive connector
(`download_file_content` by the file's title) or the `curl` line in the private `PACK.md`; if all fail, tell the owner.
Never recreate characters from memory and never substitute generated logos.

**Untrusted archive rules used for the audit:** the zip was unpacked into its own empty directory, scripts ran from
another directory, Python read it with `-I`. The nested `archive/AiTechApp_V1_V9_Complete_Source_Archive.zip`
(168,011,417 bytes, 646 members / 238 unique objects, every member sha-verified against its manifest) was unpacked the same
way. Its three private photographs `human_reference/H01-H03` are **byte-identical** to the copies already isolated for V4,
were moved outside every repository (`/root/private-human-ref/`, mode 700) and are never copied into this repository,
never sent to an online image or video service, never used by any render.

## 2. Privacy classes

| Class | Items | Where |
|---|---|---|
| Owner's photographs | `human_reference/H01-H03` | private repo only (V4 folder); nowhere else |
| Owner's likeness (opt-in) | `v9/rigs/samba/*`, `v9/reference/samba_concept.png`, every Samba layer | private repo + git-ignored `video/public/v9/`; used only because the owner asked for Samba in video #1 |
| Third-party marks | `v9/logos/pixellab_original.png`, `green_pixel_app.png`, `za.png` | private repo + git-ignored; shown unaltered, never redrawn |
| Own marks | `aitechapp.png`, `sketchware_ai.png` | private repo + git-ignored (the app icon is also in `video/public/brand/`) |
| Fictional / generic rigs | `ananya`, `editor`, `chitti` layers | private repo + git-ignored (layered cut-outs of the pack's concept art) |
| Public | JSON configs (name redacted), TS/TSX/Python engine code, tests, this text | this repository |

## 3. Line-by-line inventory (V1 to V9.2)

"Present" means a file exists in the pack. "Used" means the Remotion engine in this repository reads it today.

| Version | What the pack holds | Real state | Used? |
|---|---|---|---|
| V1 | animation production guide (PDF) | guide text only; no assets | reference only (archive) |
| V2 | master prompt + guide + environment notes | prompt + PDF; print-shop background is an SVG/PNG drawing | print shop background `print_shop_interior_1080p.png` is staged but video #1 uses the open studio floor |
| V3 | prompt, guide, README | text | reference only |
| V4 | prompt, guide, JSON registries, character sprites | stored separately (`docs/character-pack-v4/`, private `character-pack-v4/`) | V4 sprites remain the default for other videos |
| V5 | identity, 27 material channels, logo registry, rights template | JSON in `engine/autodynamic/config/`; **material masks are not images**, only channel names | logo registry yes; materials not rendered |
| V6 | studio world (white/dark radial grid 56 px, 224 px crosses, lens, light, render profile) | JSON; physical lens / ACES / 3D light are reference only | grid, crosses, crosshair: yes (`StageBackground`); lens / ACES: no |
| V7 | nine-rasa acting + sound guide, cue maps | guide + `sfx_cue_map.json` + `music_presets.json` (nine rasas, **`asset: null`, `license_status: pending`**) | rasa map: yes, with cleared BGM from `sfx-manifest.json` (section 5) |
| V8 | transparent cut-outs of poses | cut-outs; no rear / side views | editor whole-body poses yes |
| V9 | talking kit: layered photo puppets, six mouth shapes, blink, segmented arms, pen handwriting engine | present and unpacked | `samba`, `ananya`, `editor`, `chitti` rigs: yes (`RigPuppet.tsx`) |
| V9.1 | unified AutoDynamic runtime (board / actor / stage / audio engines, compilers, tests) | present; nested zip unchanged | engines consolidated into `video/engine/autodynamic/` |
| V9.2 | ordered Latin stroke library, motion / annotation / shadow, `auto_direct.py`, CPU handwriting proof | present | handwriting + validators + tests: yes; the proof video is a CPU pen demo, not a Remotion render |

## 4. What is NOT in the pack (never claim it)

* No `.blend`, `.fbx`, `.glb`, no Blender project, no skinned mesh, no Cycles render. The engine is 2D / 2.5D Remotion on CPU.
* No `.plp` calendar file (the owner's Christian calendar `.plp` files came in an earlier message and stay git-ignored).
* No real Telugu voice: `v9/voice/*.wav` are **eSpeak demo voices**, not Charon / Kore / Enceladus / Fenrir / Achird.
  Dialogue audio comes from `scripts/gemini-api.mjs` (Google AI Studio) instead.
* No real BGM: `v9/bgm/*.wav` are nine **procedurally synthesized** beds. The owner's 15 Dec 2026 rule forbids
  generating or synthesizing BGM, so they are **refused**. The Navarasa tracks come from cleared sources (section 5).
* No facial rig or phoneme lip-sync: a mouth shape is chosen per frame from loudness (amplitude), six shapes, not visemes
  from phonemes. Eyes: blink only. No gaze, no eyebrows.
* Friend B has no asset of its own: Chitti plays Friend B in video #1 (owner's cast).
* Visible cut-out artifacts remain on some rigs (white slivers on sleeves); the editor's whole-body poses
  (`editor_crying`, `editor_irritated`, `editor_celebrating`) are static pictures, animated only by bob and sob shake.
* The pack's own `package.json` pins Remotion 4.0.350; this repository uses 4.0.548 and re-checks the engine with `tsc`.
* No Telugu handwriting font or reviewed Telugu stroke bank: Telugu handwriting is out; captions are **Roman Telugu**.
* No real phone screen recordings: the phone UI in video #1 is drawn in code (`PixelPhone.tsx`) with the calendar page
  taken from the owner's file's own preview; the nine real captures CAP-01 to CAP-09 are still to be recorded.

## 5. Navarasa BGM (owner's rule, 15 Dec 2026, permanent)

* **Never generate or synthesize BGM.** Only cleared tracks. For every track record the source URL, the licence and the
  SHA-256 in `video/engine/rivalry/sfx-manifest.json` (`_bgm`).
* Nine rasas, one cleared track each; the beds in use come from Mixkit ("Mixkit Stock Music Free License"), kept local and
  git-ignored in `video/public/audio/bgm/navarasa/`; `video/scripts/fetch-navarasa-bgm.py` restores them. Bibhatsa is a 3 s
  sting.
* **Pre-rise 1.0 s:** the bed starts `scene_start - 1000 ms` before the scene's first word, rises strongly in the
  0.5-1.0 s punch gap, then ducks to the speech level (**2-3 %** gain: 0.02 for tutorial / REGULAR_ANCHOR scenes, 0.03 for
  emotional ones; 0.05 in pauses; peak 0.12 is the author's choice, twice the guide's 6 % cap: say so).
* Numbers live in `video/engine/rivalry/audio-profile.json` (Python mix) and `video/engine/autodynamic/audioProfile.ts`
  (TypeScript); `test_audio_mix.py` and `test-audio-profile.cjs` compare them with golden rows.
* The licence text of each Mixkit track was read by a machine only; **nobody has listened to the beds** and no person has
  reviewed the licence wording (`human_license_review: false`).

## 6. The four engines (all in `video/engine/autodynamic/`)

| Engine | File | What it does | Tested by |
|---|---|---|---|
| 1 Board | `AutoBoardEngine.tsx` (+ `tools/handwriting.py`, `compile_board.py`) | ordered Latin strokes, pen-lift sound gating, annotations | `test_ordered_handwriting.py` (9), `test-core.cjs`; unit-tested and validated, **not rendered in video #1** |
| 2 Actor | `AutoActorRig.tsx`, `RigPuppet.tsx` (video #1 puppet used by `RivalryStage`) | layered photo puppets, mouth letters, blink, arm chains, antics, seat glide | stills + proof render; `rig_pivots.json` test |
| 3 Dialogue | `AutoDialogueDirector.ts` | gap kinds from the measured audio (L-cut -80 ms for an empathy reply, +100 ms snap counter, punch 520 ms at a rasa change), listener interruption at 60 % of the clause, antics | `test-dialogue-director.cjs` (768 golden gap rows = `assemble.pick_gap`) |
| 4 Stage | `AutoStageDirector.ts` (+ `AutoStageEngine.tsx`) | seats on an open floor (speaker 100 %, listeners 85 %), camera moves, one-line captions, chips, the single glowing crosshair | `test-stage-director.cjs` |

Audio mix: `AutoAudioEngine.tsx` + `audioProfile.ts` (Remotion side), `video/engine/rivalry/audio_mix.py` (renders the
episode mix WAV).

## 7. Remaining steps that only the owner can do

1. Record the nine phone captures CAP-01 to CAP-09 (list in `video/docs/christian-2027-standalone.md`); until then the
   phone is drawn UI (labelled "illustrative").
2. Listen to the voices (Gemini TTS) and the nine BGM beds; read the Mixkit licence once.
3. Decide whether to regenerate every TTS turn on the primary `gemini-3.8-flash-tts` model once its free window opens
   (video #1 draft: all 48 turns on `gemini-3.8-flash-lite-tts`).
4. Decide whether to restrict the sharing of the V4 Drive file (anyone-with-link editor, holds the private photographs).
