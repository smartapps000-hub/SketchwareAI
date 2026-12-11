# AiTechApp universal governance for every video (owner's standing order, 9 Dec 2026)

Read this before any `@aitechapp` video task. It sits above the style rules in `aitechapp-video-style/SKILL.md` and
`design-skill/` and next to CLAUDE.md Rule N. Where it conflicts with an older line in those files it wins, and the
older line says so (design-skill rule 0c: corner marks; `aitechapp-video-style` section 1: phonetic subtitles).

## 1. Answer first
When the owner asks a direct question ("do you know how to ...", "why did this happen"), sentence 1 is the plain answer
(YES / NO and the honest limit), then the reason, then the fix. No work starts before that answer.

## 2. Model split: 3-tier capability routing (owner, 10 Dec 2026; zero rework, one take)
The master plan comes first and is written by **Opus**: it evaluates every subtask against what each model can really do and names who does what, so that nothing is done twice.
- **Opus (Agent tool with `model: "opus"`): master architect, visual choreography and rendering lead.** Owns the end-to-end plan, all Remotion scene choreography (scenes, the phone frame, motion
  graphics, caption layout, timing maps in `src/data/*`), the 3D zero-notch metallic phone, the background-merged silver shimmer, the three-video colour quality gate and **every video render** (the 30 s preview
  and the final master). If its plan hands a heavy module to Sonnet, Opus checks that output at once and finishes it itself when it falls short.
- **Sonnet (extra / high effort): high-precision text, timestamps and modular sub-components.** Only work that cannot fail on the first try: syncing the Tanglish display captions word by word to the
  audio's timestamps, wiring `.plp` text-animation data (the Christian December and Muslim August sheets), updating skill / styleguide / handoff docs, muxing and level checks with existing scripts. Sonnet
  **never** writes or edits Remotion layouts, CSS / canvas choreography, phone frames, motion graphics or scene composition, and never starts a video render.
- **Haiku (`quick-check` with `model: "haiku"`): deterministic micro-tasks, no visual judgment.** File paths and existence, `ffprobe` / LUFS readouts, JSON validation, `tsc`, secret and password scans.
- A session that is not Opus-led for visuals stops and hands the visual part to Opus; it does not "try first". Heavy runs still wait for the owner's yes (CLAUDE.md Rule N): a render he asked for by name (for example "render the 30-second preview") is that yes, nothing else is.

