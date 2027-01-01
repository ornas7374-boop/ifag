/* Builds one paused GSAP timeline from content.js. __seek(t) draws the frame at t; __cues lists every sound. */
(() => {
  const root = document.getElementById('root'), ctx = document.getElementById('stage').getContext('2d');
  const tl = gsap.timeline({ paused: true }), cues = [], segs = [], marks = [], warn = [], stops = [];
  const cue = (t, type, db) => cues.push({ t: +t.toFixed(3), type, db });
  const el = (cls, html = '', p) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; if (p) p.appendChild(d); return d; };
  const math = (s) => s.replace(/_(lost|gained|\w)/g, '<sub>$1</sub>').replace(/\^(-?\d+)/g, (_, x) => `<sup>${x.replace('-', '−')}</sup>`);
  function words(p, text) { // one span per word; *..* toggles the key colour, {..} is math kept left-to-right
    let on = false; const out = [];
    text.match(/\S*\{[^}]*\}\S*|\S+/g).forEach((raw, i) => {
      if (/^[،.:?؟,)]+$/.test(raw) && out.length) { out[out.length - 1].appendChild(document.createTextNode(raw)); return; }
      if (i) p.appendChild(document.createTextNode(' '));
      const s = document.createElement('span'); s.className = 'w';
      const m = raw.match(/^(.*?)\{(.*)\}(.*)$/);
      if (m) s.innerHTML = `${m[1]}<span class="m n">${math(m[2])}</span>${m[3]}`;
      else raw.split('*').forEach((part, j) => { if (j) on = !on; if (part) { const b = document.createElement('span'); if (on) b.className = 'k'; b.textContent = part; s.appendChild(b); } });
      p.appendChild(s); out.push(s);
    });
    return out;
  }
  const flow = (els, t, st, db = -23) => { tl.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', stagger: st }, t); els.forEach((_, i) => cue(t + i * st, 'key', db)); return t + els.length * st; };
  const nw = (s) => s.split(/\s+/).length;
  function pair(p, [en, ar], t, max = 1.3) {
    const n = en.length + ar.length, k = Math.min(max, n < 140 ? 1.3 : n < 230 ? 1.14 : n < 330 ? 1 : 0.92);
    const D = el('den', '', p), d = el('dar', '', p); D.style.fontSize = `${46 * k}px`; d.style.fontSize = `${43 * k}px`;
    const a = flow(words(D, en), t, 0.065); tl.fromTo(d, { borderTopColor: 'rgba(38,44,54,0)' }, { borderTopColor: 'rgba(38,44,54,1)', duration: 0.3 }, a + 0.1); cue(a + 0.15, 'pop', -14);
    return flow(words(d, ar), a + 0.25, 0.07);
  }
  function fit(box, max) { // largest scale at which the re-wrapped block still fits
    if (box.offsetHeight <= max) return; let lo = 0.6, hi = 1; for (let i = 0; i < 9; i++) { const k = (lo + hi) / 2; box.style.width = `${920 / k}px`; box.offsetHeight * k <= max ? (lo = k) : (hi = k); }
    box.style.width = `${920 / lo}px`; box.style.transformOrigin = '0 0'; box.style.transform = `scale(${lo})`; if (lo < 0.86) warn.push([box.innerText.slice(0, 40), +lo.toFixed(2)]);
  }
  const TOP = 850, MAX = 1830 - TOP;

  function lines(p, arr, t) {
    arr.forEach((h) => {
      const fin = h[0] === '!', d = el('ln m' + (fin ? ' box' : ''), `<span>${math(fin ? h.slice(1) : h)}</span>`, p), s = d.firstChild;
      if (s.offsetWidth > (fin ? 850 : 916)) d.style.fontSize = `${Math.floor((60 * (fin ? 850 : 916)) / s.offsetWidth)}px`;
      tl.fromTo(d, { opacity: 0, scale: 0.84, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'back.out(1.8)' }, t); cue(t, fin ? 'ding' : 'click', fin ? -12 : -9); t += fin ? 1.3 : 1.5;
    });
    return t;
  }

  function question(q, i, t0) {
    let t = t0; const mcq = !!q.o, n = q.n || i + 1;
    const h = el('title', `<div class="en">${q.sec ? `Q2 · ${n}` : `Question ${n}`}</div><div class="ar">${q.sec ? `السؤال الثاني · فقرة ${n}` : `السؤال ${n}`}</div>`, root);
    tl.set(h, { autoAlpha: 1 }, t); tl.fromTo(h.firstChild, { opacity: 0, y: 40, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out' }, t + 0.05); tl.fromTo(h.lastChild, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45 }, t + 0.25);
    cue(t + 0.05, 'impact', -17); cue(t + 0.25, 'plink' + (i % 3), -16); t += 0.6;

    const box = el('item', '', root), inn = el('', '', box); tl.set(box, { autoAlpha: 1 }, t);
    const a = t; t = pair(inn, q.q, t); const rows = [];
    if (mcq) {
      const short = typeof q.o[0] === 'string', long = !short && q.o.some((o) => o[0].length + o[1].length > 46);
      const g = el('opts' + (short ? ' two' : '') + (long ? ' long' : ''), '', inn); t += 0.2;
      q.o.forEach((o, j) => {
        const r = el('opt', `<b>${'ABCD'[j]}</b><div class="e">${math(short ? o : o[0])}</div>${short ? '' : `<div class="a">${o[1].replace(/\{([^}]*)\}/g, '<bdi dir="ltr">$1</bdi>')}</div>`}`, g); rows.push(r);
        tl.fromTo(r, { opacity: 0, x: -46 }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out' }, t); cue(t, 'pop', -11); t += long ? 1.0 : short ? 0.4 : 0.55;
      });
    }
    const all = q.q.join(' ') + (mcq && typeof q.o[0] !== 'string' ? ' ' + q.o.flat().join(' ') : '');
    t = Math.max(t + 0.3, a + 1 + nw(all) * 0.17);
    // three seconds to think
    const th = el('think', '<i></i>', root); tl.set(th, { autoAlpha: 1 }, t); tl.fromTo(th.firstChild, { scaleX: 1 }, { scaleX: 0, duration: 3, ease: 'none' }, t); [0, 1, 2].forEach((k) => cue(t + k, 'plink' + k, -13)); t += 3; tl.set(th, { autoAlpha: 0 }, t);
    if (mcq) {
      const key = q.key ?? q.a;
      rows.forEach((r, j) => { if (j !== q.a && j !== key) tl.to(r, { opacity: 0.42, duration: 0.3 }, t); });
      if (key !== q.a) { rows[key].appendChild(el('chip', 'إجابة الملف')); rows[q.a].appendChild(el('chip g', 'الصحيح علميًا')); tl.set(rows[key].lastChild, { opacity: 0 }, 0); tl.set(rows[q.a].lastChild, { opacity: 0 }, 0); tl.to(rows[key], { borderColor: '#f2c14e', duration: 0.3 }, t); tl.to(rows[key].lastChild, { opacity: 1, duration: 0.3 }, t); cue(t, 'pop', -9); t += 1.3; tl.to(rows[q.a].lastChild, { opacity: 1, duration: 0.3 }, t); }
      const r = rows[q.a]; tl.to(r, { borderColor: '#7fd18b', backgroundColor: 'rgba(127,209,139,.14)', duration: 0.3 }, t); tl.fromTo(r, { scale: 1 }, { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1 }, t); tl.to(r.firstChild, { backgroundColor: '#7fd18b', color: '#0d1015', duration: 0.3 }, t); cue(t, 'ding', -9); t += key !== q.a ? 2.6 : 2.1;
    }
    fit(inn, MAX);
    tl.to(box, { autoAlpha: 0, y: -24, duration: 0.28, ease: 'power2.in' }, t - 0.28); cue(t, 'swipe', -15);

    const sAt = t, b2 = el('item', '', root), i2 = el('', '', b2); tl.set(b2, { autoAlpha: 1 }, t);
    const letter = mcq ? `<em>${'ABCD'[q.a]}</em>` : ''; const g = el('tag', `${letter}${q.sol ? 'Solution<bdi>الحل</bdi>' : 'Why?<bdi>ليش؟</bdi>'}`, i2); tl.fromTo(g, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35 }, t); cue(t, 'pop', -13); t += 0.35;
    if (q.why) { const s = t; t = pair(i2, q.why, t, 1.2); t = Math.max(t + 0.4, s + (q.sol ? 1.5 : 1.2) + nw(q.why.join(' ')) * 0.24); if (q.sol) i2.lastChild.style.marginBottom = '34px'; }
    if (q.sol) t = lines(i2, q.sol, t) + 1.1;
    if (q.note) { const d = el('dar note', '', i2); t = flow(words(d, q.note), t - 0.6, 0.07) + 3; }
    if (!q.why && !q.note) t += 0.4;
    fit(i2, MAX); tl.to(b2, { autoAlpha: 0, y: -24, duration: 0.28, ease: 'power2.in' }, t - 0.28); tl.to(h, { autoAlpha: 0, y: -26, duration: 0.28, ease: 'power2.in' }, t - 0.28); cue(t, 'whoosh', -15);
    segs.push({ viz: q.viz[0], p: q.viz[1] || {}, a: t0, b: t, sAt }); marks.push([q.sec ? `Q2.${n}` : n, t0]); stops.push([sAt - 0.6, t - 0.6]);
    return t;
  }

  let total = 0; const cnt = document.getElementById('cnt'), bar = document.querySelector('#bar i');
  function cover(id, t, dur) {
    const [c, h, a] = document.querySelectorAll(`${id} > div`); tl.set(id, { autoAlpha: 1 }, t);
    tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.8 }, t + 0.2); cue(t + 0.2, 'swipe', -12);
    tl.fromTo(h, { opacity: 0, y: 80, filter: 'blur(18px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out' }, t + 0.6); cue(t + 0.65, 'impact', -6);
    tl.fromTo(a, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, t + 1.3); cue(t + 1.3, 'pop', -9);
    tl.to(id, { autoAlpha: 0, y: -50, duration: 0.4, ease: 'power2.in' }, t + dur - 0.4); segs.push({ viz: 'cover', p: {}, a: t, b: t + dur, sAt: 1e9 }); return t + dur;
  }
  function build() {
    tl.set('#head,#bar', { opacity: 0 }, 0); let t = cover('#c1', 0, 5.6); cue(t, 'whoosh', -12); tl.to('#head,#bar', { opacity: 1, duration: 0.4 }, t);
    Q.forEach((q, i) => { t = question(q, i, t); });
    tl.to('#head,#bar', { opacity: 0, duration: 0.3 }, t); t = cover('#c2', t, 4.8); total = t; tl.to({}, { duration: 0.01 }, total);
  }
  function seek(t) {
    tl.seek(t, false); ctx.clearRect(0, 0, 1080, 480); const g = segs.find((q) => t >= q.a && t < q.b); if (!g) return;
    const i = segs.indexOf(g); if (i > 0 && i <= Q.length) { cnt.textContent = Q[i - 1].sec ? `Q2 · ${Q[i - 1].n} / 3` : `${i} / 29`; bar.style.width = `${((i - 1 + (t - g.a) / (g.b - g.a)) / Q.length) * 100}%`; }
    const s = t >= g.sAt ? 1 : 0, u = s ? t - g.sAt : t - g.a; c = ctx; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (t - g.a) / 0.35, (g.b - t) / 0.3)); VIZ[g.viz]({ t: t - g.a, s, u, p: g.p }); ctx.restore();
  }
  Promise.all(['500 40px "STIX Two Text"', 'italic 500 40px "STIX Two Text"', '600 40px "IBM Plex Sans Arabic"', '400 40px "IBM Plex Sans Arabic"', '700 40px "IBM Plex Sans Arabic"'].flatMap((f) => [document.fonts.load(f, 'Aλρ'), document.fonts.load(f, 'سA')])).then(() => {
    build(); Object.assign(window, { __duration: total, __cues: cues.sort((a, b) => a.t - b.t), __marks: marks, __warn: warn, __items: stops, __track: [], __seek: seek }); seek(0); window.__ready = true;
  });
})();
