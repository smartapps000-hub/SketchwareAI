#!/bin/bash
cd /tmp/scratch/wt_noether/video
SP=/tmp/scratch
source $SP/audio_v5_env.sh
mkdir -p $SP/v51_out/audio
$SP/hw_venv/bin/python3 -I scripts/calendar-hook-audio-v51.py $SP/fs src/calendar/hookTimeline.json $SP/v51_out/audio > $SP/v51_out/audio.log 2>&1
tail -c 3000 $SP/v51_out/audio.log | python3 -c "
import sys,json
t=sys.stdin.read(); i=t.find('{')
print(t[:600] if i<0 else '')
" 
