# Intros, Teasers, and Subscribe Animations

For YouTube and short-form channels. Built from three reference videos supplied by the user (a 7 s branded intro and two subscribe-button animations) plus structure rules for placing them. Use with `motion-graphics.md` (timing and easing) and `video-thumbnail-recipes.md`.

## 1. Where the intro goes: Hook, then Teaser-Intro, then Content

The user's rule: the 7-second intro is NOT the first thing in the video. The hook comes first; the intro plays after the hook as a teaser.

| Time | Block | Purpose |
|---|---|---|
| 0:00 to 0:08 (about) | **Hook** | State the promise or problem in 1 to 3 lines of voice; show the end result or the most surprising shot. No logo. |
| 0:08 to 0:15 (about) | **Teaser-Intro (7 s)** | Branded intro with a glimpse of what the viewer will get (see section 4). |
| 0:15 onward | **Content** | Deliver the promise in steps. |
| about 25 to 35% of runtime | **Mid-video subscribe reminder** | 3 to 4 s subscribe animation after a valuable moment. |
| Last 15 to 20 s | **End screen + final subscribe** | Subscribe animation + next-video prompt. |
| Final 2 s (mandatory) | **"జై హింద్, జై భారత్" sting** | Two forceful strikes, then a hard cut; see `jai-hind-ending.md`. |

Rules: never put a long intro before the hook; keep total intro 7 s or less; for Shorts and Reels use a 1 to 1.5 s logo sting or skip the intro and place a subscribe animation near the end.

## 2. Analysis of the three reference videos

All are 1920 x 1080, 60 fps, HEVC video with AAC audio.

### Clip 1: Branded intro (7.15 s, black background)
Timeline as observed:
- **0.0 to about 2.0 s (spark):** a white 3D play triangle tumbles through a dark space with a red vignette; blue thumbs-up icons and small red "Subscribe" tags swirl around it in a vortex, camera moves through them.
- **about 2.0 s (hit):** red burst fills the frame and resolves to a large glossy 3D red YouTube logo with the channel name "AI TECH APPS" in white geometric sans caps with wide tracking.
- **about 2.5 to 3.0 s:** logo scales down and moves up; the red SUBSCRIBE tag appears with a hand cursor clicking it.
- **about 3.0 to 4.5 s:** tag becomes a grey "SUBSCRIBED" pill; cursor clicks the bell icon.
- **about 5.0 to 7.0 s (settle):** the red YouTube mark morphs into the channel's circular logo (Aj mark with tricolor background); channel name stays; clean black end frame.
- Palette: black `#050505` to `#000`, red `#C00000` to `#E00000`, white, blue `#2F4FA0` for thumbs, plus the logo colors.
- Audio: loud; peaks reach 0 dB (mean about -13 dB). Lower the intro by 3 to 6 dB so it never clips and does not sit louder than the voice.

What works: clear 3-act structure, recognizable YouTube cues, ends on the brand logo. What to improve: (1) the vortex and the red logo match YouTube, not the signature orange look, so tie the brand colors in with a glow or accent; (2) channel logo at the end is small, enlarge it to about 25 to 30% of frame height for phone viewers; (3) the subscribe tag and cursor are small; scale them 1.3 to 1.5x; (4) add a one-line tagline under the name (see section 4).

### Clip 2: Subscribe button on green screen (about 10 s, key color about `#60FA00`)
- Red SUBSCRIBE pill pops in, cursor clicks it; it expands into a YouTube circle + white SUBSCRIBED pill + grey bell; cursor clicks the bell; the bell rings (motion streaks), then settles; the whole element collapses into a small red circle and vanishes.
- Useful as a lower-third overlay. About 3 to 4 s of the clip is idle hold; trim to a total of 5 to 6 s. Use a pure `#00FF00` key color for cleaner keying if you re-export.

### Clip 3: Like, Dislike, Subscribe, Bell bar on green screen (8 s, key color `#00FE00`)
- White rounded bar with thumbs-up, thumbs-down, red SUBSCRIBE (with logo), bell. Cursor clicks like (turns blue), clicks subscribe (becomes black SUBSCRIBED), clicks bell (turns yellow and rings).
- Very clean and widely understood, but small on screen: scale the bar to about 45 to 55% of frame width for phone viewers, and slow the cursor slightly.

## 3. Subscribe animation rules

