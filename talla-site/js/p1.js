/* 01  NAWRAS: a tower at dusk. Pick a floor, the tower opens, the home rises out, walk in. */
import { RM, Seq, Stage, at, clamp, ease, el, img, lerp, mil, pin, ramp, show, tab, $, $$ } from './core.js';

const A = 'assets/p1/';
const SOLD = new Set([4, 6, 9, 10, 13, 15, 17, 19, 22, 24, 27, 28]);
const PLAN = { beds: 2, baths: 2.5, m2: 186 };
export const floor = (f) => {
  const ph = f >= 26, low = f < 8;
  return {
    f, sold: SOLD.has(f), ph, low,
    name: ph ? 'Penthouse' : low ? 'Garden home' : `Residence ${f % 2 ? 'A' : 'B'}`,
    beds: ph ? 4 : low ? 1 : PLAN.beds, baths: ph ? 5 : low ? 1.5 : PLAN.baths, m2: ph ? 412 : low ? 94 : PLAN.m2,
    price: ph ? 11.8e6 + (f - 26) * 6e5 : low ? 1.42e6 + (f - 3) * 3e4 : 3.18e6 + (f - 8) * 4.5e4,
  };
};
const ROOMS = {
  live: { n: 'Living & Kitchen', at: [752, 372], src: 'live' },
  bed: { n: 'Primary Bedroom', at: [432, 236], src: 'bed' },
  bath: { n: 'Dressing & Bath', at: [292, 366], src: 'bath' },
};
// tower picture: 2560 x 1080 render, 1600 x 900 view plus 266.7 on each side
const PIC = [-266.67, 0, 1866.67, 900], TX0 = 666.5, TX1 = 976.9, TU = 821.67, Y3 = 715.65, DY = 20.4876;
const top = (f) => Y3 - (f - 2) * DY, bot = (f) => Y3 - (f - 3) * DY;
const ZM = 3.66, LIFT = 7.4, TILE = [1600 / ZM, 900 / ZM];
const WIN = [[376, 511], [555, 673], [701, 786], [836, 921], [966, 1051], [1095, 1181], [1209, 1322], [1371, 1511]];
// zoom: tower width against time, measured on the reference
const ZT = [1.0, 1.033, 1.067, 1.1, 1.133, 1.167, 1.2, 1.233, 1.267, 1.3, 1.4, 1.5, 1.6, 1.7, 1.93], ZS = [1, 1.03, 1.12, 1.29, 1.67, 2.26, 2.76, 3.11, 3.2, 3.28, 3.36, 3.46, 3.5, 3.58, 3.66];
const T2 = [3.56, 5.05], NR = 28, ND = 52, R0 = 1.985, R1 = 2.45;
const DT = [3.56, 4.1, 4.17, 4.23, 4.3, 4.37, 4.43, 4.5, 4.57, 4.63, 4.7, 4.8, 4.97, 5.05], DF = [0, 20, 22.5, 24.7, 27.5, 30.5, 33, 36.4, 39, 41, 43, 45, 49, 51];
// split keyframes, measured on the reference, as parts of the 16:9 frame
const SX = [1.955, 1.967, 2.0, 2.033, 2.067, 2.1, 2.133, 2.18];
const S_TOP = [0.478, 0.439, 0.36, 0.262, 0.163, 0.061, -0.06, -0.26], S_TW = [0.736, 0.737, 0.745, 0.787, 0.818, 0.869, 0.95, 1.06];
const S_FR = [0.556, 0.545, 0.612, 0.675, 0.777, 0.891, 1.02, 1.22], S_BK = [0.556, 0.538, 0.583, 0.629, 0.697, 0.769, 0.857, 1.0];
const S_X0 = [0.151, 0.151, 0.151, 0.141, 0.12, 0.1, 0.05, -0.02], S_X1 = [0.887, 0.888, 0.893, 0.93, 0.947, 0.983, 1.03, 1.1];
const S_B0 = [0.2, 0.2, 0.21, 0.24, 0.258, 0.234, 0.163, 0.09], S_B1 = [0.86, 0.86, 0.87, 0.89, 0.9, 0.919, 0.952, 1.0];

