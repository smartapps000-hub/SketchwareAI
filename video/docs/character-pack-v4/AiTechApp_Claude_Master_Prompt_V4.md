# AiTechApp Creator & Cinematic Character System V4.0 (highest priority)

Read the V4 PDF, actor_studio_v4.json, logo_registry.json, materials.json, reference_index.json and referenced files. V4 overrides any V2/V3 conflict. R08 is corrected: use the supplied exact PixelLab Original blue double-line P PNG, not the gold coin mockup. Green Pixel App remains separate.

## Actors
Default `mascot`: same navy suit and Sketchware AI head; interchange only approved logo textures. Optional `developer` / AiTechApp Creator: use only upon explicit instruction. Build one realistic human mesh matching the user-supplied front and rear photos, maroon knit sweater, white collar, dark trousers; retain source features and use D01-D05 as draft pose references, not approved exact likeness. Keep photos private. Use face rig and shape keys, no synthetic celebrity imitation, no auto replacement or identity drift. Obtain approval of face and angles before production.

## Studio and acting
Match the actual sample clip S02 and S01: off-white studio, clean product shadows, black Roman Telugu text with selective bold, white chips, left product/right typography, subtle dots and footer. Use actor_studio_v4.json suggested defaults; match the actual scene colors and light. Key at -35 degrees / 45 elevation, fill 45%, rim 25% starting values. Render actor, alpha, shadow and masks using Blender Cycles; Eevee preview. Use a real rig, planted feet, shoulder counter-rotation, overlap, actual phone contact and realistic fabric. For human actor use gaze, blink, brow and jaw micro motion timed to narration. Keep expressions grounded and safe. Use C01-C08 and timing table in V4 PDF. No destructive stunts.

## Implementation and delivery
Remotion is primary final compositor, deterministic frame-based transitions and audio. Use Blender for actual 3D camera, rig, light and shadows. Optional MediaPipe for consented pose footage and HyperFrames for compatible UI inserts. Cache actions and meshes; scene JSON selects actorId, headLogoId, actionId, cameraId, studioId, durationFrames, fps, screenAsset, materialOverrides and actual contact SFX. Do not generate each scene from scratch. Use original or properly licensed foley, font, HDRI and texture; track provenance. No claim of zero copyright risk. Render actual QA test and final only when tooling exists. Report blockers.

## Legacy detailed specification (V4 rules take priority)
# AiTechApp production specification V3.0 — authoritative revision

Read the V3 PDF front section, logo_registry.json, materials.json, reference_index.json and R00–R14. The V3 section overrides older V2 artwork and any contradictory logo/head instructions. R13 is the relaxed full-body pose reference; R14 is an actual source-artwork swap comparison, not an animation rig. H01–H03 are private supplied photographic pose references; do not publish them as part of a video. For the mascot use natural posture and perspective only. V4 separately enables a user-approved human developer actor.

## Identity / asset contract
Use Sketchware AI as default. Preserve the same realistic navy suit actor, proportions, skin material, watch and shoes. Use exact original PixelLab blue double-line P and Green Pixel App dark-green circular lime P; never substitute generated P symbols. Keep Green Pixel App separate from green ZA. The supplied Sketchware AI is 72 px, so request a higher-resolution exact source for close-ups; do not hallucinate detail. Maintain AiTechApp as an alternate head and independent chair badge. Exclude the crossed-out purple logo. No crown, antenna, oversized head, cartoon eyes or mouth by default. Third-party slots are pending until original files are obtained and terms checked.

## Build actual 3D assets
Create or import a licensed clothed human mesh with anatomically believable proportions. One armature, skin weights and corrective shape keys; separate materials and named meshes according to materials.json. Use Rigify or equivalent. Parent a small shell to the neck/head bone. Start logo-head height 12.5–14% of full actor height; keep logo aspect and collar connection. Front artwork is a UV-mapped texture with original alpha, not recolored. Make a true shell with side and back surfaces; no backward mirrored text. Rear shots show shell back with no mark unless explicitly specified. Keep head, shell rim, front artwork, watch, hands and chair badge separate. Test eight views at 45° increments using the same mesh and lens. Do not pass off R13 or PNG proxies as a working 3D model.

## Natural performance
H01: camera high, actor looks upward, torso stays grounded; reproduce perspective using camera elevation, not a stretched body. H02: close rear over-shoulder with slight neck turn, collar seam and shoulder compression. H03: relaxed rear stance with asymmetric weight, elbows and hands naturally hanging. Do not horizontally flip logos or rig controls. For walking use foot contact/down/passing/up, root translation, planted feet, opposing arms, shoulder/hip counter-rotation and cloth follow-through. For sitting use chair contact, hips lower, knee flex, foot placement and settle. For a tap lock the phone to the holding hand; fingertip reaches actual screen coordinates; click starts on contact. For surprise use breath, pause, small recoil and release; for joy use bent knees and natural shoulder rhythm; for frustration use non-destructive expressive gestures and a calm reset. Nine rasas remain from V2; communicate through head orientation, spine, wrists, pauses and camera, not new facial marks. Keep motions asymmetrical and vary timing.

## Rendering architecture
Blender Cycles is the preferred photorealistic 3D backend; Eevee for fast look-dev and previews; Blender is free/open source. Use Remotion for final composition, timeline, typography, UI clips, SFX, narration and MP4. HyperFrames only for optional HTML-native inserts. No renderer creates convincing acting without a rig and animation. Render transparent RGBA PNG sequences with consistent color management, 1920x1080, 30/60 fps as project specifies; optional high-quality alpha intermediate with verified codec support. Retain contact shadows as separate pass; test edges against white and dark backgrounds. For Cycles start 64–128 samples + denoise for test, 128–256 for final only if justified; check flicker and grain. Preview 720p/24–30 fps, final fps matched to timeline. Do not claim a final render if Blender or GPU is unavailable.

