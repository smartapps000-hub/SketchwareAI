# Motion Lab findings: three reference videos, observed vs proposed (9 Dec 2026)

Third-party references, viewed only (`references/owner-uploads/vidssave.com_*`, gitignored). Stills at 0.25 s steps, tiled
in the session scratchpad (`mlab/v1a..v3d.png`), never in the repo. A flattened MP4 does not show the font, editing app,
easing values, camera settings or sound library: none of those is claimed below. "Observed" = what the stills show;
"Proposed" = what the AiTechApp module does with our own assets.

## 1 Kinetic typography (V1 0-3.5, V1 37-41, V3 65-69.75)
- Observed: words arrive one by one into a fixed layout; an arriving word is lighter grey and slightly lower/right, then
  darkens into place (V1 0.25 "using", 2.5 "wasting their", 40.0 "skill"); the first word at 0.0 is blurred. Already shown
  words do not move. Weight per word: regular setup, bold topic ("claude", "wasting", "Find Skills"), bold-italic
  ("third one", "is the skill"). Black pill with white text grows from the left, text masked inside it (V1 1.0-1.25,
  40.25-40.75: a thin bar that widens), soft shadow down-right. Group exit = blur (V1 1.75). V3 66.5-68.5: a word enters
  with wide tracking and tightens ("100%", "HUMAN") - not built here.
- Proposed (`KineticText`): reserved DOM layout (every word in place from frame 0, only transform / opacity), faces chosen at
  layout time, pill = clip reveal left -> right with an unclipped shadow layer, accent underline draw, fixed-slot counter.
  Caption mode "solid": full ink from the first visible frame (AiTechApp >= 7:1 rule beats the reference's grey arrival).

## 2 Phone wrap (V1 37.0-40.75)
- Observed: at 37.0 the previous text scene is already inside a phone outline that fills the frame; 37.25-38.5 the whole
  phone pulls back with the screen content locked to it; flat front-on 2D outline (no 3D turn); the reference phone HAS a
  dynamic-island cutout (we never draw one); right-edge icons appear one by one 37.5-38.75 with a cursor, the bookmark
  fills dark on its click (~38.75); scene exits with a full-frame blur at 40.25.
- Proposed (`PhoneWrap`): same scene component + same local clock, one transform for screen and body; start pose = cover
  (16:9 frame crops the tall screen: stated, not hidden); bezel-less body (uniform micro-bezel, no notch / island / chin);
  independent tap layer projected through the pose; pull-back 72 f (~1.2 s, log-scale so it reads as a camera move).

## 3 Internal scroll + external cards (V3 4-11.75, 26-33, 34.75-39.25; V2 17.75-22.5)
- Observed: V3 4.0 a tall beige page card, title above; 6.75-7.5 the card shifts up (outer reframe) while its content
  scrolls; content keeps moving 7.5-11.5 as bullets arrive below; outer rectangle and its large soft down-right shadow stay
  fixed. V3 26-32: steady continuous scroll of a 3-column gallery inside a fixed card; 32.25 whole-frame defocus, 32.5 cut
  to text. V3 34.75-36.75: wide cards stack top-to-bottom, entering alternately from right then left, each with its own
  changing content. V2 18.5-22.25: a red rectangle on one row of a dark file list; it is absent at 19.0-19.25 and back at
  19.5 (a toggle, not a redraw).
- Proposed (`MaskedViewport`, `ExternalCard`): offset clamped to content - viewport, target-anchored highlight in viewport
  space (Kumkuma #DF142A, the skill's selection colour), hidden when off screen; the side card has its own entry side and
  scroll clock and enters after the phone's first highlight.

## 4 Paper / book (V3 65-69.75)
- Observed: an oblique open book with a big soft shadow; 66.25 a blurred cut; then a single tilted page travels slowly;
  no visible page bend. It is a book mockup, not calendar paper: our stack is a proposal, not a copy.
- Proposed (`PaperStack`): 5 f stagger, 1-3 deg flex in flight returning to exactly 0, contact shadow tight on landing,
  damped settle on the top sheet only, edge-lift then slide away to reveal the next month.

## 5 Grid (V1 0-3.5, V2 46-51, V3 end)
- Observed: a faint dotted / crosshair grid behind type (V1 0.0-0.5, 2.25), a square line grid at V1 3.25, a fine dot grid
  behind the V2 composer (46-51). The grid is static in these windows. No converge / impact / reverse behaviour is visible.
- Proposed (`GridObject`): AiTechApp's own rule (56 px pitch, one active crosshair, one-shot converge at constant step,
  native dot size, opacity ramp at scene edges). It is our addition, as the skill itself says.

## 6 Camera / light / shadow (all windows)
- Observed: cards and phone are front-on; the only depth cues are large soft shadows down-right and blur cuts. No 3D
  camera move is provable from these frames.
- Proposed (`CameraStage`): perspective 1200, depth -300 / 0 / +120, 3 deg UI tilt, one slow dolly + 6 deg orbit,
  shadows on each object's own shell; projection maths checked against the render.

## Skill audit rows I could not confirm (or that differ)
- V1 37.00-40.75 "pulls back 37.25-37.50": in the stills the pull-back continues to ~38.5; icons + cursor 37.5-38.75 match.
- V1 9.75-11.25 radial pivot: confirmed (title swings on an arc, upright by 10.5). The "radial corners" in all three
  videos are an orange many-armed starburst, a look-alike of the Claude starburst that CLAUDE.md section 13 bans: never
  rebuild that shape; a pivot test would need an own AiTechApp shape. Not rebuilt here.
- V1 0-1.75 "mascot pop with tilt": confirmed visually; not rebuilt (no mascot test requested).
- V2 46-50.75 "blur-to-focus then settle": the composer appears grey-blurred at 46.5 and crisp at 46.75 (confirmed);
  typing 49.5-50.25 confirmed.
- V3 4.00-4.75 "card width ~75% frame": not measured.
- Any sound effect (all rows): not checked; the tests are silent.
