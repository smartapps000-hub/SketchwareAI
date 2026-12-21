#!/bin/bash
# usage: stills_full.sh f1 f2 ... ; renders PanchFull stills to full/st/f<N>.png
SP=/tmp/scratch
cd $SP/wt_noether/video
for f in "$@"; do
  npx remotion still src/index.ts PanchFull $SP/full/st/f$f.png --frame=$f --browser-executable=/opt/pw-browsers/chromium --gl=swangle --log=error --image-format=png >> $SP/full/st/log.txt 2>&1
  echo "f$f done $(date +%s)" >> $SP/full/st/progress.txt
done
echo ALLDONE >> $SP/full/st/progress.txt
