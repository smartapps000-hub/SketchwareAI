# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)
Updated: 5 Dec 2026 (fifth session part), branch `ccr-02355d3d-3bedst`.

## State
- Teaser v2.1.8 (35 s) + Jai Hind sting built earlier; film clips OFF (`MEMES[].file` null); lean workflow live; Sonnet default.
- PixelLab calendar tutorial Part 1 (Jan-Jun): **picture lock + 10 s sample sent, waiting for the owner**. Plan: `docs/pixellab-tutorial-5050-plan.md` (Option A ~9:48, structure, voice chain v2,
  alignment, face grade, open items). Extra AI script (368 words, 12 blocks): `docs/pixellab-ai-extra-script-te.md`.
- Code: boards `src/scenes/PlpBoards.tsx` (`npx remotion still PlpBoards out.png --props='{"board":"editions|phone|layers|layersArrow|password|fourk"}'`), hook `PlpHook`, sample `PlpSample`
  (`npx remotion render PlpSample out/sample/PlpSample_10s_half.mp4 --scale=0.5`; needs `public/assets/tutorial/sample_hook_voice.wav` + `public/assets/calendars/01-06_*.jpg`, both git-ignored).
- Voice: `scripts/voice-chain.py` (denoise + de-reverb + midpoint LTAS fit + shared room bed, -14 LUFS); venv deps noisereduce, nara-wpe, pyloudnorm, soundfile, scipy, ffmpeg rubberband.
  Alignment: torchaudio MMS_FA + uroman (rebuild from the supplied Telugu text). Face grade: `scripts/face-grade.py`.
- Zips (in `out/`, git-ignored): `AiTechApp_2027_Calendars_Jan-Jun_PLP.zip`, `AiTechApp_2027_Calendars_Jul-Dec_PLP.zip`; passwords only in the private `links.md` and the chat.
- Private repo `Telugu-voice-apk` (branch `video-project-sources`): logos, links.md, PicsArt logo (5 Dec).

## Decisions (owner)
- 50/50 voice blend, Option A; "50 likes" line never near the hook (plan section 3); sparkle bullets (rule 0c exception); face grade ~10 %; master only after "I'm ready".

## Waiting for the owner
1. Listen to the A/B voice files + the 10 s sample; password scheme (four spoken parts vs whole passwords); timestamp of the "50 likes" line; face visible or not; ZArchiver look.

## Not built
- Full edit, intro, icon spheres, dashed cursor path, hook sound design, Chitti rig, ZArchiver / edit walkthroughs, 9:16 cut, per-frame face tracking.

## Commands
- `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`, `add_repo smartapps000-hub/Telugu-voice-apk`, `bash scripts/fetch-sources.sh`.