## 3. Never guess an app screen
- Nothing inside a phone, tablet or window is improvised, faked or filled with a placeholder. The only app pictures that may
  appear are real ones: `video/public/assets/tutorial/ui/01..06b_*.png` (the owner's PixelLab screenshots from Part 1) and
  recordings he uploads.
- Before building any scene that needs an app screen that does not exist yet, the session first writes a
  **Screen Recording / Screenshot Request Checklist** (scene by scene, exact action, length, file name) and sends it to him;
  the scene waits for his upload. The current list: `video/docs/part2-pixellab-asset-request.md`.
- A scene that must be shown before the recording exists uses the nearest real screenshot, says so, and is marked as such in
  the report; it never shows an invented interface.

## 4. Captions: Telugu Phonetic (Tanglish) only
- On-screen subtitles are the spoken Telugu written in English letters, exactly the owner's lines: Part 2 =
  `video/docs/part2-tanglish-captions.md` (11 beats, verbatim, never retyped or "corrected"). **Never** an English
  translation paragraph, never Telugu script, never the session's own transliteration for a shown caption.
- For a new video the owner supplies the Tanglish text (the session may offer a draft, marked DRAFT, but only his text is
  rendered). Product labels and numbers stay as he wrote them.
- Word by word on the spoken word times (`scripts/p2-hook-props.py` is the pattern: caption words asserted equal to his line;
  a caption word may share a spoken word or span several). Timing is syllable-nucleus based, about +-0.2 s, not forced alignment.
- Every caption word is dark (`#111114` on the light studio canvas), crisp and at least 7:1 against what is behind it at every
  frame, no 18 % ghost words, nothing faint; the caption block moves out of the way of the phone and the sheet.

## 5. The phone: bezel-less flagship, zero notch
- Part 2 and later videos: a latest-generation flagship, edge to edge (iPhone 15/16 Pro Max / Ultra look): **no notch, no
  dynamic-island cutout, no thick chin**, ultra-thin uniform titanium micro-bezels on all four sides, a subtle glass sheen,
  physical side buttons, soft multi-layer studio shadows over Part 1's studio grid. No Apple logo or other brand mark on it.
  It is a coded render (CSS 3D / SVG), and reports say so. Part 1's `ThinPhone` stays as Part 1 shipped it.
- The screen shows a real PixelLab picture (section 3), full bleed, never stretched.
- **3D brushed-metal chassis (owner, 10 Dec 2026; replaces the flat white border, keeps zero notch / cutout / chin).** Built in code
  (`video/src/engine/PhoneChassis.tsx`), never pasted from a mockup: outer body **440 x 900 px, corner radius 58 px**; inner screen **412 x 872 px**
  behind a **14 px black glass bezel**, inner radius **46 px**; **+-18 degree 3D perspective tilt, and NO 90-degree edge-on flip, ever**; a **16 px thick
  brushed stainless / titanium side rail** with the gradient `#F5F7FA -> #9AA3AD -> #E2E7EC -> #6E7781`, machined side buttons, and a Dark Titanium
  variant `#4A4F55 -> #23262B -> #6C737C` for contrast scenes; an animated diagonal metallic **specular sweep across the bezel about every 2.5 s**; the real
  Android status bar (battery, signal, clock) stays inside the screen; the phone enters in sync with the voice. The references (PrimePsd iPhone 14 Pro
  mockups, Nothing Phone renders) are third-party, stored ONLY in the private repository `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`,
  `sources/references/phone-frames/` (README there); they show a Dynamic Island, which stays out (zero cutout).

## 6. Logos and icons
- A PixelLab tutorial shows the **PixelLab icon** (`public/assets/brands/pixellab_original_logo.png`, or the green
  `Green_Pixellab_logo_hires.png`) in the tool-badge slot and **never the Sketchware AI icon or tile**. The Sketchware AI tile
  belongs only to videos about Sketchware AI (this overrides design-skill rule 0c for calendar / PixelLab videos: the top-right
  corner mark stays off or is the PixelLab icon).
- Bottom-left: the AiTechApp emblem with the text **AiTechApp** (no trailing "s"; `public/brand/aitechapp_emblem_clean.png`,
  never `aitechapp_logo.png`, which carries the old "AI TECH APPS" lettering).

## 7. Unchanged and still binding
CLAUDE.md Rule N (no full render, ask one line before heavy runs; review order voice, clips, script, his approval, picture),
Rule C (720p is DRAFT, finals native 4K 60 fps), Rule B (no password anywhere), the Jai Hind sting as the last beat of LONG videos (not Shorts / Reels, section 10), third-party
media never in the public repository, own motion graphics only (no film clips, no memes).

## Motion Master (9 Dec 2026)
For kinetic type, phone wrap, scrolling cards, paper stacks and grid interaction also load `.claude/skills/aitechapp-motion-master/SKILL.md`; the merge table and our overrides (zero-notch phone, Tanglish only, 56 px grid, one crosshair, owner colours) are in `video/docs/styleguide.md` section 16. Opus builds and renders it; short tests are inspected before anything enters a timeline.

## 8. [KEY: VOICE]: the Original Voice Tuning Profile (locked by the owner, 9 Dec 2026; VERSION 3 since the night of 9 Dec 2026)
Reference tag: **`gemini-2.5-flash-preview-tts` + voice `Charon` + dry** (the whole block is `KEY_VOICE` in `video/config/voice-profile.json`; load it for EVERY @aitechapp voiceover).
**[KEY: VOICE] v3 (owner, 9 Dec 2026 night, supersedes the chunking / pitch / humanize bullets below):** **native Telugu script (+ English terms in English letters) in 1-2 large takes + `gemini-2.5-flash-preview-tts` + `Charon` + a clean AI Studio
"Promote" style prompt + zero heavy DSP filters.** Why: his own AI Studio take sounded natural because it was exactly that; the 10-chunk, Telugu-letter-respelled, DSP-processed pipeline sounded stiff.
- TTS input = native Telugu Unicode with the English technical terms kept in English letters (`PLP`, `PixelLab`, `PNG`, `Ultra`, `4K`, `AiTechApp`, `Universal Calendar`). **Never Roman Telugu / Tanglish, and never a Telugu-letter respelling of an English word, in the TTS input.**
- ONE request per take: Part A (beats 1, 3, 4, 5, 6) and Part B (beats 7, 8, 9, 10); beats 2 (face clip) and 11 (outro) are his own recordings. No 10-way split. Text: `video/docs/part2-tts-native.md` (his words), tool: `video/scripts/p2-charon-takes.py gen | post | assemble`.
- Post = mono, loudness normalisation to -14 LUFS = one gain plus, only where a peak would pass -1.5 dBFS, a transparent look-ahead peak limiter (never a compressor, EQ or filter), at most a +-1 % gain / pitch trim if a take needs it. **No** pitch shifting beyond that, humanize / inhale / lip sounds, low-mid cut, silence chopping, tempo change, stereo widening, reverb or stage layer.
- On-screen captions = his locked Roman Telugu / Tanglish lines (`video/docs/part2-tanglish-captions.md`; beat 1 updated on 9 Dec night), timed to the generated audio's word times.
- The 6-key failover stays (below). The v3 numbers are in `KEY_VOICE.v3` of `video/config/voice-profile.json`.

- **Dry only**: no stereo widening, chorus, reverb, stage / trailer effect, room tone or anything under the voice; every beat is dual-mono. Zero fan noise: never inject raw room tone from the old
  mobile videos; the real face intro and outro are used as their cleaned copies (gentle spectral denoise only where clarity is preserved).
- *(superseded by v3)* **Chunks of 2-4 sentences** per request (at most about 62 words), up to 3 takes per part, the kept take closest to 110 Hz at 95-175 wpm; the owner's upbeat Telugu tech-creator style prompts are
  `style_prompt` / `style_prompt_hook` in the profile (if his AI Studio "Prompt / Promote" text differs, his text replaces them word for word).
- *(humanize items superseded by v3: no synthesized inhales or lip sounds)* **Matched to his five reference videos and `face-intro-welcome.mp4`**: warm chest register (his words: about 112-115 Hz; build target measured 114.2 Hz on 9 Dec), colloquial inflection from the
  script text (ఉంటది, చేసుకోవచ్చు, చూద్దాం), a gentle falling end, natural close-mic inhales, 150-350 ms pauses (narrowed to 220-320), a rare micro-hesitation (+60 ms), and ultra-subtle synthesized
  lip-parting sounds at -30 dB +-2 (his -28 to -32 dB window). These are implemented in `p2-charon-mix.py humanize()`; they are synthesized, so fan-free.
- **Keys**: `GEMINI_API_KEYS` (comma list) in `~/.config/aitechapp/secrets.env` (mode 600, never in Git, never in chat or a command line); `p2-charon-tts.py` fails over automatically (a per-day 429
  marks the key spent until the next midnight Pacific and the next key takes over; `python3 video/scripts/p2-charon-tts.py keys` shows their health). Free tier: about 10 TTS requests per key per day.
  `video/scripts/secret-scan.sh` refuses any Gemini key shape and every live key value. Pasted keys should be rotated after the work; rotating several keys to widen a free quota may count as
  quota circumvention in Google's terms: the owner decides how long to run it that way.
- No listening test is possible in the session: numbers are measurements, the owner's ear decides.

## 9. Colour (owner, 9 Dec 2026): source-derived palette, AiTechApp overrides, deep turmeric
Full rules: `video/docs/styleguide.md` section 17, tokens `video/config/color-roles.json`, gate `video/scripts/color-gate.py` (mandatory before any final render is approved).
- The sample "Light Steel" palette is banned as a reference; only colours decoded from the three original MP4s count, one layer per role, never one global grade; composite pixels are never claimed as source layer values.
- AiTechApp overrides stay separate: studio `#F5F5F7`, ink `#111114`, the AiTechApp emblem (no trailing s), PixelLab icons, calendar gold / silver and silver sheen.
- **Deep turmeric (ముదురు పసుపు) `#E5A500` / `#D99B00`**: active highlights inside PixelLab screen-recording scenes (tap rings, active-tool focus boxes, value callouts 40, 25, 130x84, PNG, Ultra). On a light
  surface add a 2 px ink keyline (turmeric alone is 1.97-2.2:1); a label on turmeric is ink, never white. Terracotta `#D77656` / `#DB7455` only in localized spots, never a screen recolour, never text.
- **Kumkum / leather red (కుంకుమ ఎరుపు) `#B60B15` / `#C81D25`** (9 Dec 2026 night): selective emphasis only: heading accents, X / rejection strokes, rule and warning badges (copyright, no resale), auspicious calendar highlights. The two hexes measure
  6.26:1 and 5.22:1 on the `#F4F4F4` stage, so red is a shape colour; red text or a badge under a white label uses `#A60913` (7.15:1). Never a background, caption colour, glow or tint; never in one callout with turmeric.
  Tone and intensity follow the neutral stage and the scene light (small shapes, the same transparent-dark contact shadow). Gate: `accent_share`, `contrast` >= 7. Rule N stays active.

## 10. Shorts / Reels: permanent theme lock (owner, 11 Dec 2026)
Build every Short / Reel from `assets/reference-themes/shorts-permanent-theme/THEME-SPEC-AND-AUDIT.md` and `theme-tokens.json`; check each render with `python -I video/scripts/shorts-theme-check.py <mp4>` and inspect contact sheets before showing anything. Never ask the owner for Shorts theme / style / layout / reference input (Rule Q). Sections 1-9 above still bind (Opus visuals, no improvised app screens, Tanglish captions, zero-notch phone, brand "AiTechApp"). No Jai Hind sting in Shorts / Reels (long videos keep it).
