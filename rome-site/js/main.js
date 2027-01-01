import { PLACES, deg, map, icon } from './data.js';
import { mono, bezier, INTRO, CARD, FLOAT, TILT, OPEN, RING, CAPTION } from './timing.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, body = document.body;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), N = PLACES.length;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rome-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rome-' + k, JSON.stringify(v)); } catch { /* private window: lasts for this visit */ } } };
const known = (a) => (Array.isArray(a) ? a.filter((i) => PLACES.some((p) => p.id === i)) : []);
let saved = known(store.get('saved', [])), links = known(store.get('links', [])), big = store.get('text', 0) ? 1 : 0;
let view = PLACES.map((_, i) => i), only = false, pos = 0, goal = 0, tw = null, hist = [0], hi = 0, drag = 0;
const cur = () => view[((Math.round(goal) % view.length) + view.length) % view.length], place = () => PLACES[cur()], loops = () => view.length >= 5;

/* build */
const rb = (a, i, l, x = '') => `<button class="rb" type="button" data-a="${a}" aria-label="${l}" title="${l}" ${x}>${icon(i)}</button>`;
$('#bar').innerHTML = `<div>${rb('grid', 'grid', 'All landmarks')}${rb('back', 'left', 'Back')}${rb('fwd', 'right', 'Forward')}</div>
<form class="field" role="search"><button type="button" data-a="size" aria-label="Larger text" title="Larger text" aria-pressed="false"><span>ᴀA</span></button><svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 11h12v9H6z"/><path d="M8.500 11V7.500a3.500 3.500 0 0 1 7 0V11" stroke-width="2"/></svg><input class="addr" aria-label="Find a landmark" placeholder="Rome Explorer" autocomplete="off" enterkeyhint="go"><button type="button" data-a="mic" aria-label="Search by voice" title="Search by voice">${icon('mic')}</button></form>
<div>${rb('plus', 'plus', 'Add to saved links')}${rb('share', 'share', 'Share')}${rb('copy', 'copy', 'Copy details')}</div>`;
$('#side').innerHTML = [['links', 'clip', 'Saved links'], ['favs', 'heart', 'Show favourites only'], ['me', 'user', 'Profile']].map(([a, i, l]) => `<button type="button" data-a="${a}" aria-label="${l}" title="${l}">${icon(i)}</button>`).join('');
$('#ring').innerHTML = PLACES.map((p, i) => `<article class="card" data-i="${i}" aria-roledescription="slide" aria-label="${p.name}"><div class="clip"><img src="img/${p.id}-card.webp" alt="" draggable="false"><i></i><div class="mini"><b>${p.name}</b><span>${p.sub}</span></div>
<div class="full"><h2>${p.name}<small></small></h2><p>${p.text}</p><address>${icon('pin')}${p.addr}<br>${deg(p.at)}</address></div></div><button class="chip" type="button" data-a="expand">${icon('expand')}Expand</button>${rb('more', 'dots', `More about ${p.name}`).replace('class="rb"', 'class="rb more"')}</article>`).join('');
$('#pill').innerHTML = `${rb('prev', 'left', 'Previous landmark')}<img src="img/thumb.webp" alt=""><p><b>Rome</b>Eternal City<br>Timeless Beauty</p>${rb('save', 'heart', 'Save')}${rb('next', 'right', 'Next landmark')}`;
const cards = $$('.card'), front = () => cards[cur()];

/* sizes: three layouts share one ring */
let W = 420, H = 585, mob = false;
function size() {
  const w = innerWidth, h = innerHeight, nar = w < 1000, low = !nar && h < 720; mob = w < 620; body.classList.toggle('nar', nar); body.classList.toggle('mob', mob); body.classList.toggle('low', low);
  const v = (k, x) => root.style.setProperty('--' + k, typeof x === 'number' ? x + 'px' : x); let barT, barH = 56, cardT, pillH = 88, gap;
  if (low) { barT = 12; barH = 50; cardT = 74; pillH = 66; gap = 10; H = Math.max(300, h - cardT - pillH - gap - 30); W = Math.min(H * .9, w * .36); }
  else if (nar) { barT = mob ? 12 : 26; barH = mob ? 48 : 56; cardT = barT + barH + 64; pillH = mob ? 80 : 88; gap = 18; W = mob ? Math.min(340, w - 50) : Math.min(420, w * .43); H = Math.min(W / .72, h - cardT - pillH - gap - 40); }
  else { const k = clamp((h - 720) / 180, 0, 1); barT = 22 + 44 * k; cardT = 94 + 56 * k; gap = 18 + 7 * k; H = Math.min(700, h - cardT - gap - pillH - 34 - 18 * k); W = Math.min(H * .72, w * .361); H = Math.min(H, W / .71); }
  if (nar && !mob) { const free = h - cardT - H - gap - pillH - 40; if (free > 0) cardT += Math.min(110, free * .4); }
  v('W', W); v('H', H); v('barT', barT); v('barH', barH); v('cardT', cardT); v('pillH', pillH); v('pillT', cardT + H + gap); v('dotT', cardT + H + gap + pillH + (low ? 3 : 12)); v('midY', cardT + H * .57); v('h1', String(clamp(W * .076, 25, 36))); v('p', String(clamp(W * .0336, low || mob ? 13.5 : 14, 15.5))); draw();
}

