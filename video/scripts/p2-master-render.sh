#!/usr/bin/env bash
# p2-master-render.sh - render the Part 2 master picture (P2Master, 1920x1080, 60 fps, silent) in resumable chunks, then join them (stream copy).
#   bash scripts/p2-master-render.sh [chunk_frames=1500] [crf=16] [scale=1]      (scale 2 = native 4K 3840x2160, Rule C: only after the owner approves the draft)
# Env: REMOTION_BROWSER (default /opt/pw-browsers/chromium_headless_shell), P2_PROPS (default /root/p2pw_dir/pw/props.json: the password halves, read at render time only;
#      the props file is passed by path and never copied, printed or committed).
# Output: out/p2master/chunks/c<NN>.mp4 and out/p2master/P2_master_silent_<scale>x.mp4.  A chunk that already has its frame count is skipped.
set -u
cd "$(dirname "$0")/.."
export REMOTION_BROWSER=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CH=${1:-1500}; CRF=${2:-16}; SCALE=${3:-1}
PROPS=${P2_PROPS:-/root/p2pw_dir/pw/props.json}
TOTAL=$(python3 -c "import json;print(json.load(open('src/data/p2MasterClock.json'))['total_frames'])")
OUT=out/p2master/chunks_${SCALE}x; mkdir -p "$OUT"
n=0; start=0; list="$OUT/list.txt"; : > "$list"
while [ $start -lt $TOTAL ]; do
  end=$((start+CH-1)); [ $end -ge $TOTAL ] && end=$((TOTAL-1))
  f=$(printf "%s/c%02d.mp4" "$OUT" $n); want=$((end-start+1))
  have=0; [ -s "$f" ] && have=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f" 2>/dev/null || echo 0)
  if [ "$have" != "$want" ]; then
    echo "chunk $n frames $start-$end ..."
    PROPARG=""; [ -f "$PROPS" ] && PROPARG="--props=$PROPS"
    npx remotion render src/index.ts P2Master "$f" --frames=$start-$end --codec=h264 --crf=$CRF --pixel-format=yuv420p --concurrency=4 --muted --scale=$SCALE --log=error $PROPARG || { echo "chunk $n FAILED"; exit 1; }
  fi
  echo "file '$(pwd)/$f'" >> "$list"
  n=$((n+1)); start=$((end+1))
done
ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy "out/p2master/P2_master_silent_${SCALE}x.mp4" && echo "joined -> out/p2master/P2_master_silent_${SCALE}x.mp4 ($TOTAL frames)"
