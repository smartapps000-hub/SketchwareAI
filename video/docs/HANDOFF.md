# Handoff (overwrite at the end of every session; 25 lines at most; rules in docs/lean-workflow.md)

Updated: 5 Dec 2026, branch `ccr-02355d3d-3bedst`, last picture/advert commit 4a1f80f.

## State
- Teaser v2.1.8 (35 s) + 1.8 s "Jai Hind, Jai Bharat" sting: picture built, type-checked, text-checked.
- Approval pieces rendered (10 s sample with sound, 6-frame storyboard, 0.4 s audit sheet): `bash scripts/sample.sh`.
- Sting rebuilt to the skill's spec, locked to the owner's `jaihind_sting.wav`: strike 1 at 0.30 s, strike 2 at 1.05 s,
  hard cut at 1.55 s (checked frame-exact). Thumbnails A / B / C rendered (`Thumbnail` composition).
- Advert copy, titles, tags, test plan, risks: `docs/advert-pack.md`.
- Token-saving workflow set up: `docs/lean-workflow.md`, `scripts/marker.mjs`, `scripts/preview.sh`.

## Decisions
- The advert IS the v2.1.8 teaser; no second video. Thumbnail look: Channel Impact v2, phonetic English letters only.
- Full master only after the owner approves the sample and says "I'm ready" (`STING=1 ./render.sh`).

## Next step (one)
- Wait for the owner: (1) film-clip copyright choice ("First shot" / "Thanks darling"), (2) which thumbnail goes first,
  (3) "I'm ready" for the master.

## Not built
- 9:16 cut, Chitti rig (finale 27.5 s), real voice / music (stand-ins play), in-app promotion (needs a public video URL
  in `config/app-control.json` and the owner's word).

## Commands
- Cloud session: `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell`, `cd video && npm ci`,
  `add_repo smartapps000-hub/Telugu-voice-apk` then `bash scripts/fetch-sources.sh` (memes are git-ignored).
- Look at one beat: `node scripts/marker.mjs list`, `node scripts/marker.mjs MARKER_LOCKUP --around 0.2`.
- Picture checkpoint: `bash scripts/preview.sh`.

## Tokens
- Meter total at hand-off: not tracked this session (no /tokens here).
