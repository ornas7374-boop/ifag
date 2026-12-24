/* 04  NAHR PARK: a river bend in two seasons, twelve villas, one roof that lifts off. */
import { RM, Stage, at, clamp, ease, el, img, lerp, pin, ramp, sar, show, tab, $, $$ } from './core.js';

const A = 'assets/p4/';
const PLACES = [
  { k: 'hub', n: 'Community hub', u: 700, v: 424, ic: 'hub', t: 'Two timber halls by the river road: a small market, a library corner, a gym and a long table for forty.' },
  { k: 'villas', n: 'Villas', u: 905, v: 326, ic: 'home' },
  { k: 'school', n: 'School', u: 874, v: 486, ic: 'leaf', t: 'A forest school for sixty children under one wide roof, with lessons outdoors in every season.' },
  { k: 'spa', n: 'Spa & wellness', u: 742, v: 620, ic: 'spa', t: 'A warm pool, two saunas and a cold plunge from the deck straight into the river.' },
  { k: 'farm', n: 'Kitchen farm', u: 1016, v: 592, ic: 'wheat', t: 'Two greenhouses and open beds grow herbs, salad and soft fruit for the houses and the hub.' },
];
const SPOT = [[573, 614], [862, 626], [1191, 585], [806, 468], [1048, 464], [907, 402], [1005, 366], [1170, 325], [1314, 347], [1530, 379], [1475, 434], [1402, 508]];
const PLOT = [820, 790, 960, 610, 640, 590, 620, 700, 680, 890, 760, 740], RIVER = new Set([0, 3, 5, 6, 7]), GONE = new Set([4, 9]);
const VILLAS = SPOT.map(([u, v], i) => ({ i, n: `Villa ${'ABCDEFGHJKLM'[i]}`, u, v, plot: PLOT[i], price: 1420000 + PLOT[i] * 690 + (RIVER.has(i) ? 140000 : 0), river: RIVER.has(i), gone: GONE.has(i) }));
const ROOMS = [
  { k: 'hall', n: 'Entrance hall', u: 936, v: 196, ic: 'door', m2: 11, img: ['hall'], t: 'A bench, a deep wardrobe and a warm floor for wet boots, with the whole house opening up ahead.' },
  { k: 'bath2', n: 'Shower room', u: 1090, v: 186, ic: 'bath', m2: 7, img: ['bath2'], t: 'A walk-in stone shower next to the entrance, handy for guests and for muddy days.' },
  { k: 'bed1', n: 'Bedroom', u: 1256, v: 188, ic: 'bed', m2: 17, img: ['bed1'], t: 'The quiet corner of the house. Morning light, full height curtains and trees at the window.' },
  { k: 'great', n: 'Great room', u: 946, v: 424, ic: 'sofa', m2: 62, up: 1, img: ['great', 'kitchen', 'dining'], t: 'Kitchen, dining and living without partitions. The fireplace anchors the lounge, the island anchors the kitchen.' },
  { k: 'bath', n: 'Main bathroom', u: 1280, v: 366, ic: 'bath', m2: 10, img: ['bath'], t: 'A long tub under the window, an oak vanity and warm grey stone underfoot.' },
  { k: 'bed2', n: 'Second bedroom', u: 1268, v: 540, ic: 'bed', m2: 16, img: ['bed2'], t: 'A few steps from the terrace, with room for a double bed and a reading chair.' },
];
const FOCUS = { river: [830, 480], villas: [900, 470], front: [775, 470], plan: [1000, 372] };
/* the boat follows the bend: picture position by picture row */
const BY_ = [150, 200, 260, 320, 380, 440, 505, 525, 575, 662, 770, 930], BX = [735, 618, 530, 468, 440, 446, 467, 436, 420, 430, 468, 512];
const TH = Math.atan(390 / 1750), depth = (y) => 70 / Math.max(0.03, Math.sin(TH) + ((y - 450) / 1750) * Math.cos(TH)), rowAt = (z) => 450 + (1750 * (70 / z - Math.sin(TH))) / Math.cos(TH);

