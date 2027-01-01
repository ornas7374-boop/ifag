import * as T from 'three';
import { ITEMS, RACK, sizesOf, suggest, ar } from './data.js';
import { load, garment } from './clothes.js';
import { stage, RAIL, HOOK } from './stage.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), G = window.gsap, root = document.documentElement;
const smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), thumb = (id, c) => `assets/t-${id}-${c}.webp`;
let S, items = [], live = [], pos = 7, aim = 7, vel = 0, drag = null, sel = null, k = 0, cur = null, hover = null, busy = true, state = 'load';
const view = { x: 0, y: 1.0, d: 4.3 }, spin = { a: 0, v: 0, to: null }, P = { x: 9, vx: 0 };
/* bag */
let bag = []; try { bag = JSON.parse(localStorage.dolab || '[]').filter(l => ITEMS[l.id]?.colors[l.c] && l.n > 0); } catch {}
const inBag = (id, c) => bag.some(l => l.id === id && l.c === c);
function save() { try { localStorage.dolab = JSON.stringify(bag); } catch {} const n = bag.reduce((a, l) => a + l.n, 0); $('#count').hidden = !n; $('#count').textContent = ar(n); $('#bagb').setAttribute('aria-label', n ? `السلة، فيها ${ar(n)}` : 'السلة فاضية');
  for (const it of items) { const e = inBag(it.id, it.c); if (it.empty && !e) { it.body.visible = true; it.body.position.set(0, it.by, 0); G.fromTo(it.body.scale, { x: .01, y: .01, z: .01 }, { x: 1, y: 1, z: 1, duration: still ? .01 : .6, ease: 'back.out(1.4)' }); } else if (e && !it.flying) it.body.visible = false; it.empty = e; } if (cur) label(cur, true); }
const total = () => bag.reduce((a, l) => a + l.n * ITEMS[l.id].price, 0);
function lines() { $('#lines').innerHTML = bag.map((l, i) => `<div class="line"><img src="${thumb(l.id, l.c)}" alt="" width="76" height="96"><div><b>${ITEMS[l.id].full}</b><small>${ITEMS[l.id].colors[l.c][0]}، مقاس <bdi>${l.s}</bdi></small><small>${ar(ITEMS[l.id].price * l.n)} ريال</small></div><div class="qty"><button data-i="${i}" data-n="1" aria-label="زيد وحدة">+</button><span>${ar(l.n)}</span><button data-i="${i}" data-n="-1" aria-label="نقّص وحدة">−</button></div></div>`).join('') || '<p>السلة فاضية. طلّع قطعة من العلّاقة وحطها هنا.</p>'; $('#order').hidden = !bag.length; $('#sum').textContent = ar(total()) + ' ريال'; }
$('#lines').onclick = e => { const b = e.target.closest('button'); if (!b) return; const l = bag[b.dataset.i]; l.n += +b.dataset.n; if (l.n < 1) bag.splice(b.dataset.i, 1); save(); lines(); };
const showBag = () => { lines(); $('#bag').showModal(); }; $('#bagb').onclick = showBag; $('.x').onclick = () => $('#bag').close(); $('#bag').onclick = e => { if (e.target === $('#bag')) $('#bag').close(); };
let tt; const toast = t => { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 2600); };
$('#order').onsubmit = async e => { e.preventDefault(); const t = `طلب من دولاب\nالاسم: ${$('#who').value}\nالمدينة: ${$('#city').value}\n\n${bag.map(l => `${ITEMS[l.id].full}، ${ITEMS[l.id].colors[l.c][0]}، مقاس ${l.s}، العدد ${l.n}: ${l.n * ITEMS[l.id].price} ريال`).join('\n')}\n\nالمجموع: ${total()} ريال`;
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); $('#bag').append(a); a.select(); try { ok = document.execCommand('copy'); } catch {} a.remove(); } const b = $('#order .cta'); b.textContent = ok ? 'انتسخ الطلب' : 'ما انتسخ، جرّب مرة ثانية'; setTimeout(() => b.textContent = 'انسخ الطلب', 2400); };
/* the word and labels follow whatever hangs in the middle */
let shown = ''; function label(it, force) { if (cur === it && !force) return; cur = it; const d = ITEMS[it.id]; root.style.setProperty('--stage', d.stage); S?.r && fogTo(d.stage); $('#nname').textContent = d.full; $('#nmeta').textContent = it.empty ? 'هذي في سلتك' : `${d.colors[it.c][0]}، ${ar(d.price)} ريال`; $('#openb').textContent = it.empty ? 'شوف السلة' : 'طلّع القطعة';
  const i = items.indexOf(it), r = live.indexOf(it); $('#range').value = i; $('#range').setAttribute('aria-valuetext', `${d.full} ${d.colors[it.c][0]}`); [...$('#ticks').children].forEach((t, j) => t.classList.toggle('on', i === j)); $('#prev').disabled = r >= live.length - 1; $('#next').disabled = r <= 0;
  if (shown === it.id) return; shown = it.id; const old = [...$('#word').children], o = old.pop(), n = document.createElement('span'); n.textContent = d.name; for (const x of old) { G.killTweensOf(x); x.remove(); } G.killTweensOf(o); $('#word').append(n); if (still || !o.textContent) o.remove(); else { G.to(o, { yPercent: -34, opacity: 0, duration: .35, ease: 'power2.in', onComplete: () => o.remove() }); G.from(n, { yPercent: 30, opacity: 0, duration: .8, delay: .16, ease: 'expo.out' }); } }
