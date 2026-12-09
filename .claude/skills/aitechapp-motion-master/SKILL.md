---
name: aitechapp-motion-master
description: Create and audit original AiTechApp motion-graphics videos using three studied short-form references as a visual grammar. Use for Remotion kinetic typography, real UI masks and scrolling cards, paper motion, scene-level grid behavior, sound cues, responsive compositions, and final render QA. Load the timestamp audit only when needed.
---

# AiTechApp Motion Master — production standard

## 0. Operating contract

Use the studied references to reproduce the **editing mechanics**, not the original creator's script, identity, watermark, commercial assets, source footage or music. Use authorized AiTechApp assets and new narration. For an exact authorized reconstruction, obtain original project, fonts, clean footage, audio stems and permission; a flattened MP4 does not expose exact authoring software, easing values, camera settings or sound libraries. Never invent those facts. Keep observations, measurements and design proposals separate.

Read `references/three-video-audit.md` for the three timestamp maps. Read `references/implementation.md` for detailed recipes. `examples/MotionPrimitives.tsx` is a starting implementation, not a tested package. The six CSVs contain detected mixed-audio transients and visual-change peaks, not identified effects. Use them as review aids only. Inspect the target repository and installed Remotion version before integrating. Do not overwrite unrelated approved project standards.

## 1. Before building

1. Load existing `.claude/skills/design-skill/SKILL.md`, `video/docs/styleguide.md`, project lockfile, composition entry and approved brand assets. If they conflict, keep project-specific rules and record an explicit override. Merge this skill rather than replace unrelated rules.
2. Transcribe/align the authorized target narration at phrase and word level. Use phonetic Telugu captions or Telugu script according to the target project. Verify spoken meaning and spelling. Define one frame-authoritative cue manifest before placing visual effects.
3. Classify each shot: hook, text-only explanation, chapter transition, UI demonstration, evidence scroll, mascot reaction, count/list, product/B-roll, or emotional conclusion. Pick the minimum visual mechanism that conveys the meaning.
4. Assign each meaningful visual event a local time, anchor, focal region, object action, text treatment, masking, background state, camera or object transform, shadow response and optional SFX. Map word timestamps to frames by rounding seconds × FPS. Use source-time references only to learn cadence; retime for the actual new narration.
5. Verify asset paths, permission, aspect ratios, fonts and audio provenance. Use the existing official AiTechApp logo exactly; never recreate an approximate logo when the official asset is available. Do not put another creator's watermark into AiTechApp output.

## 2. Reference profiles: choose by scene, not by entire video

| Profile | Primary behavior | Example reference |
|---|---|---|
| A / type-first | Progressive words, selective bold/italic, black pill, radial chapter pivot, phone-wrap pullback | V1 0–7, 9.75–11.25, 37–40.75 |
| B / UI + mascot | Expressive icon, count, anchored selection rectangle, cursor, checklist and composer | V2 8–10, 17.75–22.5, 22.75–29.75, 46–60.75 |
| C / material + product | Warm native webpage, fixed rounded crop with internal scroll, staggered product cards, licensed video-in-card | V3 4–11.75, 26–32, 34–39.25, 41–47.75 |

Do not add radial corners, animated grid, big text, shadows and phone in every shot. Reference pacing alternates neutral text-only shots with richer object scenes. Leave readable holds. Do not infer that every object is constantly moving; do not fake an object-motion gate by animating a hidden pixel. AiTechApp micro-life during long holds must be restrained and meaningful.

## 3. Visual tokens and adaptable composition

The references are vertical 480×854 / 720×1280. Their sampled near-neutral median is approximately #F4F4F4 / #F6F6F6 / #F4F4F4. Match their neutral appearance when desired, but preserve the approved AiTechApp studio #F5F5F7, ink #111114, Kumkuma #DF142A, saffron #FF7900, Pasupu #FFC247, confirmation #16A34A, official footer and assets. Keep warm UI color inside the UI card; do not tint the white scene orange. Use no heavy glow, gratuitous flares, fake metallic bevels or generic particle wallpaper.

Reference-like neutral variants: clean flat stage; dotted field behind focus; faint square lines/crosshairs; cropped radial accent in corners; brief defocus reset. Reference accent looks muted terracotta, not the exact AiTechApp saffron. Use brand accent tokens by default.

