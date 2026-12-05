#!/usr/bin/env bash
# Picture-only checkpoint (docs/lean-workflow.md, gate 1): no audio, no video render. Type-checks, checks the
# text rule, then writes ONE contact sheet of the beats you name (default: every marker) at 1/5 size.
#   bash scripts/preview.sh                        every MARKER + the act starts -> out/preview_contact.png
#   bash scripts/preview.sh MARKER_LOCKUP 31.5     only these beats (marker names, act names a1-a4, or seconds)
# Uses the Storyboard composition, so one browser start renders the whole sheet. Cloud: REMOTION_BROWSER=<chrome>.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
npm run -s check:text
npx tsc --noEmit
frames=$(node --input-type=module -e '
import { buildSync } from "esbuild";
import { resolve } from "node:path";
const b = buildSync({ entryPoints: [resolve("src/data/videoData.ts")], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
const d = await import("data:text/javascript;base64," + Buffer.from(b.outputFiles[0].text).toString("base64"));
const args = process.argv.slice(1);
const secs = [];
if (!args.length) { secs.push(...Object.values(d.MARKERS), ...Object.values(d.ACTS).map((a) => a.from)); }
for (const t of args) {
  if (t in d.MARKERS) secs.push(d.MARKERS[t]);
  else if (/^a[1-4]$/.test(t)) secs.push(d.ACTS[t].from);
  else if (!Number.isNaN(Number(t))) secs.push(Number(t));
  else { console.error("unknown beat " + t); process.exit(2); }
}
console.log(JSON.stringify([...new Set(secs.map((s) => Math.round(s * d.FPS)))].sort((x, y) => x - y)));
' "$@")
n=$(node -e "console.log(JSON.parse(process.argv[1]).length)" "$frames")
cols=4; [ "$n" -lt 4 ] && cols=$n
echo "{\"frames\": $frames, \"cols\": $cols, \"scale\": 0.2, \"title\": \"picture checkpoint - $n beats, no audio\"}" > out/preview-props.json
npx remotion still Storyboard out/preview_contact.png --props=out/preview-props.json
echo "-> out/preview_contact.png ($n beats). Lock the picture here before any sound or full render."
