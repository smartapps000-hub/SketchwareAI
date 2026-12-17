// Renders chosen frames of the RivalryStage as PNGs with ONE bundle (the gate script and the contact sheet use it).
//   node scripts/stills-rivalry.mjs <assembly folder> <outDir> <scale> <frame> [frame ...]
// The folder is the one assemble.py wrote (remotion-props.json) with its staged `public/` (scripts/preview-rivalry.sh makes it). REMOTION_BROWSER = chrome binary.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [folder, outDir, scaleArg, ...frameArgs] = process.argv.slice(2);
if (!folder || !outDir || !frameArgs.length) {
  console.error("usage: node scripts/stills-rivalry.mjs <assembly folder> <outDir> <scale> <frame> [frame ...]");
  process.exit(2);
}
const scale = Number(scaleArg || 1);
const inputProps = JSON.parse(readFileSync(join(folder, "remotion-props.json"), "utf8"));
const browserExecutable = process.env.REMOTION_BROWSER || null;
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), publicDir: resolve(folder, "public") });
const composition = await selectComposition({ serveUrl, id: "RivalryStage", inputProps, browserExecutable });
for (const f of frameArgs.map(Number)) {
  const output = join(outDir, `f${String(f).padStart(5, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: f, output, scale, inputProps, browserExecutable, imageFormat: "png" });
  console.log(output);
}
