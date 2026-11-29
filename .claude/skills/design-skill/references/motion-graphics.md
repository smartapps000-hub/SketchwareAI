# Motion Graphics and Video Collection

How to animate the signature style. Based on standard motion design principles (easing, timing, staging, anticipation, follow-through and overlap, parenting, offset and delay, appeal) plus kinetic typography practice. Applies to Reels, Shorts, YouTube videos, intros, and app-promo clips.

## 1. Core principles (apply to every animation)

1. **Easing:** nothing moves linearly. Use ease-out (fast start, soft landing) for entrances, ease-in for exits, ease-in-out for moves across the screen. Small amounts of easing immediately raise perceived quality. Avoid exaggerated bounce except on playful brands.
2. **Timing:** short and purposeful. Faster for small elements, slower for big ones. Keep rhythm consistent: pick one base duration and use multiples.
3. **Staging and hierarchy:** only one thing should move to command attention at a time; the dominant element animates first, supporting elements follow. Do not pull focus from the hero.
4. **Anticipation and follow-through:** a tiny pull-back before a big move (3 to 6 percent) and a soft settle after (2 to 4 percent overshoot) make motion feel physical. Overlap parts: text lines arrive a few frames after each other.
5. **Offset and delay (stagger):** stagger lists and chips by 3 to 5 frames at 30 fps (0.1 to 0.17 s); never everything at once.
6. **Parenting:** attach elements to a parent so they move together (label to chip, icon to card), keeping the scene coherent.
7. **Consistency:** reuse the same easing curves, durations and transition types through the whole video; write a small motion guide (section 7).
8. **Appeal:** strong type, balanced composition, clear silhouettes and color contrast do most of the work; polish the static frames first.
9. **Loops:** short loops feel satisfying: build up (anticipation), full state (resolution), quick reset. Use for backgrounds and social covers.

## 2. Timing table (30 fps unless noted; at 60 fps double the frame counts)

| Element | Duration | Easing |
|---|---|---|
| Text line entrance | 0.30 to 0.45 s | ease-out (cubic-bezier 0.16, 1, 0.3, 1) |
| Text exit | 0.15 to 0.25 s | ease-in (0.4, 0, 1, 1) |
| Hero word scale-in (85% to 100%) | 0.35 to 0.5 s | ease-out with 3% overshoot |
| Chip/card entrance | 0.25 to 0.35 s, stagger 0.1 s | ease-out |
| Line draw-on, arrow, leader line | 0.4 to 0.7 s | ease-in-out |
| Object drop with bounce | 0.5 to 0.7 s | ease-out with one small bounce |
| Camera push-in (zoom 100 to 115%) | 2 to 4 s | ease-in-out |
| Cross-scene transition | 0.4 to 0.8 s | ease-in-out |
| Whoosh-synced wipe | 0.2 to 0.3 s | ease-out |
| Footer/CTA slide-up | 0.4 s | ease-out |
Hold times: a text card needs about 0.25 s per word plus 0.5 s; 3 to 5 words = 1.5 to 2.5 s. Telugu text reads slower than English at the same word count; add 20 to 30 percent hold time.

## 3. Kinetic typography

- Keep to 1 to 4 words per beat for short-form; sync entrances to the spoken word or the beat.
- Hierarchy in motion: hero word (largest, slowest, strongest ease) first, support line second (shorter delay), micro text last.
- Entrance styles: (1) rise 8 to 24 px with fade; (2) scale 85% to 100%; (3) mask reveal left to right; (4) per-letter stagger 2 frames for hero words only; (5) slide in from the side along one axis. Choose one or two per video.
- Two-tone emphasis: black words first, then the orange key word wipes in (0.25 s).
- Do not rotate or wobble Telugu text; conjunct characters need steady edges. Use vertical movement, fade and scale.
- Highlight words in captions with the accent color; limit to one highlighted word per line.
- Readability beats flair: legible font, high contrast, at least 28 px (1080p) for Telugu captions.

## 4. Animating each reference metaphor

