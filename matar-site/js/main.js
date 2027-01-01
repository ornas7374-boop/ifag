import { TRACK, SCRUB, INTRO, WORDS, TAGS, JUMP, STILLS, SPLIT, SWAP, TILT } from './score.js';
import { NAME, WHATSAPP, SCENTS } from './config.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body, clamp = (v) => Math.max(0, Math.min(1, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, few = Math.min(innerWidth, innerHeight) < 620 && matchMedia('(pointer: coarse)').matches || innerWidth < 600;
let S = null, lenis = null, at = 0, frozen = null, clock = 0, last = 0, cap = few ? 1.5 : 1.75, scene = -1; const st = { p: 0 };
const P = () => frozen ?? st.p, flatPage = () => B.classList.contains('flat');
$$('[data-name]').forEach((e) => { e.textContent = NAME; });
/* ---------- the four perfumes: shelf, rows and form share one choice ---------- */
const rows = $('#rows'), sel = $('#scent'), taps = $('#taps');
rows.innerHTML = SCENTS.map((s, i) => `<label class="row"><input type="radio" name="pick" value="${i}"${i ? '' : ' checked'}><span class="h3">${s.name}</span><span class="price">${s.price}</span><span class="muted">${s.line}</span><span class="muted size">${s.size}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg></label>`).join('');
sel.innerHTML = SCENTS.map((s, i) => `<option value="${i}">${s.name}، ${s.price}</option>`).join(''); taps.innerHTML = SCENTS.map((s, i) => `<button type="button" tabindex="-1" data-i="${i}" aria-label="${s.name}"></button>`).join(''); const TB = $$('button', taps), RB = $$('input', rows);
function pick(i) {
  i = (i + 4) % 4; if (i === at) return; at = i; RB[i].checked = true; sel.value = i; done(''); if (!S) return; S.pick = i; const c = { r: 0, g: 0, b: 0 }, t = new S.tint.constructor(SCENTS[i].color); void c; G.killTweensOf(S.w); G.killTweensOf(S.tint); G.killTweensOf(S, 'once,drag');
  if (calm) { S.w = S.w.map((_, k) => +(k === i)); S.tint.copy(t); paint(); return; }
  /* the old bottle goes home, then the new one comes and turns once. Fast presses always end with one in front */
  const on = P() > 74 && P() < 88; G.to(S.tint, { r: t.r, g: t.g, b: t.b, duration: .6, ease: 'power2.out' }); S.w.forEach((w, k) => { if (k === i) return; if (on) G.to(S.w, { [k]: 0, duration: SWAP.back * Math.max(.3, w), ease: 'power2.inOut' }); else S.w[k] = 0; }); if (!on) { S.w[i] = 1; return; }
  G.to(S.w, { [i]: 1, duration: SWAP.out, delay: SWAP.back, ease: 'power3.out' }); S.once = -Math.PI * 2; S.drag = 0; G.to(S, { once: 0, duration: SWAP.turn, delay: SWAP.back, ease: 'power2.out' });
}
RB.forEach((r) => { r.onchange = () => pick(+r.value); }); TB.forEach((b) => { b.onclick = () => pick(+b.dataset.i); }); sel.onchange = () => pick(+sel.value);
addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || flatPage() || P() < 75 || P() > 85.2 || /Up|Down/.test(e.key)) return; e.preventDefault(); pick(at + d); });
{ let x0 = null, y0 = 0; const g = $('#gl'); g.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); g.addEventListener('touchend', (e) => { if (x0 == null || !(P() > 74 && P() < 86)) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) pick(at + (dx > 0 ? 1 : -1)); }, { passive: true }); }
/* ---------- words follow the score ---------- */
/* on a phone the form leaves the picture and follows below it */
if (innerWidth < 760 && innerWidth / innerHeight < .92) { const o = $('#order'); o.classList.add('out'); $('#top').append(o); }
const W = $$('.s:not(.out)').map((e) => ({ e, t: WORDS[e.dataset.s], k: '' })), EO = G.parseEase('power3.out'), shade = $('.shade'), low = $('.shade.low'), topS = $('.shade.top'), tags = $$('.tag3'), lines = $$('#lines path'), names = $$('.note'), nums = $$('.num');
function words(p) {
  const on = {}; for (const w of W) { const [a, b, c, d] = w.t, i = calm ? (p >= a && p < d ? 1 : 0) : EO(clamp((p - a) / (b - a))), o = calm ? 1 : 1 - clamp((p - c) / (d - c)), op = i * o, k = op.toFixed(3); on[w.e.dataset.s] = op; if (k === w.k) continue; w.k = k; w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden'; w.e.style.transform = calm ? '' : `translateY(${((1 - i) * 24 - (1 - o) * 14).toFixed(2)}px)`; }
  low.style.opacity = on[1]; topS.style.opacity = S?.tall ? clamp((p - 93) / 3) : clamp((p - 10) / 5); shade.style.opacity = Math.max(on[2], on[3], on[4], on[5], S?.tall ? 0 : Math.max(on[6], on[7] || 0)); const six = on[6] > .5; taps.style.display = six ? '' : 'none'; if (!S) return; const c = $('.stage'), w = c.clientWidth, h = c.clientHeight, M = S.marks;
  /* scene 3: each name stands beside its part */
  const ta = calm ? +(p > 38 && p < 41) : clamp((p - TAGS[0]) / (TAGS[1] - TAGS[0])) * (1 - clamp((p - TAGS[2]) / (TAGS[3] - TAGS[2]))); $('#tags').style.opacity = ta; $('#tags').style.visibility = ta > .01 ? 'visible' : 'hidden';
  if (ta > .01 && M.cap) { if (S.tall) nums.forEach((e) => { const [x, y] = M[`${e.dataset.k}N`]; e.style.transform = `translate(${x * w - 16}px,${y * h - 16}px)`; }); else { const X = w * .445, rail = X + 2, place = { cap: [X, M.cap[1] * h], spray: [X, M.spray[1] * h], scent: [X, Math.max(M.spray[1] * h + 74, (M.top[1] * h + M.spray[1] * h) / 2 + 18)], glass: [M.glass[0] * w - 166, M.glass[1] * h] }; tags.forEach((e, i) => { const k = e.dataset.k, [x, y] = place[k], [mx, my] = M[k]; e.style.transform = `translate(${x}px,${y}px) translateY(-50%)`; lines[i].setAttribute('d', k === 'glass' ? `M${x + 136} ${y}H${mx * w}` : k === 'scent' ? `M${rail - 8} ${y}H${mx * w}V${my * h}` : `M${rail - 8} ${my * h}H${mx * w}`); }); } }
  /* scene 5: a name under each note */
  (S.notes || []).forEach((n, i) => { const e = names[i], a = n.a * (on[5] > 0 || p > 57 ? 1 : 0); e.style.opacity = a; e.style.visibility = a > .02 ? 'visible' : 'hidden'; if (a > .02) e.style.transform = `translate(${n.x * w}px,${n.y * h + 16}px) translateX(-50%)`; });
  if (six) TB.forEach((b, i) => { const q = S.boxes[i], pr = $('.s6').getBoundingClientRect(); if (!q || i === at || q[2] < .02 || q[0] > .98) { b.style.display = 'none'; return; } const f = S.boxes[at]; let [x0, y0, x1, y1] = q; if (f) { if (x0 < f[0]) x1 = Math.min(x1, f[0]); else x0 = Math.max(x0, f[2]); } x0 = Math.max(x0, .004); x1 = Math.min(x1, .996); if (!S.tall) x1 = Math.min(x1, pr.left / w - .01); const bw = Math.max(44, (x1 - x0) * w), bh = Math.max(44, (y1 - y0) * h); b.style.display = ''; b.style.width = `${bw}px`; b.style.height = `${bh}px`; b.style.transform = `translate(${Math.max(0, Math.min(w - bw, (x0 + x1) / 2 * w - bw / 2))}px,${(y0 + y1) / 2 * h - bh / 2}px)`; });
}
/* ---------- going to a place ---------- */
const room = () => $('#track').offsetHeight - $('.stage').clientHeight;
function go(k) { if (flatPage()) { $({ start: '#top', glass: '#glass' }[k] || `#${k}`).scrollIntoView(); return; } const y = (k === 'order' && $('#order.out') ? 1 : JUMP[k] / 100) * room(); if (calm) scrollTo(0, y); else lenis.scrollTo(y, { duration: JUMP.seconds, easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), force: true }); }
const menu = $('#menu'); $('#menuB').onclick = () => { menu.showModal(); lenis?.stop(); }; $('#menuX').onclick = () => menu.close(); menu.onclose = () => lenis?.start(); menu.onclick = (e) => { if (e.target === menu) menu.close(); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); if (menu.open) { menu.addEventListener('close', () => setTimeout(go, 0, a.dataset.go), { once: true }); menu.close(); } else go(a.dataset.go); if (a.classList.contains('skip')) setTimeout(() => $('#who').focus({ preventScroll: true }), calm || flatPage() ? 50 : (JUMP.seconds + SCRUB) * 1000 + 200); });
/* the header leaves on the way down and comes back on the way up */
{ let y = 0; const h = $('.head'); addEventListener('scroll', () => { const d = scrollY - y; if (Math.abs(d) < 6) return; h.classList.toggle('away', d > 0 && scrollY > 120); y = scrollY; }, { passive: true }); h.addEventListener('focusin', () => h.classList.remove('away')); }
/* ---------- the order ---------- */
const form = $('#form'), done = (t) => { const e = $('#done'); e.textContent = t; e.hidden = !t; }, digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s()-]/g, '');
const RULE = { who: [(v) => v.trim().length > 1, 'اكتب اسمك'], tel: [(v) => /^(?:\+?966|00966|0)?5\d{8}$/.test(digits(v)), 'اكتب رقم جوال صحيح'], city: [(v) => v.trim().length > 1, 'اكتب مدينتك'] };
function check(id) { const e = $(`#${id}`), [ok, msg] = RULE[id], good = ok(e.value), m = $(`#${id}E`); m.textContent = good ? '' : msg; m.hidden = good; e.setAttribute('aria-invalid', String(!good)); return good; }
for (const id in RULE) { const e = $(`#${id}`); e.addEventListener('blur', () => { if (e.value || e.getAttribute('aria-invalid') === 'true') check(id); }); e.addEventListener('input', () => { if (e.getAttribute('aria-invalid') === 'true') check(id); done(''); }); }
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; form.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); return ok; } }
form.onsubmit = async (e) => { e.preventDefault(); const bad = Object.keys(RULE).filter((id) => !check(id)); if (bad.length) { $(`#${bad[0]}`).focus({ preventScroll: !$('#order.out') }); return; } const s = SCENTS[at], t = `طلب من ${NAME}\nالعطر: ${s.name}، ${s.size}، ${s.price}\nالاسم: ${$('#who').value.trim()}\nرقم الجوال: ${digits($('#tel').value)}\nالمدينة: ${$('#city').value.trim()}`;
  if (WHATSAPP) { open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); done('افتحنا لك الواتساب، أرسل الرسالة عشان يوصلنا طلبك.'); return; } const ok = await copy(t); done(ok ? 'نسخنا تفاصيل طلبك.' : ''); $('#done').scrollIntoView({ block: 'nearest' }); };
