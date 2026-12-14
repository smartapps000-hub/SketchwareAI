# AiTechApp Character & Cinematic System V4.0 (owner's pack, 14 Dec 2026)

**V4 is the highest-priority character specification.** It overrides every V2 / V3 rule it contradicts
(the master prompt says so in its first line). Read `AiTechApp_Claude_Master_Prompt_V4.md` in this folder
before any character, head-swap, studio-look or camera work; the PDF's V4 pages are in `V4-guide-pages-1-9.txt`.

This folder holds only the **text** of the pack (specification, registries). The pictures, logos and the owner's
private photographs are **not** in this public repository: they live in the private repository
(section 2). Never copy them here.

## 1. What the pack is (and is not)

`AiTechApp_Cinematic_Character_Reference_Pack_V4.zip`, 50,943,787 bytes, sha256
`057dbf3e2864cd267b848d7e2ef6c6fd41e9eeb3d56834aa7a2a0b56268b8a77`, 47 files:

| Part | Files | Use |
|---|---|---|
| Specification | production guide PDF (57 pages: V4 pages 1-9, then the V3 bible and V2 reference text), `AiTechApp_Claude_Master_Prompt_V4.md` | rules; the PDF's V4 text is `V4-guide-pages-1-9.txt` here |
| Registries (copied here, verbatim) | `actor_studio_v4.json`, `logo_registry.json`, `materials.json`, `reference_index.json`, `README.txt` (as `PACK-README.txt`) | actors, studio tokens, head-logo ids and sha256, 27 material controls, reference notes |
| Mascot proxies | `previews/{sketchware_ai,pixellab_original,green_pixel_app,aitechapp,za}_front.png`, `body_front_proxy.png` (290 x 535 RGBA) | the navy-suit executive with a swappable head: the **2D stand-in** the Remotion stage uses |
| Developer studies | `developer/D01_turnaround` (769 x 290), `D02_expressions` (nine navarasa busts), `D03_actions` (ten tutorial actions, 1260 x 150), `D04_hero` (485 x 457), `D05_camera_concepts` | draft likeness studies of the owner as the opt-in `developer` actor |
| Reference sheets | `references/R00-R14` (flat illustrations), `studio/` (S01 / S02 style frames of the owner's calendar clip) | pose, chair, camera and studio look |
| Logos | `logos/` + `source_originals/` (sketchware_ai 72 px, aitechapp 2000 px, za, pixellab_original, green_pixel_app) | the exact artwork for head swaps: never redrawn or recoloured |
| **Private photographs** | `human_reference/H01-H03` | the owner's own photographs for the human actor: **never published, never in a video, never sent to an online service** |

It is **not** a rig: no skinned 3D mesh, no layered PSD, no rendered animation (the pack says so itself). The
D-sheets are low-resolution concept thumbnails (the pack: "draft likeness studies; do not claim exact likeness").
`sketchware_ai.png` is only 72 px: close-ups need the owner's original.

## 2. Where it lives, and how a fresh session gets it (no access problem)

| Copy | Where | Notes |
|---|---|---|
| Text (this folder) | `smartapps000-hub/SketchwareAI`, `video/docs/character-pack-v4/` | public, always there |
| Everything, extracted, with `SHA256SUMS` | **private** `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, `sources/character-pack-v4/` (`PACK.md` has the sha256, the fetch command and the publish rules) | plain git, 49 files, 53 MB |
| The original zip | the owner's Google Drive, title `AiTechApp_Cinematic_Character_Reference_Pack_V4.zip` | the Drive id is in the private `PACK.md` and `sources/links.md` only (rule of CLAUDE.md section 13: Drive links stay private) |

In a cloud session:

1. `mcp__claude-code-remote__add_repo` with `smartapps000-hub` / `Telugu-voice-apk` (read access is enough).
2. `bash video/scripts/fetch-sources.sh` from the SketchwareAI checkout. It clones the branch next to the checkout,
   **verifies every pack file against `SHA256SUMS`**, and writes the sprites the engine reads into
   `video/public/characters/v4/` (`mascot/`, `developer/`, `developer/actions/`; all git-ignored).
3. `ls video/public/characters/v4/mascot` must list six PNGs. If `add_repo` is refused, say so and use the fallback:
   Google Drive connector, `search_files` with the zip's title, then `download_file_content`; or, if the private
   `PACK.md` can be read any other way, its `curl` line (the `drive.usercontent.google.com/download?...&confirm=t`
   form works from a session container without sign-in; the plain `uc?export=download` form returns only a 2.5 KB
   virus-scan page). Only if all of these fail, ask the owner to attach the zip; never rebuild the characters from
   memory and never substitute generated logos.

## 3. V4 rules the engine follows (summary; the master prompt is the authority)

- **Actors.** `mascot` is the default: the same navy suit with the **Sketchware AI** head (`headLogoId: sketchware_ai`);
  only approved logo textures are swapped in (`pixellab_original`, `green_pixel_app`, `aitechapp`, `za`); never a
  generated logo, never mirrored, never recoloured; no crown, no antennas, no oversized head, no cartoon face by default.
  `developer` ("AiTechApp Creator": maroon knit sweater, white collar, dark trousers) is **opt-in, explicit only**
  (`actor_studio_v4.json`: `activation: explicit_only`, `public_reference_images: false`); the face is never swapped
  between shots; the photographs and the D-studies stay private unless the owner publishes them.
- **R08 is corrected:** PixelLab = the exact supplied blue double-line P PNG, not the gold coin mock-up; Green Pixel App
  (dark-green circle, lime P) stays separate from the green ZA icon. The purple far-right mark is excluded; the chair
  year is `2027-2028` (never `2027-2038`).
- **Studio** (S01 / S02, 1920 x 1080, 60 fps): background `#F5F5F7`, text `#151619`, accent `#E58A28`, dot grid 56 px at
  8 % opacity with a radial fade, card shadow 8 / 16 / 32 px at 0.14, **white rounded chips**, black Roman-Telugu text
  with selective bold, left product / right typography, tiny footer. Key light -35 deg / 45 deg, 5400 K; fill 45 %; rim
  25 %. These are suggested tokens, not measured. (The Sketchware video engine keeps its own accent rule from CLAUDE.md
  section 13: `#FF7900 -> #FFC247`; the pack's `#E58A28` applies to the calendar series studio look.)
- **Cameras** C01 wide 28-35 mm, C02 medium 45-55 mm (slow 3-5 % push-in), C03 close 70-85 mm, C04 rear over-the-shoulder,
  C05 high angle, C06 low angle, C07 insert 70-100 mm on the phone tap, C08 orbit 15-30 deg over 1-2 s (real 3D only).
- **Timing beats at 60 fps** (examples to retime against the real audio): Welcome 0-18 / 19-46 / 47-90; Phone tap 0-24
  look, 25-41 reach, **42 contact**, 43-60 release; Problem 0-18 / 19-40 / 41-72; Idea 0-24 / 25-44 / 45-66; Success
  0-20 / 21-48 / 49-85; Laugh 0-12 / 13-54 / 55-100; Seated / stand 0-25 / 26-80 / 81-120. Sound follows contact.
- **Scene manifest** (cache the actor, rig, actions; never regenerate per scene): `actorId`, `headLogoId`, `chairBadgeId`,
  `chairVariant` (`2026_2027`, `2027_2028`, `plain`), `actionId`, `cameraId`, `studioId`, `durationFrames`, `fps`,
  `screenAsset`, `materialOverrides`, `sfxCues`, `faceMode`. An omitted `actorId` means mascot + `sketchware_ai`.
- **Rights.** Own or licensed foley, fonts, HDRIs and textures only, with a record of source, licence and date; no film
  audio, no voice imitation, no "zero copyright risk" claims; third-party logos only as the supplied artwork and only
  where the owner's terms allow (they stay out of this repository).
- **Honest delivery.** A real 3-5 s motion test (rear turn and a tap) before any final; report missing assets and tools
  instead of inventing a render. No Blender, no rig and no 3D renders exist in this repository yet: today's engine
  uses the 2D proxies below and says so.

## 4. How the Remotion engine uses the pack today

| Pack file | Engine use |
|---|---|
| `previews/<head>_front.png` | `cast.B` (mascot) art in `RivalryStage`: the head named by a scene's `stage.head` (`sketchware_ai` default, `pixellab_original` in the PixelLab blocks, `za` for the ZArchiver step) |
| `developer/D03_actions.png` cells | `cast.A` (developer) pose chips cut by `video/scripts/make-v4-sprites.py` into `developer/actions/<action>.png`; the stage picks the action that fits the line's emotion tag |
| `actor_studio_v4.json` studio tokens | read-only reference; the stage keeps the series' own Part 1 look |
| `human_reference/H01-H03` | not used by any render; kept only for the owner's approved 3D work |

Engine records: `.claude/skills/rivalry-comedy-engine/SKILL.md` (section "Character pack V4"),
`.claude/skills/character-animator/SKILL.md`, `CLAUDE.md` section 15.
