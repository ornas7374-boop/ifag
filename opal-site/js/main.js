import { clamp, ss, lerp, key, secAt, scrollAt, MOON, HAND, CUT, COPY, FLY, OUT } from './score.js';
const $ = s => document.querySelector(s), gsap = window.gsap, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const T = window.TRACK, W = 1280, H = 736, pad = n => String(n).padStart(3, '0');
const RINGS = [
  { id: 'black', name: 'Black opal', price: 1850, col: 'radial-gradient(circle at 35% 30%,#3fe6a4,#0a4a44 55%,#04121c)', text: 'A dark stone with green fire that moves when you do.', stone: 'Oval, black body', flash: 'Green and teal' },
  { id: 'blue', name: 'Blue opal', price: 1690, col: 'radial-gradient(circle at 35% 30%,#7db4ff,#1746c8 55%,#071a55)', text: 'Deep blue all the way through, with a few green sparks near the edge.', stone: 'Oval, blue body', flash: 'Blue, a little green' },
  { id: 'white', name: 'White opal', price: 1520, col: 'radial-gradient(circle at 35% 30%,#fff,#cfe7f5 45%,#f3c9cf)', text: 'Pale and milky, with pink and sky blue passing under the surface.', stone: 'Pear, white body', flash: 'Pink and sky blue' },
];
const sar = n => 'SAR ' + n.toLocaleString('en-US');

/* frames */
const im = {}; let need = 0, got = 0;
function get(n) { if (im[n]) return im[n]; const i = new Image(); im[n] = i; i.decoding = 'async'; i.src = `img/${n}.webp`; i.done = new Promise(r => { i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => { i.ok = 1; dirty(); r(); }); i.onerror = r; }); return i; }
const near = (p, k, max) => { for (let d = 0; d <= max; d++) { if (im[p + pad(k - d)]?.ok) return k - d; if (im[p + pad(k + d)]?.ok) return k + d; } return -1; };
async function load(list) { for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(n => get(n).done.then(() => { got++; $('#load i').style.transform = `scaleX(${got / need})`; }))); }

/* one canvas view: cover fit around a focus point */
function view(cv) {
  const g = cv.getContext('2d'); const v = { cv, g, w: 0, h: 0 };
  v.size = () => { const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect(); v.w = Math.round(r.width * d); v.h = Math.round(r.height * d); cv.width = v.w; cv.height = v.h; g.imageSmoothingQuality = 'high'; };
  v.fit = (fx, fy, hh = 1, zoom = 1) => { const vh = v.h * hh, s = Math.max(v.w / W, vh / H) * zoom, x = clamp(v.w / 2 - fx * W * s, v.w - W * s, 0), y = clamp(vh / 2 - fy * H * s, vh - H * s, 0); return { s, x, y }; };
  v.draw = (i, f, a = 1, k = 1, dx = 0, dy = 0) => { if (!i?.ok || a <= 0) return; g.globalAlpha = a; g.drawImage(i, f.x + dx * f.s, f.y + dy * f.s, W * f.s * k, H * f.s * k); g.globalAlpha = 1; };
  // between two frames, slide and scale both onto the same stone so nothing doubles
  v.pair = (p, x, f, a = 1) => {
    const n = T[p].length - 1; x = clamp(x, 0, n); const A = Math.floor(x), B = Math.min(n, A + 1), t = x - A, off = p === 'c0_' ? 0 : 0;
    const ka = near(p, A + off, n), kb = im[p + pad(B)]?.ok ? B : -1; if (ka < 0) return;
    const ta = T[p][ka], tb = T[p][Math.min(B, n)], q = [lerp(T[p][A][0], tb[0], t), lerp(T[p][A][1], tb[1], t), Math.exp(lerp(Math.log(T[p][A][2]), Math.log(tb[2]), t))];
    const cover = k => { const m = T[p][k], s = m[2] / q[2], x = f.x + (q[0] - m[0] * s) * W * f.s, y = f.y + (q[1] - m[1] * s) * H * f.s, r = x + W * f.s * s, b = y + H * f.s * s, w = v.w / 2, h = v.h / 2; return Math.max(w / Math.max(1, w - x), h / Math.max(1, h - y), w / Math.max(1, r - w), h / Math.max(1, b - h)); };
    const put = (k, al) => { const m = T[p][k], s = m[2] / q[2]; v.draw(im[p + pad(k)], f, al, s, (q[0] - m[0] * s) * W, (q[1] - m[1] * s) * H); };
    const plain = ka !== A; if (plain) { v.draw(im[p + pad(ka)], f, a); return; }
    // the frame that needs enlarging covers the edges, so it goes first
    if (t < .001 || kb < 0) { v.draw(im[p + pad(A)], f, a); return; }
    g.save(); const e = Math.max(1, cover(A), cover(B)); if (e > 1) { g.translate(v.w / 2, v.h / 2); g.scale(e, e); g.translate(-v.w / 2, -v.h / 2); } put(A, a); put(B, a * t); g.restore();
  };
  return v;
}
const F = view($('#film')), C = view($('#cave'));
let need2 = true; const dirty = () => { need2 = true; };

