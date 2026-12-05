# Sketchware AI master video engine (Remotion)

The v2.1.8 teaser as code: 35 s, 1920×1080, 60 fps (2,100 frames), built from the owner's 4-page
"Master Video Engine - Reference Archive" PDF. Remotion **4.0.548**; every package pinned to an exact
version (`package.json`).

## Run it

| What | Command |
|---|---|
| Live preview in the browser | `npm ci` then `npm run studio` |
| Approval pieces (10 s half-res sample with sound, storyboard, 0.4 s audit sheet) | `bash scripts/sample.sh` |
| **Full master on a Windows PC** | double-click `render_pc.bat` (needs Node.js 18+; Remotion fetches its own Chrome and ships ffmpeg; `set STING=1` / `set SHORTS=1` first for the options) |
| Thumbnails (1280 x 720 JPEG, concepts A / B / C) | `npx remotion still Thumbnail out/thumb_A.jpg --image-format=jpeg --jpeg-quality=92 --props='{"variant":"A"}'` (`src/Thumbnails.tsx`) |
| Full master on Linux / macOS / a cloud session | `./render.sh` (`REMOTION_BROWSER=<chrome>` optional, `SHORTS=1` adds 9:16, `STING=1` adds the 1.8 s "Jai Hind, Jai Bharat" sting: 2,208 frames instead of 2,100) |

The full render writes `out/Sketchware_AI_v2.1.8_teaser_master.mp4` (libx264 crf 15, yuv420p BT.709,
AAC 320 kb/s, +faststart, −14 LUFS / −1 dBTP) and `out/sfx-only.wav` (SFX stem). The owner's rule:
the full master is rendered only after he approves the sample and says "I'm ready".

## Where things live

- `src/data/videoData.ts`: the single source of truth: act timings, every on-screen word (phonetic Telugu
  in English letters; `npm run check:text` fails on any Telugu script), every sound cue with its dB,
  meme triggers, asset slots, render props. Change timings or words here, never in the scenes.
- `src/engine/`: `motion.ts` (closed-form springs in Hz / damping ratio: heavy f 1.05 ζ 0.62, UI f 2.3
  ζ 0.44), `tokens.ts` (colours, fonts, scale contrast), `Kinetic.tsx` (captions: rise from blur, 18%
  upcoming words snap on the syllable, reveal bars), `Canvas.tsx` (#F5F5F7 studio, masked 56 px grid,
  brand corner marks: Sketchware AI tile and AiTechApp emblem, watermark, grain), `App.tsx` (the app icon, phone, Home screen, code / blocks / build
  cards), `Objects.tsx` (laptop, PC, knife), `Badges.tsx` (crown, check), `Mascot.tsx` (slot).
- `src/scenes/Act01-04.tsx`, `Sting.tsx`: each a pure function of absolute time `t`.
  The sting (`STING` + `STING_CUES` in `videoData.ts`) is locked to the owner's recording: the last lockup frame holds
  0-0.30 s, strike 1 at 0.30 s, strike 2 at 1.05 s, hold, hard cut to black at 1.55 s with the tak click; sound tails
  are trimmed to the cut (`Cue.fadeOut`, `to`). `docs/advert-pack.md` holds the advert's plan, copy and thumbnails.
- `src/Teaser.tsx`: picks the act and lays out the audio (dB → gain, strategic silences 5.0-5.4 s and
  27.0-27.4 s gate music and SFX, stems). `src/Storyboard.tsx`: contact sheets from the same scenes.
- `scripts/finish.mjs`: loudness finish (gain + look-ahead true-peak limiter in Node, 4x interpolated
  peaks, measured with ffmpeg's EBU R128 scanner until within 0.3 LU, true peak of the final file
  checked; up to 12 passes).
- `scripts/make_audio.py`: rebuilds the synthesized SFX, the stand-in BGM, the voice cut and the grain tile.
- Corner marks: the Sketchware AI launcher tile (top-right) and the AiTechApp emblem (bottom-left),
  never the reference's starburst (it reads as Claude's logo). Prop `corners`: `"logos"` (default,
  real colours) or `"mono"` (both in the theme orange). A mark fades while a caption uses its corner
  and is hidden while the same logo is the hero (Act 03 icon, Act 04 emblem).
- `props/*.json`: `sfx-stem`, `with-sting` (adds the 1.8 s "Jai Hind, Jai Bharat" sting),
  `sfx-stem-sting` (the stem at the sting length), `review` (mascot outline + safe areas), `audit-10s`.
  Use with `--props=props/<name>.json`.

## Fresh session: private sources

The owner's original sources (Drive SFX library, AE files, PDFs, the 79 Telugu meme clips, reference
clips, the unlicensed Blacklist zip) are in the private repository `smartapps000-hub/Telugu-voice-apk`,
branch `video-project-sources`; `sources/links.md` there lists every original URL with its status.
In a new session: attach that repository (`add_repo`), then `bash video/scripts/fetch-sources.sh`. It
clones the branch next to this checkout (single branch, depth 1), copies the memes into
`public/assets/sfx/telugu-memes/` (checked against `meme-catalog.json`) and links the SFX library as
`sources-sfx/` and the reference clips as `references/` (all ignored). Copy only the SFX a cue uses into
`public/assets/sfx/pack/`.

