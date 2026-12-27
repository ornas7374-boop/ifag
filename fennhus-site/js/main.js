import { END, HOLD, DESK, SINK, GROUND, STAGES, TOUR, LOOK } from './score.js';
import { FRAMES } from './frames.js';

const { gsap, ScrollTrigger, Lenis } = window, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = new URLSearchParams(location.search).has('still');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/* ---------- pictures: coarse frames first, so a fast scroll always has something close ---------- */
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
let desk, ink;
const first = Promise.all([image('img/desk.webp').then(i => { desk = i; }), image('img/ink.webp').then(i => { ink = i; })]);
const ready = first.then(async () => { let k = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (k < N) { const i = order[k++]; try { pic[i] = await image(await source(i)); ok[i] = 1; } catch { /* a missing frame is covered by its neighbours */ } } })); });
const near = (i, dir) => { for (let j = i; j >= 0 && j < N; j += dir) if (ok[j]) return j; return -1; };

/* ---------- drawing ---------- */
let W = 0, H = 0, time = 0, shown = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 1.75); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); dirty = true; }
const look = t => { let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] < t) i++; const a = LOOK[i], b = LOOK[Math.min(i + 1, LOOK.length - 1)]; return a[1] + (b[1] - a[1]) * (b[0] > a[0] ? ease(a[0], b[0], t) : 0); };
function box(t) { const s = Math.max(W / 1440, H / 900), w = 1440 * s, h = 900 * s, up = W / H < .9; return [(W - w) * (up ? look(t) : .5), (H - h) * (up ? .5 : .62), w, h]; }
let was = -1, rest = 0;
const settle = t => t < SINK[1] ? t : FRAMES.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a);
function draw() {
  // while moving, neighbouring frames mix (reads as motion blur); at rest the film settles on one sharp frame
  rest = time === was ? rest + 1 : 0; was = time;
  const goal = still || calm || rest > 8 ? settle(time) : time; shown = still || calm ? goal : shown + (goal - shown) * .22; if (Math.abs(shown - goal) < .002) shown = goal;
  if (!dirty && shown === draw.last) return; draw.last = shown; dirty = false;
  const t = shown, B = box(t); cx.imageSmoothingQuality = 'high'; cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#05070b'; cx.fillRect(0, 0, W, H);
  // the lot and the house
  let i = 0; while (i < N - 2 && FRAMES[i + 1] <= t) i++;
  const a = near(i, -1), b = near(i + 1, 1), lot = ease(...DESK, t);
  if (lot > 0 || !desk) {
    if (a >= 0) cx.drawImage(pic[a], ...B);
    if (b >= 0 && a !== b) { const f = a < 0 ? 1 : clamp((t - FRAMES[a]) / (FRAMES[b] - FRAMES[a])); if (f > .01) { cx.globalAlpha = f * f * (3 - 2 * f); cx.drawImage(pic[b], ...B); } }
  }
  if (desk && lot < 1) { cx.globalAlpha = 1 - lot; cx.drawImage(desk, ...B); }
  // the drawing, as light
  if (ink && t < SINK[1]) {
    const k = clamp((t - SINK[0]) / (SINK[1] - SINK[0])), down = k * k * .74, g = B[1] + B[3] * GROUND; cx.save();
    if (k > 0) { cx.beginPath(); cx.rect(0, 0, W, g); cx.clip(); }
    cx.globalCompositeOperation = 'screen'; cx.globalAlpha = (1 - .35 * lot) * (1 - ease(.8, 1, k)); cx.drawImage(ink, B[0], B[1] + down * B[3], B[2], B[3]); if (lot < 1) { cx.globalAlpha *= .5 * (1 - lot); cx.drawImage(ink, B[0], B[1], B[2], B[3]); } cx.restore();
    if (k > 0 && k < 1) { cx.globalCompositeOperation = 'screen'; const q = cx.createLinearGradient(0, g - H * .05, 0, g + H * .02); q.addColorStop(0, 'rgb(60 130 255/0)'); q.addColorStop(.75, `rgb(110 170 255/${.5 * Math.sin(k * Math.PI)})`); q.addColorStop(1, 'rgb(60 130 255/0)'); cx.globalAlpha = 1; cx.fillStyle = q; cx.fillRect(B[0] + B[2] * .1, g - H * .05, B[2] * .8, H * .07); }
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
size(); addEventListener('resize', size); gsap.ticker.add(draw);

/* ---------- captions, ruler, counter ---------- */
const caps = $$('.cap').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, on: null })), fill = $('.rule i'), ticks = $$('.rule li'), count = $('.count b');
const SPAN = END - 0; ticks.forEach((el, i) => { el.style.left = i === ticks.length - 1 ? '100%' : `${STAGES[i] / SPAN * 100}%`; });
function setTime(t, sudden) {
  time = Math.min(END, t); if (sudden) { shown = time; dirty = true; }
  fill.style.transform = `scaleX(${clamp(time / SPAN)})`; const n = STAGES.filter(s => time >= s - .01).length - 1; ticks.forEach((el, i) => el.classList.toggle('on', i <= n)); count.textContent = `0${n + (time >= 16.5)}`;
  for (const c of caps) {
    const on = time >= c.a && time < c.b; if (on === c.on) continue; const boot = c.on === null; c.on = on; const kids = [...c.el.children];
    gsap.killTweensOf([c.el, ...kids]);
    if (calm || still || boot && !on) { gsap.set(c.el, { autoAlpha: on ? 1 : 0 }); continue; }
    if (on) { gsap.set(c.el, { autoAlpha: 1 }); gsap.fromTo(kids, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, stagger: .07, ease: 'power3.out' }); } else gsap.to(c.el, { autoAlpha: 0, duration: .22, ease: 'power1.in' });
  }
}