/* film */
const copies = [...document.querySelectorAll('.copy')];
let sec = 0, portrait = false;
function film(t) {
  F.g.fillStyle = '#07090f'; F.g.fillRect(0, 0, F.w, F.h);
  const m = key(MOON, t), h = key(HAND, t), c = ss(...CUT, t), fill = ss(1.18, 1.4, t) * (1 - ss(2.38, 2.8, t)), breathe = 1 + .3 * fill + .05 * ss(1.33, 2.35, t) * (1 - c);
  const at = (p, x) => { const q = T[p], A = Math.floor(x), B = Math.min(q.length - 1, A + 1), u = x - A; return [lerp(q[A][0], q[B][0], u), lerp(q[A][1], q[B][1], u)]; };
  const fx = p => { const [x] = p; return portrait ? x : .5; };
  if (c < 1) F.pair('m', m, F.fit(portrait ? fx(at('m', m)) : .5, .5, 1, breathe));
  if (c > 0) F.pair('h', h, F.fit(portrait ? fx(at('h', h)) : .5, .5, 1, 1 + .3 * fill + .05 * (1 - ss(2.35, 2.8, t))), c);
  $('#shade').style.opacity = 1 - ss(.95, 1.2, t);
  $('#veil').style.opacity = Math.max(ss(1.05, 1.15, t) * (1 - ss(1.28, 1.36, t)) * .9, ss(3.08, 3.3, t) * .92);
  copies.forEach((e, i) => {
    const [a, b, d, z] = COPY[i], o = ss(a, b, t), w = ss(d, z, t), on = o > .01 && w < .99; e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const sp = e.querySelectorAll('span'), n = sp.length; sp.forEach((s, k) => { s.style.setProperty('--w', clamp(w * (1 + .3 * (n - 1)) - .3 * k)); });
    e.style.opacity = o; const rest = 1 - ss(.45, 1, w); e.querySelectorAll('p,.cta').forEach(x => { x.style.opacity = rest; x.style.pointerEvents = rest > .5 && o > .5 ? 'auto' : 'none'; });
  });
}

/* cave */
const S = { g: [0, 0, 0], z: 0, k: 0, pan: .5, fade: 0 }; let open = -1, busy = false, focus = 1;
const NAMES = ['c0_', 'c1_', 'c2_'];
function caveFit() {
  const q = T[NAMES[S.k]], x = S.z * (q.length - 1), A = Math.floor(x), B = Math.min(q.length - 1, A + 1), u = x - A, px = lerp(q[A][0], q[B][0], u), e = ss(0, 1, S.z);
  if (!portrait) return C.fit(lerp(.5, innerWidth > 760 ? .56 : px, e), .5);
  return C.fit(lerp(S.pan, px, e), .5, lerp(1, innerWidth > 760 ? .64 : .50, e));
}
function cave() {
  C.g.fillStyle = '#0a0d14'; C.g.fillRect(0, 0, C.w, C.h); const f = caveFit();
  if (S.z > .0005) { if (still) { C.draw(im.cave, f); C.draw(im[NAMES[S.k] + pad(T[NAMES[S.k]].length - 1)], f, S.z); } else { const base = near(NAMES[S.k], 0, 20); if (base < 0) C.draw(im.cave, f); C.pair(NAMES[S.k], S.z * (T[NAMES[S.k]].length - 1), f); } return; }
  C.draw(im.cave, f); S.g.forEach((a, k) => C.draw(im[NAMES[k] + '000'], f, a)); hits(f);
}
function hits(f) { const d = C.w / C.cv.clientWidth; [...$('#hits').children].forEach((b, k) => { const p = T[NAMES[k]][0], s = b.style; s.left = (f.x + (p[0] + .02) * W * f.s) / d + 'px'; s.top = (f.y + (p[1] + .08) * H * f.s) / d + 'px'; s.width = W * f.s * .19 / d + 'px'; s.height = H * f.s * .40 / d + 'px'; }); }
const light = k => { [0, 1, 2].forEach(i => gsap.to(S.g, { [i]: i === k ? 1 : 0, duration: i === k ? .35 : .5, ease: 'power2.out', onUpdate: dirty, overwrite: 'auto' })); $('#picks').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === k)); };
function look(k) { focus = k; gsap.to(S, { pan: T[NAMES[k]][0][0], duration: still ? 0 : .7, ease: 'power3.inOut', onUpdate: dirty }); }

