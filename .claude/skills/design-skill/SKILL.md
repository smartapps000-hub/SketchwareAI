---
name: design-skill
description: Professional design skill with the user's own signature style (bright white or cream backgrounds, one bold brand color usually orange, a visual metaphor per design, huge hero words, tidy footer strips). Use for web pages and app UI, YouTube thumbnails and social posts, posters, flyers, logos, slide decks, and video editing design (titles, captions, motion, color grading, storyboards), in English, Telugu, or bilingual Telugu and English. Trigger whenever the user asks to design, create, mockup, edit, style, or improve anything visual, says "in my style" or "same style as my references", gives just a few words or a topic to turn into a design or thumbnail, or asks about fonts, color palettes, Anek Telugu, or Telugu and English font pairing, even if they do not say the word "design".
---

# Design Skill

Produce professional, intentional design, not generic templated output. The difference between amateur and professional work is rarely decoration. It is clear hierarchy, disciplined spacing, a small consistent palette, and typography chosen on purpose.

## Workflow

00. **Mandatory video ending.** (A long video that ends on the owner's own closing clip uses the meaning-first closing of rule 22 instead of the sting; see `references/jai-hind-ending.md`.) Every video plan, storyboard, shot list, edit instruction or timeline for the user's channel ends with the forceful, fast "జై హింద్, జై భారత్" impact sting. Load `references/jai-hind-ending.md`, include it as the final beat, and mention it in the summary. Never omit or slow it.
02. **Watch-hours mission.** The user's main channel goal is reaching the YouTube Partner Program watch-hours requirement. For any channel strategy, video plan, thumbnail or analytics question, load `references/watch-hours-roadmap.md`, use its math (views x average view duration), prefer long-form public videos (Shorts watch time does not count toward the 4,000 hours), check the 1 February 2027 threshold change, and ask for the Studio Earn card before promising any timeline. Never suggest fake engagement. The DBT/Oasys videos are work utilities for the user's colleagues and are not part of any growth plan; the growth pillars are Telugu fonts and mobile design (main) and AI for mobile editing (test). Explain the rolling 365-day window when the total falls.
01. **YouTube deliverables include the reach package.** For any YouTube thumbnail or video plan, also load `references/youtube-reach-seo.md` and deliver: 3 diverse thumbnail concepts with hook text, 3 title options, description opening lines, tags, chapters, first-8-second hook, Shorts ideas, and a risk note. Never promise views or algorithm results; explain what is within the creator's control.
0c. **Promote only our own brands; no look-alike of another company's logo** (owner, 5 Dec 2026): ornaments, corner marks, badges and sparkles must never resemble a third-party logo. The orange 10-petal starburst from the InsiderForce reference reads as Claude's logo and is banned; a lone four-point sparkle reads as Gemini's (that is its coloured logo). **Owner exception, 5 Dec 2026:** a flat, single-colour near-black four-point sparkle is allowed as a small list bullet / tag icon (layers board, tags in the 10 s sample), never coloured, never a gradient, never a hero or a corner mark, and used on feature / layer / benefit lists only (numbers stay for strictly sequential steps); the InsiderForce reference itself uses arrows, kept as the alternative look (`layersArrow`). Corner marks are the Sketchware AI launcher tile (top-right) and the AiTechApp emblem (bottom-left), as real logos or both in the theme orange; a mark steps aside while a caption uses its corner and is hidden while the same logo is the hero on screen (`video/src/engine/Canvas.tsx`).
0f. **Screen-recording tutorials (owner, 5 Dec 2026).** A raw app-tutorial recording is edited like a real human would: `references/screen-recording-tutorial-edit.md` (look first with ffprobe / scene list / contact sheet, conform variable frame rate, cold open, step titles, punch-ins, pause tightening, chroma-key overlays, b-roll for static stretches, sting last). Measured example: `video/docs/pixellab-tutorial-analysis.md`. App logos (PixelLab, PicsArt) are third-party: private sources repo only.
0g. **Layer-by-layer reference study (owner, 5 Dec 2026).** When the owner sends a reference clip as "real human editing", measure it (ffprobe, frame sheets every 2 s, 30 fps sequences of the opening, pixel tracking of one object, loudness and spectrogram) and write numbers, not adjectives: `references/insiderforce-layer-breakdown.md`. A third-party clip is study only: private sources repo, never in an edit, its logos and sound never reused (the owner's "use it directly if no copyright issue" is answered by checking: there is one). Build the 16:9 scene with our own brands and picture-first (`video/src/scenes/PlpHook.tsx`).
0h. **External skills never override this one (owner, 5 Dec 2026).** Optional reference repos (anthropics/skills, obra/superpowers, nextlevelbuilder/ui-ux-pro-max-skill) are read and vetted against this skill and `character-animator/` before any idea is taken; on a conflict these locked rules win. Install and vetting steps, zero-token methods first, Sonnet not Opus: `video/docs/skill-install-notes.md`.
0e. **Lean sessions (owner, 5 Dec 2026).** Every video session starts from `video/docs/HANDOFF.md` + `git log -5` (not a resumed chat), one video per session, fresh after about an hour; model chosen at the start (Sonnet daily, Haiku checks and JSON, Opus / Fable only after a failed attempt); revisions name a `MARKERS` beat and touch only that scene's file; picture-only contact sheet (`bash scripts/preview.sh`) before sound, sample before master. Details: `video/docs/lean-workflow.md`.
0d. **Real-human editing (the owner's 18 modules, 5 Dec 2026).** Any video, teaser, Short, motion or sound work: load `references/real-human-editing.md` and follow its rules and checkpoints (Plan, Storyboard, Audit). The summary is in the "Real-human editing" section below. Watch policy "Conditions apply": follow the written blueprints directly; re-watch a source only for a specific gap, real-human quality first, tokens second. Original sources (Drive folders, PDFs, AE files, SFX, fonts, memes, reference clips) are in the owner's private repository `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`; every original URL with its status is in `sources/links.md` there (`video/scripts/fetch-sources.sh` copies them into the engine's ignored folders). Drive, Docs and paid-course links live only in that private file (owner, 5 Dec 2026); public files cite YouTube, OFL and GitHub links and point there. Video colours (owner, 5 Dec 2026): accents, glows and highlights `#FF7900` / `#FFC247`, ink `#111114`, green `#16A34A`; `#F4511E` stays only inside the Sketchware AI app icon and app UI. The v2.1.8 teaser, scene by scene: `video/docs/teaser-blueprint.md`. Never put third-party media in the public SketchwareAI repository. For the mascot Chitti also load `.claude/skills/character-animator/SKILL.md`.
0b. **Telugu phonetic on-screen text for Sketchware AI and app-promo videos** (owner, 1-2 Dec 2026): every spoken line appears on screen as its exact Telugu phonetic transliteration in English letters, revealed word by word on the voice's word times (`Laptop ledu`, `Chethilo unnadi... okka phone mathrame`, `aayudham chinnadhaina chaalu!`); never Telugu script and never an English translation. Product labels (API 37, D8 8.13, is.gd/SketchwareAI) stay as they are. Load `references/editorial-type-texture.md` for the elevated type pairings (Playfair Display Black + Great Vibes + Montserrat micro caps), the granular white/gold paint texture and the editorial studio backdrop.
0a. **Own channel work first.** For anything for the user's own channel (AI Tech Apps: thumbnails, posters, video graphics, intros, Telugu font and mobile-app tutorials), load `references/channel-style-ai-tech-apps.md` first, then use `signature-style.md` for discipline and `font-guide.md` for Telugu and English fonts.
0. **Default style.** If the user says "my style", "same as my references", gives only a few words, or names no style, load `references/signature-style.md` and `references/signature-style-2.md` first and follow them for palette, type, layout and metaphor. Only deviate when the user asks for a different look or a brand guide is supplied.
1. **Brief first.** Settle five things, inferring from context before asking anything:
   - Purpose: what should the viewer think, feel, or do?
   - Audience and platform: who sees it, where, and on what screen size?
   - Content: the real text, images, and data (never lorem ipsum if real content exists)
   - Brand: existing colors, fonts, logo, tone. If none, pick a direction (below)
   - Deliverable: file format and dimensions
   If two or more of these are missing and guessing would waste effort, ask one short question. Otherwise state your assumptions in one line and build.
2. **Pick a direction.** Name it in a few words ("bold editorial, warm cream and deep red") and commit. A clear point of view beats a safe average. Choose one primary mood and avoid mixing styles.
3. **Load the right reference** for the deliverable (see routing table), then build.
4. **Self-review** against the checklist at the bottom before delivering.
5. **Deliver** the file, then give a 1-2 sentence summary of the direction and offer one or two concrete variations.

## Routing

| Request | Read |
|---|---|
| Video ending, outro, last 2 seconds, "Jai Hind Jai Bharat", end card, any video plan or timeline | `references/jai-hind-ending.md` (always) |
| Watch hours, 4,000 hours, YPP monetization eligibility, channel growth plan, daily video plan and topics, analytics screenshots, retention, long-form strategy | `references/watch-hours-roadmap.md` (and `youtube-reach-seo.md`) |
| YouTube reach, algorithm, SEO, titles, descriptions, tags, chapters, thumbnail hooks, A/B tests, Shorts funnel, low views, analytics diagnosis | `references/youtube-reach-seo.md` |
| Elevated editorial type, font combinations, distressed / paint-texture titles, studio backdrops, Telugu phonetic (Latin-letter) video text | `references/editorial-type-texture.md` |
| User's own channel thumbnails, Anu Fonts, Telugu tutorial thumbnails, festival posters, channel video graphics, "my channel style" | `references/channel-style-ai-tech-apps.md` |
| "My style", reference-style design, topic or headline only, any poster, thumbnail, post or video look | `references/signature-style.md`, `references/signature-style-2.md` |
| Color palettes, color matching, contrast, color theory, brand colors | `references/color-system.md` |
| Color correction, color grading, LUTs, skin tones, look presets for video or photos | `references/color-grading.md` |
| Motion graphics, animation timing, kinetic typography, transitions, intros, reels, video asset packs | `references/motion-graphics.md` |
| Studio-canvas kinetic captions (InsiderForce style: Open Sauce One + display hero word, 18% upcoming words, reveal bars), spring values, end lockup, Remotion teaser engine in `video/` | `references/typography-patterns.json` |
| Any video edit, teaser, Short, motion, sound design, AE expressions, PixelReveal, voiceover cut, Chitti, Telugu memes, the 18 editing modules | `references/real-human-editing.md` (always), `video/docs/styleguide.md`, `.claude/skills/character-animator/SKILL.md` for Chitti |
| InsiderForce / AgentVolt-style explainer, tile stacks, device cards, layer-by-layer breakdown, adapting a portrait reference to 16:9, calendar previews as hook or mid-video shots | `references/insiderforce-layer-breakdown.md` (measured numbers), `video/docs/reference-insiderforce-agentvolt.md` |
| A phone screen recording to turn into a tutorial video (PixelLab, PicsArt, Canva, any app), pauses, face-cam, chroma-key subscribe overlays, 16:9 framing | `references/screen-recording-tutorial-edit.md` (then `video/docs/pixellab-tutorial-analysis.md` for the measured example) |
| Starting, resuming or handing off a video session; which model to use; token use; revising one beat; when to render what | `video/docs/lean-workflow.md` (always at the start of a video session), then `video/docs/HANDOFF.md` |
| Intro, teaser, hook placement, subscribe button, like/bell animation, end screen, chroma key overlays | `references/intro-subscribe-animations.md` |
| Background design, layer stacking, shadows, grids, footers, resizing one design to other formats | `references/background-structure.md` |
| Fonts, font names, Telugu or bilingual Telugu + English text, Anek Telugu, Google Fonts | `references/font-guide.md` |
| Thumbnails or video editing in the signature style (motion, grading, captions, phone mockup shots) | `references/video-thumbnail-recipes.md` |
| Website, landing page, dashboard, app screen, UI component | `references/web-ui.md` |
| YouTube thumbnail, Instagram/Facebook/X post, story, reel cover, banner | `references/thumbnails-social.md` |
| Poster, flyer, invitation, logo, brand identity, business card | `references/posters-logos.md` |
| Presentation, pitch deck, slides | `references/slides.md` |
| Video titles, lower thirds, captions, color grade, transitions, storyboard, edit style guide | `references/video-editing.md` |

For web pages and UI that will be built as code, also read `/mnt/skills/public/frontend-design/SKILL.md`. For .pptx, .docx, .pdf or .xlsx output, also read the matching public skill for file mechanics.

## Real-human editing: the 18 modules (summary; full rules in `references/real-human-editing.md`)

| # | Module (source) | Rules to apply | Engine |
|---|---|---|---|
| M1 | InsiderForce (Shorts [Dx5BQtMlPYs](https://youtube.com/shorts/Dx5BQtMlPYs), [MBAwGQTOOe4](https://youtube.com/shorts/MBAwGQTOOe4)) | `#F5F5F7` canvas, `#E5E5EA` vignette 15-20 %, `aitechapp.in` 22-28 %; radial 56 px grid (0 % behind text, 18-22 % / crosshairs 28-35 % behind devices, 2-4 px drift); focal 1.35-1.75x Bold vs setup 1.0x Regular; italic only on action verbs and appeals; words 18 % -> 100 %; Telugu phonetic only; real corner logos; end lockup | `Canvas.tsx`, `Kinetic.tsx`, `wordSnap` |
| M2 | The Tech Girl ([QZQqxNepbzs](https://youtu.be/QZQqxNepbzs)) | Remotion stays; `npx remotion skills add`; assets in `public/`, all timings in `videoData.ts`; real v2.1.8 UI coded in the phone | `videoData.ts` |
| M3 | Zane Hoyer ([qgZsNSs5qX0](https://youtu.be/qgZsNSs5qX0)) | heavy 0.9-1.2 Hz / 0.55-0.8, UI 2.0-2.6 Hz / 0.38-0.5; pop-in blur 10 -> 0 in 0.2 s from 0.3-0.6; text rises 0.4-0.6 em out of 8-22 px blur; living canvas; designed match cuts; score the gesture once; 6-frame contact sheet; -14 LUFS / -1 dBTP, crf 15 | `springs.ts` |
| M4 | Timeline | 35 s = 2,100 f (Acts 0-360-900-1620-2100), sting 2,208 f; toggles only with their code | `ACTS`, `DEFAULT_PROPS` |
| M5 | Chitti + memes | 7-layer rig, spring antennas, 2.5 s breath; 79 memes unaltered but **OFF in released videos** (owner, 5 Dec: no third-party film clips, `MEMES[].file` null); Venu Madhav = First shot, Prabhas = Thanks darling, Rajinikanth = swagger flip, Brahmanandam = double-take | `character-animator` skill, `MEMES` |
| M6 | Permanent fixes | real 3D depth, reflections, rim light, contact shadows, DOF; whip-pans with blur, 2-frame hit-stops + shake, slow-mo settles; notch-free phone; tools before phone; zero debris; real foley | `Stage3D.tsx`, `whip`, `hitStop` |
| M7 | Balu PRO ([lK1m_-jzUDw](https://youtu.be/lK1m_-jzUDw)) | ten pillars: plan first, hierarchy, type feeling, purposeful colour, 56 px grid, elevator-door easing, 0.4-0.8 s holds, problem -> mechanism -> solution, locked art direction, scaled SFX + silence | `elevatorDoor`, `HOLD_S` |
| M8 | Balu talking head ([7db8X744_5g](https://youtu.be/7db8X744_5g), [MIy6P9LKuKM](https://youtu.be/MIy6P9LKuKM)) | Expression 1 amp 0.06 / freq 1.8 / decay 5; Expression 2 delay 0.05 / a 150 / f 2.1 / d 8; seven patterns | `inertialBounce`, `charBounce` |
| M9 | PixelReveal ([qbPsOt9_lLY](https://youtu.be/qbPsOt9_lLY)) | matte + leading edge 2-4 f ahead, 2:1 mosaic, displace 200/50/10, scatter +100/-200, CC Glass -50/200, `#FF7900` -> `#FFC247` Screen + glow 50-100 | `<PixelReveal/>` (to build) |
| M10 | Balu sound ([7FjivYOHq-E](https://youtu.be/7FjivYOHq-E)) | sound never before its visual; whoosh -> tonal hit (60-70 %, 110 %, -10 st); typing 190 % locked to first/last character; 0.3-0.5 s silence before 5.00 s and 27.00 s; BGM -20 dB ducked, low-pass on the final card | `CUES`, `SILENCES` |
| M11 | Balu SaaS ([Zafja1ai4M8](https://youtu.be/Zafja1ai4M8), [i6d7YVeD-IU](https://youtu.be/i6d7YVeD-IU)) | wave gradients, Ramp Up (low 100 % / high 25 %), circle -> pill -> card, split frames, button 1.0 -> 0.92 -> 1.0 with -2.3 exposure, bezier cursor, `.toFixed` counters, mute test | `rampUp`, `buttonPress`, `bezierCursor`, `counter` |
| M12 | Cutting Edge School ([zKsWWpPuI8w](https://youtu.be/zKsWWpPuI8w)) | 1-hour fresh sessions; Plan -> Storyboard -> Audit; 0.5 s reference frames; bevel + gobo / rim light; mistake memory | `docs/styleguide.md` |
| M13 | OFL fonts ([Fraunces](https://github.com/undercasetype/Fraunces/releases), [google/fonts ofl](https://github.com/google/fonts/tree/main/ofl)) | Open Sauce One 85-90 %; Anton / Archivo Black hero; Fraunces story + italic accents; Plus Jakarta Sans / Space Grotesk UI; Blacklist retired | `tokens.ts` `F`, `typography-patterns.json` |
| M14 | [g9xoKm5DEeU](https://youtu.be/g9xoKm5DEeU), [xzN4t2LSkcc](https://youtu.be/xzN4t2LSkcc) | visual first, sound second; two-font gap-fill, <= 5 words per line; 10 minimal layouts; two-column edit plan; 30 ms silence padding | `LINES` |
| M15 | [ZCPq7e8TklY](https://youtu.be/ZCPq7e8TklY) | token tracker; Sonnet daily / Haiku checks / Opus hard bugs; wav2vec2 alignment, entrances 2-4 f early; bottom 250 px clear in 9:16; brand `#F5F5F7 #111114 #FF7900 #FFC247 #16A34A`, contrast >= 4.5:1, never redraw logos; tag figures Reported / Calculated / Demo | `tokens.ts` |
| M16 | [9ned78Lb_j8](https://youtu.be/9ned78Lb_j8) | named `MARKERS`; packed 16:9 read sheet; 0-5 s hook SFX pass | `MARKERS` |
| M17 | Koussay ([GKk_LBuHvHs](https://youtu.be/GKk_LBuHvHs)) | 2-word captions, 4-layer scenes, glass cards with glint; voiceover auto-cut (pad 0.05 / 0.10 s, pauses > 0.25 s -> 0.15 s), voice -16 / master -14 LUFS, BGM -20 to -23 dB; re-transcribe brand names; 4-option picker | `VOICE`, meme `db` |
| M18 | Matt Penny ([aD9X6Lc3dVk](https://youtu.be/aD9X6Lc3dVk)) | use [librosa](https://github.com/librosa/librosa), [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft), [react-postprocessing](https://github.com/pmndrs/react-postprocessing), [three.js](https://github.com/mrdoob/three.js) + [react-three-rapier](https://github.com/pmndrs/react-three-rapier), [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar), [awesome-opus5-5-videos](https://github.com/yihui-dev/awesome-opus5-5-videos), [opus-video-prompts](https://github.com/joeseesun/opus-video-prompts); skip ClaudeAnimationBase, Blender MCP, pixelfx | `package.json` |

## Permanent Quality & Anti-Repeat Checklist (video; owner, 5 Dec 2026, after the PixelLab tutorial sample review)

Run it before every sample and every master, for any video (the Sketchware AI teaser included). Numbers and code: `video/docs/styleguide.md` section 11.

1. **Sound is mandatory.** A sample or master with a silent picture under the voice is a failed delivery. Every key visual beat has a real SFX from the private `sources/sfx/` library (whoosh + soft thud on card / phone entrances, tactile click / pop when a pill or button appears with its press dip, a chime on a password card, an arrow-glide tick on every moving arrow), each starting at or after its visual onset (M10). Elevated text-pop / micro-chime only on main points and key headlines, never on every word. Library files named "Epidemic Sound" are licensed: not used.
2. **Background music is barely there.** Never above 5 % amplitude; ducked to 2-3 % while anyone speaks; it may rise (still under 5 %) only in speech gaps and ducks again the instant the next word starts; low-pass on the outro. Music is synthesised or licence-clear (the library holds no downloaded ambient track).
3. **Voices stay natural.** Recordings get only a gentle denoise (light `afftdn`, no metallic artefacts); no EQ matching, no pitch / formant shift, no heavy compression. Owner's recorded voice +3 to +5 % amplitude, AI Studio voice -2 to -3 %, after a per-voice loudness match; master -14 LUFS / -1 dBTP. Listen to an A/B before sending; measure noise on the same windows for every file.
4. **No repeated content between the two voices.** The AI script is the backbone; a segment of the owner's recording stays only if it carries a practical detail the AI script lacks (checked on a transcript: Telugu ASR `vasista22/whisper-telugu-medium` through faster-whisper int8, then forced alignment for exact times). His "50 likes" line never goes near the hook; it sits late, after the payoff, at 65-75 %. The owner's own "Jai Hind, Jai Bharat" recording is the very last audio, level-matched.
5. **Logos are bezel-less and move.** Green PixelLab, Original PixelLab, PicsArt and AiTechApp logos: no thick boxy frame, an ultra-thin rounded edge at most. They never sit static: enter, glide along a curved Bezier arc near the margins with gentle parallax drift, spring settle, exit cleanly. Phones are ultra-thin-bezel.
6. **The 56 px grid is visible** behind cards, devices and calendars (dots about r 2.9 at 38 %, crosshairs about 2.6 px at 60 %, focus masks); 0 % behind pure text.
7. **Moving arrows.** Curved dotted / dashed arrow paths (stroke reveal, tangent-aligned arrowhead) wherever one element points to or connects with another, each paired with a soft arrow-movement SFX at its motion onset.
8. **Colour has a job** (Balu's View colour theming): canvas `#F5F5F7` for calm, ink `#111114` for reading, `#FF7900` -> `#FFC247` only for the one focal highlight of a beat, `#16A34A` only for confirmations / success badges, grouped items share one colour; no decorative colour.
9. **Passwords on screen follow the voice.** When the voice says "two parts", show two sequential halves synced to the two spoken cues (Part 1A `AiTechApp`, Part 1B `2027`), then the joined password. Zip names and full passwords go in the chat reply, never in public docs beyond the board code.
10. **No face-cam on screen.** Bullets: flat black sparkle or arrows for feature lists, numbers only for strict steps. A sample carries the same ingredients as the master (sound included). Reply to the owner in Telugu with what was and was not run.

## Pre-Render Visual & Audio Defect Gate (video; owner, 6 Dec 2026, after the PixelLab Part 1 review) — every item is a rule, every miss is a failed delivery

The owner's review of the first Part 1 master found the mistakes below. They are now permanent; Part 2 and every later video must pass the gate **before** the first render, and the reply must list what the gate measured. Numbers and commands: `video/docs/styleguide.md` section 12.

11. **App tutorials use the real app.** Real screenshots / recordings of the owner's phone (crop the status bar, the screen-recorder badge and any face-cam; thin-bezel phone) wherever they exist; a coded screen only where no capture exists, and the reply says which screens are coded. A saved result (the exported calendar) is shown as the real image in the gallery, with the real dialog values (Format PNG, Dimensions Ultra).
12. **Every tool used is named and shown with its real logo** (ZArchiver, PixelLab, PicsArt, AiTechApp): the .zip badge extracts into the PixelLab logos. Only the official AiTechApp mark; never "AI TECH APPS", never a generic YouTube logo. Logos that share an edge merge into one floating, wave-moving group, never a static strip.
13. **Zero blank or lone-word frames.** From 0.35 s after every cut the frame shows at least two objects (card, picture, chip, logo, caption) and its supporting visual starts at or before the caption word that names it (A/V gap = failure: art cards, .PLP / 4K cards, month cards, the festival picture with its pill). Fade-ins that leave a ghost at 0.35 s are too slow. Transitions are hard cuts with a short blur / rise settle: no white flash, no washed-out cross-fade ghost.
14. **Zero static frames.** No picture holds still for more than 2.5 s: every scene carries drift / parallax, a creep zoom, floating cards, a looping object or a Chitti cameo. Long UI holds are built layer by layer: zoom in, highlight (box + label pill), zoom out (shop name, logo, artwork, dates, festival names, month banner); steps that repeat the same screen differ in layout (flip side, accent colour) so STEP 7 never looks like STEP 5.
15. **No text collisions.** No two text boxes overlap, nothing touches the canvas edge or leaves it, one line of a title never wraps into a label above a picture; no word of a caption appears twice ("12" shown once). The gate measures real text rectangles (`GateProbe`).
16. **One living grid point.** Exactly one crosshair is active (Kumkuma `#DF142A` -> `#FF7900` arms, Pasupu `#FFC247` core): it starts at the centre, glides to the side of the framing, every other crosshair stays neutral grey.
17. **Voice splices are inaudible.** Cuts land at acoustic silences (`snap_start` / `snap_end`), never clip a syllable (iyandi, ree, choo), cross-fade 50-80 ms, never leave a stumble or a repeated phrase (keep the clean take), and the AI voice never repeats what the owner's recording says. Pacing tight: no gap over 0.45 s inside a scene.
18. **Sound under every beat.** No stretch of 4 s with picture activity and no sound; micro-whoosh with every arrow, odometer ticks with every counting number, a thud when a card lands, a micro-chime or pop with every chip, a zoom whoosh with every camera move. The bed is continuous (no silent window, no jarring beat), 2-3 % under speech, 5 % at most.
19. **The ending is the owner's own.** The AI voice stops on its last real sentence (no duplicated "Jai Hind"); his clip "Mee andari premabhimanaltho mee AiTechApp, Jai Hind, Jai Bharat!" plays 100 % and the picture holds 0.8 s after it: visual-first outro (Chitti thanks, hearts / rays into the AiTechApp logo), then a sharp cut to JAI HIND, JAI BHARAT in bold Blacklist tricolour (`#FF7900`, white, `#16A34A`, navy glint) with the AiTechApp lockup; it must also read with the sound off.
20. **Defect gate commands (all must pass, no exemption for any scene):** `$PY video/scripts/plp-gate.py` (stills of every scene at 0.35 s, 0.9 s, every 5 s and before the cut: CLASH text over text, OUTSIDE the canvas, SPARSE / BLANK frames, COVER = a caption hidden under a picture or an arrow through a caption, CLIPPED = a word cut sideways by a phone-screen edge, SAMEAS = a frozen hold on blurred frames so the grid drift does not count as life), `$PY video/scripts/plp-audio-gate.py PLAN MASTER.wav --report R.json --rec REC.wav --gen GEN.wav` (-14 LUFS, true peak, splice clicks, silent windows, CUT = a voice cut inside a syllable per the source envelope, PAUSE over 0.6 s, CUEGAP = 4 s without any effect, bed 2-5 %, stale audio report), after the render `ffmpeg -vf freezedetect=n=-50dB:d=3,blackdetect` (zero frozen runs, no black), a contact-sheet review of the changed scenes, and an audit by a separate Opus 5.5 reviewer. Fix every finding, rerun, then deliver. Then add the owner's new complaint to this list the same day.
21. **Gate-proofing lessons (6 Dec 2026, Part 1 audit):** (a) never exempt a scene or a time range from a gate: fix the scene (the intro shows its wordmark by 0.3 s); (b) a gate that only counts overlaps misses what is hidden by clipping: measure the visible part of every box (clip-aware) and the stacking order; (c) SVG nodes are not `HTMLElement`s: opacity walks must use `Element`, or a faded arrow is measured as visible; (d) a camera zoom must keep the widest thing on the coded screen inside the frame (a 316 px picker on a 360 px screen allows 1.12x at most); long file names keep their end in the middle-ellipsis (Jan-Jun / Jul-Dec); (e) an arrow starts outside the label it belongs to; (f) every `plp-build.py` run changes the plan (cues follow camera moves): rerun `plp-audio.py`, then the audio gate, which refuses a stale report; (g) a syntax slip inside a gate must not turn a check into a silent pass: run each gate once against a frame you know is bad.

22. **Meaning-first closing (owner, 6 Dec 2026, "emotional cinematic outro"; supersedes the poster-style "JAI HIND, JAI BHARAT" slam for every long video that ends on the owner's own closing clip).** The closing is one continuous story, never a poster: no giant type, no Blacklist / Bodoni slogans, no ribbons, no gold textures, no white flash; the same Open Sauce One caption style as the rest of the video (small, bottom or top corner, words only while they are spoken); same #F5F5F7 studio and native 56 px dotted grid. The picture must carry the meaning with the sound off and with every word removed (three passes: mute, textless via `OutroTextless` / `--props='{"textless":true}'`, then full picture + sound); the closing FAILS if its meaning relies mainly on the words JAI HIND / JAI BHARAT. Beats: **Mee andari** = a human community (neutral silhouettes arriving from both sides, lit phones, Chitti; no social-media stickers, no invented audience numbers); **premabhimanaltho** = warmth and gratitude (camera moves in, rack focus to Chitti, a few small heart-shaped lights, a natural nod); **mee AiTechApp** = energy converges on the unaltered official circle (grid dots of the exact native size travel the four lattice axes and arrive on one node on the same frame, the circle ignites, the studio light answers, Chitti turns his head and nods; the dots return along the same paths before the next cut); **Jai Hind** = a dignified low-angle flag shot (motivated cut, flag drawn to the official 3 : 2, saffron #FF9933 / white / green #138808, navy 24-spoke chakra, cloth that moves, tricolour light from the corners, never a flat stripe overlay); **Jai Bharat** = a pull-back to everyone together under the flag, the identity returns in the middle (circle + AiTechApp + aitechapp.in), the picture settles and only breathes for at least 0.8 s after the last syllable; no abrupt end. Third-party film flags / people are not used: people are silhouettes, the flag is code. Engine: `src/engine/CinemaRig.tsx` (CSS perspective 1200 px, Z planes -300 / -120 / 0 / +20 / +120, Hermite camera that never stops between keys, `dofBlur` rack focus, three grounding shadows `GroundShadow`, `GridLights`), scene `src/scenes/PlpOutro.tsx`. Sound: soft air for each camera move, three light touches not eight pops, warm tones for warmth and the brand, one gentle confirmation, a controlled resolution; no bass hits, no repeated pops; narration stays on top, bed 2 % under speech.
23. **Reusable cinema modules and honest scope (V7.0, 6 Dec 2026).** `CinemaRig` / `Plane` / `camAtKeys` / `dofBlur` / `GroundShadow` / `GridLights` are the permanent kit for any scene that needs real depth: use them instead of scaling single layers. A scene built on them still has to pass the defect gate (rule 20). Never claim a module, a render or a verification that was not run: the closing uses the kit, the other 30 scenes keep their approved 2D camera (zoom / pan on the coded or real screen) and the owner is told which V7.0 items are not built.

24. **Dense-gate lessons (6 Dec 2026, whole-video pass).** After the five-second gate is clean, run `plp-gate.py --every 0.7` on the final bundle once: it found what 5-second stills miss. (a) A camera zoom that works for one coded element can cut another (the 1.7x menu zoom cut the first letter of every menu row: after the tap, ease to a zoom at which the whole panel fits). (b) An arrow tip stops at the target's edge plus a gap (half the highlight width + 15 px), never at its centre: the head covered the label of the button it points at. (c) Anything measured in the page (a pill shifted to stay inside the canvas) must re-measure on resize (`ResizeObserver`), because a web font arriving late changes the width: a gate still and the render must agree. (d) A frame 0.05 s after a caption-page swap can be momentarily sparse (pop-in of the next card); it is judged, not exempted: say so in the QA report. (e) The DOM gate cannot see text inside a real screenshot (a raster): every zoom on a real screenshot is checked on a frame, and a dialog as wide as the phone screen is never zoomed above 1.0 (h5 lost the first letters of its rows at 1.08-1.4). (f) A Hermite spline through a middle key whose neighbours are close winds up the wrong way before a long move (the closing's pull-back read as a jerk): a single move is one eased interpolation (smoothstep, no overshoot), and its speed is printed before it is rendered. (g) An independent audit is verified against frames before anything is changed: of 18 findings 3 were wrong (a pill that was inside the canvas, a blurred foreground figure read as a seam, a wallpaper that is in the source screenshot). (h) After any timeline change re-render only the chunks whose frames changed (compare `plpTimeline.json` scene by scene), but always the chunks a source fix touched, and never mix chunks from two different bundles for the same scene.

## Language and font handling

- This skill is written in English so it is unambiguous; the user may speak Telugu or English. Reply in the language the user writes in. Design text (headlines, captions) uses the language the user asks for, Telugu, English, or both.
- Any Telugu text must use a Telugu-capable font (Anek Telugu, Noto Sans Telugu, etc.) paired with a Latin font per `references/font-guide.md`. Never leave Telugu in a Latin-only font.
- Always state the exact font names and weights, hex codes, and canvas size in the final summary so the user can recreate the design in an editing app (PixelLab, PicsArt, CapCut, Premiere). Google Fonts are the safe default; fonts from third-party Telugu font sites are fine for the user's own apps but license must be checked for commercial use.

## Core principles (apply to everything)

**Hierarchy.** Every design has one focal point, then a clear second and third level. Create hierarchy with size, weight, contrast, and space, in that order. If everything is emphasized, nothing is.

**Typography.**
- Use at most two typefaces: one for display/headings, one for body. One family with several weights is often best.
- Make size jumps meaningful (ratio about 1.25 to 1.5 between levels), not timid.
- Body text 16px+ on screens; line height 1.4 to 1.6 for paragraphs; line length 45 to 75 characters.
- Tighten tracking slightly on large display text; loosen it on small uppercase labels.

**Color.**
- Build a palette of: 1 dominant, 1 accent, 2 to 3 neutrals. The accent is for what matters most.
- Use roughly 60% dominant/neutral, 30% secondary, 10% accent.
- Check contrast: 4.5:1 minimum for body text, 3:1 for large text. Never put mid-tone text on a mid-tone background.
- Prefer tinted neutrals (warm or cool greys) over pure #000 and #FFF.
- Define colors once as variables or tokens and reuse them.

**Space and alignment.** Use a consistent spacing scale (for example 4, 8, 16, 24, 32, 48, 64). Align to a grid or shared edges. Generous whitespace reads as premium; cramped layouts read as cheap. Group related items closely and separate unrelated ones clearly (proximity).

**Consistency.** Same corner radius, same icon style, same shadow logic, same image treatment throughout. Repetition is what makes a set of designs feel like a brand.

**Imagery and icons.** Use one icon set and one illustration or photo style. Avoid generic stock clichés. When no image is available, use shape, color, and type as the visual, or simple inline SVG, rather than faking photos.

**Non-Latin scripts.** For Indic, Arabic, CJK and other scripts, choose fonts that actually include the glyphs (for example Noto families on Google Fonts) and verify the text renders without fallback boxes. These scripts usually need larger size and more line height (1.6 to 1.8) than Latin text, and decorative fonts often hurt legibility at small sizes. Do not apply Latin-only letter-spacing or uppercase rules to them.

## Directions to pick from when no brand is given and the user wants something other than the signature style

- **Editorial warm:** cream background, deep ink text, one saturated accent, serif display with clean sans body
- **Bold modern:** high-contrast dark or very light base, one vivid accent, heavy geometric sans, large type
- **Soft minimal:** lots of whitespace, muted pastel accent, light weights, rounded shapes
- **Tech clean:** cool neutrals, electric blue or green accent, mono or grotesk details, tidy grid
- **Signature orange concept ad (default):** see `references/signature-style.md`
- **Playful vibrant:** saturated multi-color within a strict palette, rounded type, chunky shapes

Avoid the overused defaults: purple-to-blue gradient on white, centered hero with three identical feature cards, default system fonts, and emoji used as icons.

## Output formats and sizes

Always confirm the platform's current recommended size if unsure, and design inside safe margins (keep key content about 5 to 8% in from every edge).

| Deliverable | Common size |
|---|---|
| YouTube thumbnail | 1280 x 720 px, 16:9, under 2 MB |
| Instagram post | 1080 x 1350 px (4:5) or 1080 x 1080 |
| Story / Reel / Short cover | 1080 x 1920 px (9:16) |
| Facebook / LinkedIn post | 1200 x 630 px |
| YouTube channel banner | 2560 x 1440 px, key content in central 1546 x 423 |
| Slide | 1920 x 1080 px (16:9) |
| Logo | Vector (SVG), with light and dark versions |
| Poster | A3/A2 or 18 x 24 in at 300 dpi for print |

Prefer SVG or HTML for things that must be crisp and editable; export PNG or PDF for sharing. If a file is requested, create it and present it; if the design is a live page or interactive piece, publish or present it as the environment allows.

## Pre-delivery checklist

- One clear focal point; the message is understood in 3 seconds
- Text is readable at the smallest size it will be viewed (check thumbnails at phone size)
- Contrast passes; no text over busy image areas without a scrim or shadow
- Max two typefaces, max about five colors, consistent spacing and radii
- Everything aligned; no orphan elements floating without a reason
- Real content used; no placeholder text left behind
- Respects safe margins and the target dimensions
- No copyrighted logos, characters, or brand assets used without the user supplying them

## Communicating with the user

Be concrete: name the palette hex codes, fonts, and sizes you used so the user can reuse them. Offer a short rationale, not a lecture. When the user gives feedback, change only what they point at and keep the rest stable.
