#!/usr/bin/env bash
# Two-pass (linear) EBU R128 mastering of the episode mix: bash scripts/master-audio.sh in.wav out.wav [I=-15] [TP=-1.5]
# Owner's final-delivery window: integrated -14 .. -16 LUFS, true peak <= -1 dBTP. The measured numbers are printed, never assumed.
set -euo pipefail
IN="$1"; OUT="$2"; I="${3:--15}"; TP="${4:--1.5}"; LRA=9
J=$(ffmpeg -hide_banner -nostats -i "$IN" -af "loudnorm=I=$I:TP=$TP:LRA=$LRA:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { printf '%s' "$J" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$IN" -af "loudnorm=I=$I:TP=$TP:LRA=$LRA:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" -ar 48000 -c:a pcm_s16le "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | awk '/I:/{print "integrated LUFS: "$2} /Peak:/{print "true peak dBFS: "$2}' | tail -2
