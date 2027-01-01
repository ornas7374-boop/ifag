import { createStage } from './stage.js';
import { WORKS, MORE, HALLS, NEWS } from './data.js';
import { TOTAL, END, frameAt, scrollFor, span, smooth, lerp, clamp, keys } from './score.js';
import { wordmark, markLoops, path } from './letters.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const qs = new URLSearchParams(location.search), still = qs.has('still');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
history.scrollRestoration = 'manual';

/* ---- drawn letters ---- */
const wm = wordmark(), wordPath = wm.letters.map((l) => path([l.outer, l.hole])).join('');
$$('[data-word]').forEach((s) => { s.setAttribute('viewBox', `0 0 ${wm.width} 1`); s.innerHTML = `<path fill-rule="evenodd" d="${wordPath}"/>`; });
$$('[data-mark]').forEach((s) => { s.setAttribute('viewBox', '0 0 1.155 1'); s.innerHTML = `<path fill-rule="evenodd" d="${path([wm.letters[0].outer, wm.letters[0].hole])}"/>`; });

/* ---- fixed text ---- */
$('.news ul').innerHTML = NEWS.map(([d, t]) => `<li><time>${d}</time><span>${t}</span></li>`).join('');
const ALL = [...WORKS, ...MORE];
$('.list').innerHTML = ALL.map((w) => `<li><button type="button" data-work="${w.id}"><img src="${w.img}" alt="" loading="lazy"><b>${w.title}</b><span>${w.sub}</span></button></li>`).join('');
const typed = $$('.type').map((el) => {
  const lines = el.textContent.split('|'); el.setAttribute('aria-label', lines.join(' '));
  el.innerHTML = lines.map(() => '<span aria-hidden="true"><em></em></span>').join('');
  return { el, lines, ems: $$('em', el), n: lines.join('').length, a: +el.dataset.a, b: +el.dataset.b, last: -1 };
});

/* ---- scramble a line into its new text ---- */
const GL = 'ABCDEFGHKLMNPRSTVXYZ/—+*';
function scramble(el, to) {
  if (el._to === to) return; el._to = to; el._tw?.kill();
  if (calm || still) { el.textContent = to; return; }
  const from = el.textContent, o = { p: 0 }, n = Math.max(from.length, to.length);
  el._tw = gsap.to(o, { p: 1, duration: 0.7, ease: 'power2.out', onUpdate() {
    const k = Math.floor(o.p * (n + 5)); let s = to.slice(0, k);
    for (let i = k; i < Math.min(n, k + 5); i++) s += to[i] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
    el.textContent = o.p === 1 ? to : s + from.slice(k + 5);
  } });
}

/* ---- scroll ---- */
const track = $('#track'); let vh = innerHeight;
const size = () => { vh = innerHeight; track.style.height = (TOTAL + 1) * vh + 'px'; };
size();
let lenis = null;
if (!calm && !still) { lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, autoRaf: false }); }
const goTo = (f) => { const y = scrollFor(f) * vh; if (lenis) lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / vh * 0.32, 0.8, 3.6), easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2) }); else scrollTo(0, y); };
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); goTo(+g.dataset.go); return; }
  const o = e.target.closest('[data-open]'); if (o) { open($('#' + o.dataset.open)); return; }
  const w = e.target.closest('[data-work]'); if (w) { detail(w.dataset.work); return; }
  const x = e.target.closest('.x'); if (x) x.closest('dialog').close();
});

