/* Builds one paused GSAP timeline from data.js. __seek(t) draws the frame at t; __still(t) names a frame that repeats; __cues lists every sound. */
(() => {
  const root = document.getElementById('root'), ctx = document.getElementById('stage').getContext('2d'), tl = gsap.timeline({ paused: true }), cues = [], segs = [], marks = [], warn = [], stops = [];
  const KEY = new Set([1, 3, 5, 13, 17, 21, 23, 28, 32, 35, 46, 51, 57, 67, 77, 91, 94, 96, 102, 110, 125, 134, 138, 144, 147, 151]);
  const RULE = { Definition: 'بالتعريف', Corner: 'ركن حاد', Concept: 'مفهوم', Repeat: 'اشتقاق متكرر', Pattern: 'نمط', Power: 'قاعدة الأس', Sum: 'جمع', Rewrite: 'أعد الكتابة', Product: 'قاعدة الضرب', '3 factors': '3 عوامل', Quotient: 'قاعدة القسمة', 'Simplify first': 'بسّط أول', Chain: 'قاعدة السلسلة', '3 layers': '3 طبقات', nested: 'متداخلة', Basic: 'قانون مباشر', Logarithmic: 'خذ ln أول', Evaluate: 'احسب القيمة', Show: 'أثبت', Verify: 'تحقق', Simplify: 'بسّط', Implicit: 'اشتقاق ضمني', 'Second derivative': 'المشتقة الثانية' };
  const cue = (t, type, db) => cues.push({ t: +t.toFixed(3), type, db });
  const el = (cls, html, p) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html || ''; if (p) p.appendChild(d); return d; };
  const tex = (s, d) => katex.renderToString(s, { displayMode: false, output: 'html', strict: false, throwOnError: true }), dtex = (s) => tex('\\displaystyle ' + s);
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function rich(p, s) { // Arabic or English line with $math$, `terms` and **bold**; one span per word
    const out = []; let glue = false;
    s.split(/(\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*)/).forEach((x) => {
      if (!x) return; const add = (h, sp) => { if (glue && out.length) { out.at(-1).insertAdjacentHTML('beforeend', h); } else { const w = document.createElement('span'); w.className = 'w'; w.innerHTML = h; if (out.length) p.appendChild(document.createTextNode(' ')); p.appendChild(w); out.push(w); } glue = !sp; };
      if (x[0] === '$') return add(`<span class="mm">${tex(x.slice(1, -1))}</span>`); if (x[0] === '`') return add(`<bdi class="t">${esc(x.slice(1, -1))}</bdi>`); if (x.startsWith('**')) return add(`<b>${x.slice(2, -2)}</b>`);
      if (/^\s/.test(x)) glue = false; const a = x.trim().split(/\s+/).filter(Boolean); a.forEach((w, i) => { add(esc(w), true); glue = i === a.length - 1 && !/\s$/.test(x); });
    });
    return out;
  }
  const flow = (els, t, st = .06) => { tl.fromTo(els, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .26, ease: 'power3.out', stagger: st }, t); els.forEach((_, i) => cue(t + i * st, 'key', -24)); return t + els.length * st; };
  const nw = (s) => s.replace(/\$[^$]+\$/g, 'm m').split(/\s+/).length;
  const pop = (d, t, type = 'click', db = -10) => { tl.fromTo(d, { opacity: 0, scale: .88, y: 14, transformOrigin: '0 50%' }, { opacity: 1, scale: 1, y: 0, duration: .38, ease: 'back.out(1.7)' }, t); cue(t, type, db); };
  const squeeze = (d, size, max) => { const s = d.firstChild, w = s.getBoundingClientRect().width; if (w > max) { d.style.fontSize = `${Math.floor(size * max / w)}px`; if (size * max / w < 34) warn.push(['small', d.textContent.slice(0, 30), Math.floor(size * max / w)]); } };
  function fit(box, max, grow = 1.28) { // shrink to fit, or grow a short page up to 1.28x
    let lo = .55, hi = 1; if (box.offsetHeight <= max) { const w = Math.max(1, ...[...box.querySelectorAll('.eq > span, .ans, .fm > span, .rem .mm')].map((e) => e.offsetWidth)); hi = Math.min(grow, 916 / w); if (hi < 1.04) return; lo = 1; } for (let i = 0; i < 9; i++) { const k = (lo + hi) / 2; box.style.width = `${920 / k}px`; box.offsetHeight * k <= max ? (lo = k) : (hi = k); } box.style.width = `${920 / lo}px`; box.style.transformOrigin = '0 0'; box.style.transform = `scale(${lo})`; if (lo < .82) warn.push(['fit', box.textContent.slice(0, 30), +lo.toFixed(2)]); }
  const page = (t) => { const b = el('item', '', root), i = el('', '', b); tl.set(b, { autoAlpha: 1 }, t); return [b, i]; };
  const off = (b, t) => tl.to(b, { autoAlpha: 0, y: -22, duration: .24, ease: 'power2.in' }, t - .24);
  const MAX = 980;

  function section(s, t) {
    const a = t, h = el('big', `<div class="en"><b>${s.n}</b>${s.en}</div><div class="ar">${s.ar}</div>`, root); if (h.firstChild.offsetHeight > 80) h.firstChild.style.fontSize = `${Math.floor(60 * .98)}px`; while (h.firstChild.offsetHeight > 82) h.firstChild.style.fontSize = `${parseInt(getComputedStyle(h.firstChild).fontSize) - 2}px`;
    tl.set(h, { autoAlpha: 1 }, t); tl.fromTo(h.firstChild, { opacity: 0, y: 40, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .6, ease: 'expo.out' }, t + .05); tl.fromTo(h.lastChild, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .4 }, t + .3); cue(t + .05, 'impact', -11); cue(t + .3, 'pop', -12); marks.push([s.n, t, s.en]); t += .9;
    let [b, i] = page(t), st = t; { const p = el('p', '', i); t = flow(rich(p, s.C.join(' ')), t); t = Math.max(t + .8, st + 1 + nw(s.C.join(' ')) * .27); } fit(i, MAX); stops.push(t - .5); off(b, t); cue(t, 'swipe', -15);
    [b, i] = page(t); el('lab', 'القوانين', i); pop(i.firstChild, t, 'pop', -12); t += .4; s.R.forEach((r) => { const d = el('fm', `<span>${dtex(r)}</span>`, i); squeeze(d, 50, 916); pop(d, t); t += .85; }); t += 1.2 + s.R.length * .75; fit(i, MAX); stops.push(t - .5); off(b, t); cue(t, 'swipe', -15);
    [b, i] = page(t); el('lab', 'لازم تعرف', i); pop(i.firstChild, t, 'pop', -12); t += .3; s.K.forEach((k) => { const z = t, d = el('p k', '', i); tl.fromTo(d, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, t); t = Math.max(flow(rich(d, k), t) + .5, z + .7 + nw(k) * .25); });
    { const l = el('lab r', 'غلط شائع', i); pop(l, t, 'thud', -8); t += .35; const z = t, d = el('p', '', i); d.style.color = '#ffc9c4'; t = Math.max(flow(rich(d, s.M.join(' ')), t) + .9, z + 1.2 + nw(s.M.join(' ')) * .27); } fit(i, MAX); stops.push(t - .5); off(b, t); cue(t, 'swipe', -15);
    [b, i] = page(t); el('lab', 'المصطلحات', i); pop(i.firstChild, t, 'pop', -12); t += .3; s.T.forEach(([e, r]) => { const d = el('tr', `<span>${e}</span><span>${r}</span>`, i); pop(d, t, 'click', -14); t += .5; }); t += 1 + s.T.length * .35; fit(i, MAX); stops.push(t - .5); off(b, t); off(h, t); cue(t, 'whoosh', -14);
    segs.push({ viz: s.viz, a, b: t, M: Math.min(t - a - 1, 8), sec: s, n: s.Q[0].n - 1 }); return t;
  }

  function question(q, s, t) {
    const a = t, rl = q.tag.split(/ \+ |, /), h = el('title', `<div class="no">Q${q.n}<small>السؤال ${q.n}</small></div><div class="rule">${q.tag}<span>${rl.map((r) => RULE[r] || (warn.push(['rule', r]), r)).join(' + ')}</span></div>`, root);
    { const r = h.lastChild, w = r.offsetWidth, m = 900 - h.firstChild.offsetWidth; if (w > m) r.style.fontSize = `${Math.floor(37 * m / w)}px`; }
    tl.set(h, { autoAlpha: 1 }, t); tl.fromTo(h.firstChild, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: .4, ease: 'expo.out' }, t); tl.fromTo(h.lastChild, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .4, ease: 'expo.out' }, t + .1); cue(t, 'pop', -11); marks.push([q.n, t]); t += .3;
    let [b, i] = page(t), z = t, has = 0, last = ''; const A = el('ask', '', i), ask = q.en || `Differentiate $\\displaystyle ${q.f}$${q.c ? ` , $${q.c}$` : ''}`;
    t = flow(rich(A, ask), t, .07); if (q.f && A.offsetHeight > 190) A.style.fontSize = '40px';
    const Z = el('askar', '', i); t = flow(rich(Z, q.ar), t + .05, .06); t = Math.max(t + .3, z + .9 + (q.en ? nw(q.en) * .16 + nw(q.ar) * .12 : .3));
    if (KEY.has(q.n)) { const y = el('try', 'جرّب تحلها قبل ما أكمل', b); pop(y, t, 'pop', -10); const th = el('think', '<i></i>', root); tl.set(th, { autoAlpha: 1 }, t); tl.fromTo(th.firstChild, { scaleX: 1 }, { scaleX: 0, duration: 3, ease: 'none' }, t); [0, 1, 2].forEach((k) => cue(t + k, 'plink' + k, -13)); t += 3; tl.set(th, { autoAlpha: 0 }, t); tl.set(y, { display: 'none' }, t); }
    // One block = a note with its equation, the answer, or a tip. A block that does not fit opens a new page that repeats the question and the last equation.
    const block = (make, play) => {
      const kept = [...i.childNodes]; let r = make();
      if (i.offsetHeight > MAX && has) {
        i.replaceChildren(...kept); fit(i, MAX, 1.12); t += .5; stops.push(t - .3); off(b, t); cue(t, 'swipe', -16); [b, i] = page(t);
        rich(el('rem', '', i), `Q${q.n}: ${q.f ? `$${q.f}$` : q.en}`); if (last) squeeze(el('eq', last, i), 49, 916);
        tl.fromTo([...i.children], { opacity: 0 }, { opacity: (k) => (k ? .5 : 1), duration: .25 }, t); t += .3; r = make();
      }
      has++; play(r);
    };
    const boxed = (cls, lab, s, rate) => block(() => { const d = el(cls, `<b>${lab}</b>`, i); return [d, rich(d, s)]; }, ([d, w]) => { const y = t; tl.fromTo(d, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .3 }, t); cue(t, 'pop', -12); t = Math.max(flow(w, t + .15, .05) + .5, y + 1 + nw(s) * rate); });
    if (q.I) boxed('idea', 'الفكرة:', q.I, .25);
    q.L.forEach(([n, m]) => block(() => { const d = el('nt', '', i), w = rich(d, n); let e = null; if (m) { e = el('eq', `<span>${dtex(m)}</span>`, i); squeeze(e, 49, 916); } return [w, e]; }, ([w, e]) => {
      const y = t; t = flow(w, t, .05) + .1; if (e) { last = e.innerHTML; pop(e, t); t = Math.max(t + 1.3 + Math.min(1.3, m.length / 80), y + .9 + nw(n) * .25); } else t = Math.max(t + .4, y + .9 + nw(n) * .26);
    }));
    block(() => { const e = el('ans', `<span>${dtex(q.A)}</span>`, i); squeeze(e, 54, 850); return e; }, (e) => { last = e.innerHTML; pop(e, t, 'ding', -12); t += 1.9 + Math.min(1, q.A.length / 90); });
    if (q.W) block(() => rich(el('warn', '', i), 'انتبه: ' + q.W), (w) => { const y = t; cue(t, 'thud', -8); t = Math.max(flow(w, t) + 1.5, y + 1.5 + nw(q.W) * .28); });
    if (q.P) boxed('tip', 'معلومة:', q.P, .27);
    t += .5; fit(i, MAX, 1.2); stops.push(t - .4); off(b, t); off(h, t); cue(t, 'swipe', -16);
    segs.push({ viz: q.viz, a, b: t, M: Math.max(2.6, Math.min(t - a - 1.4, 11)), sec: s, n: q.n }); return t;
  }
  function pick(t) { // how to choose the rule
    const a = t, h = el('big', '<div class="en">Which rule do I use?</div><div class="ar">كيف تعرف أي قاعدة تستخدم؟</div>', root); tl.set(h, { autoAlpha: 1 }, t); tl.fromTo(h, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: 'expo.out' }, t); cue(t, 'impact', -11); t += .8;
    const b = el('item', '', root); b.style.top = '400px'; tl.set(b, { autoAlpha: 1 }, t);
    [['x^{5},\\ \\sqrt{x},\\ \\tfrac{1}{x^{2}}', 'Power Rule', 'قاعدة الأس'], ['f\\cdot g', 'Product Rule', 'قاعدة الضرب'], ['\\tfrac{f}{g}', 'Quotient Rule', 'قاعدة القسمة'], ['(3x+1)^{5},\\ \\sin(x^{2})', 'Chain Rule', 'قاعدة السلسلة'], ['2^{x},\\ e^{x}', 'Exponential', 'القاعدة الأسية'], ['\\ln(\\dots)', "u' / u", 'مشتقة الداخل على الداخل'], ['x^{x}', 'Take ln first', 'خذ ln للطرفين'], ['x^{2}+y^{2}=25', 'Implicit', 'اشتقاق ضمني']].forEach(([m, e, r]) => { const d = el('tr', `<b style="font-weight:400;font-size:46px">${tex(m)}</b><div style="text-align:right;color:var(--ink)"><div style="color:var(--blue)">${e}</div><div style="direction:rtl;color:var(--gold);font-size:38px">${r}</div></div>`, b); pop(d, t); t += 1.25; });
    t += 2.4; stops.push(t - .5); off(b, t); off(h, t); cue(t, 'whoosh', -13); segs.push({ a, b: t, M: 0 }); return t;
  }
  function cover(id, t, dur) {
    const [x, h, y] = document.querySelectorAll(`${id} > div`), a = t; tl.set(id, { autoAlpha: 1 }, t); tl.fromTo(x, { opacity: 0 }, { opacity: 1, duration: .7 }, t + .2); cue(t + .2, 'swipe', -12); tl.fromTo(h, { opacity: 0, y: 80, filter: 'blur(18px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'expo.out' }, t + .5); cue(t + .55, 'impact', -6); tl.fromTo(y, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .8, ease: 'expo.out' }, t + 1.2); cue(t + 1.2, 'pop', -9);
    t += dur; tl.to(id, { autoAlpha: 0, y: -50, duration: .35, ease: 'power2.in' }, t - .35); cue(t, 'whoosh', -12); segs.push({ viz: LESSON[0].viz, a, b: t, M: dur - .8 }); return t;
  }
  let total = 0, busy = []; const $ = (i) => document.getElementById(i), bar = document.querySelector('#bar i');
  function build() {
    let t = cover('#c1', 0, 5.4); t = pick(t); for (const s of LESSON) { t = section(s, t); for (const q of s.Q) t = question(q, s, t); } t = cover('#c2', t, 5); total = t; tl.to({}, { duration: .01 }, total);
    const I = tl.getChildren(true, true, false).map((w) => [w.startTime() - .05, w.startTime() + w.totalDuration() + .05]); segs.forEach((g) => I.push([g.a - .05, g.a + Math.max(g.M, .4) + .1], [g.b - .35, g.b + .05])); I.sort((a, b) => a[0] - b[0]); for (const [a, b] of I) { const l = busy.at(-1); l && a <= l[1] ? (l[1] = Math.max(l[1], b)) : busy.push([a, b]); }
  }
  const still = (t) => { let lo = 0, hi = busy.length; while (lo < hi) { const m = (lo + hi) >> 1; busy[m][0] <= t ? (lo = m + 1) : (hi = m); } return lo && t > busy[lo - 1][1] ? lo : 0; };
  function seek(t) {
    tl.seek(t, false); ctx.clearRect(0, 0, 1080, 500); const g = segs.find((q) => t >= q.a && t < q.b); if (!g) return; $('head').style.opacity = $('bar').style.opacity = g.sec ? 1 : 0;
    if (g.sec) { $('sec').textContent = `${g.sec.n}  ${g.sec.en}`; $('cnt').textContent = `${g.n} / 152`; bar.style.width = `${g.n / 152 * 100}%`; }
    if (g.viz) { ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (t - g.a) / .3, (g.b - t) / .25)); DRAW(ctx, g.viz, Math.min(t - g.a, g.M + .01), g.M); ctx.restore(); }
  }
  Promise.all([...['500 40px "STIX Two Text"', 'italic 500 40px "STIX Two Text"', '600 40px "IBM Plex Sans Arabic"', '400 40px "IBM Plex Sans Arabic"', '700 40px "IBM Plex Sans Arabic"'].flatMap((f) => [document.fonts.load(f, 'Aλ'), document.fonts.load(f, 'سA')]), ...['Main', 'Math', 'Size1', 'Size2', 'Size3', 'Size4', 'AMS'].map((f) => document.fonts.load(`${f === 'Math' ? 'italic ' : ''}40px KaTeX_${f}`, 'A'))]).then(() => {
    build(); Object.assign(window, { __duration: total, __cues: cues.sort((a, b) => a.t - b.t), __marks: marks, __warn: warn, __items: stops, __still: still, __busy: busy, __seek: seek }); seek(0); window.__ready = true;
  });
})();
