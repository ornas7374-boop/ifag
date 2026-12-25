import { INTRO, REVEAL, SCENE, CAN, EASE, LAMP } from './timing.js';
import { makeScene, SIZE } from './scene.js';
import { makeFilm } from './film.js';
import { ITEMS, CARDS, VITS, END, FACTS, PACKS, icon } from './data.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const { gsap, ScrollTrigger, Lenis } = window, FILM = { len: 0, on: null }; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const store = { get(d) { try { return JSON.parse(localStorage.getItem('axolotl-cart')) ?? d; } catch { return d; } }, set(v) { try { localStorage.setItem('axolotl-cart', JSON.stringify(v)); } catch { /* private window */ } } };
const plain = (h) => h.replace('<br>', ' ');

/* content */
$('#nav').innerHTML = `<a class="logo" href="#top" aria-label="Axolotl, home"><img src="img/logo.webp" alt=""><span><b>AXOLOTL</b><small>ORGANIC ENERGY</small></span></a>
<nav aria-label="Main"><a href="#top">Home</a><a href="#ingredients">Ingredients</a><a href="#science">Science</a><button data-open="cart">Shop</button><a href="#about">About</a></nav>
<button class="ic find" data-open="search" aria-label="Search">${icon('search')}</button><button class="ic acc" data-open="account" aria-label="Account">${icon('user')}</button><button class="ic" data-open="cart" aria-label="Cart">${icon('cart')}<em hidden></em></button><button class="ic burger" data-open="menu" aria-label="Menu">${icon('menu')}</button>`;
$$('[data-i]').forEach((e) => { e.innerHTML = icon(e.dataset.i); });
$('#items').innerHTML = ITEMS.map(([id, n, t, more]) => `<li id="i-${id}"><button aria-expanded="false" aria-describedby="t-${id}"><img src="img/${id}.webp" alt="" width="400" height="280"><h3>${n}</h3><p>${t}</p></button><div class="tip" role="tooltip" id="t-${id}">${more}</div></li>`).join('');
$('#about').innerHTML = CARDS.map(([i, h, p], k) => `<article class="card glass"><b>${icon(i)}</b><h3>${h.replace('&', '&amp;')}</h3><p>${p}</p><button class="btn line" data-open="card" data-k="${k}" aria-label="Learn more about ${plain(h).toLowerCase()}">Learn more</button></article>`).join('');
$('#rings').innerHTML = VITS.map(([a, n, t]) => `<li><div><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="45" pathLength="1" stroke-dasharray="1 1"/></svg>${a}</div><h3>${n}</h3><p>${t.replace('&', '&amp;')}</p></li>`).join('');
$('#end').innerHTML = END.map(([i, t]) => `<div>${icon(i)}<span>${t}</span></div>`).join('');