## Pipeline and configurable controls
Create `assets/rig/actor.blend`, `actions/`, `renders/`, `src/`, `assets/logos/`, `config/`. Keep separate `headLogoId`, `chairBadgeId`, `chairVariant`, `materialOverrides`, `actionId`, `cameraId`, `lightingId`, `sfxCues`. Use JSON IDs instead of long image descriptions. Each new logo inherits body, actions, camera and materials. Validate logo file before render; fail explicitly if pending. Color overrides affect only named material channels; never change logo source RGB or skin automatically. Use physically plausible lights, consistent exposure, contact shadow, fabric roughness and controlled glow.

## Scene example
```json
{"sceneId":"calendar_fix","headLogoId":"pixellab_original","chairBadgeId":"aitechapp","chairVariant":"2026_2027","actionId":"phone_tap","emotion":"adbhuta","cameraId":"over_shoulder","lightingId":"warm_studio","fps":60,"durationFrames":240,"sfxCues":[{"frame":82,"id":"tap"},{"frame":152,"id":"success_chime"}],"materialOverrides":{"tie":"#1B3259"}}
```
Use actual contact frame from animation to set SFX, not this illustrative frame number blindly. Validate no missing assets, no foot slide, no disconnected neck, no clipping, no flipped marks, no year typos, no alpha halos and no SFX drift. Deliver preview + logs + MP4 only when actually created.

## External references (checked 2026-12-06)
- https://www.blender.org/features/rendering/
- https://www.blender.org/about/license/
- https://docs.blender.org/manual/en/latest/addons/rigify/index.html
- https://www.remotion.dev/docs/
- https://www.remotion.dev/docs/license/pricing
- https://github.com/heygen-com/hyperframes
- https://openai.com/brand/
- https://www.adobe.com/legal/permissions/trademarks.html

## V2 retained reference and detailed action instructions (V3 overrides)

# AiTechApp / Sketchware AI - cinematic character system v2

## Mandatory instruction to Claude / coding agent
Read the illustrated PDF and inspect the matching files in references/. Do not invent a model, logo, animation result or output link. This is a visual specification and reference pack, NOT a rig. Create reusable production assets and prove the render before claiming completion. Use Remotion as primary final compositor and renderer; Blender or another validated skeletal backend for true human movement. HyperFrames is optional only for self-contained HTML inserts. Preserve natural human proportions and source body/material continuity; do not animate a whole poster like a slideshow. Use the default Sketchware AI logo, not the removed purple mark. All actions are fictional, non-destructive performance. The attached approved logo originals take precedence over generated illustrations.

### Inputs for a new video (fill only fields that change)
```
project: AiTechApp
script: [paste script / attach narration]
headLogoId: sketchware_ai
chairBadgeId: aitechapp | none
chairVariant: 2026_2027 | 2027_2028 | plain
resolution: 1920x1080
fps: 60
style: realistic cinematic executive
assets: [local paths]
output: out/final.mp4
```

### Reference index (same IDs as PDF)

- **R00 / Original hero / material anchor** — `references/R00.png`. Primary visual anchor. Preserve navy suit, red leather, gold watch, white shirt, original code icon; ignore the crown, and use natural head size rather than copying the oversized head.
- **R01 / 360 degree turnaround and modular identity** — `references/R01.png`. Main pose reference: front, two three-quarter views, left/right side and back. Includes neutral, presenting, pointing, raised fingers and seated poses. These are flat reference views, not a real continuous turn.
- **R02 / Action, emotion and camera library** — `references/R02.png`. Main acting reference: phone tap, idea, thumbs up, frustration, confusion, success, surprise, sadness, seated and camera views. Do not copy a logo or limb from an inconsistent pose without alignment.
- **R03 / Chair variants and component library** — `references/R03.png`. Primary chair reference: 2026-2027, 2027-2028 and plain; front, 3/4, side, back, top. Badge, year text and leather must be independent in the future rig.
- **R04 / Visual workflow and SFX guide** — `references/R04.png`. Workflow reference for choosing pose, camera, chair, logo, action and audio. Do not treat decorative frames, text or UI elements as character sprites.
- **R05 / Navarasa acting reference / new** — `references/R05.png`. Nine pose concepts, read row-major. New illustrations; the bottom row is cropped close at the feet, so use upper-body acting reference and rebuild full-body poses in the rig. No fixed facial features on logo.
- **R06 / Hands and finger gesture atlas** — `references/R06.png`. Supplemental hand studies: index, open palm, pointing, fist, OK, grip, thumbs, victory, wrist and finger joints. The printed atlas has a visible background and is not ready to composite.
- **R07 / Chair material and exploded parts** — `references/R07.png`. Supplemental chair studies: shell, cushions, arms, supports, gold legs, ring, stitch and material swatches. Older channel badge is optional, not default.
- **R08 / Logo swap concepts** — `references/R08.png`. Older coin mockups for channel, PixelLab, Picsart and green ZA. These are visual concepts, not official approved logo files. Match original logo shape; gold ring optional only.
- **R09 / Walk cycle and seated concept inventory** — `references/R09.png`. Older channel-head sheet. Use walk and seated poses, material and component concepts only; swap to Sketchware AI by default and reject oversized heads or incorrect year text.
- **R10 / Historical inventory / marked logo excluded** — `references/R10.png`. Original marked-up inventory with excluded far-right purple logo hidden in this copy. Use poses, camera, outfit colors and chair ideas only. The 2027-2038 typo is rejected; use 2027-2028.
- **R11 / Alternate turnaround draft** — `references/R11.png`. Earlier draft with crown and differing body/head details; historical comparison only. Do not use crown or inconsistent angles as final sprites.
- **R12 / Alternate visual workflow draft** — `references/R12.png`. Earlier workflow variation; use action labels only, not as final visual identity. R01-R05 override.

