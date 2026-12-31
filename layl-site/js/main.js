import { TRACK, INTRO, JUMP, PICK, SCENES, SPLIT, WORDS, STILLS, HALO } from './score.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body, clamp = (v) => Math.max(0, Math.min(1, v));
const STORE = '#store';     // the shop's product address goes here; every bottle can have its own `url` below
const BOTTLES = [{ n: 'سهر (مثال)' }, { n: 'ضفاف (مثال)' }, { n: 'عنبر الليل (مثال)', d: 'عنبر دافئ وخشب ناعم وظلّ من الفانيلا.' }, { n: 'مخمل (مثال)' }, { n: 'نجمة الفجر (مثال)' }], PRICE = '٤٢٠ ر.س (مثال)';   // right to left
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = innerWidth <= 950 && (Math.min(innerWidth, innerHeight) <= 600 || matchMedia('(pointer: coarse)').matches), still = () => B.classList.contains('still');
let S = null, lenis = null, frozen = null, last = 0, clock = 0, cap = small ? 1.5 : 1.75, slow = .016, seen = 0, scene = -1, pick = 2, aim = 0; const st = { s: 0, base: 0 };

/* ---------- bottles and the order card ---------- */
const row = $('#row'); row.innerHTML = BOTTLES.map((b, i) => `<button type="button" data-i="${i}" aria-label="اختر عطر ${b.n}" aria-pressed="${i === 2}"></button>`).join(''); const RB = $$('button', row);
function text() { const b = BOTTLES[pick]; $('#name').textContent = b.n; $('#desc').textContent = b.d || ''; $('#desc').style.minHeight = $('#desc').style.minHeight || ''; $('#price').textContent = b.price || PRICE; $('#buy').href = b.url || STORE; RB.forEach((x, i) => x.setAttribute('aria-pressed', i === pick)); }
function choose(i) { i = (i + 5) % 5; if (i === pick) return; const d = $('#desc'); if (!d.style.minHeight) d.style.minHeight = `${d.offsetHeight}px`; pick = i; const D = calm.matches ? 0 : PICK.s;
  if (S) { S.pick = i; S.w.forEach((_, k) => { const o = { v: S.w[k] }; G.to(o, { v: k === i ? 1 : 0, duration: D, ease: PICK.ease, onUpdate: () => { if ((k === i) === (k === pick)) S.w[k] = o.v; } }); }); }
  G.killTweensOf('#swap'); G.to('#swap', { opacity: 0, duration: D * .35, onComplete: () => { text(); G.to('#swap', { opacity: 1, duration: D * .5 }); } }); }
RB.forEach((b) => { b.onclick = () => choose(+b.dataset.i); }); $('#more').onclick = () => choose(pick + 1); text();