/* ---- dialogs ---- */
function open(d) { if (d.open) return; d.showModal(); d.scrollTop = 0; lenis?.stop(); if (!calm) gsap.fromTo(d, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }); }
$$('dialog').forEach((d) => { d.addEventListener('close', () => { if (!$$('dialog').some((q) => q.open)) lenis?.start(); }); d.addEventListener('click', (e) => e.target === d && d.close()); });
let cur = 0;
function detail(id) {
  cur = ALL.findIndex((w) => w.id === id); const w = ALL[cur], d = $('#detail');
  $('img', d).src = w.img; $('img', d).alt = `${w.title} website`; $('.mono', d).textContent = [w.date, w.sub].filter(Boolean).join('  /  '); $('h2', d).textContent = w.title; $('.t', d).textContent = w.text;
  $('.tags', d).innerHTML = (w.tags || []).map((t) => `<li>${t}</li>`).join(''); open(d);
}
$$('[data-step]').forEach((b) => b.addEventListener('click', () => detail(ALL[(cur + +b.dataset.step + ALL.length) % ALL.length].id)));
$('#wHit').addEventListener('click', () => detail(WORKS[card].id));
$('#contact form').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), msg = $('.msg', f);
  const bad = ['name', 'reach'].find((k) => !v[k].trim()); ['name', 'reach'].forEach((k) => f.elements[k].setAttribute('aria-invalid', k === bad));
  if (bad) { msg.textContent = bad === 'name' ? 'Add your name first.' : 'Add a phone number or an email so we can reply.'; f.elements[bad].focus(); return; }
  const t = `New project brief\nName: ${v.name}\nReach: ${v.reach}\nNeeds: ${v.kind}\nAbout: ${v.about || '-'}`; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; f.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
  msg.textContent = ok ? 'Brief copied. Paste it into your message to us.' : 'Copying was blocked. Select the text above and copy it by hand.';
});

/* ---- per-frame page state ---- */
const top = $('.top'), ruler = $('.ruler'), rs = $('.ruler span'), hero = $('.hero'), work = $('.work'), vision = $('.vision'), hallBox = $('.hall'), sv = $('.sv'), end = $('.end'), giz = $('.gizmo');
const outline = $('.outline'), tri = $('.tri'), hit = $('#wHit'), navs = $$('nav a');
const show = (el, o) => { el.classList.toggle('on', o > 0.01); el.style.opacity = o; };
let card = 0, tagKey = -1, hallKey = -1, E = null;