/* one ruler for the photograph and everything that stands in it (picture units) */
const G = { s: 1, x: 0, y: 0, k: .8, hero: 800, vw: 0, vh: 0 }, STAND = { x: 696, y: 533, frame: 366, base: .9754, w: 144 };
let canS = 1; const scene = makeScene($('#scene'), { still: calm }); if (!scene) $('.scene').classList.add('flat');
function size() {
  const w = root.clientWidth, h = innerHeight, mob = w <= 620, tab = w <= 900 && !mob;
  let hero = mob ? 1080 : tab ? clamp(h * .8, 700, 900) : clamp(h - 40, 540, 1060);
  const tail = mob ? 150 : 0;                                    // room for the badge row under the rock on phones
  G.s = Math.max(w / SIZE.W, (hero - tail) / (mob ? 500 : 540)); G.y = 578 - (hero - tail) / G.s; const seen = w / G.s, at = mob ? .54 : tab ? .66 : .64;
  G.x = clamp(STAND.x - at * seen, 0, SIZE.W - seen); G.hero = hero; G.vw = w; canS = mob ? 414 / (STAND.frame * G.s) : Math.min(tab ? .86 : 1, ((STAND.y - G.y) * G.s - 110) / (356 * G.s));
  const st = root.style; st.setProperty('--hero', hero + 'px'); st.setProperty('--s', mob ? 1.2 : G.s);
  const h1 = mob ? 58 : Math.min(67 * G.s, w * .083), top = mob ? 92 : 24 + 72 + Math.max(14, (hero - 96) * .5 - (h1 * 2.9 + G.s * 48 + 130) * .52); st.setProperty('--h1', h1); st.setProperty('--sayT', top + 'px');
  st.setProperty('--badT', (222 - G.y) * G.s + 'px'); if (!mob) { const b = $('#badges'), need = b.offsetHeight, y = Math.max(110, Math.min((222 - G.y) * G.s, hero - 52 - need)); st.setProperty('--badT', y + 'px'); }
  const c = $('#can'); c.style.width = STAND.w * G.s * canS + 'px'; c.style.height = STAND.frame * G.s * canS + 'px'; const f = $('#foot'); f.style.width = 176 * G.s * canS + 'px'; f.style.height = 24 * G.s * canS + 'px';
  const box = $('.scene'); G.vh = box.clientHeight; scene?.size(box.clientWidth, G.vh);
  const range = Math.max(1, $('#page').offsetHeight - h); G.k = Math.min(SCENE.parallax, ((SIZE.H - 4 - G.y) * G.s - G.vh) / range); place(); dirty = true;
}
let sy = 0; const lift = { y: 0, o: 1 };
function place() {
  const flat = $('.scene.flat'); if (flat) { flat.style.backgroundSize = SIZE.W * G.s + 'px auto'; flat.style.backgroundPosition = `${-G.x * G.s}px ${-(G.y * G.s + sy * G.k)}px`; }   // no WebGL: the still picture on the same ruler
  const off = sy * (1 - G.k), X = (STAND.x - G.x) * G.s, Y = (STAND.y - G.y) * G.s, w = STAND.w * G.s * canS, h = STAND.frame * G.s * canS;
  G.can = { x: X, y: Y - h * STAND.base + h * .4959 + off, h: h * .959 }; $('#can').style.transform = `translate3d(${X - w / 2}px,${Y - h * STAND.base + off + lift.y}px,0)`; $('#foot').style.transform = `translate3d(${X - 88 * G.s * canS}px,${Y - 13 * G.s * canS + off}px,0)`; $('#foot').style.opacity = lift.o * (1 - Math.abs(lift.y) / 60);
}

/* the can: the picture's own, leaning a little towards the pointer */
const cv = $('#canvas'); let yaw = 0, pit = 0, tx = 0, ty = 0, dirty = true; const first = cv.decode ? cv.decode().catch(() => 0) : Promise.resolve();
if (!calm) addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; aim(e); }, { passive: true });
if (!calm) addEventListener('pointerdown', (e) => aim(e, 1.6), { passive: true });
const aim = (e, p = 1) => { if (!scene) return; scene.ptr[0] = G.x + e.clientX / G.s; scene.ptr[1] = G.y + (e.clientY + sy * G.k) / G.s; push = Math.min(1.6, Math.max(push, p)); }; let push = 0;

let t0 = performance.now(), last = 0, live = false;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) return; const y = Math.max(0, scrollY - FILM.len); if (y !== sy) { sy = y; place(); dirty = true; }
  if (!calm) { yaw += (tx - yaw) * CAN.follow; pit += (ty - pit) * CAN.follow; cv.style.transform = `rotateX(${(-pit * CAN.tilt * .5).toFixed(2)}deg) rotateY(${(yaw * CAN.tilt).toFixed(2)}deg)`; push *= .985; if (scene) scene.ptr[2] = push; } FILM.on?.frame(now / 1000);
  if (scene && live && (!calm || dirty)) { scene.draw((now - t0) / 1000, { x: G.x, y: G.y + sy * G.k / G.s, s: G.s }); dirty = false; } last = now;
}

