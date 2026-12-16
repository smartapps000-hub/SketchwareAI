#!/usr/bin/env bash
# Render the draft animatic of a rivalry / tutorial episode from the folder engine/rivalry/assemble.py wrote (720p60 by default).
#   bash scripts/preview-rivalry.sh out/preview/christian
# The picture is rendered muted in chunks (each chunk is a few minutes of work, so a limited shell or a restart loses little; finished
# chunks are kept and skipped on the next run), joined without re-encoding, and the measured voice track is muxed in as AAC at the end.
# Needs the folder's remotion-props.json + episode-voice.wav and, when scenes use stills, <folder>/stills/*.
# Env: REMOTION_BROWSER (optional Chrome binary), REMOTION_CONCURRENCY (optional), CHUNK (frames per chunk, default 3000),
#      CRF (default 30), ONLY_CHUNK (render just that chunk number, for tracked background jobs),
#      COMP (composition, default RivalryStage = the Part 1 look designed at 1920x1080; RivalryPreview = the plain 1280x720 animatic),
#      SCALE (default 0.6666666666666666: renders the 1920x1080 stage as 1280x720 for the preview; use 1 for the full-size final),
#      PROOF_SECS (render only N seconds to <folder>/proof.mp4, with that much of the audio, e.g. PROOF_SECS=15), PROOF_FROM (start of that window in seconds, default 0;
#      the file is then <folder>/proof_<from>s.mp4)
# Audio: the BGM + accent mix episode-mix.wav (48 kHz stereo, engine/rivalry/audio_mix.py) when it exists, else the bare voice track.
# Needs the character plates in public/v9/plates (bash scripts/fetch-sources.sh restores them from the private source repository) and, for the phone,
# public/plp-pages (made from the owner's .plp files, git-ignored).
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:?folder written by assemble.py}"
[ -d node_modules ] || npm ci
PUB="$OUT/public"; mkdir -p "$PUB/fonts" "$OUT/chunks"
cp --update=none public/fonts/*.woff2 "$PUB/fonts/" 2>/dev/null || true
cp "$OUT/episode-voice.wav" "$PUB/"
AUDIO="$OUT/episode-voice.wav"; AUDIO_HZ=24000
if [ -s "$OUT/episode-mix.wav" ]; then cp "$OUT/episode-mix.wav" "$PUB/"; AUDIO="$OUT/episode-mix.wav"; AUDIO_HZ=48000; fi
# MASTER=1: the final delivery is mastered to -15 LUFS / -1.5 dBTP (scripts/master-audio.sh) before it is muxed
if [ "${MASTER:-0}" = 1 ] && [ -s "$OUT/episode-mix.wav" ]; then bash "$(dirname "$0")/master-audio.sh" "$OUT/episode-mix.wav" "$OUT/episode-master.wav"; AUDIO="$OUT/episode-master.wav"; fi
if [ -d "$OUT/stills" ]; then mkdir -p "$PUB/stills"; cp "$OUT/stills/"* "$PUB/stills/"; fi
# artwork named by the cast (assets/...) and phone captures (captures/...) are copied beside the voice track
mkdir -p "$PUB/assets"; cp --update=none public/assets/chitti-mascot.png "$PUB/assets/" 2>/dev/null || true
if [ -d "$OUT/captures" ]; then mkdir -p "$PUB/captures"; cp "$OUT/captures/"* "$PUB/captures/"; fi
# character renders (developer D01-D05, mascot head swaps) named by the cast in assembly.json
if [ -d public/characters ]; then mkdir -p "$PUB/characters"; cp -r public/characters/. "$PUB/characters/"; fi
# the whole-body character plates (git-ignored: fetch-sources.sh + make-plates.py), the calendar pages shown in the phone (git-ignored), CC0 accent sounds
if [ -d public/v9/plates ]; then mkdir -p "$PUB/v9"; rm -rf "$PUB/v9/plates"; cp -r public/v9/plates "$PUB/v9/"; else echo "warning: public/v9/plates is missing (run scripts/fetch-sources.sh): characters will not draw" >&2; fi
# the real PixelLab layers (owner's phone screenshots, git-ignored: scripts/make-pixellab-frames.py) for the phone
if [ -d public/captures ]; then mkdir -p "$PUB/captures"; cp -r public/captures/. "$PUB/captures/"; fi
# the waist-up pose cut-outs of the framed cast (git-ignored: scripts/make-poses.py)
if [ -d public/v9/poses ]; then mkdir -p "$PUB/v9"; rm -rf "$PUB/v9/poses"; cp -r public/v9/poses "$PUB/v9/"; else echo "warning: public/v9/poses is missing (run scripts/make-poses.py): the cards will be empty" >&2; fi
if [ -d public/plp-pages ]; then mkdir -p "$PUB/plp-pages"; cp public/plp-pages/*.jpg "$PUB/plp-pages/"; fi
if [ -n "${PROOF_SECS:-}" ]; then
  FROM="${PROOF_FROM:-0}"; PF="$OUT/proof.mp4"; [ "$FROM" != "0" ] && PF="$OUT/proof_${FROM}s.mp4"
  FPS=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$OUT/remotion-props.json','utf8')).assembly.fps)")
  NF=$(( PROOF_SECS * FPS )); F0=$(( FROM * FPS )); mkdir -p "$OUT/chunks"
  npx remotion render "${COMP:-RivalryStage}" "$OUT/chunks/proof.part.mp4" --props="$OUT/remotion-props.json" --public-dir="$PUB" --muted --crf="${CRF:-28}" --scale="${SCALE:-0.6666666666666666}" --frames="$F0-$(( F0 + NF - 1 ))"
  ffmpeg -y -loglevel error -i "$OUT/chunks/proof.part.mp4" -ss "$FROM" -i "$AUDIO" -map 0:v -map 1:a -t "$PROOF_SECS" -c:v copy -c:a aac -b:a 128k -ar "$AUDIO_HZ" -movflags +faststart "$PF"
  ls -la "$PF"; exit 0
fi
TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$OUT/remotion-props.json','utf8')).assembly.total_frames)")
CHUNK="${CHUNK:-3000}"; N=$(( (TOTAL + CHUNK - 1) / CHUNK ))
for ((i = 0; i < N; i++)); do
  [ -n "${ONLY_CHUNK:-}" ] && [ "$i" != "$ONLY_CHUNK" ] && continue
  F="$OUT/chunks/$(printf %02d "$i").mp4"
  [ -s "$F" ] && continue
  A=$(( i * CHUNK )); B=$(( A + CHUNK - 1 )); [ "$B" -ge "$TOTAL" ] && B=$(( TOTAL - 1 ))
  npx remotion render "${COMP:-RivalryStage}" "$F.part.mp4" --props="$OUT/remotion-props.json" --public-dir="$PUB" --muted --crf="${CRF:-30}" --scale="${SCALE:-0.6666666666666666}" --frames="$A-$B"
  mv "$F.part.mp4" "$F"
done
[ -n "${ONLY_CHUNK:-}" ] && exit 0
: > "$OUT/chunks/list.txt"; for ((i = 0; i < N; i++)); do echo "file '$(pwd)/$OUT/chunks/$(printf %02d "$i").mp4'" >> "$OUT/chunks/list.txt"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$OUT/chunks/list.txt" -i "$AUDIO" -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 128k -ar "$AUDIO_HZ" -movflags +faststart -shortest "$OUT/preview.mp4"
ls -la "$OUT/preview.mp4"