Working lean (fresh session per video, model routing, markers, visual-first gates): `docs/lean-workflow.md`; the
last session's state: `docs/HANDOFF.md`; tools `scripts/marker.mjs` (stills of one named beat) and `scripts/preview.sh`
(picture-only contact sheet). Scene-by-scene spec of the v2.1.8 teaser: `docs/teaser-blueprint.md`. Reference study of an InsiderForce-style explainer (layers, measured motion, 16:9 rule): `docs/reference-insiderforce-agentvolt.md`; PixelLab tutorial: `docs/pixellab-tutorial-analysis.md`; `scripts/plp-render.py` draws a PixelLab `.plp`; composition `PlpHook` (picture-only hook with the owner's calendars, `public/assets/calendars/` from `fetch-sources.sh`). Rules: `docs/styleguide.md` (canvas, type, motion, sound, markers, checkpoints) and
`.claude/skills/design-skill/references/real-human-editing.md` (the 18 modules). Motion helpers:
`src/utils/springs.ts`. Chitti: `.claude/skills/character-animator/SKILL.md`.

## Slots

| Slot | State | Then set |
|---|---|---|
| Mascot Chitti | `public/assets/chitti-mascot.png` (tracked, the owner's artwork) | `SLOTS.mascot = CHITTI.image` once the rig draws him |
| Meme clips | `public/assets/sfx/telugu-memes/` (ignored; `fetch-sources.sh`) | `MEMES[i].file` (First shot, Thanks darling: **null since 5 Dec, clips off**) |
| Real BGM track | not received | `MUSIC.src` (the synth stand-in plays now) |
| Voice for "Mari ela?" and the Act 02 lines | not received | new `voice` cues in `CUES` |

## Stand-ins and licences

- Voice "Laptop ledu ... PC ledu": cut from the owner's own TTS file `teaser_v218_s1.wav`.
- BGM: synthesized stand-in (120 BPM, A minor, owned). SFX: synthesized, some layered with four short
  `rm-*.wav` recordings from remotion.media (whoosh, whip, mouse-click, switch), each marked
  "Creative Commons 0" there, no attribution needed. remotion.media's `ding` has no free licence, so it
  is not used: the chime is synthesized.
- Fonts: Open Sauce One, Anton, Archivo Black, Fraunces, Plus Jakarta Sans, Space Grotesk, JetBrains Mono,
  all OFL-1.1 (`public/fonts/OFL-*.txt`, npm `@fontsource/*@5.3.0`). Blacklist is retired (no licence).
- Channel logo: the owner's (`assets/channel-brand/images`). Knife, laptop, PC, phone and icons: vector
  art drawn in code.
- Remotion licence: free for individuals and companies of up to 3 people (remotion.dev/license).

## Checked in the advert session (5 Dec 2026)

Cloud session, `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, sources fetched (79/79 memes match the
catalog). `check:text` and `tsc --noEmit` clean. `scripts/sample.sh` end to end in 70 s: 10 s sample 960 x 540,
60 fps, h264 yuv420p BT.709 limited, finish scan -14.19 LUFS / -1.43 dBTP (ffmpeg `ebur128` reads this clip 0.8 LU
higher), silence 5.00-5.49 s; storyboard and audit sheet rendered on the 5 Dec colours. Sting rebuilt and rendered
(frames 2040-2207 with sound): strike 1 on the voice onset frame, hard cut black from exactly 36.550 s, audio silent
after the tak click. Thumbnails A / B / C rendered (126 / 102 / 131 KB). The full 35 s master, the 9:16 cut and the
Chitti rig are still not built.

## Checked in this session

`tsc --noEmit` clean; `check:text` clean; 10 s sample rendered at half resolution: −14.2 LUFS,
−1.18 dBTP, silence measured 5.00-5.49 s, video yuv420p BT.709 60 fps; storyboard and audit sheets
in `previews/`. Audio-only pre-flight of all 35 s (no picture): every cue loads, silences measured
5.00-5.48 s and 26.97-27.40 s, finished −14.23 LUFS / −1.40 dBTP (WAV), −14.25 LUFS / −1.30 dBTP
after AAC 320k. The raw mix is −19 LUFS, so the finish adds about 8.5 dB and the limiter takes up to
about 10 dB off the loudest hits (knife, bass, sub impact); if they sound flat, lower those cues' dB
in `videoData.ts`. Compositions measured 2,100 frames, and 2,208 with the sting. The full 35 s master
and the 9:16 version have **not** been rendered yet. The 9:16
`Shorts` composition frames the 16:9 picture on a vertical canvas; it is not a reframed edit.
