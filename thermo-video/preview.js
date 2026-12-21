const { chromium } = require('playwright');
(async () => {
  const times = process.argv.slice(2).map(Number);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + __dirname + '/index.html');
  await p.waitForFunction(() => window.__ready, null, { timeout: 20000 });
  // seek forward through time so the particle integration matches a real render
  let t = 0;
  for (const target of times) {
    while (t < target) { t = Math.min(target, t + 1 / 30); await p.evaluate((x) => window.__seek(x), t); }
    await p.screenshot({ path: `/tmp/claude-0/s/394849311271/scratchpad/tv_${target}.png` });
  }
  console.log('duration', await p.evaluate(() => window.__duration), 'cues', await p.evaluate(() => window.__cues.length), errs);
  await b.close();
})();