const stageC = new T.Color(), fogTo = c => { stageC.set(c); };
/* rack movement */
const go = i => { aim = clamp(i, 0, live.length - 1); vel = 0; drag = null; hint(); };
const hint = () => $('#hint').classList.add('gone');
$('#prev').onclick = () => go(Math.round(aim) + 1); $('#next').onclick = () => go(Math.round(aim) - 1);
$('#range').oninput = e => { let i = +e.target.value, b = live.reduce((a, it) => Math.abs(items.indexOf(it) - i) < Math.abs(items.indexOf(a) - i) ? it : a); go(live.indexOf(b)); };
$('#cats').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; for (const x of $('#cats').children) x.setAttribute('aria-pressed', x === b); const c = b.dataset.c, keep = cur; live = items.filter(it => c === 'all' || ITEMS[it.id].cat === c); items.forEach((it, i) => { it.on = live.includes(it); $('#ticks').children[i].classList.toggle('off', !it.on); }); const n = live.includes(keep) ? live.indexOf(keep) : live.length >> 1; pos = n; go(n); label(live[n], true); };
const world = e => { const v = new T.Vector3(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, .5).unproject(S.cam).sub(S.cam.position); return S.cam.position.x - v.x * S.cam.position.z / v.z; };
const pick = x => { let b = null, bd = 9; for (const it of live) { const d = Math.abs(it.x - x), r = Math.abs(it.d) < .5 ? .30 : .075; if (d < r + .03 && d - r < bd) { bd = d - r; b = it; } } return b; };
const C = $('#c');
C.onpointerdown = e => { if (busy) return; C.setPointerCapture(e.pointerId); drag = { x: e.clientX, x0: e.clientX, t: e.timeStamp, t0: e.timeStamp, v: 0 }; C.classList.add('grab'); spin.to = null; };
C.onpointermove = e => { if (!S || busy) return; const x = world(e); if (drag) { const now = e.timeStamp, dx = e.clientX - drag.x, dt = Math.max(8, now - drag.t); drag.v = drag.v * .6 + dx / dt * .4; drag.x = e.clientX; drag.t = now;
    if (sel) { spin.a += dx * .009; spin.v = drag.v * 9; } else { const m = dx / innerHeight * 2.2 / .19; pos -= m * (pos < 0 && m > 0 || pos > live.length - 1 && m < 0 ? .3 : 1); aim = pos; if (Math.abs(e.clientX - drag.x0) > 12) hint(); } }
  else if (!sel && e.pointerType === 'mouse') { const v = clamp((x - P.x) * 60, -6, 6); if (Math.abs(P.x) < 5 && !still) for (const it of live) { const n = 1 - Math.abs(it.x - x) / .2; if (n > 0) { it.sv += v * n * .10; it.tv += v * n * .35; } } P.x = x; const y = e.clientY / innerHeight; hover = y > .12 && y < .8 ? pick(x) : null; C.style.cursor = hover ? 'pointer' : ''; } };
