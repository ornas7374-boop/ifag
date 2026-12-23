import { clamp, ss, lerp, key, scrollFor, frameFor, END, HERO_Y, S3_Y, PAN, COURT_Y, CHAPTERS } from './score.js';
import { TECH, COLOURS } from './data.js';
import { makePair } from './pair.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, still = calm || Q.has('still');
let W = 0, H = 0, vh = 0, mob = false, dpr = 1, t = 0, pair = null, lenis = null, vel = 0, last = 0;

// ---------- media ----------
const HN = 16, SN = 14, img = {}; let done = 0, total = HN * 2 + SN + 6;
const grab = (k, u) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { img[k] = i; done++; $('#lp').textContent = String(Math.max(0, Math.round(24 * (1 - done / total)))).padStart(2, '0'); r(); }; i.src = u; });
const pad = n => String(n).padStart(2, '0');

// ---------- type ----------
const chars = (el, rows) => { el.setAttribute('aria-label', rows.join(' ')); return rows.map(r => { const d = document.createElement('span'); d.className = 'r'; d.setAttribute('aria-hidden', 'true'); const cs = [...r].map(ch => { const s = document.createElement('span'); s.className = 'c'; s.textContent = ch === ' ' ? '\u00a0' : ch; d.append(s); return s; }); el.append(d); return { d, cs }; }); };
const L1 = chars($('#t1'), ['ONE PAIR OF SOCKS.', 'FOUR QUARTERS', 'OF HARD WORK.']), L2 = chars($('#t2'), ['NOW AVAILABLE', 'IN YOUR', 'TEAM COLOURS.']);
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(' ')})`, WH = [255, 252, 250], OR = [255, 127, 85], GY = [104, 94, 100];
// grey, then a sweep of orange and white, then the resting colour of each row
function sweep(L, k, v) {
  L.forEach((r, i) => { const q = clamp(k * 1.5 - i * .25), n = r.cs.length; r.d.style.transform = `translateX(${(1 - ss(0, .9, q)) * (1.2 + i * 1.5)}em)`;
    r.cs.forEach((c, j) => { const p = q * 2.1 - j / n * 1.05, rest = i ? OR : WH, hot = i ? WH : OR; let col = 'transparent'; if (p > .02) col = p < .35 ? mix([12, 9, 11], GY, clamp(p / .2)) : p < .6 ? mix(GY, hot, (p - .35) / .25) : mix(hot, rest, clamp((p - .6) / .4)); c.style.setProperty('--c', col); c.style.setProperty('--g', p > .3 ? (i ? 'rgba(255,127,85,.32)' : 'rgba(255,255,255,.32)') : '#0000'); });
    r.d.style.setProperty('--v', v); });
}
const SCR = 'ABCDEFGHKLMNPRSTUVXYZ/+-'; const type = (s, k) => { const n = Math.floor(s.length * clamp(k * 1.25)); return s.slice(0, n) + (n < s.length && k > 0 ? SCR[(n * 7) % SCR.length] : ''); };

// ---------- tech cards ----------
$('#cards').innerHTML = TECH.map((c, i) => `<article class="tc"><img src="img/${c.img}.webp" alt="${c.name}: close view of the sock"><div class="cap"><div class="px"><span>${c.zone}</span><span>0${i + 1} / 04</span></div><h3 aria-label="${c.name}"></h3><p>${c.text}</p></div></article>`).join('');
const cards = $$('.tc').map((el, i) => ({ el, im: el.querySelector('img'), h: el.querySelector('h3'), l: el.querySelector('.px'), p: el.querySelector('p'), tc: [61.2, 73.6, 83.6, 93][i], name: TECH[i].name }));

// ---------- branding ----------
const st = $('#stitched'); st.setAttribute('aria-label', 'Stitched.'); st.innerHTML = [...'STITCHED.'].map(c => `<span aria-hidden="true">${c}</span>`).join(''); const stc = [...st.children];
const nameEl = $('#name'); let nameL = [], nameW = 1;
function setName(s) {
  s = (s.trim() || 'Salem Nasser').toUpperCase(); const w = s.split(/\s+/), keep = w.length > 1 ? [0, s.lastIndexOf(w[w.length - 1])] : [0]; nameEl.innerHTML = '';
  nameL = [...s].map((c, i) => { const e = document.createElement('span'); e.textContent = c === ' ' ? '\u00a0' : c; nameEl.append(e); return { e, keep: keep.includes(i), i }; });
  nameL.forEach(o => { o.e.style.width = ''; o.w = o.e.getBoundingClientRect ? o.e.offsetWidth : 40; }); nameW = nameL.reduce((a, o) => a + o.w, 0);
  const drop = nameL.filter(o => !o.keep).sort((a, b) => Math.abs(b.i - keep[0]) - Math.abs(a.i - keep[0])); drop.forEach((o, i) => { o.at = i / Math.max(1, drop.length); });
}
let sewAt = 0; $('#initials').addEventListener('submit', e => { e.preventDefault(); setName($('#pname').value); sewAt = still ? 0 : performance.now(); if (!sewAt) dirty = true; });

// ---------- stripes ----------
const sc = $('#stripes'), sx = sc.getContext('2d'), ROWS = 14;
function stripes(f) {
  const a = ss(99.6, 103.5, f), on = a > 0 && f < 113.5; sc.style.visibility = on ? 'inherit' : 'hidden'; if (!on) return; sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, W, H); const h = H / ROWS, tooth = Math.max(16, W / 62);
  for (let r = ROWS - 1; r >= 0; r--) {
    const from = r % 2 ? 1 : -1, d = 104.7 + (ROWS - 1 - r) * .30 + ((r * 5) % 4) * .28, k = ss(d, d + 3.2, f), y = r * h, inn = clamp((f - 99.6 - ((r * 7) % 5) * .35) / 2.4);
    if (k >= 1) continue; let x0 = 0, x1 = W; const two = r % 3 === 0; if (from > 0) x1 = W * (1 - k * (two ? .5 : 1)); else x0 = W * k * (two ? .5 : 1);
    const seg = two && k > 0 ? (from > 0 ? [[0, W * (.55 - .55 * k)], [W * (.55 + .45 * k), W]] : [[0, W * (.4 - .4 * k)], [W * (.4 + .6 * k), W]]) : [[x0, x1]];
    sx.globalAlpha = a * inn; sx.fillStyle = r % 2 ? '#2a1713' : '#1c0f0e';
    for (const [p, q] of seg) { if (q - p < 1) continue; sx.beginPath(); sx.moveTo(p, y - 1); sx.lineTo(q, y - 1); sx.lineTo(q, y + h); let u = 0; for (let x = q; x > p; x -= tooth / 2, u++) sx.lineTo(x, y + h + (k > 0 ? (u % 2 ? h * .17 : 0) : 1)); sx.lineTo(p, y + h); sx.closePath(); sx.fill();
      if (k > 0) { sx.strokeStyle = '#ffffff26'; sx.lineWidth = 1; sx.stroke(); } }
  }
  sx.globalAlpha = 1;
}

// ---------- chalk court ----------
{ const P = [['M96 0V350'], ['M96 170a180 180 0 0 1 0 360'], ['M-84 350a180 180 0 0 1 180-180'], ['M1006 -40A520 520 0 0 1 1006 860'], ['M1440 270H1094V490H1440'], ['M1094 270a110 110 0 0 0 0 220'], ['M910 0V118'], ['M690 722H886']];
  const x = [[96, 350], [718, 58], [718, 350], [718, 640], [1374, 380]].map(([a, b]) => `<path d="M${a - 9} ${b}h18M${a} ${b - 9}v18" stroke-width="1.6"/>`).join('');
  $('#chalk').innerHTML = P.map(([d], i) => `<path class="dr" pathLength="1" d="${d}" opacity="${i > 2 && i < 6 ? .3 : .6}"/>`).join('') + x + [[180, 64], [1290, 100], [230, 600]].map(([a, b]) => `<path d="M${a} ${b}h74M${a} ${b + 9}h74" stroke-dasharray="3 4" opacity=".5"/>`).join(''); }
const chalk = $$('#chalk .dr');

// ---------- light flood ----------
const fc = $('#flood'), fx = fc.getContext('2d');
function flood(k) {
  fc.style.visibility = k > 0 ? 'inherit' : 'hidden'; if (k <= 0) return; const w = fc.width = 180, h = fc.height = 100, im = fx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, s = Math.sin(u * 9 + v * 3.2) * .5 + Math.sin(u * 21 - v * 5 + 1) * .3 + Math.sin(u * 4.3 + 2) * .4, d = (v * .9 + (1 - Math.abs(u - .35)) * .35 + s * .16 * (1 - v * .6)); const a = clamp((k * 2.3 + d - 1.62) * 1.5), sh = (1 - ss(.1, 1, d + k * .9 - .55)) * .5, i = (y * w + x) * 4; im.data[i] = 234 - sh * 130; im.data[i + 1] = 223 - sh * 140; im.data[i + 2] = 211 - sh * 138; im.data[i + 3] = a * 255; }
  fx.putImageData(im, 0, 0);
}

// ---------- image sequences ----------
const ctx = {}; for (const k of ['heroA', 'heroB', 'step', 'dust']) ctx[k] = $('#' + k).getContext('2d');
function cover(c, im, fxp, dx = 0) { const cv = c.canvas, w = cv.width, h = cv.height; if (!im?.naturalWidth) return; const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s, x = clamp(w / 2 - iw * fxp, w - iw, 0); c.clearRect(0, 0, w, h); c.drawImage(im, x + dx * w, (h - ih) * .75, iw, ih); }
let hf = -1, sf = -1;
const motes = Array.from({ length: 90 }, (_, i) => ({ x: (i * .618) % 1, y: (i * .377) % 1, s: .5 + ((i * 7) % 10) / 6, v: .004 + ((i * 3) % 7) / 900 }));

// ---------- the score ----------
let dirty = true, cream = null;
function render(now, dt) {
  const s = scrollY / vh, top = scrollFor(END); t = s >= top ? END : frameFor(Math.max(0, s)); const v = clamp(vel * .22, -16, 16);
  // hero
  const hy = key(HERO_Y, t), h1 = $('#s1'); h1.style.visibility = hy <= -1.01 ? 'hidden' : 'visible';
  if (hy > -1.01) {
    h1.style.transform = `translate3d(0,${hy * 100}%,0)`; h1.style.setProperty('--edge', clamp(-hy * 9)); const f = Math.round(ss(8, 17.5, t) * (HN - 1));
    if (f !== hf || dirty) { hf = f; cover(ctx.heroA, img['h' + f], mob ? .62 : .5); cover(ctx.heroB, img['m' + f], mob ? .62 : .5); }
    if (!still || dirty) { const c = ctx.dust, w = c.canvas.width, h = c.canvas.height; c.clearRect(0, 0, w, h); c.fillStyle = '#ffe9bd'; for (const m of motes) { const y = ((m.y - (still ? 0 : now * .001 * m.v)) % 1 + 1) % 1, x = (m.x + Math.sin(now * .0002 + m.y * 30) * .012 + 1) % 1; c.globalAlpha = (.12 + .5 * clamp(1 - Math.abs((x - .45) - (1 - y) * .5) * 2.4)) * Math.sin(y * 3.14); c.beginPath(); c.arc(x * w, y * h * .8, m.s * dpr * .8, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  $('#finder').style.opacity = 1 - ss(9, 12, t);
  // dark room
  const s2 = $('#s2'); s2.style.visibility = t > 7 && t < 39 ? 'inherit' : 'hidden'; s2.querySelector('.beam').style.opacity = ss(14.5, 19, t); { const p = s2.querySelector('.pool'); p.style.opacity = 1 - .3 * ss(17, 24, t); p.style.transform = `translateY(${ss(12, 21, t) * 36}%)`; }
  // tech, one long sideways move
  const y3 = key(S3_Y, t), s3 = $('#s3'), on3 = t > 30.9 && t < 107; s3.style.visibility = on3 ? 'inherit' : 'hidden';
  if (on3) {
    s3.style.clipPath = y3 > 0 ? `inset(${y3 * 100}% 0 0 0)` : 'none'; const pan = key(PAN, t), pk = mob ? 1.5 : 1, st_ = $('#step'), f = Math.round(ss(33.5, 41, t) * (SN - 1)), kv = (v / 14).toFixed(2);
    st_.style.visibility = pan > -1.1 ? 'inherit' : 'hidden'; st_.style.transform = `translate3d(${pan * W * pk}px,0,0)`; if ((f !== sf || dirty)) { sf = f; cover(ctx.step, img['s' + f], mob ? .27 : .5); }
    const l1 = $('#line1'), x1 = mob ? .06 + Math.min(0, pan + .06) * 1.6 + (1 - ss(36, 42, t)) * .5 : .665 + pan + (1 - ss(36, 41, t)) * .14; l1.style.visibility = t > 35 && x1 > -1.1 ? 'inherit' : 'hidden'; l1.style.transform = `translate3d(${x1 * W}px,0,0)`; sweep(L1, ss(34.5, 50, t), kv); l1.querySelector('p').style.opacity = ss(38, 40, t);
    cards.forEach((c, i) => { const cs = c.el.offsetWidth, x = (mob ? .5 : .435) * W + (c.tc - t) * W * (mob ? .07 : .0415) - Math.max(0, t - 91) * W * .055, up = 1 - (1 - clamp((t - c.tc + 10) / 8.8)) ** 2, y = lerp(H + 10, (H - cs) * .5 + (mob ? -20 : -H * .02), up), vis = x > -cs && x < W + cs && up > 0; c.el.style.visibility = vis ? 'inherit' : 'hidden'; if (!vis) return;
      c.el.style.transform = `translate3d(${x - cs / 2}px,${y}px,0)`; c.im.style.transform = `translate3d(${clamp((x / W - .5) * 5, -3.6, 3.6)}%,0,0) scale(1.04)`; const k = ss(c.tc - 1.6, c.tc + 2.4, t); c.l.style.transform = `scaleX(${ss(0, .5, k)})`; c.l.style.opacity = clamp(k * 4); const n = type(c.name, k); if (c.h.textContent !== n) c.h.textContent = n; c.p.style.opacity = ss(.55, 1, k); });
    const l2 = $('#line2'), x2 = mob ? lerp(1.0, .06, ss(92.5, 98, t)) : key([[92, 1.05], [96, .60], [99, .30], [103, .29]], t); l2.style.visibility = t > 92 ? 'inherit' : 'hidden'; l2.style.transform = `translate3d(${x2 * W}px,0,0)`; sweep(L2, ss(92.5, 100, t), kv);
  }
  stripes(t);
  // branding
  const s4 = $('#s4'), y4 = key(COURT_Y, t), on4 = t > 104 && y4 > -1.02; s4.style.visibility = on4 ? 'inherit' : 'hidden';
  if (on4) {
    s4.style.transform = `translate3d(0,${y4 * 100}%,0)`; const z = 1 + ss(105, 134, t) * .085, tr = `scale(${z}) translate3d(${-ss(105, 134, t) * 1.2}%,${ss(105, 134, t) * 1.6}%,0)`; $('#zoomA').style.transform = $('#zoomB').style.transform = tr;
    const k = (t - 117) / 3.8; stc.forEach((c, i) => { const p = clamp((k - i / 9) * 5); c.style.opacity = p; c.style.transform = `translateY(${(1 - p) * 18}%)`; });
    const pn = $('#initials'), po = ss(125.5, 128, t); pn.style.opacity = po; pn.style.visibility = po > .02 ? 'inherit' : 'hidden';
    let nt = t; if (sewAt) { const e = (now - sewAt) / 2600; if (e >= 1) sewAt = 0; else nt = Math.min(t, lerp(117, 133, e)); }
    const q = ss(118, 129.5, nt); let len = 0; for (const o of nameL) { const kk = o.keep ? 1 : 1 - ss(o.at * .8, o.at * .8 + .2, q); const w = o.w * kk; o.e.style.width = w + 'px'; o.e.style.opacity = kk; len += w; }
    const p = place(), fs0 = H * .92 / nameW, fs1 = p.s, fs = lerp(fs0, fs1, ss(120, 131.5, nt)), cx = lerp(mob ? .86 * W : .962 * W, p.x, ss(118, 130.5, nt)), cy = lerp(H * .5, p.y, ss(119, 131, nt)); nameEl.style.transform = `translate3d(${cx}px,${cy}px,0) rotate(90deg) scale(${fs}) translate(${-len / 2}px,-58px)`; nameEl.style.opacity = ss(107, 109, t); nameEl.classList.toggle('sewn', nt > 131);
  }
  // players
  const s5 = $('#s5'); s5.style.visibility = t > 131 ? 'inherit' : 'hidden';
  if (t > 131) {
    chalk.forEach((c, i) => { const k = still ? 1 : ss(132 + i * .5, 137 + i * .5, t); c.style.strokeDasharray = 1; c.style.strokeDashoffset = 1 - k; });
    const mv = (id, k, open) => { const e = $(id), y = key(k, t); e.style.visibility = y > -.5 && y < 1.05 ? 'inherit' : 'hidden'; e.style.transform = `translate3d(0,${y * H}px,0)`; if (open) { const o = ss(open[0], open[1], t); e.style.clipPath = `inset(${(1 - o) * 100}% 0 0 0)`; e.firstElementChild.style.transform = `translateY(${-8 + clamp(y) * -8}%)`; } else e.style.textShadow = `0 ${(v * .9).toFixed(1)}px 0 #ffffff55`; };
    mv('#q1', [[134, 1.1], [136, .87], [138, .49], [140, .22], [142, .02], [145, -.12], [150, -.5]]); mv('#ph1', [[134, 1], [138, .28], [140, -.0], [142, -.21], [146, -.5]], [134.5, 138]);
    mv('#q2', mob ? [[136, 1.2], [140, .74], [142, .56], [146, .46], [150, .4]] : [[136, 1.2], [140, .71], [142, .49], [146, .47], [150, .44]]); mv('#ph2', mob ? [[138, 1.1], [142, .68], [150, .62]] : [[138, .9], [142, .5], [146, .46], [150, .43]], [140, 143]);
    const fl = ss(143, 149.5, t); if (fl !== cream || dirty) { cream = fl; flood(fl); } const cw = $('#courtw'); cw.style.clipPath = `inset(-10% ${100 - ss(143.6, 147.5, t) * 100}% -10% 0)`; cw.style.color = mix(OR, [214, 74, 30], fl);
  }
  // shot clock
  const c = $('#clock'), gy = $('#gear').getBoundingClientRect().top, qy = $('#quote').getBoundingClientRect().top; const ch = qy < H * .5 ? 6 : CHAPTERS.reduce((a, x, i) => t >= x.f && x.f < 200 ? i : a, 0), full = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - H));
  const sec = Math.round(t < 21 ? 24 : key([[21, 24.4], [48, 21], [60, 20], [72, 19], [93, 16], [105, 13], [118, 11], [130, 9], [142, 7], [150, 5]], t) - (gy < H * .9 ? (1 - clamp(qy / H / 1.2)) * 5.2 : 0)), n = pad(Math.max(0, sec));
  if ($('#cn').textContent !== n) $('#cn').textContent = n; if ($('#cl').textContent !== CHAPTERS[ch].name) { $('#cl').textContent = CHAPTERS[ch].name; $('#cc').textContent = `${pad(ch + 1)} / 07`; } $('#ticks').style.width = (100 - full * 100) + '%'; c.classList.toggle('off', t < 20.5 || qy < H * .75); $('#sound').style.visibility = qy < H * .75 ? 'hidden' : ''; $('#hud').classList.toggle('off', t > 10);
  // live sock
  if (pair) { const r = gy < H ? $('#turn').getBoundingClientRect() : null; if (r && r.bottom < 0) $('#gl').style.visibility = 'hidden'; else { pair.speed(still ? .1 : .25 + Math.abs(v) * .12); pair.draw(t, dt, still ? 0 : now * .001, gy < H * .995 ? r : null, mob, still); } }
  dirty = false;
}
// where the initials land on the sock, in the zoomed court picture
function place() { const s = Math.max(W / 1920, H / 1080) * 1.085, fxp = mob ? .5 : .5, ox = W / 2 - 1920 * fxp * Math.max(W / 1920, H / 1080), oy = (H - 1080 * Math.max(W / 1920, H / 1080)) / 2, b = Math.max(W / 1920, H / 1080), px = ox + SPOT[0] * 1920 * b, py = oy + SPOT[1] * 1080 * b, cx = W * .42, cy = H * .46; return { x: cx + (px - cx) * 1.085 - .012 * W * 1.085, y: cy + (py - cy) * 1.085 + .016 * H * 1.085, s: s * 1.02 }; }
const SPOT = [.495, .425];