Use normalized anchors and scale tokens by `min(width/1080,height/1920)` for vertical 1080×1920 comps. For 1920×1080, **reflow** into left text / right product or centered one-shot layout; do not stretch vertical compositions. Safe margins as a starting point: 7–9% sides, 8–12% top, 12–16% bottom for short-form overlays; landscape 6–8% sides and 7–10% top/bottom. Check mobile legibility. Maintain clear negative space. Use actual visual bounds, not just nominal font sizes.

## 4. Kinetic text engine — meaning controls typography

Use an approved licensed sans family with actual Regular, Medium, Bold and Italic/ Bold Italic files (e.g. Inter as a fallback after checking its license and availability). Exact source family is unverified. Never claim a screenshot proves its font. Preserve approved AiTechApp fonts when available. Bodoni Moda is optional for rare editorial initials only; do not force it into ordinary captions or outro.

- Setup: regular 400–500, approximately 44–58px at 1080×1920; key phrase 650–800, 60–94px; very short hero 90–124px when it fits. All ranges are starting values, not source measurements. Secondary copy 30–44px. Line height 1.05–1.22 for headings and 1.18–1.35 for body.
- Word reveal: anchor final layout using invisible reserved spans or premeasured glyph runs. Reveal per word or 1–4-word chunks with opacity 0→1 and y 6–14px→0; optional blur 2–4px→0. Fade newly arriving word from light gray to ink if justified. Never reflow already displayed words as the next word arrives.
- Emphasis is semantic: use bold for number, topic, action, conclusion; italic for an instruction, contrast or key qualifier. Do not animate all weights globally. Preselect weight/slant at layout time; crossfade same-metric variants if a true change is intentional; variable `wght` interpolation only if supported and measured. Never synthesize slant unless fallback is approved.
- Black pill: white type inside snug dark rounded rect, padding 10–20px vertically and 18–30px horizontally at 1080 scale; mask text reveal and settle with modest shadow. Use for a payoff or pivotal qualifier, not every line. Underline draws along measured text bounds. Counter uses tabular digits and retains alignment.
- Text-only bridge: eliminate unnecessary props; voice leads and words resolve. Brief blank/soft reset is allowed only if it intentionally punctuates a scene, never as missing visual.
- Keep full baseline and box size stable across weight changes; measure actual fonts once loaded; account for italic overhang. Check overlaps in transformed screen space.

Suggested 60fps timings: word entrance 6–12 frames (100–200ms); key emphasis 10–18f; pill entrance 12–20f; line stagger 4–9f only when speech supports it; meaningful readable hold 0.4–2.5s or as long as comprehension needs. At 30fps halve frames, not time. Do not mechanically apply all presets.

## 5. Grid and radial chapter language

Keep grid separate from foreground. Use SVG/canvas or CSS background, radial opacity mask, deterministic frame offsets. Preserve AiTechApp 56px design-space pitch where approved; diameter and crosshair stroke are independent measured properties. Suggested initial native dot radius 1–2px at 1080 scale; tune from approved background. Use subtle neutral contrast. Grid opacity must transition at scene boundaries over 8–18f at 60fps; plain stages remain plain. Use cropped radial motifs only for topic framing when relevant. Rebuild as original brand-safe geometry, not another creator's mark.

Default single active crosshair and optional four-direction wave are AiTechApp additions, NOT features proven in the three references. Preserve current project's rule: one active crosshair normally, native-size dots only during one-shot converge/impact/reverse path. Use constant per-edge step time; offset the start of shorter paths to meet simultaneously (or choose equal-distance paths). Return per-edge at same speed and settle. Never increase diameter. No visible laser lines, strobe or loop. Do not inject this wave into every text-only shot.

Chapter pivot recipe: choose low anchor 0.50W, 1.03H for radial shape; rotate incoming/outgoing text around same pivot 18–45°→0°, translate toward final line and optionally blur during fast movement. Settle 18–32 frames at 60fps. Motion matches narrative topic shift. Reference V1 9.75–11.25, 21–22.75, 44–45.75. Use approved brand visuals.

## 6. 2.5D and camera

