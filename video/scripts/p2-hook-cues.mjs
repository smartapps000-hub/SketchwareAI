// Prints the SFX cue list of the Part 2 hook as JSON, from the same timing function the picture uses
// (src/data/p2HookTimes.ts). Master: node scripts/p2-hook-cues.mjs --master [props] [--out=path] -> out/p2hook-master/cues_v2.json (v1 list cues.json kept). Usage: node scripts/p2-hook-cues.mjs [props/p2-hook-preview.json] > out/p2hook-preview/cues.json
import { build } from "esbuild";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const master = args.includes("--master"); // P2HookMaster cue list (writes out/p2hook-master/cues.json itself)
const propsPath = resolve(args.find((a) => !a.startsWith("--")) ?? "props/p2-hook-preview.json");
const dir = mkdtempSync(join(tmpdir(), "p2cues-"));
const out = join(dir, "t.mjs");
await build({ entryPoints: [resolve("src/data/p2HookTimes.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
rmSync(dir, { recursive: true, force: true });
const props = JSON.parse(readFileSync(propsPath, "utf8"));
const cues = master ? m.masterCues(props) : m.hookCues(props);
const text = JSON.stringify({
  source: "src/data/p2HookTimes.ts " + (master ? "masterCues()" : "hookCues()") + "; t = seconds on the picture clock, from the word times in " + propsPath.replace(/.*\/video\//, "video/"),
  note: "each cue starts on the frame its motion starts (sound never leads its visual); `formula` names the word time it follows; gains are dB under the voice (>= 9); files in public/assets/p2hook/sfx/ (owner's pack, gitignored)",
  cues,
}, null, 1);
if (master) {
  const { mkdirSync, writeFileSync } = await import("node:fs");
  mkdirSync("out/p2hook-master", { recursive: true });
  // v2 (9 Dec 2026): writes cues_v2.json; the v1 list out/p2hook-master/cues.json is kept as it was. --out=<path> overrides.
  const outPath = (args.find((a) => a.startsWith("--out=")) ?? "--out=out/p2hook-master/cues_v2.json").slice(6);
  writeFileSync(outPath, text + "\n");
  console.error(`wrote ${outPath} (${cues.length} cues)`);
} else console.log(text);
