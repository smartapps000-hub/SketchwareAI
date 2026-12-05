// Screenshot helper for plp-render.py: node scripts/plp-shot.cjs <page.html> <out.png> <width> <height> <scale>
// Uses Playwright's Chromium (Telugu shaping and TTF fonts from the PLP's own res/ folder). Cloud: pre-installed.
const { chromium } = require("playwright");
(async () => {
  const [html, out, w, h, scale, mode] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
  await page.goto("file://" + require("path").resolve(html));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: +w, height: +h }, omitBackground: mode === "transparent" });
  await browser.close();
})();