### Source logo registry

- `sketchware_ai` — `logos/sketchware_ai.png`. Original supplied 72x72; request original high-res PNG/SVG for closeups. Default.
- `aitechapp` — `logos/aitechapp.png`. Original supplied channel art; retain proportions.
- `za` — `logos/za.png`. Original supplied green icon; remove white corner background with a verified mask if needed.

## 01 / Production contract
One actor, multiple app identities. The body and acting system remain constant.

### Identity lock
Sketchware AI is the default black rounded-square code/star logo. The AiTechApp channel logo is an alternate, not the default. PixelLab, Picsart and green ZA are alternate identities; PS/PS Touch only when requested. Exclude the crossed-out far-right purple mark. No crown, Android antenna, cartoon eyes or mouth by default.

### Visual hierarchy
R00 governs realistic suit, hands, skin, red chair and premium surface materials. R01-R05 govern pose ideas. Older R06-R12 are secondary concepts. Do not let any illustration override the original approved logo, natural proportions, or this written contract.

### Head size and alignment
Start with head height 12.5-14% of standing height and width 35-43% of shoulder width, adjustable to the approved human silhouette. At 1800 px actor height, target 225-252 px head height. Head bottom meets collar; neck pivot at collar center. Keep square icon square and round logo round; never distort, inflate, or add a large coin ring automatically.

### Deliverable truth
This pack contains visual references and an implementation specification, not an existing 3D model, PSD, validated layered rig or finished video. Some references contain colored backdrops or edge glow. Extract or rebuild clean assets, validate alpha, and report missing originals before claiming production readiness.


## 02 / Remotion-first architecture
Use React for scene orchestration; choose the motion backend by shot complexity.

### Primary renderer: Remotion
React/TypeScript components render deterministically at a frame index. Composition specifies resolution, duration and fps; Sequence sets local timing; useCurrentFrame and interpolate/spring evaluate motion. Render final video with Remotion CLI/renderer; import voice, UI clips and sound effects on frame-aligned tracks. [1-3]

### 2.5D versus full 3D
For talking-head shots, use separate layered PNGs with pivots, masked joints and view-specific artwork. For true walking, full body turns, sitting, reaching around objects or moving cameras, create a skinned Blender rig (or equivalent 3D assets). Bake/render alpha image sequence or video, then composite in Remotion. Remotion alone cannot infer unseen anatomy or turn a flat poster into a real actor. [6]

### HyperFrames only when useful
HTML/CSS/GSAP and seekable browser animations are useful for a self-contained UI insert or web-style motion graphics. Render the insert to a clip with matching fps, duration, color and transparency if supported, then import into Remotion. Do not maintain two competing main timelines. Neither framework automatically supplies realistic human motion. [5]

### Setup and licensing
Create a React/TypeScript Remotion project using official docs. Install compatible packages and agent skills; pin versions with lockfile. Use local rendering when available. Remotion has free eligibility conditions; verify the current license for the intended usage. Blender is free/open-source. Do not assume cloud rendering, SFX or app logo rights are free. [4,7]


## 03 / Logo registry and swap mechanics
One rig, one stable mount, multiple identities; no re-generation per logo.

### Registry and exact assets
Create head.sketchware_ai (default), head.aitechapp, head.za, head.pixellab, head.picsart, head.blank. Use provided original files for first three. PixelLab/Picsart originals are not supplied in this pack; obtain approved SVG/PNG before final use. R08 is only mockup. For unknown names ask for the original or use a labeled placeholder during preview.

### Mount and orientation
Head root follows neck; facePlate is child of headMount. Define a common maximum bounding box (not forced stretch). Fit logo with contain; use separate neutral mount material behind face. For 3D place original logo texture on front plane/curved mount, provide side thickness and plain back. No mirrored logo text on side/back. No generated replacement marks.

### Independent brand and props
headLogoId and chairBadgeId are independent. Default head=sketchware_ai, chair badge=aitechapp when channel branding requested, otherwise none. heldLogoId defaults none. Year string comes from chairVariant; text must be vector/live, not baked into chair image. Allow ringColor, glowIntensity and headScale as separate controls.

### Swap QA
Compare old/new poses at same frame: torso, shoes, hand positions, crop, lighting, camera and head anchor must be identical. Head replacement may change internal shape but not actor scale. Use exact aspect ratio. Default no logo in hands. Keep clearspace around head and fingers; do not touch chair or frame border.


## 04 / Rig anatomy and layer naming
Build separate clean parts rather than cutting out an entire illustrated sheet as a puppet.

### Skeleton / parent chain
root > pelvis > spine_01 > chest > neck > head_mount. chest > clavicle.L/R > upper_arm > forearm > wrist > palm > thumb/index/middle/ring/pinky (3 links each; thumb 2-3 depending on rig). pelvis > thigh > shin > ankle > foot > toe. Use anatomically plausible joint limits, IK targets for wrists and feet, pole vectors for elbows and knees.

