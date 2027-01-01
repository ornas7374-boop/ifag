/* The page: words that follow the score, the row of burgers, the order, and scrolling. */
import { TRACK, SCRUB, INTRO, WORDS, PILL, ROWS, JUMP, STILLS, SPLIT, ROW } from './score.js';
import { NAME, WHATSAPP, DELIVERY, BURGERS, STORY, BRANCH } from './config.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body, clamp = (v) => Math.max(0, Math.min(1, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, few = Math.min(innerWidth, innerHeight) < 620 && matchMedia('(pointer: coarse)').matches || innerWidth < 600;
let S = null, lenis = null, at = 0, frozen = null, clock = 0, last = 0, cap = few ? 1.5 : 1.75, scene = -1; const st = { p: 0 }, P = () => frozen ?? st.p, flatPage = () => B.classList.contains('flat');
$$('[data-name]').forEach((e) => { e.textContent = NAME; }); $('#story').textContent = STORY; $('#bt').textContent = BRANCH.title; $('#place').textContent = BRANCH.place; $('#hours').textContent = BRANCH.hours;
/* ---------- the row of four: arrows, keys, drag and swipe share one choice ---------- */
const say = () => { const b = BURGERS[at]; $('#bname').textContent = b.name; $('#line').textContent = b.line; $('#bprice').textContent = b.price; $('#inbag').textContent = b.name; note(''); };
$('#all').innerHTML = BURGERS.map((b, i) => `<li><span class="h3">${b.name}</span><span class="muted">${b.line}<br>${b.price}</span><button class="button second" type="button" data-i="${i}" aria-label="اختر ${b.name}">اختر هذا</button></li>`).join('');
let goal = 0; function shift(d) { goal += d; at = ((goal % 4) + 4) % 4; say(); if (!S) return; if (calm) { S.row = goal; paint(); return; } G.to(S, { row: goal, duration: ROW.secs, ease: ROW.ease, overwrite: 'auto' }); }
$('#next').onclick = () => shift(1); $('#prev').onclick = () => shift(-1); $('#take').onclick = () => go('order'); $$('#all button').forEach((b) => { b.onclick = () => { at = +b.dataset.i; say(); go('order'); }; });
const inRow = () => S && !flatPage() && P() > 74 && P() < 86.5;
addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || !inRow() || menu.open) return; e.preventDefault(); shift(d); });
{ let x0 = null, y0 = 0; const g = $('#gl'), end = (x, y) => { if (x0 == null) return; const dx = x - x0, dy = y - y0; x0 = null; if (inRow() && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) shift(dx > 0 ? 1 : -1); else if (inRow() && Math.abs(dx) < 8 && Math.abs(dy) < 8) { const c = (S.tall ? .5 : .327) * innerWidth, k = innerWidth * (S.tall ? .33 : .135); if (Math.abs(x - c) > k && Math.abs(x - c) < k * 2.2) shift(x < c ? 1 : -1); } };
  g.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); g.addEventListener('touchend', (e) => end(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: true }); g.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; y0 = e.clientY; } }); addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(e.clientX, e.clientY); }); }
