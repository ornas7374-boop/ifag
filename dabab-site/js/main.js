import { TRACK, SCRUB, INTRO, WORDS, JUMP, STILLS, SPLIT, ROW, SWAP, stopAt } from './score.js';
/* Where orders go. Set ONE of them: the link of your shop, or a WhatsApp number such as '9665XXXXXXXX'. While both are empty the visitor copies the order. */
const ORDER = { shop: '', whatsapp: '' };
const SCENTS = [['أول المساء', 'لافندر وفانيلا وعنبر', '٤٢٠ ر.س'], ['سطوح باريس', 'برغموت وورد وأرز', '٤٥٠ ر.س'], ['قطرة ذهب', 'فانيلا وياسمين وعنبر', '٤٨٠ ر.س'], ['ليل الحقول', 'لافندر وأرز وصندل', '٤٦٠ ر.س'], ['نافذة الورد', 'ورد وكمثرى وياسمين', '٣٩٠ ر.س'], ['نسمة زرقاء', 'برغموت ولافندر وصندل', '٣٧٠ ر.س']];
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body, clamp = (v) => Math.max(0, Math.min(1, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, few = Math.min(innerWidth, innerHeight) < 620 && matchMedia('(pointer: coarse)').matches || innerWidth < 600;
let S = null, lenis = null, at = 0, goal = null, saved = 0, frozen = null, clock = 0, last = 0, cap = few ? 1.5 : 1.75, scene = -1; const st = { p: 0 };
const P = () => frozen ?? st.p, flatPage = () => B.classList.contains('flat'), inRow = () => P() > 70.5 && P() < 87.4;

/* ---------- the six perfumes: the scroll decides which one is in front ---------- */
const taps = $('#taps'), sel = $('#fs'); taps.innerHTML = SCENTS.map(([n], i) => `<button type="button" data-i="${i}" aria-label="${n}"></button>`).join(''); sel.innerHTML = SCENTS.map(([n, , c], i) => `<option value="${i}">${n}، ${c}</option>`).join('');
$('#all').innerHTML = SCENTS.map(([n, l, c], i) => `<li class="panel"><b>${n}</b><strong>${c}</strong><span>${l}</span><button class="button second" type="button" data-i="${i}">اختر هذا العطر</button></li>`).join('');
const TB = $$('button', taps), write = (i) => { const [n, l, c] = SCENTS[i]; $('#sn').textContent = n; $('#sl').textContent = l; $('#sp').textContent = c; }; write(0);
function show(i) { if (i === at) return; at = i; G.killTweensOf('#swap'); if (calm || !S) { write(i); return; } G.to('#swap', { opacity: 0, duration: .15, onComplete: () => { write(at); G.to('#swap', { opacity: 1, duration: .3 }); } }); }
const room = () => $('#top').offsetHeight - innerHeight, slide = (p, d, ease) => { const y = p / 100 * room(); if (calm) scrollTo(0, y); else lenis.scrollTo(y, { duration: d, easing: ease, force: true }); };
/* fast presses add up: the next step starts from where the last one is heading */
function visit(i) { i = (i + 6) % 6; goal = i; if (S && calm) { still6 = i; show(i); paint(); return; } slide(stopAt(i), ROW.seconds, (t) => 1 - (1 - t) ** 3); }
let still6 = 0; const from = () => goal ?? at;
TB.forEach((b) => { b.onclick = () => visit(+b.dataset.i); }); $('#prev').onclick = () => visit(from() - 1); $('#next').onclick = () => visit(from() + 1);
addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || flatPage() || !inRow()) return; e.preventDefault(); visit(from() + d); });
for (const t of ['wheel', 'touchmove']) addEventListener(t, () => { goal = null; }, { passive: true });
function keep(i) { saved = i; sel.value = i; $('#result').hidden = true; if (S) S.gift = i; }
$('#take').onclick = () => { keep(from()); go('order'); }; $('#all').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { keep(+b.dataset.i); go('order'); } };
/* in the box: the front opens, the bottle changes, the front closes */
sel.onchange = () => { const i = +sel.value; if (!S || calm || P() < 94) { keep(i); if (S && calm) paint(); return; } saved = i; $('#result').hidden = true; G.killTweensOf(S, 'gate'); G.timeline().to(S, { gate: 0, duration: SWAP / 2, ease: 'power2.inOut' }).call(() => { S.gift = saved; }).to(S, { gate: 1, duration: SWAP / 2, ease: 'power2.inOut' }); };