/* entrance and reveals, all numbers from timing.js */
function intro() {
  if (calm) { gsap.from('main,.nav,.scene', { opacity: 0, duration: .3, clearProps: 'opacity' }); return; }
  const T = INTRO, tl = gsap.timeline({ defaults: { ease: EASE } }), L = FILM.on ? LAMP.open : 0; window.__intro = tl;
  if (FILM.on) { lenis.stop(); tl.to(FILM.on.lamp, { t: LAMP.len, duration: LAMP.len, ease: 'none' }, 0).add(() => lenis.start(), LAMP.open + .7); } else tl.fromTo('#can', { opacity: 0 }, { opacity: 1, duration: .5, ease: 'none' }, 0);
  tl.fromTo('.scene', { opacity: 0 }, { opacity: 1, duration: .3, ease: 'none' }, 0).from('#nav', { y: T.nav.y, opacity: 0, duration: T.nav.dur, clearProps: 'transform,opacity' }, L + T.nav.at)
    .from('h1 span', { y: T.lines.y, opacity: 0, duration: T.lines.dur, stagger: T.lines.each }, L + T.lines.at).from('.say .c', { y: T.copy.y, opacity: 0, duration: T.copy.dur, stagger: T.copy.each, clearProps: 'transform' }, L + T.copy.at)
    .fromTo('#shine', { '--x': '-60%' }, { '--x': '60%', duration: T.shimmer.dur, ease: 'power1.inOut' }, L + .5)
    .from('#badges li', { opacity: 0, x: 10, duration: .4, stagger: T.badges.each }, L + .5).from('#rest', { y: 60, opacity: 0, duration: .7, clearProps: 'transform,opacity' }, L + .35);
}
function reveals() {
  if (calm) return; gsap.registerPlugin(ScrollTrigger); const R = REVEAL, on = (el) => ({ trigger: el, start: R.start, once: true });
  gsap.from('#items li', { scale: R.items.scale, opacity: 0, duration: R.items.dur, stagger: R.items.each, ease: 'back.out(1.6)', clearProps: 'transform,opacity', scrollTrigger: on('#items') });
  gsap.from('.card', { y: R.cards.y, opacity: 0, duration: R.cards.dur, stagger: R.cards.each, ease: EASE, clearProps: 'transform,opacity', scrollTrigger: on('.cards') });
  gsap.from('#science', { y: R.panel.y, opacity: 0, duration: R.panel.dur, ease: EASE, clearProps: 'transform,opacity', scrollTrigger: on('#science') });
  gsap.fromTo('#rings circle', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: R.rings.dur, stagger: R.rings.each, ease: 'power2.inOut', scrollTrigger: on('#rings') });
  gsap.from('#rings li', { opacity: 0, scale: .92, duration: .5, stagger: R.rings.each, ease: EASE, clearProps: 'transform,opacity', scrollTrigger: on('#rings') });
}

/* navigation */
const go = (id) => { const el = document.getElementById(id); if (!el) return; const y = id === 'top' ? 0 : el.getBoundingClientRect().top - $('#page').getBoundingClientRect().top + FILM.len - (innerWidth <= 620 ? 88 : 112); if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); el.tabIndex = -1; el.focus({ preventScroll: true }); };
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); if (dlg.open) dlg.close(); go(a.hash.slice(1)); return; }
  const o = e.target.closest('[data-open]'); if (o) { open(o.dataset.open, o); return; }
  const it = e.target.closest('#items button'); if (it) { const [, n, , more] = ITEMS[$$('#items button').indexOf(it)]; if (innerWidth <= 620) sheet('mid', n, `<p>${more}</p>`); }
});
const links = $$('.nav nav a').map((a) => [a, document.getElementById(a.hash.slice(1))]);
addEventListener('scroll', () => { $('#nav').classList.toggle('on', scrollY > 40); let c = links[0]; const end = scrollY > root.scrollHeight - innerHeight - 30; for (const l of [...links].sort((a, b) => a[1].offsetTop - b[1].offsetTop)) if (l[1].getBoundingClientRect().top < (end ? innerHeight : 200)) c = l; links.forEach((l) => l === c && scrollY > 40 ? l[0].setAttribute('aria-current', 'true') : l[0].removeAttribute('aria-current')); }, { passive: true });