function fit() {
  W = innerWidth; H = $('#stage').clientHeight; vh = H; mob = W < 800; dpr = Math.min(devicePixelRatio || 1, mob ? 2 : 1.75); if (Q.has('lite')) dpr = 1;
  document.documentElement.style.setProperty('--cs', (mob ? Math.min(W * .8, H * .6) : Math.min(W * .365, H * .69)) + 'px'); $('#track').style.height = (scrollFor(END) + 1) * H + 'px';
  for (const k in ctx) { const cv = ctx[k].canvas; cv.width = W * dpr; cv.height = H * dpr; } sc.width = W * dpr; sc.height = H * dpr;
  const h = $('#h1'); if (!mob) { h.style.fontSize = '100px'; h.style.fontSize = Math.min(100 * W * .918 / $('#h1t').offsetWidth, H * .26) + 'px'; } else h.style.fontSize = ''; $('#s1').style.setProperty('--h1', h.offsetHeight + 'px'); pair?.size(W, H, dpr); if (nameL.length) setName($('#pname').value); dirty = true;
}

// ---------- gear and brief ----------
let pairs = 24, colour = COLOURS[0]; const money = n => 'SAR ' + n.toLocaleString('en');
function gear() { $('#pairs').textContent = pairs; const each = pairs >= 48 ? 39 : pairs >= 24 ? 45 : 55; $('#price').textContent = `${money(each)} a pair, ${money(each * pairs)} in all`; $('#sum').textContent = `${pairs} pairs in ${colour.name}, ${money(each * pairs)}.`; $$('#swatches button').forEach((b, i) => b.setAttribute('aria-pressed', COLOURS[i] === colour)); }
$('#swatches').innerHTML = COLOURS.map(c => `<button type="button" style="--b:${c.base}" aria-label="${c.name}" title="${c.name}"></button>`).join('');
$$('#swatches button').forEach((b, i) => b.onclick = () => { colour = COLOURS[i]; const a = { k: 0 }, from = cur; const A = hex(from.base), B = hex(colour.base); cur = colour; pair?.push(still ? 0 : 60, 0); if (still) pair?.colour(colour.base, colour.mark); else gsap.to(a, { k: 1, duration: .5, ease: 'power2.out', onUpdate: () => pair?.colour(mix(A, B, a.k).replace(/ /g, ',').replace('rgb(', 'rgb('), colour.mark) }); gear(); });
let cur = COLOURS[0]; const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
$('#less').onclick = () => { pairs = Math.max(6, pairs - 6); gear(); }; $('#more').onclick = () => { pairs = Math.min(240, pairs + 6); gear(); };
$('#brief').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, d = new FormData(f), bad = ['who', 'team'].filter(k => !d.get(k).trim()); ['who', 'team'].forEach(k => f.elements[k].setAttribute('aria-invalid', bad.includes(k))); if (bad.length) { $('#msg').textContent = bad[0] === 'who' ? 'Add your name first.' : 'Add the team name.'; f.elements[bad[0]].focus(); return; }
  const txt = `KAAB brief\nName: ${d.get('who')}\nTeam: ${d.get('team')}\nRoster: ${d.get('roster') || 'not set'}\nOrder: ${$('#sum').textContent}`; let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); f.elements.team.focus(); } $('#msg').textContent = ok ? 'Brief copied. Paste it into your message to us.' : 'Copy is blocked here. Take a screenshot of this form instead.'; });

