# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)
Updated: 5 Dec 2026 (fourth session part), branch `ccr-02355d3d-3bedst`.

## State
- Teaser v2.1.8 (35 s) + Jai Hind sting built earlier; film clips OFF (`MEMES[].file` null); lean workflow live; Sonnet default.
- PixelLab calendar tutorial Part 1 (Jan-Jun): **picture-lock gate only**. Plan: `docs/pixellab-tutorial-5050-plan.md` (50/50 voice math, 14 scenes,
  acoustic match chain, face-cam method + limits, caption rule). Boards in `src/scenes/PlpBoards.tsx` (`npx remotion still PlpBoards out.png --props='{"board":"editions|phone|layers|password|fourk"}'`),
  hook `PlpHook`. Contact sheet `out/boards/boards_sheet.png` (git-ignored). A/B voice files `out/voice/voice_match_{BEFORE,AFTER}.wav`.
- Zips (in `out/`, git-ignored): Part 1 `AiTechApp_2027_Calendars_Jan-Jun_PLP.zip` password `AiTechApp2027`; Part 2 `AiTechApp_2027_Calendars_Jul-Dec_PLP.zip`
  password `AiTechApp2027Jul`. Always state filename + password in the chat when a zip is set up.
- `scripts/plp-render.py --group {base,art,header,grid,panel,shop,footer}` renders one editable layer group transparent (feeds the `layers` board).
- Private repo `Telugu-voice-apk` (branch `video-project-sources`, 97a6cd3): logos stored (Green 72 px, Original, border alternative, Anu Fonts Quick).

## Decisions (owner)
- 50/50 voice blend (his screen voice: ZArchiver, open PixelLab, Open vs Open and add, layers; AI Studio voice: hook, features, 4K + PicsArt, passwords, aitechapp.in guide, CTA);
  do not shorten; both voices matched (-14 LUFS / -1 dBTP). No face-cam. Caption = measured reference style + no-duplicate rule. Master only after "I'm ready".

## Waiting for the owner
1. 50/50 target (A 9:48 / B 6:40 / C keep 69/31); AI Studio script text; ZArchiver clip; PicsArt logo; larger Green PixelLab logo; approve the five boards + hook.

## Not built
- The tutorial edit, blur transition, icon spheres, dashed cursor path, hook sound, Chitti rig, 9:16 cut, face-cam removal on dynamic UI frames.

## Commands
- `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`, `add_repo smartapps000-hub/Telugu-voice-apk`, `bash scripts/fetch-sources.sh`.
- Calendar: `python3 scripts/plp-render.py <file.plp> out.png --scale 2`; hook: `npx remotion still PlpHook --frame=150 out/hook/f150.png`.
