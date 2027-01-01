// node render.js <outdir> [workers]      full render: 30 fps JPEG frames (repeated frames are hard links) + cues.json
// node render.js <outdir> at t1 t2 ...   stills only
// node render.js <outdir> info           durations and checks
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, mode, ...rest] = process.argv.slice(2), errs = []; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch();
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 }).catch((e) => { console.log(errs); throw e; }); return p; };
  const shot = async (p, t, f) => { await p.evaluate((x) => window.__seek(x), t); await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 92 }); };
  const p = await open(), d = await p.evaluate(() => ({ dur: __duration, cues: __cues, marks: __marks, warn: __warn, items: __items, moving: __busy.reduce((a, [x, y]) => a + y - x, 0) }));
  if (mode === 'info') { fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(d)); console.log(JSON.stringify({ dur: d.dur, moving: d.moving, cues: d.cues.length, items: d.items.length, warn: d.warn })); }
  else if (mode === 'at') for (const t of rest) await shot(p, +t, `s_${t}.jpg`);
  else {
    fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(d)); const n = Math.ceil(d.dur * 30), W = +(mode || 4), pages = [p]; while (pages.length < W) pages.push(await open());
    const name = (i) => String(i).padStart(5, '0') + '.jpg'; let next = 0;
    await Promise.all(pages.map(async (q) => { while (next < n) { const a = next, e = Math.min(a + 90, n); next += 90; const S = await q.evaluate(([a, e]) => Array.from({ length: e - a }, (_, i) => __still((a + i) / 30)), [a, e]); let last = 0; for (let i = a; i < e; i++) { const f = path.join(out, name(i)); if (fs.existsSync(f)) { last = 0; continue; } const s = S[i - a]; if (s && s === last) fs.linkSync(path.join(out, name(i - 1)), f); else { await shot(q, i / 30, 'tmp' + name(i)); fs.renameSync(path.join(out, 'tmp' + name(i)), f); } last = s; } } }));
    console.log('frames', n);
  }
  console.log('errors', errs); await b.close();
})();
