---
name: character-animator
description: Rig and act Chitti, the Sketchware AI / AiTechApp mascot (navy suit, Sketchware app-icon head with two antennas, red chair, crowned icon raised), in the Remotion engine under video/. Use whenever a video, teaser, Short or still needs Chitti to move, react, lip-sync to a Telugu meme clip, or play one of the four Tollywood archetypes (Venu Madhav, Rajinikanth, Brahmanandam, Prabhas), or when the user mentions Chitti, the mascot, the meme clips or rivalry banter. Also use for the owner's Character & Cinematic System V4.0 pack (V4 overrides V2/V3): the navy-suit mascot with swappable head logos, the opt-in developer / AiTechApp Creator actor, studio look S01 / S02, cameras C01-C08; its section "V4 actors" and CLAUDE.md section 15 say where the pack lives and how a fresh session fetches it.
---

# Character animator: Chitti

Chitti is the owner's own artwork, named on 5 Dec 2026: `video/public/assets/chitti-mascot.png`
(1447 x 1087 RGBA, unchanged; original "1004491038.png", backed up in the private sources repository
under `sources/mascot/`). Constants: `CHITTI` in `video/src/data/videoData.ts`. Motion helpers:
`video/src/utils/springs.ts`. Read `.claude/skills/design-skill/references/real-human-editing.md`
(module M5) first.

## Never

- Never paste the flat picture and slide it around: Chitti is always the rig below.
- Never redraw, restyle or recolour him, the Sketchware icon on his head or the AiTechApp emblem on the
  chair. Cut layers from the image with masks; draw only what the image cannot give (the head-screen
  waveform, eyes on the screen, heart sparkles, motion trails).
- Never borrow a real actor's face, voice imitation or film footage: the archetypes are acting
  references for timing and body language only. The meme clips are the owner's audio, played unaltered.

## The rig (7 layers, back to front)

1. **Chair**: static, carries the AiTechApp emblem and "2026 - 2027". Contact shadow under it.
2. **Body**: torso and legs; breathing 2.5 s (`breathe`: chest scaleY 1.000-1.012, 2 px rise).
3. **Left arm**: rests on the armrest; follows the torso.
4. **Head**: the Sketchware app icon; pivots at the neck (tilt +-8 deg, nod 3-5 px). Head moves use
   `HEAVY` springs, never linear.
5. **Head screen**: an SVG layer clipped to the icon's screen: a syllable waveform driven by the meme's
   `envelope` (per 1/60 s frame, 0-100, from `meme-catalog.json`), and simple eyes (two rounded bars)
   for expressions: idle blink every 3-5 s (seeded), squint on a punchline, wide on a surprise.
6. **Antennas (two)**: spring follow-through on every head move (`antenna(t, at, swing)`: a 0.08 s dip
   against the move, a damped swing that overshoots and settles). Left and right differ by 0.03 s and
   10 % swing so they never move as one.
7. **Right forearm + crowned icon**: pivots at the elbow; the raised icon bobs with `UI` springs and
   catches a sheen sweep on its crown.

Depth: the rig sits in the 3D stage (`video/src/three/Stage3D.tsx`) or, in 2D shots, gets a contact
shadow, a rim light on the head edge and a soft depth-of-field on the background (module M6).

## Lip-sync to meme clips

- Every clip in `video/public/assets/sfx/telugu-memes/meme-catalog.json` has `envelope`,
  `syllable_peak_frames`, `lead_in_frames`, `tail_frames`, loudness and duration.
- The head screen's waveform height = envelope[frame]; a syllable peak gives a 1-2 frame screen flash
  (brightness +15 %) and a 2-3 px head nod.
- Start the gesture 2-4 frames before the first syllable (module M15); never start the sound before its
  visual (M10). Trim dead air only at playback (`lead_in_frames` / `tail_frames`), never edit the file.
- Meme level: play at the -16 LUFS voice level (`MEMES[].db`, from the clip's integrated loudness).

## The four archetypes (timing and body language only)

| Archetype | Clip | Shot | Action |
|---|---|---|---|
| Venu Madhav | `First shot.mp3` (4.02 s, 242 f) | low-angle heroic | 1.6x -> 1.0x zoom-back on a `HEAVY` spring, chest out, antennas whip back then settle; at `MARKER_FIRST_SHOT` (15.2 s) |
| Rajinikanth | TBD (not in the v2.1.8 teaser; picked from `meme-catalog.json` later, for daily tutorials) | medium, slight low angle | swagger flip: the crowned icon spins once in the hand (0.5 s, elevator-door ease), a 2-frame hit-stop on the catch, sunglasses-style screen eyes |
| Brahmanandam | TBD (not in the v2.1.8 teaser; picked later) | medium close-up | comedic double-take: look away, freeze 6 frames, snap back with wide screen eyes, antennas overshoot twice |
| Prabhas | `Thanks darling.mp3` (1.20 s, 73 f) | medium close-up | flying kiss with heart sparkles, then a welcoming hug toward the camera; at `MARKER_THANKS_DARLING` (27.5 s) |

`rivalry_banter`: two clips answer each other (call and response); Chitti turns his head toward the side
that "speaks" and the waveform alternates. The owner chooses the pair from the catalog.

## Choreography in the v2.1.8 teaser (module M5)

The knife only on "Laptop ledu" and "PC ledu" -> five tools -> vortex -> notch-free phone ("zoom ani")
-> First shot (Venu Madhav) + `<PixelReveal/>` logo surge + waterfall UI + #1 crown + check ->
Thanks darling (Prabhas) -> lockup. Beats: `MARKERS` in `videoData.ts`.

## V4 actors (the owner's Character Pack V4, 14 Dec 2026): read before any new character work

V4 is the highest-priority character spec and overrides older rules (`video/docs/character-pack-v4/README.md`; verbatim master
prompt beside it; recipe to get the media in `CLAUDE.md` section 15: `add_repo smartapps000-hub/Telugu-voice-apk`, then
`bash video/scripts/fetch-sources.sh`).

- **New videos use the V4 `mascot`**: the navy-suit executive with the **Sketchware AI** head by default, approved head logos
  swapped in (`previews/<head>_front.png`: `sketchware_ai`, `pixellab_original`, `green_pixel_app`, `aitechapp`, `za`), **no crown,
  no antennas, no oversized head, no cartoon face**. Chitti (this skill: antennas, crowned icon, red chair) is the earlier mascot of the
  v2.1.8 teaser and stays valid there; do not mix the two in one video.
- **`developer`** ("AiTechApp Creator", maroon knit sweater, white collar) is opt-in and explicit only; his face is never swapped, the
  photographs `H01-H03` are never used by a render or sent to a service, and the D-studies stay private. The engine shows ten D03
  busts (`welcome explain show_point compare step_by_step click_tap problem solution success call_to_action`, about 128 px wide).
- A flat proxy is not a rig: do not claim turns, steps, a tap contact or lip-sync from it. A true rig needs Blender (mesh from the
  owner's approved references, Rigify, Cycles RGBA + shadow pass) and the owner's approval of face and angles first (V4 D01).
- V4 cameras C01-C08, the 60 fps action beats (Phone tap: contact at frame 42), the S01 / S02 studio tokens and the QA gates are in the
  master prompt; the 3-5 s motion test comes before any final render.

## Checks before showing the owner

- 6-frame contact sheet at 1/4 resolution: is he acting (pose change, antennas, screen) in every frame?
- No frame shows the flat image without the rig; no layer seam is visible at the neck or elbow.
- Lip-sync: the waveform peaks line up with `syllable_peak_frames` (+-1 frame).
- Full renders only after the owner says "I'm ready".