/* ---------- words follow the score ---------- */
const W = $$('.s').map((e) => ({ e, t: WORDS[e.dataset.s], k: '' })), V = Object.fromEntries($$('.veil').map((e) => [e.classList[1], e])), EO = G.parseEase('power3.out');
function words(p) {
  const on = {}; for (const w of W) { const [a, b, c, d] = w.t, i = calm ? (p >= a && p < d ? 1 : 0) : EO(clamp((p - a) / (b - a))), o = calm ? 1 : 1 - clamp((p - c) / (d - c)), op = i * o, k = op.toFixed(3); on[w.e.dataset.s] = op; if (k === w.k) continue; w.k = k; w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden'; w.e.style.transform = calm ? '' : `translateY(${((1 - i) * 24 - (1 - o) * 14).toFixed(2)}px)`; }
  V.v1.style.opacity = on[1]; V.v2.style.opacity = Math.max(on[2], on[3], on[4], on[5]); if (!calm && p > 69 && p < 89) { const i = Math.max(0, Math.min(5, Math.floor((p - ROW.from) / ROW.each))); show(i); if (goal === i && Math.abs(p - stopAt(i)) < .2) goal = null; }
  const six = on[6] > .5; taps.style.display = six ? '' : 'none'; B.classList.toggle('grab', six);
  if (six && S) { const w = innerWidth, h = $('.stage').clientHeight, f = S.boxes[S.chosen], pr = $('.pick').getBoundingClientRect(); TB.forEach((b, i) => { const q = S.boxes[i] && [...S.boxes[i]]; if (!q || i === S.chosen || q[2] < .02 || q[0] > .98) { b.style.display = 'none'; return; } if (f) { if (q[0] < f[0]) q[2] = Math.min(q[2], f[0]); else q[0] = Math.max(q[0], f[2]); } q[0] = Math.max(q[0], .004); q[2] = Math.min(q[2], .996); if (pr.left > w * .4) q[2] = Math.min(q[2], pr.left / w - .01); const bw = Math.max(44, (q[2] - q[0]) * w), bh = Math.max(44, (q[3] - q[1]) * h); b.style.display = ''; b.style.width = `${bw}px`; b.style.height = `${bh}px`; b.style.transform = `translate(${Math.max(0, (q[0] + q[2]) / 2 * w - bw / 2)}px,${(q[1] + q[3]) / 2 * h - bh / 2}px)`; }); }
}
/* ---------- going to a place ---------- */
function go(k) { goal = null; if (flatPage()) { $({ start: '#top' }[k] || `#${k}`).scrollIntoView(); return; } if (calm && k === 'scents') still6 = 0; slide(JUMP[k], JUMP.seconds, (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)); }
const menu = $('#menu'); $('#menuB').onclick = () => { menu.showModal(); lenis?.stop(); }; $('#menuX').onclick = () => menu.close(); menu.onclose = () => lenis?.start(); menu.onclick = (e) => { if (e.target === menu) menu.close(); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); if (menu.open) { menu.addEventListener('close', () => setTimeout(go, 0, a.dataset.go), { once: true }); menu.close(); } else go(a.dataset.go); if (a.classList.contains('skip')) setTimeout(() => $('#fs').focus({ preventScroll: true }), calm || flatPage() ? 50 : JUMP.seconds * 1000 + SCRUB * 1000 + 200); });
/* ---------- the order ---------- */
$('#buy').onclick = () => { const [n, l, c] = SCENTS[sel.value], t = `طلب من ضباب اللافندر\nالعطر المختار: ${n}\nالمكونات: ${l}\nالسعر: ${c}`; if (ORDER.shop) { open(ORDER.shop, '_blank', 'noopener'); return; } if (ORDER.whatsapp) { open(`https://wa.me/${ORDER.whatsapp}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); return; }
  $('#text').textContent = t; $('#done').textContent = ''; $('#result').hidden = false; $('#result').focus({ preventScroll: true }); $('#result').scrollIntoView({ block: 'nearest' }); };
$('#copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText($('#text').textContent); } catch { const r = document.createRange(); r.selectNodeContents($('#text')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch { ok = false; } } $('#done').textContent = ok ? 'تم النسخ' : ''; };
/* ---------- turning the bottle by hand ---------- */
{ let x = null, v = 0, t0 = 0; const gl = $('#gl'); gl.addEventListener('pointerdown', (e) => { if (!S || !B.classList.contains('grab')) return; x = e.clientX; v = 0; t0 = performance.now(); S.hold = true; G.killTweensOf(S, 'drag'); gl.setPointerCapture(e.pointerId); B.classList.add('grabbing'); });
  gl.addEventListener('pointermove', (e) => { if (x == null) return; const d = (e.clientX - x) * .010, n = performance.now(); v = v * .6 + d / Math.max(8, n - t0) * .4; t0 = n; x = e.clientX; S.drag += d; if (calm) paint(); });
  const end = () => { if (x == null) return; x = null; B.classList.remove('grabbing'); const far = performance.now() - t0 > 90 ? 0 : v * 260; if (calm) { S.hold = false; return; } G.to(S, { drag: S.drag + far, duration: .8, ease: 'power3.out', onComplete: () => { S.hold = false; } }); }; gl.addEventListener('pointerup', end); gl.addEventListener('pointercancel', end); }
/* ---------- the film ---------- */
const size = () => { const c = $('.stage'); S.resize(c.clientWidth, c.clientHeight, Math.min(devicePixelRatio || 1, cap)); };
const onSize = (f) => { let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130 && few) return; w = innerWidth; h = innerHeight; f(); }); };
let slow = .016, seen = 0, aimX = 0, aimY = 0;
let wasAt = 0;
function frame(dt) { clock += dt; const p = P(), k = 1 - Math.exp(-dt * 4); S.ptr[0] += (aimX - S.ptr[0]) * k; S.ptr[1] += (aimY - S.ptr[1]) * k; S.draw(p, clock); if (S.chosen !== wasAt) { wasAt = S.chosen; if (S.drag && !S.hold) { G.killTweensOf(S, 'drag'); S.drag = 0; } } words(p); }
function film() {
  $('#top').style.height = `${TRACK}vh`; G.registerPlugin(window.ScrollTrigger); history.scrollRestoration = 'manual'; lenis = new window.Lenis({ lerp: .1 }); lenis.on('scroll', window.ScrollTrigger.update); G.ticker.lagSmoothing(0);
  G.to(st, { p: 100, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: SCRUB } }); size(); onSize(size); S.intro = 0; G.to(S, { intro: 1, duration: INTRO.s, ease: INTRO.ease }); S.name = 0; G.to(S, { name: 1, duration: .9, ease: 'power2.out', delay: .15 });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; aimX = e.clientX / innerWidth * 2 - 1; aimY = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (document.hidden) { last = t; return; } const raw = t - last; last = t; if (frozen == null) frame(Math.min(.05, raw || .016));
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 140 && slow > .030 && cap > .7) { cap = Math.max(.65, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size(); } } });
}
/* reduced motion: one still view per scene, changed with a fade; the row still changes by hand */
function paint() { const p = scene === 5 ? stopAt(still6) : STILLS[scene]; S.draw(p, 6); if (scene === 5) S.draw(p, 6); words(p); }
function stills() { B.classList.add('still'); S.calm = true; size(); const f = () => { const p = scrollY / room() * 100, n = SPLIT.filter((x) => p >= x).length; st.p = STILLS[n]; if (n === scene) return; const first = scene < 0; scene = n; goal = null; if (first) { paint(); return; } const c = $('#gl'); c.style.opacity = 0; setTimeout(() => { paint(); c.style.opacity = 1; }, 200); }; addEventListener('scroll', f, { passive: true }); f(); onSize(() => { size(); paint(); }); }
function page() { B.classList.add('flat'); $('.poster').hidden = false; }
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })();
  if (ok) try { const { makeStage } = await import('./stage.js'); S = await makeStage($('#gl'), few); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) page(); else if (calm) stills(); else film(); if (location.hash && ok) { const k = location.hash.slice(1); if (JUMP[k] != null && k !== 'seconds') setTimeout(() => go(k), 60); }
  window.dabab = { st, go, visit, get S() { return S; }, get at() { return at; }, get saved() { return saved; }, set(p, t = 6.2) { frozen = p; S.draw(p, t); words(p); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
