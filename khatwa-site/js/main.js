import { SHOES, CREDITS, T, REST } from './data.js';
const $ = s => document.querySelector(s), body = document.body, stage = $('#stage'), still = matchMedia('(prefers-reduced-motion: reduce)');
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('khatwa.' + k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem('khatwa.' + k, JSON.stringify(v)); } catch {} };
let i = 0, size = read('size', 43), bag = read('bag', []), saved = read('saved', []), P = null, tl = null, busy = false, bagTimer;
const money = n => 'SAR ' + n.toLocaleString('en'), pad = n => String(n).padStart(2, '0'), phone = () => innerWidth <= 720;
const rest = () => phone() ? { ...REST, x: .5, y: innerHeight < 700 ? .5 : .47 } : REST;
const paint = s => `radial-gradient(60% 62% at 52% 52%, ${s.glow}, ${s.bg})`;

// ---------- words that change with the shoe
function swap(el, html, dir) {
  const was = el.querySelector('span:not(.old)'); el.querySelectorAll('.old').forEach(o => o.remove());
  const now = document.createElement('span'); now.innerHTML = html; el.append(now); if (!was) return;
  was.className = 'old'; was.setAttribute('aria-hidden', 'true'); if (still.matches || !dir) return was.remove();
  gsap.fromTo(was, { yPercent: 0 }, { yPercent: -100 * dir, opacity: 0, duration: T.text.dur * .8, ease: 'power2.in', onComplete: () => was.remove() }); gsap.fromTo(now, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: T.text.dur, delay: .1, ease: T.text.ease });
}
function words(dir) {
  const s = SHOES[i]; swap($('#name'), s.name, dir); swap($('#line'), s.line, dir); swap($('#price'), money(s.price) + (s.was ? `<s><i class="sr">was </i>${money(s.was)}</s>` : ''), dir); $('#num').innerHTML = `<b>${pad(i + 1)}</b> / ${pad(SHOES.length)}`;
  if (!s.sizes[size]) size = +Object.keys(s.sizes).filter(k => s.sizes[k]).sort((a, b) => Math.abs(a - size) - Math.abs(b - size))[0];
  sizes(); heart(); $('#buy').textContent = 'Buy now'; clearTimeout(bagTimer);
}
function sizes() {
  const s = SHOES[i], f = $('#sizes'); if (!f.querySelector('label')) for (const k of Object.keys(s.sizes)) f.insertAdjacentHTML('beforeend', `<label><input type="radio" name="size" value="${k}"><span>${k}</span></label>`);
  f.querySelectorAll('input').forEach(n => { n.disabled = !s.sizes[n.value]; n.checked = +n.value === size; n.setAttribute('aria-label', n.value + (n.disabled ? ', sold out' : '')); });
}
$('#sizes').addEventListener('change', e => { size = +e.target.value; write('size', size); });
function heart() { const on = saved.includes(SHOES[i].id), b = $('#save'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Saved. Tap to remove' : 'Save this shoe'); }
$('#save').onclick = () => { const id = SHOES[i].id; saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; write('saved', saved); heart(); };
const theme = () => { body.dataset.ink = SHOES[i].ink; document.querySelector('meta[name=theme-color]').content = SHOES[i].bg; };

// ---------- the change: colour floods from the button, one shoe melts away, the next one lands
async function go(n, dir) {
  n = (n + SHOES.length) % SHOES.length; if (n === i || busy) return; if (tl) tl.progress(1);
  const s = SHOES[n]; let g = null;
  if (P) { busy = true; $('#knob').classList.add('busy'); try { g = await P.load(s.id); } catch { flat(); } $('#knob').classList.remove('busy'); busy = false; }
  i = n; words(dir); $('#say').textContent = `${s.name}, ${money(s.price)}`; const bg = $('#bg'), done = () => { bg.style.background = paint(s); gsap.set('.flood', { clipPath: 'circle(0% at 50% 86.5%)' }); gsap.set('#ghost', { opacity: 0 }); };
  if (!P || still.matches) { theme(); done(); if (P) { P.show(g); P.setTall(g.userData.h); Object.assign(P.S, rest(), { drag: 0, dragX: 0 }); P.draw(0); gsap.fromTo('#gl', { opacity: 0 }, { opacity: 1, duration: .25 }); } else pic(); return; }
  const S = P.S, gh = $('#ghost'), cv = P.canvas(), W = innerWidth, R = rest(), k = $('#knob').getBoundingClientRect(), cx = k.left + k.width / 2, cy = k.top + k.height / 2, r = Math.hypot(Math.max(cx, W - cx), Math.max(cy, innerHeight - cy)) + 20, at = `at ${cx}px ${cy}px`;
  P.draw(clock); gh.width = cv.width; gh.height = cv.height; gh.getContext('2d').drawImage(cv, 0, 0); gsap.set(gh, { x: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }); $('#f1').style.background = $('#f2').style.background = paint(s);
  P.show(g); P.setTall(g.userData.h); vel = 0; Object.assign(S, R, { x: dir > 0 ? T.in.x : 1 - T.in.x, y: phone() ? R.y + .05 : T.in.y, s: T.in.s, ry: R.ry + T.in.turn * dir, sh: .4, drag: 0, dragX: 0 }); cv.style.opacity = 0;
  tl = gsap.timeline({ onComplete() { done(); tl = null; } });
  tl.fromTo('#f1', { clipPath: `circle(0px ${at})`, opacity: .5 }, { clipPath: `circle(${r}px ${at})`, duration: T.flood.dur * .92, ease: T.flood.ease }, T.flood.at)
    .fromTo('#f2', { clipPath: `circle(0px ${at})` }, { clipPath: `circle(${r}px ${at})`, duration: T.flood.dur, ease: T.flood.ease }, T.flood.at + T.flood.lag)
    .add(theme, T.flood.at + T.flood.lag + T.flood.dur * .7)
    .to(gh, { x: W * T.out.x * dir, scale: 1.08, filter: `blur(${T.out.blur}px)`, duration: T.out.dur, ease: T.out.ease }, T.out.at).to(gh, { opacity: 0, duration: T.out.dur * .85, ease: 'power1.in' }, T.out.at + T.out.dur * .1)
    .fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .16, ease: 'none' }, T.in.at).to(S, { x: R.x, y: R.y, duration: T.in.dur, ease: T.in.ease }, T.in.at).to(S, { s: 1, duration: T.in.dur, ease: T.in.grow }, T.in.at).to(S, { ry: R.ry, sh: 1, duration: T.in.dur * 1.25, ease: 'power2.out' }, T.in.at);
  for (const j of [n + 1, n - 1]) ready(SHOES[(j + SHOES.length) % SHOES.length].id);
}
const next = () => go(i + 1, 1), prev = () => go(i - 1, -1); $('#next').onclick = next; $('#prev').onclick = prev;
addEventListener('keydown', e => { if (sheet.open || e.target.matches('input') || e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });

// ---------- turning the shoe: on the shoe itself, or with the button on its arc
let clock = 0, vel = 0, grab = null, tilt = 0, tiltTo = 0;
const gl = $('#gl'), knob = $('#knob'), front = () => { if (P) gsap.to(P.S, { drag: Math.round(P.S.drag / Math.PI / 2) * Math.PI * 2, dragX: 0, duration: still.matches ? 0 : 1.1, ease: 'power3.inOut', overwrite: 'auto' }); };
const hold = (el, f, end) => { el.addEventListener('pointerdown', e => { if (e.button || !P) return; el.setPointerCapture(e.pointerId); gsap.killTweensOf(P.S, 'drag,dragX'); grab = { el, x: e.clientX, y: e.clientY, x0: e.clientX, d: P.S.drag, t: e.timeStamp }; vel = 0; }); el.addEventListener('pointermove', e => { if (grab?.el === el) f(e); }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (grab?.el !== el) return; const far = Math.abs(e.clientX - grab.x0) > 6; grab = null; end?.(far); }); };
hold(gl, e => { const w = Math.min(innerWidth, 1100), dx = e.clientX - grab.x, dy = e.clientY - grab.y; P.S.drag += dx / w * 5.2; P.S.dragX = Math.max(-.7, Math.min(1.1, P.S.dragX + dy / innerHeight * 2.4)); vel = dx / w * 5.2; grab.x = e.clientX; grab.y = e.clientY; });
gl.addEventListener('dblclick', () => { vel = 0; front(); });
let dragged = false;
hold(knob, e => { const lim = Math.min(innerWidth * .3, 260), d = Math.max(-lim, Math.min(lim, e.clientX - grab.x0)); P.S.drag = grab.d + d / lim * Math.PI; gsap.set(knob, { x: d, y: -Math.pow(d / lim, 2) * 9 }); }, far => { dragged = far; gsap.to(knob, { x: 0, y: 0, duration: still.matches ? 0 : .8, ease: 'power3.out' }); if (far) front(); });
knob.addEventListener('click', () => { if (dragged) { dragged = false; return; } next(); });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tiltTo = (e.clientX / innerWidth - .5) * .16; });