/* scroll */
const lenis = still ? null : new window.Lenis({ duration: 1.05, anchors: false }); let locked = false;
const jump = (y, now) => new Promise(r => { if (lenis && !now) { lenis.scrollTo(y, { duration: 1.1, lock: true, force: true, onComplete: r }); setTimeout(r, 1400); } else { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); setTimeout(r, 30); } });
const topOf = s => s === '#top' ? 0 : $(s).getBoundingClientRect().top + scrollY;
document.addEventListener('click', async e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'); if (open >= 0) await close(); const far = Math.abs(topOf(h) - scrollY) > innerHeight * 2.2; if (far && h !== '#top') await jump(topOf(h) - innerHeight * 1.05, true); if (far && h === '#top') await jump(0, true); else await jump(topOf(h)); const t = $(h); t.tabIndex = -1; t.focus({ preventScroll: true }); });
const lock = v => { locked = v; if (lenis) v ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = v ? 'hidden' : ''; };

/* shop */
$('#hits').innerHTML = RINGS.map(r => `<button tabindex="-1" aria-hidden="true"></button>`).join('');
$('#picks').innerHTML = RINGS.map(r => `<button><i style="background:${r.col}"></i>${r.name}</button>`).join('');
[$('#hits'), $('#picks')].forEach(box => [...box.children].forEach((b, k) => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && open < 0) light(k); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && open < 0) light(-1); }); b.addEventListener('focus', () => { if (open < 0) { light(k); if (portrait) look(k); } }); b.addEventListener('click', () => go(k)); }));
const picked = {};
function panel(k) {
  const r = RINGS[k];
  $('#panel').innerHTML = `<button class="back">All rings</button><h3>${r.name}<small>${sar(r.price)}</small></h3><p>${r.text}</p>
  <form><fieldset><legend>Ring size</legend><div class="sz">${[5, 6, 7, 8, 9].map(n => `<label><input type="radio" name="sz" value="${n}" ${picked[k] == n ? 'checked' : ''} aria-label="Size ${n}"><span>${n}</span></label>`).join('')}</div></fieldset>
  <p class="hint">Not sure? <a href="#size">Measure your finger</a></p><button class="cta" ${picked[k] ? '' : 'disabled'}><span></span><i></i></button></form>
  <dl><div><dt>Stone</dt><dd>${r.stone}</dd></div><div><dt>Flash</dt><dd>${r.flash}</dd></div><div><dt>Band</dt><dd>White metal, split shoulder</dd></div></dl>`;
  const b = $('#panel .cta'), lab = () => { b.disabled = !picked[k]; b.firstChild.textContent = picked[k] ? `Add size ${picked[k]} to bag` : 'Choose a size first'; }; lab();
  $('#panel').onchange = e => { picked[k] = +e.target.value; lab(); };
  $('#panel form').onsubmit = e => { e.preventDefault(); add(k, picked[k]); };
  $('#panel .back').onclick = () => close();
}
async function go(k) {
  if (busy || open >= 0) return; busy = true; light(k); if (portrait) look(k);
  if (Math.abs(topOf('#rings') - scrollY) > 1) { await jump(topOf('#rings')); if (Math.abs(topOf('#rings') - scrollY) > 1) { scrollTo(0, topOf('#rings')); await new Promise(r => setTimeout(r, 40)); } } lock(true); open = k; S.k = k; $('#rings').classList.add('in'); panel(k);
  await load2(k); await gsap.to(S, { z: 1, duration: still ? .3 : FLY, ease: 'power2.inOut', onUpdate: dirty });
  $('#panel').inert = false; $('#panel').scrollTop = 0; $('#panel').classList.add('on'); $('#panel .back').focus({ preventScroll: true }); busy = false;
}
async function close() {
  if (busy || open < 0) return; busy = true; const k = open; $('#panel').classList.remove('on'); $('#panel').inert = true;
  await gsap.to(S, { z: 0, duration: still ? .3 : OUT, ease: 'power2.inOut', onUpdate: dirty }); open = -1; $('#rings').classList.remove('in'); lock(false); light(-1); busy = false; $('#picks').children[k].focus({ preventScroll: true });
}
const load2 = k => Promise.race([Promise.all(T[NAMES[k]].map((_, i) => get(NAMES[k] + pad(i)).done)), new Promise(r => setTimeout(r, 2500))]);
addEventListener('keydown', e => { if (open < 0 || $('#bag').open) return; if (e.key === 'Escape') close(); });
let sx = 0, sy = 0; $('#rings').addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }); $('#rings').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (portrait && open < 0 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { look(clamp(focus - Math.sign(dx), 0, 2)); light(focus); } }, { passive: true });