### Independent visual parts
Separate jacket front/back and lapels, shirt, tie, pocket square, upper/lower sleeves, cuffs, cufflinks, belt, pelvis/trousers, L/R thighs, shins, shoes, hands, watch, neck, head mount, face plate, reflection and rim light. Rebuild hidden overlap under elbows and knees; avoid visible seams. 2.5D raster mesh or cross-faded views for bent clothing, 3D skin weights for continuous bends.

### Depth stack
Scene background > floor/contact shadow > chair rear > far limbs > body/pelvis > near limbs > collar > head > fingers and props (contact-dependent) > chair front arms > foreground UI/effects. Change occlusion only at valid depth crossings. Mask chair arms in front of seated thighs. Phone finger must occlude display at touch.

### Color and masks
Starting palette (not measured): navy #172B49, shirt #F5F5F5, tie #152744, shoe #15171A, red leather #A61019, gold #D5A23A. Separate masks/materials for jacket, trousers, tie, chair shell, cushion, stitches, gold, logo, skin. Preserve luminance, folds, contact shadows, highlights and skin tone. Never apply a global color filter.


## 05 / Asset manifest and cleanup
All assets must have a known view, pivot, alpha and approval state.

### File layout
public/character/v2/body/{view}/{part}.png; heads/{id}/front.png; props/chair/{view}/{part}.png; props/phone/; sfx/; src/rig/; src/actions/; src/scenes/; assets.manifest.json. Store sources in references/, not final sprite paths. For real 3D keep .blend, textures and exported clips separately.

### Manifest schema
Each asset: id, path, sourceRef, view, canvasWidth, canvasHeight, pivotXY, parentId, zOrder, materialId, maskPath, approved, rightsStatus, version. Normalized pivot in [0,1], x right/y down; rotation degrees; frame index integer. Record local mount anchor and root world transform; do not mix pixel and normalized units.

### Alpha preflight
Check RGBA and actual transparent pixels, not merely file extension. Inspect over black, white and bright green. Remove baked background, text labels and panel borders; avoid halo/fringe. Separate floor shadows and emissive glow; trim with padding and preserve registration. Do not treat the decorative atlas as a sprite. R06/R07 have visible background.

### Resolution and reference hygiene
Reference atlases are about 1.3K-1.5K, not 4K sprites. Crop each approved pose only for previsualization; rebuild at 2x target on-screen size or render from rig. Original Sketchware logo is 72 px, so obtain high-resolution original before closeups. Avoid using enlarged blurry atlas cutouts as final 4K output.


## 06 / Human motion principles
Use anticipation, weight transfer, overlap and recovery; not identical looping transforms.

### Timing model (30 fps)
Anticipation 4-8f; action 8-18f; follow-through 4-10f; settle 6-12f. Double frames at 60 fps to preserve seconds. Each action has start, anticipation, contact/emphasis, recovery, end. Use hold beats and different durations for emotional intent. Never loop whole body scale as breathing.

### Body mechanics
Shift pelvis over planted foot before stepping; spine counter-rotates, arms swing opposite legs. Foot IK locks contact; heel-toe roll only when stepping. Shoulders and hips counterbalance. Elbow leads wrist; wrist leads fingertip. Head leads gaze, with small lag in torso. Keep center of mass over support; no foot slide.

### Micro acting
Idle: chest expansion 0.5-1.2% in 3D or subtle 2-4 px at full shot; head nod 3-7 degrees; tilt 5-10 degrees; shoulders 1-3 degrees. Stagger shoulder, hand and tie by 2-4 frames. Cloth folds and tie settle after motion. No facial animation on logo; body language, pause and head angle convey emotion.

### Curves and continuity
Use eased arcs or spline interpolation with pose-specific ease-in/out; preserve velocity across clips. Dampen overshoot for body; use spring for UI accents, not knees or rigid logo. Maintain stable silhouette, proportions, handedness and object contacts. Cut between correct views when 2.5D cannot represent depth.


## 07 / R01: turnaround and neutral acting
Every view is a camera/pose reference, never a sequence of morphing images.

### Front / 3-4 left / 3-4 right
Front: symmetric camera but relaxed asymmetric stance, weight mostly on one foot. 3/4 views: rotate torso in depth, expose correct lapel and far shoulder; logo front plate foreshortens with head. For 2.5D choose separate approved assets. For 3D turn pelvis, feet and torso through an actual step.

### Left / right / back
Profile must show thin head mount and correct collar, natural arm silhouette and depth. Back shows jacket seams, shoulder blades and plain head backing. Never paste front logo onto back; never mirror text, watch or pocket square. If view art is weak, avoid prolonged rear shot or rebuild the 3D view.

### Neutral / presenting / pointing
Neutral: one leg carries weight, one hand relaxed. Present: move elbow first, open palm toward UI, hold on noun, then lower. Point at viewer: foreshortened arm with natural wrist; choose medium shot. Both indexes up: stagger arms 2-3f, settle shoulders, both fingertips visible; no giant head.

### Seated relaxed / explaining
Sit with pelvis aligned to cushion, thighs and shoes grounded; crossed leg only if supported by correct pose. One hand rests on armrest, other gestures. Chair back occludes far body correctly; front arms cover knees only where physically appropriate. Use 3D for transition from stand to sit.


## 08 / R02: interaction action beats
Frame values below are examples at 30 fps; retime to narration and actual screen events.

### A01 Idle / A02 Explain / A03 Point
A01: 90f quiet breath and slight shift. A02: 0-6 prepare, 7-20 open palm, 21-40 hold, 41-55 lower. A03: 0-5 orient head, 6-15 extend, 16-25 hold at target, 26-40 return. SFX: none or subtle cloth; use soft tick only when UI highlight appears.