/* drawing */
const ease = bezier(CARD.ease); let t0 = performance.now(), tx = 0, ty = 0, mx = 0, my = 0, introOn = !calm.matches;
const gapOf = (k) => { let d = k - pos; const n = view.length; if (loops()) d = ((d + n / 2) % n + n) % n - n / 2; return d; };
function draw(now = performance.now()) {
  const T = introOn ? now - t0 : 1e9, f = (k) => mono(INTRO[k], T), fan = f('fan'), fr = f('front');
  $('#room').style.opacity = f('room'); const b = $('#bar').style; b.opacity = f('bar'); b.transform = `translateY(${-20 * (1 - f('bar'))}px)`; const r = f('rest'); for (const q of ['#side', '#pill', '#dots']) { const s = $(q).style; s.opacity = r; s.transform = `translateY(${16 * (1 - r)}px)`; }
  const bob = calm.matches ? 0 : Math.sin(now / FLOAT.ms * Math.PI * 2) * FLOAT.px * r;
  $('#ring').style.transform = `translateY(${bob}px) rotateX(${-ty}deg) rotateY(${tx}deg)`; $('#room').style.transform = `translate(${-tx * 2.4}px,${-ty * 2}px)`;
  const at = new Map(view.map((c, k) => [c, gapOf(k)]));
  cards.forEach((c, i) => {
    const d = at.has(i) ? at.get(i) : 9, a = Math.abs(d), s = Math.sign(d), st = c.style; if (a >= 3) { st.visibility = 'hidden'; st.opacity = 0; return; }
    const g = (n) => mono(RING, a, n), side = clamp(a, 0, 1), k = 1 - side + side * fan, full = clamp(1 - a * 2.2, 0, 1), scale = (g(4) * k + (1 - k) * .8) * (1 - (1 - side) * .08 * (1 - fr));
    st.visibility = 'visible'; st.opacity = g(5) * ((1 - side) * fr + side * fan); st.zIndex = 100 - Math.round(a * 10);
    st.transform = `translate3d(${s * g(1) * W * k}px,${g(7) * W * k}px,${g(2) * W * k - (a > .02 ? 1 : 0)}px) rotateY(${-s * g(3) * k}deg) scale(${scale})`;
    st.setProperty('--full', full); st.setProperty('--mini', clamp(a * 2.2 - 1.1, 0, 1)); st.setProperty('--shade', g(6)); st.setProperty('--cx', (d < 0 ? mono(CAPTION.left, a) : mono(CAPTION.right, a)) + '%');
    const im = c._im ??= $('img', c); im.style.transform = `translateX(${-50 + clamp(d, -1, 1) * 11.5}%)`;
  });
}
function loop(now) {
  let hot = introOn || tw || !calm.matches;
  if (tw) { const x = (now - tw.t) / tw.ms; pos = tw.a + (tw.b - tw.a) * ease(clamp(x, 0, 1)); if (x >= 1) { pos = tw.b; tw = null; } }
  if (introOn && now - t0 > INTRO.end) introOn = false;
  if (!calm.matches) { tx += (mx * TILT.deg - tx) * TILT.follow; ty += (my * TILT.deg - ty) * TILT.follow; }
  if (hot && !document.hidden && !$('#big').open) draw(now); requestAnimationFrame(loop);
}

