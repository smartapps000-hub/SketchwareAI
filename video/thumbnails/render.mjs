// Renders the thumbnail HTML files to 1280x720: Chromium at deviceScaleFactor 2, then Lanczos down to 1280x720
// (sharper type than a 1x capture). Usage: node thumbnails/render.mjs <part dir> <out dir> [names...]
// Needs: playwright (pre-installed in the cloud session), python3 + Pillow for the downsample and JPEG.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // CJS require honours NODE_PATH (cloud session)
import { execFileSync } from "node:child_process";
import { readdirSync, mkdirSync } from "node:fs";
import path from "node:path";

const dir = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);
const only = process.argv.slice(4);
mkdirSync(out, { recursive: true });
const files = readdirSync(dir).filter((f) => /^v\d.*\.html$/.test(f) && (!only.length || only.some((n) => f.includes(n))));
const browser = await chromium.launch({ args: ["--no-sandbox", "--force-color-profile=srgb"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
for (const f of files) {
  const page = await ctx.newPage();
  await page.goto("file://" + path.join(dir, f));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const base = f.replace(/\.html$/, "");
  if (process.env.LAYERS) {                      // bases/: background and product as two files, so the falling icons can sit between them
    await page.close();
    for (const layer of ["bg", "fg"]) {
      const lp = await ctx.newPage();
      await lp.goto("file://" + path.join(dir, f) + "#" + layer);
      await lp.evaluate(() => document.fonts.ready);
      await lp.waitForTimeout(400);
      await lp.screenshot({ path: path.join(out, base + "_" + layer + "@2x.png"), omitBackground: layer === "fg" });
      await lp.close();
    }
    console.log("rendered layers", base);
    continue;
  }
  const big = path.join(out, base + "@2x.png");
  await page.screenshot({ path: big });
  await page.close();
  execFileSync("python3", ["-I", "-c", `
from PIL import Image
im = Image.open(${JSON.stringify(big)}).convert("RGB").resize((1280, 720), Image.LANCZOS)
im.save(${JSON.stringify(path.join(out, base + ".jpg"))}, "JPEG", quality=92, optimize=True, progressive=True, subsampling=0)
im.save(${JSON.stringify(path.join(out, base + ".png"))}, "PNG", optimize=True)
`]);
  console.log("rendered", base);
}
await browser.close();