/* ---------- words follow the score ---------- */
{ const h = $('.s3 h2'); h.innerHTML = h.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); }
const E3 = G.parseEase('expo.out'), EB = G.parseEase('power3.out'), W = $$('[data-w]').map((e) => ({ e, k: e.dataset.w, ...WORDS[e.dataset.w], sp: $$('span', e), o: '' }));
function words(p) {
  for (const w of W) { const [a, b, c, d] = w.t, i = clamp((p - a) / (b - a)), o = 1 - clamp((p - c) / (d - c)), v = (w.k === 'card' ? EB : E3)(i), op = (w.words ? (i > 0 ? 1 : 0) : Math.min(1, v)) * o, key = op.toFixed(3) + v.toFixed(3); if (key === w.o) continue; w.o = key;
    w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden';
    if (w.words) w.sp.forEach((s, n) => { const q = E3(clamp(i * 2 - n / w.sp.length)); s.style.opacity = q; s.style.transform = `translateX(${(1 - q) * 26}px)`; }); else w.e.style.transform = `translate(${(w.x || 0) * (1 - v)}px, ${((w.y || 0) * (1 - v) - (1 - o) * 12).toFixed(2)}px)`; }
  $('#shade').style.opacity = clamp((p - 26) / 5) * (1 - clamp((p - 42) / 5)); const h = clamp((p - HALO[0]) / (HALO[1] - HALO[0])); $('#buy').style.setProperty('--halo', Math.sin(h * Math.PI).toFixed(3));
  const n = SPLIT.filter((x) => p >= x).length; if (n !== scene) { scene = n; dots(n); } B.classList.toggle('at4', p > 91);
  if (S && p > 91) RB.forEach((b, i) => { const q = S.boxes[i], w = innerWidth, sh = $('.stage').clientHeight, bw = Math.max(44, (q[2] - q[0]) * w), k = `${bw | 0}|${(q[3] - q[1]) * sh | 0}`; if (b.k !== k) { b.k = k; b.style.width = `${bw}px`; b.style.height = `${(q[3] - q[1]) * sh}px`; } b.style.transform = `translate(${(q[0] + q[2]) / 2 * w - bw / 2}px, ${q[1] * sh}px)`; });
}
const DB = $$('.dots button'), dots = (n) => DB.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
/* ---------- moving about ---------- */
const track = () => $('#top').offsetHeight - innerHeight, P = () => st.base + (100 - st.base) * st.s / 100;
function go(n) { if (still()) { $$('.s')[n].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); return; } const s = n ? (SCENES[n] - INTRO.to) / (100 - INTRO.to) : 0; lenis.scrollTo(s * track(), { duration: JUMP, easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), force: true }); }
DB.forEach((b, i) => { b.onclick = () => go(i); });
$('.skip').onclick = (e) => { e.preventDefault(); go(3); setTimeout(() => $('#order').focus({ preventScroll: true }), still() ? 0 : JUMP * 1000 + 100); };
addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || !(B.classList.contains('at4') || still() && scene === 3)) return; e.preventDefault(); choose(pick + d); if (document.activeElement?.closest?.('#row')) RB[pick].focus({ preventScroll: true }); });
/* ---------- the film ---------- */
const size = () => { const c = $('.stage'); S.resize(c.clientWidth, c.clientHeight, Math.min(devicePixelRatio || 1, cap)); };
function frame(dt) { clock += dt; const p = frozen ?? P(); if (S) { S.nudge += (aim - S.nudge) * (1 - Math.exp(-dt * 4)); S.draw(p, clock); } words(p); }
function film() {
  $('#top').style.height = `${TRACK}vh`; G.registerPlugin(ScrollTrigger); history.scrollRestoration = 'manual'; lenis = new Lenis({ lerp: .09 }); lenis.on('scroll', ScrollTrigger.update); G.ticker.lagSmoothing(0);
  G.to(st, { s: 100, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: 1 } }); size();
  let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120 && small) return; w = innerWidth; h = innerHeight; size(); });
  const open = G.to(st, { base: INTRO.to, duration: INTRO.s, ease: 'none', delay: .3 }); let quick = false;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') aim = (e.clientX / innerWidth - .5) * 3; }, { passive: true });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (!quick && scrollY > 8 && st.base < INTRO.to) { quick = true; open.kill(); G.to(st, { base: INTRO.to, duration: INTRO.hurry, ease: 'sine.out' }); } if (document.hidden) { last = t; return; } const raw = t - last; last = t; if (frozen == null) frame(Math.min(.05, raw || .016));
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 150 && slow > .030 && cap > .8) { cap = Math.max(.75, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size(); } } });
}
/* ---------- a page that simply scrolls ---------- */
function stacked() { const L = $$('.s'), f = () => { const n = Math.max(0, L.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .5)); if (n !== scene) { scene = n; dots(n); } }; addEventListener('scroll', f, { passive: true }); f(); const io = new IntersectionObserver((X) => X.forEach((e) => e.isIntersecting && e.target.classList.add('on')), { threshold: .1 }); $$('.pic').forEach((e) => io.observe(e)); }
function stills() { B.classList.add('still'); const put = (only) => $$('.pic').forEach((el, i) => { if (only != null && i !== only) return; const w = Math.max(200, el.clientWidth), h = Math.max(200, el.clientHeight), d = Math.min(devicePixelRatio || 1, 1.5), c = document.createElement('canvas'); S.resize(w, h, d); S.solo = true; S.draw(STILLS[i], 4); c.width = w * d; c.height = h * d; c.getContext('2d').drawImage(S.r.domElement, 0, 0); el.replaceChildren(c); }); put(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(put, 200); }); const old = choose; void old; new MutationObserver(() => put(3)).observe($('#name'), { childList: true }); }
function drawn() { B.classList.add('still'); $('.pic').innerHTML = '<img src="media/bottle.webp" width="1000" height="1200" alt="قارورة عطر من الكريستال المقطّع فيها سائل عنبري">'; }
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })();
  if (ok) try { const { makeStage } = await import('./stage.js'); S = makeStage($('#gl'), small); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) { drawn(); stacked(); } else if (calm.matches) { stills(); stacked(); } else film();
  window.layl = { st, S, go, P, choose, get pick() { return pick; }, set(p, t = 4) { frozen = p; clock = t; frame(0); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