/* state */
const scrim = () => cards.forEach((c) => c.style.setProperty('--sc', `${H - $('h2', c).offsetTop + H * .09}px`));
function sync() {
  const n = view.length, k = ((Math.round(goal) % n) + n) % n, p = place(); cards.forEach((c, i) => { const f = i === cur(); c.classList.toggle('front', f); c.setAttribute('aria-hidden', !f); c.tabIndex = -1; $('small', c).textContent = `${view.indexOf(i) + 1} / ${n}`; });
  $('#dots').innerHTML = view.map((c, i) => `<button type="button" data-k="${i}" aria-label="${PLACES[c].name}"${i === k ? ' aria-current="true"' : ''}></button>`).join('');
  const s = $('[data-a=save]'), on = saved.includes(p.id); s.setAttribute('aria-pressed', on); s.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${p.name}`); s.title = on ? 'Saved' : 'Save';
  const fv = $('[data-a=favs]'); fv.setAttribute('aria-pressed', only); $('[data-a=size]').setAttribute('aria-pressed', !!big); root.style.setProperty('--t', big ? 1.14 : 1); scrim();
  $('[data-a=back]').disabled = hi < 1; $('[data-a=fwd]').disabled = hi >= hist.length - 1; $('[data-a=prev]').disabled = !loops() && k === 0; $('[data-a=next]').disabled = !loops() && k === n - 1;
}
function turn(to, log = true) {
  if (!loops()) to = clamp(to, 0, view.length - 1); if (to === goal && pos === goal) return; goal = to; if (calm.matches) { pos = goal; fade(); } else tw = { a: pos, b: goal, t: performance.now(), ms: CARD.ms };
  if (log) { hist = hist.slice(0, hi + 1); hist.push(cur()); hi = hist.length - 1; } sync(); say(place().name);
}
const fade = () => { draw(); $('#ring').animate([{ opacity: 0 }, { opacity: 1 }], 200); };
function show(i, log = true) { if (!view.includes(i)) { only = false; view = PLACES.map((_, k) => k); pos = goal = Math.max(0, view.indexOf(cur())); } let d = view.indexOf(i) - goal; const n = view.length; if (loops()) d = ((d + n / 2) % n + n) % n - n / 2; turn(Math.round(goal + d), log); }
function filter(on) { const keep = cur(); only = on; view = on ? PLACES.map((_, i) => i).filter((i) => saved.includes(PLACES[i].id)) : PLACES.map((_, i) => i); tw = null; pos = goal = Math.max(0, view.indexOf(keep)); hist = [cur()]; hi = 0; sync(); calm.matches ? fade() : $('#ring').animate([{ opacity: 0 }, { opacity: 1 }], 260); draw(); }
let tt; const say = (m, loud) => { const t = $('#toast'); t.textContent = m; if (!loud) return; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };

/* small panels */
const pop = $('#pop'); let owner = null;
function open(btn, name, html) {
  if (owner === btn) return shut(); owner = btn; pop.innerHTML = html; pop.hidden = false; pop.setAttribute('aria-label', name); btn.setAttribute('aria-expanded', true);
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, right = r.left < 100 && !body.classList.contains('nar'); let x = right ? r.right + 16 : r.left + r.width / 2 - w / 2, y = right ? r.top - 30 : r.bottom + 10; if (y + h > innerHeight - 12) y = Math.max(12, innerHeight - 12 - h);
  pop.style.left = clamp(x, 16, innerWidth - w - 16) + 'px'; pop.style.top = y + 'px'; $('button,a,input', pop)?.focus();
}
function shut(back) { if (!owner) return; owner.removeAttribute('aria-expanded'); if (back) owner.focus(); owner = null; pop.hidden = true; }
const row = (p, a) => `<button class="r" type="button" data-a="${a}" data-id="${p.id}"><img src="img/${p.id}-card.webp" alt=""><span>${p.name}<small>${p.sub}</small></span></button>`, item = (a, i, l) => `<button class="r" type="button" data-a="${a}">${icon(i)}<span>${l}</span></button>`;
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); return say(ok, 1); } catch { /* older way below */ } const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; ($('#big').open ? $('#big') : body).append(a); a.select(); let k = false; try { k = document.execCommand('copy'); } catch { k = false; } a.remove(); say(k ? ok : 'Copying is blocked here', 1); }
const details = (p) => `${p.name}\n${p.addr}\n${deg(p.at)}\n${map(p.at)}`;
async function share() { const p = place(); if (navigator.share) { try { await navigator.share({ title: p.name, text: `${p.name}, ${p.addr}`, url: map(p.at) }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(details(p), 'Details copied, ready to paste'); }
function voice() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return say('Voice search is not available in this browser', 1); const r = new R(); r.lang = 'en-US'; let got = false; r.onresult = (e) => { got = true; seek(e.results[0][0].transcript); }; r.onerror = () => { got = true; say('Voice search is not available right now', 1); }; r.onend = () => { if (!got) say('Nothing was heard', 1); }; try { r.start(); say('Listening', 1); } catch { say('Voice search is not available right now', 1); }
}
const flat = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
function seek(t) { const q = flat(t).split(' ').filter((w) => w && !['the', 'show', 'me', 'go', 'to', 'of', 'rome'].includes(w)), hit = PLACES.findIndex((p) => q.length && q.every((w) => flat(`${p.name} ${p.sub} ${p.find}`).includes(w))); if (hit < 0) return say(`No landmark called “${t.trim().slice(0, 40)}” here`, 1); const f = $('.addr'); f.value = ''; $('.field').classList.remove('typed'); f.blur(); show(hit); }

/* full screen */
const dlg = $('#big'); let busy = false;
const box = () => { const r = front().getBoundingClientRect(); return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 28px)`; };
async function expand() {
  const p = place(); dlg.innerHTML = `<img src="img/${p.id}.webp" alt="${p.name}, Rome"><div><h2 id="bigT">${p.name}</h2><p>${p.text}</p><p>${p.addr}<br>${deg(p.at)}</p>${p.by ? `<p class="cr">Photo: <a href="${p.by[1]}" target="_blank" rel="noopener">${p.by[0]}</a>, <a href="${p.by[3]}" target="_blank" rel="noopener">${p.by[2]}</a>, relit and cropped</p>` : ''}</div><button class="rb x" type="button" aria-label="Close">${icon('x')}</button>`;
  dlg.showModal(); $('.x', dlg).onclick = close; $('.x', dlg).focus();
  if (calm.matches) dlg.animate([{ opacity: 0 }, { opacity: 1 }], 200); else dlg.animate([{ clipPath: box() }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: OPEN.ms, easing: `cubic-bezier(${CARD.ease})` });
}
async function close() { if (busy || !dlg.open) return; busy = true; await dlg.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ clipPath: 'inset(0 0 0 0 round 0)', opacity: 1 }, { clipPath: box(), opacity: 1, offset: .8 }, { clipPath: box(), opacity: 0 }], { duration: calm.matches ? 160 : OPEN.close, easing: 'ease-in-out' }).finished; dlg.close(); busy = false; $('.chip', front()).focus({ preventScroll: true }); }
dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

