# Video editing design

Design work around a video: on-screen graphics, text, color, pacing and style guides. This skill defines the look; it does not need to render video itself unless a tool is available. Deliver specs, assets (SVG/PNG overlays, subtitle files), and clear instructions the editor or app can follow.

## Style guide for a video or channel
Define once and reuse in every edit:
- **Palette:** 1 primary, 1 accent, 2 neutrals (hex codes)
- **Fonts:** one display, one text; weights and sizes at 1080p
- **Graphics:** shape language (rounded or sharp), line weights, icon style
- **Motion:** easing (ease-out), standard durations, transition set (limit to 2 or 3 types)
- **Sound/pace cues:** cut rhythm, where music ducks, where a sound effect marks emphasis

## On-screen elements (1080p reference)
- **Title card:** 1.5 to 3 s, large type, simple background motion. Keep in the title-safe area (inner 90%).
- **Lower third:** bottom-left, inside the inner 10% margin; name 36 to 44 px bold, role 24 to 28 px regular; in at 0.3 s, hold 3 to 5 s, out at 0.3 s; plate with solid or semi-opaque fill for legibility.
- **Captions/subtitles:** 2 lines max, about 32 to 42 characters per line, 42 to 56 px at 1080p, white with dark outline or box, positioned above the bottom UI zone on vertical video (about 20% up from the bottom). Highlight the spoken keyword in the accent color for short-form. Use a font that supports the script of the language (see non-Latin note in SKILL.md).
- **Callouts and screen-recording tutorials:** highlight the tapped area with a circle or soft zoom, number steps, keep cursor/touch indicators consistent, zoom to 120 to 150% on small UI.
- **Progress or chapter markers:** subtle, top or side, consistent position.
- **End screen:** 5 to 20 s, space for subscribe/video elements per platform spec, background that stays calm behind them.

## Color
- Correct first: exposure, white balance, then contrast. Grade second: a consistent look across clips (warm skin tones, controlled highlights).
- Keep skin tones natural; stylize through shadows and highlights or a light LUT at 20 to 40% strength.
- Match shots to one another before applying a look. For tutorials, favor clean and bright over dramatic.

## Pacing and structure
- Hook in the first 3 seconds, deliver the promise early, change something visual (angle, zoom, graphic) every 3 to 6 seconds in talking-head content.
- Short-form (9:16): fast cuts, large captions, one idea, a loop-friendly ending.
- Transitions: use sparingly; a hard cut is the default. Match the transition to the motion or sound.

## Storyboards and shot lists
Provide a table: shot number, duration, visual, on-screen text, audio/voiceover, transition. Keep durations adding up to the target runtime.

## Deliverables
Overlays as transparent PNG or SVG at 1920 x 1080, captions as .srt or styled text, a one-page style guide, and a shot list. Name files clearly (`lower-third_name.png`).