export default function create(root, shell) {
  root.innerHTML = `
  <div class="stage"></div>
  <div class="h-pins" data-for="river">${PLACES.map((p, i) => `<div class="pt h-pt" data-i="${i}"><button type="button" class="h-pin">${shell.icon(p.ic)}<span>${p.n}</span></button><figure class="h-pic${p.v < 380 ? ' low' : ''}"><img src="${A}at-${p.k}.webp" alt="" loading="lazy"></figure></div>`).join('')}</div>
  <div class="h-pins" data-for="villas">${VILLAS.map((p, i) => `<div class="pt h-pt${p.gone ? ' gone' : ''}" data-i="${i}"><button type="button" class="h-pin">${shell.icon('home')}<span>${p.n}${p.gone ? ', sold' : ''}</span></button><figure class="h-pic iso${p.v < 340 ? ' low' : ''}"><img src="${A}iso.webp" alt="" loading="lazy"></figure></div>`).join('')}</div>
  <div class="h-pins" data-for="plan">${ROOMS.map((p, i) => `<div class="pt h-pt room" data-i="${i}"><button type="button" class="h-pin" aria-label="${p.n}">${shell.icon(p.ic)}</button><figure class="h-pic${p.v < 230 ? ' low' : p.up ? ' up' : ''}"><img src="${A}r-${p.img[0]}.webp" alt="" loading="lazy"></figure></div>`).join('')}</div>
  <header class="h-top"><button class="h-back" type="button">${shell.icon('left')}Back</button><p class="h-logo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6 15c2.200 0 2.200-1.600 4.300-1.600S12.500 15 14.600 15 16.800 13.400 19 13.400M8.500 11 12 6.500 15.500 11"/></svg><b>NAHR PARK</b><span>RESIDENCE</span></p><button class="h-cta" type="button" data-ask="Nahr Park, guided visit">${shell.icon('send')}<span>Book a guided visit</span></button></header>
  <aside class="h-card" aria-live="polite"><button class="h-fold" type="button" aria-expanded="true" aria-label="Hide the details">${shell.icon('chev')}</button><div class="h-in"></div></aside>
  <div class="h-arc" role="slider" tabindex="0" aria-label="Season" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 480 56" aria-hidden="true"><path d="M0 44Q240-31.500 480 47"/></svg><i></i><em>Summer</em><em>Winter</em></div>
  <div class="h-fil"><div class="h-opts" role="group" aria-label="Show villas"><button type="button" data-f="" aria-pressed="true">All</button><button type="button" data-f="open" aria-pressed="false">For sale</button><button type="button" data-f="river" aria-pressed="false">River side</button></div><button class="h-filb" type="button" aria-expanded="false" aria-label="Filter the villas">${shell.icon('filter')}</button></div>`;
  const st = new Stage($('.stage', root)), host = st.host, g = st.g, card = $('.h-card', root), inn = $('.h-in', root), arc = $('.h-arc', root), backB = $('.h-back', root), fil = $('.h-fil', root), opts = $('.h-opts', root);
  const S = { v: 'river', from: 'river', k: 1, sea: 0, roof: 0, boat: -1, pan: 0, pv: 0, fold: 1 };
  const P = {}; let dirty = true, vi = 7, room = null, about = false, hot = null, fire = 0, now = 0, sheet = false, tmr = null, boatT = null, live = false, led = false; const paint = () => { dirty = true; };
  const need = (k) => img(`${A}${k}.webp`).then((i) => { P[k] = i; paint(); return i; });

  /* ---------- season: snow leaves the right bank first, the reeds last ---------- */
  const MW = 240, MH = 135, mc = el('canvas'), md = mc.getContext('2d'), wc = el('canvas'), wd = wc.getContext('2d'), TT = new Float32Array(MW * MH); mc.width = MW; mc.height = MH; wc.width = 1280; wc.height = 720; let mAt = -1;
  { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const lay = [[7, 4, 0.5], [17, 10, 0.3], [46, 26, 0.2]].map(([w, h, a]) => ({ w, h, a, n: Float32Array.from({ length: (w + 1) * (h + 1) }, rnd) }));
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { let n = 0; for (const l of lay) { const fx = (x / MW) * l.w, fy = (y / MH) * l.h, i = fx | 0, j = fy | 0, a = ease(fx - i), b = ease(fy - j), q = l.w + 1; n += l.a * lerp(lerp(l.n[j * q + i], l.n[j * q + i + 1], a), lerp(l.n[(j + 1) * q + i], l.n[(j + 1) * q + i + 1], a), b); } TT[y * MW + x] = 0.55 * clamp((n - 0.25) * 2) + 0.45 * clamp(1.08 - (x / MW) * 0.95 - (1 - y / MH) * 0.22); } }
  const md0 = md.createImageData(MW, MH);
  function melt() {
    if (mAt !== S.sea) { mAt = S.sea; const s = lerp(-0.12, 1.12, S.sea), d = md0.data; for (let i = 0; i < TT.length; i++) d[i * 4 + 3] = clamp((TT[i] - s) / 0.16 + 0.5) * 255; md.putImageData(md0, 0, 0); wd.globalCompositeOperation = 'copy'; wd.drawImage(P.win, 0, 0, 1280, 720); wd.globalCompositeOperation = 'destination-in'; wd.drawImage(mc, 0, 0, 1280, 720); }
    return wc;
  }

  const lc = el('canvas'), ld = lc.getContext('2d');

  /* ---------- drawing ---------- */
  function cam(v = S.v) {
    const f = FOCUS[v], W = st.W, H = sheet ? st.H * 0.56 : st.H, s = Math.max(W / 1600, H / 900) * (sheet ? 1.04 : 1), n = W / H; const free = !sheet && n < 1.5 ? Math.min(0.5, (1.5 - n)) * 330 : 0;
    return st.look(f[0] - S.pan - free, f[1] - S.pv, s, [0, 0, 1600, 900], [0, 0, W, H]);
  }
  function boat(al) {
    if (S.boat < 0 || S.boat > 1) return; const z = lerp(148, 1150, S.boat), y = rowAt(z), x = tab(y, BY_, BX), { s, x: ox, y: oy } = st.m, sc = 216 / z, fade = clamp((y - 190) / 120) * al * (0.35 + 0.65 * ramp(S.sea, 0.4, 0.9)); if (fade <= 0) return;
    g.save(); g.globalCompositeOperation = 'screen'; // the boat runs into the sun
    const gl = fade * ramp(S.boat, 0.05, 0.14) * (1 - ramp(S.boat, 0.3, 0.6)), gy = oy + (y + 46 * sc) * s, R = 150 * s; if (gl > 0.01) { const gr = g.createRadialGradient(ox + x * s, gy, 0, ox + x * s, gy, R); gr.addColorStop(0, `rgba(255,226,186,${0.62 * gl})`); gr.addColorStop(1, 'rgba(255,210,160,0)'); g.fillStyle = gr; g.fillRect(ox + x * s - R, gy - R, 2 * R, 2 * R); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;
    if (P.wake && P.wmask) {
      const k = Math.min(1.5, s * st.d), cw = Math.round(720 * k), ch = Math.round(460 * k); if (lc.width !== cw || lc.height !== ch) { lc.width = cw; lc.height = ch; }
      ld.setTransform(k, 0, 0, k, -40 * k, -440 * k); ld.globalCompositeOperation = 'source-over'; ld.clearRect(40, 440, 720, 460);
      for (let r = Math.max(440, rowAt(z + 3.8)); r < 902; r += 2) { const z0 = depth(r), z1 = depth(r + 2), v0 = z - z0 + 4, v1 = z - z1 + 4; if (v0 > 117) break; const w = (26 * 1750) / z0, cx = tab(r, BY_, BX); ld.drawImage(P.wake, 0, clamp(v0, 0, 117) * 8, 416, Math.max(1, (v1 - v0) * 8), cx - w, r, 2 * w, 2.7); }
      ld.globalCompositeOperation = 'destination-in'; ld.drawImage(P.wmask, 40, 440, 720, 460); g.drawImage(lc, ox + 40 * s, oy + 440 * s, 720 * s, 460 * s);
    }
    const w = 43 * sc, h = (w * 453) / 242, tl = (tab(y - 8, BY_, BX) - tab(y + 8, BY_, BX)) / 16; g.globalAlpha = fade; g.translate(ox + x * s, oy + y * s); g.rotate(clamp(tl * 0.35, -0.2, 0.2)); g.drawImage(P.boat, (-w / 2) * s, -h * 0.5 * s, w * s, h * s); g.restore();
  }
  /* thin smoke from the fire pit, drifting left as it climbs */
  const puff = el('canvas'); puff.width = puff.height = 128; { const c = puff.getContext('2d'); let r = 11; const q = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = q() * 6.28, d = q() * 34, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, w = 14 + q() * 18, h = c.createRadialGradient(x, y, 0, x, y, w); h.addColorStop(0, 'rgba(255,255,255,.12)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(0, 0, 128, 128); } }
  function smoke(al) { const { s, x, y } = st.m; g.save(); for (let i = 0; i < 9; i++) { const q = RM ? (i + 0.5) / 9 : (now * 0.11 + i / 9) % 1, u = 1285 - q * 95 + Math.sin(q * 7 + i * 1.7) * 14 * q, v = 640 - q * 330, w = 26 + q * 120; g.globalAlpha = al * 0.55 * ramp(q, 0, 0.12) * (1 - ramp(q, 0.35, 1)); g.setTransform(st.d, 0, 0, st.d, (x + u * s) * st.d, (y + v * s) * st.d); g.rotate(i * 1.3 + q * 1.2); g.drawImage(puff, -w * s, -w * s, 2 * w * s, 2 * w * s); } g.restore(); }
  function view(v, al) {
    cam(v);
    if (v === 'river') { if (S.sea >= 1) st.put(P.sum, al); else if (S.sea <= 0) st.put(P.win, al); else { st.put(P.sum, al); st.put(melt(), al); } boat(al); }
    else if (v === 'villas') st.put(P.vil, al);
    else if (v === 'front') { st.put(P.front, al); if (P.fire) { const { s, x, y } = st.m; g.globalAlpha = al; g.drawImage(P.fire, fire * 120, 0, 120, 140, x + 1233 * s, y + 650 * s, 108 * s, 106 * s); g.globalAlpha = 1; } smoke(al); }
    else { st.put(P.plan, al); if (S.roof < 1) { const q = S.roof, e = q * q * (2.2 - 1.2 * q); st.put(P.roofw, al * (1 - ramp(q, 0.55, 1)), 631.7 - e * 60, 245, 220 * (1 - 0.5 * ramp(q, 0.3, 1)), 321.7); st.put(P.roofl, al, 818.3 + e * 860, 0, 563.4, 735); } }
  }
  function draw() { g.fillStyle = '#1b2124'; g.fillRect(0, 0, st.W, st.H); if (S.k < 1) { view(S.from, 1); view(S.v, ease(S.k)); } else view(S.v, 1); place(); }

  /* ---------- pins ---------- */
  const groups = $$('.h-pins', root).map((n) => ({ n, v: n.dataset.for, pts: $$('.h-pt', n), d: { river: PLACES, villas: VILLAS, plan: ROOMS }[n.dataset.for] }));
  function place() { for (const q of groups) { if (!q.n._on) continue; cam(q.v); const lim = sheet ? st.H * 0.56 : st.H; q.pts.forEach((p, i) => { const [x, y] = st.pt(q.d[i].u, q.d[i].v); pin(p, x, y); p.classList.toggle('off', x < 8 || x > st.W - 8 || y > lim - 8 || y < 40); p.classList.toggle('rgt', x > st.W - 120); }); } }
  function mark(p) { if (hot === p) return; groups.forEach((q) => q.n.classList.toggle('one', !!p && q.pts.includes(p))); if (hot) { hot.classList.remove('on'); gsap.to($('.h-pic', hot), { autoAlpha: 0, duration: 0.12, overwrite: true }); } hot = p; if (p) { p.classList.add('on'); gsap.fromTo($('.h-pic', p), { autoAlpha: 0, y: RM ? 0 : p.querySelector('.low') ? -8 : 8 }, { autoAlpha: 1, y: 0, duration: RM ? 0.01 : 0.24, ease: 'power3.out', overwrite: true }); } }
  groups.forEach((q) => q.pts.forEach((p, i) => { const b = $('button', p); b.onpointerenter = (e) => e.pointerType === 'mouse' && mark(p); b.onfocus = () => mark(p); p.onpointerleave = () => hot === p && mark(null); b.onblur = () => hot === p && mark(null); b.onclick = () => { if (q.v === 'river') PLACES[i].k === 'villas' ? go('villas') : openPlace(i); else if (q.v === 'villas') openVilla(i); else openRoom(i); }; }));

  /* ---------- card ---------- */
  const stats = (l) => `<dl class="h-stats">${l.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  function fill(html, { count = false, now = false } = {}) {
    const set = () => { inn.innerHTML = html; wire(); if (count && !RM) $$('[data-n]', inn).forEach((n) => { const to = +n.dataset.n, o = { v: to * 0.75 }, f = n.dataset.p || ''; gsap.to(o, { v: to, duration: 0.55, ease: 'power2.out', onUpdate: () => (n.textContent = f + Math.round(o.v).toLocaleString('en-US')) }); }); };
    gsap.killTweensOf(inn); if (now || RM) { set(); gsap.set(inn, { autoAlpha: 1, y: 0 }); return; }
    gsap.to(inn, { autoAlpha: 0, duration: 0.1, ease: 'none', onComplete: () => { set(); gsap.fromTo(inn, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.26, ease: 'power2.out' }); } });
  }
  const CARD = {
    river: () => `<h1>NAHR PARK RESIDENCE</h1><p>Explore the valley in real time, from anywhere in the world.</p>${stats([['2', 'min to water'], ['12', 'villas'], ['5', 'places to go']])}<h2 class="h-lab">Locations</h2><div class="h-chips">${PLACES.map((p, i) => `<button type="button" data-go="${i}">${p.n}</button>`).join('')}</div><button class="h-main" type="button" data-about>About the project</button>`,
    villas: () => `<h1>VILLAS</h1><p>Timber villas around one shared lane, each with its own terrace, fire pit and a short path to the river.</p>${stats([['<span data-n="142">142</span> m²', 'home area'], ['<span data-n="12">12</span>', 'villas'], ['<span data-n="10">10</span>', 'for sale']])}<button class="h-main" type="button" data-about>About the project</button>`,
    front: () => { const q = VILLAS[vi]; return `<img class="h-iso" src="${A}iso.webp" alt="" width="333" height="259"><h1 class="sm">${q.n.toUpperCase()}</h1><p>A timber frame house with a steep metal roof and solar panels. Open plan, a wide terrace and a private fire pit.</p>${stats([['<span data-n="142">142</span> m²', 'Area'], [q.gone ? 'Sold' : `<span data-n="${q.price}" data-p="SAR ">${sar(q.price)}</span>`, q.gone ? 'Status' : 'Price']])}<button class="h-main" type="button" data-plan>Floor plan</button>`; },
    plan: () => { const q = VILLAS[vi]; return `<img class="h-iso" src="${A}iso.webp" alt="" width="333" height="259"><h1 class="sm">${q.n.toUpperCase()}</h1><p>A timber frame house with a steep metal roof and solar panels. Pick a room to look inside.</p>${stats([['142 m²', 'Area'], [`${q.plot} m²`, 'Plot'], [q.river ? 'River' : 'Forest', 'View']])}<button class="h-main" type="button" data-ask="Nahr Park, ${q.n}">${q.gone ? 'Join the waiting list' : `Book a visit to ${q.n}`}</button>`; },
    about: () => `<button class="h-chip" type="button" data-gen>${shell.icon('left')}General</button><h1 class="sm">ABOUT THE PARK</h1><p>Nahr Park sits on a private bend of river in the hills above Trabzon. Cars stop at the gate, and quiet lanes join the villas, the school, the spa and the farm.</p><p>Every villa is built in timber on stone footings, heated from the ground and handed over furnished.</p>${stats([['4 h', 'flight from Jeddah'], ['70 min', 'from the airport']])}<button class="h-main" type="button" data-ask="Nahr Park, guided visit">Book a guided visit</button>`,
    place: (q) => `<button class="h-chip" type="button" data-gen>${shell.icon('left')}General</button><img class="h-pho" src="${A}at-${q.k}.webp" alt="" width="400" height="240"><h1 class="sm">${q.n.toUpperCase().replace('&', '&amp;')}</h1><p>${q.t}</p>`,
    room: (q) => `<button class="h-chip" type="button" data-gen>${shell.icon('left')}General</button><div class="h-gal"><img class="h-pho" src="${A}r-${q.img[0]}.webp" alt="${q.n}" width="400" height="246">${q.img.length > 1 ? `<div>${q.img.map((n, i) => `<button type="button" data-im="${n}" aria-label="Photo ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div>` : ''}</div><h1 class="sm">${q.n.toUpperCase()}</h1><p class="h-m2">${q.m2} m²</p><p>${q.t}</p>`,
  };
  function wire() {
    $$('[data-go]', inn).forEach((b) => { const i = +b.dataset.go, p = groups[0].pts[i]; b.onpointerenter = () => mark(p); b.onpointerleave = () => mark(null); b.onclick = () => (PLACES[i].k === 'villas' ? go('villas') : openPlace(i)); });
    const q = (s, f) => { const n = $(s, inn); if (n) n.onclick = f; }; q('[data-about]', () => { about = true; fill(CARD.about()); }); q('[data-plan]', () => go('plan')); q('[data-gen]', general); $$('[data-im]', inn).forEach((b) => (b.onclick = () => { $('.h-pho', inn).src = `${A}r-${b.dataset.im}.webp`; $$('[data-im]', inn).forEach((n) => n.setAttribute('aria-pressed', n === b)); }));
  }
  function general() { about = false; if (room != null) groups[2].pts[room].classList.remove('sel'); room = null; fill(CARD[S.v]()); }
  function openPlace(i) { about = true; const q = PLACES[i]; fill(CARD.place(q)); }
  function openVilla(i, o) { vi = i; go('front', o); }
  function openRoom(i) { if (room != null) groups[2].pts[room].classList.remove('sel'); room = i; groups[2].pts[i].classList.add('sel'); fill(CARD.room(ROOMS[i])); }

  /* ---------- moving between views ---------- */
  const UP = { villas: 'river', front: 'villas', plan: 'front' };
  function go(v, { d = 0.3, quick = false } = {}) {
    if (v === S.v) return; gsap.killTweensOf(S, 'k,roof,pan,pv'); S.from = S.v; S.v = v; S.k = 0; S.pan = S.pv = 0; about = false; room = null; mark(null); groups[2].pts.forEach((p) => p.classList.remove('sel')); if (v === 'plan') S.roof = S.from === 'front' ? 0 : 1;
    if (RM) d = 0.16; gsap.to(S, { k: 1, duration: d, ease: 'none', onUpdate: paint, onComplete: paint });
    if (v === 'plan' && S.roof === 0) { gsap.to(S, { roof: 1, duration: RM ? 0.01 : quick ? 0.26 : 0.95, delay: RM ? 0 : quick ? d * 0.55 : d + 0.1, ease: 'power2.in', onUpdate: paint, onComplete: () => S.v === 'plan' && show(groups[2].n, true) }); }
    chrome(quick); fill(CARD[v](), { count: v !== 'plan' }); if (v !== 'river') stopBoat(); else boatLater(3); return S;
  }
  function chrome(quick) { groups.forEach((q) => { const on = q.v === S.v && (q.v !== 'plan' || S.roof >= 1); show(q.n, on, { d: 0.2, delay: on ? 0.16 : 0 }); }); show(backB, S.v !== 'river', { d: 0.2 }); show(arc, S.v === 'river', { d: 0.2 }); show(fil, S.v === 'villas', { d: 0.2 }); void quick; host.setAttribute('aria-label', { river: 'The river park from the air', villas: 'The villas from the air', front: 'The front of the villa', plan: 'The villa with its roof off' }[S.v]); host.setAttribute('role', 'img'); }
  backB.onclick = () => { if (room != null || about) return general(); go(UP[S.v]); };
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (room != null || about) general(); else if (S.v !== 'river') go(UP[S.v]); } });

  /* ---------- season slider ---------- */
  function seaUI() { const t = 1 - S.sea, x = t * 480, y = (1 - t) ** 2 * 44 + 2 * t * (1 - t) * -31.5 + t * t * 47, w = arc.clientWidth || 480; $('i', arc).style.transform = `translate(${(x / 480) * w}px,${(y / 480) * w}px)`; arc.setAttribute('aria-valuenow', Math.round(S.sea * 100)); arc.setAttribute('aria-valuetext', S.sea > 0.97 ? 'Summer' : S.sea < 0.03 ? 'Winter' : 'Between winter and summer'); arc.dataset.s = S.sea > 0.5 ? 's' : 'w'; }
  const season = (v, d = 0.9, e = 'power1.inOut') => gsap.to(S, { sea: clamp(v), duration: RM ? 0.01 : d, ease: e, overwrite: 'auto', onUpdate: () => { seaUI(); paint(); } });
  const arcAt = (e) => { const r = arc.getBoundingClientRect(); return clamp(1 - (e.clientX - r.left) / r.width); }; let grab = null;
  arc.addEventListener('pointerdown', (e) => { arc.setPointerCapture(e.pointerId); grab = { x: e.clientX, m: false }; });
  arc.addEventListener('pointermove', (e) => { if (!grab) return; if (Math.abs(e.clientX - grab.x) > 3) grab.m = true; if (grab.m) { gsap.killTweensOf(S, 'sea'); S.sea = arcAt(e); seaUI(); paint(); } });
  const drop = (e) => { if (!grab) return; const m = grab.m; grab = null; if (e.type === 'pointerup') { const v = arcAt(e); if (!m) season(v < 0.2 ? 0 : v > 0.8 ? 1 : v, 0.7); else if (S.sea < 0.12 || S.sea > 0.88) season(Math.round(S.sea), 0.25); } }; arc.addEventListener('pointerup', drop); arc.addEventListener('pointercancel', drop);
  arc.addEventListener('keydown', (e) => { const d = { ArrowLeft: 0.12, ArrowDown: 0.12, ArrowRight: -0.12, ArrowUp: -0.12 }[e.key]; if (d) { e.preventDefault(); season(S.sea + d, 0.2, 'power1.out'); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); season(e.key === 'Home' ? 1 : 0); } });

  /* ---------- the boat ---------- */
  function stopBoat() { if (boatT) { boatT.kill(); boatT = null; } if (tmr) { tmr.kill(); tmr = null; } S.boat = -1; paint(); }
  function runBoat(d = 24, to = 1, e = 'none') { stopBoat(); S.boat = 0; boatT = gsap.to(S, { boat: to, duration: d, ease: e, onUpdate: paint, onComplete: () => { boatT = null; if (to >= 1) { S.boat = -1; boatLater(14); } } }); return boatT; }
  function boatLater(s) { if (RM || !live) return; if (tmr) tmr.kill(); tmr = gsap.delayedCall(s, () => { if (live && S.v === 'river' && S.sea > 0.6) runBoat(); else if (S.v === 'river') boatLater(4); }); }

  /* ---------- villa filter, fold, drag ---------- */
  const filb = $('.h-filb', root); filb.onclick = () => { const q = filb.getAttribute('aria-expanded') !== 'true'; filb.setAttribute('aria-expanded', q); show(opts, q, { d: 0.2, x: 0, y: 8 }); };
  $$('button', opts).forEach((b) => (b.onclick = () => { const f = b.dataset.f; $$('button', opts).forEach((n) => n.setAttribute('aria-pressed', n === b)); groups[1].pts.forEach((p, i) => { const q = VILLAS[i], on = !f || (f === 'open' ? !q.gone : q.river); p.classList.toggle('dim', !on); p.inert = !on; }); }));
  function fold(q) { const b = $('.h-fold', root); b.setAttribute('aria-expanded', q); b.setAttribute('aria-label', q ? 'Hide the details' : 'Show the details'); inn.inert = !q; card.classList.toggle('shut', !q); }
  $('.h-fold', root).onclick = () => fold(card.classList.contains('shut'));
  let drag = null; host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, p: S.pan, q: S.pv }; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', (e) => { if (!drag) return; const s = st.m.s, W = st.W, H = sheet ? st.H * 0.56 : st.H, rx = Math.max(0, 1600 - W / s), ry = Math.max(0, 900 - H / s); if (rx < 4 && ry < 4) return; S.pan = clamp(drag.p + (e.clientX - drag.x) / s, -rx, rx); S.pv = clamp(drag.q + (e.clientY - drag.y) / s, -ry, ry); mark(null); paint(); }); const end = () => (drag = null); host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);

  function fit() { sheet = st.W <= 760 || st.W / st.H < 0.95; root.classList.toggle('sheet', sheet); seaUI(); paint(); }
  st.onsize = fit;
  [...groups.map((q) => q.n), backB, fil, opts, arc].forEach((n) => { n._on = false; n.inert = true; gsap.set(n, { autoAlpha: 0 }); }); gsap.set($$('.h-pic', root), { autoAlpha: 0 });
  inn.innerHTML = CARD.river(); wire(); chrome(); fit();

  let first = true;
  const api = { go, season, runBoat, stopBoat, mark: (v, i) => mark(i == null ? null : groups.find((q) => q.v === v).pts[i]), openVilla, openRoom, openPlace, general, fold, get S() { return S; },
    pt: (v, i) => { cam(v); const d = { river: PLACES, villas: VILLAS, plan: ROOMS }[v][i]; return st.pt(d.u, d.v); }, btn: (s) => { const r = $(s, root).getBoundingClientRect(), h = host.getBoundingClientRect(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top]; },
    hold() { led = true; live = false; first = false; stopBoat(); }, free() { if (led) { led = false; live = true; mark(null); if (S.boat < 0) boatLater(4); } },
    jump(v, sea) { gsap.killTweensOf(S); fold(true); mark(null); about = false; room = null; groups[2].pts.forEach((p) => p.classList.remove('sel')); S.v = S.from = v; S.k = 1; S.pan = S.pv = 0; S.sea = sea; S.boat = -1; inn.innerHTML = CARD[v](); gsap.set(inn, { autoAlpha: 1, y: 0 }); wire(); chrome(); seaUI(); paint(); }, at: (n) => { S.sea = n; seaUI(); paint(); } };
  return {
    el: root, S, stage: st, api,
    async load() { await Promise.all([need('win'), need('sum')]); need('boat'); need('wake'); need('wmask'); need('vil').then(() => need('front')).then(() => Promise.all(['plan', 'roofl', 'roofw', 'fire'].map(need))); },
    ready: () => Promise.all(['win', 'sum', 'boat', 'wake', 'wmask', 'vil', 'front', 'plan', 'roofl', 'roofw', 'fire'].map(need)),
    enter() { live = !led; st.size(); fit(); if (first) { first = false; if (RM) { S.sea = 1; seaUI(); } else season(1, 2.2).delay(0.9); } boatLater(4.5); paint(); },
    leave() { live = false; stopBoat(); mark(null); },
    tick(t) { if (S.v === 'front' && !RM) { now = t; const f = Math.floor(t * 11) % 12; if (f !== fire) fire = f; dirty = true; } if (dirty) { dirty = false; draw(); } },
    reset() { fold(true); if (S.v !== 'river') { S.from = S.v; go('river'); } else general(); season(1, 0.6); },
  };
}