/* ---------- scroll ---------- */
let lenis = null; if (!calm && !still) { lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(s => lenis.raf(s * 1000)); gsap.ticker.lagSmoothing(0); }
const film = $('.film'), reach = () => film.offsetHeight - innerHeight, yOf = t => film.offsetTop + reach() * t / (END + HOLD);
ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: s => setTime(s.progress * (END + HOLD)), onRefresh: s => setTime(s.progress * (END + HOLD), true) });
setTime(0, true);

/* ---------- "Watch the build": the page scrolls itself, any touch hands it back ---------- */
const watch = $('#watch'), say = $('span', watch); let run = null;
function stop() { if (!run) return; run.kill(); run = null; document.body.classList.remove('playing'); lenis?.start(); }
watch.onclick = () => {
  if (calm) return scrollTo(0, yOf(END)); stop(); lenis?.stop(); document.body.classList.add('playing'); const o = { t: time };
  run = gsap.to(o, { t: END + .3, duration: TOUR * (1 - time / END), ease: 'none', onUpdate: () => scrollTo(0, yOf(o.t)), onComplete: stop });
};
for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, ev => { if (run && !watch.contains(ev.target)) stop(); }, { passive: true });

/* ---------- header ---------- */
const bar = $('.bar'); let last = 0;
addEventListener('scroll', () => { const y = scrollY, inFilm = y < film.offsetHeight - 80; bar.classList.toggle('away', !inFilm && y > last + 1 || (!inFilm && y === last && bar.classList.contains('away'))); last = y; const u = document.elementsFromPoint(innerWidth / 2, 30).find(e => !bar.contains(e)); bar.classList.toggle('dark', !!u?.closest('.stages')); }, { passive: true });
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); stop(); const to = $(a.hash); lenis ? lenis.scrollTo(to, { duration: 1.6, force: true }) : to.scrollIntoView(); to.tabIndex = -1; to.focus({ preventScroll: true }); });

/* ---------- floor plan (metres, front of the house at the bottom) ---------- */
const PLAN = [
  [['Living room', 0, 0, 4.75, 7.6], ['Hall', 4.75, 0, 8.45, 3.9], ['Study', 8.45, 0, 13.2, 3.9], ['Kitchen', 4.75, 3.9, 13.2, 7.6], ['Main bedroom', 13.2, -2.7, 20.7, 2.2], ['Bathroom', 13.2, 2.2, 17, 7.6], ['Dressing', 17, 2.2, 20.7, 7.6], ['Garage', 20.7, 1, 26.1, 8.4], ['Porch', 0, -2.4, 13.2, 0]],
  [['Bedroom two', 0, -.75, 4.75, 7.6], ['Landing', 4.75, 0, 8.45, 3.9], ['Bathroom', 4.75, 3.9, 8.45, 7.6], ['Bedroom three', 8.45, -.75, 13.2, 7.6]],
];
const WINDOWS = [[[1.15, 0, 3.3], [9.88, 0, 12], [14.86, -2.7, 15.84], [18.13, -2.7, 19.09]], [[1.27, -.75, 3.4], [5.7, 0, 7.48], [9.78, -.75, 11.88]]];
const sheet = $('#sheet'), room = $('.room'), slim = matchMedia('(max-width: 560px)');
const dim = (a, b) => slim.matches ? `<path class="d" d="M-3.4 ${a}V${b}M-3.7 ${a}h.6M-3.7 ${b}h.6"/><text transform="translate(-3.9 ${(a + b) / 2}) rotate(-90)">${(b - a).toFixed(1)} m</text>` : `<path class="d" d="M${a} 3.9H${b}M${a} 3.6v.6M${b} 3.6v.6"/><text x="${(a + b) / 2}" y="4.75">${(b - a).toFixed(1)} m</text>`;
// On phones the plan is turned a quarter, so the labels stay readable: the front of the house faces left.
const rect = (a, b, c, d) => slim.matches ? [b, a, d - b, c - a] : [a, -d, c - a, d - b];
function pick(el) { $$('.on', sheet).forEach(e => e.classList.remove('on')); el.classList.add('on'); el.nextElementSibling.classList.add('on'); $$('.r', sheet).forEach(e => e.setAttribute('aria-pressed', e === el)); const [n, a, b, c, d] = PLAN[floor][+el.dataset.i], m = (c - a) * (d - b); room.innerHTML = `<b>${n}</b>${(c - a).toFixed(1)} by ${(d - b).toFixed(1)} m, ${Math.round(m * 10.764).toLocaleString('en-US')} sq ft`; }
let floor = 0;
function drawPlan(f) {
  floor = f; $$('.floors button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f));
  sheet.setAttribute('viewBox', slim.matches ? '-4.9 -.4 13.7 27' : '-1.4 -9.6 29 14.6');
  sheet.innerHTML = PLAN[f].map(([n, ...q], i) => {
    const [x, y, w, h] = rect(...q), X = x + w / 2, words = n.length * .32 > w ? n.split(' ') : [n];
    return `<rect class="r" data-i="${i}" tabindex="0" role="button" aria-label="${n}" x="${x}" y="${y}" width="${w}" height="${h}"/><text x="${X}" y="${y + h / 2 + .15 - (words.length - 1) * .31}">${words.map((v, k) => `<tspan x="${X}" dy="${k ? .62 : 0}">${v}</tspan>`).join('')}</text>`;
  }).join('') + WINDOWS[f].map(([p, y, q]) => `<path class="w" d="${slim.matches ? `M${y} ${p}V${q}` : `M${p} ${-y}H${q}`}"/>`).join('') + (f ? dim(0, 13.2) : dim(0, 13.2) + dim(13.2, 20.7) + dim(20.7, 26.1));
  $$('.r', sheet).forEach(r => { r.onclick = () => pick(r); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); } }; });
  if (!calm && !still) gsap.from($$('.r', sheet), { strokeDasharray: 40, strokeDashoffset: 40, fillOpacity: 0, duration: 1.1, stagger: .05, ease: 'power2.inOut', clearProps: 'all' });
  pick($('.r', sheet));
}
$$('.floors button').forEach(b => { b.onclick = () => drawPlan(+b.dataset.f); });
slim.addEventListener('change', () => drawPlan(floor)); drawPlan(0); if (!calm && !still) ScrollTrigger.create({ trigger: '.plan', start: 'top 60%', once: true, onEnter: () => drawPlan(floor) });