| Poster idea | Motion treatment |
|---|---|
| Page peel (Hello/Reach) | Corner curl animates 0.7 s, revealing the next scene underneath; subject drops in with a bounce |
| Cables to arrow (Chaos to Clarity) | Tangle jitters, strands untangle and extend into the rising arrow (draw-on, 1.2 s), headline fades "From" then "To" |
| Hourglass / sand | Sand particles fall continuously; text lines appear as the level moves |
| Melting clock | Drips stretch down with ease-in; clock hands spin fast then slow |
| Magnet and walkers | Orange figures walk along curved glow lines toward the store, white ones stay or drift |
| Paper boats / birds | Orange leader slides in first, followers stagger behind by 0.12 s each, slight bob |
| Text behind subject | Giant text slowly scales 3 to 5 percent or drifts 20 px; subject stays still or floats 4 to 6 px |
| Phone as world | Orbit camera 10 to 25 degrees, push-in to the UI, chips pop on the beat |
| Knockout letters (CURRENT) | Letters slide in one by one; photo inside parallax-shifts slightly (2 to 4 percent) |
| Footer strip | Slides up, icons stagger in left to right |
| Glass chips with leader lines | Chip scales from 90 percent, line draws toward the target, dot pops |
| Breaking-screen reveal | Crack lines draw on in 0.2 s, shards fly with slight rotation, subject pushes forward |

## 5. Transitions (use 2 to 3 types per video)

1. Hard cut (default).
2. Push or slide with matching motion direction (0.4 s).
3. Page-peel or paper wipe in brand color.
4. Scale/zoom through a shape (circle mask grows to reveal the next scene).
5. Match cut on shape or color (orange object fills the frame, next scene starts from the orange).
6. Whip pan with motion blur at fast phrases only.
Do not stack more than one effect per cut; avoid spinning, glitch or star wipes.

## 6. Structure and pacing

- **Hook (0 to 3 s):** the hero word or surprising object plus a promise; no logo intro longer than 1 s.
- **Body:** a visual change every 2 to 4 s (cut, zoom 105 to 115 percent, new graphic); introduce a new idea per scene.
- **Payoff and CTA:** end card 3 to 5 s with footer strip, subscribe prompt, or next-video hint, then the mandatory "జై హింద్, జై భారత్" sting for the user's channel (`jai-hind-ending.md`).
- **Loops for Shorts/Reels:** the last frame resembles the first.
- **Audio:** whoosh on movement, soft thud on hero words, click on chips; duck music 6 to 8 dB under voice; music bed at -22 to -18 LUFS short-term under speech.

## 7. Motion style guide template

```
Brand: ____    Palette: ____ (hex)    Fonts: ____ (EN) + ____ (TE)
Base duration: 0.3 s   Stagger: 0.1 s   Easing in: cubic-bezier(0.16,1,0.3,1)   out: (0.4,0,1,1)
Entrances: rise+fade | scale-in    Exits: fade | push
Transitions: cut, slide, peel
Caption style: ____ size, outline, highlight color
Safe zones: vertical 9:16 keep key content inside 90% width, above bottom 20%
Loop rule: ____    SFX: ____
```

## 8. Technical specs

| Item | Value |
|---|---|
| Vertical video | 1080 x 1920, 30 fps (60 fps for UI showcase) |
| Horizontal video | 1920 x 1080, 30 fps (24 for cinematic) |
| Codec | H.264 (or HEVC) MP4, 8 to 12 Mbps at 1080p vertical; AAC 192 kbps audio |
| Transparent overlays | PNG sequence or ProRes 4444 / WebM with alpha; or SVG/PNG stills for apps that animate layers |
| Safe areas | Titles inside inner 90%; vertical: avoid top 14% and bottom 20% (platform UI) |
| Motion blur | On for fast moves (shutter 180 degrees), off for text holds |
| Captions | .srt plus burned-in version for Shorts |
| Frame rate consistency | Match project fps to the source |

## 9. Video collection / library to build per channel

Keep a reusable pack: intro (1 to 2 s), outro/end card, lower third, caption styles (2), transition set (3), chip/callout kit, arrow and underline draw-ons, footer strip, logo sting, color-grade preset, background plates (white grain, cream paper, orange gradient, dark studio). Version and name files consistently.

## 10. Tools and output within this environment

Claude can design stills, SVG/HTML animations, storyboards, shot lists, caption files and timing sheets; actual video rendering requires available tools (for example ffmpeg or an HTML animation recorded in a browser). When rendering is not possible, deliver: storyboard table, motion style guide (section 7), overlay assets (SVG/PNG), caption .srt, and step-by-step editor instructions mapped to the user's editing app. For CSS/JS animation, prefer transform and opacity, 60 fps, and respect reduced-motion preferences.

## 11. Common mistakes

Everything animating at once; linear motion; overshoot on serious brands; text held too briefly; inconsistent easing; heavy glows over white backgrounds; unreadable Telugu text; effects that fight the message.
