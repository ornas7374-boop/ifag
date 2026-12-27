// The film: pictures on a canvas, driven by scroll, with a burn-out to light at every change of place.
import { END, HOLD, FLASH, CUTS, STOPS, TOUR, LOOK } from './score.js';
import { FRAMES } from './frames.js';
const { gsap, ScrollTrigger, Lenis } = window, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = new URLSearchParams(location.search).has('still');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = k => k * k * (3 - 2 * k);

/* pictures: coarse frames first, so a fast scroll always has something close */
const cv = $('#film'), cx = cv.getContext('2d', { alpha: false }), N = FRAMES.length, pic = new Array(N), ok = new Uint8Array(N);
const packs = +($('meta[name=film-packs]')?.content || 0), got = [], order = [0, N - 1];
for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
let dirty = true;
const image = src => new Promise((done, fail) => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { dirty = true; done(im); }); im.onerror = fail; im.src = src; });
async function source(i) {
  if (!packs) return `film/${String(i).padStart(3, '0')}.webp`;
  const k = Math.floor(order.indexOf(i) / Math.ceil(N / packs)); got[k] ??= fetch(`film/pack-${String(k).padStart(2, '0')}.json`).then(r => r.json());
  return `data:image/webp;base64,${(await got[k])[i]}`;
}
const load = async i => { try { pic[i] = await image(await source(i)); ok[i] = 1; } catch { /* neighbours cover a missing frame */ } };
export const ready = image('film/000.webp').then(im => { pic[0] = im; ok[0] = 1; }, () => {}).then(async () => { let k = 1; await Promise.all(Array.from({ length: 6 }, async () => { while (k < N) await load(order[k++]); })); });

/* a scene is the stretch between two cuts: frames never mix across one */
const scene = t => CUTS.filter(c => t >= c).length, SC = FRAMES.map(scene);
const near = (i, dir, s) => { for (let j = i; j >= 0 && j < N; j += dir) if (ok[j] && (s < 0 || SC[j] === s)) return j; return -1; };
let W = 0, H = 0, time = 0, shown = 0, was = -1, rest = 0;
const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); dirty = true; };
const look = t => { let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] < t) i++; const a = LOOK[i], b = LOOK[Math.min(i + 1, LOOK.length - 1)]; return a[1] + (b[1] - a[1]) * (b[0] > a[0] ? smooth(clamp((t - a[0]) / (b[0] - a[0]))) : 0); };
const settle = t => { const s = scene(t); let best = -1; FRAMES.forEach((f, i) => { if (SC[i] === s && (best < 0 || Math.abs(f - t) < Math.abs(FRAMES[best] - t))) best = i; }); return best < 0 ? t : FRAMES[best]; };
function draw() {
  rest = time === was ? rest + 1 : 0; was = time;
  const goal = !still && rest > 8 && !FLASH.some(f => Math.abs(f - time) < .14) ? settle(time) : time; shown = still || calm ? goal : shown + (goal - shown) * .22; if (Math.abs(shown - goal) < .002) shown = goal;
  if (!dirty && shown === draw.last) return; draw.last = shown; dirty = false;
  const t = shown, k = Math.max(W / 1440, H / 900), w = 1440 * k, h = 900 * k, B = [(W - w) * (W / H < .9 ? look(t) : .5), (H - h) * .6, w, h], s = scene(t);
  let i = 0; while (i < N - 2 && FRAMES[i + 1] <= t) i++;
  let a = near(i, -1, s), b = near(i + 1, 1, s); if (a < 0 && b < 0) a = near(i, -1, -1); if (a < 0) a = b;
  cx.imageSmoothingQuality = 'high'; cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#020409'; cx.fillRect(0, 0, W, H);
  if (a >= 0) cx.drawImage(pic[a], ...B);
  if (b >= 0 && b !== a) { const f = clamp((t - FRAMES[a]) / (FRAMES[b] - FRAMES[a])); if (f > .01) { cx.globalAlpha = smooth(f); cx.drawImage(pic[b], ...B); } }
  const burn = Math.max(0, ...FLASH.map(f => 1 - Math.abs(t - f) / .13));
  if (burn > 0) {
    const e = smooth(clamp(burn * 1.12)); cx.globalCompositeOperation = 'screen'; cx.globalAlpha = e; cx.fillStyle = '#d9cfa8'; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = e * e * .86; const g = cx.createRadialGradient(W * .5, H * .47, 0, W * .5, H * .47, W * .7); g.addColorStop(0, '#fffdf2'); g.addColorStop(.25, '#efe6c6'); g.addColorStop(1, '#b7ac8c'); cx.save(); cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.restore();
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
size(); addEventListener('resize', size); gsap.ticker.add(draw);

/* captions and rail */
const caps = $$('.cap').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, on: null })), rail = $$('.rail li');
function setTime(t, sudden) {
  time = Math.min(END, t); if (sudden) { shown = time; dirty = true; }
  const n = STOPS.filter(s => time >= s - .2).length - 1; rail.forEach((el, i) => el.classList.toggle('on', i <= n));
  for (const c of caps) {
    const on = time >= c.a && time < c.b; if (on === c.on) continue; const boot = c.on === null; c.on = on; gsap.killTweensOf(c.el);
    if (calm || still || boot) gsap.set(c.el, { autoAlpha: on ? 1 : 0, y: 0 }); else if (on) gsap.fromTo(c.el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.out' }); else gsap.to(c.el, { autoAlpha: 0, duration: .22, ease: 'power1.in' });
  }
}

/* scroll */
export let lenis = null; if (!calm && !still) { lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(s => lenis.raf(s * 1000)); gsap.ticker.lagSmoothing(0); }
const film = $('.film'), reach = () => film.offsetHeight - innerHeight; export const yOf = t => film.offsetTop + reach() * t / (END + HOLD);
ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: s => setTime(s.progress * (END + HOLD)), onRefresh: s => setTime(s.progress * (END + HOLD), true) }); setTime(0, true);

/* the walk-round plays itself; any touch hands the scroll back */
const watch = $('#watch'); let run = null;
export function stop() { if (!run) return; run.kill(); run = null; document.body.classList.remove('playing'); lenis?.start(); }
watch.onclick = () => { if (calm) return scrollTo(0, yOf(END)); stop(); lenis?.stop(); document.body.classList.add('playing'); const o = { t: time }; run = gsap.to(o, { t: END, duration: TOUR * (1 - time / END), ease: 'none', onUpdate: () => scrollTo(0, yOf(o.t)), onComplete: stop }); };
for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, ev => { if (run && (e === 'wheel' || !watch.contains(ev.target))) stop(); }, { passive: true });
export const go = to => { stop(); lenis ? lenis.scrollTo(to, { duration: 1.5, force: true }) : typeof to === 'number' ? scrollTo(0, to) : to.scrollIntoView(); };
addEventListener('scroll', () => $('.bar').classList.toggle('on', scrollY > film.offsetHeight - 90), { passive: true });
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.nightlot = { ready, now: () => +time.toFixed(2), seek: t => scrollTo(0, yOf(t)), playing: () => !!run };
