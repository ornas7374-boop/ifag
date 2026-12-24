/* 02  RIMAL: a desert district. Street, masterplan, block, building, home. */
import { RM, Seq, Stage, at, clamp, ease, el, img, lerp, mil, pin, ramp, show, tab, $, $$ } from './core.js';

const A = 'assets/p2/';
const CHAIN = ['street', 'aerial', 'cluster', 'building'];
const PIC = { street: 'str', aerial: 'aer', cluster: 'clu', building: 'bld' };
// focal points: what must stay in view when the window is narrow
const FOCUS = { street: [960, 520], aerial: [900, 430], cluster: [760, 430], building: [760, 470] };
const AREAS = { green: { u: 300, v: 610, z: 1.75 }, lakes: { u: 1330, v: 250, z: 1.9 } };
const SOLD = new Set(['A2', 'A3', 'B3', 'C3', 'C4']);
const KIND = { A: { t: 'Garden side home', bed: 3, bath: 3, m2: 158, bal: 9, face: 'North east' }, B: { t: 'Through home', bed: 2, bath: 2, m2: 121, bal: 6, face: 'East and west' }, C: { t: 'Corner home', bed: 3, bath: 4, m2: 186, bal: 14, face: 'South east' } };
const price = (u) => KIND[u.t].m2 * 9800 + u.f * 26000;
const TEXT = {
  aerial: ['Rimal masterplan', 'A walkable district of 1,900 homes around one long boulevard, a green belt and six lakes. Pick Block 300 to meet its buildings.'],
  cluster: ['Block 300', 'Eight mid-rise buildings on the boulevard, five minutes on foot from the lakes. Building 304 is open for sale today.'],
  building: ['Building 304', 'Twelve homes over a shaded arcade. White outlines are available, red ones are sold. Pick a home to see it.'],
  green: ['The green belt', 'Forty hectares of native trees shelter the homes from the wind and keep the evening paths cool.'],
  lakes: ['Six lakes', 'Rain and reused water fill six lakes along the eastern edge, joined by a three kilometre running loop.'],
  pay: ['Payment plan', '10% on booking, 40% during construction in eight quarterly payments, 50% at handover. No interest and no hidden fees.'],
};
const THUMBS = [['aerial', 'Overview'], ['street', 'Boulevard'], ['cluster', 'Block 300'], ['building', 'Building 304'], ['green', 'Green belt'], ['lakes', 'Lakes']];
const PLACES = [[5, 'Clinic', 'plus'], [3, 'Fitness club', 'spin'], [1, 'Café', 'cup']];

