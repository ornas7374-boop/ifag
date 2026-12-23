import { VILLAS, ROOMS } from './data.js';
import { FRAMES } from './frames.js';

const { gsap, ScrollTrigger, Lenis } = window, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = new URLSearchParams(location.search).has('still');

/* ---------- the walk: rendered frames on a canvas, driven by scroll ---------- */
const cv = $('#house'), cx = cv.getContext('2d', { alpha: false }), N = FRAMES.length, T0 = FRAMES[0], T1 = FRAMES[N - 1];
const pic = new Array(N), ok = new Uint8Array(N);
let at = 0, drawn = -1, shown = 0;
// Frames are separate files, or a few JSON packs when the page says so (see tools/build_artifact.py).
const packs = +($('meta[name=walk-packs]')?.content || 0), got = [];
async function source(i) {
  if (!packs || !i) return `walk/${String(i).padStart(3, '0')}.webp`;
  const k = Math.floor(order.indexOf(i) / Math.ceil(N / packs)); got[k] ??= fetch(`walk/pack-${String(k).padStart(2, '0')}.json`).then(r => r.json());
  return `data:image/webp;base64,${(await got[k])[i]}`;
}
const load = i => new Promise(done => { if (pic[i]) return done(); const im = pic[i] = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { ok[i] = 1; if (Math.abs(i - shown) < 9) drawn = -1; done(); }); im.onerror = () => { pic[i] = undefined; done(); }; source(i).then(u => { im.src = u; }, im.onerror); });
// Coarse first, so a fast scroll always has something close to show.
const order = [0, N - 1]; for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
async function loadAll() { await load(0); let k = 1; await Promise.all(Array.from({ length: 6 }, async () => { while (k < order.length) await load(order[k++]); })); }
const near = (i, dir) => { for (let k = 0; k < N; k++) { const j = i + k * dir; if (j < 0 || j >= N) break; if (ok[j]) return j; } return -1; };
function size() { const d = Math.min(devicePixelRatio || 1, 1.75), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); drawn = -1; }
function paint(im, zoom, a) {
  const W = cv.width, H = cv.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom, w = im.naturalWidth * s, h = im.naturalHeight * s;
  cx.globalAlpha = a; cx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
}
// While moving, neighbouring frames are mixed (reads as motion blur). At rest the view settles on one sharp frame.
let prev = 0, quiet = 0;
function draw() {
  const speed = Math.abs(at - prev); prev = at; quiet = speed < .03 ? quiet + 1 : 0;
  const goal = quiet > 2 || still ? Math.round(at) : at; shown += (goal - shown) * (quiet > 2 ? .22 : 1); if (Math.abs(goal - shown) < .01) shown = goal;
  if (Math.abs(shown - drawn) < .002) return; drawn = shown;
  const a = near(Math.floor(shown), -1), b = near(Math.min(N - 1, Math.floor(shown) + 1), 1); if (a < 0 && b < 0) return;
  cx.imageSmoothingQuality = 'high';
  if (a < 0 || b < 0 || a === b) return paint(pic[a < 0 ? b : a], 1, 1);
  const f = Math.min(1, Math.max(0, (shown - a) / (b - a))); paint(pic[a], 1, 1); if (f > .004) paint(pic[b], 1, f * f * (3 - 2 * f)); cx.globalAlpha = 1;
}
const frameAt = t => { let lo = 0, hi = N - 1; if (t <= T0) return 0; if (t >= T1) return N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; FRAMES[m] <= t ? lo = m : hi = m; } return lo + (t - FRAMES[lo]) / (FRAMES[hi] - FRAMES[lo]); };
const label = $('.room span'); let room = 'Front pool';
function setTime(t) {
  at = frameAt(t); if (calm) at = frameAt([...ROOMS].reverse().find(r => t >= r[0] - .01)[0] + 1.2);
  const n = [...ROOMS].reverse().find(r => t >= r[0])?.[1] || ROOMS[0][1];
  if (n !== room) { room = n; calm || still ? label.textContent = n : gsap.timeline({ overwrite: true }).to(label, { yPercent: -110, duration: .18, ease: 'power2.in' }).add(() => { label.textContent = room; }).fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: .3, ease: 'power3.out' }); }
}
size(); addEventListener('resize', size); gsap.ticker.add(draw);
const ready = loadAll();

/* ---------- villas list ---------- */
$('.villas ol').innerHTML = VILLAS.map(v => `<li><div class="pic"><img src="${v.img}" alt="${v.alt}" width="1280" height="800" loading="lazy"></div><div class="txt"><h3>${v.name}</h3><p>${v.text}</p><dl>${Object.entries(v.facts).map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl><button type="button" class="btn dark" data-tour="${v.id}">Tour ${v.name.split(' ')[1]}</button></div></li>`).join('');