C.onpointerup = C.onpointercancel = e => { if (!drag) return; const d = drag; drag = null; C.classList.remove('grab'); const tap = Math.abs(e.clientX - d.x0) < 7 && e.timeStamp - d.t0 < 500; if (sel) return; if (tap && e.type === 'pointerup') { const it = pick(world(e)); if (it) Math.abs(it.d) < .5 ? open(it) : go(live.indexOf(it)); return; }
  if (e.timeStamp - d.t > 90) d.v = 0; aim = clamp(Math.round(pos - d.v * 230 / innerHeight * 2.2 / .19), 0, live.length - 1); };
C.onpointerleave = () => { hover = null; P.x = 9; };
let wa = 0; addEventListener('wheel', e => { if (busy || $('#bag').open || document.body.classList.contains('noweb')) return; if (sel) { if (!e.target.closest('#item')) spin.v += (e.deltaY + e.deltaX) * .006; return; } wa += e.deltaY + e.deltaX; if (Math.abs(wa) > 46) { go(Math.round(aim) + Math.sign(wa)); wa = 0; } }, { passive: true });
addEventListener('keydown', e => { if (busy || $('#bag').open || e.target.matches('input')) return; if (sel) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') spin.v -= 3; else if (e.key === 'ArrowRight') spin.v += 3; return; } if (e.key === 'ArrowRight') go(Math.round(aim) + 1); if (e.key === 'ArrowLeft') go(Math.round(aim) - 1); if (e.key === 'Enter' && e.target === document.body) open(live[Math.round(aim)]); });
$('#openb').onclick = () => open(live[clamp(Math.round(aim), 0, live.length - 1)]); $('#home').onclick = e => { e.preventDefault(); if (sel) close(); else go(live.length >> 1); };
/* one garment, taken off the rack */
let pickC = 0, pickS = '';
function open(it) { if (busy || sel || !it) return; if (it.empty) { showBag(); return; } busy = true; hover = null; hint(); const d = ITEMS[it.id]; aim = live.indexOf(it); if (S) { pos = still ? aim : pos; } label(it); sel = it; state = 'open'; spin.a = 0; spin.v = still ? 0 : 1.2; pickC = it.c; pickS = '';
  $('#iname').textContent = d.full; $('#iline').textContent = d.line; $('#iprice').textContent = ar(d.price); $('#ifit').textContent = d.fit; $('#cname').textContent = d.colors[it.c][0];
  $('#cols div').innerHTML = d.colors.map(([n, h], i) => `<label><input type="radio" name="col" value="${i}" ${i === it.c ? 'checked' : ''} aria-label="${n}"><i style="background-color:${h}"></i></label>`).join('');
  $('#sizes div').innerHTML = sizesOf(it.id).map(s => `<label><input type="radio" name="size" value="${s}"><span dir="ltr">${s}</span></label>`).join(''); $('#fit').hidden = it.id === 'shemagh'; $('#fit').open = false; $('#add').textContent = 'حطها في السلة'; advise();
  $('#item').hidden = false; $('#item').scrollTop = 0; document.body.classList.add('open'); G.to(anim, { k: 1, duration: still ? .01 : 1.15, ease: 'power3.inOut', onComplete: () => { busy = false; $('#iname').focus({ preventScroll: true }); } }); if (!still) G.fromTo('#item>*', { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .7, stagger: .05, delay: .35, ease: 'power3.out', clearProps: 'transform,opacity' }); }
function close(done) { if (busy || !sel) return; busy = true; state = 'rack'; const it = sel, base = it.c; if (S) tint(it, ITEMS[it.id].colors[base][1], .5); spin.a = ((spin.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; spin.v = 0; spin.to = 0; document.body.classList.remove('open'); $('#item').hidden = true;
  G.to(anim, { k: 0, duration: still ? .01 : .95, ease: 'power3.inOut', onComplete: () => { sel = null; busy = false; it.sv += still ? 0 : .5; $('#openb').focus({ preventScroll: true }); done?.(); } }); }
const anim = { k: 0 }; const tint = (it, h, t = .6) => { const c = new T.Color(h); G.to(it.u.uTint.value, { r: c.r, g: c.g, b: c.b, duration: still ? .01 : t }); };
$('#back').onclick = () => close();
$('#cols').onchange = e => { pickC = +e.target.value; const c = ITEMS[sel.id].colors[pickC]; $('#cname').textContent = c[0]; if (S) tint(sel, c[1]); };
$('#sizes').onchange = e => { pickS = e.target.value; $('#add').textContent = 'حطها في السلة'; };
function advise() { const h = +$('#h').value, w = +$('#w').value; if (!sel || h < 140 || h > 210 || w < 35 || w > 180) { $('#sug').textContent = ''; return; } const s = suggest(sel.id, h, w); $('#sug').innerHTML = `الأقرب لك <bdi>${s}</bdi>، واخترناه لك. تقدر تغيّره.`; const r = $(`#sizes input[value="${s}"]`); if (r) { r.checked = true; pickS = s; $('#add').textContent = 'حطها في السلة'; } }
$('#fit').ontoggle = () => { if ($('#fit').open) $('#item').scrollTo({ top: 9999, behavior: still ? 'auto' : 'smooth' }); };
$('#h').oninput = $('#w').oninput = advise;
$('#add').onclick = () => { if (busy || !sel) return; if (!pickS) { $('#add').textContent = 'اختر المقاس أول'; $('#sizes input').focus(); $('#sizes').scrollIntoView({ block: 'nearest' }); if (!still) G.fromTo('#sizes div', { x: 0 }, { keyframes: { x: [0, -7, 6, -3, 0] }, duration: .4 }); return; }
  const it = sel, id = it.id, c = pickC, s = pickS, put = () => { const l = bag.find(l => l.id === id && l.c === c && l.s === s); l ? l.n++ : bag.push({ id, c, s, n: 1 }); save(); toast(`${ITEMS[id].full} في سلتك`); G.fromTo('#count', { scale: 1.7 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); };
  if (!S || still) { put(); close(); return; } busy = true; it.flying = true; const b = $('#bagb').getBoundingClientRect(), v = new T.Vector3((b.left + b.width / 2) / innerWidth * 2 - 1, 1 - (b.top + b.height / 2) / innerHeight * 2, .5).unproject(S.cam).sub(S.cam.position).normalize().multiplyScalar(2.2).add(S.cam.position); it.root.worldToLocal(v);
  G.timeline({ onComplete() { it.flying = false; it.body.position.set(0, it.by, 0); it.body.rotation.set(0, 0, 0); it.body.scale.setScalar(1); put(); if (!it.empty) it.body.visible = true; busy = false; close(); } }).to(it.body.position, { y: '+=.10', duration: .28, ease: 'power2.out' }).to(it.body.position, { x: v.x, y: v.y, z: v.z, duration: .62, ease: 'power2.in' }).to(it.body.scale, { x: .04, y: .04, z: .04, duration: .62, ease: 'power2.in' }, '<').to(it.body.rotation, { z: .9, duration: .62, ease: 'power1.in' }, '<').set(it.body, { visible: false }); it.sv += 1.2; };
/* frame */
const tmp = new T.Vector3(); let last = 0, slow = 0, frames = 0;
export function step(dt, t) {
  k = anim.k; const phone = innerWidth <= 820 || S.aspect < .9;
  if (!drag) { const f = still ? 1 : 1 - Math.exp(-dt * 5.5); pos += (aim - pos) * f; if (Math.abs(aim - pos) < .0008) pos = aim; }
  if (!drag && sel) { if (spin.to !== null) spin.a += (spin.to - spin.a) * (1 - Math.exp(-dt * 7)); else { spin.a += spin.v * dt; spin.v *= Math.exp(-dt * 2.4); } }
  const near = live[clamp(Math.round(pos), 0, live.length - 1)]; if (!sel && near) label(near);
  const open_ = phone ? .34 : .47, gap = .118; let lo = 9, hi = -9; const side = (view.v || 2) * S.aspect * .67 + .1;
  for (const it of items) { const r = live.indexOf(it); it.off += ((it.on ? 0 : 1) - it.off) * (still ? 1 : 1 - Math.exp(-dt * 5)); if (r >= 0) it.r = r; const d = it.d = it.r - pos, a = Math.abs(d), s = Math.sign(d) || 1, m = smooth(a);
    let x = d * gap + s * open_ * m + s * smooth((a - .4) * 1.6) * k * (phone ? 1.4 : side); x += s * it.off * 4.2 + (1 - it.in) * -3.4; const isSel = it === sel, hv = it === hover && a > .5 ? 1 : 0; it.hv += (hv - it.hv) * (1 - Math.exp(-dt * 9));
    const nx = x, v = clamp((nx - it.x) / dt, -9, 9), acc = (v - it.v) / dt; it.v = v; it.x = nx; if (still) { it.sw = it.tw = 0; } else { it.sv += (-clamp(acc, -60, 60) * .016 - it.sw * 38 - it.sv * 3.1) * dt; it.sw = clamp(it.sw + it.sv * dt, -.45, .45); it.tv += (-it.tw * 46 - it.tv * 3.6 + v * 1.2) * dt; it.tw = clamp(it.tw + it.tv * dt, -.6, .6); }
    const yaw = 1.23 * m * (1 - .28 * it.hv) + (isSel ? spin.a * smooth(k * 1.4) : 0) + it.tw * .55, idle = still ? 0 : Math.sin(t * .8 + it.r * 1.7) * .006, e = isSel ? k : 0;
    it.pivot.position.set(x, RAIL + e * .03, e * .5 + it.hv * .07); it.pivot.rotation.z = it.sw * .62 + idle; it.yaw.rotation.y = yaw; const b = it.sw * .55 + idle; it.u.uSway.value.set(b * Math.cos(yaw), b * Math.sin(yaw) + (still ? 0 : Math.sin(t * .6 + it.r) * .008), it.tw * .5);
    it.bare(!it.body.visible); it.mesh.castShadow = Math.abs(d) < 7; it.u.uDim.value = isSel ? 1 : (1 - .45 * k); it.pivot.visible = Math.abs(x) < 2.5 * Math.max(1, S.aspect / 1.6) && it.off < .98; if (it.on) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
  S.posts[0].position.x += (Math.min(lo - .34, -1.2) - S.posts[0].position.x) * (still ? 1 : 1 - Math.exp(-dt * 8)); S.posts[1].position.x += (Math.max(hi + .34, 1.2) - S.posts[1].position.x) * (still ? 1 : 1 - Math.exp(-dt * 8)); const w = S.posts[1].position.x - S.posts[0].position.x; S.bar.scale.x = Math.max(.1, w); S.bar.position.x = S.posts[0].position.x + w / 2;
  // framing: whole rack, or one garment beside its text
  const ih = innerHeight, hp = phone ? 122 : 68, bot = phone ? 176 : ih < 640 ? 104 : 118, tan = Math.tan(Math.PI / 12), it = sel, H = it ? -it.low + .22 : 1.6; // the rail always sits just under the header
  const v0 = 1.60 * ih / (ih - hp - bot), y0 = RAIL - v0 * (.5 - (hp + 6) / ih), hq = 72, wide = it?.id === 'pants' ? .66 : it?.id === 'farwa' || it?.id === 'bisht' ? 1.04 : .9;
  const v1 = Math.max(H * ih / ((phone ? ih * .44 : ih - 26) - hq), wide / S.aspect / (phone ? 1 : .5)), y1 = RAIL + .02 - v1 * (.5 - (hq + 8) / ih), x1 = phone ? 0 : v1 * S.aspect * .17;
  view.v = v1; view.x = x1 * k; view.y = y0 + (y1 - y0) * k; view.d = v0 / (2 * tan) + (v1 / (2 * tan) + .45 - v0 / (2 * tan)) * k; S.cam.position.set(view.x + (still ? 0 : Math.sin(t * .23) * .02), view.y, view.d); S.cam.lookAt(view.x, view.y, 0);
  $('#word').style.transform = `translate3d(${((pos - Math.round(pos)) * 2.2 * (1 - k) - 17 * k * (phone ? 0 : 1)).toFixed(2)}vw,${phone ? (-19 * k).toFixed(2) : 0}svh,0)`;
  S.key.intensity = 58 + 22 * k; S.fogU.value.lerp(stageC, 1 - Math.exp(-dt * 4));
}
function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (document.hidden) return; step(dt, now / 1000); S.r.render(S.scene, S.cam); if (!window.dolab.fixed && ++frames > 40) { slow = slow * .95 + (dt > .027 ? .05 : 0); if (slow > .6) { slow = 0; frames = 0; if (!S.lower()) { S.r.shadowMap.enabled = false; S.key.castShadow = false; window.dolab.fixed = true; } } } }
/* start */
$('#ticks').innerHTML = RACK.map(r => `<i style="background:${ITEMS[r.id].colors[r.c][1]}"></i>`).join('');
function flat() { document.body.classList.remove('loading'); document.body.classList.add('noweb'); S = null; items = live = RACK.map(r => ({ ...r, body: { visible: true, position: { set() {} }, scale: {} } })); $('#flat').hidden = false; const draw = () => { $('#flat div').innerHTML = live.map((it, i) => `<button data-i="${i}"><img src="${thumb(it.id, it.c)}" alt="" loading="lazy"><b>${ITEMS[it.id].full}</b><br>${ITEMS[it.id].colors[it.c][0]}، ${ar(ITEMS[it.id].price)} ريال</button>`).join(''); }; draw(); $('#flat').onclick = e => { const b = e.target.closest('button'); if (b) open(live[b.dataset.i]); }; $('#cats').addEventListener('click', draw); busy = false; state = 'rack'; save(); }
window.dolab = { get S() { return S; }, get items() { return items; }, get live() { return live; }, get pos() { return pos; }, set pos(v) { pos = aim = v; }, get sel() { return sel; }, state: () => busy ? 'busy' : state, open, close, go, step, spin, view, anim, G };
(async () => {
  try { S = stage(C); } catch { return flat(); }
  try { const bar = $('#load b'); await load(p => bar.style.scale = `${p} 1`); const { fog } = await import('./clothes.js'); S.fogU = fog.stage;
    items = RACK.map((r, i) => { const g = garment(r), pivot = new T.Group(), yaw = new T.Group(); g.root.position.y = -HOOK; yaw.add(g.root); pivot.add(yaw); S.scene.add(pivot); return Object.assign(g, { pivot, yaw, by: g.body.position.y, on: true, off: 0, r: i, d: 0, x: 0, v: 0, sw: 0, sv: 0, tw: 0, tv: 0, hv: 0, in: still ? 1 : 0 }); }); live = items.slice(); pos = aim = 5; addEventListener('resize', S.size);
    await document.fonts.ready; step(.016, 0); for (const it of items) it.pivot.visible = true; await S.r.compileAsync(S.scene, S.cam); S.r.render(S.scene, S.cam);
    save(); document.body.classList.remove('loading'); last = performance.now(); S.r.setAnimationLoop(loop);
    if (still) { busy = false; state = 'rack'; } else { G.to(items.slice().reverse(), { in: 1, duration: 1.5, stagger: .035, ease: 'power3.out', onComplete: () => { busy = false; state = 'rack'; } }); G.from('#rack>*,header>*', { y: 20, opacity: 0, duration: .8, stagger: .06, delay: .9, ease: 'power3.out', clearProps: 'all' }); }
  } catch (e) { console.warn(e); flat(); }
})();