### A04 Both index up / A05 Tap phone
A04: 0-6 shoulders prepare, 7-20 lift arms with 2f offset, 21-35 hold, 36-48 settle. A05: 0-7 head toward phone, 8-16 move finger, 17 contact (click + ripple), 18-24 release, 25-40 hold result. Use phone screen overlay and fingertip target coordinates.

### A06 Idea / A07 Thumbs up / A08 Confusion
A06: still 0-7, raise head/index 8-20, bulb and chime at 20, hold until 40. A07: chest up, thumb rotates outward, hold 18f; short confirmation chime. A08: head tilt, uneven palms, shoulders lift; question icon optional. Use brief quiet pause; no default comedic sound every time.

### A09 Problem / A10 Solution / A11 Surprise
Problem: head turns to failed UI, shoulder drops, palm opens, soft warning precisely at error. Solution: verify success, straighten and nod, point at corrected UI, clean chime. Surprise: slight backward weight shift, open palms, head tilt; use short soft pop at reveal. Do not make character bounce or physically collide.


## 09 / R02: reaction and seated performance
Treat character like a trained screen actor; use restraint and readable silhouettes.

### A12 Frustration / A13 Sadness
Frustration: phone held stable, free hand opens, head turns away briefly, exhale, then set device down. Sadness: chest lowers, shoulders round slightly, head dips 5-10 degrees, longer hold 1-2s. Use soft breath or silence. Avoid object damage or risky physical stunts.

### A14 Laugh / A15 Celebration
Laugh: chest/shoulder pulses 2-3 irregular beats, hand briefly near abdomen, recover to upright; do not fall or fling objects. Celebration: one step of balanced weight shift, both hands raise, brief hold, shoulders settle. SFX: restrained original laugh or crowd sparkle only if context supports it.

### A16 Seated relax / A17 Explain / A18 Laptop
A16: relaxed chest, hand on armrest, minor head turn. A17: lift free hand, palm toward screen, return to rest. A18: laptop on lap or table, hands align keyboard, tap frames match typing SFX. Use 3D or occlusion-specific assets for hands behind laptop and crossed legs.

### A19 Walk / A20 Stand up / A21 Sit down
Walk: contact, down, passing, up on each leg, arms opposite; 24-36f cycle. Stand: feet plant, lean forward, push through legs, rise, settle (36-54f). Sit: turn toward seat, locate cushion, bend hips/knees, lower, settle (36-54f). Use rigged 3D for continuous realistic movements. Keep chair stationary unless intentionally animated.


## 10 / R05: Navarasa, part I
Nine classical emotional modes interpreted for a non-romantic tech presenter. Row-major pose positions.

### N01 Shringara / appreciation (R1C1)
Aesthetic delight or admiration of a clean design, not romance. Relax shoulder, angle chest toward artwork, slow open palm, head tilt 3-5 degrees; 40-60f. Soft warm key, medium shot, subtle bell or no sound.

### N02 Hasya / humor (R1C2)
Forward chest bend and hand near abdomen. Two irregular shoulder pulses with slight head bounce, then straighten; 40-70f. Medium wide, 50mm-equivalent lens; quiet laugh if original/cleared, no canned laugh by default.

### N03 Karuna / empathy or sadness (R1C3)
Lower head, draw arm inward, soften knees, shoulders release. Hold longer than other gestures; 60-90f. Close/medium, softer fill, slower camera; restrained low tone or silence.

### N04 Raudra / frustration (R2C1)
Phone error: widen stance slightly, stable phone, free palm opens, tense shoulder then release. 30-55f. Close phone cutaway, alert on error, then quiet recovery. Keep emotion non-destructive; no hitting phone, wall or other person.


## 11 / R05: Navarasa, part II
Emotion comes from pose, tempo, body balance, shot and sound - not changing the logo face.

### N05 Vira / confidence (R2C2)
Chest lifts, stance stable, hands on hips or decisive open palm. Head level, small nod at completion; 40-60f. Slight low camera, crisp edge light; restrained confirmation hit or short swell.

### N06 Bhayanaka / apprehension (R2C3)
Unexpected error: weight shifts back, hands open at safe distance, pause then regain balance; 30-50f. Medium shot, slightly cooler fill; brief low pulse. Do not stage dangerous or graphic events.

### N07 Bibhatsa / rejection (R3C1)
Reject clutter or broken layout: torso angles away, palm signals stop, head turns, then reset; 30-50f. Camera stays stable; soft negative tick. Bottom row art is cropped; rebuild feet for full-body output.

### N08 Adbhuta / wonder (R3C2)
Head rises toward result, arms open, chest straightens, 5f pause before reveal; 45-70f. Gentle push-in and subtle sparkle chime aligned to actual UI result.

### N09 Shanta / calm (R3C3)
Balanced posture, palms together or relaxed at sides, slow breath and head dip; 60-90f. Soft balanced light, wide/medium shot, clean quiet ending. Use all nine as optional states, not all within every tutorial.


## 12 / R06: fingers, hands and phone contact
Hands carry most of the acting because the head is a brand logo.

### Hand atlas mapping
Top: index-up variants and bent forearms. Next: open palms front/back, angled presenting and cupped palms. Middle: pointer, fists, grip, OK, thumbs up/down, victory/counting. Bottom: palm and finger segments, sleeve, cuff and watch. Treat poses as studies; isolate L/R independently with clean edge masks.

### Rig details
Wrist rotates from cuff center; thumb opposition and finger curl controlled individually. Pivot at knuckles, middle joint and distal joint; preserve nail direction and realistic segment length. Use separate fingers only when close-up motion needs it; otherwise approved whole-hand swaps with contact continuity. Never add extra digits.

