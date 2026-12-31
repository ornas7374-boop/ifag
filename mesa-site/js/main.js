import { OPEN, TRACKS, ON, HAND, STILL, read } from './timing.js';
const { gsap, ScrollTrigger, Lenis } = window; gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const T = { sky: $$('.sky'), letter: $$('.word i'), house: $$('.house'), lamps: $$('.hero .lamps'), enter: $$('.hero .enter'), bar: $$('.bar') };
const wins = $$('.win'), ctaH = $('.cta h2');

// ---- the way down
const lenis = calm ? null : new Lenis({ lerp: HAND.scroll.lerp, anchors: false });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const go = el => { const h = el; lenis ? lenis.scrollTo(h, { duration: HAND.scroll.jump, force: true }) : h.scrollIntoView(); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); a.closest('dialog') && shut(a.closest('dialog')); go(t); });

// ---- the opening
if (calm) {
  gsap.set(T.letter.concat(T.house, T.lamps, T.enter, T.sky), { opacity: 1 }); gsap.fromTo('.hero', { opacity: 0 }, { opacity: 1, duration: STILL });
  $$('main > section:not(.hero)').forEach(s => gsap.fromTo(s, { opacity: 0 }, { opacity: 1, duration: STILL, scrollTrigger: { trigger: s, start: 'top 85%' } }));
} else {
  const film = gsap.timeline({ paused: true });
  for (const [k, from, to, a, b, ease, st = 0] of OPEN) { const els = T[k], d = Math.max(.1, b - a - st * (els.length - 1)); film.fromTo(els, from, { ...to, duration: d, ease, stagger: st }, a); }
  const waits = [document.fonts.ready, ...$$('.sky img, .house .off img').map(i => i.decode().catch(() => {}))];
  Promise.race([Promise.all(waits), new Promise(r => setTimeout(r, 5000))]).then(() => film.play());
  window.film = film;
}

