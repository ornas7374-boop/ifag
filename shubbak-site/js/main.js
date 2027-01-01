import { TRACK, SCRUB, INTRO, WORDS, JUMP, STILLS, SPLIT, SWAP } from './score.js';
/* Where orders go. Set ONE of them, for example whatsapp: '9665XXXXXXXX'. While both are empty the visitor copies the order. */
const ORDER = { whatsapp: '', email: '' };
const SCENTS = [['غروب الشباك', 'برغموت وورد وعنبر', '٤٢٠ ر.س'], ['ستارة حرير', 'زهر البرتقال ومسك أبيض', '٣٩٠ ر.س'], ['خشب الليل', 'صندل وأرز وفلفل', '٤٦٠ ر.س'], ['رخام دافئ', 'سوسن ولوز وفانيلا', '٤٤٠ ر.س'], ['أول الصباح', 'ليمون وياسمين وشاي أبيض', '٣٦٠ ر.س'], ['شرفة باريس', 'ورد داكن وجلد وعنبر', '٤٨٠ ر.س']];
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], G = window.gsap, B = document.body, clamp = (v) => Math.max(0, Math.min(1, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, few = Math.min(innerWidth, innerHeight) < 620 && matchMedia('(pointer: coarse)').matches || innerWidth < 600;
let S = null, lenis = null, pick = 0, frozen = null, clock = 0, last = 0, cap = few ? 1.5 : 1.75, scene = -1; const st = { p: 0 };
const P = () => frozen ?? st.p, flatPage = () => B.classList.contains('flat');

/* ---------- the six perfumes ---------- */
const taps = $('#taps'), sel = $('#fs'); taps.innerHTML = SCENTS.map(([n], i) => `<button type="button" data-i="${i}" aria-label="${n}" aria-pressed="${!i}"></button>`).join(''); sel.innerHTML = SCENTS.map(([n, , c], i) => `<option value="${i}">${n}، ${c}</option>`).join('');
$('#all').innerHTML = SCENTS.map(([n, l, c], i) => `<li><b>${n}</b><span>${l}، ${c}</span><button class="button second" type="button" data-i="${i}" data-go="order">اطلب هذا العطر</button></li>`).join('');
const TB = $$('button', taps), words6 = () => { const [n, l, c] = SCENTS[pick]; $('#sn').textContent = n; $('#sl').textContent = l; $('#sp').textContent = c; sel.value = pick; TB.forEach((b, i) => b.setAttribute('aria-pressed', i === pick)); };
const FR = SCENTS.map(() => ({ v: 0 })); /* how far forward each bottle is */
function choose(i) {
  i = (i + 6) % 6; if (i === pick) return; const old = pick; pick = i; sel.value = i; $('#result').hidden = true; const live = S && !calm && P() > 67 && P() < 80, D = live ? 1 : 0;
  if (S) { S.pick = i; for (const [k, v, d] of [[old, 0, SWAP.out], [i, 1, SWAP.in]]) { const o = FR[k]; o.v = S.f[k]; G.killTweensOf(o); if (D) G.to(o, { v, duration: d, ease: SWAP.ease, onUpdate: () => { S.f[k] = o.v; } }); else S.f[k] = v; } S.spin = 0; S.drag = 0; if (calm) paint(); }
  G.killTweensOf('#swap'); if (!D) { words6(); return; } G.to('#swap', { opacity: 0, duration: .2, onComplete: () => { words6(); G.to('#swap', { opacity: 1, duration: .4 }); } });
}
TB.forEach((b) => { b.onclick = () => choose(+b.dataset.i); }); $('#prev').onclick = () => choose(pick - 1); $('#next').onclick = () => choose(pick + 1); sel.onchange = () => choose(+sel.value); words6();
addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || flatPage() || P() < 66 || P() > 82) return; e.preventDefault(); choose(pick + d); if (taps.contains(document.activeElement)) TB[pick].focus({ preventScroll: true }); });

