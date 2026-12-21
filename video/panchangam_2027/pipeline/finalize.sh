#!/bin/bash
# concat the rendered chunks (stream copy), mux the master audio (AAC 48 kHz stereo), +faststart, declare H.264 level 4.1, then verify
set -e
SP=/tmp/scratch
cd $SP/full
ls chunks/c_*.mp4 | grep -v part | sort | sed "s|^|file '$SP/full/|; s|$|'|" > concat.txt
ffmpeg -v error -nostdin -y -f concat -safe 0 -i concat.txt -c copy video_only.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video_only.mp4)
ffmpeg -v error -nostdin -y -i audio/panch_master.wav -af "alimiter=limit=0.70:attack=5:release=60:level=disabled" -c:a aac -b:a 192k -ar 48000 -ac 2 audio/panch_master.m4a   # final limiter: the AAC-decoded true peak must stay <= -1.5 dBTP
ffmpeg -v error -nostdin -y -i video_only.mp4 -i audio/panch_master.m4a -map 0:v:0 -map 1:a:0 -c:v copy -bsf:v h264_metadata=level=4.1 -c:a copy -t $DUR -movflags +faststart panchangam_2027_full_preview_720p.mp4
ffprobe -v error -show_entries stream=codec_name,profile,level,pix_fmt,color_space,width,height,r_frame_rate,nb_frames,sample_rate,channels -show_entries format=duration,size -of default=nw=1 panchangam_2027_full_preview_720p.mp4
