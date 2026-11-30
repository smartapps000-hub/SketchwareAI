const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
 await p.goto('file://' + process.cwd() + '/clip.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.evaluate(() => window.ready()); await p.evaluate(() => window.ready());
 const N = 315; for (let i = 0; i < N; i++) { await p.evaluate(t => window.render(t), i / 30);
  await p.screenshot({ path: 'fr/' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92 }); }
 await b.close(); })();