// ---------- side sheet: shop, size, bag
const sheet = $('#sheet'), view = $('#body'); let filter = 'all', query = '';
const cur = n => document.querySelectorAll('nav button').forEach(b => b.dataset.go === n ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
const open = (t, f) => { $('#st').textContent = t; view.innerHTML = ''; f(); if (!sheet.open) { sheet.showModal(); if (!still.matches) gsap.fromTo(sheet, { xPercent: 100 }, { xPercent: 0, duration: .42, ease: 'power3.out', clearProps: 'transform' }); } sheet.scrollTop = 0; };
const shut = () => { if (sheet.open) { if (still.matches) sheet.close(); else gsap.to(sheet, { xPercent: 100, duration: .24, ease: 'power2.in', onComplete() { sheet.close(); gsap.set(sheet, { clearProps: 'transform' }); } }); } };
sheet.addEventListener('close', () => cur('home')); sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); }); $('#x').onclick = shut; sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
const thumb = s => `<span class="pic" style="background:${s.bg}"><img src="img/${s.id}.webp" alt="" width="640" height="420"></span>`;
function shop(focus) {
  open('All shoes', () => {
    view.innerHTML = `<label class="f">Search<input id="q" type="search" autocomplete="off" placeholder="Name or colour"></label><div class="tabs">${[['all', 'All'], ['low', 'Low'], ['high', 'High'], ['saved', 'Saved']].map(([k, v]) => `<button data-f="${k}">${v}</button>`).join('')}</div><ul class="list"></ul><details class="cred"><summary>3D model credits</summary><p>Changed and repainted from models shared under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>: ${CREDITS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}.</p></details>`;
    $('#q').value = query; const fill = () => { view.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter)); const q = query.trim().toLowerCase(), col = { runner: 'black white', tower: 'red black', canvas: 'red orange', light: 'pink white', court: 'blue black', hike: 'olive green silver' };
      const L = SHOES.filter(s => (filter === 'all' || (filter === 'saved' ? saved.includes(s.id) : s.kind === filter)) && (!q || (s.name + ' ' + s.line + ' ' + col[s.id]).toLowerCase().includes(q)));
      view.querySelector('.list').innerHTML = L.map(s => `<li><button class="item" data-s="${s.id}">${thumb(s)}<span><b>${s.name}</b><small>${s.line}</small></span><span>${money(s.price)}</span></button></li>`).join('') || `<li class="none">${filter === 'saved' && !q ? 'Nothing saved yet. Tap the heart on a shoe to keep it here.' : 'No shoe matches that. Try a colour, such as red.'}</li>`; };
    fill(); $('#q').oninput = e => { query = e.target.value; fill(); }; view.querySelector('.tabs').onclick = e => { const f = e.target.dataset.f; if (f) { filter = f; fill(); } };
    view.querySelector('.list').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const n = SHOES.findIndex(s => s.id === b.dataset.s); shut(); setTimeout(() => go(n, n > i ? 1 : -1), still.matches ? 0 : 260); };
  }); if (focus) $('#q').focus();
}
function fitSize() {
  open('Find your size', () => {
    view.innerHTML = `<p>Stand on a sheet of paper, mark your heel and longest toe, and measure between the marks.</p><form novalidate style="margin-top:18px"><label class="f">Foot length in cm<input id="cm" inputmode="decimal" autocomplete="off" placeholder="27" aria-describedby="res"></label><p class="res" id="res" role="status"></p><button class="main">Show my size</button><small class="note">A guide, using the common EU scale. Fit differs from foot to foot.</small></form>`;
    view.querySelector('form').onsubmit = e => { e.preventDefault(); const v = parseFloat($('#cm').value.replace(',', '.')), r = $('#res'); r.className = 'res'; if (!(v >= 20 && v <= 34)) { r.classList.add('err'); r.textContent = 'Enter a length between 20 and 34 cm.'; $('#cm').focus(); return; } const eu = Math.round((v + 1.5) * 1.5); if (eu < 41 || eu > 43) { r.textContent = `You are about EU ${eu}. We only stock 41 to 43 for now.`; return; } r.textContent = `You are about EU ${eu}. ${SHOES[i].sizes[eu] ? 'We picked it for you.' : SHOES[i].name + ' is sold out in it.'}`; if (SHOES[i].sizes[eu]) { size = eu; write('size', size); sizes(); } };
  }); $('#cm').focus();
}
const count = () => { const n = bag.reduce((a, b) => a + b.q, 0), c = $('#count'); c.hidden = !n; c.textContent = n; $('#bagb').setAttribute('aria-label', n ? `Bag, ${n} ${n === 1 ? 'pair' : 'pairs'}` : 'Bag, empty'); write('bag', bag); };
function bagView() {
  open('Your bag', () => {
    if (!bag.length) { view.innerHTML = '<p class="none">Your bag is empty.</p><button class="main">See all shoes</button>'; view.querySelector('.main').onclick = () => { filter = 'all'; query = ''; cur('shop'); shop(); }; return; }
    const by = id => SHOES.find(s => s.id === id), sum = bag.reduce((a, b) => a + b.q * by(b.id).price, 0);
    view.innerHTML = `<ul class="list">${bag.map((b, k) => { const s = by(b.id); return `<li class="row">${thumb(s)}<div><b>${s.name}</b><small>EU ${b.size}</small></div><div><div style="text-align:right">${money(s.price * b.q)}</div><div class="qty"><button data-k="${k}" data-d="-1" aria-label="One less ${s.name}">−</button><span>${b.q}</span><button data-k="${k}" data-d="1" aria-label="One more ${s.name}">+</button></div></div></li>`; }).join('')}</ul><div class="sum"><p><span>Total</span><span>${money(sum)}</span></p><button class="main" id="copy">Copy my order</button><small id="cs" role="status">Copies the list so you can send it to the shop. Nothing is charged here.</small></div>`;
    view.querySelector('.list').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = +b.dataset.k, d = +b.dataset.d; bag[k].q += d; if (!bag[k].q) bag.splice(k, 1); count(); bagView(); (view.querySelector(`[data-k="${k}"][data-d="${d}"]`) || $('#x')).focus(); };
    $('#copy').onclick = async () => { const t = 'Khatwa order\n' + bag.map(b => `${b.q} x ${by(b.id).name}, EU ${b.size}: ${money(by(b.id).price * b.q)}`).join('\n') + `\nTotal: ${money(sum)}`; try { await navigator.clipboard.writeText(t); $('#cs').textContent = 'Copied. Paste it in a message to the shop.'; } catch { if (!view.querySelector('textarea')) $('#cs').insertAdjacentHTML('afterend', '<textarea readonly aria-label="Your order"></textarea>'); const a = view.querySelector('textarea'); a.value = t; a.select(); $('#cs').textContent = 'Copy the text below.'; } };
  });
}
$('#buy').onclick = () => {
  const s = SHOES[i], h = bag.find(b => b.id === s.id && b.size === size); if (h) h.q++; else bag.push({ id: s.id, size, q: 1 }); count(); $('#buy').textContent = 'In your bag'; $('#say').textContent = `${s.name}, size ${size}, is in your bag`; clearTimeout(bagTimer); bagTimer = setTimeout(() => $('#buy').textContent = 'Buy now', 1800);
  if (P && !still.matches) { gsap.timeline().to(P.S, { lift: .09, duration: .2, ease: 'power2.out' }).to(P.S, { lift: 0, duration: .45, ease: 'power3.out' }); gsap.fromTo('#count', { scale: .4 }, { scale: 1, duration: .4, ease: 'power3.out' }); }
  setTimeout(() => { cur(''); bagView(); }, still.matches ? 0 : 620);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return; const g = b.dataset.go;
  if (g === 'home') return go(0, -1); if (g === 'bag') { cur(''); return bagView(); } if (g === 'size') return fitSize();
  filter = g === 'low' || g === 'high' ? g : 'all'; query = ''; cur(g === 'search' ? 'shop' : g); shop(g === 'search');
});

