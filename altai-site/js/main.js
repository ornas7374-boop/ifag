import { OPEN, HERO, TRACKS, DISC, ON, HAND, STILL, read } from './timing.js';
import { start } from './scene.js';
const { gsap, ScrollTrigger, Lenis } = window; gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, rad = Math.PI / 180;
$$('.steps li').forEach(li => { li.insertAdjacentHTML('beforeend', '<span class="line"></span>'); const d = $('.disc', li); if (d) { const h = document.createElement('span'); h.className = 'halo'; h.style.cssText = d.style.cssText; d.before(h); } });

// ---- the way down
const lenis = calm ? null : new Lenis({ lerp: HAND.scroll.lerp }); if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const box = t.closest('.slide') && t.id !== 'foot' && t.matches('.stagebox') ? t : t; lenis ? lenis.scrollTo(box, { duration: HAND.scroll.jump, offset: -Math.max(0, (innerHeight - box.offsetHeight) / 2) }) : box.scrollIntoView({ block: 'center' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); });

const gl = await start($('.stage'), { calm }).catch(e => (console.warn(e), null)), fx = s => $(s)?.fx || {};
if (gl) {   // the plain slides' ground goes under the canvas, their words stay above it
  root.classList.add('gl');
  const G = $$('main > .slide:not(.photo)').map(s => { const d = document.createElement('div'); d.className = 'ground g-' + s.id; $('.stage').prepend(d); return [s, d]; });
  const lay = () => G.forEach(([s, d]) => { d.style.cssText = `left:${s.offsetLeft}px;top:${s.offsetTop}px;width:${s.offsetWidth}px;height:${s.offsetHeight}px`; });
  lay(); new ResizeObserver(lay).observe($('main'));
}
const S = gl || {};
const settle = () => { Object.assign(S, { sky: 1, skyZoom: 0, rise: 0, reveal: 1, slide: 0, near: 0, front: 1, lights: 1, dolly: 0 }); $('.bar').style.setProperty('--v', .75); };