/* actions */
const DO = {
  prev: () => turn(goal - 1), next: () => turn(goal + 1), back: () => { if (hi > 0) show(hist[--hi], false); sync(); }, fwd: () => { if (hi < hist.length - 1) show(hist[++hi], false); sync(); },
  grid: (b) => open(b, 'All landmarks', `<h2>All landmarks</h2>${PLACES.map((p) => row(p, 'goto')).join('')}`), goto: (b) => { const i = PLACES.findIndex((p) => p.id === b.dataset.id); shut(); show(i); },
  size: () => { big = big ? 0 : 1; store.set('text', big); sync(); say(big ? 'Larger text on' : 'Larger text off', 1); }, mic: () => { shut(); voice(); }, share: () => { shut(); share(); }, copy: () => { shut(); copy(details(place()), 'Details copied'); },
  plus: (b) => mob ? open(b, 'More', item('grid2', 'grid', 'All landmarks') + item('link', 'plus', 'Add to saved links') + item('share', 'share', 'Share') + item('copy', 'copy', 'Copy details')) : DO.link(), grid2: () => { const b = owner; shut(); DO.grid(b); },
  link: () => { shut(); const p = place(), has = links.includes(p.id); if (!has) links = [p.id, ...links]; store.set('links', links); say(has ? `${p.name} is already in your links` : `${p.name} added to saved links`, 1); },
  links: (b) => open(b, 'Saved links', `<h2>Saved links</h2>${links.length ? links.map((id) => { const p = PLACES.find((q) => q.id === id); return `<a class="r" href="${map(p.at)}" target="_blank" rel="noopener"><img src="img/${p.id}-card.webp" alt=""><span>${p.name}<small>Open in maps</small></span></a>`; }).join('') + `<button class="r" type="button" data-a="clear">${icon('x')}<span>Clear links</span></button>` : '<p>Press the plus button to keep a landmark’s map link here.</p>'}`), clear: () => { links = []; store.set('links', links); shut(1); say('Links cleared', 1); },
  favs: () => { shut(); if (!only && !saved.length) return say('Press the heart below the cards to save a landmark first', 1); filter(!only); say(only ? `Showing ${view.length} saved` : 'Showing all landmarks', 1); },
  me: (b) => open(b, 'Profile', `<h2>Guest</h2><p>${saved.length} saved ${saved.length === 1 ? 'landmark' : 'landmarks'}, ${links.length} ${links.length === 1 ? 'link' : 'links'}. They stay in this browser.</p>`),
  save: () => { const p = place(), on = saved.includes(p.id); saved = on ? saved.filter((x) => x !== p.id) : [...saved, p.id]; store.set('saved', saved); if (only) saved.length ? filter(true) : filter(false); sync(); say(on ? `${p.name} removed` : `${p.name} saved`, 1); },
  expand, more: (b) => { const p = place(); open(b, p.name, item('share', 'share', 'Share') + item('coords', 'copy', 'Copy coordinates') + `<a class="r" href="${map(p.at)}" target="_blank" rel="noopener" data-a="shut">${icon('pin')}<span>Open in maps</span></a>`); }, coords: () => { shut(); copy(deg(place().at), 'Coordinates copied'); }, shut: () => shut(),
};
document.addEventListener('click', (e) => {
  if (drag > 8) { drag = 0; return; } const b = e.target.closest('[data-a]'); if (b) { if (b !== owner && !pop.contains(b)) shut(); return DO[b.dataset.a]?.(b); }
  const k = e.target.closest('[data-k]'); if (k) return show(view[+k.dataset.k]); const c = e.target.closest('.card'); if (c && !c.classList.contains('front')) return show(+c.dataset.i); if (!pop.contains(e.target)) shut();
});
$('.field').addEventListener('submit', (e) => { e.preventDefault(); const v = $('.addr').value; if (v.trim()) seek(v); }); $('.addr').addEventListener('input', (e) => $('.field').classList.toggle('typed', !!e.target.value)); $('.addr').addEventListener('blur', (e) => { if (e.target.value && !e.relatedTarget) { e.target.value = ''; $('.field').classList.remove('typed'); } });
addEventListener('keydown', (e) => { if (dlg.open) return; if (e.key === 'Escape' && owner) return shut(true); if (e.target.matches('input') || owner) return; if (e.key === 'ArrowRight') { e.preventDefault(); DO.next(); } if (e.key === 'ArrowLeft') { e.preventDefault(); DO.prev(); } });
let g = null; const stage = $('#stage');
stage.addEventListener('pointerdown', (e) => { if (e.button) return; drag = 0; if (e.target.closest('button')) return; g = { x: e.clientX, p: pos, t: e.timeStamp }; tw = null; });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); my = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); } if (!g) return; const dx = e.clientX - g.x; drag = Math.max(drag, Math.abs(dx)); if (drag > 8) { pos = g.p - dx / (W * .8); if (!loops()) pos = clamp(pos, -.2, view.length - .8); draw(); } });
const drop = (e) => { if (!g) return; const dx = e.clientX - g.x, v = dx / Math.max(1, e.timeStamp - g.t); const from = g.p; g = null; if (drag > 8) { let to = Math.round(pos); if (to === Math.round(from) && (Math.abs(pos - from) > .2 || Math.abs(v) > .35)) to = Math.round(from) - Math.sign(dx); const same = to === goal; if (same) { tw = { a: pos, b: goal, t: performance.now(), ms: CARD.ms }; if (calm.matches) { tw = null; pos = goal; draw(); } } else turn(to); setTimeout(() => { drag = 0; }, 60); } else if (pos !== goal) tw = { a: pos, b: goal, t: performance.now(), ms: CARD.ms }; };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); document.addEventListener('pointerleave', () => { mx = my = 0; });
addEventListener('resize', () => { shut(); size(); scrim(); }); document.fonts?.ready.then(scrim);
size(); sync(); Promise.race([Promise.all([$('#room img'), ...$$('.card img').slice(0, 3)].map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]).then(() => { t0 = performance.now(); requestAnimationFrame(loop); if (calm.matches) draw(); });
window.__rome = { get cur() { return place().id; }, replay() { introOn = true; t0 = performance.now(); }, at(ms) { introOn = true; t0 = performance.now() - ms; draw(); } };
