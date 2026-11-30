const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
 for (const n of ['f1','f2','f3','f4']) { await p.goto('file://' + process.cwd() + '/' + n + '.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: n + '.png' }); }
 await b.close(); })();