### Phone interaction
Phone has separate case, display, UI plane, contact shadow and optional reflection. Put phone in grip socket, align palm and fingers, constrain phone orientation. Convert UI target to screen local coordinates and then camera/world coordinates. On exact contact frame emit click, ripple, UI state update; next frames lift finger naturally.

### Other gestures
Thumbs up / OK / victory: hold readable silhouette; no repeated twitch. Grip: wrap fingers behind phone edge and preserve occlusion. Scroll: finger down, drag UI same distance/time, release with inertia only after release. Use screen recording/approved UI rather than fabricating results; mask personal data.


## 13 / R03 + R07: chair system
Build one reusable chair mesh or layered prop with independent decal controls.

### Variants
chair.plain: no year, no badge. chair.2026_2027: exact 2026 - 2027; chair.2027_2028: exact 2027 - 2028. Badge optional independent channel/app logo. Use editable text rendered on appropriate side panel, perspective projected for 3D; never copy the old 2027-2038 typo.

### Views
Front for symmetrical reveal; 3/4 for tutorial hosting; side for profile/sitting; back for establishing; top for seating alignment. R03 shows each variant. In 2.5D load view-specific assets; 3D chair uses one consistent model for all camera positions.

### Components
R07 exploded parts: rear shell, L/R arms, back cushion, seat cushion, base plate, four gold supports, stitches, edge highlights, badge ring and face. Assign material IDs and masks. Keep legs on ground plane, separate ambient/contact shadow. Seat compression 1-3% on sit; small rebound after stand.

### Physical composition
Keep chair and standing character clearly separated when requested. No hand/chair contact unless scripted; no floating badge or collision. For seated shots, seat/armrest contacts must remain stable. Match texture scale, stitching and reflection; no geometry warping for recolors.


## 14 / R08-R12: historical sheet interpretation
Useful studies only. Do not accidentally promote older or rejected design variants.

### R08 logos / R09 walk and sitting
R08 four coin concepts show interchangeable branding; original square/round shapes take precedence, no compulsory ring or generated text. R09 walk frames and seated relaxed/laptop/thumbs/pointing are keypose suggestions; no frame interpolation of atlas tiles for a true walk. Rebuild actual skeleton and use exact foot contacts.

### R10 inventory
Use six view ideas, upper-body gestures, seated poses, outfit parts, shot scale and color variations. The annotated far-right purple mark is hidden and disallowed. Correct 2027-2038 to 2027-2028. Other Photoshop marks are optional only when expressly requested.

### R11 alternate draft
Crown and inconsistent alternate angles are retired. Use only as comparison for jacket folds, red-chair silhouette and grouping; no crown in runtime library. R01 takes precedence.

### R12 workflow / rejected cartoon
Older workflow guide offers action, camera, chair and SFX sequencing. No black/gold decorative boxes in final character assets. Earlier cartoon mascot is intentionally excluded: user requests realistic adult body, not eyes/mouth, gloves or toy anatomy.


## 15 / Cinematic camera playbook
Framing is motivated by what the tutorial needs the viewer to see.

### C01 Wide / C02 Medium / C03 Close
Wide 28-35mm equivalent: full body and chair, retain margin above head/feet. Medium 45-55mm: waist up, explanation and reaction. Close 70-85mm: head and shoulders or phone; keep logo clean and no wide-angle distortion. These focal lengths are starting points, not mandatory camera specs.

### C04 OTS / C05 Low / C06 High
Over shoulder 45-60mm: show phone screen, preserve shoulder foreground and correct reading direction. Low 35-50mm: confidence/reveal, modest upward angle, no oversized logo. High 35-50mm: show chair/desk/UI orientation. Use 3D camera for true parallax; crop/translate only for 2.5D.

### C07 Dynamic / C08 Insert
Dynamic angle: 2-5 degree roll for brief surprise or reveal, then settle; avoid constant shake. Insert: direct phone/UI close-up; crop to target, show pointer and readable labels. Camera push 3-7% over 0.6-1.2s on emphasis, ease in/out. Keep screen direction consistent; cut on action, not mid-contact.

### Safe areas and lens continuity
Keep head, hands, chair and essential text inside frame; use 5-8% internal headroom when possible. No camera clipping. Use 16:9 1920x1080 default, 60fps if user requests smooth movement, 30fps for lower compute. In 4K use 3840x2160 assets or genuine 3D render; do not call an upscale native 4K.


## 16 / Cinematic lighting, shadow and color
Lighting must make the figure and prop feel present in the same physical space.

### Key / fill / rim
Suggested studio setup: large soft key at 35-45 degrees camera-left, slightly above head, neutral-warm 4800-5600K; soft fill from opposite side at about half key intensity; warm orange rim behind shoulder/chair at 15-35% key. Adjust to source; protect logo whites and skin, no excessive neon halo.

### Materials and depth
Navy fabric roughness around 0.45-0.65; leather 0.25-0.45; polished gold 0.2-0.35 (starting values). Keep detailed stitch normals and fabric grain. 3D use consistent PBR lighting, ambient occlusion and filmic/AgX-style tone mapping. 2.5D preserve baked lighting; avoid relighting flattened layers with blanket gradients.

### Shadows
Contact shadows under shoes, chair legs, fingers on phone and seated body; soft ambient shadow with separate opacity and blur. Match direction to key, softness to light size. No visible floating feet or shadow that moves independently of actor. Composite with premultiplied-alpha awareness to prevent fringe.