// ---------- moving around ----------
const go = (y, slow) => lenis ? lenis.scrollTo(y, { duration: slow ? 2.6 : 1.6 }) : scrollTo(0, y), topOf = el => el.getBoundingClientRect().top + scrollY;
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const f = a.dataset.f; go(f ? scrollFor(+f) * vh : topOf($(a.getAttribute('href')))); if (a.getAttribute('href') === '#quote') setTimeout(() => $('#brief input').focus({ preventScroll: true }), still ? 0 : 1650); });
const STOPS = [28, 47, 114, 130, 142]; $('#next').onclick = () => { const f = STOPS.find(x => x > t + 1.5); go(f && t < 141 ? scrollFor(f) * vh : topOf($(scrollY < topOf($('#gear')) - 20 ? '#gear' : '#quote')), true); };
{ let d = null; const ok = e => !e.target.closest('a,button,input,form') && (t > 19 && t < 38 || e.target.closest('#turn')); addEventListener('pointerdown', e => { if (ok(e)) d = [e.clientX, e.clientY]; }); addEventListener('pointermove', e => { if (!d) return; pair?.push(e.clientX - d[0], e.pointerType === 'mouse' ? e.clientY - d[1] : 0); d = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { d = null; }); }

// ---------- sound: a low gym hum and shoe squeaks, made in the browser ----------
let ac = null, hum = null, lastCh = -1; const sb = $('#sound');
function squeak(p = 1) { if (!ac || sb.ariaPressed !== 'true') return; const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), n = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(1500 * p, n); o.frequency.exponentialRampToValueAtTime(2300 * p, n + .06); o.frequency.exponentialRampToValueAtTime(1750 * p, n + .16); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 6; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.05, n + .012); g.gain.exponentialRampToValueAtTime(.0005, n + .17); o.connect(f).connect(g).connect(ac.destination); o.start(n); o.stop(n + .2); }
sb.onclick = () => { const on = sb.ariaPressed !== 'true'; sb.setAttribute('aria-pressed', on); if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = l = l * .985 + (Math.random() * 2 - 1) * .015; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; hum = ac.createGain(); hum.gain.value = 0; s.connect(hum).connect(ac.destination); s.start(); } ac.resume(); hum.gain.linearRampToValueAtTime(on ? .55 : 0, ac.currentTime + .3); if (on) squeak(); };