/* ---------- the film ---------- */
const size = () => { const c = $('.stage'); S.resize(c.clientWidth, c.clientHeight, Math.min(devicePixelRatio || 1, cap)); };
const onSize = (f) => { let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130 && few) return; w = innerWidth; h = innerHeight; f(); }); };
let slow = .016, seen = 0, aimX = 0, aimY = 0;
function frame(dt) { clock += dt; const p = P(), k = 1 - Math.exp(-dt * 3 / TILT.back * 1.5); S.ptr[0] += (aimX - S.ptr[0]) * k; S.ptr[1] += (aimY - S.ptr[1]) * k; S.tick(dt, p); S.draw(p, clock); words(p); }
function film() {
  $('#track').style.height = `${TRACK[innerWidth < 760 ? 1 : 0]}vh`; G.registerPlugin(window.ScrollTrigger); history.scrollRestoration = 'manual'; lenis = new window.Lenis({ lerp: .1 }); lenis.on('scroll', window.ScrollTrigger.update); G.ticker.lagSmoothing(0);
  G.to(st, { p: 100, ease: 'none', scrollTrigger: { trigger: '#track', start: 'top top', end: 'bottom bottom', scrub: SCRUB } }); size(); onSize(size); S.light = 0; S.turn = 0; G.to(S, { light: 1, duration: INTRO.light, ease: 'power2.inOut' }); G.to(S, { turn: 1, duration: INTRO.turn, delay: INTRO.from, ease: INTRO.ease });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; aimX = e.clientX / innerWidth * 2 - 1; aimY = e.clientY / innerHeight * 2 - 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { aimX = aimY = 0; });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (document.hidden) { last = t; return; } const raw = t - last; last = t; if (frozen == null) frame(Math.min(.05, raw || .016));
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 140 && slow > .030 && cap > .7) { cap = Math.max(.65, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size(); } } });
}
/* reduced motion: one still view per scene, changed with a fade */
function paint() { const p = STILLS[Math.max(0, scene)]; S.draw(p, 6); words(p); }
function stills() { B.classList.add('still'); S.calm = true; size(); const f = () => { const p = scrollY / room() * 100, n = SPLIT.filter((x) => p >= x).length; st.p = STILLS[n]; if (n === scene) return; const first = scene < 0; scene = n; if (first) { paint(); return; } const c = $('#gl'); c.style.opacity = 0; setTimeout(() => { paint(); c.style.opacity = 1; }, 160); }; $('#track').style.height = `${TRACK[1]}vh`; addEventListener('scroll', f, { passive: true }); f(); onSize(() => { size(); paint(); }); }
function page() { B.classList.add('flat'); $('.poster').hidden = false; $('#no3d').hidden = false; }
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })();
  if (ok) try { const { makeStage } = await import('./stage.js'); S = await makeStage($('#gl'), few); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) page(); else if (calm) stills(); else film(); if (location.hash && ok) { const k = location.hash.slice(1); if (JUMP[k] != null && k !== 'seconds') setTimeout(() => go(k), 60); }
  window.matar = { st, go, pick, get S() { return S; }, get at() { return at; }, set(p, t = 6.2) { frozen = p; S.draw(p, t); words(p); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
