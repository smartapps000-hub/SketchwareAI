# p2-hook (0:00-0:14.1) visual audit, second rebuild of 9 Dec 2026

DRAFT, silent, 720p. Files: `src/scenes/P2HookPreview.tsx`, `src/data/p2HookTimes.ts` (timing + SFX cues, pure data),
`src/engine/Phone3D.tsx`, `src/engine/HandDrawn.tsx`, `src/Root.tsx` (846 frames), `scripts/p2-hook-cues.mjs`.
Output (not tracked): `out/p2hook-preview/` (`p2-hook_preview_720p_DRAFT_silent.mp4`, `contact.png`, `cues.json`, `stills/`).

## Step 0: root cause of the owner's warning

The first rebuild fixed the background but broke four of his rules:

- **Phone.** `Phone3D` drew a 10 px black bezel plus a punch-hole camera, and the old `PhoneScreen` painted its own status bar
  and a 64 px bottom bar, which read as a notch and a thick chin. Nobody checked the phone against "bezel-less, no cutout".
- **Screen.** The phone showed an invented editor (title bar, SAVE pill, "Text / Shape / Image / Layers" tiles, a green
  "Saved · 4K PNG" toast) round a calendar JPG. None of that is PixelLab. The owner's real screenshots were never used.
- **Captions.** English subtitles from a hand-made word map, although the owner wants his own Tanglish line. The props had also
  moved to 33 Tanglish words while the code still indexed the old 30-word list, so beats and captions were off by up to 3 words.
- **Contrast.** `RefCaption` starts each word grey (#7C7C80) and small, so a word spoken on the frame (e.g. at 7.6 s) was faint.

## Requirement table (times on this render)

| Owner requirement | Where in the code | How verified | Result |
|---|---|---|---|
| Bezel-less flagship phone: no notch, no island, no chin, uniform micro-bezel, titanium frame, keys L (action, vol) + R (power), glass sheen, layered shadows, no logo | `Phone3D.tsx` (`PHONE_FRAME` 3 + `PHONE_BEZEL` 6 px on all four sides, no cutout element) | stills 7.6 / 8.4 / 12.5 / 13.6 s and contact sheet | met; coded CSS-3D render, not a photograph |
| Real PixelLab screen, undistorted | `PhoneScreen` + `SHOTS` (02 layers panel, then 03 save menu after the "ela" flip, then 06 export png/ultra after the tap) | screen box = 404 x 754.1 px = exactly 1080 : 2016, `objectFit: cover` | full-bleed, no crop, no stretch; only the rounded screen corners clip a few corner pixels |
| PixelLab icon in the tool badge; "AiTechApp" bottom-left; no Sketchware icon | `ToolBadge` (pixellab_original_logo.png, top-right), `Lockup` (aitechapp_emblem_clean.png + "AiTechApp"), `StudioCanvas marks={{sketch:0, aitech:0}}` | grep: no `sketchware_ai_icon`, `aitechapp_logo`, `AppIcon`, `OrangeTile` in the scene / engine files used; stills | met |
| Only the owner's Tanglish words, 2 lines max, safe margins, not over phone / sheet | `capFor` reads `props.words[i].w` per `PHASES`; width limit 770 px while the sheet is on screen, 900 px with the phone | contact sheet (12 frames) | met; words 0-32 shown verbatim; F line is 2 lines at 42-46 px |
| Every caption word dark, >= 7:1, no ghosting | `CapWord`: hidden until spoken, then #111114 at opacity 1 from its first frame, scale pop 0.84 -> 1 | pixel luminance in the 720p frames | 7.6 s: 17.9:1 (#111114 on the light plate); 0.5 s and 12.5 s: 18.1:1 |
| "DESIGNER FEE · INVOICE", "WAIT · PAY" >= 7:1 | `darkChip` (white on #111114) | 0.5 s and 1.5 s frames | 19.1:1 and 19.2:1 |
| Keep grid, live point, name/logo morph onto the strip, edge-spin, flips, loop oval, white arrow, riffle, hit-stops, SFX list, free pulses | unchanged code paths; timing re-mapped to the 33 words in `hookTimes` | contact sheet; `cues.json` (35 cues) | name lands 2.52 s, logo 3.74 s, riffle 5.23-5.87 s, spin 7.40 s, flip 10.40 s, arrow 12.10 s, tap on "save as image" 12.99 s, free pulses 9.01 / 9.70 s |
| Length covers the audio | `P2_HOOK_FRAMES = 846` | ffprobe | 1280x720, 60/1, 846 frames, 14.100 s |

## Render command

```
cd video
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell
npx remotion render src/index.ts P2HookPreview out/p2hook-preview/p2-hook_preview_720p_DRAFT_silent.mp4 \
  --props=props/p2-hook-preview.json --scale=0.6666666666666666 --concurrency=2 --crf=18 --muted
node scripts/p2-hook-cues.mjs props/p2-hook-preview.json > out/p2hook-preview/cues.json
```
About 75 s on this machine. `npm run typecheck` and `npm run check:text` pass. The month images in `public/assets/p2hook/months/`
are gitignored copies (960 x 1280, PIL Lanczos of `public/assets/calendars/07-12_*.jpg`).

## Known limits

- The phone is a coded CSS-3D render (stacked rounded slices for the rail), not a photograph or a raytraced model.
- Word times are syllable-nucleus estimates, about +-0.2 s per word, not forced alignment.
- Nobody has listened to the picture with the voice: the render is silent and the SFX are a cue list only.
- The real screenshots carry the owner's own PixelLab sticker "AI Tech Apps YOUTUBE" (top-left of the app bar) and show the
  June 2027 sheet (Part 1). Both are left as they are (no repainting); whether to use them in a Part 2 hook is his call.
- The fingertip is a white dot, not a hand. Shop "Sri Lakshmi Digital Studio", "SL" and the invoice amounts are illustrative.
