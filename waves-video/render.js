// node render.js <outdir> [workers]      full render, 30 fps JPEG frames + cues.json
// node render.js <outdir> at t1 t2 ...   stills only
// node render.js <outdir> info           print durations and checks
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, mode, ...rest] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), errs = [];
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 }).catch((e) => { console.log(errs); throw e; }); return p; };
  const shot = async (p, t, f) => { await p.evaluate((x) => window.__seek(x), t); await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 92 }); };
  const p = await open();
  const d = await p.evaluate(() => ({ dur: __duration, cues: __cues, marks: __marks, warn: __warn, items: __items, track: __track }));
  if (mode === 'info') console.log(JSON.stringify({ dur: d.dur, cues: d.cues.length, marks: d.marks, warn: d.warn, items: d.items, track: d.track.map((x) => +x.t.toFixed(1)) }));
  else if (mode === 'at') for (const t of rest) await shot(p, +t, `s_${t}.jpg`);
  else {
    fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(d));
    const n = Math.ceil(d.dur * 30), W = +(mode || 4), pages = [p]; while (pages.length < W) pages.push(await open());
    let next = 0; await Promise.all(pages.map(async (q) => { while (next < n) { const a = next; next += 60; for (let i = a; i < Math.min(a + 60, n); i++) await shot(q, i / 30, String(i).padStart(5, '0') + '.jpg'); } }));
    console.log('frames', n);
  }
  console.log('errors', errs); await b.close();
})();
