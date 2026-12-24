/* 03  MAWJ HOUSE: turn the building in your hands, filter its homes, open one. */
import { RM, Seq, Stage, at, clamp, ease, el, img, lerp, mil, pin, ramp, show, tab, $, $$ } from './core.js';

const A = 'assets/p3/', N = 60, AZ0 = -42.6, STEP = 360 / N, D2R = Math.PI / 180;
/* ---------- the building, in metres (same numbers as the model) ---------- */
const X = 36.3, Y = 28.85, ZB = 6.16, ZT = 50.86, ZR = 54.56, INS = 2.96, OUT = 0.95, TOP = 14;
const foot = (f) => (f === TOP ? ZT : f === 1 ? ZB : ZB + 3.9 + 3.4 * (f - 2));
const head = (f) => (f === TOP ? ZR : f === 1 ? ZB + 3.9 : ZB + 3.9 + 3.4 * (f - 1));
// what each face is split into, u runs left to right seen from outside; the gaps are lift cores
const SPLIT = {
  low: { A: [[-36.3, -24.5], [-24.5, -11.7], [-11.7, -1.9], [1.9, 10.7], [10.7, 25.3], [25.3, 36.3]], R: [[-28.85, -12.4], [-12.4, -2.1], [0.6, 9.8], [9.8, 28.85]], B: [[-36.3, -25.3], [-25.3, -10.7], [-10.7, -1.9], [1.9, 11.7], [11.7, 24.5], [24.5, 36.3]], L: [[-28.85, -11.9], [-11.9, -2.7], [0.4, 9.9], [9.9, 28.85]] },
  high: { A: [[-36.3, -11.2], [-11.2, -1.9], [1.9, 10.7], [10.7, 36.3]], R: [[-28.85, -15.3], [-15.3, -2.1], [0.6, 10.4], [10.4, 28.85]], B: [[-36.3, -10.7], [-10.7, -1.9], [1.9, 11.2], [11.2, 36.3]], L: [[-28.85, -15.4], [-15.4, -2.7], [0.4, 9.9], [9.9, 28.85]] },
  top: { A: [[-33.34, -14.6], [-14.6, -1.9], [1.9, 14.6], [14.6, 33.34]], R: [[-25.89, -2.1], [0.6, 25.89]], B: [[-33.34, -14.6], [-14.6, -1.9], [1.9, 14.6], [14.6, 33.34]], L: [[-25.89, -2.7], [0.4, 25.89]] },
};
const FACES = ['A', 'R', 'B', 'L'], SIDE = { A: 'South', R: 'East', B: 'North', L: 'West' }, CORNER = { AR: 'South east', RB: 'North east', BL: 'North west', LA: 'South west' };
const NORMAL = { A: -90, R: 0, B: 90, L: 180 };
/** a point on a face, pushed out by v */
const P3 = (f, u, v, z, top) => { const x = (top ? X - INS : X) + v, y = (top ? Y - INS : Y) + v; return f === 'A' ? [u, -y, z] : f === 'B' ? [-u, y, z] : f === 'R' ? [x, u, z] : [-x, -u, z]; };

function homes() {
  const out = [];
  for (let f = TOP; f >= 1; f--) {
    const S = SPLIT[f === TOP ? 'top' : f >= 9 ? 'high' : 'low'], ring = [];
    for (const k of FACES) S[k].forEach(([a, b], i) => ring.push({ k, a, b, first: i === 0, last: i === S[k].length - 1 }));
    const cells = []; for (let i = 0; i < ring.length; i++) { const s = ring[i], n = ring[(i + 1) % ring.length]; if (i === 0) continue; if (s.last) { cells.push([s, n]); if (n !== ring[0]) i++; } else cells.push([s]); }
    // the first cell of the south face belongs to the south west corner, so the lettering starts next to it
    cells.forEach((c, i) => {
      const w = c.reduce((q, s) => q + s.b - s.a, 0), deep = 8.2, m2 = Math.round((c.length > 1 ? w - deep : w) * deep), bed = m2 < 90 ? 1 : m2 < 135 ? 2 : m2 < 200 ? 3 : 4;
      const l = 'ABCDEFGHJKLMNPQR'[i], face = c.length > 1 ? CORNER[c[0].k + c[1].k] : SIDE[c[0].k];
      out.push({ id: `${f}${l}`, name: `${f}/${l}`, f, l, m2, bed, face, corner: c.length > 1, top: f === TOP, seg: c, price: m2 * (12400 + f * 160) * (c.length > 1 ? 1.06 : 1) * (f === TOP ? 1.18 : 1) });
    });
  }
  return out;
}
const U = homes(), BY = new Map(U.map((u) => [u.id, u])), LO = Math.min(...U.map((u) => u.m2)), HI = Math.max(...U.map((u) => u.m2));

