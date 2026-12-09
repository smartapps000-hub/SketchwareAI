# p2-hook (0:00-0:14) visual audit, rebuild of 9 Dec 2026

DRAFT, silent, 720p. Files: `src/scenes/P2HookPreview.tsx`, `src/data/p2HookTimes.ts` (timing + SFX cues, pure data),
`src/engine/Phone3D.tsx`, `src/engine/HandDrawn.tsx`, `scripts/p2-hook-cues.mjs`. Output: `out/p2hook-preview/`
(`p2-hook_preview_720p_DRAFT_silent.mp4`, `contact.png`, `cues.json`, `stills/`). Nothing committed.

## Step 0: root cause (why Part 1's look was missing)

The first preview did read Part 1's code, but it reused only two pieces: `StudioCanvas` and `RefCaption`. It
called them differently from Part 1 and did not use the rest of Part 1's kit:

- **Grid.** Part 1 (`PlpMaster.tsx`, `Bg`) calls `StudioCanvas` with `gridBoost={1.9}`. The first hook left
  `gridBoost` at its default of 1 (dots at 20 % opacity, 2.1 px), and its second focus area had a strength of 0.5.
  Rendered at 720p, the dots fell below what the eye can see, so the background read as blank white.
- **Live grid point.** Part 1 wraps its scenes in `LivePointContext` (one Kumkuma / Pasupu crosshair that glides with
  the content). The first hook had none.
- **Corner marks.** Part 1 hides them (`marks={{ sketch: 0, aitech: 0 }}`). The first hook used `{ sketch: 1, aitech: 1 }`,
  so `CornerMarks` drew `brand/aitechapp_logo.png`, which has the "AI TECH APPS" lettering, in the bottom-left corner.
- **Phone.** Part 1 has `ThinPhone` (Glide.tsx) and `AppPhone` (PlpApp.tsx). The first hook used neither. It drew its own
  16 px black border round the sheet (`PhoneFrame`) and an SVG outline icon (`PhoneChip`), so the result was flat.
- **Motion kit.** `LogoGlide`, `DashedArrow`, `Cursor` and `bezier` from Glide.tsx and the hit-stop from springs.ts
  were not used. Nothing flew onto the sheet. The "logo" was a separate gold strip card on the left, with a dashed arrow
  pointing at the sheet.
- **Captions.** These followed design-skill rule 0b and showed the Telugu in Latin letters (`w.phon`), which is
  Hinglish-looking text. The owner wants an English translation for this video.