export default function create(root, shell) {
  root.innerHTML = `
  <div class="stage" tabindex="0" role="application" aria-label="Nawras tower. Use the up and down arrows to choose a floor, Enter to open it."></div>
  <header class="n-head">
    <button class="n-logo" type="button" data-go="tower"><i aria-hidden="true">N</i><b>NAWRAS</b><span>Obhur Bay · Jeddah</span></button>
    <nav aria-label="Nawras"><button type="button" data-n="res">Residences</button><button type="button" data-n="ph">Penthouses</button><button type="button" data-n="am">Amenities</button></nav>
    <button class="n-cta" type="button" data-ask="Nawras Tower">Enquire</button>
  </header>
  <div class="n-band" aria-hidden="true"><i></i></div><div class="n-line" aria-hidden="true"></div>
  <div class="pt n-cardpt"><div class="n-card in"></div></div>
  <p class="n-hint"><i></i><span>${matchMedia('(hover: none)').matches ? 'Tap' : 'Hover'} a floor to explore</span></p>
  <p class="n-note">Concept homes and prices, shown as examples.</p>
  <div class="n-pins"></div>
  <aside class="n-panel" aria-live="polite"></aside>
  <div class="n-bar"><button class="n-dark" type="button" data-go="doll">Back to floor plan</button><div class="n-where"><small></small><h2></h2></div><div class="n-rooms" role="group" aria-label="Rooms"></div></div>
  <aside class="n-list" aria-label="All floors"><div class="n-listh"><h2>Residences</h2><button type="button" class="x" aria-label="Close">${shell.icon('x')}</button></div><label class="n-only"><input type="checkbox" checked> Available only</label><ol></ol></aside>
  <div class="n-dot" aria-hidden="true"></div>`;
  const st = new Stage($('.stage', root)), g = st.g, host = st.host;
  const S = { a: 1, mode: 'tower', floor: 17, hover: 0, shift: 0, b: T2[0], room: 'live', from: null, x: 0, pre: 0, z: 0, drift: 0 };
  const P = {}; let dirty = true, busy = false, tl = null;
  const paint = () => { dirty = true; };
  const rise = new Seq(A + 'rise', NR), dive = new Seq(A + 'dive', ND);
  const need = (k) => img(`${A}${k}.webp`).then((i) => { P[k] = i; paint(); return i; });

  /* navy glow behind the lifted home */
  const glow = el('canvas'); glow.width = 160; glow.height = 90;
  { const c = glow.getContext('2d'), d = c.createImageData(160, 90), K = [0, 0.38, 0.72, 1], C = [[62, 70, 132], [42, 48, 100], [25, 28, 66], [15, 16, 42]];
    for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const r = Math.hypot(((x + 0.5) / 160 - 0.5) / 0.62, ((y + 0.5) / 90 - 0.6) / 0.72), o = (y * 160 + x) * 4; for (let i = 0; i < 3; i++) d.data[o + i] = tab(r, K, C.map((v) => v[i])) + Math.random(); d.data[o + 3] = 255; }
    c.putImageData(d, 0, 0); }

  /* ---------- drawing ---------- */
  const base = () => { const s = Math.max(st.H / 900, st.W / 2133.33); return st.look(st.W / st.H < 1.2 ? TU : 800, 450, s, PIC); };
  const frame = (s) => ({ x: st.W / 2 - 800 * s, y: st.H / 2 - 450 * s, w: 1600 * s, h: 900 * s, s });
  function towerAt(p) {
    const m0 = base(), s0 = m0.s, s1 = st.cover * ZM, s = s0 * (s1 / s0) ** p, k = p ? (1 / s0 - 1 / s) / (1 / s0 - 1 / s1) : 0;
    const c = st.inv(st.W / 2, st.H / 2), vf = 408.33 + LIFT + (17 - S.floor) * DY;
    if (!p) return st.m;
    st.m = { s, x: st.W / 2 - lerp(c[0], TU, k) * s, y: st.H / 2 - lerp(c[1], vf, k) * s };
    return st.m;
  }
  function tile(im, a) { const v = 408.33 + (17 - S.floor) * DY; st.put(im, a, TU - TILE[0] / 2, v - TILE[1] / 2, TILE[0], TILE[1]); }
  /** the chosen floor stays outlined while the camera flies in */
  function mark(T) {
    const a = T > 1.001 ? 1 - ramp(T, 1.33, 1.41) : 0; if (a <= 0) return;
    const { s, x, y } = st.m, r = [x + (TX0 - 3) * s, y + top(S.floor) * s, (TX1 - TX0 + 6) * s, DY * s];
    g.globalAlpha = a; g.fillStyle = 'rgba(255,230,184,.22)'; g.fillRect(...r); g.strokeStyle = 'rgba(255,246,230,.95)'; g.lineWidth = 1.5; g.strokeRect(...r); g.globalAlpha = 1;
  }
  function drawTower() {
    const T = S.a, p = Math.log(tab(T, ZT, ZS)) / Math.log(ZM);
    towerAt(p); st.put(P.tower, 1, PIC[0], 0, 2133.33, 900);
    if (p < 0.5) return mark(T);
    const a = ramp(p, 0.8, 0.93); tile(P.unlit, a); mark(T);
    if (T <= 1.42 || !P.lit) return;
    const { s, x, y } = st.m, v0 = 408.33 + (17 - S.floor) * DY - TILE[1] / 2, u0 = TU - TILE[0] / 2, q = TILE[0] / 1920;
    WIN.forEach(([l, r], i) => {
      const t = 1.43 + 0.17 * (i / 7), k = ramp(T, t, t + 0.06); if (!k) return;
      const L = i ? (WIN[i - 1][1] + l) / 2 : l - 60, Rr = i < 7 ? (r + WIN[i + 1][0]) / 2 : r + 60;
      g.save(); g.beginPath(); g.rect(x + (u0 + L * q) * s, y + (v0 + 520 * q) * s, (Rr - L) * q * s, 132 * q * s); g.clip(); tile(P.lit, k);
      const pk = 0.5 * (1 - ramp(T, t + 0.05, t + 0.24)); if (pk > 0) { g.globalAlpha = pk * k; g.fillStyle = '#ffb9c6'; g.fillRect(x + (u0 + l * q) * s, y + (v0 + 566 * q) * s, (r - l) * q * s, 64 * q * s); g.globalAlpha = 1; }
      g.restore();
    });
  }
  function drawSplit() {
    const T = S.a, { W, H } = st, F = frame(st.cover), sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b7af0'); sky.addColorStop(1, '#1a87f7'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.globalAlpha = tab(T, [1.955, 1.967, 2.033, 2.067, 2.1, 2.133, 2.2], [0, 0.2, 0.44, 0.57, 0.72, 0.84, 1]); g.drawImage(glow, 0, 0, W, H); g.globalAlpha = 1;
    const im = P.slice; if (!im) return;
    const X = (v) => F.x + v * F.w, Y = (v) => F.y + v * F.h, src = (u) => u * 1920 - 260, K = im.width / 1400, CT = 549, CB = 629, TW = 1360;
    const cx = 0.5 * (tab(T, SX, S_X0) + tab(T, SX, S_X1));
    // the lit row, pulled apart
    const vt = tab(T, SX, S_TOP), vf = tab(T, SX, S_FR), k0 = 1 - ramp(T, 1.96, 2.0), wt = tab(T, SX, S_TW), sl = (w, y0, h0, dy, dh) => { const z = (w * F.w) / TW; g.drawImage(im, 20 * K, y0 * K, TW * K, h0 * K, X(cx) - (TW / 2) * z, dy, TW * z, dh); };
    if (k0 > 0) { g.globalAlpha = k0; sl(wt, CT, CB - CT, Y(vt), Y(vf) - Y(vt)); g.globalAlpha = 1; }
    // lower part: its new roof, then the floors under it
    const vb = tab(T, SX, S_BK), x0 = X(tab(T, SX, S_X0)), x1 = X(tab(T, SX, S_X1)), rf = g.createLinearGradient(0, Y(vb), 0, Y(vf));
    if (vf - vb > 0.006 && vb < 1.1) {
      rf.addColorStop(0, '#6b74b4'); rf.addColorStop(0.45, '#a5a8dc'); rf.addColorStop(0.93, '#cfcdf0'); rf.addColorStop(1, '#eeeaff');
      g.beginPath(); g.moveTo(X(tab(T, SX, S_B0)), Y(vb)); g.lineTo(X(tab(T, SX, S_B1)), Y(vb)); g.lineTo(x1, Y(vf)); g.lineTo(x0, Y(vf)); g.closePath(); g.fillStyle = rf; g.fill();
      g.save(); g.clip(); const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1); sh.addColorStop(0, 'rgba(20,26,78,.75)'); sh.addColorStop(1, 'rgba(20,26,78,0)'); g.translate(X(0.62), Y(vb)); g.scale(F.w * 0.27, Math.max(4, (vf - vb) * F.h * 0.75)); g.fillStyle = sh; g.fillRect(-1, -1, 2, 2); g.restore();
    }
    const zl = (x1 - x0) / TW; g.drawImage(im, 20 * K, CB * K, TW * K, (1080 - CB) * K, x0, Y(vf), TW * zl, (1080 - CB) * zl);
    // upper part: floors, then the underside glowing with the light of the open floor
    const zt = (wt * F.w) / TW, tx = X(cx) - (TW / 2) * zt; 
    if (vt > -0.12) {
      const d = tab(T, SX, [0.0, 0.03, 0.048, 0.036, 0.022, 0.012, 0.0, 0]) * F.h, so = g.createLinearGradient(tx, 0, tx + TW * zt, 0);
      so.addColorStop(0, '#3a3f78'); so.addColorStop(0.28, '#b06a44'); so.addColorStop(0.5, '#ff9a48'); so.addColorStop(0.72, '#b0663f'); so.addColorStop(1, '#3a3f78');
      g.beginPath(); g.moveTo(tx, Y(vt)); g.quadraticCurveTo(tx + (TW * zt) / 2, Y(vt) + d * 2, tx + TW * zt, Y(vt)); g.closePath(); g.fillStyle = so; g.fill();
      g.drawImage(im, 20 * K, 0, TW * K, CT * K, tx, Y(vt) - CT * zt, TW * zt, CT * zt);
    }
  }
  /** where the lifted home sits: contain, or beside the panel */
  function dollRect() {
    const c = Math.min(st.W / 1600, st.H / 900), f0 = frame(c), pan = S.box || [0, 0, st.W, st.H], aw = pan[2] - pan[0], ah = pan[3] - pan[1], s = Math.min(c * 0.985, aw / 1500, ah / 850);
    const f1 = { s, w: 1600 * s, h: 900 * s, x: (pan[0] + pan[2]) / 2 - 804 * s, y: (pan[1] + pan[3]) / 2 - 466 * s }, k = S.shift, m = { x: lerp(f0.x, f1.x, k), y: lerp(f0.y, f1.y, k), w: lerp(f0.w, f1.w, k), h: lerp(f0.h, f1.h, k) };
    if (S.pre) { const c1 = frame(st.cover), e = S.pre; m.x = lerp(m.x, c1.x, e); m.y = lerp(m.y, c1.y, e); m.w = lerp(m.w, c1.w, e); m.h = lerp(m.h, c1.h, e); }
    return m;
  }
  function drawDoll() {
    const { W, H } = st; g.drawImage(glow, 0, 0, W, H); const m = dollRect();
    if (S.z) { const r = ROOMS[S.room], z = 1 + 3.4 * S.z ** 1.6, px = m.x + (r.at[0] / 1600) * m.w, py = m.y + (r.at[1] / 900) * m.h, cx = lerp(px, W / 2, S.z), cy = lerp(py, H / 2, S.z); m.x = cx - (px - m.x) * z; m.y = cy - (py - m.y) * z; m.w *= z; m.h *= z; }
    if (P.doll) g.drawImage(P.doll, m.x, m.y, m.w, m.h);
    if (S.z > 0.5 && P[ROOMS[S.room].src]) { g.globalAlpha = ease(ramp(S.z, 0.5, 1)); room(S.room, lerp(0.94, 1, S.z)); g.globalAlpha = 1; }
    S.rect = m;
  }
  function drawRise() {
    const c = Math.min(st.W / 1600, st.H / 900), k = ease(ramp(S.a, 2.0, 2.4)), f = frame(st.cover * (c / st.cover) ** k), im = rise.at(((S.a - R0) / (R1 - R0)) * (NR - 1));
    if (im) { g.globalAlpha = ramp(S.a, 1.98, 2.0); g.drawImage(im, f.x, f.y, f.w, f.h); g.globalAlpha = 1; }
  }
  function room(k, z = 1) {
    const im = P[ROOMS[k].src]; if (!im) return; const a = g.globalAlpha, s = st.cover * z * (1 + 0.025 * S.drift), W = st.W, x = clamp(W / 2 - (800 + S.pan) * s, W - 1600 * s, 0);
    g.globalAlpha = a; g.drawImage(im, x, st.H / 2 - 450 * s, 1600 * s, 900 * s);
  }
  S.pan = 0;
  function draw() {
    if (S.mode === 'tower') {
      if (S.a < 1.955) drawTower();
      else if (S.a < 2.45) { drawSplit(); if (S.a > 1.98) drawRise(); }
      else drawDoll();
    } else if (S.mode === 'doll') drawDoll();
    else if (S.mode === 'dive') { const im = dive.at(tab(S.b, DT, DF)); if (S.b >= T2[1] - 0.012) room('live'); else if (im) { const f = frame(st.cover); g.drawImage(im, f.x, f.y, f.w, f.h); } else drawDoll(); } 
    else { if (S.x < 1 && S.from) { room(S.from); g.globalAlpha = ease(S.x); room(S.room, lerp(1.05, 1, S.x)); g.globalAlpha = 1; } else room(S.room); }
  }

  /* ---------- overlays ---------- */
  const band = $('.n-band', root), line = $('.n-line', root), cardP = $('.n-cardpt', root), card = $('.n-card', root), hint = $('.n-hint', root), panel = $('.n-panel', root), bar = $('.n-bar', root), pins = $('.n-pins', root), list = $('.n-list', root), dot = $('.n-dot', root);
  const status = (d) => (d.sold ? '<em class="sold">Sold</em>' : d.ph ? '<em class="call">By appointment</em>' : `<em class="ok">Available · from ${mil(d.price)}</em>`);
  const facts = (d) => `${d.beds} bed · ${d.baths} bath · ${d.m2} m²`;
  const opens = (f) => f >= 8 && f <= 25;
  function hover(f, tap) {
    if (S.mode !== 'tower' || S.a > 1.001) f = 0;
    S.hover = f; root.classList.toggle('on-floor', !!f);
    if (!f) { show(card, false); gsap.to([band, line], { autoAlpha: 0, duration: 0.15 }); return; }
    const d = floor(f); base(); const [x0, y0] = st.pt(TX0 - 3, top(f)), [x1, y1] = st.pt(TX1 + 3, bot(f)), ym = (y0 + y1) / 2;
    gsap.set(band, { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }); gsap.to([band, line], { autoAlpha: 1, duration: 0.12 });
    card.innerHTML = `<div class="n-fl"><small>Floor</small><b>${f}</b></div><div><h3>${d.name}</h3><p>${facts(d)}</p>${status(d)}${tap || S.key ? `<button type="button" class="n-open">${opens(f) ? 'View residence' : 'Ask about this floor'}</button>` : ''}</div>`;
    const w = card.offsetWidth, h = card.offsetHeight, side = st.W - x1 > w + 60, cx = side ? x1 + Math.min(46, st.W * 0.03) : clamp(st.W / 2 - w / 2, 12, st.W - w - 12), cy = side ? clamp(ym - h / 2, 70, st.H - h - 16) : clamp(y1 + 14, 70, st.H - h - 60);
    pin(cardP, cx, cy); gsap.set(line, { x: x1, y: ym, width: side ? cx - x1 : 0 }); show(card, true, { x: 8, d: 0.22 });
    const b = $('.n-open', card); if (b) b.onclick = () => open(f);
  }
  function hot() {
    pins.innerHTML = ''; const m = S.rect; if (S.mode !== 'doll' || !m) return;
    for (const [k, r] of Object.entries(ROOMS)) { const b = el('button', 'pt n-hot', `<i></i><span>${r.n}</span>`); b.type = 'button'; b.dataset.room = k; pin(b, m.x + (r.at[0] / 1600) * m.w, m.y + (r.at[1] / 900) * m.h); b.onclick = () => enter(k); pins.append(b); }
    gsap.fromTo(pins.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, stagger: 0.06 });
  }
  const AMEN = [['Sky lounge', 'Floor 31, open to every home', 812, 86], ['Pool deck', 'Level 3, 25 m heated pool', 730, 742], ['Marina walk', 'Private gate to the promenade', 900, 832]];
  function amen(on) {
    S.am = on; $('[data-n=am]', root).setAttribute('aria-pressed', on); pins.innerHTML = ''; if (!on) return; hover(0); base();
    AMEN.forEach(([t, s, u, v]) => { const b = el('div', 'pt n-am', `<i></i><p><b>${t}</b>${s}</p>`); pin(b, ...st.pt(u, v)); pins.append(b); });
    gsap.fromTo(pins.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.07 });
  }
  function fillPanel() {
    const d = floor(S.floor);
    panel.innerHTML = `<small>Floor ${d.f} · ${d.sold ? 'Sold' : 'Available'}</small><h2>${d.name}</h2><dl><div><dt>${d.beds}</dt><dd>Bedrooms</dd></div><div><dt>${d.baths}</dt><dd>Baths</dd></div><div><dt>${d.m2}</dt><dd>m²</dd></div></dl><p class="n-price"><span>From</span> ${mil(d.price)}</p><p>A bay-facing home with a glass wall along the whole living side, a chef’s kitchen at its heart and two quiet bedroom wings.</p><ul>${Object.entries(ROOMS).map(([k, r]) => `<li><button type="button" data-room="${k}">${shell.icon('dot')}${r.n}</button></li>`).join('')}</ul><div class="n-acts"><button class="n-dark" type="button" data-go="tower">Back to tower</button><button class="n-cta" type="button" data-ask="Nawras Tower, floor ${d.f}, ${d.name}">${d.sold ? 'Join waitlist' : 'Enquire'}</button></div>`;
    $$('[data-room]', panel).forEach((b) => (b.onclick = () => enter(b.dataset.room)));
    $('[data-go]', panel).onclick = back;
  }
  function boxFor() { const r = panel.getBoundingClientRect(), h = host.getBoundingClientRect(); S.box = st.W < 760 ? [6, 66, st.W - 6, Math.max(220, r.top - h.top - 8)] : [14, 58, r.left - h.left - 18, st.H - 14]; }
  function ui() {
    root.dataset.mode = S.mode;
    show(hint, S.mode === 'tower' && S.a <= 1.001);
    show(bar, S.mode === 'room', { y: 14 });
    if (S.mode === 'room') { const d = floor(S.floor); $('.n-where small', root).textContent = `Floor ${d.f} · ${d.name}`; $('.n-where h2', root).textContent = ROOMS[S.room].n; const r = $('.n-rooms', root); r.innerHTML = Object.entries(ROOMS).map(([k, v]) => `<button type="button" data-room="${k}" aria-pressed="${k === S.room}">${v.n}</button>`).join(''); $$('button', r).forEach((b) => (b.onclick = () => enter(b.dataset.room))); }
  }

  /* ---------- moves, at the reference's own speed ---------- */
  const run = (v, to, d, e = 'none') => gsap.to(S, { ...{ [v]: to }, duration: RM ? 0.001 : d, ease: e, onUpdate: paint });
  function open(f = 17) {
    if (busy || S.mode !== 'tower') return Promise.resolve();
    if (!opens(f)) { shell.ask(`Nawras Tower, floor ${f}, ${floor(f).name}`); return Promise.resolve(); }
    S.floor = f; busy = true; hover(0); amen(false); show(list, false); show(hint, false); fillPanel(); S.shift = 0; S.pre = 0; S.z = 0; root.dataset.mode = 'move';
    return new Promise((ok) => {
      tl = gsap.timeline({ onComplete: () => { busy = false; ok(); } });
      tl.to(S, { a: 2.5, duration: RM ? 0.001 : 1.5, ease: 'none', onUpdate: paint })
        .add(() => { S.mode = 'doll'; ui(); show(panel, true, { x: 26, d: 0.28 }); boxFor(); paint(); }, '+=0.15')
        .to(S, { shift: 1, duration: RM ? 0.001 : 0.3, ease: 'power2.out', onUpdate: paint }, '<').add(() => { draw(); hot(); });
    });
  }
  function back() {
    if (busy || S.mode !== 'doll') return; busy = true; pins.innerHTML = ''; show(panel, false, { x: 20 });
    gsap.timeline({ onComplete: () => { busy = false; S.a = 1; ui(); paint(); } }).add(run('shift', 0, 0.25, 'power2.inOut')).add(() => { S.mode = 'tower'; root.dataset.mode = 'move'; }).fromTo(S, { a: 2.5 }, { a: 1, duration: RM ? 0.001 : 1.15, ease: 'power1.inOut', onUpdate: paint });
  }
  function enter(k) {
    if (busy) return Promise.resolve(); const src = ROOMS[k].src;
    if (S.mode === 'room') { if (k === S.room) return Promise.resolve(); busy = true; return need(src).then(() => new Promise((ok) => { S.from = S.room; S.room = k; S.x = 0; S.drift = 0; S.pan = 0; ui(); gsap.to(S, { x: 1, duration: RM ? 0.2 : 0.6, ease: 'power2.inOut', onUpdate: paint, onComplete: () => { busy = false; drift(); ok(); } }); })); }
    if (S.mode !== 'doll') return Promise.resolve();
    busy = true; S.room = k; S.pan = 0; S.drift = 0; pins.innerHTML = ''; show(panel, false, { x: 20 });
    return new Promise((ok) => {
      const end = () => { S.mode = 'room'; S.from = null; S.x = 1; S.z = 0; busy = false; ui(); paint(); drift(); ok(); }, t = gsap.timeline({ onComplete: end });
      if (k === 'live') t.to(S, { shift: 0, pre: 1, duration: RM ? 0.001 : 0.16, ease: 'power2.inOut', onUpdate: paint }).add(() => { S.mode = 'dive'; S.b = T2[0]; root.dataset.mode = 'move'; }).to(S, { b: T2[1], duration: RM ? 0.001 : T2[1] - T2[0], ease: 'none', onUpdate: paint });
      else { need(src); t.to(S, { z: 1, duration: RM ? 0.2 : 0.95, ease: 'power2.inOut', onUpdate: paint }); }
    });
  }
  function drift() { if (!RM) gsap.to(S, { drift: 1, duration: 9, ease: 'sine.out', onUpdate: paint }); }
  function toDoll() {
    if (busy || S.mode !== 'room') return; busy = true; gsap.killTweensOf(S, 'drift'); show(bar, false, { y: 10 });
    const done = () => { S.mode = 'doll'; S.pre = 0; S.z = 0; ui(); show(panel, true, { x: 20 }); boxFor(); gsap.to(S, { shift: 1, duration: 0.25, ease: 'power2.out', onUpdate: paint, onComplete: () => { busy = false; draw(); hot(); } }); };
    if (S.room === 'live') { S.mode = 'dive'; S.pre = 1; S.shift = 0; gsap.timeline({ onComplete: done }).fromTo(S, { b: T2[1] }, { b: T2[0], duration: RM ? 0.001 : 1.05, ease: 'power1.inOut', onUpdate: paint }); }
    else { S.mode = 'doll'; S.pre = 0; S.shift = 1; gsap.fromTo(S, { z: 1 }, { z: 0, duration: RM ? 0.15 : 0.7, ease: 'power2.inOut', onUpdate: paint, onComplete: done }); }
  }

  /* ---------- input ---------- */
  const pick = (e) => { base(); const [u, v] = st.inv(...at(e, host)); if (u < TX0 - 26 || u > TX1 + 26 || v > bot(3) || v < top(30)) return 0; return clamp(Math.floor((Y3 - v) / DY) + 3, 3, 30); };
  let drag = null;
  host.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') gsap.set(dot, { x: at(e, host)[0], y: at(e, host)[1] });
    if (drag && S.mode === 'room') { S.pan = clamp(drag[1] - (at(e, host)[0] - drag[0]) / st.cover, -800, 800); const lim = Math.max(0, 800 - st.W / 2 / st.cover); S.pan = clamp(S.pan, -lim, lim); paint(); return; }
    if (S.mode !== 'tower' || busy || S.am) return; S.key = false; const f = pick(e); if (f !== S.hover && e.pointerType === 'mouse') hover(f);
  });
  host.addEventListener('pointerleave', () => { if (!S.key && !S.tapped) hover(0); });
  host.addEventListener('pointerdown', (e) => { if (S.mode === 'room') { drag = [at(e, host)[0], S.pan]; host.setPointerCapture(e.pointerId); } });
  host.addEventListener('pointerup', () => { drag = null; });
  host.addEventListener('click', (e) => {
    if (S.mode !== 'tower' || busy) return; if (S.am) return amen(false); const f = pick(e), touch = matchMedia('(hover: none)').matches;
    if (!f) { S.tapped = false; return hover(0); }
    if (touch && S.hover !== f) { S.tapped = true; return hover(f, true); } open(f);
  });
  host.addEventListener('keydown', (e) => {
    if (S.mode !== 'tower' || busy) return; const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); S.key = true; hover(clamp((S.hover || 16) + d, 3, 30), true); } else if (e.key === 'Enter' && S.hover) open(S.hover); else if (e.key === 'Escape') hover(0);
  });
  const ol = $('ol', list), only = $('.n-only input', list);
  const fill = () => { ol.innerHTML = ''; for (let f = 30; f >= 3; f--) { const d = floor(f); if (only.checked && d.sold) continue; const li = el('li', '', `<button type="button"><b>${f}</b><span>${d.name}<small>${facts(d)}</small></span>${d.sold ? '<em class="sold">Sold</em>' : `<em>${d.ph ? 'On request' : mil(d.price)}</em>`}</button>`), b = li.firstChild; b.onmouseenter = b.onfocus = () => hover(f); b.onclick = () => open(f); ol.append(li); } };
  only.onchange = fill; $('.x', list).onclick = () => { show(list, false, { x: -18 }); hover(0); };
  $$('[data-n]', root).forEach((b) => (b.onclick = () => {
    const go = () => { if (b.dataset.n === 'res') { amen(false); fill(); show(list, true, { x: -22 }); $('button', ol).focus(); } if (b.dataset.n === 'ph') { amen(false); S.key = true; hover(28, true); } if (b.dataset.n === 'am') { show(list, false); amen(!S.am); } };
    home().then(go);
  }));
  const home = () => new Promise((ok) => { if (S.mode === 'tower') return ok(); if (S.mode === 'room') toDoll(); const w = () => { if (S.mode === 'tower' && !busy) return ok(); if (S.mode === 'doll' && !busy) back(); gsap.delayedCall(0.08, w); }; w(); });
  $('.n-logo', root).onclick = home; $('.n-bar [data-go]', root).onclick = toDoll;
  $('.n-panel', root).addEventListener('focusin', () => {});
  st.onsize = () => { hover(0); if (S.mode === 'doll') { boxFor(); draw(); hot(); } if (S.am) amen(true); paint(); };
  [card, panel, bar, list, hint].forEach((n) => { n._on = true; show(n, false, { d: 0 }); gsap.set(n, { autoAlpha: 0 }); n._on = false; });

  return {
    el: root, S, stage: st,
    async load(on) { await Promise.all([need('tower')]); draw(); Promise.all([need('unlit'), need('lit'), need('slice'), need('doll')]).then(() => rise.load()).then(() => dive.load()).then(() => { need('live'); need('bed'); need('bath'); }); },
    ready: () => Promise.all([need('tower'), need('unlit'), need('lit'), need('slice'), need('doll'), rise.load(), dive.load(), need('live'), need('bed'), need('bath')]),
    enter() { ui(); paint(); }, leave() { hover(0); },
    tick() { if (dirty) { dirty = false; draw(); } },
    api: { hover: (f) => hover(f), open, enter, toDoll, back, floorAt: (f) => { base(); return st.pt(860, (top(f) + bot(f)) / 2); }, hot: (k) => { const m = S.rect, r = ROOMS[k]; return [m.x + (r.at[0] / 1600) * m.w, m.y + (r.at[1] / 900) * m.h]; } },
    reset() { gsap.killTweensOf(S); busy = false; Object.assign(S, { a: 1, mode: 'tower', shift: 0, pre: 0, z: 0, drift: 0, pan: 0, x: 0, am: false, key: false, tapped: false }); pins.innerHTML = ''; [panel, bar, list].forEach((n) => show(n, false, { d: 0.01 })); hover(0); ui(); paint(); },
  };
}
