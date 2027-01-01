import { ENTER, TRACKS, DISC, ON, HAND, STILL, read } from './timing.js';
import { start } from './scene.js';
import { world } from './world.js';
import { LENGTH, SCRUB, WORDS, NOTES, FADE, INTRO, DRAG, STAGES, JUMP, STILLS, at } from './film.js';
import { sound } from './sound.js';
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

// ---- the film
const film = $('.film'), box = $('#house'), W = await world(box, { calm }).catch(e => (console.warn(e), null)), words = [$('.open'), $('.lo')], notes = NOTES.map(([n, a, b]) => [$(`[data-note="${n}"]`), a, b]);
const say = t => { const o = at(WORDS, t); $('.view').style.setProperty('--w', o); $('.sound').style.setProperty('--sv', o < .02 ? 'visible' : 'hidden'); for (const e of words) { e.style.opacity = o; e.style.visibility = o < .02 ? 'hidden' : ''; }
  for (const [e, a, b] of notes) { const k = Math.min(1, Math.max(0, (t - a) / FADE), Math.max(0, (b - t) / FADE)); e.style.opacity = k; e.style.visibility = k < .02 ? 'hidden' : 'visible'; e.style.transform = `translateY(${(1 - k) * (t < (a + b) / 2 ? 24 : -16)}px)`; } };
const jump = k => { const y = film.offsetTop + (film.offsetHeight - innerHeight) * STAGES[k]; lenis ? lenis.scrollTo(y, { duration: JUMP }) : film.scrollIntoView(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); e.stopPropagation(); jump(b.dataset.go); } }, true);
if (W) {
  root.classList.add('has3d');
  if (!calm) {
    film.style.setProperty('--len', LENGTH + 1); const go = { t: 0 }, tl = gsap.to(go, { t: 1, ease: 'none', paused: true, duration: 1, onUpdate: () => { W.t = go.t; say(go.t); } });
    ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', scrub: SCRUB, animation: tl });
    ScrollTrigger.create({ trigger: film, start: 'top bottom', end: 'bottom top', onToggle: s => { W.on = s.isActive; } }); say(0);
    gsap.to(W, { intro: 1, duration: INTRO.dur, ease: 'power2.out' });
    // the hand: the pointer leans the view a little, a sideways drag walks round the house or looks about the room
    const view = $('.view'); let from = null; const rad2 = () => (W.t > .46 && W.t < .7 ? DRAG.in : DRAG.out) * rad;
    view.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') W.want = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; if (from) { const m = rad2(); W.dragTo = Math.max(-m, Math.min(m, from[1] - (e.clientX - from[0]) / innerWidth * .9)); } });
    view.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; gsap.killTweensOf(W, 'dragTo'); from = [e.clientX, W.dragTo]; view.classList.add('held'); });
    const drop = () => { if (!from) return; from = null; view.classList.remove('held'); gsap.to(W, { dragTo: 0, duration: DRAG.back, ease: 'power2.out' }); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    gsap.ticker.add(W.draw);
    const b = $('.sound'); let S = null; b.addEventListener('click', () => { S = S || sound(); const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); S.play(on); }); gsap.ticker.add(() => S && S.mix(W.U.wind.value, W.U.rainK.value, W.U.inside.value, W.on));
  } else { // still views, one under the other
    say(0); W.draw(); const strip = document.createElement('div'); strip.className = 'stills'; const shots = [['done', 'Результат'], ['comfort', 'Современный комфорт в сердце природы'], ['nature', 'Ваш личный уголок природы']];
    for (const [k, n] of shots) { W.t = STILLS[k]; W.draw(); const c = document.createElement('canvas'), s = W.r.domElement; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', n); const f = document.createElement('figure'); f.append(c, Object.assign(document.createElement('figcaption'), { textContent: n })); strip.append(f); }
    W.t = 0; W.draw(); film.after(strip);
  }
} else { root.classList.add('no3d'); }

if (calm) {
  $$('.sbar').forEach(b => b.style.setProperty('--v', b.dataset.to));
  $$('main .slide').forEach(s => gsap.fromTo($('.in', s), { opacity: 0 }, { opacity: 1, duration: STILL, scrollTrigger: { trigger: s, start: 'top 85%', once: true } }));
} else {
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => gsap.fromTo('.enter', { y: ENTER.y, opacity: 0 }, { y: 0, opacity: 1, duration: ENTER.dur, delay: ENTER.at, stagger: ENTER.gap, ease: ENTER.ease }));

  // ---- what follows the scroll
  gsap.matchMedia().add({ w: '(min-width:1200px)', n: '(max-width:1199.9px)', tall: '(min-height:720px)' }, c => {
    const w = c.conditions.w;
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
window.altai = { W, lenis, ready: true };
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts.ready.then(() => ScrollTrigger.refresh());