// ---------- start ----------
async function start() {
  await Promise.all([document.fonts.load('100px Anton'), document.fonts.load('10px Pix'), document.fonts.load('20px Hand'), ...Array.from({ length: HN }, (_, i) => [grab('h' + i, `img/hero/${pad(i)}.webp`), grab('m' + i, `img/hero/m${pad(i)}.webp`)]).flat(), ...Array.from({ length: SN }, (_, i) => grab('s' + i, `img/step/${pad(i)}.webp`)), grab('ca', 'img/court.webp'), grab('cb', 'img/court-fg.webp'), ...[1, 2, 3, 4].map(i => grab('c' + i, `img/c${i}.webp`))]);
  setName(''); try { pair = await makePair($('#gl')); } catch (e) { console.warn('Live 3D is not available here:', e.message); $('#turn').style.background = 'url(img/p4.webp) center/cover'; }
  gear(); fit(); if (!still) { lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 }); lenis.on('scroll', e => { vel = e.velocity; }); }
  addEventListener('resize', fit); gsap.ticker.lagSmoothing(0); let slow = 0;
  const loop = (_, d) => { const now = performance.now(), dt = Math.min(.05, d / 1000); lenis?.raf(now); if (!lenis || !lenis.isScrolling) vel *= .85; render(now, dt); if (!Q.has('still')) { slow = slow * .95 + d * .05; if (slow > 34 && dpr > 1 && now > 6000) { dpr = Math.max(1, dpr - .25); slow = 16; pair?.size(W, H, dpr); } } const ch = CHAPTERS.findIndex((c, i) => t >= c.f && t < (CHAPTERS[i + 1]?.f ?? 1e4)); if (ch !== lastCh) { if (lastCh >= 0) squeak(.9 + ch * .05); lastCh = ch; } };
  gsap.ticker.add(loop); render(performance.now(), .016);
  if (still) $('#load').remove(); else gsap.timeline().to('#load', { yPercent: -100, duration: .7, ease: 'power3.inOut', onComplete: () => $('#load').remove() }).from('#h1t', { yPercent: 40, opacity: 0, duration: .8, ease: 'power3.out' }, '-=.25').from('.intro>*', { y: 24, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out' }, '-=.5');
  window.kaab = { get t() { return t; }, scrollFor, set(f) { const y = scrollFor(f) * vh; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }, to(y) { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }, ready: true };
}
start();