// ---------- start
const pic = () => { const m = $('#still'); m.hidden = false; m.src = `img/${SHOES[i].id}.webp`; m.alt = SHOES[i].name; $('#cv').hidden = $('#ghost').hidden = true; };
const flat = () => { P = null; pic(); };
const ready = id => P?.load(id).then(g => P.warm(g)).catch(() => {});
$('#bg').style.background = paint(SHOES[0]); words(0); theme(); count();
(async () => {
  try {
    const M = await import('./stage.js'); M.init($('#cv'), { dpr: +new URLSearchParams(location.search).get('dpr') || 0 }); const g = await M.load(SHOES[0].id); P = M; M.show(g); M.setTall(g.userData.h); Object.assign(M.S, rest());
    let last = 0; const tick = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (window.hold) return; if (!P || document.hidden || sheet.open && innerWidth <= 480) return; clock += dt; if (!grab && Math.abs(vel) > .0004) { P.S.drag += vel; vel *= Math.exp(-dt * 3.2); } tilt += (tiltTo - tilt) * Math.min(1, dt * 4); const ry = P.S.ry; P.S.ry += still.matches ? 0 : tilt; P.draw(still.matches ? 0 : clock); P.S.ry = ry; };
    M.canvas().addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
    if (!still.matches) { const R = rest(); gsap.from(M.S, { ry: R.ry + 2.6, s: .72, y: R.y - .06, duration: 1.5, ease: 'power3.out' }); gsap.from('#cv', { opacity: 0, duration: .4 }); }
    M.canvas().parentElement.dataset.ready = 1; requestAnimationFrame(function f(t) { tick(t); requestAnimationFrame(f); });
    addEventListener('resize', () => { M.size(); if (P && !tl) Object.assign(M.S, { x: rest().x, y: rest().y }); });
    for (const s of SHOES.slice(1)) await ready(s.id);
    window.allReady = 1;
  } catch (e) { console.warn('3D is not available here, showing pictures.', e.message); flat(); window.allReady = 1; }
})();
Object.defineProperty(window, 'khatwa', { value: { go, get tl() { return tl; }, get P() { return P; }, get i() { return i; } } });