/* ---------- the orbit camera of the pictures ---------- */
const cams = new Array(N);
function cam(i) {
  if (cams[i]) return cams[i];
  const a = (AZ0 + STEP * i) * D2R, p = 15.5 * D2R, d = 255, tz = 8, c = [d * Math.cos(p) * Math.cos(a), d * Math.cos(p) * Math.sin(a), tz + d * Math.sin(p)];
  let z = [-c[0], -c[1], tz - c[2]]; const n = Math.hypot(...z); z = z.map((q) => q / n);
  let x = [z[1], -z[0], 0]; const m = Math.hypot(...x); x = x.map((q) => q / m);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const P = (q) => { const r = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], Z = r[0] * z[0] + r[1] * z[1] + r[2] * z[2]; return [930 + (2208 * (r[0] * x[0] + r[1] * x[1])) / Z, 545 + (2208 * (r[0] * y[0] + r[1] * y[1] + r[2] * y[2])) / Z]; };
  const seen = {}; for (const f of FACES) { const t = NORMAL[f] * D2R, k = P3(f, 0, OUT, 25); seen[f] = (c[0] - k[0]) * Math.cos(t) + (c[1] - k[1]) * Math.sin(t) > 0; }
  // every visible piece of every home, as a quad in picture space
  const q = [];
  for (const h of U) for (const s of h.seg) if (seen[s.k]) {
    const e = h.top ? 0.3 : OUT, a0 = s.a + (s.first ? -e : 0), b0 = s.b + (s.last ? e : 0), z0 = foot(h.f), z1 = head(h.f);
    q.push({ h, k: s.k, p: [P(P3(s.k, a0, e, z0, h.top)), P(P3(s.k, b0, e, z0, h.top)), P(P3(s.k, b0, e, z1, h.top)), P(P3(s.k, a0, e, z1, h.top))] });
  }
  const at = [[-17.5, -6], [16.2, -6], [16.2, 9.2], [-17.5, 9.2]].map(([u, v]) => P([u, v, ZR + 0.15]));
  return (cams[i] = { q, seen, at });
}
const inside = (p, x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % 4], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (c === 0) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
const mod = (x, n) => ((x % n) + n) % n;

const range = (k, name, lo, hi, step = 1) => `<fieldset class="m-rng" data-k="${k}"><legend>${name}</legend><output></output><div class="m-tr"><i></i><input type="range" min="${lo}" max="${hi}" step="${step}" value="${lo}" aria-label="${name}, from"><input type="range" min="${lo}" max="${hi}" step="${step}" value="${hi}" aria-label="${name}, to"></div></fieldset>`;

