# AiTechApp Motion Master

Install: extract `aitechapp-motion-master/` under the target project's `.claude/skills/` (or merge `SKILL.md` into the existing `design-skill` and copy supporting folders, updating relative references if necessary). Keep the project private. Run Claude Code from the repository root, request that it read this skill and the three-video audit, inspect existing assets and implement one targeted scene first. No actual repository edits or render performed by this package.

Contents:
- `SKILL.md` — production skill, principles, reference profiles and QA.
- `references/three-video-audit.md` — all three timestamp maps with observed picture and proposed sound/motion recipes.
- `references/implementation.md` — timing defaults, masking geometry, audio validation, cue manifest, docs.
- `references/v*_visual_peaks.csv` — 131 measured visual change peaks total.
- `references/v*_audio_candidates.csv` — 645 detected mixed-track transient candidates; NOT individually identified sound effects.
- `examples/MotionPrimitives.tsx` — untested starting points for frame-driven text, clipping, scroll, phone wrapping, shadows and grid events.

Exact proprietary font, project file, camera/lens, original sounds and authoring tool are not verifiable from compressed flattened MP4. The source video files are not included. Use your own authorized media and audio. The example code is not a fully runnable Remotion project; test and adapt with actual asset sizes, aspect ratio and package versions.