### Set and grade
Transparent character/prop exports; scene background is a separate layer, e.g. warm off-white #F5F5F7 if appropriate for tutorials, dark only when scripted. Add optional radial dot grid or UI panel behind subject, not baked into sprite. Keep white shirt neutral, red leather rich, navy distinct from black. Match all shots to same color space.


## 17 / SFX and audio timing
Frame-accurate event bus; sound follows contact and narrative, not random motion.

### Sound map
tap/click = exact fingertip contact; swipe = short subtle slide while UI moves; text_pop = first visible text frame; whoosh = transition start/peak; idea_chime = bulb appearance; error_tick = verified failure; success_chime = verified check; cloth = large arm turn only; footsteps = planted foot contact; chair_creak = seat weight transfer.

### Mix targets
Voice is priority. Starting SFX relative to voice: clicks -18 to -12 dB, whooshes -22 to -15 dB, chime -18 to -10 dB, cloth/footsteps -28 to -18 dB. Tune by ear; these are relative starting gains, not normalized loudness. Duck music under narration; final stereo target around -14 LUFS integrated, <= -1.5 dBTP if appropriate.

### Event model
Event fields: id, sceneId, frame, asset, volume, pan, kind. Frame = round(timeSeconds * fps). Sound and visible ripple share same event. For contact effects, use a short sample with no leading silence. Avoid repeated pops during every small move; reserve emphasis for actual text changes.

### Rights and verification
Use original synthesized Foley or licensed audio from approved sources; store license/source and attribution per clip. No copyrighted song, meme dialogue or celebrity imitation by default. Listen on phone speaker and headphones; check voice intelligibility, clipping and sync within 1 frame.


## 18 / Remotion component blueprint
Frame-driven code; no setTimeout, Date.now, CSS wall-clock animation or uncontrolled random.

### Components
Root registers Composition. SceneDirector reads validated timeline JSON and chooses Actor, Chair, CameraRig, PhoneUI, CaptionTrack, FxTrack, AudioTrack. Actor receives actionId, headLogoId, view, color overrides, startFrame and duration. A MotionBackend chooses rigged 3D clip or view-specific layered PNG. Missing approved files must fail preflight, not generate placeholders silently.

### Motion evaluation
Use useCurrentFrame() inside Sequence for local frame; useVideoConfig() for fps. For 2.5D interpolate angles with Easing and clamp; transformOrigin at actual pivot; nested parent-child transforms maintain hierarchy. Use explicit pose curves for natural actions. Avoid moving entire body bitmap except camera/blocked translation.

### True 3D pipeline
Build realistic adult body, suit mesh, hands, armature, skin weights, IK and head texture in Blender. Animate named actions, render transparent PNG/EXR sequence or supported alpha video with matched camera and fps. Composite in Remotion with correct occlusions, UI and SFX. For 3D in browser, use deterministic frame-driven transforms; validate headless render.

### Commands and environment
Install from official Remotion docs and agent skills (see source page). Example project entry: src/index.ts, composition ID AiTechAppTutorial. Preview via npx remotion studio; render via npx remotion render src/index.ts AiTechAppTutorial out/tutorial.mp4. Confirm exact installed CLI flags and license. Do not claim an MP4 exists until inspected.


## 19 / Scene direction: PixelLab calendar example
Sample 60-second timeline. Actual narration and screen recording override example timestamps.

### 0-8s / Intro + objective
Sketchware AI or PixelLab logo head as requested. C01 then C02; A02 open palm toward calendar preview. Head nod on goal, title pop on text appearance, light whoosh on cut. No unsupported claim about app features.

### 8-23s / Setup and date grid
C04 over shoulder to C08 phone insert. A05 tap exact target; click each actual tap, UI ripple at same frame. Present original screen capture, mark calendar grid and align elements. Show only real app behavior. Hold enough for reading.

### 23-40s / Problem and solution
A08 confusion -> N04 frustration (brief, non-destructive) when a date or alignment error appears; alert on failure. Cut to UI and correct via verified workflow. A10 solution + N08 wonder, green check and short chime on actual confirmation. Keep narration in front.

### 40-60s / Finish and outro
C02 show result, A07 thumbs up, A04 both indexes up for celebration if appropriate. C01 chair variant or plain, actor stays separate. N09 calm conclusion, end card with channel mark. Cut on narration, no artificial extra scene to reach duration. Export preview and final only after review.


## 20 / Frame data and token efficiency
Use a stable project memory file and short scene instructions instead of re-prompting the whole actor.

### Project memory
Save master prompt as CHARACTER_LOCK.md; store refs index and assets.manifest.json; one actions.json library with action IDs, default durations, curves, contacts, SFX, allowed cameras. First run: read guide once, inspect exact sheet IDs; later requests: read changed scene JSON plus necessary section only. Use one body/rig and logo registry.

### Scene contract
Example: {sceneId:"S03", startFrame:240, duration:180, actor:"executive_v2", headLogo:"pixellab", chair:"plain", action:"A05", camera:"C04", rasa:"N05", events:[{frame:17,kind:"tap",target:"grid_button"}]}. Frame inside event is scene-local. Do not re-generate pose assets for every scene.

### Validation
Check scene boundaries, all asset paths, approved logo and rights, no unsupported pose, contact IDs, exact year string and no overlap with captions. Reuse motion clips; cache renders by asset version+scene JSON+fps+resolution; invalidate changed scenes only. Set a deterministic seed if using visual effects.

### Agent handoff
Claude should report actual access (terminal, installed packages, file paths, assets), choose 2.5D or 3D for each action, build missing rig only if capable, otherwise deliver a truthful plan and preview. Never install unrelated plugins, claim hidden assets or fabricate output links. Use current official docs when version differs.