/* ---------- words follow the score ---------- */
const W = $$('.s').map((e) => ({ e, t: WORDS[e.dataset.s], k: '' })), V = Object.fromEntries($$('.veil').map((e) => [e.classList[1], e])), EO = G.parseEase('power3.out');
function words(p) {
  const on = {}; for (const w of W) { const [a, b, c, d] = w.t, i = calm ? (p >= a && p < d ? 1 : 0) : EO(clamp((p - a) / (b - a))), o = calm ? 1 : 1 - clamp((p - c) / (d - c)), op = i * o, k = op.toFixed(3); on[w.e.dataset.s] = op; if (k === w.k) continue; w.k = k; w.e.style.opacity = op; w.e.style.visibility = op > .01 ? 'visible' : 'hidden'; w.e.style.transform = calm ? '' : `translateY(${((1 - i) * 24 - (1 - o) * 14).toFixed(2)}px)`; }
  const tall = S?.tall; V.v1.style.opacity = on[1]; V.v2.style.opacity = on[2]; V.v3.style.opacity = tall ? Math.max(on[4], on[5]) : 0; V.v6.style.opacity = tall ? on[6] : 0; V.v7.style.opacity = on[7]; B.classList.toggle('pale', p > 22.3 && p < 39.35);
  const six = on[6] > .5; taps.style.display = six ? '' : 'none'; B.classList.toggle('grab', p > 68 && p < 81 || p > 93);
  if (six && S) { const w = innerWidth, h = $('.stage').clientHeight; TB.forEach((b, i) => { const q = [...S.boxes[i]], f = S.boxes[pick]; /* the chosen bottle stands in front: its own area is for turning it */ if (i !== pick && q[3] > f[1] && q[1] < f[3] && q[2] > f[0] && q[0] < f[0]) q[2] = Math.max(q[0] + 44 / w, f[0]); const bw = Math.max(44, (q[2] - q[0]) * w), bh = Math.max(44, (q[3] - q[1]) * h); b.style.width = `${bw}px`; b.style.height = `${bh}px`; b.style.transform = `translate(${(q[0] + q[2]) / 2 * w - bw / 2}px,${(q[1] + q[3]) / 2 * h - bh / 2}px)`; b.style.display = i === pick ? 'none' : ''; }); }
}
/* ---------- going to a place ---------- */
const room = () => $('#top').offsetHeight - innerHeight;
function go(k) { if (flatPage()) { $({ start: '#top', layers: '#layers', scents: '#scents', order: '#order' }[k]).scrollIntoView(); return; } const y = JUMP[k] / 100 * room(); if (calm) scrollTo(0, y); else lenis.scrollTo(y, { duration: JUMP.seconds, easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), force: true }); }
const menu = $('#menu'); $('#menuB').onclick = () => { menu.showModal(); lenis?.stop(); }; $('#menuX').onclick = () => menu.close(); menu.onclose = () => lenis?.start(); menu.onclick = (e) => { if (e.target === menu) menu.close(); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); if (a.dataset.i) choose(+a.dataset.i); if (menu.open) { menu.addEventListener('close', () => setTimeout(go, 0, a.dataset.go), { once: true }); menu.close(); } else go(a.dataset.go); if (a.classList.contains('skip')) setTimeout(() => $('#fn').focus({ preventScroll: true }), calm || flatPage() ? 50 : JUMP.seconds * 1000 + SCRUB * 1000 + 200); });
/* ---------- the order ---------- */
const digits = (v) => v.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\s()-]/g, ''), goodPhone = (v) => { const d = digits(v).replace(/^(\+|00)/, ''); return /^05\d{8}$/.test(d) || /^5\d{8}$/.test(d) || /^9665\d{8}$/.test(d) || (/^(\+|00)/.test(digits(v)) && /^\d{9,15}$/.test(d)); };
const mark = (f, e, bad) => { f.setAttribute('aria-invalid', bad); e.hidden = !bad; return bad; }, fn = $('#fn'), fp = $('#fp'), badName = () => mark(fn, $('#en'), fn.value.trim().length < 2), badPhone = () => mark(fp, $('#ep'), !goodPhone(fp.value));
fn.oninput = () => { if (fn.getAttribute('aria-invalid') === 'true') badName(); }; fp.oninput = () => { if (fp.getAttribute('aria-invalid') === 'true') badPhone(); };
$('#form').onsubmit = (e) => { e.preventDefault(); const a = badName(), b = badPhone(); if (a || b) { $('#result').hidden = true; (a ? fn : fp).focus({ preventScroll: !flatPage() }); return; } const [n, , c] = SCENTS[pick], t = `طلب من شبّاك باريس\nالاسم: ${fn.value.trim()}\nرقم الجوال: ${digits(fp.value)}\nالعطر المختار: ${n}\nالسعر: ${c}`;
  if (ORDER.whatsapp) { open(`https://wa.me/${ORDER.whatsapp}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); return; } if (ORDER.email) { location.href = `mailto:${ORDER.email}?subject=${encodeURIComponent('طلب عطر')}&body=${encodeURIComponent(t)}`; return; }
  $('#text').textContent = t; $('#done').textContent = ''; $('#result').hidden = false; $('#result').focus({ preventScroll: true }); $('#result').scrollIntoView({ block: 'nearest' }); };
$('#copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText($('#text').textContent); } catch { const r = document.createRange(); r.selectNodeContents($('#text')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch { ok = false; } } $('#done').textContent = ok ? 'تم النسخ' : ''; };
/* ---------- turning the bottle by hand ---------- */
{ let x = null, v = 0, t0 = 0; const gl = $('#gl'); gl.addEventListener('pointerdown', (e) => { if (!S || !B.classList.contains('grab')) return; x = e.clientX; v = 0; t0 = performance.now(); S.hold = true; G.killTweensOf(S, 'drag'); gl.setPointerCapture(e.pointerId); B.classList.add('grabbing'); });
  gl.addEventListener('pointermove', (e) => { if (x == null) return; const d = (e.clientX - x) * .010, n = performance.now(); v = v * .6 + d / Math.max(8, n - t0) * .4; t0 = n; x = e.clientX; S.drag += d; if (calm) paint(); });
  const end = () => { if (x == null) return; x = null; B.classList.remove('grabbing'); const far = performance.now() - t0 > 90 ? 0 : v * 260; if (calm) { S.hold = false; return; } G.to(S, { drag: S.drag + far, duration: .8, ease: 'power3.out', onComplete: () => { S.hold = false; } }); }; gl.addEventListener('pointerup', end); gl.addEventListener('pointercancel', end); }
/* ---------- the film ---------- */
const size = () => { const c = $('.stage'); S.resize(c.clientWidth, c.clientHeight, Math.min(devicePixelRatio || 1, cap)); };
const onSize = (f) => { let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130 && few) return; w = innerWidth; h = innerHeight; f(); }); };
let slow = .016, seen = 0, aimX = 0, aimY = 0, was = 0;
function frame(dt) { clock += dt; const p = P(), k = 1 - Math.exp(-dt * 4); S.ptr[0] += (aimX - S.ptr[0]) * k; S.ptr[1] += (aimY - S.ptr[1]) * k; if (was > 67 && was < 82 !== (p > 67 && p < 82)) { const n = Math.round(S.drag / (2 * Math.PI)) * 2 * Math.PI; G.to(S, { drag: n, duration: .8, ease: 'power2.out', overwrite: true }); } was = p; S.draw(p, clock); words(p); }
function film() {
  $('#top').style.height = `${TRACK}vh`; G.registerPlugin(window.ScrollTrigger); history.scrollRestoration = 'manual'; lenis = new window.Lenis({ lerp: .1 }); lenis.on('scroll', window.ScrollTrigger.update); G.ticker.lagSmoothing(0);
  G.to(st, { p: 100, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: SCRUB } }); size(); onSize(size); S.intro = 0; G.to(S, { intro: 1, duration: INTRO.s, ease: INTRO.ease }); G.from('.s1 h1', { opacity: 0, y: 24, duration: .9, ease: 'power3.out', clearProps: 'all' });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; aimX = e.clientX / innerWidth * 2 - 1; aimY = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  G.ticker.add((t) => { lenis.raf(t * 1000); if (document.hidden) { last = t; return; } const raw = t - last; last = t; if (frozen == null) frame(Math.min(.05, raw || .016));
    /* a slow machine gets fewer pixels, not fewer frames */
    if (raw < .5 && ++seen > 40) { slow = slow * .96 + raw * .04; if (seen > 140 && slow > .030 && cap > .7) { cap = Math.max(.65, Math.min(cap, devicePixelRatio || 1) * .8); seen = 60; slow = .016; size(); } } });
}
/* reduced motion: one still view per scene, changed with a fade */
function paint() { S.draw(STILLS[scene], 6); words(STILLS[scene]); }
function stills() { B.classList.add('still'); S.calm = true; size(); const f = () => { const p = scrollY / room() * 100, n = SPLIT.filter((x) => p >= x).length; st.p = STILLS[n]; if (n === scene) return; const first = scene < 0; scene = n; if (first) { paint(); return; } const c = $('#gl'); c.style.opacity = 0; setTimeout(() => { paint(); c.style.opacity = 1; }, 200); }; addEventListener('scroll', f, { passive: true }); f(); onSize(() => { size(); paint(); }); }
function page() { B.classList.add('flat'); $('.poster').hidden = false; }
(async () => {
  let ok = !/[?&]nogl/.test(location.search) && !!(() => { try { return document.createElement('canvas').getContext('webgl2'); } catch { return null; } })();
  if (ok) try { const { makeStage } = await import('./stage.js'); S = await makeStage($('#gl'), few); await S.ready(); } catch (e) { console.warn('No 3D here:', e.message); ok = false; S = null; }
  if (!ok) page(); else if (calm) stills(); else film(); if (location.hash && ok) { const k = location.hash.slice(1); if (JUMP[k] != null && k !== 'seconds') setTimeout(() => go(k), 60); }
  window.shubbak = { st, go, choose, get S() { return S; }, get pick() { return pick; }, set(p, t = 6.2) { frozen = p; S.draw(p, t - .01); S.draw(p, t); words(p); }, free() { frozen = null; } }; B.dataset.ready = '1';
})();