Most reference UI cards are nearly front-on; do not force cinematic tilt into them. A perspective-like appearance does not prove a real 3D camera. Use coherent CSS 3D for plane objects, explicit 3D geometry for real thickness, paper meshes or orbiting devices only when beneficial. Use camera movement to reveal context, guide gaze or switch focus, not to decorate every sentence.

Default optional AiTechApp stage: perspective(1200px) at 1080 design width, background Z −300, hero 0, foreground +120. Nest transforms so common parent moves all layers; `transform-style: preserve-3d` on appropriate ancestors; no `overflow:hidden`/filters on preserve-3d ancestors that cause flattening—clip on the actual screen/viewport child. Use camera inverse transform if modeling a camera. Project and validate screen-space bounds. Front UI at 0–4° tilt; inspect at 4–6°; oblique paper ~8–18° (proposal), low hero +8–14° and high 3/4 −18–24° only for suitable existing project requirements. Use `perspective` and Z only when needed. Camera lens labels are illustrative, not measured optical properties. Do not fake a real focal length from CSS pixels. Rack focus blurs only non-focal layers; essential content sharp.

## 7. Grounded shadows and material

Render shadow outside clipped content. Layer order: background / ambient shadow / directional shadow / contact / card or object / clipped content / anchored highlights / foreground captions. For the references, shadows generally cast down/right; one large diffuse cast shadow is visually dominant. AiTechApp three-layer grounding is compatible but must be tuned, not three heavy duplicates.

Starting 1080px values: contact blur 2–4px at 0.12–0.20 opacity, directional offset 8–18px right and 12–28px down, blur 18–28px at 0.12–0.22, ambient blur 50–80px at 0.05–0.12. Adapt to scale and height; shadow should tighten on landing and spread as object lifts. Avoid black halos and excessively long shadows behind tiny type. Rectangular screenshots should retain natural light card edges. Use border 1px at low alpha only when necessary. Real lighting is simulated: upper-left soft key, low opposing fill, subtle rim on physical objects only; no uniform glow on every asset. Contact shadows for grounded pages and logos; large hanging UI cards may legitimately cast separated soft shadows.

## 8. Phone-wrap / viewport / external side card

Reference V1 37.00–37.50: pre-existing full-frame composition is revealed as a phone screen as the surrounding bezel appears and the whole phone pulls back. Reproduce using the **same scene component and local time**, not a screenshot of a separate duplicate layout. Create phone body, screen clip, bezel, notch and optional control overlay as distinct layers. Start at the scale/translation that maps internal screen exactly to preceding full-frame; continue timeline in screen. Pull the shared parent back; screen content and bezel maintain registration. Add controls around 0.25–1.5s after wrap begins as narration motivates, with independent cursor. Preserve clip and sharpness; keep notches/status bars from covering key text. Avoid mirrored content during a 3D device turn.

Reference V3 34.75–36.75 shows stacked product cards, one containing three mobile screens, and V3 41–47 shows a dark editor card with integrated light right panel. These are not evidence of a universal side panel animation. For AiTechApp landscape create an independently timed adjacent card when it explains details: link to the phone's actual selected control, animate side card after context, reveal evidence, allow separate scroll only if content calls for it. Do not duplicate all UI movement or force simultaneous scroll. Use independent frame-based inner offsets. Phone and side card cannot collide; reserve safe bounds for captions.

Scroll protocol: contextual frame → internal scroll (content moves, outer frame fixed) → optional tactile sound → settle → optional small tilt/micro-dolly → highlight → context return. Do not jump to a lower crop. For recorded scrolling use original clip trimmed to actual action; for static long screenshots use masked translation. Verify scroll direction, max offset, safe areas and target position.

## 9. Large card scroll and paper-tone UI

Reference V3 4–11.75 and 26–32: card appears near upright, internal website content scrolls, outer clipping rectangle and shadow remain nearly fixed. Outer reframe around 6.75–7.50 makes room for bullets. In gallery sequence, keep moving content inside 3-column card; defocus exit at 32.25, clear by 32.50. Rebuild with actual long screenshot or authorized screen recording. Keep cream color that belongs to the screenshot; don't apply sepia globally. Preserve typography and screenshots. Scroll positions must be target-driven and clamped to content height minus viewport height. No CSS autoplay scrolling or scrollTop depending on wall clock. Use independent channels for card pose, content scroll, highlight and surrounding captions.