## 21 / QA gates and delivery checklist
A photoreal image is not evidence of a realistic animation. Validate frame-by-frame and in motion.

### Gate 1 / Visual identity
Compare R00 and approved original logos. Natural medium head; shape and logo correct, original navy fabric, human hands, no crown or marked purple logo. No cartoon anatomy. Check all views, logo swaps, chair years, plain chair and material controls.

### Gate 2 / Motion and interaction
Watch at normal speed and half speed. Check foot lock, shoulder/hip timing, no limb stretch, logo neck attachment, finger count, contact and cloth. Test idle, tap, pose transition, stand/sit and one logo swap. Reject robotic slideshow or crossfading mismatched angles.

### Gate 3 / Image and sound
Review alpha on contrasting backgrounds; no fringe, frames, captions or backgrounds baked into sprites. Check edge safe area, camera continuity, readable UI and captions. Inspect contact shadows, lighting and colors. Verify SFX within one frame, voice clear, no clips or unlicensed audio.

### Gate 4 / Export proof
Preview 3-5s at low resolution; approve before full render. Export MP4 H.264 yuv420p + AAC, chosen fps and exact duration, optional alpha intermediate and editable source project. ffprobe width/height/fps/duration/audio; inspect beginning, middle, ending frames. Provide real paths only. State missing rig, untested rendering, or any compromises.


## 22 / Implementation starting code
Illustrative TypeScript fragment. Requires actual assets, rig, composition and compatible installed packages.

### Code intent
Actor head pivot moves at neck rather than resizing the whole actor. This small 2.5D sample demonstrates timing only; the real actor needs layered limbs and actual IK or pre-rendered 3D. Use this pattern inside a registered composition and supply actual paths.

### Sound and screen sync
Use Sequence for scene-local events and Audio from @remotion/media where installed. Track the same event frame for UI state, ripple, fingertip contact and click. The accompanying prompt contains a code snippet and a JSON example.

### Rendering choice
Use Blender for motions that exceed the sprite system, render shots with matching alpha and camera, then use Remotion as final timeline and exporter. HyperFrames is optional for isolated HTML insert, not a substitute for a skeletal rig.

### Failure handling
If a requested action or approved logo is missing, flag missing file and use a clearly labeled temporary preview only with permission. Do not output final MP4 as verified if tests or renders have not run.


## TSX timing fragment (illustrative, not a complete app)
```tsx
import React from 'react';
import { AbsoluteFill, Img, Sequence, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';

// The PNGs must already be approved, isolated and registered to the rig.
export const TapBeat: React.FC<{headPath: string; contactSeconds: number}> = ({headPath, contactSeconds}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const contact = Math.round(contactSeconds * fps);
  const nod = interpolate(frame, [0, contact, contact + Math.round(.23*fps)], [0, 5, 0], {
    easing: Easing.inOut(Easing.cubic), extrapolateLeft:'clamp', extrapolateRight:'clamp'
  });
  return <AbsoluteFill>
    {/* Real Actor component: torso, joint hierarchy, arm/hand, phone and IK/contact curves. */}
    <Img src={staticFile(headPath)} style={{position:'absolute',left:780,top:150,width:220,height:220,objectFit:'contain',transformOrigin:'50% 100%',transform:`rotate(${nod}deg)`}} />
    {frame >= contact && <div style={{position:'absolute',left:1250,top:530,width:30,height:30,border:'2px solid orange',borderRadius:30,opacity:interpolate(frame,[contact,contact+Math.round(.2*fps)],[1,0],{extrapolateRight:'clamp'})}} />}
    <Sequence from={contact} durationInFrames={Math.max(1,Math.round(.16*fps))}>
      <Audio src={staticFile('sfx/tap.wav')} volume={0.22} />
    </Sequence>
  </AbsoluteFill>;
};
```
This fragment assumes a nonzero contact time, approved alpha assets and 1920x1080 framing. The hardcoded positions are examples, not a registered head/phone rig. Do not use this alone for a final animation. Implement actual contact, UI change, body and clip playback in the project.

## Short prompt for subsequent videos
Use CHARACTER_LOCK.md v2, approved references R00-R05, and the existing asset manifest. Do not regenerate the body. Change only: [script, headLogoId, chairVariant, camera/action IDs, output duration]. Use exact original logos and retain body geometry, materials, head mount, camera continuity, motion and sound synchronization. Generate scene JSON, run validation, render a short preview, then final MP4 only after checks. If assets or execution are unavailable, state the gap.

## Required handoff
1. Asset validation report including missing logos and rig components. 2. Scene JSON with pose/action/rasa/camera/audio IDs and frame timings. 3. Reusable source code and actual asset paths. 4. Verified preview and final MP4 only if execution succeeds. 5. Document deviations and unresolved issues. No false claims of a layered file or tested render.


## Official technical references (checked 06 Dec 2026)

- [1] Remotion API overview: https://www.remotion.dev/docs/api
- [2] Remotion media/audio: https://www.remotion.dev/docs/media/audio
- [3] Remotion render documentation: https://www.remotion.dev/docs/render
- [4] Remotion agent skills / plugins / license: https://www.remotion.dev/docs/agents/skills
- [4a] Remotion license and pricing: https://www.remotion.dev/docs/license/pricing
- [4b] Remotion official skills repo: https://github.com/remotion-dev/skills
- [5] HyperFrames official GitHub: https://github.com/heygen-com/hyperframes
- [6] Blender armature IK manual: https://docs.blender.org/manual/en/5.2/animation/armatures/posing/bone_constraints/inverse_kinematics/introduction.html
- [7] Blender free/open-source information: https://www.blender.org/about/