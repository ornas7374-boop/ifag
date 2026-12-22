/* Procedural drawings, 1080x620. Each is a pure function of time so frames can render in parallel.
   o = { t: scene seconds, s: state, u: seconds since this state began } */
const C = { ink: '#f3efe7', mute: '#8f96a3', line: '#333b48', hot: '#ff7a3d', blue: '#4ea8ff', gold: '#f2c14e', ok: '#7fd18b' };
const TAU = Math.PI * 2;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) ** 3; };
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pts = (() => { const r = rng(11); return Array.from({ length: 1500 }, () => [r(), r(), r()]); })();
let c;

function txt(s, x, y, col = C.ink, size = 36, o = {}) {
  c.save(); c.fillStyle = col; c.textAlign = o.a || 'center'; c.textBaseline = 'middle';
  c.font = o.m ? `italic 500 ${size}px "STIX Two Text"` : `600 ${size}px "IBM Plex Sans Arabic"`;
  c.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr';
  c.fillText(s, x, y); c.restore();
}
const both = (en, ar, x, y, col, size = 34) => { txt(en, x, y, col, size); txt(ar, x, y + size * 1.25, C.gold, size * 0.86); };
function line(a, b, x, y, col = C.mute, w = 3, dash) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); c.restore(); }
function arrow(x1, y1, x2, y2, col = C.hot, w = 5, two) {
  line(x1, y1, x2, y2, col, w);
  const h = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(4, 0); c.lineTo(-w * 3.4, -w * 2); c.lineTo(-w * 3.4, w * 2); c.fill(); c.restore(); };
  const a = Math.atan2(y2 - y1, x2 - x1); h(x2, y2, a); if (two) h(x1, y1, a + Math.PI);
}
function curve(f, x0, x1, col = C.blue, w = 6, step = 3) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); for (let x = x0; x <= x1; x += step) { const y = f(x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.restore(); }
const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const ring = (x, y, r, col, w = 4, a0 = 0, a1 = TAU, ry) => { if (r <= 0) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, ry ?? r, 0, a0, a1); c.stroke(); };
const alpha = (a, f) => { c.save(); c.globalAlpha *= Math.max(0, Math.min(1, a)); f(); c.restore(); };
const box = (x, y, w, h, fill, stroke, r = 14) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); } };
const clip = (x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
function speaker(x, y, t, s = 1) {
  const k = Math.sin(t * 9) * 4;
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#69717f'; c.fillRect(-56, -30, 34, 60);
  c.fillStyle = '#c9ced8'; c.beginPath(); c.moveTo(-22, -28); c.lineTo(22 + k, -74); c.lineTo(22 + k, 74); c.lineTo(-22, 28); c.fill(); c.restore();
}
// air particles in a longitudinal wave; the compression centres are returned
function tube(x, y, w, h, t, o = {}) {
  const L = o.L || 200, k = TAU / L, om = o.om || 3, a = (o.a ?? 0.8) / k, n = o.n || 900;
  clip(x, y, w, h, () => { for (let i = 0; i < n; i++) { const p = pts[i], x0 = x - 40 + p[0] * (w + 80); dot(x0 + a * Math.sin(k * (x0 - x) - om * t), y + p[1] * h, 2.2 + p[2] * 1.8, o.col || C.blue); } });
  const out = []; for (let m = -2; m < 14; m++) { const q = x + (Math.PI + om * t + TAU * (m - Math.floor((om * t) / TAU))) / k; if (q > x + 20 && q < x + w - 20) out.push(q); } return out;
}
function spring(x0, x1, y, t, o = {}) {
  const L = o.L || 260, k = TAU / L, a = (o.a ?? 0.72) / k, N = 70, amp = o.amp || 42;
  c.strokeStyle = o.col || '#c9ced8'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= N * 10; i++) { const p = i / (N * 10), xx = x0 + p * (x1 - x0), q = xx + a * Math.sin(k * (xx - x0) - 3 * t) * Math.min(1, p * 8, (1 - p) * 8); const Y = y + Math.sin(p * N * TAU) * amp, X = q + Math.cos(p * N * TAU) * 7; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
}
function axes(x, y, w, h, xl, yl) { arrow(x, y + h, x, y - 18, C.mute, 3); arrow(x, y + h / 2, x + w, y + h / 2, C.mute, 3); txt(yl, x + 52, y - 8, C.ink, 36, { m: 1 }); txt(xl, x + w - 34, y + h / 2 + 38, C.ink, 32, { m: 1 }); }
function person(x, y, col = C.gold) { dot(x, y - 58, 15, col); c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y); c.moveTo(x, y); c.lineTo(x - 12, y + 36); c.moveTo(x, y); c.lineTo(x + 12, y + 36); c.moveTo(x - 18, y - 12); c.lineTo(x, y - 30); c.lineTo(x + 18, y - 12); c.stroke(); }
const BANDS = [['Radio', 'راديو'], ['Micro', 'ميكروية'], ['IR · Visible · UV', 'ضوء'], ['X · Gamma', 'سينية وجاما']];
function chirp(x0, x1, y, amp, t, hi) {
  const ph = (p) => 26 * (Math.exp(2.6 * p) - 1) / 2.6 * 1.5;
  c.lineWidth = 5; c.lineJoin = 'round';
  for (let x = x0; x < x1; x += 2) {
    const p = (x - x0) / (x1 - x0), q = (x + 2 - x0) / (x1 - x0);
    c.strokeStyle = `hsl(${8 + p * 262},85%,64%)`; c.globalAlpha = hi && !(p >= hi[0] && p <= hi[1]) ? 0.22 : 1;
    c.beginPath(); c.moveTo(x, y - Math.sin(ph(p) - t * 2) * amp); c.lineTo(x + 2.6, y - Math.sin(ph(q) - t * 2) * amp); c.stroke();
  } c.globalAlpha = 1;
}
// S and O on one axis. vs / vo: +1 right, -1 left, 0 at rest. Fronts keep the place where they were emitted.
function dop(t, vs, vo, o = {}) {
  const L = 5, tl = t % L, cs = 175, P = o.P || 0.46, v = 62, y = 300;
  const fade = Math.min(1, tl / 0.4, (L - tl) / 0.4);
  const s0 = o.sx ?? (vs > 0 ? 190 : vs < 0 ? 470 : 300), o0 = o.ox ?? (vo > 0 ? 650 : vo < 0 ? 940 : 840);
  const sx = (q) => s0 + vs * v * q, ox = o0 + vo * v * 0.7 * tl;
  alpha(fade, () => {
    clip(0, 0, 1080, 620, () => { for (let n = Math.floor(tl / P); n > tl / P - 14; n--) { const te = n * P, r = cs * (tl - te); alpha(1 - r / 1000, () => ring(sx(te), y, r, C.blue, 4)); } });
    const X = sx(tl);
    dot(X, y, 20, C.hot); txt('S', X, y + 54, C.hot, 46, { m: 1 }); if (vs && !o.noV) { arrow(X, y - 44, X + vs * 120, y - 44, C.hot, 6); txt('Vs', X + vs * 70, y - 82, C.hot, 40, { m: 1 }); }
    if (!o.solo) { dot(ox, y, 20, C.gold); txt('O', ox, y + 54, C.gold, 46, { m: 1 }); if (vo) { arrow(ox, y - 44, ox + vo * 110, y - 44, C.gold, 6); txt('Vo', ox + vo * 66, y - 82, C.gold, 40, { m: 1 }); } }
    if (o.after) o.after(X, tl, { cs, P, v });
  });
}