Reference paper/product ending is oblique book mockup traveling across frame (V1 80–83.75; V2 69–72.75; V3 65–69.75). Not proof of a physical page-curl simulation. Use licensed or original assets, plane transforms for a simple slide, mesh if true paper bending is needed. For AiTechApp calendars: stack with 3–6f arrival stagger at 60fps, paper flex 1–3°, compression/rebound only where justified, actual contact sounds. Page move begins with edge lift, slides or bends, reveals next sheet. Preserve full artwork and date accuracy. Use subtle paper rustle, not explosion sound.

## 10. Icon, mascot and evidence interaction

Logo reveal: from semantic source position; scale/opacity/rotation only if motivated; clip during transit if it enters behind an object. Use no duplicate brand mark. Logos in medallions get circular clip and separate shadow; flat icon remains flat. Reference V2 selection border appears/disappears over a genuine list; recreate via row coordinate overlay. Cursor must reach actual target before click; active state changes after click. Use 6–12f approach and 2–4f click pulse at 60fps as defaults, not mandatory.

Lists: stable icon column and text column; each item appears when spoken; optional star bullet. Numeric counter: fixed baseline, ease from start to target, tick only when meaningful and not distracting. Do not fabricate audience counts or product claims. Mascot pose reacts to meaning; switch expression, angle, eye direction or gesture rather than looping bounce. Use Chitti or approved character, not reference mascot.

## 11. Editing and audio

A-roll = actual narration/recorded demonstration; B-roll = evidence of the spoken meaning. Add card only if it explains a phrase. Cut on narrative transitions, use matching motion direction, word-level anchors and restrained J/L audio cuts. Emotional outro follows meaning-first rule: retain existing caption style and use meaningful community/brand/patriotic B-roll, not oversized poster typography. Use the complete authentic voice.

Audio candidates are not an SFX library. Inspect originals around candidates, classify by listening, document confirmed vs proposed. Do not reuse copyrighted source audio/music without authorization. Create an original sound map: text soft accent only on important phrase, card contact = tactile thud, moving card = short whoosh, paper = rustle, cursor = click, scroll = quiet tick when real UI warrants, count = sparse ticks, focus = soft tonal cue, logo = restrained resolve. Align whoosh start to acceleration and impact to contact frame. No identical pop on each word. Preserve voice priority. Part 1 BGM 2% under speech and 4–5% during pauses, max 5% (future max 6% only when approved). These are gain multipliers; normalize source loudness and verify final mix separately. Smooth ducking; generally keep SFX at least 6dB below voice where appropriate. Aim ~−14 LUFS integrated and ≤−1dBTP subject to intelligibility; measure via FFmpeg loudnorm/ebur128. Do not copy reference decode peaks.

## 12. Remotion architecture and execution

Use frame clock `useCurrentFrame`, `useVideoConfig`, clamped `interpolate`, `Easing.bezier`, `spring` only with tuned damping; compose via `Sequence`; use compatible video/audio API for installed version. Preload assets/fonts, use local authorized files. Avoid CSS keyframes, timers, live browser scrolling, network calls during render, unseeded randomness, or screenshot duplication. Use deterministic content positioning. HyperFrames optional only if its output is verified and integrated into the single authoritative Remotion timeline. See `references/implementation.md` and `examples/`.

Suggested modules: `SceneCueManifest`, `KineticText`, `GridStage`, `RadialPivot`, `ShadowRig`, `MaskedViewport`, `PhoneWrap`, `SideEvidenceCard`, `PaperStack`, `LogoReveal`, `CursorHighlight`, `MotionSfxBus`, `CollisionGate`, `RenderQA`. Maintain reusable design tokens and parameter overrides. Apply current project and future Part 2 / Sketchware AI as appropriate. Preserve existing design rules unless this skill explicitly supersedes them for a scoped scene.

Before full render: targeted sample of 8–15s for phone, scrolling card, text-only transition and physical page; test in actual aspect ratio. Review against references with original new content. Render final native 60fps 1080p landscape for AiTechApp tutorials unless project specifies another format; maintain original 30fps clip cadence inside 60fps composition without claiming interpolated new footage. Encode H.264 yuv420p with AAC 48kHz. Render final full MP4 after test gates.

