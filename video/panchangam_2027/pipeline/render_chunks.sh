#!/bin/bash
# resumable chunked 720p render: chunk i = frames [i*1000, min((i+1)*1000, TOTAL)-1]; --concurrency=1 always
SP=/tmp/scratch
cd $SP/wt_noether/video
TOTAL=$(python3 -c "import json;print(json.load(open('src/panch/timeline.json'))['total'])")
CH=1000
N=$(( (TOTAL + CH - 1) / CH ))
for ((i=0;i<N;i++)); do
  a=$((i*CH)); b=$(( (i+1)*CH - 1 )); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  out=$SP/full/chunks/c_$(printf %02d $i).mp4
  [ -s $out ] && continue
  tmp=$out.part.mp4
  npx remotion render src/index.ts PanchFull $tmp --frames=$a-$b --codec=h264 --crf=17 --pixel-format=yuv420p --color-space=bt709 --browser-executable=/opt/pw-browsers/chromium --gl=swangle --concurrency=1 --log=error >> $SP/full/chunks/render.log 2>&1 && mv $tmp $out && echo "chunk $i frames $a-$b done $(date +%s)" >> $SP/full/chunks/progress.txt
done
echo ALLDONE >> $SP/full/chunks/progress.txt
