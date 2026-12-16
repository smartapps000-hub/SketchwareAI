#!/usr/bin/env bash
# Brings the owner's private video sources into this checkout without committing them here.
#
#   bash video/scripts/fetch-sources.sh            (from the SketchwareAI checkout)
#
# Clones smartapps000-hub/Telugu-voice-apk, branch video-project-sources (one branch, depth 1) next to
# the SketchwareAI checkout, or updates it, then:
#   - copies the 79 meme MP3s into public/assets/sfx/telugu-memes/ (checked against meme-catalog.json)
#   - links the SFX library as video/sources-sfx and the reference clips as video/references
#     (links, not copies: Remotion copies public/ into every bundle, so only the SFX a cue actually
#     uses go into public/assets/sfx/pack/)
# Everything it writes is in video/.gitignore. In a cloud session attach the repository first:
# add_repo smartapps000-hub/Telugu-voice-apk.
set -euo pipefail

VIDEO=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SOURCES_DIR:-$(cd "$VIDEO/../.." && pwd)/video-sources}
URL=${SOURCES_URL:-https://github.com/smartapps000-hub/Telugu-voice-apk.git}
BRANCH=video-project-sources

if [ -d "$SRC/.git" ]; then
  echo "Updating $SRC"
  git -C "$SRC" fetch --depth 1 origin "$BRANCH"
  git -C "$SRC" reset --hard FETCH_HEAD
else
  echo "Cloning $URL ($BRANCH) into $SRC"
  git clone --single-branch --branch "$BRANCH" --depth 1 "$URL" "$SRC"
fi

# Character Pack V4 (the owner's, private): checked against its SHA256SUMS, then turned into the sprites the stage reads
# (mascot proxies with every approved head, the developer's ten D03 action busts). video/public/characters/v4/ is ignored:
# it holds the owner's likeness and third-party logos. Spec: video/docs/character-pack-v4/README.md.
PACK="$SRC/sources/character-pack-v4"
if [ -d "$PACK" ]; then
  (cd "$PACK" && sha256sum -c SHA256SUMS --quiet) || { echo "Character Pack V4 failed its checksum" >&2; exit 1; }
  python3 -I "$VIDEO/scripts/make-v4-sprites.py" "$PACK" "$VIDEO/public/characters/v4"
else
  echo "WARNING: $PACK is missing (the private branch has no character-pack-v4 yet): the stage shows ART SLOT cards" >&2
fi

# Master Pack V9.2 (the owner's, private): checked against its SHA256SUMS, then the media the Remotion stage needs is copied into
# video/public/v9/ (git-ignored: it holds the owner's likeness (rigs/samba) and third-party logos). NOT copied: v9/voice (eSpeak demos)
# and v9/bgm (procedurally synthesized beds: the owner's rule forbids synthesized BGM). Inventory and blockers:
# video/docs/character-pack-v9-2/README.md.
P92="$SRC/sources/character-pack-v9-2"
if [ -d "$P92" ]; then
  (cd "$P92" && sha256sum -c SHA256SUMS --quiet) || { echo "Master Pack V9.2 failed its checksum" >&2; exit 1; }
  mkdir -p "$VIDEO/public/v9"
  for d in rigs logos reference backgrounds; do rm -rf "$VIDEO/public/v9/$d"; cp -r "$P92/pack/v9/$d" "$VIDEO/public/v9/$d"; done
  cp -p "$P92/pack/v9/rig_pivots.json" "$VIDEO/public/v9/rig_pivots.json"
  mkdir -p "$VIDEO/public/v9/sfx"; cp -p "$P92"/pack/v9/sfx/*.wav "$P92/pack/v9/sfx/sfx-manifest.json" "$VIDEO/public/v9/sfx/"
  python3 -I "$VIDEO/scripts/make-plates.py" "$VIDEO/public"   # v1.6.0: whole-body plates (public/v9/plates, git-ignored)
  [ -d "$PACK/references" ] && python3 -I "$VIDEO/scripts/make-poses.py" "$PACK" "$VIDEO/public"   # v1.8.0: waist-up pose cut-outs of the framed cast (public/v9/poses, git-ignored)
  # v1.7.0: the owner's real PixelLab phone screenshots become the layers of the tutorial phone (public/captures/pixellab, git-ignored)
  PL="$SRC/sources/references/pixellab-ui-steps"
  if [ -d "$PL/full_1080x2400" ]; then python3 -I "$VIDEO/scripts/make-pixellab-frames.py" "$PL" "$VIDEO/public"; else echo "note: $PL is missing: the phone falls back to a blank screen"; fi
  echo "Master Pack V9.2: rigs, logos, reference, backgrounds, CC0 sfx staged in public/v9 (voices and synthesized BGM left out on purpose)"
  python3 -I "$VIDEO/scripts/stage-cc0-sfx.py" || echo "WARNING: stage-cc0-sfx.py failed" >&2
  python3 -I "$VIDEO/scripts/fetch-navarasa-bgm.py" || echo "WARNING: the Navarasa BGM beds could not all be fetched: the mix runs without those beds and says so" >&2
else
  echo "WARNING: $P92 is missing (the private branch has no character-pack-v9-2 yet): the rigs of Video #1 will not draw" >&2
fi

MEMES="$VIDEO/public/assets/sfx/telugu-memes"
mkdir -p "$MEMES"
cp -p "$SRC"/sources/memes/*.mp3 "$MEMES"/

# Every clip must match the sha256 recorded in the tracked catalog.
node - "$MEMES" <<'EOF'
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const dir = process.argv[2];
const cat = JSON.parse(fs.readFileSync(path.join(dir, "meme-catalog.json"), "utf8"));
let bad = 0;
for (const c of cat.clips) {
  const p = path.join(dir, c.file);
  if (!fs.existsSync(p)) { console.error("missing:", c.file); bad++; continue; }
  const sha = crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  if (sha !== c.sha256) { console.error("sha256 differs:", c.file); bad++; }
}
console.log(`memes: ${cat.clips.length - bad}/${cat.clips.length} match meme-catalog.json`);
process.exit(bad ? 1 : 0);
EOF

# A link replaces an old link or an empty folder; a folder with files keeps them and gets the link inside.
link() {
  local target=$1 name=$2
  if [ -d "$name" ] && [ ! -L "$name" ]; then
    if rmdir "$name" 2>/dev/null; then ln -s "$target" "$name"; else ln -sfn "$target" "$name/private-sources"; fi
  else
    ln -sfn "$target" "$name"
  fi
}
link "$SRC/sources/sfx" "$VIDEO/sources-sfx"
link "$SRC/sources/references" "$VIDEO/references"
echo "SFX library: $VIDEO/sources-sfx (index: sources-sfx/master-sfx-library-index.tsv)"
echo "Every original link: $SRC/sources/links.md"
