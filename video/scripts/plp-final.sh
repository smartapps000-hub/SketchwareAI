#!/usr/bin/env bash
# After scripts/plp-render.sh: mux the chunks with the master audio, make the 720p review copy and run the post-render gate
# (frozen runs, black frames, loudness, duration). Usage: bash scripts/plp-final.sh
set -eu
cd "$(dirname "$0")/.."
OUT=out/master
TOTAL=$(python3 -c "import json;print(json.load(open('src/data/plpTimeline.json'))['total'])")
ls $OUT/chunk_*.mp4 | sort | sed "s|^|file '$PWD/|; s|\$|'|" > $OUT/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $OUT/list.txt -c copy $OUT/video_only.mp4
ffmpeg -hide_banner -loglevel error -y -i $OUT/video_only.mp4 -i public/assets/tutorial/master_audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t "$TOTAL" -movflags +faststart $OUT/PlpTutorial_Part1_master.mp4
ffmpeg -hide_banner -loglevel error -y -i $OUT/PlpTutorial_Part1_master.mp4 -vf scale=1280:720 -c:v libx264 -crf 24 -preset veryfast -c:a aac -b:a 128k -movflags +faststart $OUT/PlpTutorial_Part1_review_720p.mp4
cp -f $OUT/PlpTutorial_Part1_master.mp4 $OUT/AiTechApp_2027_Calendar_Part1_FINAL_1080p60.mp4   # the owner's required file name (V7.0)
cp -f $OUT/PlpTutorial_Part1_review_720p.mp4 $OUT/AiTechApp_2027_Calendar_Part1_review_720p.mp4
echo "--- duration / streams"; ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels -of compact $OUT/AiTechApp_2027_Calendar_Part1_FINAL_1080p60.mp4
echo "--- frozen runs >= 3 s (must be none)"; ffmpeg -hide_banner -nostats -i $OUT/PlpTutorial_Part1_review_720p.mp4 -vf freezedetect=n=-50dB:d=3 -an -f null - 2>&1 | grep -E "freeze_(start|duration)" || echo none
echo "--- black frames (must be none)"; ffmpeg -hide_banner -nostats -i $OUT/PlpTutorial_Part1_review_720p.mp4 -vf blackdetect=d=0.05:pix_th=0.06 -an -f null - 2>&1 | grep blackdetect || echo none
echo "--- loudness"; ffmpeg -hide_banner -nostats -i $OUT/PlpTutorial_Part1_master.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^\s+(I:|LRA:|Peak:)" | tail -3
