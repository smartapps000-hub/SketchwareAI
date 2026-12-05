# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)

Updated: 5 Dec 2026 (second session part), branch `ccr-02355d3d-3bedst`.

## State
- Teaser v2.1.8 (35 s) + 1.8 s Jai Hind sting: picture built, checked. Thumbnails A / B / C rendered. Advert copy: `docs/advert-pack.md`.
- Lean workflow live: `docs/lean-workflow.md`, `scripts/marker.mjs`, `scripts/preview.sh`; Sonnet default in `.claude/settings.json`;
  agents `.claude/agents/quick-check.md` (Haiku) and `hard-debug.md` (Opus).
- Film clips are OFF (`MEMES[].file` = null): First shot 15.2 s and Thanks darling 27.5 s keep their beats; Act 03 ring uses the music.
  Stills at both beats render (checked, `out/marker_nomemes/`).
- NEW video task: owner's PixelLab calendar tutorial (raw 7:15 screen recording, Drive link in private `sources/links.md`).
  Analysed (not edited): `docs/pixellab-tutorial-analysis.md`; pattern in the design skill `references/screen-recording-tutorial-edit.md`.

## Decisions (owner)
- No third-party film clips; own motion graphics, UI, Chitti only. CLAUDE.md release history stays as is. Sonnet default.
- Master render NOT approved: picture lock first, then "I'm ready".

## Waiting for the owner (nothing below is started)
1. Clean **PixelLab** and **PicsArt** logo PNGs: PicsArt is in none of the files received; PixelLab only as a ~100 px icon in the recording.
2. What `Generated_Audio_December_05_2026_-_2_56AM.wav` (149 s) is; whether to keep the burned-in face-cam; transcript source for captions
   (his script, or OK to use a transcription service).
3. Approve the edit plan (analysis section 5) before any build; where the PixelLab edit lives (new composition in `video/`).

## Not built
- Tutorial edit, 9:16 cut, Chitti rig, real voice / music, in-app promotion (needs a public video URL + the owner's word).

## Commands
- Cloud: `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`, `add_repo smartapps000-hub/Telugu-voice-apk`,
  `bash scripts/fetch-sources.sh`. Beats: `node scripts/marker.mjs list`. Picture sheet: `bash scripts/preview.sh`.
- Raw recording (private): download the Drive file named in `sources/links.md`, `ffprobe` it, conform to 60 fps CFR before any edit.

## Tokens
- Not tracked (no /tokens in this environment).