- **Contrast.** The labels "DESIGNER FEE · INVOICE" (#8E8E93) and "WAIT · PAY" (#C7C7CC) sat on white. That is
  about 3.2:1 and 1.6:1.

**What changed.** The background is now `StudioCanvas` with `gridBoost={1.9}`, marks off, focus strengths 1 and 0.75,
and a gliding `LivePointContext` point. On top of that the hook has:

- a new CSS-3D phone (`Phone3D`) and new hand-drawn marks (`LoopOval`, `ScribbleCross`, `PointerArrow`);
- the name and logo chips flying onto the real shop strip, with a camera push and 2-frame `hitStop`s;
- a riffle of the Jul-Dec sheets;
- English subtitles built from a word map: each English word is tied to a spoken word index;
- a clean "AiTechApp" lockup in the bottom-left;
- every phase driven by `hookTimes(props)`, which reads word indices, not fixed times.

The base sheet now uses the full-resolution August art, so it stays sharp when the camera pushes in.

## Requirement table (times are on this render; they shift with the word times)

| # | Owner requirement | Result | Where to see it |
|---|---|---|---|
| 1 | Part 1 studio background with a visible grid | PASS | every frame, e.g. 0.6 s, 3.3 s, 8.9 s (looked at full 720p and 1080p stills) |
| 2 | Photorealistic 3D phone: chamfered rail, punch hole, keys, glass sheen, shadows; visible 0:07-0:13 | PASS, with limits (see below) | 7.24 s spin-in to 14 s; back plate at about 10.3 s (360° flip) |
| 3 | English subtitles, line for line, revealed on the word times | PASS | all six lines; e.g. 1.6 s "No more running around **designers**" |
| 4 | No "AI TECH APPS" anywhere; "AiTechApp" lockup bottom-left | PASS | lockup every frame. The calendar art's own tiny footer badge also had "AI TECH APPS" lettering; it is now covered with the clean emblem on every sheet (e.g. 3.3 s) |
| 5 | Shop name + logo morph onto the sheet's shop strip at 0:02-0:04 | PASS | name lands at 2.94 s, logo at 4.04 s; still at 3.33 s shows "SRI LAKSHMI DIGITAL STUDIO" in the strip and "SL" in the shape22 frame |
| 6 | High-contrast "DESIGNER FEE • INVOICE" and "WAIT • PAY" | PASS | 0.6 s: white on #111114 chips (18.9:1) |
| 7a | Edge-spin entrance (rotateY 270→0, rotateZ -25→0, scale 0.6→1.05→1, from top-right, ease 0.16,1,0.3,1) | PASS | 7.24-8.24 s |
| 7b | 3D flip transitions | PASS | invoice flip-out 1.97-2.27 s; sheet stack flips out 6.94-7.34 s; phone 360° flip 9.98-10.63 s |
| 7c | Hand-drawn loop oval round key text | PASS | 2.99-3.79 s, round the printed shop name |
| 7d | Curved white pointer arrow draws on, then a tap press | PASS | arrow 11.52-12.22 s to SAVE; tap 12.35 s (scale 1→0.85→1, ripple, fingertip); toast 12.49 s |
| 7e | SFX cue list aligned with each motion | PASS (list only, nothing mixed) | `out/p2hook-preview/cues.json`, 35 cues |
| — | Riffle card-shuffle (Part 2 sheets only) | PASS | 5.33-6.19 s: Jul, Sep, Oct, Nov, Dec land on the August sheet |
| — | 3D emboss + gold / silver light-sweep | PASS | gold at 0.35 s and 4.52 s; silver at 6.07 s |
| — | 100% FREE badge pulses on each `free` window | PASS | 8.67 s, 9.51 s |
| — | Download → Edit → 4K Print flow | PASS | lit at 11.92, 12.35 and 12.59 s |
| — | Pure function of the frame; nothing static | PASS | `random()` seeds only; drift on every layer; ffmpeg freezedetect over 1 s finds nothing |
| — | 1280x720, 60 fps, 14.0 s, DRAFT mark | PASS | ffprobe: 1280x720, 60/1, 840 frames, 14.000 s |

**Contrast.** Most labels are #111114 on white, gold or #F5F5F7 (about 11-19:1), or white on #111114 (18.9:1).
The "SAVE" label is ink on an orange-gold gradient (#111114 on #FF7900 is 7.1:1). The toast is white on #16A34A (3.3:1);
that is allowed only because it is a large bold label on a shape.

## Render command

```
cd video
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell
npx remotion render src/index.ts P2HookPreview out/p2hook-preview/p2-hook_preview_720p_DRAFT_silent.mp4 \
  --props=props/p2-hook-preview.json --scale=0.6666666666666666 --concurrency=2 --crf=18 --muted
node scripts/p2-hook-cues.mjs props/p2-hook-preview.json > out/p2hook-preview/cues.json
```
The render took about 67 s on 4 CPUs. The month images are 960 x 1280 copies of `public/assets/calendars/07-12_*.jpg`,
made with PIL Lanczos into `public/assets/p2hook/months/` (a gitignored folder, like its source). Re-make them in a
fresh checkout.

## Limits, and what was not done

- **The 3D phone is CSS 3D, not a raytraced model.** The rail is a stack of 22 rounded slices with a chamfer
  gradient whose highlight sweeps with the turn. The keys are small chrome blocks. Edge-on there are no true curved
  normals and no environment reflection. It is a code-drawn phone and should not be called photographic.
- **The fingertip is a white dot, not a hand.**
- **The emboss filter softens small text** on the zoomed strip at 3-4 s (the sub-line "DIGITAL PRINTING · FLEX · DTP").
- **Not checked:** the shop name's real fit in PixelLab's `text14` (40 pt) was not tested. The size of the name on
  the sheet was chosen to match the template's lettering on the 960 px render.
- **Not run:** the audio mix (the cue list only); plp-gate.py / plp-audio-gate.py; a separate Opus reviewer pass; any
  4K render (Rule N: waiting for the owner's yes).
- **Design-skill 0b** (phonetic Telugu on screen) is overridden here by the owner's English-subtitle instruction.
  Whether that override applies to the rest of Part 2 is his call.
- **Dummy content.** The shop "Sri Lakshmi Digital Studio" and the "SL" monogram are made up. The invoice amounts
  (₹ 1,500 / 2,000 / 900 / 4,400) are illustrative, not quoted prices; the owner may want "₹ ????" instead.
- **Timing source.** The word times are syllable-mapped (±0.2 s). Every beat follows the `words` array by index, so a
  regenerated voice only needs new props and a rerun of the cue script.
