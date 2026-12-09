# AiTechApp universal governance for every video (owner's standing order, 9 Dec 2026)

Read this before any `@aitechapp` video task. It sits above the style rules in `aitechapp-video-style/SKILL.md` and
`design-skill/` and next to CLAUDE.md Rule N. Where it conflicts with an older line in those files it wins, and the
older line says so (design-skill rule 0c: corner marks; `aitechapp-video-style` section 1: phonetic subtitles).

## 1. Answer first
When the owner asks a direct question ("do you know how to ...", "why did this happen"), sentence 1 is the plain answer
(YES / NO and the honest limit), then the reason, then the fix. No work starts before that answer.

## 2. Model split (zero wasted time or tokens)
- **Sonnet**: only small, plain tasks: reading short files, checking paths, updating lists and docs, running a script that
  already exists, muxing audio, writing a checklist. Sonnet **never** writes or edits Remotion layouts, CSS / canvas
  choreography, phone frames, motion graphics or scene composition, and never starts a video render.
- **Opus** (Agent tool with `model: "opus"`): **100 %** of Remotion visual architecture: scenes, the phone frame, motion
  graphics, caption layout, timing maps in `src/data/*`, and the render itself, done carefully in one pass with its own
  stills checked by eye before the render.
- Haiku / `quick-check` for JSON and type checks only. A session that is not Opus-led for visuals stops and hands the visual
  part to Opus; it does not "try first".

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

## 6. Logos and icons
- A PixelLab tutorial shows the **PixelLab icon** (`public/assets/brands/pixellab_original_logo.png`, or the green
  `Green_Pixellab_logo_hires.png`) in the tool-badge slot and **never the Sketchware AI icon or tile**. The Sketchware AI tile
  belongs only to videos about Sketchware AI (this overrides design-skill rule 0c for calendar / PixelLab videos: the top-right
  corner mark stays off or is the PixelLab icon).
- Bottom-left: the AiTechApp emblem with the text **AiTechApp** (no trailing "s"; `public/brand/aitechapp_emblem_clean.png`,
  never `aitechapp_logo.png`, which carries the old "AI TECH APPS" lettering).

## 7. Unchanged and still binding
CLAUDE.md Rule N (no full render, ask one line before heavy runs; review order voice, clips, script, his approval, picture),
Rule C (720p is DRAFT, finals native 4K 60 fps), Rule B (no password anywhere), the Jai Hind sting as the last beat, third-party
media never in the public repository, own motion graphics only (no film clips, no memes).

## Motion Master (9 Dec 2026)
For kinetic type, phone wrap, scrolling cards, paper stacks and grid interaction also load `.claude/skills/aitechapp-motion-master/SKILL.md`; the merge table and our overrides (zero-notch phone, Tanglish only, 56 px grid, one crosshair, owner colours) are in `video/docs/styleguide.md` section 16. Opus builds and renders it; short tests are inspected before anything enters a timeline.
