# Real-human editing: the 18 modules (Sketchware AI / AiTechApp videos)

Consolidated 5 Dec 2026 from the owner's 18 editing modules ("STOP ALL VIDEO RENDERING FOR NOW"
directive). This file is the rulebook for every video, teaser, Short and motion piece. The engine that
implements it is `video/` (Remotion 4.0.548): motion in `video/src/utils/springs.ts`, every beat, word,
cue and marker in `video/src/data/videoData.ts`, the visual system in `video/docs/styleguide.md`.

**Original sources** (videos, Drive folders, PDFs, AE files, SFX, fonts, memes) live in the owner's
private repository `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, folder
`sources/`; every original URL with its download status is in `sources/links.md` there. Never copy
third-party media into the public SketchwareAI repository.

## Watch policy ("Conditions apply", owner 5 Dec 2026)

Follow the written blueprints below directly. Re-watch a source video only for a specific gap the
blueprint does not settle (a timing, a layer order, a sound), and only that part. Real-human quality
comes first, tokens second: never skip a check to save tokens, never re-watch a whole video to confirm
what is already written here.

## Checkpoints for every piece (M12)

1. **Plan**: line-by-line planning page (M17): spoken line, on-screen words, layout, motion, SFX, beat.
2. **Storyboard**: 6-frame contact sheet at 1/4 resolution (M3), plus a packed 16:9 read sheet (M16).
3. **Audit**: the 100 % mute test (M11: the story reads with the sound off), the contact sheet against
   this file, loudness numbers. Mistakes found go into the mistake memory (M12) below.
- Start a fresh session about every hour of work (M12); hand off through the repository, not chat.
- Full-length master only after the owner says "I'm ready"; approval pieces first (10 s half-res).

---

## M1 InsiderForce studio look
Sources: Shorts [Dx5BQtMlPYs](https://youtube.com/shorts/Dx5BQtMlPYs), [MBAwGQTOOe4](https://youtube.com/shorts/MBAwGQTOOe4), channel [@InsiderForce/shorts](https://youtube.com/@InsiderForce/shorts), owner's
reference clip `1004494529.mp4`.
- Canvas `#F5F5F7`, vignette `#E5E5EA` at 15-20 %, `aitechapp.in` watermark at 22-28 %.
- Dotted grid, 56 px, radial mask: 0 % behind pure text; 18-22 % lines and 28-35 % crosshairs behind
  devices, drifting 2-4 px.
- Scale contrast: Center-Big focal word 1.35-1.75x Bold; Left/Right linear setup words 1.0x Regular.
- Italic only on action verbs and direct appeals. Upcoming words wait at 18 % and snap to 100 % on the
  syllable (`wordSnap`).
- On-screen words are Telugu phonetic in English letters only (never Telugu script, never a translation).
- Corner logos, option A: the Sketchware AI icon top-right and the AiTechApp emblem bottom-left in real
  brand colours, inset inside the safe margins with nothing clipped, fading out whenever a corner
  caption or a centre hero logo takes that spot. Never a Claude-like 10-petal starburst or a Gemini-like
  4-point star.
- Signature end-frame lockup: 4 x 4 hairline grid + AiTechApp crown emblem + 35 deg cast shadow at
  18 % + "Make sure you" setup, *Subscribe* italic accent, bold **AiTechApp**.
- MCP: GitHub MCP (repository, branch and file awareness) and Playwright MCP (open Remotion Studio,
  inspect frames, prove no text is clipped). Skip Notion / Linear (CLAUDE.md + `videoData.ts` do that
  job) and the videos' promo CTAs ("Comment HUMAN").

