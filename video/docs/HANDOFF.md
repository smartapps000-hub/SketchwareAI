# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)
Updated: 5 Dec 2026 (third session part), branch `ccr-02355d3d-3bedst`.

## State
- Teaser v2.1.8 (35 s) + 1.8 s Jai Hind sting: picture built, checked. Thumbnails A / B / C. Advert copy: `docs/advert-pack.md`. Film clips OFF (`MEMES[].file` null).
- Lean workflow live (`docs/lean-workflow.md`, `marker.mjs`, `preview.sh`); Sonnet default; agents `quick-check` (Haiku), `hard-debug` (Opus).
- PixelLab calendar tutorial: raw recording analysed (`docs/pixellab-tutorial-analysis.md`); NOT edited. 12 owner calendars (PLP) rendered at 2880 x 3840 with
  `scripts/plp-render.py`, stored in the private repo (`sources/pixellab-calendars/`). Jan-Jun password zip delivered (password in private `links.md`).
- Reference study of the owner's "real human editing" clip (InsiderForce / AgentVolt style): `docs/reference-insiderforce-agentvolt.md` + design-skill
  `references/insiderforce-layer-breakdown.md`. First 16:9 scene from it: composition `PlpHook` (8 s, picture only, placeholder words, no sound).

## Decisions (owner)
- No third-party film clips; own motion graphics, UI, Chitti only. CLAUDE.md release history stays. Sonnet default. Master NOT approved (picture lock first, then "I'm ready").

## Waiting for the owner
1. Caption style: measured reference (word appears on speech, grey, low, settles in 0.5 s: `RefCaption`) vs the teaser's 18 % upcoming words. Approve the `PlpHook` picture.
2. PixelLab and PicsArt logo PNGs (PicsArt is in no file received); `Generated_Audio_...wav` purpose; face-cam keep or not; transcript source; approve the edit plan.
3. Whether a July-December zip (own password) is wanted.

## Not built
- Tutorial edit, 9:16 cut, Chitti rig, voice / music / sound for the hook, blur transition, icon spheres, node diagram, dashed cursor path objects.

## Commands
- `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`, `add_repo smartapps000-hub/Telugu-voice-apk`, `bash scripts/fetch-sources.sh`.
- Hook still: `npx remotion still PlpHook --frame=150 out/hook/f150.png`. Calendar: `python3 scripts/plp-render.py <file.plp> out.png --scale 2`.
