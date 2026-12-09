# Motion Lab checkpoint (9 Dec 2026, Opus visual lead; uncommitted, tests only, no timeline touched)

Files (new): `src/engine/motion/{math.ts,ShadowRig.tsx,MaskedViewport.tsx,ExternalCard.tsx,PhoneWrap.tsx,KineticText.tsx,
PaperStack.tsx,GridObject.tsx,CameraRig.tsx,index.ts}`, `src/scenes/MotionLab.tsx`, `scripts/motion-lab-check.ts`,
`docs/motion-lab-findings.md`. Changed: `src/Root.tsx` (7 compositions: ML-Kinetic, ML-PhoneWrap, ML-PhoneWrap-Pre
(registration reference), ML-Scroll, ML-PaperStack, ML-Grid, ML-CameraShadow). Import the modules from
`../engine/motion/index` (`../engine/motion` resolves to the older `motion.ts`). Part 1 files untouched.
Output (gitignored): `out/motion-lab/{ML-*.mp4, contact_*.png, stills/}`.

Checks (`npx tsc --noEmit -p .` ok, `npm run check:text` ok, motion-lab-check ALL PASS, pixel checks on stills):
- Kinetic: line 1 pixels identical f70 vs f290, line 2 identical f150 vs f290 (max diff 0); real italics (400/700 italic).
- PhoneWrap: ML-PhoneWrap vs ML-PhoneWrap-Pre at f30 and f60 (= wrap start): max pixel diff 0.
- Scroll: phone offset max 864.0 = clamp 864.0 (last key asked 1486: clamped); card max 614.7 <= 918.7; both highlights
  inside their viewport at rest; card >= 40 px from the phone every frame; card shadow pixels outside the clip
  (right 222 / below 210 vs canvas 245).
- PaperStack: flex 0 deg at rest (max 2.57 deg in flight), stagger 5 f.
- Grid: four heads meet on f120 (L/R 13 nodes from f84, U/D 4 nodes from f111), step 3 f both ways; lit vs unlit dot
  footprint 16 px = 16 px.
- Camera: projected phone / sheet bounds never touch the caption block (closest 118 px); projection maths matches the
  render within ~10 px (f269 sheet x 1398-1772 predicted, 1401-1770 measured).

Known limits: the phone in ML-Scroll scrolls the real August sheet at 2x zoom (no tall app screenshot exists; it shows
half the sheet width); a 16:9 frame cannot hold the tall screen, so the pre-wrap frame is a cover crop; grid glow is
subtle at small sizes by design (native dots); shadows are attached to each object's plane (no shadow parallax onto the
background); all tests are silent (no SFX); 500 italic is not loaded, so bold-italic uses 700 italic.

Module contracts: `KineticText` lines/words with `at` frames, face, pill id, underline frame, counter; `MaskedViewport`
src + source size + viewport size + zoom/offsetX + ScrollKey[] (+ highlights in SOURCE px, optional local `frame`);
`ExternalCard` = CardProps (final x/y/w/h, enterAt, side) + viewport props in LOCAL frames; `PhoneWrap` screen size, pose
(`wrapPose`), finalScale, chrome, `bare`; `PaperStack` sheets bottom->top, stack centre, height, arriveAt/stagger/flight/
liftAt; `GridObject` object rect, in/out frames, impact/step/hold, crossNode; `CameraStage` + `DepthLayer` + `projectStage`.

Render commands (from `video/`):
```
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell
npx remotion render src/index.ts ML-Kinetic out/motion-lab/ML-Kinetic.mp4 --concurrency=2 --muted   # same for the other ids
npx esbuild scripts/motion-lab-check.ts --bundle --platform=node --format=esm --outfile=/tmp/ml-check.mjs && node /tmp/ml-check.mjs
```