function endLayout() {
  const W = innerWidth, H = innerHeight, small = W / H < 0.9;
  const w = small ? W - 32 : W * 0.86, h = w / wm.width, x0 = small ? 16 : W * 0.085, y0 = small ? H * 0.4 : Math.min(H * 0.33, H - 150 - h), big = $('.big');
  big.setAttribute('viewBox', `0 0 ${wm.width} 1`); Object.assign(big.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px' });
  big.innerHTML = wm.letters.map((l) => `<path fill-rule="evenodd" d="${path([l.outer, l.hole])}"/>`).join('');
  const X = new Set(), Y = new Set([0, 1, 0.22, 0.4, 0.62, 0.78]); wm.letters.slice(1).forEach((l) => l.outer.forEach(([x, y]) => { if (l.hole ? y < 0.01 : (y < 0.01 || y > 0.99)) X.add(+x.toFixed(2)); })); X.add(0); X.add(+wm.letters[0].w.toFixed(2));
  const xs = [...X].sort((a, b) => a - b).filter((v, i, r) => !i || v - r[i - 1] > 0.05), ys = [...Y];
  $('.lines').innerHTML = xs.map((x) => `<path class="v" d="M${x0 + x * h} 0V${H}"/>`).join('') + ys.map((y) => `<path class="h" d="M${W} ${y0 + (1 - y) * h}H${x0 + wm.letters[1].x * h - 40}"/>`).join('') + `<circle cx="${x0 + (wm.letters[2].x + 0.3) * h}" cy="${y0 + h / 2}" r="${h / 2}" stroke-dasharray="1 5"/>`;
  E = { W, H, h, x0, y0, L: $$('path', big), V: $$('.v'), Hs: $$('.lines .h'), c: $('.lines circle') };
  E.V.forEach((p) => { p.style.strokeDasharray = H; }); E.Hs.forEach((p) => { p.style.strokeDasharray = W; });
}
const NAMES = [[0, 'Top'], [14, 'Works'], [59.5, 'Vision'], [84, 'Service'], [113, 'StudyVerse'], [123, 'Contact']];

function page(t) {
  const light = t > 60.6 && t < 82; top.classList.toggle('dark', light); top.classList.toggle('off', (t > 79.5 && t < 84) || t > 122.5); ruler.classList.toggle('dark', light);
  let sec = 0; NAMES.forEach(([a], i) => { if (t >= a) sec = i; }); const k = t / END; rs.style.top = k * 100 + '%'; if (rs._s !== sec) { rs._s = sec; rs.textContent = NAMES[sec][1]; navs.forEach((n, i) => n.classList.toggle('cur', i === sec - 1)); }
  show(hero, 1 - smooth(t, 9, 14)); show(giz, 1 - smooth(t, 57, 59.4));

  // works
  const wo = smooth(t, 19.6, 22.5) * (1 - smooth(t, 56.6, 58.8)); show(work, wo);
  if (wo > 0.01) { const c = stage ? stage.centre(t) : 0; card = clamp(Math.round(c), 0, WORKS.length - 1); hit.style.visibility = Math.abs(c - card) < 0.36 ? '' : 'hidden';
    if (tagKey !== card) { tagKey = card; const w = WORKS[card]; scramble($('#wDate'), w.date); scramble($('#wTitle'), w.title); scramble($('#wSub'), w.sub); $('#wTags').innerHTML = w.tags.map((x) => `<li>${x}</li>`).join(''); hit.setAttribute('aria-label', `Open ${w.title}`); if (!calm && !still) gsap.from('#wTags li', { opacity: 0, x: -8, stagger: 0.05, duration: 0.35 }); } }

  // vision
  show(vision, t > 60.8 ? 1 - smooth(t, 77, 79) : 0);
  if (t > 60.8 && t < 79) {
    typed.forEach((o, i) => { let n = Math.round(span(t, o.a, o.b) * o.n); if (n !== o.last) { o.last = n; o.ems.forEach((em, j) => { const L = o.lines[j]; em.textContent = L.slice(0, clamp(n, 0, L.length)); em.style.display = n > 0 ? '' : 'none'; n -= L.length; }); }
      const out = i === 0 ? smooth(t, 67.4, 69.6) : 0; o.el.style.opacity = 1 - out; o.el.style.filter = out > 0.01 ? `blur(${out * 7}px)` : ''; });
    const v = smooth(t, 69.8, 74); outline.style.opacity = v; outline.style.clipPath = `inset(${(1 - v) * 60}% 0 ${v < 1 ? (1 - v) * 14 : 0}% 0)`; tri.style.opacity = smooth(t, 63, 69) * 0.55;
  }

  // service
  const hi = t < 99.5 ? 0 : 1; const outs = [[97.6, 99.2], [105.4, 107]];
  const ho = smooth(t, [92.6, 101][hi], [94.6, 102.6][hi]) * (1 - smooth(t, ...outs[hi])); show(hallBox, ho);
  if (ho > 0.01 && hallKey !== hi) { hallKey = hi; const h = HALLS[hi]; scramble($('#hTitle'), h.title); $('#hText').textContent = h.text; $('#hSmall').textContent = h.small; $('#hTag').textContent = h.tag; }
  if (ho <= 0.01) hallKey = -1;

  // studyverse
  show(sv, smooth(t, 112.6, 116)); const lift = smooth(t, 119.6, 124.6) * 1.02; sv.style.transform = lift ? `translateY(${-lift * innerHeight}px)` : ''; if (lift > 1) sv.classList.remove('on');
  $('.frame').style.opacity = smooth(t, 115, 117.5); $('.star').style.transform = `rotate(${(1 - smooth(t, 113, 118)) * 90}deg) scale(${smooth(t, 113, 116.5)})`;

  // end
  const eo = t > 120.5; show(end, eo ? 1 : 0);
  if (eo && E) {
    const { W, H, h, x0, y0, L, V, Hs, c } = E; const mw = wm.letters[0].w * h; const m = smooth(t, 126, 131.5); const rise = 1 - smooth(t, 120.5, 126);
    const sx = lerp(W * 0.5 - mw / 2 - x0, 0, m), sy = lerp((H - h) / 2 - y0, 0, m) + rise * (H * 0.62); L[0].setAttribute('transform', `translate(${sx / h} ${sy / h})`);
    V.forEach((p, i) => { p.style.strokeDashoffset = H * (1 - smooth(t, 125.6 + (i * 7 % 5) * 0.25, 130 + (i * 7 % 5) * 0.25)); }); Hs.forEach((p, i) => { p.style.strokeDashoffset = W * (1 - smooth(t, 129 + i * 0.35, 134.5 + i * 0.35)); });
    c.style.opacity = smooth(t, 132, 135) * (1 - smooth(t, 139, 143)); $('.lines').style.opacity = 1 - smooth(t, 138, 145) * 0.78; $('.glow').style.opacity = smooth(t, 126.5, 131);
    L.slice(1).forEach((p, i) => { const k2 = smooth(t, 135 + i * 1.5, 139.5 + i * 1.5); p.style.opacity = k2 > 0 ? 1 : 0; p.style.clipPath = `inset(${(1 - k2) * 100}% -5% 0 -5%)`; });
    const cc = smooth(t, 129.5, 133); $('.cols').style.opacity = cc; $('.acts').style.opacity = cc; end.classList.toggle('live', cc > 0.5); $$('a,button', end).forEach((b) => { b.style.visibility = cc > 0.5 ? '' : 'hidden'; });
  }
}

/* ---- orientation gizmo ---- */
const gs = $('.gizmo svg'); const AX = [[1, 0, 0, '#ff4d6a'], [0, 1, 0, '#5de06a'], [0, 0, 1, '#4d8dff']];
gs.innerHTML = '<circle r="46" fill="none" stroke="#fff" stroke-opacity=".5"/>' + AX.map((a) => `<path stroke="#fff"/><circle class="p" r="8" fill="${a[3]}"/><circle class="n" r="6" fill="#fff"/>`).join('');
const gp = $$('path', gs), gP = $$('.p', gs), gN = $$('.n', gs), quat = $('#quat');
const f2 = (v) => (v < 0 ? '-' : ' ') + Math.abs(v).toFixed(2).replace(/^0/, '');
function gizmo(q) {
  AX.forEach(([x, y, z], i) => { const ix = q.w * x + q.y * z - q.z * y, iy = q.w * y + q.z * x - q.x * z, iz = q.w * z + q.x * y - q.y * x, iw = -q.x * x - q.y * y - q.z * z;
    const X = (ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y) * 34, Y = -(iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z) * 34;
    gp[i].setAttribute('d', `M${X} ${Y}L${-X} ${-Y}`); gP[i].setAttribute('transform', `translate(${X} ${Y})`); gN[i].setAttribute('transform', `translate(${-X} ${-Y})`); });
  quat.textContent = [q.x, q.y, q.z, q.w].map(f2).join(' ');
}

/* ---- start ---- */
let stage = null; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
let t = 0, clock = still ? 3 : 0, last = 0, lite = qs.has('lite') || coarse || innerWidth < 820, dpr = Math.min(devicePixelRatio, lite ? 1.5 : 1.75);
const spin = { x: 0, y: 0, home: false };

async function start() {
  const canvas = $('#gl');
  try { stage = await createStage(canvas, { works: WORKS, halls: HALLS, lite, onProgress: (p) => { $('.load b').style.transform = `scaleX(${p})`; } }); }
  catch (e) { console.warn('3D is not available here', e.message);
    $('main').remove(); $('.ruler').remove(); $('.top').remove(); track.remove(); lenis?.destroy(); $('#load').innerHTML = '<svg data-word viewBox="0 0 ' + wm.width + ' 1" style="width:min(520px,80vw)"><path fill-rule="evenodd" d="' + wordPath + '"/></svg><p>This site is drawn in 3D and this browser has WebGL turned off.</p><button class="pill" type="button" data-open="index" style="justify-self:center">See the works</button>'; return; }
  const fit = () => { size(); endLayout(); stage?.resize(innerWidth, innerHeight, dpr); draw(); };
  const draw = () => { page(t); stage?.render(t, clock, { ptr, motion: calm || still ? 0 : 1 }); };
  t = frameAt(scrollY / vh); fit(); let rw = innerWidth;
  addEventListener('resize', () => { if (coarse && innerWidth === rw && Math.abs(innerHeight - vh) < 140) return; rw = innerWidth; const f = t; fit(); lenis?.resize(); window.aflak.set(f); });

  if (stage) {
    const M = stage.material, bind = (id, fn) => { const el = $(id); el.addEventListener('input', () => { el.nextElementSibling.textContent = el.type === 'color' ? el.value : (+el.value).toFixed(2); fn(el.value); }); };
    bind('#mRough', (v) => { M.uRough.value = +v; }); bind('#mNoise', (v) => { M.uNoise.value = +v; }); bind('#mTint', (v) => M.uTint.value.set(v));
    let grab = null; canvas.addEventListener('pointerdown', (e) => { if (t < 59) { grab = [e.clientX, e.clientY]; spin.home = false; if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); } });
    addEventListener('pointermove', (e) => { ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = 1 - (e.clientY / innerHeight) * 2; if (grab) { spin.y = (e.clientX - grab[0]) * 0.008; spin.x = (e.clientY - grab[1]) * (e.pointerType === 'mouse' ? 0.008 : 0); turn(); grab = [e.clientX, e.clientY]; } }, { passive: true });
    ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { grab = null; }));
    const tmp = stage.user.clone(), ident = stage.user.clone().identity();
    const turn = () => { const q = stage.glass.quaternion, a = Math.hypot(spin.x, spin.y); if (a < 1e-4) return; const s = Math.sin(a / 2) / a; tmp.set(spin.x * s, spin.y * s, 0, Math.cos(a / 2)); const base = q.clone().multiply(stage.user.clone().invert()); stage.user.copy(base.clone().invert().multiply(tmp).multiply(base).multiply(stage.user)).normalize(); };
    $('#resetQ').addEventListener('click', () => { spin.x = spin.y = 0; spin.home = true; if (calm) stage.user.identity(); });
    let slow = 0, n = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); const real = now - last; last = now; lenis?.raf(now);
      if (!calm) clock += dt; const target = frameAt(scrollY / vh); t += (target - t) * (calm ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(target - t) < 0.002) t = target;
      ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 5)); ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 5));
      if (!grab && !spin.home) { spin.x *= 0.94; spin.y *= 0.94; turn(); } if (spin.home) stage.user.slerp(ident, 1 - Math.exp(-dt * 5));
      if (++n > 40 && n < 400) { slow += real > 26 ? 1 : 0; if (n % 60 === 0) { if (slow > 34 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.78); stage.resize(innerWidth, innerHeight, dpr); } slow = 0; } }
      draw(); if (t < 59.5) gizmo(stage.glass.quaternion); if (!document.hidden) requestAnimationFrame(tick); else document.addEventListener('visibilitychange', () => { last = performance.now(); requestAnimationFrame(tick); }, { once: true });
    };
    if (still) { const s = () => { t = frameAt(scrollY / vh); draw(); gizmo(stage.glass.quaternion); }; addEventListener('scroll', s); s(); } else requestAnimationFrame(tick);
  } else { const s = () => { t = frameAt(scrollY / vh); page(t); }; addEventListener('scroll', s, { passive: true }); lenis && gsap.ticker.add((x) => lenis.raf(x * 1000)); s(); }

  window.aflak = { goTo, scrollFor, get t() { return t; }, set(f) { const y = scrollFor(f) * vh; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }, at(f) { t = f; page(f); stage?.render(f, clock, { ptr, motion: 0 }); } };
  if (calm || still) $('#load').remove(); else gsap.to('#load', { opacity: 0, duration: 0.7, delay: 0.15, onComplete: () => $('#load').remove() });
}
document.fonts.ready.then(start);