/* drawers */
const dlg = $('#dlg'); let cart = store.get({}), pack = 12; cart = Object.fromEntries(Object.entries(cart).filter(([k, n]) => PACKS[k] && n > 0)); const sar = (n) => 'SAR ' + n;
const count = () => { const n = Object.values(cart).reduce((a, b) => a + b, 0), e = $('.ic em'); e.textContent = n; e.hidden = !n; e.parentNode.setAttribute('aria-label', n ? `Cart, ${n} ${n === 1 ? 'pack' : 'packs'}` : 'Cart'); store.set(cart); };
function sheet(kind, title, html) { const was = dlg.open; dlg.className = kind; dlg.innerHTML = `<div class="dh"><h2 id="dT">${title}</h2><button class="ic" data-x aria-label="Close">${icon('x')}</button></div>${html}`; dlg.scrollTop = 0; if (!was) { dlg.showModal(); if (!calm) gsap.fromTo(dlg, kind === 'side' ? { x: 60, opacity: 0 } : { y: kind === 'top' ? -20 : 20, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .35, ease: EASE, clearProps: 'transform,opacity' }); } }
function drawCart(keep) {
  const ks = Object.keys(cart), tot = ks.reduce((a, k) => a + cart[k] * PACKS[k], 0);
  sheet('side', 'Your cart', `<div class="pr"><img src="img/can.webp" alt=""><p>Axolotl organic energy<br>355 ml cans, zero sugar</p></div><form><fieldset class="packs"><legend>Pack size</legend>${Object.entries(PACKS).map(([n, p]) => `<label><input type="radio" name="p" value="${n}"${+n === pack ? ' checked' : ''}><span>${n} cans<b>${sar(p)}</b></span></label>`).join('')}</fieldset><button class="btn fill full">Add ${pack} cans</button></form>
  <div style="margin-top:18px">${ks.map((k) => `<div class="ln"><div><strong>${k} cans</strong><small>${sar(PACKS[k])} a pack</small></div><div class="qt"><button data-q="-1" data-k="${k}" aria-label="One pack of ${k} less">−</button><b>${cart[k]}</b><button data-q="1" data-k="${k}" aria-label="One pack of ${k} more">+</button></div></div>`).join('')}</div>${ks.length ? `<div class="tot"><span>Total</span><b>${sar(tot)}</b></div><button class="btn line full" data-order>Copy my order</button>` : '<p class="note">Nothing in the cart yet.</p>'}<p class="note">Sample shop. Prices are placeholders.</p>`);
  $('form', dlg).onchange = (e) => { pack = +e.target.value; $('form .btn', dlg).textContent = `Add ${pack} cans`; }; $('form', dlg).onsubmit = (e) => { e.preventDefault(); cart[pack] = (cart[pack] || 0) + 1; count(); drawCart(); $('form .btn', dlg).focus(); say(`${pack} cans added`); };
  if (keep) ($(keep, dlg) || $('form .btn', dlg)).focus();
}
const INDEX = [...ITEMS.map(([id, n, t]) => ['ingredients', n, t, id]), ...CARDS.map(([, h, p]) => ['about', plain(h), p]), ...VITS.map(([a, n, t]) => ['science', `${a} ${n}`, t]), ['facts', 'Nutrition facts', 'Energy, sugar, caffeine and vitamins'], ['cart', 'Shop', 'Packs of 4, 12 and 24 cans']];
function open(k, el) {
  if (k === 'cart') drawCart();
  if (k === 'facts') sheet('mid', 'Nutrition facts', `<table class="fx">${FACTS.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</table><p class="note">Sample values for the concept. Not a real product label.</p>`);
  if (k === 'card') { const [, h, p, more] = CARDS[el.dataset.k]; sheet('mid', plain(h).replace('&', '&amp;'), `<p>${p}</p><p>${more}</p>`); }
  if (k === 'account') sheet('side', 'Account', `<p>Orders you copy on this device appear here. There is no sign in on this concept site.</p><p>${Object.keys(cart).length ? 'You have packs waiting in your cart.' : 'No orders yet.'}</p><button class="btn fill full" data-open="cart">${Object.keys(cart).length ? 'Open my cart' : 'Shop now'}</button>`);
  if (k === 'menu') sheet('side', 'Menu', `<div class="mn"><a href="#top">Home</a><a href="#ingredients">Ingredients</a><a href="#science">Science</a><button data-open="cart">Shop</button><a href="#about">About</a><button data-open="search">Search</button><button data-open="account">Account</button></div>`);
  if (k === 'search') { sheet('top', 'Search', `<div class="sr">${icon('search')}<input type="search" aria-label="Search the site" placeholder="Mint, caffeine, B12" autocomplete="off"></div><div id="hits" style="margin-top:10px"></div>`); const i = $('input', dlg), draw = () => { const q = i.value.trim().toLowerCase().split(/\s+/).filter(Boolean), r = INDEX.filter((x) => q.every((w) => `${x[1]} ${x[2]}`.toLowerCase().includes(w))).slice(0, 7); $('#hits').innerHTML = r.map((x) => `<button class="hit" data-hit="${INDEX.indexOf(x)}"><b>${x[1].replace('&', '&amp;')}</b><span>${x[2].replace('&', '&amp;')}</span></button>`).join('') || '<p class="note">Nothing found. Try the name of a plant or a vitamin.</p>'; }; i.oninput = draw; i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('.hit', dlg)?.click(); } }; draw(); i.focus(); }
}
dlg.addEventListener('click', async (e) => {
  if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); return; } if (e.target.closest('[data-x]')) return dlg.close();
  const q = e.target.closest('[data-q]'); if (q) { const { k } = q.dataset; cart[k] += +q.dataset.q; if (cart[k] < 1) delete cart[k]; count(); drawCart(`[data-q="${q.dataset.q}"][data-k="${k}"]`); return; }
  const h = e.target.closest('[data-hit]'); if (h) { const x = INDEX[h.dataset.hit]; if (x[0] === 'facts' || x[0] === 'cart') return open(x[0]); dlg.close(); go(x[0]); if (x[3]) { const b = $(`#i-${x[3]} button`); setTimeout(() => { b.focus({ preventScroll: true }); const u = $('#items'), li = $(`#i-${x[3]}`); u.scrollLeft = li.offsetLeft - (u.clientWidth - li.offsetWidth) / 2; }, 1700); } return; }
  if (e.target.closest('[data-order]')) { const t = `Axolotl order\n${Object.entries(cart).map(([k, n]) => `${n} x ${k} cans`).join('\n')}\nTotal ${$('.tot b').textContent}`; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; dlg.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); } say(ok ? 'Order copied, ready to paste' : 'Copying is blocked here'); }
});
let tt; const toast = $('#toast'), say = (m) => { const t = toast; (dlg.open ? dlg : document.body).append(t); t.textContent = m; t.offsetWidth; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }; dlg.addEventListener('close', () => document.body.append(toast));

count(); size(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 80); }); document.fonts?.ready.then(size); addEventListener('load', size);
/* the film: the whole page holds still while the scroll plays it, then goes on as before */
let lenis = null; const canFilm = !calm && scene;
if (canFilm) {
  gsap.registerPlugin(ScrollTrigger); history.scrollRestoration = 'manual'; scrollTo(0, 0);
  FILM.on = makeFilm({ $, $$, G, scene, icon, STAND, ptr: () => [tx, ty], mob: () => innerWidth <= 620 });
  FILM.len = FILM.on.length(); ScrollTrigger.create({ trigger: '#page', start: 0, end: () => '+=' + (FILM.len = FILM.on.length()), pin: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: (s) => FILM.on.seek(s.progress), onRefresh: (s) => FILM.on.seek(s.progress) });
  lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
requestAnimationFrame(frame); reveals();
Promise.race([Promise.all([scene?.ready ?? 0, first, FILM.on?.ready]), new Promise((r) => setTimeout(r, 9000))]).catch(() => $('.scene').classList.add('flat')).then(() => { live = true; dirty = true; size(); intro(); root.classList.add('ready'); });
window.__s = { G, scene, FILM };
