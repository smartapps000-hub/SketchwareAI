#!/usr/bin/env bash
# Render the draft animatic of a rivalry / tutorial episode from the folder engine/rivalry/assemble.py wrote (720p60 by default).
#   bash scripts/preview-rivalry.sh out/preview/christian
# The picture is rendered muted in chunks (each chunk is a few minutes of work, so a limited shell or a restart loses little; finished
# chunks are kept and skipped on the next run), joined without re-encoding, and the measured voice track is muxed in as AAC at the end.
# Needs the folder's remotion-props.json + episode-voice.wav and, when scenes use stills, <folder>/stills/*.
# Env: REMOTION_BROWSER (optional Chrome binary), REMOTION_CONCURRENCY (optional), CHUNK (frames per chunk, default 3000),
#      CRF (default 30), ONLY_CHUNK (render just that chunk number, for tracked background jobs).
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:?folder written by assemble.py}"
[ -d node_modules ] || npm ci
PUB="$OUT/public"; mkdir -p "$PUB/fonts" "$OUT/chunks"
cp --update=none public/fonts/*.woff2 "$PUB/fonts/" 2>/dev/null || true
cp "$OUT/episode-voice.wav" "$PUB/"
if [ -d "$OUT/stills" ]; then mkdir -p "$PUB/stills"; cp "$OUT/stills/"* "$PUB/stills/"; fi
TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$OUT/remotion-props.json','utf8')).assembly.total_frames)")
CHUNK="${CHUNK:-3000}"; N=$(( (TOTAL + CHUNK - 1) / CHUNK ))
for ((i = 0; i < N; i++)); do
  [ -n "${ONLY_CHUNK:-}" ] && [ "$i" != "$ONLY_CHUNK" ] && continue
  F="$OUT/chunks/$(printf %02d "$i").mp4"
  [ -s "$F" ] && continue
  A=$(( i * CHUNK )); B=$(( A + CHUNK - 1 )); [ "$B" -ge "$TOTAL" ] && B=$(( TOTAL - 1 ))
  npx remotion render RivalryPreview "$F.part.mp4" --props="$OUT/remotion-props.json" --public-dir="$PUB" --muted --crf="${CRF:-30}" --frames="$A-$B"
  mv "$F.part.mp4" "$F"
done
[ -n "${ONLY_CHUNK:-}" ] && exit 0
: > "$OUT/chunks/list.txt"; for ((i = 0; i < N; i++)); do echo "file '$(pwd)/$OUT/chunks/$(printf %02d "$i").mp4'" >> "$OUT/chunks/list.txt"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$OUT/chunks/list.txt" -i "$OUT/episode-voice.wav" -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 64k -ar 24000 -movflags +faststart -shortest "$OUT/preview.mp4"
ls -la "$OUT/preview.mp4"
