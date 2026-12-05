// Renders chosen frames of a composition as PNGs with one bundle (much faster than one `remotion
// still` per frame). Usage: node scripts/stills.mjs <outDir> <scale> <frame> [frame ...]
//   REMOTION_BROWSER=<chrome>  optional browser binary; COMP=Teaser (default); PROPS='{"grain":false}'
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const [outDir, scaleArg, ...frameArgs] = process.argv.slice(2);
if (!outDir || !frameArgs.length) {
  console.error("usage: node scripts/stills.mjs <outDir> <scale> <frame> [frame ...]");
  process.exit(2);
}
const scale = Number(scaleArg || 1);
const id = process.env.COMP || "Teaser";
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const browserExecutable = process.env.REMOTION_BROWSER || null;
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
for (const f of frameArgs.map(Number)) {
  const output = join(outDir, `f${String(f).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: f, output, scale, inputProps, browserExecutable, imageFormat: "png" });
  console.log(output);
}