let bag = []; try { bag = JSON.parse(localStorage.getItem('barq-bag') || '[]').filter(b => RINGS[b.k] && b.n > 0); } catch { }
function paint() {
  try { localStorage.setItem('barq-bag', JSON.stringify(bag)); } catch { }
  $('#bagN').textContent = bag.reduce((a, b) => a + b.n, 0); $('#tot').textContent = sar(bag.reduce((a, b) => a + b.n * RINGS[b.k].price, 0)); $('#order').hidden = $('#bag footer p').hidden = !bag.length;
  $('#items').innerHTML = bag.length ? bag.map((b, i) => `<div class="it"><img src="img/t${b.k}.webp" alt=""><div><h3>${RINGS[b.k].name}</h3><p>Size ${b.s} · ${sar(RINGS[b.k].price)}</p><div class="q"><button data-i="${i}" data-d="-1" aria-label="One less ${RINGS[b.k].name}">−</button><b>${b.n}</b><button data-i="${i}" data-d="1" aria-label="One more ${RINGS[b.k].name}">+</button></div></div><button class="rm" data-i="${i}" data-d="0">Remove</button></div>`).join('') : '<p class="none">Nothing here yet. Pick a stone in the cave and choose a size.</p>';
}
function showBag() { $('#note').textContent = ''; paint(); $('#bag').showModal(); lenis?.stop(); }
function add(k, s) { const f = bag.find(b => b.k === k && b.s === s); f ? f.n++ : bag.push({ k, s, n: 1 }); showBag(); }
$('#items').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, d = +b.dataset.d; if (!d || (bag[i].n += d) < 1) bag.splice(i, 1); paint(); ($('#items button') || $('#bagX')).focus(); };
$('#bagOpen').onclick = showBag; $('#bagX').onclick = () => $('#bag').close(); $('#bag').onclick = e => { if (e.target === $('#bag')) $('#bag').close(); }; $('#bag').addEventListener('close', () => { if (!locked) lenis?.start(); });
$('#order').onclick = async () => { const t = 'Barq order\n' + bag.map(b => `${b.n} x ${RINGS[b.k].name}, size ${b.s}`).join('\n') + `\nTotal ${$('#tot').textContent}`; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; $('#bag').append(a); a.select(); try { ok = document.execCommand('copy'); } catch { } a.remove(); } $('#note').textContent = ok ? 'Copied. Paste it into a message to the shop.' : 'Copy was blocked. Please write the order down.'; };

/* size gauge: US size from inner circumference */
const NS = 'http://www.w3.org/2000/svg'; for (let i = 0; i <= 44; i++) { const l = document.createElementNS(NS, 'line'), a = (-220 + i * 260 / 44) * Math.PI / 180, r = i % 4 ? 128 : 121; l.setAttribute('x1', Math.cos(a) * r); l.setAttribute('y1', Math.sin(a) * r); l.setAttribute('x2', Math.cos(a) * 136); l.setAttribute('y2', Math.sin(a) * 136); $('#ticks').append(l); }
function gauge() { const mm = +$('#mm').value, us = (mm / Math.PI - 11.63) / .8128, n = clamp(Math.round(us), 4, 10), R = 62 + (mm - 48) * 2.6; $('#mmV').textContent = mm.toFixed(1) + ' mm'; $('#ringI').setAttribute('r', R - 6); $('#ringO').setAttribute('r', R); $('#gN').textContent = n < 5 || n > 9 ? '–' : n; const p = (mm - 48) / 13 * 44; [...$('#ticks').children].forEach((l, i) => l.classList.toggle('on', i <= p)); $('#res').textContent = n < 5 || n > 9 ? 'That is outside our sizes 5 to 9. Measure once more to be sure.' : `Size ${n}. Inner width ${(mm / Math.PI).toFixed(1)} mm. If you fall between two sizes, take the larger.`; }
$('#mm').oninput = gauge; gauge(); paint();

/* run */
function resize() { portrait = innerWidth / innerHeight < 1.02; F.size(); C.size(); if (portrait) S.pan = T[NAMES[focus]][0][0]; dirty(); }
addEventListener('resize', resize); resize();
let last = -1;
gsap.ticker.add(t => { lenis?.raf(t * 1000); const s = scrollY / innerHeight, target = secAt(s); sec = target; if (sec !== last) { need2 = true; last = sec; } if (!need2) return; need2 = false; if (s < 7) film(sec); if (s > 4.4) cave(); });
gsap.ticker.lagSmoothing(0);
const all = p => T[p].map((_, i) => p + pad(i)), coarse = [...all('m'), ...all('h')], first = coarse.filter((_, i) => i % 4 === 0), rest = coarse.filter((_, i) => i % 4), caves = ['cave', 'c0_000', 'c1_000', 'c2_000'];
need = coarse.length + caves.length; (async () => { await load(first); await load(caves); await load(rest); $('#load').style.opacity = 0; NAMES.forEach(p => all(p).forEach(get)); })();
window.__opal = { S, go, close, scrollAt, get ready() { return got >= need; }, open: () => open, busy: () => busy };
