# Implementation recipes and parameter defaults

These values are proposed Remotion starting points, not recovered After Effects project values. Read the source timeline audit for observations. Adjust to scene and resolution. All times are seconds unless explicitly frames at 60fps.

## Motion timing table
| Operation | Suggested time | Curve/behavior | Sound mapping |
|---|---:|---|---|
| Word/chunk | .10–.20 | opacity + 6–14px rise; no reflow | generally none |
| Bold emphasis | .13–.30 | reveal preselected weight, no artificial jumping baseline | selective soft accent |
| Black pill | .20–.33 | mask expand/slide, subtle scale .96→1 | short soft contact |
| UI card arrive | .30–.55 | travel 40–120px + .94→1, blur only if fast | whoosh or landing, not both automatically |
| Phone wrap | .45–.75 | exact scene-to-screen map → parent pullback | restrained camera air glide |
| Cursor approach | .10–.20 | target-anchored | none |
| Click | .03–.07 | compression or ripple | tap at click frame |
| Evidence scroll | .35–1.2 per target, 3–6s long gallery | piecewise eased position, constant velocity middle if needed | sparse ticks only for real interactions |
| Side card | .28–.50 | alternate entry side, settle | light slide |
| Chapter arc | .30–.55 | common pivot with angular motion | short sweep |
| Card stack contact | stagger .05–.10 | motion toward common target, small damped rebound | paper snap each meaningful landing |
| Blur reset | .12–.25 | local blur 0→6–12px then cut/fade | optional short whoosh |
| Brand reveal | .35–.70 | motivated converge and settle | soft resolve |

Use `Easing.bezier(0.22,1,0.36,1)` for fast-out soft-settle, `Easing.bezier(0.4,0,0.2,1)` for context-to-focus transitions, `Easing.linear` only for a deliberate uniform-speed scan, counter or middle scroll. These are design presets, not measured source curves. On repeated movements vary distance, duration and direction according to meaning. Motion blur may be approximated by compositing temporal samples only on fast-moving foreground assets; do not smear static text or the whole composition. Verify installed packages and performance before adding expensive per-frame filters.

## Layer geometry
- Put outer card shell and shadow in a parent of the clip. A common transform affects outer shadow and content together. Shadow does not clip at the card border.
- Inner viewport is positioned relative, fixed dimensions, border radius and `overflow:hidden`; inner long image/recorded video is translated only inside. Keep actual source aspect ratio and define scroll length from scaled content height, not original unscaled height.
- On scroll `offset = clamp(keyframedOffset, 0, scaledContentHeight−viewportHeight)`. Target offset = row top − desired viewport anchor; clamp and test. Highlight coordinates in viewport space = source coords × scale − offset. If highlight follows a target off-screen, clip it or hide it, do not let it float out of the card.
- For phone wrap, parent starting scale `max(stageW/screenW, stageH/screenH)` for cover, or exact fit for matching aspect. If using cover, account for crop and align preceding scene to identical screen transform. A 16:9 composition cannot seamlessly map into a tall 9:16 viewport without letterboxing, crop or deliberate reflow. Never pretend it can. Keep a shared scene clock and content component; frame continuity is more important than duplicating source geometry.
- External card has independent clipping, shadow, scroll targets and timing. Use actual layout measurements and reserve safe gap; show it after the phone action it explains. Side panel can enter after selection while phone holds; synchronized scrolling only where content really corresponds.
- At 16:9 use left caption region ~40–45%, phone/hero right ~45–50%; if phone plus external evidence card need more room, transition to full-width two-column view with caption above. Compute bounds using actual assets. Do not fit everything by shrinking text.

## Cue manifest example (illustrative, not source timings)
```json
{
  "fps": 60,
  "width": 1920,
  "height": 1080,
  "scenes": [
    {"id":"export-png","from":0,"duration":240,"profile":"B","grid":"subtle","words":[{"id":"format","start":24,"end":52,"text":"PNG","weight":700,"italic":false}],"events":[{"frame":20,"kind":"phone-enter"},{"frame":55,"kind":"tap","target":"format-menu","sfx":"ui-tap"},{"frame":92,"kind":"scroll","target":"png-option","endFrame":118},{"frame":122,"kind":"highlight","target":"png-option"}],"assets":["approved/pixellab-recording.mp4"]}
  ]
}
```

## Original asset handling and paper color
Use authentic app UI or self-authored layout, not fake reference page or copied source creator assets. Preserve UI's native beige/paper color and source text. Use original calendar sheets with transparent border only if real asset has one. Generate paper depth using layered planes with subtly shaded edges (1–3px screen thickness as appropriate), top face texture (approved assets), contact shadows and controlled rotation. No old-film filter or grain over the entire white stage. If using animated page bend, sample a simple mesh or approved video B-roll; no fake bend that distorts calendar dates.

## Audio review workflow
Open source around each candidate ±.20–.35s; audition mixed audio with picture, mark `speech`, `music`, `SFX probable`, `SFX verified`, or `uncertain`. Compare exact contact/selection frame. Only if actual effect can be distinguished label type (click, swipe, paper, impact, etc.). If stems unavailable, mark uncertainty. Use independent licensed assets to produce matching function, never copy source recording. For new timeline, use own aligned voice and sound cue manifest. Target 1–2 frame alignment for contact and clicks, not every syllable. Export loudness report and retain music license provenance.

## Official Remotion API references
- https://www.remotion.dev/docs/interpolate
- https://www.remotion.dev/docs/easing
- https://www.remotion.dev/docs/spring
- https://www.remotion.dev/docs/offthreadvideo
- https://www.remotion.dev/docs/audio/volume
- https://www.remotion.dev/docs/troubleshooting/css-animations
- https://www.remotion.dev/docs/media/audio
Use documentation matching installed version; API/compatibility can change. The supplied example is an integration starting point; not compiled or rendered in the user's actual repository.
