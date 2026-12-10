# Part 2 (2027 Telugu Calendar, Jul-Dec): master plan (Opus, 10 Dec 2026)

Scope: the whole Part 2 video, beat by beat, with who builds each piece so nothing is done twice (3-tier routing,
`.claude/skills/aitechapp-universal.md` section 2). Voice is approved (Charon v3 takes, `props/p2-captions-v4.json` = word times on
the master clock). Rule N: only the 30 s preview (0:00-0:30, `P2Preview30`, 1080p60 DRAFT, silent) is rendered now; nothing else
until the owner says so.

## Clock (master seconds, from `p2-captions-v4.json` `timeline`)
- Beat 1 hook 0.02-15.83 (voice time = master time); breath to 16.10.
- Beat 2 face clip 16.10-19.55 (`assets/brand/face-intro-welcome-clean.mp4`, 207 frames, his own voice).
- Beats 3-10: master = voice + 3.376 s (`ms` / `me` in the JSON). Beat 3 starts 19.77; the preview cuts the voice after "undi," (29.476).

## Beat table (picture source, scene file, builder)

| # | Beat (master s) | Picture | Scene file | Builder | State |
|---|---|---|---|---|---|
| 1 | p2-hook 0-15.83 | invoice -> watch-it-all bar -> shop name + logo print on the real Aug sheet -> 2027 + real Jul-Dec sheet riffle -> zero-notch silver phone with his PixelLab recordings (A05, A06) -> real save-menu / export stills | `src/scenes/P2Preview30.tsx` (`Hook30`, forked from `P2HookMaster` v2) | Opus | **built in this preview** |
| 2 | face 16.10-19.55 | his face clip, full frame, hard cuts, clip audio muted in the picture | `P2Preview30.tsx` (`FaceClip`) | Opus | **built in this preview** |
| 3 | p2-context-hook 19.77-39.15 | PART 2 · JUL-DEC title, six real month sheets fan in on their month words, PART 1 · JAN-JUN paper card (real Jan-Jun sheets) with a drawn video-card motif, comment bubble for the guess-and-comment ask | `P2Preview30.tsx` (`Context3`) | Opus | **first 9.7 s built (to "undi,")**; the rest (guess / comment / top 3 credits / "Ika continue to topic") waits for the master |
| 4 | p2-showcase | Universal sheet, gold emboss frames, four community variants (shop / temple / church / Islamic) as real sheets | new `P2Showcase.tsx` | Opus | waits |
| 5 | p2-pw1 | password card 2A (halves from `--props` at render time, PLACEHOLDER chip without) | `PwP2` (exists) | Opus | waits; password never in src |
| 6 | p2-edit-base | his recordings A05-A12 / B01-B11 on the phone; sizes 40 / 25 and logo 130x84 | new `P2EditBase.tsx` | Opus | **blocked**: size 40 / 25 + Center align and logo unhide clips are MISSING (asset request section F) |
| 7 | p2-pw2 | password card 2B | `PwP2` | Opus | waits |
| 8 | p2-edit-communities | Christian (December) and Muslim (August) edits animated from the real `.plp` text layers | new `P2Communities.tsx` | data: Sonnet (layer text + positions from the `.plp`, JSON only); picture: Opus | waits |
| 9 | p2-download-mid + commercial | download link card, credit / no-resale rule badges (kumkum `#A60913` text) | new `P2Download.tsx` | Opus | waits |
| 10 | p2-ending | the guess answer, top-3 credit promise, next video | new `P2Ending.tsx` | Opus | waits |
| 11 | p2-outro | his own outro recording + Jai Hind sting | existing outro | Opus (picture), his audio | waits |

## Who does what (no rework)
- **Opus**: all scene choreography above, the 3D zero-notch silver phone and its background-merged shimmer, caption layout, timing
  maps in `src/data/*`, the colour gate, every render (this preview, the 4K master later). Opus checks any Sonnet output that feeds a
  picture before it is used.
- **Sonnet (high effort)**: caption / timestamp sync (DONE for beats 1, 3-10: `props/p2-captions-v4.json`); extracting the Christian /
  Muslim `.plp` text layers into JSON for beat 8 (strings, layer ids, positions only; no layout code); docs and HANDOFF; the audio mux of
  this preview with `p2-hook-sfx-real.py --cues` and the level checks. Never Remotion layout, never a render.
- **Haiku**: ffprobe / LUFS readouts, JSON validation, `tsc`, `secret-scan.sh`, `pw-tool.py check`.

## This preview (P2Preview30, 1800 frames, 1920x1080, 60 fps, silent)
- Built: beat 1 on the new 41 caption words (7 phrases A-G), the breath, beat 2, beat 3 up to "undi," (cleared by 29.9 s, last
  0.1 s clean stage).
- Fixed from the unverified v2 run (`out/p2hook-master/color_gate_v2.txt`): turmeric ripple keylines (2 FAILs at f600 / f790: the ring
  thinned its keyline to nothing on light surfaces) now keep a constant 2.5 px ink keyline; recording crop = the documented content
  rect y72-1148; old 33-word timing map replaced by `src/data/p2Preview30Times.ts` (reads the JSON, no hand times).
- Outputs: `out/p2preview30/` (mp4, contact.png, storyboard6.png, color_gate.txt, cues.json); checkpoint
  `docs/p2-preview-30s-checkpoint.md`.

## Waits for the full master (not in this preview)
Beats 3 (from "adentanedi") to 11 pictures, both password cards, the Christian / Muslim edits, the outro, the size 40 / 25 + logo
clips from the owner, the 4K render (Rule C), the final audio mix.