if (calm) {
  settle(); $$('.sbar').forEach(b => b.style.setProperty('--v', b.dataset.to));
  $$('main .slide').forEach(s => gsap.fromTo($('.in', s), { opacity: 0 }, { opacity: 1, duration: STILL, scrollTrigger: { trigger: s, start: 'top 85%', once: true } }));
} else {
  // ---- the opening
  const film = gsap.timeline({ paused: true });
  for (const [who, key, from, to, a, b, ease, st = 0] of OPEN) {
    if (who === 'gl') film.fromTo(S, { [key]: from }, { [key]: to, duration: b - a, ease, immediateRender: true }, a);
    else if (key === 'text') { const els = $$(who), d = b - a - st * (els.length - 1); film.fromTo(els, { y: from, opacity: 0 }, { y: to, opacity: 1, duration: d, ease, stagger: st }, a); }
    else film.fromTo(who, { '--v': from }, { '--v': to, duration: b - a, ease }, a);
  }
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => film.play()); window.film = film;

  // ---- what follows the scroll
  const hero = $('#top'), words = [$('.nav'), $('.hi'), $('.lo')];
  const onHero = s => { const x = s.progress * HERO.hold; S.dolly = read(HERO.dolly, x); const o = read(HERO.text, x); words.forEach(w => { w.style.opacity = o; w.style.visibility = o < .02 ? 'hidden' : ''; }); };
  const passHero = s => { S.dolly = s.progress * .7; };
  gsap.matchMedia().add({ w: '(min-width:1200px)', n: '(max-width:1199.9px)', tall: '(min-height:720px)' }, c => {
    const w = c.conditions.w, pinned = w && c.conditions.tall; words.forEach(x => { x.style.opacity = ''; x.style.visibility = ''; });
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: pinned ? 'bottom bottom' : 'bottom top', onUpdate: pinned ? onHero : passHero, onRefresh: pinned ? onHero : passHero });
    const put = {
      tilt2: v => { fx('#about .big').ry = -v * rad; }, photo4: v => gsap.set('#homes .main .ph', { scale: v }), side4: v => { const k = w ? v : v * .2; gsap.set('.sideL', { x: -k }); gsap.set('.sideR', { x: k }); },
      word5: v => gsap.set('.word svg', { x: w ? v : v * .4 }), valley: v => { fx('#life .full').push = v * .16; }, peak: v => gsap.set('.card5', { rotationX: v, transformPerspective: 1400, transformOrigin: '50% 100%' }),
      ghost: v => gsap.set('.ghost svg', { xPercent: v }), disc: v => { const f = fx('.ring .ph'); f.turn = v * DISC.deg * rad; f.push = v * DISC.push; },
      rule6: v => { const n = lines.length; lines.forEach((l, i) => gsap.set(l, { scaleX: Math.max(0, Math.min(1, v * n - i)) })); discs.forEach((d, i) => { if (!popped.has(d) && v * n > i + .35) { popped.add(d); gsap.to([d, halos[i]], { scale: 1, duration: ON.pop.dur, ease: ON.pop.ease }); } }); },
    };
    const lines = $$('.steps .line'), discs = $$('.disc'), halos = $$('.halo'), popped = new Set(); gsap.set([...discs, ...halos], { scale: 0 });
    for (const [k, t] of Object.entries(TRACKS)) { const ease = gsap.parseEase(t.ease || 'none'), f = s => put[k](read(t.keys, ease(s.progress))); ScrollTrigger.create({ trigger: t.at, start: t.range[0], end: t.range[1], onUpdate: f, onRefresh: f }); }
    // four columns, one after the other
    if (w) $$('.col').forEach((c, i) => { const C = ON.cols, el = c; gsap.fromTo([...el.children], { y: C.y, opacity: 0 }, { y: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: '#space', start: () => `top+=${innerHeight * (.12 + i * C.step)} 92%`, end: () => `+=${innerHeight * C.len}`, scrub: true } }); });
    return () => { gsap.set(['.sideL', '.sideR', '.word svg', '.card5', '.ghost svg', '#homes .main .ph'], { clearProps: 'transform' }); };
  });

  // ---- what plays once
  const C = ON.count; ScrollTrigger.create({ trigger: '.stats', start: C.start, once: true, onEnter: () => $$('[data-n]').forEach((e, i) => { const o = { v: 0 }; e.textContent = 0; gsap.to(o, { v: +e.dataset.n, duration: C.dur, delay: i * C.gap, ease: C.ease, onUpdate() { e.textContent = Math.round(o.v); } }); }) });
  $$('.stats b').forEach(b => { b.style.display = 'inline-block'; });
  const B = ON.bars; ScrollTrigger.create({ trigger: '.stagebox', start: B.start, once: true, onEnter: () => $$('.sbar').forEach(b => gsap.fromTo(b, { '--v': 0 }, { '--v': +b.dataset.to, duration: B.dur, ease: B.ease })) });
  const K = ON.cards; ScrollTrigger.batch('.docs li', { start: K.start, once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: K.dur, ease: K.ease, stagger: K.gap }) }); gsap.set('.docs li', { y: K.y, opacity: 0 });
  const R = ON.rows; gsap.fromTo('.gain li', { y: R.y, opacity: 0 }, { y: 0, opacity: 1, duration: R.dur, ease: R.ease, stagger: R.gap, scrollTrigger: { trigger: '.gain li', start: R.start, once: true } });
  const Z = ON.last, end = $('#contact .full'); if (end.fx) end.fx.lit = .55; gsap.set('.ask span', { y: Z.y, opacity: 0 });
  ScrollTrigger.create({ trigger: '#contact', start: Z.start, once: true, onEnter: () => { gsap.to('.ask span', { y: 0, opacity: 1, duration: Z.dur, ease: Z.ease, stagger: .12 }); end.fx && gsap.to(end.fx, { lit: 1.25, duration: Z.glow, ease: Z.glowEase }); } });
}
// ---- the four gains: press one to bring its line forward
const gains = $$('.gain button'); gains.forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; gains.forEach(x => x.setAttribute('aria-pressed', x === b && on)); }));
if (gl) { gsap.ticker.add(gl.draw); }
window.altai = { S, ready: true };
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts.ready.then(() => ScrollTrigger.refresh());