export default function create(root, shell) {
  root.innerHTML = `
  <div class="stage" tabindex="0" role="application" aria-label="Mawj House. Drag or use the left and right arrow keys to turn the building."></div>
  <aside class="m-side" aria-label="Homes in Mawj House">
    <button class="m-fold" type="button" aria-expanded="true" aria-label="Hide the list">${shell.icon('chev')}</button>
    <div class="m-fil"><h1>Mawj House</h1>
      <div class="m-two">${range('f', 'Floor', 1, TOP)}${range('bed', 'Bedrooms', 1, 4)}</div>${range('m2', 'Area', LO, HI)}
      <div class="m-tabs" role="group" aria-label="Side of the building">${['All', 'South', 'East', 'North', 'West'].map((t, i) => `<button type="button" data-side="${i ? t : ''}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
      <div class="m-more" role="group" aria-label="Kind of home"><button type="button" data-is="corner" aria-pressed="false">Corner homes</button><button type="button" data-is="top" aria-pressed="false">Penthouses</button><button type="button" data-is="fav" aria-pressed="false">Favourites</button></div>
      <p class="m-count"><button type="button" class="m-reset" hidden>Reset</button><span role="status"></span></p>
    </div>
    <ol class="m-list" tabindex="-1">${U.map((u) => `<li data-id="${u.id}"><button type="button"><b>${u.m2} m²</b><span>${u.name}</span><span>${u.bed} bed</span><span>${mil(u.price).replace('SAR ', '')}</span></button></li>`).join('')}</ol>
    <p class="m-none" hidden>No home matches these filters. Widen the area or the floors.</p>
    <section class="m-det" aria-live="polite" hidden></section>
  </aside>
  <div class="m-tools" role="group" aria-label="View"><button type="button" data-m="b" aria-pressed="true">${shell.icon('layers')}<span>Building<br>view</span></button><button type="button" data-m="p" aria-pressed="false">${shell.icon('home')}<span>Floor<br>plan</span></button></div>
  <div class="m-zoom"><button type="button" aria-label="Zoom in">${shell.icon('plus')}</button><button type="button" aria-label="Zoom out">${shell.icon('minus')}</button></div>
  <p class="m-hint">Drag to turn the building</p>
  <div class="pt m-tippt"><div class="m-tip in"><img alt="" width="154" height="92"><p><b></b><em>For sale</em></p><small></small></div></div>
  <div class="m-dim"></div>
  <div class="m-modal" role="dialog" aria-modal="true" aria-label="Floor plan"><button class="x" type="button" aria-label="Close the plan">${shell.icon('x')}</button><h2></h2><img alt=""><p></p></div>`;
  const st = new Stage($('.stage', root)), host = st.host, g = st.g, side = $('.m-side', root), list = $('.m-list', root), det = $('.m-det', root), tip = $('.m-tip', root), tippt = $('.m-tippt', root), modal = $('.m-modal', root), dim = $('.m-dim', root), tools = $('.m-tools', root);
  const seq = new Seq(A + 'spin', N);
  const S = { i: 0, o: 0, z: 1, side: 1, sel: null, hot: null, drag: null };        // i: frame, o: overlay
  const F = { f: [1, TOP], bed: [1, 4], m2: [LO, HI], side: '', corner: false, top: false, fav: false };
  const fav = new Set(); let on = new Set(U.map((u) => u.id)), dirty = true, turn = null, plan = false, sw = 0;
  const paint = () => { dirty = true; }, mq = matchMedia('(max-width:760px),(max-width:1100px) and (orientation:portrait)'), wide = () => !mq.matches;
  const fr = () => mod(Math.round(S.i), N);

  /* ---------- drawing ---------- */
  function look() {
    const nar = !wide(), l = nar ? 0 : sw * S.side, H = nar ? st.H * 0.46 : st.H, w = st.W - l, low = Math.max(w / 1600, H / 900), s = Math.max(low, Math.min(Math.max(st.W / 1600, H / 900), w / 985, H / 720)) * S.z;
    return st.look(930, lerp(432, 400, S.z - 1), s, [0, 0, 1600, 900], [l, 0, st.W, H]);
  }
  function path(p) { const { s, x, y } = st.m; g.moveTo(x + p[0][0] * s, y + p[0][1] * s); for (let i = 1; i < 4; i++) g.lineTo(x + p[i][0] * s, y + p[i][1] * s); g.closePath(); }
  function draw() {
    look(); g.fillStyle = '#b9bccb'; g.fillRect(0, 0, st.W, st.H); st.put(seq.at(fr()));
    if (S.o <= 0.01) return; const c = cam(fr()), s = st.m.s, lw = Math.max(0.8, 1.55 * s);
    g.save(); g.lineJoin = 'round';
    g.globalAlpha = S.o; g.beginPath(); for (const q of c.q) if (on.has(q.h.id) && q.h.id !== S.hot && q.h.id !== S.sel) path(q.p); path(c.at); g.fillStyle = 'rgba(16,192,98,.60)'; g.fill();
    g.beginPath(); for (const q of c.q) if (on.has(q.h.id)) path(q.p); g.strokeStyle = 'rgba(4,44,28,.86)'; g.lineWidth = lw; g.stroke();
    if (S.sel) { g.beginPath(); for (const q of c.q) if (q.h.id === S.sel) path(q.p); g.fillStyle = 'rgba(255,248,246,.66)'; g.fill(); g.strokeStyle = 'rgba(40,20,20,.8)'; g.lineWidth = lw * 1.1; g.stroke(); }
    if (S.hot && S.hot !== S.sel) { g.beginPath(); for (const q of c.q) if (q.h.id === S.hot) path(q.p); if (!on.has(S.hot)) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); } g.strokeStyle = on.has(S.hot) ? 'rgba(4,30,20,.9)' : 'rgba(255,255,255,.9)'; g.lineWidth = lw * 1.2; g.stroke(); }
    g.restore();
  }

  /* ---------- turning ---------- */
  const veil = (x, d = 0.12) => gsap.to(S, { o: x, duration: RM ? 0.01 : d, ease: 'none', overwrite: 'auto', onUpdate: paint });
  const stop = () => { if (turn) { turn.kill(); turn = null; } };
  /** turn to a frame number, keeps counting past a full turn */
  function spinTo(i, { d = 0.9, e = 'power3.out', keep = false } = {}) {
    stop(); hover(null); if (!keep) veil(0, 0.06); if (RM) d = 0.01;
    turn = gsap.to(S, { i, duration: d, ease: e, onUpdate: paint, onComplete: () => { S.i = mod(Math.round(S.i), N); turn = null; veil(1); } }); return turn;
  }
  const near = (i) => { const k = fr(); let dlt = mod(i - k, N); if (dlt > N / 2) dlt -= N; return S.i + (k - mod(S.i, N)) * 0 + dlt; };
  const frameOf = (az) => mod(Math.round((az - AZ0) / STEP), N);
  /** the closest view in which a home is well in sight */
  function face(u) {
    const k = u.seg.map((s) => NORMAL[s.k]); let az;
    if (k.length > 1) az = k[0] + 47.4; else { const m = (u.seg[0].a + u.seg[0].b) / 2; az = k[0] + (m > 0 ? 28 : -28); }
    return frameOf(az);
  }
  const inSight = (u) => u.seg.every((s) => cam(fr()).seen[s.k]) && cam(fr()).q.some((q) => q.h === u && Math.abs(q.p[1][0] - q.p[0][0]) > 26);

  /* ---------- filters and list ---------- */
  function apply() {
    const ok = (u) => u.f >= F.f[0] && u.f <= F.f[1] && u.bed >= F.bed[0] && u.bed <= F.bed[1] && u.m2 >= F.m2[0] && u.m2 <= F.m2[1] && (!F.side || u.face.toLowerCase().includes(F.side.toLowerCase())) && (!F.corner || u.corner) && (!F.top || u.top) && (!F.fav || fav.has(u.id));
    on = new Set(U.filter(ok).map((u) => u.id)); $$('li', list).forEach((n) => { n.hidden = !on.has(n.dataset.id); });
    $('.m-count span', root).textContent = `${on.size} ${on.size === 1 ? 'home' : 'homes'}`; $('.m-none', root).hidden = on.size > 0 || !det.hidden; $('.m-none', root).textContent = F.fav && !fav.size ? 'No favourites yet. Open a home and add it.' : 'No home matches these filters. Widen the area or the floors.';
    $('.m-reset', root).hidden = on.size === U.length; paint();
  }
  const names = { f: (a, b) => `${a} to ${b}`, bed: (a, b) => (a === b ? `${a}` : `${a} to ${b}`), m2: (a, b) => `${a} to ${b} m²` };
  function sliders() { $$('.m-rng', root).forEach((n) => { const k = n.dataset.k, [a, b] = $$('input', n), lo = +a.min, hi = +a.max; a.value = F[k][0]; b.value = F[k][1]; $('output', n).textContent = names[k](...F[k]); $('i', n).style.cssText = `left:${((F[k][0] - lo) / (hi - lo)) * 100}%;right:${100 - ((F[k][1] - lo) / (hi - lo)) * 100}%`; a.style.zIndex = F[k][0] > (lo + hi) / 2 ? 3 : 1; }); }
  $$('.m-rng', root).forEach((n) => $$('input', n).forEach((inp, i, all) => inp.addEventListener('input', () => { const k = n.dataset.k, v = F[k]; v[i] = i ? Math.max(+inp.value, v[0]) : Math.min(+inp.value, v[1]); all[i].value = v[i]; sliders(); apply(); })));
  $$('.m-tabs button', root).forEach((b) => (b.onclick = () => { F.side = b.dataset.side; $$('.m-tabs button', root).forEach((q) => q.setAttribute('aria-pressed', q === b)); if (F.side) { const k = FACES.find((f) => SIDE[f] === F.side); if (!(cam(fr()).seen[k] && Math.abs(mod(AZ0 + STEP * fr() - NORMAL[k] + 180, 360) - 180) < 40)) spinTo(near(frameOf(NORMAL[k] - 14)), { d: 1 }); } apply(); }));
  $$('.m-more button', root).forEach((b) => (b.onclick = () => { const k = b.dataset.is; F[k] = !F[k]; b.setAttribute('aria-pressed', F[k]); apply(); }));
  function resetFilters() { Object.assign(F, { f: [1, TOP], bed: [1, 4], m2: [LO, HI], side: '', corner: false, top: false, fav: false }); $$('.m-tabs button', root).forEach((q, i) => q.setAttribute('aria-pressed', !i)); $$('.m-more button', root).forEach((q) => q.setAttribute('aria-pressed', false)); sliders(); apply(); }
  $('.m-reset', root).onclick = resetFilters;
  $$('li', list).forEach((n) => { const id = n.dataset.id; n.onpointerenter = () => { if (!turn) hover(id); }; n.onpointerleave = () => hover(null); $('button', n).onclick = () => { const u = BY.get(id); if (!inSight(u)) spinTo(near(face(u))); pick(id); }; });

  /* ---------- hover card ---------- */
  function hover(id, x, y) {
    if (id !== S.hot) { S.hot = id; paint(); host.style.cursor = id ? 'pointer' : ''; if (id) { const u = BY.get(id); $('img', tip).src = `${A}plan-${u.bed}s.webp`; $('b', tip).textContent = u.name; $('small', tip).textContent = `${u.m2} m², ${u.bed} bed, ${mil(u.price)}`; } }
    if (id && x != null) { const w = tip.offsetWidth || 170, h = tip.offsetHeight || 186; pin(tippt, clamp(x + 4, (wide() ? sw * S.side : 0) + 8, st.W - w - 8), y + 14 + h > st.H - 8 ? y - h - 12 : y + 14); show(tip, true, { d: 0.1, y: 6 }); } else if (!id || x == null) show(tip, false, { d: 0.08 });
  }
  function unitAt(x, y) { if (S.o < 0.5) return null; const [u, v] = st.inv(x, y), c = cam(fr()); for (const q of c.q) if (inside(q.p, u, v)) return q.h.id; return null; }

  /* ---------- one home ---------- */
  function pick(id) {
    S.sel = id; paint(); $$('li', list).forEach((n) => n.toggleAttribute('data-on', n.dataset.id === id)); if (!id) return back();
    const u = BY.get(id), a = u.m2, r = (k) => (a * k).toFixed(1), bd = u.bed, facts = [[`${a} m²`, 'Total area'], [bd, bd > 1 ? 'Bedrooms' : 'Bedroom'], [bd > 2 ? bd + 1 : bd, bd > 1 ? 'Bathrooms' : 'Bathroom'], [u.f, 'Floor'], [u.face, 'Facing'], ['3.0 m', 'Ceilings'], [`${r(bd > 2 ? 0.2 : 0.27)} m²`, 'Living'], [`${r(0.1)} m²`, 'Kitchen'], [`${r(bd > 2 ? 0.11 : 0.18)} m²`, 'Main bedroom'], [`${r(0.07)} m²`, u.top ? 'Roof terrace' : 'Balcony'], [bd > 2 ? 2 : 1, bd > 2 ? 'Parking bays' : 'Parking bay'], [mil(u.price), 'Price']];
    det.innerHTML = `<button class="m-back" type="button">${shell.icon('left')}Back</button><header><h2>${u.name}</h2><span>${u.top ? 'Penthouse' : u.corner ? 'Corner home' : `${bd} bedroom home`}</span><em>For sale</em></header><dl>${facts.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><button class="m-plan" type="button" aria-label="Open the floor plan of ${u.name}"><img src="${A}plan-${u.bed}s.webp" alt=""></button><button class="m-send" type="button" data-ask="Mawj House, home ${u.name}, ${a} m²">Send a request</button><button class="m-fav" type="button" aria-pressed="${fav.has(id)}">${shell.icon('heart')}<span>${fav.has(id) ? 'In your favourites' : 'Add to favourites'}</span></button>`;
    side.classList.add('one'); det.hidden = false; det.scrollTop = 0; list.hidden = true; $('.m-none', root).hidden = true; show(tools, true, { x: -10, d: 0.22 }); if (!RM) gsap.fromTo(det.children, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.26, stagger: 0.02, ease: 'power2.out', overwrite: true });
    $('.m-back', det).onclick = () => { pick(null); const b = $(`li[data-id="${id}"] button`, list); if (b && !b.closest('li').hidden) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'center' }); } };
    $('.m-plan', det).onclick = () => openPlan(true); $('.m-fav', det).onclick = (e) => { const b = e.currentTarget, q = !fav.has(id); q ? fav.add(id) : fav.delete(id); b.setAttribute('aria-pressed', q); $('span', b).textContent = q ? 'In your favourites' : 'Add to favourites'; if (F.fav) apply(); };
    if (S.side < 0.5 && wide()) fold(true);
  }
  function back() { side.classList.remove('one'); det.hidden = true; list.hidden = false; S.sel = null; show(tools, false, { x: -10 }); paint(); apply(); }
  let from = null;
  function openPlan(q) {
    if (q === plan || (q && !S.sel)) return; plan = q; const u = BY.get(S.sel);
    if (q) { from = document.activeElement; $('h2', modal).textContent = u.name; $('img', modal).src = `${A}plan-${u.bed}.webp`; $('img', modal).alt = `Floor plan of home ${u.name}, ${u.bed} bedrooms`; $('p', modal).textContent = `${u.m2} m², ${u.bed} bedroom${u.bed > 1 ? 's' : ''}, facing ${u.face.toLowerCase()}`; hover(null); }
    [side, host, tools].forEach((n) => { if (n !== tools || S.sel) n.inert = q; }); show(dim, q, { d: q ? 0.2 : 0.14 }); show(modal, q, { d: q ? 0.26 : 0.12, y: 16 }); $$('button', tools).forEach((b) => b.setAttribute('aria-pressed', (b.dataset.m === 'p') === q)); if (q) { modal.inert = false; modal.style.visibility = 'inherit'; $('.x', modal).focus({ preventScroll: true }); } else if (from && from.isConnected) from.focus({ preventScroll: true });
  }
  dim.onclick = () => openPlan(false); $('.x', modal).onclick = () => openPlan(false); modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); openPlan(false); } if (e.key === 'Tab') { e.preventDefault(); $('.x', modal).focus(); } });
  $$('button', tools).forEach((b) => (b.onclick = () => openPlan(b.dataset.m === 'p')));

  /* ---------- fold, zoom ---------- */
  function fold(q) { const b = $('.m-fold', root); b.setAttribute('aria-expanded', q); b.setAttribute('aria-label', q ? 'Hide the list' : 'Show the list'); $$('.m-fil,.m-list,.m-det', side).forEach((n) => { n.inert = !q; }); gsap.to(S, { side: q ? 1 : 0, duration: RM ? 0.01 : 0.45, ease: 'power3.inOut', onUpdate: () => { place(); paint(); } }); }
  $('.m-fold', root).onclick = () => fold(S.side < 0.5);
  function place() { gsap.set(side, { x: wide() ? -sw * (1 - S.side) : 0 }); root.style.setProperty('--sx', `${wide() ? sw * S.side : 0}px`); }
  const zoom = (z) => { hover(null); gsap.to(S, { z: clamp(z, 1, 2.2), duration: RM ? 0.01 : 0.45, ease: 'power3.out', overwrite: 'auto', onUpdate: paint }); };
  $$('.m-zoom button', root).forEach((b, i) => (b.onclick = () => zoom(S.z * (i ? 1 / 1.35 : 1.35))));

  /* ---------- pointer and keys ---------- */
  let hinted = false; const seenHint = () => { if (!hinted) { hinted = true; show($('.m-hint', root), false); } };
  host.addEventListener('pointerdown', (e) => { if (e.button) return; const [x, y] = at(e, host); stop(); S.drag = { x, y, i: S.i, go: false, lx: x, lt: performance.now(), v: 0, id: e.pointerId }; });
  host.addEventListener('pointermove', (e) => {
    const [x, y] = at(e, host), d = S.drag;
    if (d) { if (!d.go && Math.abs(x - d.x) > 5) { d.go = true; host.setPointerCapture(d.id); hover(null); veil(0, 0.06); host.style.cursor = 'grabbing'; seenHint(); }
      if (d.go) { const n = performance.now(), w = Math.max(420, st.W - sw); S.i = d.i - ((x - d.x) / w) * N * 0.92; d.v = lerp(d.v, -((x - d.lx) / w) * N * 0.92 / Math.max(4, n - d.lt), 0.5); d.lx = x; d.lt = n; paint(); } return; }
    if (e.pointerType === 'mouse' && !turn) { const u = unitAt(x, y); hover(u, x, y); }
  });
  const up = (e) => { const d = S.drag; if (!d) return; S.drag = null; host.style.cursor = ''; if (d.go) { const v = performance.now() - d.lt > 90 ? 0 : d.v; spinTo(Math.round(S.i + clamp(v * 260, -16, 16)), { d: 0.35 + Math.min(0.75, Math.abs(v) * 14), keep: true }); return; } if (e.type === 'pointerup') { const [x, y] = at(e, host), u = unitAt(x, y); if (u) { pick(u === S.sel ? null : u); if (e.pointerType !== 'mouse') hover(null); } } };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); host.addEventListener('pointerleave', () => { if (!S.drag) hover(null); });
  host.addEventListener('wheel', (e) => { e.preventDefault(); zoom(S.z * (e.deltaY > 0 ? 0.88 : 1.14)); }, { passive: false });
  host.addEventListener('keydown', (e) => { const k = { ArrowLeft: 3, ArrowRight: -3 }[e.key]; if (k) { e.preventDefault(); seenHint(); spinTo(Math.round(S.i) + k, { d: 0.4, keep: true }); } else if (e.key === '+' || e.key === '=') zoom(S.z * 1.3); else if (e.key === '-') zoom(S.z / 1.3); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || root.inert || document.querySelector('dialog[open]')) return; if (plan) openPlan(false); else if (S.sel) pick(null); });

  st.onsize = () => { sw = wide() ? side.offsetWidth : 0; place(); paint(); };
  function init() { [tip, dim, modal, tools].forEach((n) => { n._on = false; n.inert = true; gsap.set(n, { autoAlpha: 0 }); }); sliders(); apply(); }
  init(); let first = true;
  const api = {
    /** the opening turn, dark facade, then the homes light up */
    intro(d = 1.5) { stop(); gsap.killTweensOf(S, 'o'); S.o = 0; if (RM || d <= 0) { S.i = 0; S.o = 1; paint(); return null; } S.i = -54; return spinTo(0, { d, e: 'power2.out' }); },
    spinTo, near, frameOf, hover, pick, openPlan, fold, zoom, veil, stop, unitAt,
    set(i) { S.i = i; paint(); }, dark() { stop(); gsap.killTweensOf(S, 'o,i'); if (plan) openPlan(false); pick(null); resetFilters(); fold(true); first = false; S.o = 0; S.z = 1; S.i = -28 / 6; show($('.m-hint', root), false, { d: 0.01 }); paint(); },
    settle() { S.i = mod(Math.round(S.i), N); paint(); }, touch(id) { const q = api.hot(id); if (q[0]) hover(id, q[0], q[1]); },
    /** a home on this floor that faces the camera now */
    front(f, k = 0) { const w = new Map(); for (const q of cam(fr()).q) if (q.h.f === f) w.set(q.h.id, (w.get(q.h.id) || 0) + Math.abs(q.p[1][0] - q.p[0][0])); return [...w].sort((a, b) => b[1] - a[1])[Math.min(k, w.size - 1)][0]; }, get S() { return S; }, unit: (id) => BY.get(id), all: U,
    hot(id) { const q = cam(fr()).q.filter((k) => k.h.id === id); if (!q.length) return [0, 0]; let x = 0, y = 0; for (const k of q) for (const p of k.p) { x += p[0] / 4 / q.length; y += p[1] / 4 / q.length; } return st.pt(x, y); },
    quad: (id) => cam(fr()).q.filter((k) => k.h.id === id).map((k) => k.p), btn: (s) => { const r = $(s, root).getBoundingClientRect(), h = host.getBoundingClientRect(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top]; },
  };
  return {
    el: root, S, stage: st, api,
    async load(cb) { const p = seq.load(cb); await img(`${A}spin/00.webp`); await new Promise((ok) => { const w = () => (seq.got >= (RM ? 1 : 16) ? ok() : setTimeout(w, 40)); w(); }); return p && null; },
    ready: () => seq.load(),
    enter() { st.size(); st.onsize(); if (first) { first = false; api.intro(); } paint(); },
    leave() { hover(null); if (plan) openPlan(false); },
    tick() { if (dirty) { dirty = false; draw(); } },
    reset() { if (plan) openPlan(false); pick(null); resetFilters(); fold(true); zoom(1); api.intro(); },
  };
}