/* ---------- stages ---------- */
const ROWS = [['Foundation', 'Weeks 1 to 6', 'Footings, slab and garage pad. We check every corner against the drawing before framing starts.', 3.6], ['Framing', 'Weeks 7 to 14', 'Walls, floors and roof trusses. The first day you can stand in your kitchen.', 6.5], ['Dried in', 'Weeks 15 to 20', 'Sheathing, house wrap, roof and windows. From here the rain stays outside.', 10.4], ['Exterior', 'Weeks 21 to 30', 'Siding, timber posts, stone and the drive, while the inside is wired and plastered.', 13.1], ['Home', 'Weeks 31 to 40', 'Fixtures, planting and lights. You get the keys and a list of who built what.', 15]];
$('.stages ol').innerHTML = ROWS.map(([n, w, p, t], i) => `<li><button type="button" data-t="${t}" aria-label="${n}: watch this stage"><div><h3>${n}</h3><small>${w}</small></div><p>${p}</p><div class="pic"><img src="img/stage-${i + 1}.webp" alt="The house at the ${n.toLowerCase()} stage" width="960" height="504" loading="lazy"></div></button></li>`).join('');
$$('.stages [data-t]').forEach(b => { b.onclick = () => { const y = yOf(+b.dataset.t); lenis ? lenis.scrollTo(y, { duration: 1.8, force: true }) : scrollTo(0, y); }; });
if (!calm) gsap.fromTo('.ask img', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.ask', start: 'top bottom', end: 'bottom top', scrub: true } });

/* ---------- request ---------- */
const dlg = $('dialog'), form = $('form', dlg), done = $('.done', dlg), out = $('output', form), sq = () => `${(+form.size.value).toLocaleString('en-US')} sq ft`;
$$('[data-ask]').forEach(b => { b.onclick = () => { stop(); form.hidden = false; done.hidden = true; lenis?.stop(); dlg.showModal(); }; });
form.size.oninput = () => { out.textContent = sq(); }; $('.x', dlg).onclick = $('.done .pill', dlg).onclick = () => dlg.close(); dlg.addEventListener('close', () => lenis?.start()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
form.onsubmit = async e => {
  e.preventDefault(); const f = new FormData(form), text = `New home request\nLand: ${f.get('land')}\nBedrooms: ${f.get('beds')}\nSize: ${sq()}\nName: ${f.get('name')}\nReach me at: ${f.get('reach')}`; let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  $('pre', done).textContent = text; $('p', done).textContent = copied ? 'Copied. Paste it in a message to send it.' : 'Copying is blocked here. Select the text above to copy it.'; form.hidden = true; done.hidden = false; $('h2', done).focus();
};
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.fennhus = { ready, now: () => +time.toFixed(2), seek: t => scrollTo(0, yOf(t)), playing: () => !!run };