// ---- what follows the scroll
if (!calm) {
  const by = { hero: $('#hero'), houses: $('#houses'), living: $('#living'), steps: $('#steps') };
  const put = {
    skyY: v => gsap.set('.skyP', { y: v }), wordY: v => gsap.set('.wordP', { y: v }), houseY: v => gsap.set('.houseP', { y: v }),
    night: v => { $('#night').style.opacity = v; }, ghostX: v => gsap.set('.ghost', { xPercent: v }), listRot: v => gsap.set('.list', { rotationY: v }),
    line: v => gsap.set('.line', { scaleY: v }),
  };
  for (const [k, t] of Object.entries(TRACKS)) { const f = s => put[k](read(t.keys, s.progress)); ScrollTrigger.create({ trigger: by[t.of], start: t.range[0], end: t.range[1], onUpdate: f, onRefresh: f }); }
  // the line reaches each thumbnail
  const line = TRACKS.line, thumbs = $$('.thumb'); gsap.set(thumbs, { scale: ON.thumb.from, opacity: 0 }); const lit = new Set();
  ScrollTrigger.create({ trigger: by.steps, start: line.range[0], end: line.range[1], onUpdate: s => thumbs.forEach((b, i) => { if (!lit.has(i) && read(line.keys, s.progress) >= (i + .5) / thumbs.length - .02) { lit.add(i); gsap.to(b, { scale: 1, opacity: 1, duration: ON.thumb.dur, ease: ON.thumb.ease }); } }) });
  // numbers
  ScrollTrigger.create({ trigger: '.stats', start: ON.count.start, once: true, onEnter: () => $$('[data-n]').forEach(e => { const o = { v: 0 }; gsap.to(o, { v: +e.dataset.n, duration: ON.count.dur, ease: ON.count.ease, onUpdate: () => { e.textContent = Math.round(o.v); } }); }) });
  gsap.set('.sbar', { scaleX: 0 }); ScrollTrigger.create({ trigger: '.stage', start: ON.bars.start, once: true, onEnter: () => $$('.sbar').forEach(b => gsap.to(b, { scaleX: +b.dataset.to, duration: ON.bars.dur, ease: ON.bars.ease })) });
  // four pictures rise out of the ground
  const U = ON.unmask; gsap.fromTo('.cols .view', { clipPath: U.from }, { clipPath: U.to, duration: U.dur, ease: U.ease, stagger: U.dur - U.overlap, scrollTrigger: { trigger: '.cols .view', start: U.start, once: true }, onComplete() { gsap.set('.cols .view', { clearProps: 'clipPath' }); } });
  const F = ON.flip; gsap.fromTo('.docs li', { rotationX: F.rotationX, y: F.y, opacity: 0 }, { rotationX: 0, y: 0, opacity: 1, duration: F.dur, ease: F.ease, stagger: F.stagger, scrollTrigger: { trigger: '.docs ul', start: F.start, once: true } });
  // the last house comes on, window by window
  const W = ON.windows, H = ON.headline; gsap.set(wins, { opacity: 0 });
  // the letters close up as one row of transforms: same picture as easing letter-spacing, without moving the page
  const full = ctaH.textContent; ctaH.setAttribute('aria-label', full); ctaH.innerHTML = '<span aria-hidden="true">' + full.split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="c">${c}</span>`).join('')}</span>`).join(' ') + '</span>'; gsap.set('.cta .w, .cta .c', { display: 'inline-block' });
  const spread = () => { const cs = $$('.cta .c'), size = parseFloat(getComputedStyle(ctaH).fontSize), rows = {}; cs.forEach(c => (rows[c.parentNode.offsetTop] ||= []).push(c)); Object.values(rows).forEach(r => r.forEach((c, i) => gsap.set(c, { x: (i - (r.length - 1) / 2) * size * H.spacing * Math.min(1, innerWidth / 900) }))); };
  document.fonts.ready.then(spread);
  ScrollTrigger.create({ trigger: '.cta', start: W.start, once: true, onEnter: () => { gsap.to(wins, { opacity: 1, duration: W.dur, ease: W.ease, stagger: W.gap }); gsap.to('.cta .c', { x: 0, duration: H.dur, ease: H.ease }); } });
  // pointer: the house leans toward it
  if (fine) {
    const tilt = $('.tilt'), want = [0, 0], now = [0, 0], hero = $('.hero');
    hero.addEventListener('pointermove', e => { want[0] = -(e.clientY / innerHeight - .5) * 2 * HAND.tilt.deg; want[1] = (e.clientX / innerWidth - .5) * 2 * HAND.tilt.deg; }); hero.addEventListener('pointerleave', () => { want[0] = want[1] = 0; });
    gsap.ticker.add(() => { let mv = 0; for (const i of [0, 1]) { const d = (want[i] - now[i]) * HAND.tilt.lerp; now[i] += d; mv += Math.abs(d); } if (mv > .0005) tilt.style.transform = `rotateX(${now[0]}deg) rotateY(${now[1]}deg)`; });
  }
}
if (fine) {
  const cur = $('.cur'), [a, b] = $$('.ring'), C = HAND.cursor; gsap.set(b, { scale: C.small / C.big }); document.documentElement.classList.add('ring-on'); let on = null; window.ringOff = () => { on = null; gsap.killTweensOf([a, b]); gsap.set(b, { opacity: 0, scale: C.small / C.big }); gsap.set(a, { opacity: 1 }); };
  addEventListener('pointermove', e => { cur.style.opacity = 1; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; const v = !!e.target.closest?.('.view'); if (v === on) return; on = v; const d = calm ? 0 : C.dur; gsap.to(b, { scale: v ? 1 : C.small / C.big, opacity: v ? 1 : 0, duration: d, ease: C.ease }); gsap.to(a, { opacity: v ? 0 : 1, duration: d, ease: C.ease }); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cur.style.opacity = 0; });
}

// ---- menu, picture box, carousel
const menu = $('.menu'), box = $('.box');
const show = d => { d.showModal(); lenis?.stop(); gsap.fromTo(d, { opacity: 0 }, { opacity: 1, duration: HAND.dialog }); d.append($('.cur')); window.ringOff?.(); };
function shut(d) { d.close(); if (lenis?.isStopped) lenis.start(); }
for (const d of [menu, box]) { d.addEventListener('close', () => { if (lenis?.isStopped) lenis.start(); document.body.append($('.cur')); }); $('.x', d).addEventListener('click', () => shut(d)); d.addEventListener('click', e => { if (e.target === d) shut(d); }); }
$('.burger').addEventListener('click', () => show(menu));
$$('.view').forEach(v => v.addEventListener('click', () => { const i = $('img', box), s = $('img', v); i.src = `img/${v.dataset.img}.webp`; i.width = s.getAttribute('width'); i.height = s.getAttribute('height'); i.alt = s.alt; $('figcaption', box).textContent = v.dataset.cap; show(box); }));
const cols = $('.cols'), [prev, next] = $$('.arrows button'), step = () => $('article', cols).offsetWidth + 16, ends = () => { prev.disabled = cols.scrollLeft < 8; next.disabled = cols.scrollLeft > cols.scrollWidth - cols.clientWidth - 8; };
[[prev, -1], [next, 1]].forEach(([b, s]) => b.addEventListener('click', () => cols.scrollBy({ left: s * step(), behavior: calm ? 'auto' : 'smooth' }))); cols.addEventListener('scroll', ends, { passive: true }); ends();
addEventListener('load', () => ScrollTrigger.refresh());