| Item | Recommendation |
|---|---|
| Length | 3 to 5 s total including entrance and exit |
| Placement | Lower-left or lower-right third, inside the inner 90% safe area; away from captions and platform UI; vertical video: above bottom 20% |
| Size | 40 to 55% frame width for the full bar on horizontal video; 70 to 85% width on vertical |
| Timing | Appear only after the viewer has received value (about 25 to 35% in), once mid-video and once at the end; not in the first 15 s |
| Entrance | Pop with 0.25 s ease-out and 3% overshoot, cursor arrives 0.4 s later |
| Click feedback | Button squashes 4% for 2 frames, color change, tiny sound click |
| Bell | Ring 3 swings over 0.5 s, then settle; accent color on the bell |
| Exit | Collapse to the icon and fade in 0.3 s |
| Sound | Soft click on press, light chime on bell; peak at -6 dB or lower, under voice |
| Cursor | Use a consistent cursor style; move on a curved path, not a straight line |
| Chroma key | Key color `#00FF00`; in the editor use Chroma Key/Ultra Key, tolerance low, then choke 1 to 3 px and feather 1 px, suppress green spill. Prefer an alpha file (WebM with alpha or ProRes 4444 or PNG sequence) if the app allows |

## 4. Better ideas to add (upgrade the intro and CTAs)

1. **Teaser inside the intro (recommended):** start the 7 s intro with 3 quick flash cuts (0.4 to 0.5 s each) of the best moments of this video (the final result, a surprising before/after, the main app screen), then reveal the logo. This turns a fixed intro into a changing teaser while the logo sting stays the same.
2. **Orange brand layer:** keep the YouTube red for the subscribe icon (instantly recognizable) but add the signature orange as the brand accent: orange glow behind the logo, orange underline, orange chip for the tagline; white and ink for text. Palette: `#FF6A00` accent, `#E00000` YouTube red, `#0B0F1A` dark base, white.
3. **Tagline line (Telugu + English):** under the channel name add a 3 to 5 word promise (for example "Mobile editing, made simple" or the Telugu equivalent). Use Anek Telugu ExtraBold for Telugu and Anek Latin or Montserrat for English, per `font-guide.md`. Keep it on screen 1.5 s.
4. **Variant set:** build 3 versions of the same intro: 7 s (long-form), 3 s (mid-roll or shorter videos), 1.2 s (Shorts/Reels sting). Same sound, same colors.
5. **Telugu CTA text options** (confirm wording with the creator's voice): "సబ్స్క్రైబ్ చేయండి", "లైక్ చేయండి", "బెల్ ఐకాన్ నొక్కండి", "ఇంకా టిప్స్ కోసం". Pair each with the English word in the icon for recognition.
6. **Pattern-interrupt reminder:** at the mid point show a 2 s text "Part 2 next" or "Subscribe for the next trick" with the bell animation, instead of a generic ask.
7. **Loop-friendly end frame:** end the intro on a calm frame (logo on dark or white) so the cut to content feels clean; cut on the voice's first word.
8. **Sound design:** whoosh at the vortex start, low thud on the logo hit, click on subscribe, soft chime for the bell, no music under the voice; keep the intro sting under -14 LUFS short-term at peaks and duck under the voice.
9. **Accessibility and retention:** keep captions visible during the intro when the voice is speaking, and make the intro skippable by design (7 s max).
10. **Safe margins and legibility:** channel name at least 64 px cap height at 1080p, wide tracking (+8 to +12%), white on dark; never smaller than the reference.

## 5. Teaser-Intro template (7 s, copy this structure)

| Time | Visual | Motion | Sound |
|---|---|---|---|
| 0.0 to 1.2 s | 3 flash cuts of video highlights, each 0.4 s, framed in rounded rectangles on dark | Hard cuts with 2-frame white flash | Rising riser, 3 short ticks |
| 1.2 to 2.4 s | Play-triangle or brand mark tumbles through, orange and red particles | Camera push-through, motion blur | Whoosh |
| 2.4 to 3.2 s | Logo hit: 3D logo fills frame with burst | Scale 80% to 100%, 3% overshoot | Thud |
| 3.2 to 4.6 s | Logo moves up and shrinks; channel name + tagline rise in | 0.35 s ease-out, stagger 0.1 s | Soft swish |
| 4.6 to 6.0 s | Subscribe click, then bell | Click squash 4%, bell ring | Click, chime |
| 6.0 to 7.0 s | Settle on the circular channel logo + name | Slow 3% scale | Tail fades |

## 6. Technical notes

- Master at 1920 x 1080, 60 fps, then export 30 fps for normal videos if the project is 30 fps.
- Keep a copy with a solid dark background and one with transparency (alpha) or a green background.
- Name files clearly: `intro_long_7s`, `intro_mid_3s`, `intro_sting_1p2s`, `subscribe_bar_horizontal`, `subscribe_vertical`.
- Check on a phone: if the logo or cursor is hard to see, scale up.
