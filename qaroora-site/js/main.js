import { TRACK, INTRO, JUMP, SCENES, SPLIT, WORDS, STILLS } from './score.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body;
const PHONE_NUMBER = '0000000000';   // the shop's WhatsApp number goes here, with the country code and no plus
const SIZES = [{ n: '٣٠ مل', p: '٣٢٠ ر.س', k: .9 }, { n: '٥٠ مل', p: '٤٩٠ ر.س', k: 1 }, { n: '١٠٠ مل', p: '٧٨٠ ر.س', k: 1.12 }], DIGIT = ['١', '٢', '٣', '٤'];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v) => Math.max(0, Math.min(1, v)), st = { p: 0, light: 0, scale: 1 };
const small = innerWidth <= 950 && (Math.min(innerWidth, innerHeight) <= 600 || matchMedia('(pointer: coarse)').matches);   // a phone, upright or on its side; a short laptop window is not one
let S = null, lenis = null, trig = null, frozen = null, last = 0, clock = 0, drag = null, idle = 0, vel = 0, cap = small ? 1.5 : 1.75, slow = 0, seen = 0, scene = -1, size = 1;

/* ---------- sizes and the order ---------- */
const link = () => { $('#buy').href = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(`السلام عليكم، أبغى أطلب العطر بحجم ${SIZES[size].n}.`)}`; }; link();
$$('[name=size]').forEach((r) => r.addEventListener('change', () => { size = +r.value; link(); const b = $('#price'), D = calm.matches ? .01 : .6; G.to(st, { scale: SIZES[size].k, duration: D, ease: 'power2.inOut', overwrite: 'auto' }); G.killTweensOf(b); G.to(b, { opacity: 0, duration: .16, onComplete: () => { b.textContent = SIZES[size].p; G.to(b, { opacity: 1, duration: .3 }); } }); }));
$('form').addEventListener('submit', (e) => e.preventDefault());

/* ---------- words follow the score ---------- */
const E3 = G.parseEase('power3.out'), E2 = G.parseEase('power2.out'), W = $$('[data-w]').map((e) => ({ e, k: e.dataset.w, ...WORDS[e.dataset.w], rule: $('i', e.closest('li') || document.createElement('b')), o: -1 }));
function words(p) {
  const tall = S?.tall, ph = innerHeight;
  for (const w of W) { const [a, b, c, d] = w.t, i = clamp((p - a) / (b - a)), o = 1 - clamp((p - c) / (d - c)), v = w.wipe ? E2(i) : E3(i), op = (w.wipe ? Math.min(1, i * 6) : Math.min(1, v * 1.05)) * o * (w.k === 'hint' ? st.light : 1);
    const slab = !tall && w.k[0] === 'l' && w.k.length === 2 ? S.bounds.slabs[3 - +w.k[1]] * ph : 0, key = op.toFixed(3) + v.toFixed(3) + slab.toFixed(1); if (key === w.o) continue; w.o = key;
    w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden'; const pan = w.k === 'panel' && !tall ? 'translateY(-50%) ' : ''; w.e.style.transform = `${pan}translate(${(w.x || 0) * (1 - v)}px, ${(slab + (w.y || 0) * (1 - v) - (1 - o) * 10).toFixed(2)}px)`;
    if (w.wipe) w.e.style.clipPath = `inset(-20% -2% -20% ${((1 - v) * 102 - 2).toFixed(2)}%)`; if (w.rule) w.rule.style.transform = `scaleX(${v})`; }
  $('#bar').style.transform = `scaleY(${p / 100})`; const n = SPLIT.filter((x) => p >= x).length; if (n !== scene) { scene = n; $('#num').textContent = DIGIT[n]; $('#count').setAttribute('aria-label', `المشهد ${DIGIT[n]} من ٤. ${n < 3 ? 'انتقل للمشهد التالي' : 'ارجع للبداية'}`); B.classList.toggle('at4', n === 3); }
}
/* ---------- moving between scenes ---------- */
const track = () => $('#top').offsetHeight - innerHeight;
function go(i) { const n = Math.max(0, Math.min(3, i)); if (B.classList.contains('still')) { $$('.s')[n].scrollIntoView(); return; } lenis.scrollTo(SCENES[n] / 100 * track(), { duration: JUMP, easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), force: true }); }
$('#count').onclick = () => { if (B.classList.contains('still')) { const y = $$('.s').findIndex((s) => s.getBoundingClientRect().top > 80); go(y < 0 ? 0 : y); } else scene === 3 ? lenis.scrollTo(0, { duration: JUMP }) : go(scene === 0 && st.p < 9 ? 0 : scene + 1); };
$('.word').onclick = (e) => { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: JUMP }) : scrollTo(0, 0); };
$('.skip').onclick = (e) => { e.preventDefault(); go(3); setTimeout(() => $('#order').focus({ preventScroll: true }), lenis ? 1500 : 0); };
addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || !lenis) return; const d = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[e.key]; if (!d) return; e.preventDefault(); const to = d > 0 ? SCENES.findIndex((x) => x > st.p + 2) : SCENES.findLastIndex((x) => x < st.p - 2); if (to < 0) lenis.scrollTo(d > 0 ? track() : 0, { duration: JUMP }); else go(to); });
/* ---------- turning the bottle by hand, in the last scene ---------- */
const grab = $('#grab');
grab.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, v: 0 }; grab.setPointerCapture(e.pointerId); });
grab.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; S.spin += dx * .45; drag.v = dx * .45 * 60; });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => grab.addEventListener(n, () => { if (!drag) return; vel = Math.max(-260, Math.min(260, drag.v)); drag = null; }));

function size3d() { const c = $('.stage'), d = Math.min(devicePixelRatio || 1, cap); S.resize(c.clientWidth, c.clientHeight, d); }
function frame(now, dt) {
  clock += dt; const p = frozen ?? st.p, on = clamp((p - 90) / 3); if (S) {
    if (!drag) { vel += (6 * on - vel) * (1 - Math.exp(-dt * 3.2)); S.spin += vel * dt; if (on < 1) { const home = Math.round(S.spin / 360) * 360; S.spin += (home - S.spin) * (1 - Math.exp(-dt * 5 * (1 - on))); } }
    S.scale = 1 + (st.scale - 1) * clamp((p - 82) / 6); S.draw(p, clock, st.light); }
  words(p);
}
/* ---------- the film ---------- */
function film() {
  $('#top').style.height = `${small || innerWidth <= 900 ? TRACK.phone : TRACK.wide}vh`; G.registerPlugin(ScrollTrigger); history.scrollRestoration = 'manual';
  lenis = new Lenis({ lerp: .08 }); lenis.on('scroll', ScrollTrigger.update); G.ticker.lagSmoothing(0);
  trig = G.to(st, { p: 100, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: 1.2 } }); size3d();
  let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120 && small) return; w = innerWidth; h = innerHeight; size3d(); });
  G.to(st, { light: 1, duration: INTRO.beam, delay: .25, ease: INTRO.ease });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (document.hidden) { last = t; return; } const dt = Math.min(.05, t - last || .016), raw = t - last; last = t; if (frozen == null) frame(t, dt);
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 160 && slow > .030 && cap > .8) { cap = Math.max(.75, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size3d(); } } });
}
/* ---------- the counter while the page is a plain stack ---------- */
function stacked() { const L = $$('.s'), f = () => { const n = Math.max(0, L.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .5)); $('#num').textContent = DIGIT[n]; $('#count').setAttribute('aria-label', `المشهد ${DIGIT[n]} من ٤. ${n < 3 ? 'انتقل للمشهد التالي' : 'ارجع للبداية'}`); $('#bar').style.transform = `scaleY(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; }; addEventListener('scroll', f, { passive: true }); f(); }
/* ---------- four stills for reduced motion ---------- */
function stills() {
  B.classList.add('still'); const put = () => $$('.pic').forEach((el, i) => { const w = Math.max(200, el.clientWidth), h = Math.max(200, el.clientHeight), d = Math.min(devicePixelRatio || 1, 1.5), c = document.createElement('canvas'); S.resize(w, h, d); S.spin = 0; S.scale = 1; S.draw(STILLS[i], 4 + i, 1, true); c.width = w * d; c.height = h * d; c.getContext('2d').drawImage(S.r.domElement, 0, 0); el.replaceChildren(c); });
  put(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(put, 200); }); const io = new IntersectionObserver((L) => L.forEach((e) => e.isIntersecting && e.target.classList.add('on')), { threshold: .15 }); $$('.pic').forEach((e) => io.observe(e));
}
/* ---------- no WebGL: a drawn bottle ---------- */
function drawn() {
  B.classList.add('still'); $('#nogl').hidden = false; setTimeout(() => { $('#nogl').hidden = true; }, 6000);
  const F = [['20,96 58,84 58,300 20,288', .32], ['58,84 142,84 142,300 58,300', .72], ['142,84 180,96 180,288 142,300', .22], ['58,84 142,84 124,74 76,74', .9], ['20,96 58,84 76,74', .5], ['180,96 142,84 124,74', .4]];
  const body = (a, b, dy, apart) => `<g transform="translate(0 ${dy})" clip-path="url(#c${a})">${F.map(([p, o]) => `<polygon points="${p}" fill="url(#g)" opacity="${o}"/><polygon points="${p}" fill="none" stroke="#f2e6d0" stroke-opacity=".5" stroke-width=".8"/>`).join('')}${apart ? `<path d="M20 ${a}H180M20 ${b}H180" stroke="#f2e6d0" stroke-opacity=".6"/>` : ''}</g>`;
  const cut = [[74, 150], [150, 226], [226, 301]], top = '<g><rect x="84" y="58" width="32" height="16" fill="#c8963e"/><polygon points="68,4 132,4 136,10 136,58 64,58 64,10" fill="url(#m)"/><path d="M84 4V58M116 4V58" stroke="#f2e6d0" stroke-opacity=".5"/></g>';
  $$('.pic').forEach((el, i) => { const s = i === 1 ? 34 : 0; el.innerHTML = `<svg viewBox="-60 ${-20 - s} 320 ${350 + s * 2}" role="img" aria-label="قارورة عطر من الكريستال" style="background:radial-gradient(ellipse at 50% 55%,#c8963e33,transparent 60%)"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2e6d0"/><stop offset=".35" stop-color="#c8963e"/><stop offset="1" stop-color="#5a3a12"/></linearGradient><linearGradient id="m"><stop offset="0" stop-color="#7a5620"/><stop offset=".4" stop-color="#f2e6d0"/><stop offset="1" stop-color="#8a6226"/></linearGradient>${cut.map(([a, b]) => `<clipPath id="c${a}"><rect x="0" y="${a}" width="200" height="${b - a}"/></clipPath>`).join('')}</defs><g transform="translate(0 ${-s})">${top}</g>${cut.map(([a, b], k) => body(a, b, (k - 1) * s, i === 1)).join('')}</svg>`; el.classList.add('on'); });
}
/* ---------- start ---------- */
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })(); if (ok) try { const { makeStage } = await import('./stage.js'); S = makeStage($('#gl'), small); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) { drawn(); stacked(); } else if (calm.matches) { stills(); stacked(); } else film();
  window.qaroora = { st, S, go, words, set(p, t = 4, l = 1) { frozen = p; st.light = l; clock = t; if (p < 90) S.spin = 0; frame(0, 0); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
