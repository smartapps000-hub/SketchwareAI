// Writes the SFX cue list of the Part 2 30 s preview (P2Preview30) from the same timing module the picture uses
// (src/data/p2Preview30Times.ts, word times from props/p2-captions-v4.json). Same schema as out/p2hook-master/cues_v2.json, so
// scripts/p2-hook-sfx-real.py --cues <this file> works. Usage: node scripts/p2-preview30-cues.mjs [--out=out/p2preview30/cues.json]
import { build } from "esbuild";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const outPath = (process.argv.find((a) => a.startsWith("--out=")) ?? "--out=out/p2preview30/cues.json").slice(6);
const dir = mkdtempSync(join(tmpdir(), "p2pv-"));
const out = join(dir, "t.mjs");
await build({ entryPoints: [resolve("src/data/p2Preview30Times.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
rmSync(dir, { recursive: true, force: true });
const cues = m.preview30Cues();
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify({
  source: "src/data/p2Preview30Times.ts preview30Cues(); t = seconds on the master clock (P2Preview30, 60 fps), from the word times in video/props/p2-captions-v4.json",
  note: "each cue starts on (never before) the frame its motion starts; `formula` names the word time it follows (words1 = beat 1, words3 = beat 3, ms = master start); gains are dB under the voice (>= 9); no SFX on the face clip (16.10-19.55); files in public/assets/p2hook/sfx/ (owner's pack, gitignored)",
  cues,
}, null, 1) + "\n");
console.error(`wrote ${outPath} (${cues.length} cues)`);