/* ---------- the order ---------- */
function note(t) { $$('[data-note]').forEach((e) => { e.textContent = t; }); }
function order() { const b = BURGERS[at]; if (WHATSAPP) open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`السلام عليكم، أبغى أطلب: ${b.name} (${b.price})`)}`, '_blank', 'noopener'); else if (DELIVERY) open(DELIVERY, '_blank', 'noopener'); else { note('رابط الطلب ينضاف قريبًا'); return false; } return true; }
/* ---------- words follow the score ---------- */
const W = $$('.s').map((e) => ({ e, t: WORDS[e.dataset.s] || WORDS[7], n: +e.dataset.s, k: '' })), EO = G.parseEase('power3.out'), shade = $('.shade'), pill = $('.pill'), rows = $$('#layers li'), KEYS = ['top', 'cheese', 'patty', 'lettuce', 'bottom']; let hover = -1;
function words(p) {
  const on = {}; for (const w of W) { const [a, b, c, d] = w.t, i = calm ? (p >= a && p < d ? 1 : 0) : w.n === 1 && S && !calm ? S.text : EO(clamp((p - a) / (b - a))), o = calm ? 1 : 1 - clamp((p - c) / (d - c)), op = i * o, k = op.toFixed(3); on[w.n] = op; if (k === w.k) continue; w.k = k; w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden'; w.e.classList.toggle('on', op > .5); const card = w.n > 2 && w.n < 7 && !S?.tall; w.e.style.transform = calm ? '' : card ? `translateX(${((1 - i) * 40).toFixed(2)}px)` : `translateY(${((1 - i) * 16 - (1 - o) * 10).toFixed(2)}px)`; }
  shade.style.opacity = S?.tall ? Math.max(on[1], on[2], on[7]) : Math.max(on[1] * .8, on[2], on[7] * .75); pill.classList.toggle('off', p < PILL[0] || p > PILL[1]);
  const k = p < ROWS[0] ? -1 : Math.min(3, Math.floor((p - ROWS[0]) / (ROWS[1] - 2 - ROWS[0]) * 4)), hot = hover >= 0 ? hover : k; rows.forEach((e, i) => e.classList.toggle('hot', calm || hot < 0 || i === hot)); if (S) KEYS.forEach((_, i) => { const aim = hover === i ? 1 : 0; S.lift[i] += (aim - S.lift[i]) * .14; });
}
rows.forEach((e, i) => { e.addEventListener('pointerenter', (v) => { if (v.pointerType === 'mouse') hover = i; }); e.addEventListener('pointerleave', () => { hover = -1; }); });
/* ---------- going to a place ---------- */
const room = () => $('#track').offsetHeight - $('.stage').clientHeight;
function go(k) { if (flatPage()) { $(k === 'start' ? '#top' : `#${k}`).scrollIntoView(); return; } const y = JUMP[k] / 100 * room(); if (calm) scrollTo(0, y); else lenis.scrollTo(y, { duration: JUMP.seconds, easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), force: true }); }
const menu = $('#menu'), shut = (f) => { if (menu.open) { menu.addEventListener('close', () => setTimeout(f, 0), { once: true }); menu.close(); } else f(); }; $('#menuB').onclick = () => { menu.showModal(); lenis?.stop(); }; $('#menuX').onclick = () => menu.close(); menu.onclose = () => lenis?.start(); menu.onclick = (e) => { if (e.target === menu) menu.close(); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'), o = e.target.closest('[data-order]'); if (a) { e.preventDefault(); shut(() => go(a.dataset.go)); } if (o) shut(() => { if (!order() && !o.closest('.s')) go('order'); }); });
$$('[data-order]').forEach((b) => { b.addEventListener('pointerenter', () => { if (S) G.to(S, { hot: 1, duration: .25 }); }); b.addEventListener('pointerleave', () => { if (S) G.to(S, { hot: 0, duration: .4 }); }); });
/* ---------- the film ---------- */
const size = () => { const c = $('.stage'); S.resize(c.clientWidth, c.clientHeight, Math.min(devicePixelRatio || 1, cap)); };
const onSize = (f) => { let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130 && few) return; w = innerWidth; h = innerHeight; f(); }); };
let slow = .016, seen = 0, aimX = 0, aimY = 0;
function frame(dt) { clock += dt; const p = P(), k = 1 - Math.exp(-dt * 5); S.ptr[0] += (aimX - S.ptr[0]) * k; S.ptr[1] += (aimY - S.ptr[1]) * k; if (p > 74 && p < 89) S.spin += dt * 6.2832 / ROW.spin; else if (p <= 71 || p >= 91) S.spin = 0; else S.spin *= 1; S.draw(p, clock); words(p); }
function film() {
  $('#track').style.height = `${TRACK[S.tall || innerWidth < 760 ? 1 : 0]}vh`; G.registerPlugin(window.ScrollTrigger); history.scrollRestoration = 'manual'; lenis = new window.Lenis({ lerp: .1 }); lenis.on('scroll', () => { window.ScrollTrigger.update(); if (S.drift === 1 && scrollY > 4) G.to(S, { drift: 0, duration: .8 }); }); G.ticker.lagSmoothing(0);
  G.to(st, { p: 100, ease: 'none', scrollTrigger: { trigger: '#track', start: 'top top', end: 'bottom bottom', scrub: SCRUB } }); size(); onSize(size); G.to(S, { intro: 1, duration: INTRO.sign, ease: 'none' }); G.to(S, { text: 1, duration: INTRO.text, delay: INTRO.sign, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; S.ptr.on = true; aimX = e.clientX / innerWidth * 2 - 1; aimY = e.clientY / innerHeight * 2 - 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { aimX = aimY = 0; S.ptr.on = false; });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (document.hidden) { last = t; return; } const raw = t - last; last = t; if (frozen == null) frame(Math.min(.05, raw || .016));
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 140 && slow > .030 && cap > .7) { cap = Math.max(.65, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size(); } } });
}
/* reduced motion: one still view per scene, changed with a fade */
function paint() { const p = STILLS[Math.max(0, scene)]; S.draw(p, 6); words(p); }
function stills() { B.classList.add('still'); S.calm = true; S.intro = S.text = 1; size(); const f = () => { const p = scrollY / room() * 100, n = SPLIT.filter((x) => p >= x).length; st.p = STILLS[n]; if (n === scene) return; const first = scene < 0; scene = n; if (first) { paint(); return; } const c = $('#gl'); c.style.opacity = 0; setTimeout(() => { paint(); c.style.opacity = 1; }, 160); }; $('#track').style.height = `${TRACK[1]}vh`; addEventListener('scroll', f, { passive: true }); f(); onSize(() => { size(); paint(); }); }
say();
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })();
  if (ok) try { const { makeStage } = await import('./stage.js'); S = await makeStage($('#gl'), few); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) B.classList.add('flat'); else if (calm) stills(); else film(); if (location.hash && ok) { const k = location.hash.slice(1); if (JUMP[k] != null && k !== 'seconds') setTimeout(() => go(k), 60); }
  window.bab = { st, go, shift, get S() { return S; }, get at() { return at; }, set(p, t = 6.2) { frozen = p; S.draw(p, t); words(p); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