const VIZ = {
  cover({ t }) {
    for (let i = 0; i < 9; i++) alpha((0.18 + i * 0.09) * ease(t / 1.5), () => curve((x) => 330 + (i - 4) * 24 + Math.sin(x / (120 + i * 9) - t * (1.1 + i * 0.08)) * (60 + i * 10) * Math.sin((x / 1080) * Math.PI), 0, 1080, i % 3 === 0 ? C.gold : i % 3 === 1 ? C.blue : C.hot, 4));
  },
  pulse({ t, s }) {
    if (s <= 1) {
      const p = -100 + ((t * 270) % 1300), f = (x) => 330 - 170 * Math.exp(-(((x - p) / 75) ** 2));
      line(50, 330, 1030, 330, C.line, 3, [8, 12]); curve(f, 50, 1030, C.blue, 5);
      for (let x = 60; x <= 1030; x += 40) dot(x, f(x), 9, C.ink);
      if (p > 0 && p < 1080) { arrow(p - 20, 90, p + 90, 90, C.hot, 6); both(s ? 'energy' : 'disturbance', s ? 'الطاقة' : 'الاضطراب', p + 20, 30, C.hot, 32); }
      if (s === 1) { dot(540, f(540), 19, C.gold); arrow(540, 390, 540, 460, C.gold, 4, true); both('matter stays in place', 'المادة تبقى في مكانها', 540, 505, C.ink, 34); }
    } else VIZ[s === 2 ? '_rope' : '_em']({ t });
  },
  _rope({ t }) { const f = (x) => 310 + Math.sin(x / 65 - t * 3) * 110; curve(f, 60, 1020, C.blue, 4); for (let x = 60; x <= 1020; x += 32) dot(x, f(x), 9, C.ink); both('needs a medium', 'تحتاج إلى وسط', 540, 510, C.hot); },
  _em({ t }) {
    line(60, 310, 1020, 310, C.line, 3);
    for (let x = 70; x < 1020; x += 20) { const v = Math.sin(x / 80 - t * 3); line(x, 310, x, 310 - v * 150, 'rgba(255,122,61,.45)', 4); line(x, 310, x - v * 55, 310 + v * 46, 'rgba(78,168,255,.45)', 4); }
    curve((x) => 310 - Math.sin(x / 80 - t * 3) * 150, 60, 1020, C.hot, 6);
    c.strokeStyle = C.blue; c.lineWidth = 6; c.beginPath(); for (let x = 60; x < 1020; x += 4) { const v = Math.sin(x / 80 - t * 3); c.lineTo(x - v * 55, 310 + v * 46); } c.stroke();
    txt('E', 95, 120, C.hot, 48, { m: 1 }); txt('B', 95, 430, C.blue, 48, { m: 1 }); both('electric + magnetic fields', 'مجال كهربائي ومجال مغناطيسي', 540, 520, C.ink);
  },
  mech({ t, s }) {
    if (s === 0) { for (let n = 0; n < 9; n++) { const r = ((t * 85 + n * 62) % 558); alpha(1 - r / 558, () => ring(540, 380, r, C.blue, 6, 0, TAU, r * 0.32)); } const d = (t % 1.4) / 1.4; c.fillStyle = C.ink; c.beginPath(); c.ellipse(540, 60 + d * d * 310, 13, 20, 0, 0, TAU); c.fill(); }
    else if (s === 1) { speaker(300, 310, t, 1.9); for (let n = 0; n < 7; n++) { const r = (t * 170 + n * 95) % 665; alpha(1 - r / 665, () => ring(330, 310, r + 40, C.blue, 9, -0.55, 0.55)); } }
    else {
      const g = (x) => 230 + Math.sin(Math.abs(x - 620) / 32 - t * 6) * 13 * Math.exp(-Math.abs(x - 620) / 420);
      c.fillStyle = '#2a2f26'; c.beginPath(); c.moveTo(60, 590); for (let x = 60; x <= 1020; x += 6) c.lineTo(x, g(x)); c.lineTo(1020, 590); c.fill(); curve(g, 60, 1020, C.ok, 7);
      clip(60, 235, 960, 355, () => { for (let n = 0; n < 7; n++) { const r = (t * 120 + n * 75) % 525; alpha(1 - r / 525, () => ring(620, 430, r, C.hot, 5)); } line(600, 465, 740, 250, C.mute, 4, [14, 10]); });
      dot(620, 430, 16, C.ink); c.save(); c.translate(260, g(260)); c.rotate(Math.sin(t * 13) * 0.03); box(-46, -170, 92, 172, '#5b7da6', null, 4); c.fillStyle = '#ffe9b0'; for (let i = 0; i < 6; i++) c.fillRect(-28 + (i % 2) * 34, -150 + Math.floor(i / 2) * 46, 20, 26); c.restore();
      txt('Building · مبنى', 260, 30, C.ink, 28); txt('Earthquake Source · مصدر الزلزال', 620, 510, C.ink, 30); txt('Fault Plane · مستوى الصدع', 620, 565, C.mute, 28); txt('Seismic Waves · الموجات الزلزالية', 720, 130, C.hot, 30);
    }
  },
  spectrum({ t, s }) {
    const e = [[0, 0.36], [0.36, 0.54], [0.54, 0.77], [0.77, 1]][s]; chirp(50, 1030, 270, 130, t, e);
    txt(BANDS[s][0], 540, 470, C.hot, 46); txt(BANDS[s][1], 540, 530, C.gold, 40);
    arrow(60, 40, 1020, 40, C.mute, 4); txt('frequency ↑ · التردد يزيد', 540, 85, C.mute, 30);
  },
  spectrumTop({ t }) { box(50, 20, 672, 56, '#a2392f', null, 6); box(722, 20, 308, 56, '#33439b', null, 6); txt('non-ionizing · غير مؤيِّنة', 386, 48, '#fff', 30); txt('ionizing · مؤيِّنة', 876, 48, '#fff', 30); chirp(50, 1030, 210, 88, t); arrow(76, 350, 1000, 350, C.mute, 4); txt('f ↑   λ ↓', 540, 392, C.ink, 38, { m: 1 }); },
  vacuum({ t, s }) {
    const em = s >= 2, vac = s === 1 || s >= 2;
    box(60, 90, 960, 330, '#11161e', C.line, 24);
    if (!em) {
      if (vac) { tube(64, 94, 360, 322, t, { n: 420, L: 150, a: 0.75 }); line(430, 90, 430, 420, C.mute, 4, [12, 10]); txt('✕', 720, 240, C.hot, 120); }
      else tube(64, 94, 952, 322, t, { n: 1100, L: 190 });
    } else curve((x) => 255 - Math.sin(x / 34 - t * 6) * 95, 66, 66 + 948 * Math.min(1, t % 1000 ? 1 : 0), C.gold, 7);
    if (em) for (let i = 0; i < 40; i++) dot(80 + pts[i][0] * 920, 100 + pts[i][1] * 310, 2, 'rgba(255,255,255,.5)');
    if (vac && !em) { both('medium', 'وسط', 245, 460, C.blue); both('vacuum', 'فراغ', 720, 460, C.hot); } else both(em ? 'vacuum ✓' : 'medium', em ? 'فراغ' : 'وسط مادي', 540, 460, em ? C.ok : C.blue);
  },
  tree({ t, s }) {
    const N = (x, y, w, en, ar, on, d) => alpha(on ? ease((t - d) / 0.5) : 0, () => { box(x - w / 2, y, w, 108, '#171d27', C.line, 14); txt(en, x, y + 38, C.ink, 33); txt(ar, x, y + 80, C.gold, 31); });
    const on1 = s >= 0, a = (k, f) => alpha(s >= k ? 1 : 0, f);
    a(0, () => { [[540, 128, 540, 160], [285, 160, 795, 160], [285, 160, 285, 200], [795, 160, 795, 200]].forEach((l) => line(...l, C.hot, 5)); });
    a(1, () => { line(80, 308, 80, 526, C.ok, 5); arrow(80, 406, 128, 406, C.ok, 5); arrow(80, 526, 128, 526, C.ok, 5); }); a(2, () => { line(600, 308, 600, 406, C.ok, 5); arrow(600, 406, 648, 406, C.ok, 5); });
    N(540, 20, 260, 'Waves', 'الموجات', on1, 0); N(285, 200, 460, 'Mechanical Waves', 'موجات ميكانيكية', on1, 0.5); N(795, 200, 460, 'Electromagnetic Waves', 'موجات كهرومغناطيسية', on1, 0.8);
    N(325, 352, 380, 'Transverse Waves', 'موجات مستعرضة', s >= 1, 0); N(325, 472, 380, 'Longitudinal Waves', 'موجات طولية', s >= 1, 0); N(840, 352, 380, 'Transverse Waves', 'موجات مستعرضة', s >= 2, 0);
  },
  translong({ t, s }) {
    arrow(320, 60, 760, 60, C.hot, 7); txt('wave direction · اتجاه الموجة', 540, 110, C.hot, 32);
    if (s === 0) { const f = (x) => 330 + Math.sin(x / 70 - t * 3) * 120; curve(f, 60, 1020, C.blue, 5); for (let x = 60; x <= 1020; x += 32) dot(x, f(x), 9, C.ink); dot(540, f(540), 20, C.gold); arrow(540, 180, 540, 480, 'rgba(242,193,78,.55)', 4, true); both('perpendicular ⊥', 'عمودي', 540, 530, C.gold); }
    else { spring(60, 1020, 320, t, { L: 320, amp: 95 }); const x = 540 + 36 * Math.sin(-3 * t + 3); dot(x, 320, 20, C.gold); arrow(460, 460, 620, 460, C.gold, 6, true); both('parallel ∥', 'موازٍ', 540, 510, C.gold); }
  },
  crest({ t, s }) {
    const L = 380, f = (x) => 300 - Math.sin(TAU * (x / L) - t * 1.1) * 140; line(50, 300, 1030, 300, C.mute, 3, [12, 12]); curve(f, 50, 1030, C.blue, 7);
    for (let n = -1; n < 5; n++) { const x = L * (n + (s ? 0.75 : 0.25) + ((t * 1.1) / TAU) % 1), e = Math.min(1, (x - 80) / 60, (1000 - x) / 60); alpha(e, () => { dot(x, s ? 440 : 160, 15, C.hot); s ? arrow(x, 530, x, 465, C.hot, 5) : arrow(x, 70, x, 135, C.hot, 5); txt(s ? 'Trough · قاع' : 'Crest · قمة', x, s ? 566 : 36, C.ink, 32); }); }
  },
  compress({ t, s }) {
    const ps = tube(70, 90, 940, 200, t, { L: 235, om: 2, n: 1300 }); box(70, 90, 940, 200, null, C.line, 6);
    spring(70, 1010, 430, t * (2 / 3), { L: 235, amp: 60 });
    const xs = ps.concat(ps.length ? [ps[0] - 235] : []).map((x) => (s ? x + 117.5 : x)).filter((x) => x > 100 && x < 980);
    xs.forEach((x) => alpha(Math.min(1, (x - 90) / 50, (990 - x) / 50), () => { arrow(x, 30, x, 78, C.hot, 5); arrow(x, 560, x, 505, C.hot, 5); }));
    txt(s ? 'Expansions · تخلخلات' : 'Compressions · تضاغطات', 540, 595, C.hot, 34); if (!s) txt('', 0, 0);
  },
  props({ t, s, u }) {
    const L = 360, w = s >= 2 ? 1.6 : 0, x0 = 90, f = (x) => 300 - Math.sin(TAU * ((x - x0) / L) - (s >= 2 ? u * TAU / 2 : 0)) * 150;
    line(50, 300, 1030, 300, C.mute, 3, [12, 12]); if (s < 2) txt('equilibrium · الاتزان', 540, 540, C.mute, 30); curve(f, 60, 1030, C.blue, 7); const e = ease(u / 1.2);
    if (s === 0) { const x = x0 + L / 4; arrow(x, 300, x, 300 - 150 * e, C.hot, 7, e > 0.3); txt('A', x + 125, 205, C.hot, 70, { m: 1 }); line(x - 60, 150, x + 60, 150, C.hot, 3); }
    if (s === 1) { const a = x0 + L / 4; arrow(a, 95, a + L * e, 95, C.hot, 7, e > 0.3); line(a, 80, a, 150, C.hot, 3); line(a + L, 80, a + L, 150, C.hot, 3); txt('λ', a + L / 2, 45, C.hot, 66, { m: 1 }); }
    if (s >= 2) { const x = 540, y = f(x); line(x, 130, x, 470, 'rgba(242,193,78,.4)', 4); dot(x, y, 20, C.gold); const cyc = u / 2;
      if (s === 2) { txt(`oscillations = ${Math.floor(cyc)}`, 300, 520, C.ink, 38); txt(`time = ${u.toFixed(1)} s`, 780, 520, C.ink, 38); txt('f = 1/2 = 0.5 Hz', 540, 580, C.hot, 44, { m: 1 }); }
      else { ring(540, 540, 52, C.line, 12); ring(540, 540, 52, C.hot, 12, -Math.PI / 2, -Math.PI / 2 + TAU * (cyc % 1)); txt(`${(u % 2).toFixed(1)}`, 540, 542, C.ink, 32); txt('T = 2 s', 720, 542, C.hot, 48, { m: 1 }); } }
  },
  graphs({ t, s, u }) {
    const G = (x, tm, on) => alpha(on ? 1 : 0.28, () => { axes(x, 90, 460, 340, tm ? 't (s)' : 'x (m)', tm ? 'Y(t)' : 'Y(x)'); const L = 170, col = tm ? C.gold : C.blue; curve((X) => 260 - Math.sin((TAU * (X - x)) / L) * 110, x, x + 410, col, 6);
      const a = x + L / 4 + L; arrow(a, 118, a + L, 118, C.hot, 4, true); txt(tm ? 'T' : 'λ', a + L / 2 , 78, C.hot, 50, { m: 1 }); arrow(x + L / 4, 260, x + L / 4, 150, C.ok, 4, true); txt('A', x - 24, 205, C.ok, 42, { m: 1 });
      both(tm ? 'Displacement vs time' : 'Displacement vs position', tm ? 'الإزاحة مقابل الزمن' : 'الإزاحة مقابل الموضع', x + 230, 480, C.ink, 30); });
    G(50, 0, s !== 1); G(570, 1, s !== 0);
  },
  ex1({ t, s, u }) {
    const G = (y, tm) => { const x = 130, w = 860, h = 230, max = tm ? 90 : 0.8, n = tm ? 9 : 8, X = (v) => x + (v / max) * w, Y = (v) => y + h / 2 - (v / 0.4) * (h / 2);
      for (let i = 0; i <= n; i++) { line(X((max / n) * i), y, X((max / n) * i), y + h, C.line, 2); txt(tm ? String(i * 10) : (i / 10).toFixed(1).replace('0.0', '0'), X((max / n) * i), y + h + 20, C.mute, 22); }
      [-0.4, -0.2, 0, 0.2, 0.4].forEach((v) => { line(x, Y(v), x + w, Y(v), v ? C.line : C.mute, v ? 2 : 3); txt(String(v), x - 38, Y(v), C.mute, 22); });
      curve((q) => { const v = ((q - x) / w) * max; return Y(tm ? 0.3 * Math.sin((TAU * v) / 40) : -0.3 * Math.cos((TAU * v) / 0.4)); }, x, X(tm ? 85 : 0.72), tm ? C.gold : C.blue, 6);
      txt(tm ? 'Y(t)' : 'Y(x)', x + 40, y - 22, C.ink, 32, { m: 1 }); txt(tm ? 't (ms)' : 'x (m)', x + w - 30, y - 22, C.ink, 30, { m: 1 }); txt(tm ? 'Displacement Vs time' : 'Displacement Vs position', 560, y - 22, tm ? C.gold : C.blue, 26);
      if (s) { const a = X(tm ? 10 : 0.2), b = X(tm ? 50 : 0.6), e = ease((u - (tm ? 0.3 : 1.6)) / 0.8); if (e > 0) { arrow(a, Y(0.3) - 12, a + (b - a) * e, Y(0.3) - 12, C.hot, 5, true); alpha(e, () => { c.fillStyle = '#0d1015'; c.fillRect((a + b) / 2 - 105, Y(0.3) - 6, 210, 40); txt(tm ? 'T = 40 ms' : 'λ = 0.4 m', (a + b) / 2, Y(0.3) + 14, C.hot, 34, { m: 1 }); }); } } };
    G(45, 1); G(350, 0);
  },
  exwave({ t }) { speaker(110, 300, t, 1.2); tube(160, 190, 860, 220, t, { L: 215, n: 1200, om: 4 }); arrow(450, 460, 665, 460, C.hot, 6, true); txt('λ', 557, 510, C.hot, 60, { m: 1 }); arrow(760, 140, 940, 140, C.gold, 6); txt('V', 850, 95, C.gold, 56, { m: 1 }); },
  hearing({ t, s }) {
    const seg = [[60, 340, '#3fb8cf', 'below 20 Hz', 'أقل من 20 هرتز', 1], [340, 720, '#4f9e5b', '20 Hz – 20,000 Hz', 'سمع الإنسان', 2], [720, 1020, '#d2493c', 'over 20,000 Hz', 'أكثر من 20000 هرتز', 3]], Y = (x) => 300 - ((x - 60) / 960) * 190;
    seg.forEach(([a, b, col, en, ar, k]) => alpha(!s || s === k ? 1 : 0.25, () => { c.fillStyle = col; c.beginPath(); c.moveTo(a, 310); c.lineTo(a, Y(a)); c.lineTo(b, Y(b)); c.lineTo(b, 310); c.fill(); const m = (a + b) / 2; txt(en, m, 350, C.ink, 30); txt(ar, m, 394, C.gold, 28);
      const l = [120, 38, 11][k - 1]; clip(a + 6, 420, b - a - 12, 130, () => curve((x) => 485 - Math.sin((TAU * x) / l - t * [2, 5, 9][k - 1]) * 48, a, b, col, 4, 1)); }));
    if (s !== 2) { txt('INFRA SOUND', 200, 200, '#3fb8cf', 34); txt('ULTRA SOUND', 850, 70, '#ff6a5c', 34); } else person(530, 120, C.ink);
    txt(s === 1 ? 'whales · elephants · hippopotamus' : s === 3 ? 'dogs · bats · birds · insects' : '', 540, 590, C.ink, 32);
  },
  sound({ t }) {
    speaker(90, 170, t, 1.15); const L = 190, ps = tube(130, 70, 780, 200, t, { L, om: 2, n: 1300 });
    c.strokeStyle = C.gold; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(950, 230); c.bezierCurveTo(920, 120, 960, 80, 1000, 90); c.bezierCurveTo(1055, 110, 1035, 190, 1005, 205); c.bezierCurveTo(985, 220, 995, 265, 965, 262); c.moveTo(970, 150); c.quadraticCurveTo(1005, 125, 1010, 165); c.stroke();
    axes(130, 330, 830, 220, 'x (m)', 'Y(x)'); curve((x) => 440 + Math.cos((TAU * (x - 130)) / L - 2 * t) * 80, 130, 900, C.ok, 6);
    if (ps.length > 1) { const [a, b] = ps.slice(1, 3).length > 1 ? ps.slice(1, 3) : ps; line(a, 270, a, 360, C.hot, 3); line(b, 270, b, 360, C.hot, 3); arrow(a, 300, b, 300, C.hot, 4, true); c.fillStyle = '#0d1015'; c.fillRect((a + b) / 2 - 24, 278, 48, 44); txt('λ', (a + b) / 2, 298, C.hot, 48, { m: 1 }); }
    txt('Compressions · تضاغطات', 330, 34, C.hot, 30); txt('Expansions · تخلخلات', 760, 34, C.blue, 30);
  },
  chain({ t, s }) {
    if (s >= 2) { const rod = s === 3; tube(80, 170, 920, 220, t, { L: rod ? 330 : 210, om: rod ? 9 : 4, n: 1400, col: rod ? '#c9ced8' : C.blue }); box(80, 170, 920, 220, null, rod ? '#c9ced8' : C.blue, rod ? 8 : 40); both(rod ? 'Metallic Rod' : 'Liquid', rod ? 'قضيب معدني' : 'سائل', 540, 450, C.ink, 40); arrow(440, 110, 640, 110, C.gold, 6); txt('V', 540, 65, C.gold, 54, { m: 1 }); return; }
    const n = 7, q = Array.from({ length: n }, (_, i) => 120 + i * 140 + 34 * Math.sin(i * 1.05 - t * 3));
    for (let i = 0; i < n - 1; i++) { c.strokeStyle = s === 1 ? C.hot : C.mute; c.lineWidth = s === 1 ? 7 : 4; c.beginPath(); const a = q[i] + 34, b = q[i + 1] - 34; for (let k = 0; k <= 16; k++) c.lineTo(a + ((b - a) * k) / 16, 300 + (k === 0 || k === 16 ? 0 : k % 2 ? 28 : -28)); c.stroke(); }
    q.forEach((x) => dot(x, 300, 40, s === 0 ? C.hot : '#59616f')); both(s ? 'springs → elastic → potential energy' : 'masses → inertia → kinetic energy', s ? 'النوابض: المرونة وطاقة الوضع' : 'الكتل: القصور والطاقة الحركية', 540, 440, C.ink, 36);
  },
  interact({ t, s }) {
    const front = (x, y, a, w, col = C.blue) => { c.save(); c.translate(x, y); c.rotate(a); line(0, -w, 0, w, col, 5); c.restore(); };
    if (s === 0) {
      c.fillStyle = '#5a4634'; c.fillRect(60, 470, 960, 40); line(540, 60, 540, 470, C.mute, 3, [10, 10]);
      arrow(180, 110, 535, 462, C.gold, 7); arrow(545, 462, 900, 110, C.hot, 7);
      for (let i = 0; i < 6; i++) { const p = (t * 0.25 + i / 6) % 1; p < 0.5 ? front(180 + 360 * p * 2, 110 + 360 * p * 2, Math.PI / 4, 34, C.gold) : front(540 + 360 * (p - 0.5) * 2, 470 - 360 * (p - 0.5) * 2, -Math.PI / 4, 34, C.hot); }
      both('Reflection', 'الانعكاس', 540, 545, C.ink, 36);
    } else if (s === 1) {
      c.fillStyle = 'rgba(78,168,255,.18)'; c.fillRect(60, 280, 960, 250); line(540, 40, 540, 530, C.mute, 3, [10, 10]); const b = Math.asin(Math.sin(Math.PI / 4) / 1.6);
      arrow(300, 40, 535, 275, C.gold, 7); arrow(543, 285, 543 + 240 * Math.tan(b), 525, C.hot, 7);
      for (let i = 0; i < 5; i++) { const p = (t * 0.25 + i / 5) % 1; if (p < 0.5) front(300 + 480 * p, 40 + 480 * p, Math.PI / 4, 32, C.gold); else front(540 + 480 * (p - 0.5) * Math.tan(b), 280 + 480 * (p - 0.5), Math.PI / 2 - b, 32, C.hot); }
      txt('medium 1 · وسط 1', 860, 230, C.ink, 30); txt('medium 2 · وسط 2', 860, 330, C.blue, 30); both('Refraction', 'الانكسار', 540, 560, C.ink, 32);
    } else if (s === 2) {
      const L = 62, o = (t * 90) % L; clip(60, 20, 420, 500, () => { for (let x = 60 - L + o; x < 480; x += L) line(x, 30, x, 510, C.gold, 6); });
      clip(500, 10, 540, 520, () => { for (let r = o; r < 560; r += L) alpha(1.1 - r / 560, () => ring(490, 270, r, C.hot, 6, -Math.PI / 2, Math.PI / 2)); });
      c.fillStyle = '#69717f'; c.fillRect(478, 20, 24, 205); c.fillRect(478, 315, 24, 205); both('Diffraction', 'الحيود', 540, 550, C.ink, 34);
    } else {
      const img = VIZ._if || (VIZ._if = document.createElement('canvas')), W = 240, H = 120; img.width = W; img.height = H; const g = img.getContext('2d'), d = g.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.hypot(x - 80, (y - 60) * 1.7), b = Math.hypot(x - 160, (y - 60) * 1.7), v = (Math.sin(a / 2.6 - t * 5) / (1 + a / 60) + Math.sin(b / 2.6 - t * 5) / (1 + b / 60)) / 2, k = 0.5 + v * 0.75, i = (y * W + x) * 4; d.data[i] = 10 + k * 70; d.data[i + 1] = 25 + k * 150; d.data[i + 2] = 50 + k * 205; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0); c.save(); c.beginPath(); c.roundRect(60, 30, 960, 480, 24); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(img, 60, 30, 960, 480); c.restore(); both('Interference', 'التداخل', 540, 545, C.ink, 36);
    }
  },
  doppler({ t, s }) {
    const v = s === 0 ? 0 : 1, sx = s === 2 ? 540 : v ? 380 : 540;
    dop(t, v, 0, { solo: true, noV: s >= 2, sx, P: 0.5, after: (X, tl, { cs, P }) => {
      person(90, 300); person(990, 300);
      if (s >= 2 || s === 0) { const lr = (cs - v * 62) * P, ll = (cs + v * 62) * P, y = 300; const k = Math.floor(tl / P), f = (n, d) => (sx + v * 62 * n * P) + d * cs * (tl - n * P);
        if (s !== 2) { const a = f(k - 1, 1), b = f(k - 2, 1); arrow(a, y, b, y, C.hot, 4, true); txt(s ? 'λ2' : 'λ', a + lr / 2, y - 40, C.hot, 48, { m: 1 }); }
        if (s !== 3) { const a = f(k - 1, -1), b = f(k - 2, -1); arrow(a, y, b, y, C.hot, 4, true); txt(s ? 'λ1' : 'λ', a - ll / 2, y - 40, C.hot, 48, { m: 1 }); } }
    } });
    both(v ? '(b) source moving' : '(a) At rest', v ? 'المصدر متحرك' : 'المصدر ساكن', 540, 545, C.ink, 34);
  },
  dcase({ t, s }) {
    const M = [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, 1], [1, 1], [-1, -1]][s]; dop(t, M[0], M[1]);
    const hi = [0, 1, -1, 1, -1, 1, -1, 0, 0][s]; if (hi) txt(hi > 0 ? 'f ′ > f   ↑' : 'f ′ < f   ↓', 540, 575, hi > 0 ? C.hot : C.blue, 52, { m: 1 }); else txt('S : source · المصدر      O : observer · المراقب', 540, 580, C.mute, 32);
  },
  standing({ t, s, u }) {
    const x0 = 100, W = 880, w = 3.4;
    if (s === 1) { const P = (y, cl, en, ar) => { line(x0 + 130, y, x0 + W, y, C.ink, 7); line(x0 + 60, y + 110, x0 + W, y + 110, C.ink, 7); line(x0 + 60, y, x0 + 100, y, C.ink, 7); line(x0 + 60, y + 110, x0 + 125, y + 10, C.ink, 6); line(x0 + 60, y, x0 + 60, y + 34, C.ink, 7); line(x0 + 60, y + 76, x0 + 60, y + 110, C.ink, 7); line(x0, y + 34, x0 + 60, y + 34, C.ink, 7); line(x0, y + 76, x0 + 60, y + 76, C.ink, 7); if (cl) line(x0 + W, y, x0 + W, y + 110, C.hot, 10);
      clip(x0 + 130, y + 6, W - 134, 98, () => tube(x0 + 130, y + 6, W - 134, 98, Math.sin(t * 3) * 0.5, { L: 300, n: 420, om: 3 })); txt(`${en} · ${ar}`, 560, y + 148, cl ? C.hot : C.ok, 36); }; arrow(x0 + 130, 50, x0 + W, 50, C.gold, 5, true); c.fillStyle = '#0d1015'; c.fillRect(520, 20, 90, 60); txt('L', 565, 50, C.gold, 54, { m: 1 }); P(110, 1, 'Closed pipe', 'أنبوب مغلق'); P(370, 0, 'Open pipe', 'أنبوب مفتوح'); return; }
    if (s === 0) { const k = TAU / 300; const A = (y, d, col, en, ar) => { curve((x) => y + Math.sin(k * x - d * w * t) * 48, x0, x0 + W, col, 6); d > 0 ? arrow(80, y - 78, 200, y - 78, col, 5) : arrow(1000, y - 78, 880, y - 78, col, 5); txt(`${en} · ${ar}`, 540, y - 78, col, 30); }; A(120, 1, C.gold, 'incident', 'ساقطة'); A(300, -1, C.hot, 'reflected', 'منعكسة'); alpha(0.3, () => { curve((x) => 490 + Math.sin(k * x) * 88, x0, x0 + W, C.blue, 3); curve((x) => 490 - Math.sin(k * x) * 88, x0, x0 + W, C.blue, 3); }); curve((x) => 490 + Math.sin(k * x) * Math.cos(w * t) * 88, x0, x0 + W, C.blue, 7); txt('standing wave · موجة موقوفة', 540, 606, C.blue, 30); return; }
    const closed = s > 20, n = s % 10, y = 270, H = 105, q = closed ? ((2 * n - 1) * Math.PI) / 2 : n * Math.PI, sh = (x) => { const p = (x - x0) / W; return closed ? Math.sin(q * p) : Math.cos(q * p); };
    c.fillStyle = '#2b2719'; c.fillRect(x0, y - H, W, 2 * H); c.fillStyle = 'rgba(78,168,255,.28)'; c.beginPath(); for (let x = x0; x <= x0 + W; x += 4) c.lineTo(x, y - sh(x) * H); for (let x = x0 + W; x >= x0; x -= 4) c.lineTo(x, y + sh(x) * H); c.fill();
    alpha(0.45, () => { curve((x) => y - sh(x) * H, x0, x0 + W, C.blue, 3, 4); curve((x) => y + sh(x) * H, x0, x0 + W, C.blue, 3, 4); }); curve((x) => y - sh(x) * H * Math.cos(w * t), x0, x0 + W, C.ink, 7, 4);
    line(x0, y - H, x0 + W, y - H, C.gold, 6); line(x0, y + H, x0 + W, y + H, C.gold, 6); if (closed) line(x0, y - H, x0, y + H, C.hot, 14);
    arrow(x0, 70, x0 + W, 70, C.gold, 5, true); c.fillStyle = '#0d1015'; c.fillRect(505, 40, 70, 60); txt('L', 540, 70, C.gold, 52, { m: 1 });
    const lam = closed ? (4 * W) / (2 * n - 1) : (2 * W) / n, frac = { 11: '½ λ1', 21: '¼ λ1', 22: '¾ λ2' }[s]; const e = ease(u / 0.9), len = Math.min(lam, W); arrow(x0, 440, x0 + len * e, 440, C.hot, 5, e > 0.2); txt(frac || `λ${n}`, x0 + len / 2, 490, C.hot, 50, { m: 1 });
    if (closed) { txt('closed · مغلق', x0 + 70, 565, C.hot, 30); txt('open · مفتوح', x0 + W - 80, 565, C.ok, 30); } else { txt('open · مفتوح', x0 + 80, 565, C.ok, 30); txt('open · مفتوح', x0 + W - 80, 565, C.ok, 30); }
  },
};
