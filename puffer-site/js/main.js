import { ICON, FEATURES, LAYERS, JACKETS, MORE, HERO, SIZES, FAQ } from './data.js';
import { thorns, mark } from './art.js';
import { createJacket } from './jacket.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const { gsap, ScrollTrigger, Lenis } = window; gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = location.search.includes('still');
const small = () => innerWidth <= 800, root = document.documentElement;
const pad2 = (n) => String(n).padStart(2, '0'), money = (n) => '$' + n;

/* ---------- content ---------- */
$('#mark').innerHTML = mark(); $('.thorns').innerHTML = thorns();
$('#feats').innerHTML = FEATURES.map(([ic, h, p], i) => `<li><span><small>${pad2(i + 1)}</small>${ICON[ic]}</span><div><h3 data-s>${h}</h3><p>${p}</p></div></li>`).join('');
$('#layersText').innerHTML = LAYERS.map(([, h, p]) => `<li>${h}: ${p}</li>`).join('');
const views = (id) => ['front', 'side', 'back'].map((v, k) => `<button type="button" data-view="${k}" aria-pressed="${!k}" aria-label="${v} view"><i></i></button>`).join('');
const card = (j, i) => `<li class="card" id="j-${j.id}"><div class="top"><small>${pad2(i + 1)}</small></div><button class="plus" type="button" data-open="${j.id}" aria-label="Choose size for ${j.name}">+</button><div class="nm"><h3 data-s>${j.name}</h3><span>${money(j.price)}</span></div><div class="ph">${[0, 1, 2].map((k) => `<img class="${k ? '' : 'on'}" src="img/${j.id}-${k}.webp" alt="${k ? '' : j.name}" width="640" height="512" loading="lazy">`).join('')}<div class="views" role="group" aria-label="View">${views()}</div></div><div class="tags">${j.tags.map((t) => `<span>${t}</span>`).join('')}<button type="button" data-open="${j.id}" aria-label="Shop ${j.name}"><b>Shop now</b><i aria-hidden="true">→</i></button></div></li>`;
$('#cards').innerHTML = JACKETS.map(card).join('');
$('#dropList').innerHTML = JACKETS.map((j) => `<li><button type="button" data-open="${j.id}">${j.name}</button></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a], i) => `<li><div><h3 data-s>${q}</h3><small>${pad2(i + 1)}</small></div><p>${a}</p></li>`).join('');

/* ---------- decoding text ---------- */
const GL = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%@&<>';
function decode(el, text = el.dataset.t ?? (el.dataset.t = el.textContent)) {
  if (el.dataset.t !== text) el.dataset.t = text;
  if (calm || still) { el.textContent = text; return; }
  el._tw?.kill(); const o = { p: 0 }, n = text.length;
  el._tw = gsap.to(o, { p: n + 5, duration: Math.min(1.1, .3 + n * .035), ease: 'none', onUpdate() { let s = ''; for (let i = 0; i < n; i++) s += i < o.p - 5 || text[i] === ' ' ? text[i] : i < o.p ? GL[Math.random() * GL.length | 0] : '\u00a0'; el.textContent = s; }, onComplete() { el.textContent = text; } });
}
if (!calm && !still) $$('[data-s]').forEach((el) => {
  el.dataset.t = el.textContent; const box = el.closest('a,button');
  if (box) { if (!box.ariaLabel) box.ariaLabel = box.textContent.replace(/[→▾]/g, '').trim(); box.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && decode(el)); }
  ScrollTrigger.create({ trigger: el, start: 'top 97%', onEnter: () => decode(el), onEnterBack: () => decode(el) });
});

/* ---------- smooth scroll and links ---------- */
const lenis = calm || still ? null : new Lenis({ lerp: .11 });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const go = (el) => (lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView());
const nav = $('#links'), burger = $('.burger'), drop = $('.drop'), dropB = $('.drop button');
const setNav = (on) => { nav.classList.toggle('on', on); burger.ariaExpanded = on; burger.textContent = on ? 'Close' : 'Menu'; };
const setDrop = (on) => { drop.classList.toggle('on', on); dropB.ariaExpanded = on; };
burger.onclick = () => setNav(burger.ariaExpanded !== 'true'); dropB.onclick = () => setDrop(dropB.ariaExpanded !== 'true');
drop.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && setDrop(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { setDrop(false); setNav(false); } });
document.addEventListener('click', (e) => {
  if (!e.target.closest('.drop')) setDrop(false);
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); setNav(false); go($(a.getAttribute('href'))); }
  const o = e.target.closest('[data-open]'); if (o) { setNav(false); setDrop(false); openProduct(o.dataset.open); }
  if (e.target.closest('[data-close]') || e.target.matches('dialog')) e.target.closest('dialog').close();
  const v = e.target.closest('[data-view]'); if (v) setView(v);
});
$('#viewAll').onclick = (e) => {
  $('#cards').insertAdjacentHTML('beforeend', [HERO, ...MORE].map((j, i) => card(j, i + JACKETS.length)).join('')); e.currentTarget.hidden = true;
  const fresh = $$('.card').slice(JACKETS.length); fresh[0].querySelector('.plus').focus({ preventScroll: true }); ScrollTrigger.refresh();
  if (small()) $('#cards').scrollTo({ left: fresh[0].offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); else if (lenis) lenis.scrollTo(fresh[0], { duration: 1.2, offset: -90 }); else go(fresh[0]);
  if (!calm && !still) gsap.from(fresh, { y: 50, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity' });
};
const rail = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'rail' })); let railT;
addEventListener('scroll', () => { const p = scrollY / (root.scrollHeight - innerHeight || 1); rail.style.transform = `translateY(${p * innerHeight * .85}px)`; rail.style.opacity = 1; clearTimeout(railT); railT = setTimeout(() => (rail.style.opacity = 0), 900); }, { passive: true });

/* ---------- shop ---------- */
const all = [HERO, ...JACKETS, ...MORE], find = (id) => all.find((j) => j.id === id);
const store = { get() { try { return JSON.parse(localStorage.getItem('zamhar-cart')) || []; } catch { return []; } }, set(v) { try { localStorage.setItem('zamhar-cart', JSON.stringify(v)); } catch { /* storage blocked: the cart lives for this visit */ } } };
let cart = store.get().filter((l) => find(l.id)), current = HERO;
function setView(b) { const box = b.closest('.ph,.pv'); $$('[data-view]', box).forEach((x) => (x.ariaPressed = x === b)); if (box.matches('.pv')) $('#pImg').src = `img/${current.id}-${b.dataset.view}.webp`; else $$('img', box).forEach((im, k) => im.classList.toggle('on', k == b.dataset.view)); }
$('#pSizes').innerHTML = SIZES.map((s) => `<label><input type="radio" name="size" value="${s}"${s === 'M' ? ' checked' : ''}><span>${s}</span></label>`).join('');
function openProduct(id) { current = find(id); $('#pImg').src = `img/${id}-0.webp`; $('#pImg').alt = current.name; $('#pName').textContent = current.name; $('#pPrice').textContent = money(current.price); $('#pText').textContent = current.text; $('#pViews').innerHTML = views(); $('#product').showModal(); lenis?.stop(); }
$$('dialog').forEach((d) => d.addEventListener('close', () => $$('dialog[open]').length || lenis?.start()));
$('#pForm').addEventListener('submit', (e) => { e.preventDefault(); const size = new FormData(e.target).get('size'), l = cart.find((x) => x.id === current.id && x.size === size); l ? l.n++ : cart.push({ id: current.id, size, n: 1 }); drawCart(); $('#product').close(); openCart(); });
function drawCart() {
  store.set(cart); $('#count').textContent = cart.reduce((s, l) => s + l.n, 0); $('#total').textContent = money(cart.reduce((s, l) => s + l.n * find(l.id).price, 0));
  $('#lines').innerHTML = cart.map((l, i) => { const j = find(l.id); return `<li><img src="img/${j.id}-0.webp" alt=""><div>${j.name}<small>Size ${l.size} · ${l.n} × ${money(j.price)}</small></div><button type="button" data-rm="${i}" aria-label="Remove ${j.name}">Remove</button></li>`; }).join('') || '<li style="display:block">Your cart is empty. Pick a jacket to start.</li>';
  $('#copy').hidden = !cart.length; $('#note').textContent = '';
}
function openCart() { $('#cart').showModal(); lenis?.stop(); }
$('.cartBtn').onclick = openCart; $('#lines').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (b) { cart.splice(+b.dataset.rm, 1); drawCart(); } };
$('#copy').onclick = async () => { const t = 'ZAMHAR order\n' + cart.map((l) => `${l.n} × ${find(l.id).name}, size ${l.size}`).join('\n') + `\nTotal ${$('#total').textContent}`; try { await navigator.clipboard.writeText(t); $('#note').textContent = 'Order copied. Paste it into a message to us.'; } catch { $('#note').textContent = t; } };
drawCart();

/* ---------- pointer light ---------- */
const ptr = { x: innerWidth * .22, y: innerHeight * .62, tx: innerWidth * .22, ty: innerHeight * .62, seen: false };
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; ptr.tx = e.clientX; ptr.ty = e.clientY; ptr.seen = true; }, { passive: true });

/* ---------- jacket ---------- */
const hostA = $('#hostA'), hostB = $('#hostB'), canvas = $('#jacket'), wear = $('.wear'), detailsS = $('.details'), know = $('#know');
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), clamp = gsap.utils.clamp(0, 1);
let jk = null, spin = { v: 0 }, drag = 0, vel = 0, pose = null, shown = { yaw: -.12, pitch: 0 }, t0 = performance.now();
canvas.style.pointerEvents = 'auto';
canvas.addEventListener('pointerdown', (e) => { let x = e.clientX; canvas.setPointerCapture(e.pointerId); const mv = (m) => { vel = (m.clientX - x) * .008; drag += vel; x = m.clientX; }, up = () => { canvas.removeEventListener('pointermove', mv); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); drag %= Math.PI * 2; gsap.to({ d: drag }, { d: Math.round(drag / (Math.PI * 2)) * Math.PI * 2, duration: 1.6, delay: 1.2, ease: 'power3.inOut', onUpdate() { if (!canvas.hasPointerCapture?.(e.pointerId)) drag = this.targets()[0].d; } }); }; canvas.addEventListener('pointermove', mv); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); });
$('#spin').onclick = () => gsap.fromTo(spin, { v: 0 }, { v: Math.PI * 2, duration: calm ? 0 : 3.2, ease: 'power2.inOut', onComplete: () => (spin.v = 0) });
function target() {
  const W = innerWidth, H = canvas.clientHeight || innerHeight, m = small(), sy = scrollY, k = Math.min(W / 1440 * (W > 1000 ? 1 : 1.18), H / 900 * .98);
  const inKnow = know.getBoundingClientRect().top < H; const host = inKnow ? hostB : hostA; if (canvas.parentNode !== host) host.prepend(canvas);
  if (inKnow) { canvas.style.setProperty('--cut', '78%'); return m ? { x: W * .5, y: H * .46, px: W * 1.02, yaw: -.2, pitch: .08 } : { x: W * .375, y: H * .62, px: 700 * k, yaw: -.12, pitch: .10 }; }
  const p = ease(clamp(sy / (innerHeight * .62))), q = ease(clamp((sy - innerHeight * .5) / (innerHeight * .62)));
  const end = clamp((wear.getBoundingClientRect().bottom - H) / (H * .25)); canvas.style.setProperty('--cut', mix(100, m ? 74 : 72, Math.max(q, p * .6)) + '%');
  if (m) return { x: W * .5, y: mix(H * .47, H * .50, p), px: mix(W * .86, W * 1.12, p), yaw: mix(0, -.55, q), pitch: 0, end };
  return { x: mix(W * .543, W * .475, p), y: mix(H * .437, H * .600, p) + q * H * .04, px: mix(516 * k, 700 * k, p) + q * 60 * k, yaw: mix(-.05, .66, q), pitch: mix(.07, .12, q), end };
}
function frame() {
  ptr.x += (ptr.tx - ptr.x) * .09; ptr.y += (ptr.ty - ptr.y) * .09; root.style.setProperty('--mx', ptr.x + 'px'); root.style.setProperty('--my', ptr.y + 'px');
  if (!jk) return;
  const vis = wear.getBoundingClientRect().bottom > 0 || know.getBoundingClientRect().top < innerHeight && know.getBoundingClientRect().bottom > 0; if (!vis) return;
  const g = target(); pose ??= { ...g }; const f = still ? 1 : .14; for (const a of ['x', 'y', 'px', 'yaw', 'pitch']) pose[a] += (g[a] - pose[a]) * f;
  const t = (performance.now() - t0) / 1000, sway = still || calm ? 0 : Math.sin(t * .7) * .10, nx = ptr.x / innerWidth - .5, ny = ptr.y / innerHeight - .5;
  const wx = (ptr.seen ? nx * .75 : 0) + sway; shown.yaw += (wx - shown.yaw) * .1; shown.pitch += (ny * .12 - shown.pitch) * .1;
  jk.draw({ ...pose, yaw: pose.yaw + shown.yaw + drag + spin.v, pitch: pose.pitch + shown.pitch, light: nx * .9 + sway * .8 + pose.yaw * -.7 });
  const r = Math.min(innerWidth / 1440, innerHeight / 900); root.style.setProperty('--k', small() ? .62 : r * 1.04);
  root.style.setProperty('--tx', 50 + nx * 100 / 1 + '%'); root.style.setProperty('--ty', 50 + ny * 70 + '%');
}
/* ---------- fabric stack ---------- */
const stack = $('.stack'), imgs = $$('.stack img').slice(1).reverse(), ghost = $('.ghost'), call = $('#call'), wire = $('.wire path'), dot = $('.wire rect'), tech = $('.tech');
const GAP = [-.232, -.073, .098, .232]; let on = -1; const w = { x: 0, y: 0, box: 0, lift: [0, 0, 0, 0] };
function setLayer(i, now) {
  if (i === on) return; on = i; const [ic, h, p] = LAYERS[i], el = [$('small', call), $('h3', call), $('p', call)], sk = now || calm || still;
  $('.ic', call).innerHTML = ICON[ic]; el[0].textContent = pad2(i + 1); el[2].textContent = p; sk ? (el[1].textContent = h) : decode(el[1], h);
  if (!sk) gsap.fromTo([el[2], $('.ic', call)], { opacity: 0 }, { opacity: 1, duration: .5 });
  const a = LAYERS[i][3], s = stack.getBoundingClientRect(), pin = $('.pin').getBoundingClientRect(), H = s.height, d = sk ? 0 : .6;
  const lift = [0, 1, 2, 3].map((k) => (k < a ? -.035 : k > a ? .035 : 0)); gsap.to(w.lift, { 0: lift[0], 1: lift[1], 2: lift[2], 3: lift[3], duration: d, ease: 'power3.out' });
  const x = s.left - pin.left + LAYERS[i][4] * s.width, y = s.top - pin.top + (LAYERS[i][5] + GAP[a] * .72) * H; let box = Math.max(pin.height * .11, y - (i > 3 ? -30 : 78)); box = Math.min(box, pin.height - 150);
  gsap.to(w, { x, y, box, duration: d, ease: 'power3.out', overwrite: 'auto' });
}
function drawStack(t) {
  const r = tech.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const p = clamp(-r.top / (r.height - innerHeight)), H = stack.clientHeight, inn = ease(clamp(1 - r.top / innerHeight)); setLayer(Math.min(4, p * 5 | 0));
  imgs.forEach((im, k) => { const bob = calm || still ? 0 : Math.sin(t * .9 + k * .7) * .006; im.style.transform = `translateY(${(GAP[k] * mix(.35, 1, inn) + w.lift[k] + bob) * H}px)`; }); ghost.style.transform = `translateY(${.42 * H}px)`;
  call.style.transform = `translateY(${w.box}px)`; const m = small(), bx = call.offsetLeft, by = m ? call.offsetTop : w.box + (w.box > w.y ? 0 : call.offsetHeight * .62);
  dot.setAttribute('x', w.x - 4.500); dot.setAttribute('y', w.y - 4.500); wire.setAttribute('d', `M${w.x} ${w.y}L${m ? w.x : bx} ${by}`);
}
gsap.ticker.add((t) => { frame(); drawStack(t); });
addEventListener('resize', () => { const i = on; on = -1; if (i >= 0) setLayer(i, true); });

/* ---------- entrances ---------- */
if (!calm && !still) {
  gsap.from('.card', { y: 60, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#cards', start: 'top 88%' }, clearProps: 'transform,opacity' });
  gsap.from('.feats li', { x: 40, opacity: 0, stagger: .07, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#feats', start: 'top 92%' }, clearProps: 'transform,opacity' });
  gsap.from('.thorns', { opacity: 0, scale: .92, duration: 1.6, ease: 'power2.out' }); gsap.from('.badge,.buy', { opacity: 0, y: 14, duration: .9, delay: .5, stagger: .1 });
  gsap.from(canvas, { opacity: 0, duration: 1.2, delay: .1 });
}
const lite = innerWidth < 900 || location.search.includes('lite');
try { jk = await createJacket(canvas, { lite }); } catch (e) { console.warn('3D jacket unavailable, showing a picture', e); const im = new Image(); im.src = 'img/shadow-0.webp'; im.alt = canvas.ariaLabel || ''; im.style.cssText = 'position:absolute;inset:8% 0 auto;margin:auto;height:70%;object-fit:contain'; hostA.append(im); canvas.hidden = true; }
window.zamhar = { ready: true };