/* ---------- scroll ---------- */
let lenis = null;
if (!calm && !still) { lenis = new Lenis({ lerp: .09, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(s => lenis.raf(s * 1000)); gsap.ticker.lagSmoothing(0); }
const walk = $('.walk');
ScrollTrigger.create({ trigger: walk, start: 'top top', end: 'bottom bottom', onUpdate: s => setTime(T0 + (T1 - T0) * s.progress) });
const say = $('.say h2'); say.innerHTML = say.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
if (!calm) {
  gsap.fromTo('.say .w', { opacity: .16 }, { opacity: 1, stagger: .5, duration: 1, ease: 'none', scrollTrigger: { trigger: say, start: 'top 78%', end: 'top 26%', scrub: still ? true : .3 } });
  $$('.pic').forEach(p => gsap.fromTo(p.firstElementChild, { yPercent: -3.4 }, { yPercent: 3.4, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.fromTo('.visit>img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.villas>h2', { opacity: .12 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.villas>h2', start: 'top 94%', end: 'top 66%', scrub: true } });
}
const bar = $('.bar'), burger = $('.burger'), menu = $('#menu'); let last = 0;
function chrome() {
  const y = scrollY, up = y < last - 2, down = y > last + 2; if (up || y < 60) bar.classList.remove('away'); else if (down && menu.hidden) bar.classList.add('away'); last = y;
  const under = document.elementsFromPoint(40, 34).find(e => !bar.contains(e)); bar.classList.toggle('on-paper', !under?.closest('.walk,.visit,footer'));
}
addEventListener('scroll', chrome, { passive: true });
const setMenu = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); };
burger.onclick = () => setMenu(menu.hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
addEventListener('pointerdown', e => { if (!bar.contains(e.target)) setMenu(false); });
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); setMenu(false); const to = $(a.hash);
  if (lenis) lenis.scrollTo(to, { duration: 1.8 }); else to.scrollIntoView(); to.tabIndex = -1; to.focus({ preventScroll: true });
});

/* ---------- tour form ---------- */
const dlg = $('.tour'), form = $('form', dlg), done = $('.done', dlg);
const opt = (name, value, html, on) => `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${html}</span></label>`;
$('.v', dlg).insertAdjacentHTML('beforeend', `<div class="opts">${VILLAS.map((v, i) => opt('villa', v.name, v.name.split(' ')[1], !i)).join('')}</div>`);
const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }), fmt = (d, o) => d.toLocaleDateString('en-GB', o);
$('.d', dlg).insertAdjacentHTML('beforeend', `<div class="opts">${days.map((d, i) => opt('day', fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }), `${fmt(d, { weekday: 'short' })} ${d.getDate()}`, !i)).join('')}</div>`);
function openTour(id) {
  setMenu(false); form.hidden = false; done.hidden = true; const v = VILLAS.find(x => x.id === id); if (v) form.villa.value = v.name; else form.villa.value = VILLAS[0].name;
  pictured(); lenis?.stop(); dlg.showModal();
}
const pictured = () => { $('img', dlg).src = VILLAS.find(v => v.name === form.villa.value).img; };
form.addEventListener('change', pictured);
$$('[data-tour]').forEach(b => { b.onclick = () => openTour(b.dataset.tour); });
$('.x', dlg).onclick = $('.done .btn', dlg).onclick = () => dlg.close();
dlg.addEventListener('close', () => lenis?.start()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
form.onsubmit = async e => {
  e.preventDefault(); const f = new FormData(form), text = `Tour request: ${f.get('villa')}\n${f.get('day')}, one hour before sunset\n${f.get('name')}, ${f.get('reach')}`;
  let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  $('p', done).textContent = `${text}\n\n${copied ? 'Copied. Paste it in a message to send it.' : 'Copying is blocked here. Select the text above to copy it.'}`;
  form.hidden = true; done.hidden = false; $('h2', done).focus();
};

/* ---------- entrance and test hook ---------- */
if (!calm && !still) gsap.from('.hero>*', { opacity: 0, y: 22, duration: .9, stagger: .09, ease: 'power3.out', delay: .1 });
addEventListener('load', () => ScrollTrigger.refresh()); document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.marsa = { ready, at: () => +at.toFixed(2), seek: t => scrollTo(0, walk.offsetTop + (walk.offsetHeight - innerHeight) * (t - T0) / (T1 - T0)) };
