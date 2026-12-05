#!/usr/bin/env bash
# Full master: 35 s, 1920x1080, 60 fps (2,100 frames), libx264 crf 15 yuv420p, then the loudness
# finish (-14 LUFS / -1 dBTP, AAC 320k, +faststart) and the SFX-only stem. Owner's rule: run it only
# after he has approved the sample and said "I'm ready".
# Env: REMOTION_BROWSER (optional Chrome binary), REMOTION_CONCURRENCY (optional), SHORTS=1 (9:16 too),
#      STING=1 (adds the 1.8 s "Jai Hind, Jai Bharat" sting: 36.8 s instead of the 35 s map).
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci
mkdir -p out
npm run -s check:text
npx tsc --noEmit
MP=(); SP=props/sfx-stem.json
if [ "${STING:-0}" = "1" ]; then MP=(--props=props/with-sting.json); SP=props/sfx-stem-sting.json; fi
npx remotion render Teaser out/teaser_master_raw.mkv --audio-codec=pcm-16 "${MP[@]}"
node scripts/finish.mjs out/teaser_master_raw.mkv out/Sketchware_AI_v2.1.8_teaser_master.mp4
npx remotion render Teaser out/sfx-only.wav --codec=wav --props="$SP"
if [ "${SHORTS:-0}" = "1" ]; then
  npx remotion render Shorts out/shorts_raw.mkv --audio-codec=pcm-16 "${MP[@]}"
  node scripts/finish.mjs out/shorts_raw.mkv out/Sketchware_AI_v2.1.8_teaser_shorts.mp4
fi
ls -la out
