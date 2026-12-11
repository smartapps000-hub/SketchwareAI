# Shorts permanent theme (locked 11 Dec 2026)

The single, permanent visual / pacing / typography / hook standard for every @aitechapp Short or Reel (1080x1920).

- `THEME-SPEC-AND-AUDIT.md`: the spec a session builds from (canvas, grid, type, shadows, springs, layouts, audio, 33-38 s beat map,
  the verification loop) plus the measured audit of the seven reference Shorts R1-R7, merged with the owner's own breakdown.
- `theme-tokens.json`: the numbers, loaded by `video/scripts/shorts-theme-check.py <render.mp4>` (frame / loudness QA).

The seven reference videos are third-party copyrighted Shorts. They are **never committed here** (CLAUDE.md section 13). They live in
the owner's private repository `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`,
path `sources/references/shorts-permanent-theme/` (sha256 prefixes in the spec, section 12). A session normally does not need them: the
spec is the standard. To look at them anyway (read only):

    add_repo smartapps000-hub/Telugu-voice-apk          # access "read"
    git clone --depth 1 --branch video-project-sources --filter=blob:none --sparse \
        https://github.com/smartapps000-hub/Telugu-voice-apk <scratchpad>/tva
    git -C <scratchpad>/tva sparse-checkout set sources/references/shorts-permanent-theme

Keep the copies in the scratchpad, outside this repository; never copy frames, text, logos or music from them into any tracked file.
Never ask the owner for Shorts style or reference input: use the spec.