export default function create(root, shell) {
  root.innerHTML = `
  <div class="stage"></div>
  <svg class="r-sold" aria-hidden="true"></svg><svg class="r-map"></svg>
  <div class="r-tags"></div>
  <header class="r-head"><nav aria-label="Rimal"><button type="button" data-v="aerial">Masterplan</button><button type="button" data-v="cluster">Buildings</button><button type="button" data-v="building">Homes</button><button type="button" data-t="pay">Payment plan</button></nav><button type="button" class="r-cta" data-ask="Rimal district">Contact us</button></header>
  <button class="r-back" type="button">${shell.icon('left')}<span></span></button>
  <div class="r-text" aria-live="polite"><h2></h2><p></p></div>
  <div class="r-home"><p class="r-logo" lang="ar" dir="rtl">رمال</p><h1>Your place to settle</h1><button type="button">Explore</button></div>
  <div class="r-thumbs" role="group" aria-label="Views">${THUMBS.map(([k, n], i) => `<button type="button" data-v="${k}"><img src="${A}th/${i}.webp" alt="" width="72" height="58" loading="lazy"><span>${n}</span></button>`).join('')}</div>
  <button class="r-compass" type="button" aria-label="Back to the overview">${shell.icon('compass')}</button>
  <div class="pt r-tippt"><div class="r-tip in"></div></div>
  <aside class="r-unit" aria-live="polite"></aside>`;
  const st = new Stage($('.stage', root)), host = st.host, g = st.g;
  const S = { v: 'street', k: 0, hop: null, z: 1, u: 800, w: 450, pan: [0, 0], push: 0, unit: null, car: -1, area: null, open: false };
  const P = {}; let dirty = true, busy = false, J = null, homeOn = false;
  const paint = () => { dirty = true; };
  const seq = { a: new Seq(A + 'a', 16), c: new Seq(A + 'c', 11), b: new Seq(A + 'b', 11) };
  // hop: sequence and whether it is stored in this direction
  const HOP = { 'street>aerial': ['a', 1], 'aerial>street': ['a', 0], 'aerial>cluster': ['c', 0], 'cluster>aerial': ['c', 1], 'cluster>building': ['b', 0], 'building>cluster': ['b', 1] };
  const need = (k) => img(`${A}${k}.webp`).then((i) => { P[k] = i; paint(); return i; });

  /* ---------- drawing ---------- */
  function cam(v = S.v) {
    const f = FOCUS[v], n = st.W / st.H, z = S.z, tight = n < 1.45;
    const u = z > 1.001 ? S.u : tight ? f[0] : 800, w = z > 1.001 ? S.w : 450;
    return st.look(u - S.pan[0], w - S.pan[1], st.cover * z * (1 + 0.09 * S.push));
  }
  function draw() {
    if (S.hop) {
      const [n, rev, from, to] = S.hop, q = seq[n], x = (rev ? 1 - S.k : S.k) * (q.n - 1), i = Math.floor(x), f = x - i;
      cam(S.k < 0.5 ? from : to); const m0 = { ...st.m }; cam(from); const a = { ...st.m }; cam(to); const b = { ...st.m }; st.m = { s: lerp(a.s, b.s, S.k), x: lerp(a.x, b.x, S.k), y: lerp(a.y, b.y, S.k) }; void m0;
      st.put(q.at(i)); if (f > 0.02) st.put(q.at(i + 1), f);
      const e0 = 1 - ramp(S.k, 0, 0.1), e1 = ramp(S.k, 0.9, 1); if (e0) st.put(P[PIC[from]], e0); if (e1) st.put(P[PIC[to]], e1);
    } else { cam(); st.put(P[PIC[S.v]]); if (S.v === 'building' && S.car >= 0) car(); }
  }
  // the white car passes behind the palms
  function car() {
    const R = J.road, x = S.car * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)), f = x - i, a = R[i], b = R[i + 1], u = lerp(a[0], b[0], f), v = lerp(a[1], b[1], f), k = lerp(a[2], b[2], f);
    const [cx, cy, cw, ch] = J.car; st.put(P.car, 1, u + cx * k, v + cy * k, cw * k, ch * k); if (P.palms) st.put(P.palms);
  }

  /* ---------- overlays ---------- */
  const map = $('.r-map', root), soldS = $('.r-sold', root), tags = $('.r-tags', root), tipP = $('.r-tippt', root), tip = $('.r-tip', root), text = $('.r-text', root), backB = $('.r-back', root), home = $('.r-home', root), thumbs = $('.r-thumbs', root), unit = $('.r-unit', root), head = $('.r-head', root);
  const poly = (p) => p.map(([u, v]) => st.pt(u, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const T = [];
  function place() { // keep every overlay glued to the picture
    if (S.hop || !J) return; cam();
    $$('polygon,polyline', map).forEach((n) => n.setAttribute('points', poly(n._p))); $$('polygon', soldS).forEach((n) => n.setAttribute('points', poly(n._p)));
    T.forEach(([n, u, v, dy]) => { const [x, y] = st.pt(u, v); pin(n, x, y + (dy || 0)); });
  }
  const svg = (t, c, p) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); n.setAttribute('class', c); n._p = p; return n; };
  function tagEl(cls, html, u, v, dy) { const n = el('div', 'pt ' + cls, html); tags.append(n); T.push([n, u, v, dy]); return n; }
  function clear() { map.textContent = ''; soldS.textContent = ''; tags.textContent = ''; T.length = 0; show(tip, false, { d: 0.12 }); }
  function overlay() {
    clear(); if (!J || S.hop) return;
    if (S.v === 'aerial' && !S.area) {
      const p = svg('polygon', 'blk', J.block300); act(p, 'Open Block 300', () => go('cluster')); map.append(p);
      const n = tagEl('r-blk', '<button type="button" tabindex="-1">Block 300<small>8 buildings</small></button>', 1075, 548, 0); $('button', n).onclick = () => go('cluster');
      p.addEventListener('pointerenter', () => n.classList.add('on')); p.addEventListener('pointerleave', () => n.classList.remove('on')); n.onpointerenter = () => p.classList.add('on'); n.onpointerleave = () => p.classList.remove('on');
    }
    if (S.v === 'cluster') {
      J.bld.slice(0, 8).forEach((b) => {
        const no = 308 - b.i, open = no === 304, p = svg('polygon', 'bl' + (open ? ' open' : ''), b.poly), n = tagEl('r-bl' + (open ? ' open' : ''), `<button type="button" tabindex="-1"><b>Building ${no}</b><small>${open ? '7 homes left' : no < 304 ? 'Sold out' : 'Opens soon'}</small></button>`, b.top[0], b.top[1], -10);
        const f = open ? () => go('building') : () => shell.ask(`Rimal, building ${no} (${no < 304 ? 'waitlist' : 'launch list'})`);
        act(p, `Building ${no}, ${open ? '7 homes left' : no < 304 ? 'sold out' : 'opens soon'}`, f); $('button', n).onclick = f; map.append(p);
        const on = (k) => () => { p.classList.toggle('on', k); n.classList.toggle('on', k); }; p.addEventListener('pointerenter', on(true)); p.addEventListener('pointerleave', on(false)); n.onpointerenter = on(true); n.onpointerleave = on(false);
      });
      PLACES.forEach(([i, t, ic]) => { const b = J.bld[i]; tagEl('r-pl', `<i>${shell.icon(ic)}</i><span>${t}</span>`, b.base[0] + 46, b.base[1] - 4); });
    }
    if (S.v === 'building' && !S.unit) {
      J.units.forEach((u) => {
        const s = SOLD.has(u.id2); if (s) soldS.append(svg('polygon', 'sd', u.poly)); const p = svg('polygon', s ? 'un sold' : 'un', u.poly); p._u = u; act(p, `Home ${u.id2}, ${s ? 'sold' : 'available, ' + mil(price(u))}`, () => (s ? shell.ask(`Rimal, building 304, home ${u.id2} (waitlist)`) : pick(u)));
        const over = (e) => { hoverUnit(u, s, e); }; p.addEventListener('pointerenter', over); p.addEventListener('pointermove', over); p.addEventListener('focus', () => hoverUnit(u, s)); p.addEventListener('pointerleave', () => show(tip, false, { d: 0.12 })); p.addEventListener('blur', () => show(tip, false, { d: 0.12 })); map.append(p);
      });
    }
    map.setAttribute('width', st.W); map.setAttribute('height', st.H); soldS.setAttribute('width', st.W); soldS.setAttribute('height', st.H); place();
    gsap.fromTo([map, soldS, ...tags.children], { opacity: 0 }, { opacity: 1, duration: RM ? 0.01 : 0.22, stagger: 0.015, overwrite: true });
  }
  function act(n, label, f) { n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0'); n.setAttribute('aria-label', label); n.addEventListener('click', () => { if (!moved) f(); }); n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
  function hoverUnit(u, s, e) {
    const k = KIND[u.t], [x, y] = e ? at(e, root) : st.pt((u.poly[0][0] + u.poly[1][0]) / 2, u.poly[0][1] - 40);
    if (tip._id !== u.id2) { tip._id = u.id2; tip.innerHTML = `<b>Home ${u.id2}</b><span>${k.bed} bed · ${k.m2} m²</span><em class="${s ? 'no' : ''}">${s ? 'Sold' : mil(price(u))}</em>`; }
    const w = tip.offsetWidth, h = tip.offsetHeight; pin(tipP, clamp(x + 18, 10, st.W - w - 10), clamp(y - h - 16, 60, st.H - h - 10)); show(tip, true, { y: 6, d: 0.16 });
  }
  function words(k) { const t = TEXT[k]; $('h2', text).textContent = t[0]; $('p', text).textContent = t[1]; }
  function ui() {
    const v = S.area || S.v, on = !S.hop, hm = S.v === 'street';
    root.dataset.view = v; backB.setAttribute('aria-label', S.unit ? 'Back to Building 304' : S.v === 'building' ? 'Back to Block 300' : S.v === 'cluster' || S.area ? 'Back to the masterplan' : 'Back to the boulevard');
    $('span', backB).textContent = S.unit ? 'Building 304' : S.v === 'building' ? 'Block 300' : S.v === 'cluster' || S.area ? 'Masterplan' : 'Boulevard';
    show(backB, !hm, { x: -10 }); if (!hm && !S.unit) words(v); show(text, !hm && !S.unit, { x: -14 }); show(thumbs, !hm && !S.unit, { y: 14 });
    $$('[data-v]', root).forEach((b) => (b.dataset.v === v ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    if (hm !== homeOn) { homeOn = hm; if (hm) { home.inert = false; gsap.killTweensOf(home); gsap.fromTo(home, { autoAlpha: 0, y: RM ? 0 : 40 }, { autoAlpha: 1, y: 0, duration: RM ? 0.01 : 0.3 * S.fast, ease: 'power3.out' }); } }
    void on;
  }
  S.fast = 1;
  // the greeting rises out of the frame, then the camera leaves
  const rise = (d) => { homeOn = false; home.inert = true; return gsap.to(home, { y: RM ? 0 : -st.H * 0.42, autoAlpha: 0, duration: RM ? 0.01 : d, ease: 'power2.in' }); };

  /* ---------- moves ---------- */
  async function go(to, o = {}) {
    if (busy) return; if (to === 'green' || to === 'lakes') return area(to);
    if (S.unit) await closeUnit(); if (S.area) await area(null);
    if (S.v === to) return; busy = true; clear(); S.pan = [0, 0]; stopCar();
    if (S.v === 'street' && !o.keep) { await rise(o.lift || 0.32); if (!o.d) await pause(0.02); }
    const i0 = CHAIN.indexOf(S.v), i1 = CHAIN.indexOf(to), n = Math.abs(i1 - i0), d = (o.d || (n > 1 ? 0.62 : 0.85)) * (RM ? 0.001 : 1); let wait = null;
    for (let s = 0; s < n; s++) {
      const a = CHAIN[i0 + s * Math.sign(i1 - i0)], b = CHAIN[i0 + (s + 1) * Math.sign(i1 - i0)], [q, rev] = HOP[`${a}>${b}`];
      if (!P[PIC[b]] || !seq[q].f.some(Boolean)) { root.classList.add('wait'); wait = Promise.all([need(PIC[b]), seq[q].load()]); await wait; root.classList.remove('wait'); }
      S.hop = [q, rev, a, b]; S.k = 0; S.fast = Math.min(1, d / 0.5);
      if (s === n - 1) { S.v = b; ui(); }
      await new Promise((ok) => gsap.to(S, { k: 1, duration: d, ease: n > 1 ? (s === 0 ? 'power1.in' : s === n - 1 ? 'power1.out' : 'none') : 'power1.inOut', onUpdate: paint, onComplete: ok }));
      S.v = b; S.hop = null;
    }
    busy = false; ui(); overlay(); paint(); startCar();
  }
  const pause = (t) => new Promise((ok) => gsap.delayedCall(t, ok));
  function area(k) {
    if (S.v !== 'aerial') return go('aerial').then(() => k && area(k)); if (busy) return Promise.resolve(); busy = true; clear(); S.pan = [0, 0]; const a = k ? AREAS[k] : null, first = S.z <= 1.001; if (first && a) { S.u = 800; S.w = 450; } S.area = k; ui();
    return new Promise((ok) => gsap.to(S, { z: a ? a.z : 1, u: a ? a.u : S.u, w: a ? a.v : S.w, duration: RM ? 0.001 : 0.9, ease: 'power2.inOut', onUpdate: paint, onComplete: () => { busy = false; overlay(); ok(); } }));
  }
  function pick(u, o = {}) {
    if (busy) return Promise.resolve(); busy = true; const k = KIND[u.t]; S.unit = u; clear(); ui();
    const left = J.units.filter((x) => !SOLD.has(x.id2));
    unit.innerHTML = `<h2>Home ${u.id2}</h2><p>${k.t}, floor ${u.f} of 4</p><dl>${[['Bedrooms', k.bed], ['Bathrooms', k.bath], ['Interior', `${k.m2} m²`], ['Balcony', `${k.bal} m²`], ['Facing', k.face], ['Handover', 'Q4 2027']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="r-price">${mil(price(u))}</p><div class="r-more" role="group" aria-label="Other available homes">${left.map((x) => `<button type="button" data-u="${x.id2}" aria-pressed="${x === u}">${x.id2}</button>`).join('')}</div><div class="r-foot"><em>Available</em><button type="button" class="r-cta" data-ask="Rimal, building 304, home ${u.id2}, ${mil(price(u))}">Reserve</button></div>`;
    $$('[data-u]', unit).forEach((b) => (b.onclick = () => { const x = left.find((q) => q.id2 === b.dataset.u); busy = false; S.unit = null; pick(x, { d: 0.01 }); }));
    unit._on = false; show(unit, true, { x: -18, d: o.d || 0.26 }); if (!RM && !(o.d && !o.push)) gsap.fromTo(st.cv, { filter: 'blur(0px)' }, { keyframes: [{ filter: 'blur(5px)', duration: o.push ? 0.1 : 0.18 }, { filter: 'blur(0px)', duration: 0.3 }], ease: 'none', delay: o.hold || 0, onComplete: () => { st.cv.style.filter = ''; } });
    return new Promise((ok) => gsap.to(S, { push: 1, duration: RM ? 0.001 : o.push || 0.55, delay: o.hold || 0, ease: o.push ? 'power1.in' : 'power2.inOut', onUpdate: paint, onComplete: () => { busy = false; ok(); } }));
  }
  function closeUnit() { if (!S.unit) return Promise.resolve(); S.unit = null; show(unit, false, { x: -14 }); return new Promise((ok) => gsap.to(S, { push: 0, duration: RM ? 0.001 : 0.35, ease: 'power2.inOut', onUpdate: paint, onComplete: () => { ui(); overlay(); ok(); } })); }
  let carT = null;
  function startCar(delay = 1.2, d = 5.2) { stopCar(); if (RM || S.v !== 'building' || !P.car) return; carT = gsap.fromTo(S, { car: 0 }, { car: 1, duration: d, delay, ease: 'none', repeat: -1, repeatDelay: 6, onUpdate: paint, immediateRender: false, onRepeat: paint }); }
  function stopCar() { if (carT) carT.kill(); carT = null; S.car = -1; }
  const back = () => (S.unit ? closeUnit() : S.area ? area(null) : go(S.v === 'building' ? 'cluster' : S.v === 'cluster' ? 'aerial' : 'street'));

  /* ---------- input ---------- */
  $$('[data-v]', root).forEach((b) => (b.onclick = () => go(b.dataset.v)));
  $('[data-t=pay]', root).onclick = async () => { if (S.v === 'street') await go('aerial'); if (S.unit) await closeUnit(); words('pay'); if (!RM) gsap.fromTo(text, { x: -10, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.3 }); };
  backB.onclick = back; $('.r-compass', root).onclick = () => (S.v === 'aerial' && !S.area ? go('street') : S.area ? area(null) : go('aerial')); $('button', home).onclick = () => go('aerial');
  let drag = null, moved = false;
  root.addEventListener('pointerdown', (e) => { if (!e.target.closest('.stage,.r-map')) return; moved = false; drag = [e.clientX, e.clientY, ...S.pan]; });
  addEventListener('pointermove', (e) => {
    if (!drag || busy || S.hop) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (Math.hypot(dx, dy) < 7 && !moved) return; moved = true; cam(); const s = st.m.s, f = FOCUS[S.v], tight = st.W / st.H < 1.45, u0 = S.z > 1.001 ? S.u : tight ? f[0] : 800, w0 = S.z > 1.001 ? S.w : 450, hx = st.W / 2 / s, hy = st.H / 2 / s;
    S.pan = [clamp(drag[2] + dx / s, Math.min(0, u0 - (1600 - hx)), Math.max(0, u0 - hx)), clamp(drag[3] + dy / s, Math.min(0, w0 - (900 - hy)), Math.max(0, w0 - hy))]; paint(); place(); show(tip, false);
  });
  addEventListener('pointerup', () => { drag = null; setTimeout(() => (moved = false), 0); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.v !== 'street') back(); });
  st.onsize = () => { overlay(); paint(); };
  [backB, text, thumbs, unit, tip].forEach((n) => { n._on = false; n.inert = true; gsap.set(n, { autoAlpha: 0 }); });
  gsap.set(home, { autoAlpha: 0 });

  return {
    el: root, S, stage: st,
    async load() {
      const j = await fetch(A + 'map.json').then((r) => r.json()); j.units.forEach((u) => (u.id2 = u.t + u.f)); j.units.sort((a, b) => a.f - b.f || a.t.localeCompare(b.t)); J = j;
      await Promise.all([need('str'), need('aer')]); seq.a.load().then(() => need('clu')).then(() => seq.c.load()).then(() => need('bld')).then(() => Promise.all([seq.b.load(), need('car'), need('palms')])).then(() => startCar());
    },
    ready: () => Promise.all([seq.a.load(), seq.b.load(), seq.c.load(), ...['str', 'aer', 'clu', 'bld', 'car', 'palms'].map(need)]),
    enter() { ui(); overlay(); paint(); startCar(); }, leave() { stopCar(); },
    tick() { if (dirty) { dirty = false; draw(); } },
    api: {
      go, area, pick: (id, o) => pick(J.units.find((u) => u.id2 === id), o), back, startCar, rise,
      jump(v) { gsap.killTweensOf(S); busy = false; S.hop = null; S.unit = null; S.area = null; S.z = 1; S.push = 0; S.pan = [0, 0]; S.v = v; if (v !== 'street') { homeOn = false; gsap.killTweensOf(home); gsap.set(home, { autoAlpha: 0 }); home.inert = true; } show(unit, false, { d: 0.01 }); ui(); overlay(); draw(); },
      block: () => st.pt(1075, 548), bld: (i) => st.pt(...J.bld[i].top), unitAt: (id) => { const u = J.units.find((q) => q.id2 === id), n = u.poly.length; return st.pt(u.poly.reduce((a, p) => a + p[0], 0) / n, u.poly.reduce((a, p) => a + p[1], 0) / n); },
      hot(id) { $$('polygon', map).forEach((p) => p.classList.toggle('on', !!id && (p._u ? p._u.id2 === id : id === true))); const u = J.units.find((q) => q.id2 === id); if (u) hoverUnit(u, SOLD.has(id)); else { show(tip, false, { d: 0.1 }); $$('.r-blk', tags).forEach((n) => n.classList.toggle('on', id === true)); } },
      pill: () => { const r = $('button', home).getBoundingClientRect(), h = root.getBoundingClientRect(); return [r.left - h.left + r.width / 2, r.top - h.top + r.height / 2]; }, backAt: () => { const r = backB.getBoundingClientRect(), h = root.getBoundingClientRect(); return [r.left - h.left + 16, r.top - h.top + r.height / 2]; },
    },
    reset() { this.api.jump('street'); },
  };
}
