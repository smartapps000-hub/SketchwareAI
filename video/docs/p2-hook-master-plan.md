# p2-hook Motion-Master plan (9 Dec 2026, Opus visual lead)

`P2HookMaster` (src/scenes/P2HookMaster.tsx) = the validated `P2HookPreview` (untouched) plus Motion-Master mechanics chosen per
phrase by meaning. All times still come from `hookTimes(props)` / `masterTimes(props)` (src/data/p2HookTimes.ts), i.e. from the 33
Tanglish word times in props/p2-hook-preview.json. Captions on every phase: `KineticText` (solid mode: full ink from the first
frame, 8 px rise, reserved layout, faces: bold on 2027 Premium Universal Calendar / 100% free / simple shortcut steps, italic on
lekunda / create / chuddam, ONE black pill on "100% free" that hugs the words revealed so far (`pillHug`)).

| Phase | Spoken meaning | Profile | ONE mechanic added beyond captions | Deliberately NOT used there, and why |
|---|---|---|---|---|
| A 0.0-1.8 s | "Designerla chuttu tirige pani lekunda" (no running to a designer) | A type-first | none new: the preview's invoice + strike-through already says "no designer fee"; only the italic contrast word *lekunda* | grid impact (nothing lands), paper stack (no calendar yet), camera stage (the 2D card reads instantly) |
| B 1.8-3.9 s | "mee peru, mee branding logo tho" | C material + product | the existing 2D camera push onto the shop strip, re-timed so the vertical move leads the zoom (the sheet's corner never crosses the caption plate); sheet shadow = ShadowRig values, lifting with the entry | CameraStage 3D orbit (the push already reveals the strip; a second move would compete with the name / logo flights), ExternalCard (no evidence to show) |
| C 3.9-7.5 s | "2027 Premium Universal Calendar ni" | C material + product | `PaperStack` riffle of the five Jul-Dec sheets: 5 f stagger, 22 f flight, 1-3 deg flex only in flight (0 at rest), contact shadow tightens on landing; first sheet lands on "Premium"; silver sweep on the resting December sheet on "Calendar" | grid impact (the sheets' landing is already the hit; two impacts in one phrase would be noise), PhoneWrap (no phone yet) |
| D 7.5-8.3 s | "mee mobile lone" | B UI + product | one-shot grid converge / impact / reverse onto the phone on its true landing frame (f483, spin settled): heads on the R, U, D axes at a constant 3 f per node, lit dots Kumkuma #DF142A in, Pasupu #FFC247 back, native dot radius 2.94 px; phone presses (impactReaction); phone shadow = ShadowRig values on an unclipped shell | the L axis (the left half holds text: no grid head behind words), PhoneWrap (no full-frame composition becomes the phone: the phone spins in from outside; forcing a wrap would invent a screen) |
| E 8.3-10.4 s | "100% free files tho freega" | A type-first | the single black caption pill on "100% free" (left-to-right mask reveal, shadow on its own layer) | a second pill or the gold badge's own pill treatment (one pill per scene), grid (pure payoff text) |
| F 10.4-14.1 s | "ela create chesukovalo ee simple shortcut steps lo chuddam" | B UI | none new: the preview's real save menu -> tap -> real export dialog (06) on the phone already explains the steps | ExternalCard with the export dialog (it is already ON the phone after the tap; a second copy beside it would collide with the step tiles and captions), CameraStage (the busiest phrase: tiles, arrow, tap, captions; a camera move would break readability) |

Held as in the preview (owner not yet decided): the illustrative shop name "SRI LAKSHMI DIGITAL STUDIO", "SL" monogram and the
invoice amounts. Nothing new was invented: phone screens are only 02 / 03 / 06 from public/assets/tutorial/ui/.
SFX hooks: `masterCues()` = the preview cues with the riffle replaced by one riffle whoosh + five paper landings (alternating files
and gains), plus the grid impact and the pill reveal; `node scripts/p2-hook-cues.mjs --master` writes out/p2hook-master/cues.json.
