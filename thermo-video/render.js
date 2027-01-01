// Renders index.html frame by frame to frames/ (JPEG, 30 fps) and writes cues.json for the sound track.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const out = process.argv[2];
  const fps = 30;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'index.html'));
  await p.waitForFunction(() => window.__ready, null, { timeout: 20000 });
  const dur = await p.evaluate(() => window.__duration);
  fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify({ dur, cues: await p.evaluate(() => window.__cues) }));
  const n = Math.ceil(dur * fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.__seek(t), i / fps);
    await p.screenshot({ path: path.join(out, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
  }
  console.log('frames', n, 'errors', errs);
  await b.close();
})();
