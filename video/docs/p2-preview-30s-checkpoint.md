# P2Preview30: checkpoint (Opus, 10 Dec 2026)

Part 2 preview 0:00-0:30.000, composition `P2Preview30` (`src/scenes/P2Preview30.tsx`, timing `src/data/p2Preview30Times.ts`),
1800 frames, native 1920x1080, 60 fps, SILENT (the voice + SFX are muxed separately). Plan: `docs/p2-master-plan.md`.
DRAFT preview (Rule C: the YouTube master is native 4K later; Rule N: nothing else was rendered).

## Outputs (git-ignored, `video/out/p2preview30/`)
- `p2-preview-30s_silent_1080p60.mp4`: h264 yuv420p, 1920x1080, 60/1, 1800 frames counted by ffprobe, 30.000 s, no audio stream.
- `contact.png` (12 stills every 2.5 s, time labels only), `storyboard6.png` (2.67 / 6.67 / 8.67 / 15.00 / 18.33 / 27.08 s).
- `color_gate.txt` / `.json` + `color_gate_manifest.json` + `gate/` (13 frames from the final file): **38 PASS, 0 WARN, 0 FAIL**.
- `cues.json`: 70 cues, schema of `out/p2hook-master/cues_v2.json` (`node scripts/p2-preview30-cues.mjs`); every cue on or after the frame
  its motion starts, all >= 9 dB under the voice, none on the face clip (16.10-19.55), every file present in `public/assets/p2hook/sfx/`.
  Mix: `python3 scripts/p2-hook-sfx-real.py --voice <30 s voice stem> --cues out/p2preview30/cues.json --sfx-dir public/assets/p2hook/sfx --out <mix.wav> --video out/p2preview30/p2-preview-30s_silent_1080p60.mp4 --mux <out.mp4>`.

## What each part does
- 0.00-15.83 hook (41 caption words in 7 phrases, word by word on `ms` of `props/p2-captions-v4.json`, asserted equal to the owner's line):
  A invoice (Rs ????, PLP file row underlined on "PLP", kumkum strike-through on "kavala?"); B "WATCH TILL THE END" bar 0 -> 100 % from
  "video" to "chudandi!"; C camera push, shop name + logo print on the real August sheet, template line faded first; D 2027 callouts,
  month chips, real Jul / Sep-Dec sheets riffle onto the stack from "Premium", gold then silver sweep; E zero-notch silver phone spins in,
  his recording A05 (221241 from 0:42.3, 4x) on the screen, one-shot grid impact on the landing; F "100% free" black pill, PLP / 4K PNG /
  Rs 0 callouts, recording B02 (222020 from 0:24.0, 4x) with a turmeric tap + drag; G 360 flip to the real save-menu still, Download /
  Edit / 4K Print steps lit on "simple shortcut steps", dashed loop arrow, tap on "save as image", real export still. Hold to 16.10.
- 16.10-19.55 his face clip (`face-intro-welcome-clean.mp4` staged in `public/assets/p2prev/`), 207 frames full frame, hard cuts, muted.
- 19.55-30.00 beat 3 to "undi,": PART 2 title (kumkum ring round the "2" on "rendo", pill on "rendo bhagam."), six real Jul-Dec sheets fan
  from a pile into a 3x2 grid (Jul on "July" ... Dec on "December"), "6 MONTHS" callout on "aaru"; PART 1 paper card with a drawn
  video-card motif (16:9 frame, the real Jan-Jun sheets appearing from "January" to "June", play glyph, info dot that pulses on "video
  card" with a terracotta pointer); "ONE MORE IMPORTANT THING" + comment bubble ("?" and skeleton lines, kumkum "!" badge on "important");
  everything clears 29.53-29.88, the caption plate leaves at 29.78, the last frames are the clean stage with the lockup and the tool badge.

## Verified
- `npx tsc --noEmit -p .` clean; `npm run check:text` OK (no Telugu script in src).
- Stills every 1.5 s (`out/p2preview30/stills/`) read before the render; two layout faults fixed then (grid touching the PART 2 title;
  ghost caption word for ~3 frames from a fading plate: plates now cut hard, so caption ink is full from its first frame).
- After the render: contact sheet read; an empty caption plate on frame 0 and an orange-red strike (`#E8431C`, inherited from v2)
  fixed and chunk 0 re-rendered; final file re-probed (1800 f).
- Audit of the unverified v2 hook (`out/p2hook-master/color_gate_v2.txt`): its 2 keyline FAILs were real (the ring thinned its ink keyline
  to nothing); the ripple keyline is now constant 3 px both sides of the ring: 51 % / 42 % ink in the gate. The wide phone-screen box still
  "fails" because the sheets and PixelLab thumbnails carry their own golds: the gate uses tight ripple boxes (documented in `color_gate.txt`).
- Recording crop = documented content rect y 72-1148; only windows A05 and A06-A09 / B02 used, sped up only; B12 untouched.

## Weak spots (honest)
- Nobody has listened: picture timing follows the forced-alignment word times (+-0.05-0.1 s); sync with the real mix is unverified.
- The save-menu and export stills are Part 1's real screenshots and show the JUNE 2027 sheet inside the phone at 13.4-16.1 s (no Part 2
  still of that menu exists). A Part 2 recording of Save as image would replace them.
- The hook's phrase B ("watch it fully") is a drawn progress bar, a generic motif; phrase E ("mee mobile lone") lasts 0.66 s, so the phone's
  spin starts before the words and lands after them.
- The "PART 1" card says "LINK IN THE VIDEO CARD": true only once the owner adds that card in Studio (Rule G).
- Face clip: his own picture as delivered (soft vignette baked in); his gaze starts downward in the first frames of the clip.
- Grid dots and the "aitechapp.in" footer text are faint by design; captions are the only text checked at 7:1 per frame by the gate boxes.
- Sound feel, the mute test with an audience and the 4K look cannot be judged here.

## Render
`bundle` once, then 3 chunks of 600 frames: `npx remotion render <bundle> P2Preview30 out/p2preview30/chunkN.mp4 --frames=A-B --concurrency=4
--muted --codec=h264 --crf=16 --pixel-format=yuv420p` (REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell), joined with ffmpeg concat
(`-c copy`). About 5 min for all three chunks on 4 CPUs (chunk 0 re-rendered twice, about 1.5 min each).
