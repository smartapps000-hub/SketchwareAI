// Part 2 thumbnails V5: renders one transparent 3840x2160 typography layer from an HTML file (Chromium shaping, so Telugu
// conjuncts and vowel signs are correct). Usage: node p2_v5_text.mjs <in.html> <out.png>
// Elements with data-maxw shrink their font-size until they fit that width (px).
import { createRequire } from "module";
const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); } catch { pw = require(process.env.PLAYWRIGHT_PATH || "playwright"); }
const [, , inp, out] = process.argv;
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });
await page.goto("file://" + inp);
await page.evaluate(async () => {
  await document.fonts.ready;
  for (const el of document.querySelectorAll("[data-maxw]")) {
    const max = +el.dataset.maxw;
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > max && fs > 10) { fs -= 2; el.style.fontSize = fs + "px"; }
  }
});
const boxes = await page.evaluate(() => [...document.querySelectorAll("[id]")].map(e => {
  const r = e.getBoundingClientRect();
  return { id: e.id, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
}));
await page.screenshot({ path: out, omitBackground: true });
console.log(JSON.stringify(boxes));
await browser.close();
