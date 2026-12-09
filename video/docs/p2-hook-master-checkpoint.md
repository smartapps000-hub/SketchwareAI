# P2HookMaster checkpoint (9 Dec 2026, Opus visual lead; uncommitted, silent, native 1920x1080 60 fps)

Files: new `src/scenes/P2HookMaster.tsx`, `scripts/p2-hook-master-check.ts`, `docs/p2-hook-master-plan.md` (mechanics table);
changed `src/data/p2HookTimes.ts` (+`masterTimes`, `masterCues`, cue kinds paper_land / grid_impact / pill), `scripts/p2-hook-cues.mjs`
(`--master`), `src/Root.tsx` (+`P2HookMaster`, 846 f). `P2HookPreview` untouched; preview cue output byte-identical (md5 checked).
Output (gitignored): `out/p2hook-master/{p2-hook_master_1080p60_silent.mp4, cues.json (38 cues), contact.png (12 frames), stills/final_f*.png}`.

Checks run (on the final MP4 unless noted):
- `npx tsc --noEmit -p .` ok; `npm run check:text` ok.
- ffprobe: h264 yuv420p 1920x1080, 60/1, 846 frames, 14.100 s, one video stream, no audio.
- Caption vs objects (analytic, every frame, scene's own camera / phone maths; plate width calibrated on f230: ink right edge 908 +
  22 px pad): min gap 16.8 px (f117) PASS. The first render failed this (sheet corner under the phase-B plate, -139 px, inherited from
  the preview's camera push): fixed by letting the vertical move lead the zoom (in) and trail it (out); re-rendered once.
- Caption contrast, every 6th frame, text vs plate: min 9.2:1 (f624) PASS (>= 7:1). Pill = white on #111114.
- Grid lit dots f430-499 (crops right of / above / below the phone): Kumkuma 5x5-5x6 px, Pasupu 4x4-5x5 px blobs = native dot
  (r 2.94); never larger. Impact frame f474 (= phone landing); 100 % crop viewed (stills/final_f466, f474).
- Shadows outside clips: f420 right of the resting sheet 147 -> 237 grey ramp vs canvas 242; f700 right of phone 182 vs canvas 237.
- Frozen holds: no two consecutive frames identical (longest identical run 0); holds are drift-alive.
- Cues: new cues (riffle start, 5 landings, grid impact, pill) on their event frames, none before; one back-to-back same file
  < 0.2 s (inherited preview pair). Contact sheet viewed: first frame = canvas + grid (invoice enters at 0.05 s), last = export dialog.

Known limits: the caption pill reserves the width of "100% free", so for ~0.35 s it shows "100%" with an empty black tail until
"free" is spoken; the phone is still finishing its spin on the impact frame (shadow narrowed); the grid crosses (every 4th node,
Part 1 Canvas) stay besides the one LivePoint crosshair; captions/object overlap is checked on rectangles, not glyph outlines; the
plate's soft 34 px glow may graze the sheet edge at rest; shop name / invoice amounts remain illustrative (owner undecided);
1080p60 is not Rule C's native 4K YouTube master. Not listened to with audio.

Render (from `video/`, ~6 min):
```
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell
npx remotion render src/index.ts P2HookMaster out/p2hook-master/p2-hook_master_1080p60_silent.mp4 --props=props/p2-hook-preview.json --concurrency=3 --crf=15 --pixel-format=yuv420p --muted
node scripts/p2-hook-cues.mjs --master props/p2-hook-preview.json
npx esbuild scripts/p2-hook-master-check.ts --bundle --platform=node --format=esm --outfile=/tmp/p2m-check.mjs && node /tmp/p2m-check.mjs
```
