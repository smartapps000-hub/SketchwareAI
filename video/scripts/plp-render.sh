#!/usr/bin/env bash
# Chunked video-only render of the PlpTutorial master (audio is muxed afterwards by plp-audio.py + ffmpeg).
# Usage: bash scripts/plp-render.sh [chunk_frames=2300] [concurrency=3] [total_frames]. Resumable: finished chunks are kept.
set -u
cd "$(dirname "$0")/.."
CH=${1:-2300}
CONC=${2:-3}
OUT=out/master
BUNDLE=${BUNDLE:-/tmp/plp-bundle}
TOTAL=${3:-$(python3 -c "import json;print(json.load(open('src/data/plpTimeline.json'))['frames'])")}   # optional 3rd argument: stop after this frame count (render the part before a scene still being rebuilt)
mkdir -p "$OUT"
if [ ! -f "$BUNDLE/index.html" ]; then
  npx remotion bundle src/index.ts --out-dir="$BUNDLE" --log=error || exit 1
fi
i=0; a=0
while [ "$a" -lt "$TOTAL" ]; do
  b=$((a + CH - 1)); [ "$b" -ge "$TOTAL" ] && b=$((TOTAL - 1))
  f=$(printf "%s/chunk_%02d.mp4" "$OUT" "$i")
  if [ ! -s "$f" ]; then
    echo "[$(date +%T)] chunk $i frames $a-$b"
    npx remotion render "$BUNDLE" PlpTutorial "$f.tmp.mp4" --frames=$a-$b --muted --codec=h264 --crf=15 --pixel-format=yuv420p \
      --image-format=jpeg --jpeg-quality=96 --concurrency=$CONC --log=error && mv "$f.tmp.mp4" "$f" || { echo "chunk $i FAILED"; exit 2; }
  fi
  echo "[$(date +%T)] chunk $i done"
  i=$((i + 1)); a=$((b + 1))
done
echo "ALL DONE chunks=$i"
