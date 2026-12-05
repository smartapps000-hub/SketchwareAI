#!/usr/bin/env bash
# Approval pieces (no full master): the first 10 s at half resolution with sound, the 6-frame 1/4-res
# storyboard, and a 0.4 s-step audit sheet of the sample (25 frames, row by row).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
npm run -s check:text
npx tsc --noEmit
npx remotion render Teaser out/sample_10s_halfres_raw.mkv --frames=0-599 --scale=0.5 --audio-codec=pcm-16
node scripts/finish.mjs out/sample_10s_halfres_raw.mkv out/sample_10s_halfres.mp4
npx remotion still Storyboard out/storyboard_6frames.png
npx remotion still Storyboard out/sample_audit_0.4s.png --props=props/audit-10s.json
ls -la out