## M2 The Tech Girl: engine setup
Sources: [QZQqxNepbzs](https://youtu.be/QZQqxNepbzs); Drive [1npAlYTwcC8uelxVx6YCLEgyNeVHfj9u9](https://drive.google.com/file/d/1npAlYTwcC8uelxVx6YCLEgyNeVHfj9u9/view) (Claude Remotion Setup Prompt.pdf);
iPhone Timeline Doc [1-IHiABvAaXE0HpZZN0oMVd3QMBIGNkmj8wCgP-MJVdw](https://docs.google.com/document/d/1-IHiABvAaXE0HpZZN0oMVd3QMBIGNkmj8wCgP-MJVdw/edit).
- Remotion (React + TypeScript + FFmpeg, 60 fps) stays the engine, not HyperFrames: React state,
  `spring()` and `@remotion/media-utils` drive the Chitti rig and the meme syllable sync.
  `npx remotion skills add` once, then open a fresh session so the skills load cleanly.
- Assets in `public/` through `staticFile()`; every timing, caption, marker and meme trigger in
  `videoData.ts`; scenes never hold their own numbers.
- The v2.1.8 app UI and live sample Java / XML are coded inside the phone (no screen recording needed).
- Skills vetting: find-skills OK; skip claude-mem (AGPL, database overhead); vibesec for security
  audits only; OpenMontage as a character-animation reference; design-skill is ours.

## M3 Zane Hoyer: premium motion
Sources: [qgZsNSs5qX0](https://youtu.be/qgZsNSs5qX0); Doc [1HmqYlYnAoW2mLAmz779YwM4K91ZQjF0Vh2UhfOi7KpM](https://docs.google.com/document/d/1HmqYlYnAoW2mLAmz779YwM4K91ZQjF0Vh2UhfOi7KpM/edit) (6-prompt motion doc);
`Premium_Animations_Zane_Hoyer.pdf` (owner upload).
- Springs by frequency and damping: heavy 0.9-1.2 Hz, damping 0.55-0.8 (`HEAVY`); UI 2.0-2.6 Hz,
  damping 0.38-0.5 (`UI`).
- Pop-ins: blur 10 px to 0 over 0.2 s from scale 0.3-0.6 (`popIn`). Text rises 0.4-0.6 em out of an
  8-22 px blur on ease-out-expo (`textRise`).
- Living canvas: multi-sine drift 1-3 px, odometer rolls, sheen sweeps, touch ripples, grain, one
  signature detail per scene, depth-split layers, designed match cuts (never a plain crossfade).
- "Score the gesture once": one sound per gesture, never a sound per frame of it.
- Audit with the 6-frame 1/4-res contact sheet.
- Dialogue and memes are always clearer than SFX.
- Master -14 LUFS / -1 dBTP with a 4x-oversampled look-ahead limiter that also catches peaks in the
  first 3 ms at t = 0 (`scripts/finish.mjs`), plus an aligned `sfx-only.wav` stem. Encode
  `libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart` (plays on every phone); keep the 9:16 safe
  zone for the Shorts export.

## M4 Timeline contract
- 35 s = 2,100 frames at 60 fps. Act01 0-360, Act02 360-900, Act03 900-1620, Act04 1620-2100.
  `STING=1` adds the Jai Hind sting: 36.8 s / 2,208 frames.
- `defaultProps` toggles named by the module: `audio`, `customFonts`, `realUI`, `finalePose`,
  `cleanLogos`, `corners: "real" | "mono"`. The engine today has `stem`, `grain`, `safeArea`,
  `corners: "logos" | "mono"`, `jaiHindSting`, `showMascotSlotOutline`; a toggle is added only together
  with the code it switches (no no-op props); see `video/docs/styleguide.md`.
- From Premiere Pro course packs (Raghava Karthik course) take only reusable assets (fonts, overlays,
  light leaks, textures, SFX / BGM) and the Telugu storytelling, pacing and retention rules; ignore
  Premiere shortcuts and `.prproj` steps.

## M5 Chitti and the memes
- Chitti = the mascot (owner's artwork, `video/public/assets/chitti-mascot.png`). 7-layer rig: body +
  chair, head-screen SVG waveform driven by the meme envelope, spring antennas (anticipation, overshoot,
  follow-through: `antenna`), elbow arm, 2.5 s breathing (`breathe`). Rules:
  `.claude/skills/character-animator/SKILL.md`.
- 79 meme clips, unaltered (only dead air trimmed at playback); `meme-catalog.json` holds duration,
  loudness, envelope and syllable frames per clip.
- Archetypes: Venu Madhav (`First shot.mp3`, 1.6x to 1.0x), Rajinikanth (swagger flip), Brahmanandam
  (comedic double-take), Prabhas (`Thanks darling.mp3`, flying kiss + hug), plus `rivalry_banter`.
- Choreography: the knife only on "Laptop ledu" and "PC ledu" (Chitti glides in beside each device,
  slashes it in half, "tak!" + metallic slice + warning SFX, immediate hard jump-cut) -> the 5 tools in
  order Java/Kotlin, XML/Compose, Gradle, Android SDK, Android Studio -> golden-orange vortex fusion ->
  borderless notch-free phone ("zoom ani") -> First shot elevation + head-screen waveform +
  `<PixelReveal/>` app-logo surge + waterfall app-theme UI with live sample code + #1 gold crown +
  green check -> Thanks darling flying kiss and open-arms hug -> AiTechApp end-frame lockup.

## M6 Permanent fixes (owner's review of the first 10 s preview)
Source: the owner's audit of `sample_10s_halfres.mp4` (viewers spotted AI-coded 2D vector animation
at once). Permanent mistake-memory lock:
- No flat 2D CSS boxes: cinema 3D hardware depth with glass screen reflections, specular highlights,
  directional rim light, layered contact shadows and camera depth-of-field blur on background layers
  (`video/src/three/Stage3D.tsx` is the WebGL stage; scaffold, not rendered yet).
- Real human pacing, never uniform robotic speed: speed-ramped whip-pans with horizontal motion blur
  (`whip`); 2-frame hit-stops plus micro camera shake on slices and impacts (`hitStop`, `shake`); silky
  slow-motion settles (`slowSettle`).
- 100 % borderless, notch-free phone: no Dynamic Island, no pill notch.
- Act 02 order: the phone is NEVER on screen at 6.0 s. The 5 tools come first on wide orbits, each
  with its own updated caption (never a frozen "Java/Kotlin ..." line, never colliding with "Android
  Studio"), swirl into the golden-orange vortex, and only then the phone launches centre screen.
- Zero debris across cuts: hard-cut away the broken laptop halves before "PC ledu" enters; clear every
  broken piece before "MARI ELA?" appears.
- Cinema foley from the Drive library instead of synthetic tutorial beeps: metallic slice, sub-bass
  drops, varied tactile clicks, a rising vortex synth swell.

## M7 Balu PRO Motion: ten pillars
Source: [lK1m_-jzUDw](https://youtu.be/lK1m_-jzUDw).
1. Tools vs decisions (carpenter rule): code is only the saw; motion design is controlling the
   viewer's attention and communicating one idea.
2. Design before motion: **contrast** (the ambulance-light rule: one thing differs in size, colour,
   brightness or is the only thing moving), **hierarchy** (1st -> 2nd -> 3rd viewing order by position,
   contrast, space), **balance** (visual weight, not equal sizes), **empty space** around the focal point.
3. Typography has a feeling: size, weight and letter-spacing match the emotion (POWER heavy display vs
   light setup connectors).
4. Purposeful colour, only for mood (warm orange / red = warning, energy), highlighting key information
   and grouping; never decoration.
5. Composition on the 56 px grid, like ruled notebook lines.
6. Elevator-door easing (`elevatorDoor`): slow start, fast middle, smooth settle; never constant speed
   with an abrupt stop. Fast = energy, slow = calm.
7. Rhythm: fast moves, slow settles and deliberate still HOLD beats of 0.4-0.8 s (`HOLD_S`) to read.
8. Story: problem -> mechanism -> solution; show, don't just write (visualise growth, no text walls).
9. Locked art direction: one visual identity from frame 0 to 2,100.
10. Sound weight matches visual size (an iron drop = deep sub-bass, a small UI = crisp click); never
    a sound on every tiny move; silence before a big hit doubles it.

## M8 Balu talking head: expressions and seven patterns
Sources: [7db8X744_5g](https://youtu.be/7db8X744_5g), [MIy6P9LKuKM](https://youtu.be/MIy6P9LKuKM); Drive [1xrlGTXWVNFH4QY9IaHNZ4OWvDIhWGeYy](https://drive.google.com/drive/folders/1xrlGTXWVNFH4QY9IaHNZ4OWvDIhWGeYy) (Part 1),
[1od1PgEoLKsUypwpNik6SFmmJwU2-43R2](https://drive.google.com/drive/folders/1od1PgEoLKsUypwpNik6SFmmJwU2-43R2) (Part 2); `Expressions.pdf`.
- Expression 1 (inertial bounce after a key): `value + v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t)`,
  amp 0.06, freq 1.8, decay 5 (`inertialBounce`).
- Expression 2 (per character): `t = time - inPoint - textIndex*delay`,
  `s = a*Math.cos(f*t*2*Math.PI)/Math.exp(d*t)`, delay 0.05, a 150, f 2.1, d 8 (`charBounce`).
- Seven reusable patterns (teaser and the daily tutorials):
  1. Live AI chat prompt box: character-by-character typing in a prompt bar that shifts up as prompt /
     response bubbles stack.
  2. Hub-and-spoke: the Sketchware AI core zooms back slightly while 6 curved lines draw outward
     (trim paths) and feature icons travel along them to lock in.
  3. Circle-to-rounded-card morph: circular icons pop in with a crisp 2-frame brightness flash, then
     morph their radius into rounded UI cards with badges / stars.
  4. Split comparison cards ("Old PC workflow" vs "Sketchware AI Mobile") with an elastic bounce.
  5. Staggered bar growth + a synced trim-paths line crossing a dashed milestone line.
  6. Title depth: subtle bevel + directional light sweep on hero titles + a trailing golden glow on
     newly revealed words.
  7. Glass shatter on eliminated obstacles (Laptop ledu, PC ledu) and smooth circular iris / ink wipes.

## M9 PixelReveal (logo surge)
Sources: [qbPsOt9_lLY](https://youtu.be/qbPsOt9_lLY); Drive [1wOM_uJ0ynzgnO6XMTPpoGhwxAM8eVIOx](https://drive.google.com/drive/folders/1wOM_uJ0ynzgnO6XMTPpoGhwxAM8eVIOx) (`Effect.aep`, `AE Icon.png`).
- Used for the v2.1.8 logo surge (Act 03) and the AiTechApp end-frame lockup (Act 04).
- Base matte (radial circle scale or left-to-right wipe) plus an inverted-matte duplicate 2-4 frames
  ahead, so only the moving frontier makes pixels; Minimax (minimum) radius 2 removes hairlines.
- Frontier broken into 2:1 mosaic blocks (100 x 50 or 60 x 30) + Turbulent Displace (amount 200,
  size 50, complexity 10) + opposing horizontal scatter (+100 / -200, vertical 0).
- CC Glass-style glossy bevel (height -50, displacement 200), colours `#FF7900` -> `#FFC247`, Screen
  blend, soft glow radius 50-100. Component name `<PixelReveal/>`.

## M10 Balu sound design
Sources: [7FjivYOHq-E](https://youtu.be/7FjivYOHq-E); master SFX Drive [11sYfpMhGZokqgvdW3qNUml_hJAjXNdzb](https://drive.google.com/drive/folders/11sYfpMhGZokqgvdW3qNUml_hJAjXNdzb); practice files
[1ov_1xHzYLDrjp2UUXEN8hV-hch7zwYs6](https://drive.google.com/drive/folders/1ov_1xHzYLDrjp2UUXEN8hV-hch7zwYs6).
- A sound never comes before its visual: a micro fade-in on start frames; pull an SFX's peak earlier so
  it hits the exact settle frame.
- Every whoosh resolves into a tonal UI / pop end-hit on its settle frame: stretch 60-70 % for long
  travels, 110 % speed for snappy closes, pitch shifter -10 semitones for smoothness.
- Typing at 190 %, locked to the first and last characters; single crisp digital ticks for UI option
  switches; foley matched to the shot (long, side, top-down, low-angle, macro).
- 0.3-0.5 s of silence before the 5.00 s and 27.00 s impacts (`SILENCES`).
- BGM at -20 dB with ducking under voice; low-pass on the final card.

## M11 Balu SaaS motion
Sources: [Zafja1ai4M8](https://youtu.be/Zafja1ai4M8), ideation [i6d7YVeD-IU](https://youtu.be/i6d7YVeD-IU); `Expressions.pdf` ([1pKerjzRrWd_oUWgOyKy9JjS1QdYuNbmV](https://drive.google.com/file/d/1pKerjzRrWd_oUWgOyKy9JjS1QdYuNbmV/view)).
- Selective multi-shade wave gradients for deep product beats (the `#F5F5F7` canvas stays primary):
  Motion Tile 300 x 300 with mirror edges; Turbulent Displace twist amount 100, size 400, evolution
  time*120; three monochrome waves at time*100; Fast Box Blur; 3 % noise against banding.
- Ramp Up selector, Ease Low 100 % / Ease High 25 % (`rampUp`).
- Morph circle -> prompt search pill -> expanded list card, with Expression 1.
- Split-frame transitions: split at the exact action frame and scale into the target UI button with the
  speed curve peaking right at the cut (parented null).
- Button press 1.0 -> 0.92 -> 1.0 with a -2.3 exposure dip (`buttonPress`).
- Bezier cursor with tangent rotation (`bezierCursor`); counters printed with `.toFixed(0 | 1)` and
  their prefix / suffix (`#`, `%`, `+`) (`counter`).
- Creative ideation ([i6d7YVeD-IU](https://youtu.be/i6d7YVeD-IU)): break every voiceover line into concrete visual keywords; pass
  the 100 % mute test; research references by the visual problem ("comparison design", "data
  visualization").

## M12 Cutting Edge School: workflow
Source: [zKsWWpPuI8w](https://youtu.be/zKsWWpPuI8w).
- One video or task per session; never resume a session idle for over an hour (re-reading the context
  burns tokens); the three checkpoints above.
- design-skill + character-animator + Remotion under one explicit routing: 16:9, 1920 x 1080, 60 fps.
- Extract reference frames every 0.5 s into the style guide (frames themselves stay in the private repo).
- Bevel and gobo / rim lighting on hero objects.
- Mistake memory: every mistake the owner points out becomes a rule in this file (M6 is the first).
- Folders: `references/`, `raw/`, `sfx/`, `exported/`.

## M13 OFL fonts (Blacklist retired)
Sources: [Fraunces releases](https://github.com/undercasetype/Fraunces/releases), [google/fonts ofl/](https://github.com/google/fonts/tree/main/ofl).
- Blacklist (Mulkan Nazir) had no licence for monetised videos: replaced by SIL OFL fonts only.
- Open Sauce One for 85-90 % of the words; Archivo Black or Anton (10-15 %) for heavy hero punchlines;
  Fraunces for storytelling and italic accents; Plus Jakarta Sans or Space Grotesk for UI and code cards.
- Tokens `F.body / display / heroWide / story / ui / uiTech / mono` in `video/src/engine/tokens.ts`;
  files and OFL texts in `video/public/fonts/`; `typography-patterns.json` updated.

## M14 Visual first, sound second
Sources: [g9xoKm5DEeU](https://youtu.be/g9xoKm5DEeU), [xzN4t2LSkcc](https://youtu.be/xzN4t2LSkcc).
- Build the picture first, then score it. Two-font gap-fill; at most 5 words per line.
- Ten minimal explainer layouts (for the 5-8 min daily tutorials), rotated so consecutive beats never
  share one: (1) two-font gap-fill: bold hero keyword centred, small supporting words tucked into the
  gaps above / below; (2) paper-textured, edge-blurred B-roll with foreground text; (3) textured
  illustration cards with a quick camera slide-in; (4) trim-paths accent line interrupted by the focal
  text, camera tracking; (5) horizontal dot-marker / zigzag multi-step pan; (6) big quotation-mark
  takeaway card; (7) bottom-bleed centre illustration with circular accents; (8) side half-circle /
  silhouette split with text opposite; (9) single isolated object with a rough reveal; (10) dark grid
  with a glowing line and a camera-tracking dot.
- Daily routine: auto-trim silences with 30 ms padding; two-column edit plan (layout pattern left,
  script right); obsess over quality: app, font / UI design and YouTube motion under one
  AiTechApp / Sketchware AI standard, no rushed AI slop.

## M15 Token tracking, routing, alignment, brand
Sources: [ZCPq7e8TklY](https://youtu.be/ZCPq7e8TklY); Drive [1fa7o5irM2Y-KMOTvOwN2lkU-rxAJlEn4](https://drive.google.com/file/d/1fa7o5irM2Y-KMOTvOwN2lkU-rxAJlEn4/view) (Claude Prompts Guide).
- INR (₹) token tracker status-bar mod (use case 14 of the guide): session, today and 7-day usage in
  rupees, tokens in / out, context meter; `/tokens`, `/tokens reset`. Model routing: Sonnet for daily
  Remotion editing, Haiku for quick JSON / file checks, Opus only for hard debugging; model training off.
- wav2vec2 forced alignment: hard cuts land on the millisecond onset of the spoken keyword; entrances
  2-4 frames early; keep the bottom 250 px clear in 9:16 for captions.
- Skip: paid TopView, Apollo, Meta Ads, HR use cases, HyperFrames.
- Brand tokens `#F5F5F7`, `#111114`, `#FF7900`, `#FFC247`, `#16A34A`; contrast at least 4.5:1; never
  redraw a logo.
- Tag every figure on screen as Reported, Calculated or Demo.

## M16 Markers and the hook
Source: [9ned78Lb_j8](https://youtu.be/9ned78Lb_j8).
- `MARKERS` in `videoData.ts`: `MARKER_LAPTOP_SLICE`, `MARKER_PC_SLICE`, `MARKER_VORTEX_PEAK`,
  `MARKER_FIRST_SHOT`, `MARKER_LOGO_SURGE`, `MARKER_THANKS_DARLING`, `MARKER_LOCKUP`.
- A targeted revision edits only the named segment, without re-reading the whole timeline.
- A packed 16:9 read sheet (key frames with the caption zones locked) for cheap review; a separate
  hook-intensity SFX pass on 0-5 s.
- Skip paid inVideo / Seedance cloud rendering: render locally (`render_pc.bat`, `render.sh`).

## M17 Koussay: three layers and the voiceover
Sources: [GKk_LBuHvHs](https://youtu.be/GKk_LBuHvHs); Drive [14P3siSpHxrrGzcJRsVTg5rNLAvjQRx7I](https://drive.google.com/file/d/14P3siSpHxrrGzcJRsVTg5rNLAvjQRx7I/view) (`Reel 3 Talking Head.mp4`,
113.5 MB, link only).
- Layer 1, smart captions: 2 words at a time sliding up with a light Gaussian blur + opacity reveal, no
  punctuation, hidden automatically whenever a full-screen animation already shows those words.
- Layer 2, 4-layer full-screen scenes: spotlight `#F5F5F7` canvas with cast shadows, grain and halftone
  dots -> one central hero object -> small italic lead-in + big bold punchline -> one accent colour
  (`#FF7900` / `#DF142A`) or a hand-drawn animated circle on the focal word.
- Layer 3, glass UI cards: frosted or dark glass with a diagonal corner gradient, a CC Light Sweep
  border glint, one big central metric that reacts / cracks on the beat.
- Voiceover auto-cut: transcribe words, keep the best take, pad 0.05 s before / 0.10 s after each word,
  pauses over 0.25 s cut to 0.15 s; voice -16 LUFS, master -14 LUFS, BGM -20 to -23 dB; re-transcribe
  to prove no clipped word and the spelling of Sketchware AI, AiTechApp, Chitti; an XML / JSON SFX cue
  map (whooshes, textures / clicks, risers & hits).
- Line-by-line planning page (Full-Screen vs On-Screen per line); a 4-option side-by-side preview sheet
  for key beats before any full render.

## M18 Matt Penny: tools
Source: [aD9X6Lc3dVk](https://youtu.be/aD9X6Lc3dVk).
- Use (vet each licence before copying code): [librosa](https://github.com/librosa/librosa) (beat / onset detection, paired with wav2vec2),
  [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (124 product-launch shot recipes for v2.1.8),
  [pmndrs/react-postprocessing](https://github.com/pmndrs/react-postprocessing) (per-frame bloom, depth of field, film grain, lens colouring),
  [mrdoob/three.js](https://github.com/mrdoob/three.js) + [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) (3D particle vortex and rigid-body physics through
  `@remotion/three`), [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) (66 isometric / paper-cut / terminal explainer styles),
  [yihui-dev/awesome-opus5-5-videos](https://github.com/yihui-dev/awesome-opus5-5-videos), [joeseesun/opus-video-prompts](https://github.com/joeseesun/opus-video-prompts).
- Skip: ClaudeAnimationBase (we have the Chitti rig + 79 memes), Blender MCP (too heavy for 60 fps
  Remotion), pixelfx (we have `<PixelReveal/>`).

---

## Earlier sources (before the 18 modules)
- Drive folder [1wLJmj8s00ovDLia_rWgVgwHEBl3hnqdH](https://drive.google.com/drive/folders/1wLJmj8s00ovDLia_rWgVgwHEBl3hnqdH) (UI sounds + whooshes).
- Drive files [1wRjYelSB2HUJbFAbJ2dFewZHtEC7_zq6](https://drive.google.com/file/d/1wRjYelSB2HUJbFAbJ2dFewZHtEC7_zq6/view) ("Zomato video editing style"; a second
  Drive file, `Download.zip`, is listed only in the private `sources/links.md`: it also holds website code).
- YouTube [7FjivYOHq-E](https://youtu.be/7FjivYOHq-E), [i6d7YVeD-IU](https://youtu.be/i6d7YVeD-IU), [qgZsNSs5qX0](https://youtu.be/qgZsNSs5qX0), [QZQqxNepbzs](https://youtu.be/QZQqxNepbzs).

## Mistake memory (add one line per correction from the owner)
- 5 Dec 2026: flat 2D "AI boxes" in the 10 s preview -> M6 (3D depth, real lighting, foley).
- 5 Dec 2026: phone shown at 6.0 s before the tools, a frozen "Java/Kotlin" caption, laptop debris left
  across cuts, a Dynamic Island on the phone -> M6 (tools first, one caption per tool, clean cuts,
  notch-free phone).
- 5 Dec 2026: the orange 10-petal starburst read as Claude's logo -> banned; own brands only.
- 5 Dec 2026: Blacklist font had no licence -> OFL stack (M13).