## 13. Mandatory QA and resource management

- Verify every cue and original screenshot state, correct branding, text weight/slant, safe bounds, mask radius, bezel, no clipped pills, no unintended overlaps after projection, no scroll overflow or duplicate content.
- Review action onset, landing, focus, word timing and sound sync (target within 1–2 frames when meaningful). Do not demand constant movement during purposeful holds. Inspect per-object motion and reading clarity. Check mute, audio-only and full playback.
- Validate final file decode, duration, FPS, resolution, audio loudness/peak, full closing words and tail. No false claims of 100% human editing or perfect reference match. Record known limits and actual pass/fail.
- Save compact checkpoint with modified files, verified tests, unresolved assets and exact render command. Reserve resources for render and QA, avoid endless planning, rereading and repeated full renders. If resources insufficient, report actual state and ask operator to resume/switch model if available. No guarantee that token budget cannot expire.
- Commit/push only if authorized; confirm actual SHA/branch. Supply real artifact and verified path, not invented link. Merge permanent standards into existing `.claude/skills/design-skill/SKILL.md` and `video/docs/styleguide.md` when executing in the user's repo.

## 14. Source colour audit (owner's add-on of 9 Dec 2026; added section, nothing above was removed)

Reads with `references/three-video-color-audit.md` (the owner's audit, copied unchanged) and `references/three-video-per-second-color-map.csv`. The project-side token file is `video/config/color-roles.json`; the merge rules and the AiTechApp overrides are in `video/docs/styleguide.md` section 17; the pre-render gate is `video/scripts/color-gate.py`.

1. **Only measured reference colours.** The sample "Light Steel" palette image is banned as a reference. Reference-mode colours are the ones decoded from the three original MP4s: neutral stages `#F4F4F4` (V1, V3), `#F6F6F6` (V2), `#ECECEC` (late book / brand sequence), terracotta `#D77656` (V1/V3) and `#DB7455` (V2), folder fill `#E38057`, paper cards `#E6DEC9` / `#EAE2CD`, dark cards and pills `#0B0E17` / `#1B1B1B` / `#262626`, grid intersections `#D2D2D2`-`#DCDCDC`, and the V3 card shadow ramp `#878787 -> #A4A4A4 -> #C2C2C2 -> #E5E5E5`.
2. **Reconstruct per role and timing, never as one grade.** Stage, type, grid, round-logo material, mascot / radial, phone bezel `#2B2A2D` and screen mask `#F4F4F4`, paper cards, internal scroll content, contact / directional / ambient shadow, selection highlights (`#B60B15` edge, `#FFDAC5` scan), logo entry / exit masks, defocus transitions (`#DDDDDD` / `#C2C2C2` / `#E4E4E4` / `#D3D3D3`) and the closing reveal are separate layers, each configurable on its own. The grid may disappear on text-only and UI scenes. Warm paper stays inside its clipped mask. Round logos: `#FFFFFF` / `#E3E3E3` material, `#52524F` curved edge, soft cast shadow `#C3C3C3 -> #EAEAEA`, original coloured marks kept.
3. **Shadows are transparent dark layers**, fitted to reproduce the composite ramp; the sampled composite colour is never painted as an opaque shadow.
4. **Composite is not source.** The numbers are decoded composite pixels of flattened MP4s. Source-layer opacity, lighting, LUT and blend mode are never claimed; fitted values are labelled recommended.
5. **Brand overrides stay separate.** AiTechApp stage `#F5F5F7`, ink `#111114`, saffron / Pasupu, the AiTechApp emblem, PixelLab icons, the calendar gold / silver aesthetic, and (9 Dec 2026) deep turmeric `#E5A500` / `#D99B00` for active highlights in PixelLab screen-recording scenes. Terracotta is used there only in localized spots (motifs, pointers, callout accents). Match the source's timing and semantic roles, not its branding, assets or text.
6. **Mandatory colour quality gate** before any final render is approved: `python3 video/scripts/color-gate.py` on sampled frames against the intended scene palette (background, type contrast, card surface, shadow falloff, logo integration, colour behaviour). Section 13's QA list still applies; this adds to it.
