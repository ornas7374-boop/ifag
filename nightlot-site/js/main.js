import { calm, still, lenis, stop, go } from './film.js';
import { CARS, BUDGETS, BODIES, MOODS } from './cars.js';
const { gsap } = window, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const usd = n => '$' + Math.round(n).toLocaleString('en-US'), mi = n => n.toLocaleString('en-US') + ' mi', car = id => CARS.find(c => c.id === id), short = c => c.name.slice(5), pic = (c, k = 'car') => `img/${k}-${c.id}.webp`;
const options = (el, pick) => { el.innerHTML = CARS.map(c => `<option value="${c.id}">${c.name}</option>`).join(''); el.value = pick; };

/* cards over the film */
$$('[data-car]').forEach((el, i) => { const c = car(el.dataset.car); el.innerHTML = `<p class="k">On the lot, car ${i + 1}</p><h2>${c.name}</h2><p>${c.line}</p><dl><div><dt>Price</dt><dd>${usd(c.price)}</dd></div><div><dt>Miles</dt><dd>${c.miles.toLocaleString('en-US')}</dd></div><div><dt>0–60</dt><dd>${c.s60}s</dd></div></dl><p class="fine">${c.spec}</p><button type="button" class="pill" data-ask="${c.id}">See it tonight</button>`; });
$$('[data-seat]').forEach(el => { const c = car(el.dataset.seat); el.innerHTML = `<p class="k">Driver’s seat, ${short(c)}</p><h2>${c.hp} hp. ${c.s60}s to 60.</h2><p>${c.seat}</p><button type="button" class="pill" data-ask="${c.id}">Book a test drive</button>`; });

/* the vault */
const SETS = [['Budget', BUDGETS.map(b => b[0]), 2], ['Body', BODIES, 0], ['Mood', MOODS, 0]], at = SETS.map(s => s[2]), safe = $('.safe'), hand = $('.lock path'), doors = $$('.door'), lock = $('.lock'); let turn = 0;
const arrow = d => `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${d < 0 ? 'M7 1 3 5l4 4' : 'M3 1l4 4-4 4'}"/></svg>`;
$('.dials').innerHTML = SETS.map(([n, v, i], k) => `<div class="dial" role="group" aria-label="${n}"><small>${n}</small><button type="button" data-k="${k}" data-d="-1" aria-label="${n}: previous">${arrow(-1)}</button><b aria-live="polite"><span>${v[i]}</span></b><button type="button" data-k="${k}" data-d="1" aria-label="${n}: next">${arrow(1)}</button></div>`).join('') + '<button type="button" class="pill" id="open">Open the vault</button>';
const spin = (deg, o = {}) => gsap.to(hand, { rotation: turn += deg, svgOrigin: '0 0', duration: calm ? 0 : .5, ease: 'power3.out', ...o });
function shut() { if (!safe.classList.contains('open')) return; safe.classList.remove('open'); gsap.to(doors, { xPercent: 0, duration: calm ? 0 : .5, ease: 'power2.inOut' }); gsap.to(lock, { autoAlpha: 1, duration: .3 }); }
$$('.dial button').forEach(b => { b.onclick = () => { const k = +b.dataset.k, d = +b.dataset.d, v = SETS[k][1]; at[k] = (at[k] + d + v.length) % v.length; const s = $('b span', b.parentNode); s.textContent = v[at[k]]; if (!calm) gsap.fromTo(s, { x: 26 * d, opacity: 0 }, { x: 0, opacity: 1, duration: .3, ease: 'power3.out' }); shut(); spin(38 * d); }; });
export function match() {
  const [, lo, hi] = BUDGETS[at[0]], body = BODIES[at[1]], mood = MOODS[at[2]];
  const rate = c => (c.price >= lo && c.price < hi ? 5 : -Math.min(Math.abs(c.price - lo), Math.abs(c.price - hi)) / 1e4) + (c.body === body ? 4 : 0) + (c.mood === mood ? 2 : 0);
  const best = [...CARS].sort((a, b) => rate(b) - rate(a))[0]; return { car: best, exact: best.price >= lo && best.price < hi && best.body === body && best.mood === mood };
}
$('#open').onclick = () => {
  const { car: c, exact } = match(); $('.found').innerHTML = `<img src="${pic(c)}" alt="${c.name}" width="960" height="720"><div><p class="k">${exact ? 'Your match' : 'Closest match on the lot'}</p><h3>${c.name}</h3><p>${usd(c.price)}, ${mi(c.miles)}</p></div>`;
  gsap.killTweensOf([...doors, lock, hand]); gsap.set(doors, { xPercent: 0 }); gsap.set(lock, { autoAlpha: 1 }); const f = calm ? .001 : 1;
  gsap.timeline().add(spin(540, { duration: .75 * f, ease: 'power2.inOut' })).add(() => safe.classList.add('open')).to(lock, { autoAlpha: 0, duration: .25 * f }).to(doors[0], { xPercent: -101, duration: .8 * f, ease: 'power3.inOut' }, '<').to(doors[1], { xPercent: 101, duration: .8 * f, ease: 'power3.inOut' }, '<');
};

/* the race: each run is a power curve through the car's own 0-60 and quarter-mile times */
const rf = $('.pickers'), lanes = $$('.lane'), lamps = $$('.clock i'), clock = $('.clock output'), boxes = $$('.cards>div'); options(rf.a, 'nafud'); options(rf.b, 'sarab'); let race = null;
const p60 = c => 2 + (c.s60 - 3) * .06;
function line() { race?.kill(); race = null; $('.pill', rf).disabled = false; lamps.forEach(l => { l.className = ''; }); clock.textContent = '0.00 s'; ['a', 'b'].forEach((k, i) => { const c = car(rf[k].value), r = $('.run', lanes[i]); $('img', r).src = pic(c, 'side'); $('span', r).textContent = short(c); gsap.set(r, { x: 0, '--v': 0 }); boxes[i].className = ''; boxes[i].innerHTML = `<h3>${short(c)}</h3><p>0–60 ${c.s60}s, quarter mile ${c.q}s, ${c.hp} hp</p>`; }); }
line(); rf.a.onchange = rf.b.onchange = line;
rf.onsubmit = e => {
  e.preventDefault(); line(); $('.pill', rf).disabled = true; const cs = [car(rf.a.value), car(rf.b.value)], end = Math.max(cs[0].q, cs[1].q), o = { t: 0 }, runs = lanes.map(l => $('.run', l)), far = lanes.map((l, i) => l.clientWidth * .93 - 12 - $('img', runs[i]).offsetWidth), speed = calm ? 12 : 2.6;
  const finish = () => { const w = cs[0].q === cs[1].q ? -1 : +(cs[1].q < cs[0].q); boxes.forEach((b, i) => { b.classList.toggle('won', i === w); }); if (w >= 0) boxes[w].querySelector('h3').textContent = `${short(cs[w])} wins by ${Math.abs(cs[0].q - cs[1].q).toFixed(1)}s`; else boxes.forEach(b => { b.querySelector('h3').textContent = 'Dead heat'; }); runs.forEach(r => gsap.to(r, { '--v': 0, duration: .4 })); $('.pill', rf).disabled = false; };
  race = gsap.timeline(); lamps.forEach((l, i) => race.add(() => { l.className = 'amber'; }, i * .28)); race.add(() => lamps.forEach(l => { l.className = 'go'; }), .95)
    .to(o, { t: end, duration: end / speed, ease: 'none', onUpdate: () => { clock.textContent = o.t.toFixed(2) + ' s'; cs.forEach((c, i) => { const k = Math.min(1, o.t / c.q); gsap.set(runs[i], { x: far[i] * Math.pow(k, p60(c)), '--v': k < 1 ? k * .9 : 0 }); }); } }, .95).add(finish);
};

/* payment */
const sum = $('#sum'), lead = $('#lead'), TERMS = [36, 48, 60, 72]; options(sum.car, 'marfa'); $$('option', sum.car).forEach(o => { o.textContent += `, ${usd(car(o.value).price)}`; });
$('.seg', sum).innerHTML = TERMS.map(t => `<label><input type="radio" name="term" value="${t}"${t === 48 ? ' checked' : ''}><span>${t} mo</span></label>`).join('');
const shownPay = { v: 0 };
export function pay() { const c = car(sum.car.value), n = +sum.term.value, r = +sum.rate.value / 1200, d = c.price * sum.down.value / 100, p = c.price - d; return { c, n, d, m: p * r / (1 - Math.pow(1 + r, -n)) }; }
function bill() { const { c, n, d, m } = pay(); sum.downOut.textContent = `${usd(d)}, ${sum.down.value}%`; sum.rateOut.textContent = (+sum.rate.value).toFixed(1) + '%'; $('.about').textContent = `${c.name}, ${n} months at ${(+sum.rate.value).toFixed(1)}%, before tax and fees`; gsap.to(shownPay, { v: m, duration: calm || still ? 0 : .45, ease: 'power3.out', overwrite: true, onUpdate: () => { $('.month b').textContent = usd(shownPay.v); } }); }
sum.oninput = bill; sum.onsubmit = e => e.preventDefault(); shownPay.v = pay().m; $('.month b').textContent = usd(shownPay.v); bill();

/* the rest of the row */
$('.row').innerHTML = ['sahil', 'dirah', 'rimal', 'qimmah'].map(car).map(c => `<button type="button" data-ask="${c.id}"><span class="p"><img src="${pic(c)}" alt="" width="960" height="720" loading="lazy"></span><h3>${c.name}</h3><p>${usd(c.price)}, ${mi(c.miles)}</p></button>`).join('');

/* requests: the text is copied, never sent */
const dlg = $('dialog'), form = $('form', dlg), done = $('.done', dlg); options(form.car, 'harrat'); $('.when').innerHTML = ['Tonight', 'Tomorrow', 'Weekend'].map((t, i) => `<label><input type="radio" name="when" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('');
const show = () => { stop(); lenis?.stop(); if (!dlg.open) dlg.showModal(); };
async function hand_over(text) { let copied = true; try { await navigator.clipboard.writeText(text); } catch { copied = false; } $('pre', done).textContent = text; $('p', done).textContent = copied ? 'Copied. Paste it in a message to send it.' : 'Copying is blocked here. Select the text above to copy it.'; form.hidden = true; done.hidden = false; show(); $('h2', done).focus(); }
addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b) { if (b.dataset.ask) form.car.value = b.dataset.ask; form.hidden = false; done.hidden = true; show(); return; } const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); const to = $(a.hash); go(to); to.tabIndex = -1; to.focus({ preventScroll: true }); } });
$('.x', dlg).onclick = $('.done .pill', dlg).onclick = () => dlg.close(); dlg.addEventListener('close', () => lenis?.start()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
form.onsubmit = e => { e.preventDefault(); const f = new FormData(form); hand_over(`Visit request\nCar: ${car(f.get('car')).name}\nWhen: ${f.get('when')}\nName: ${f.get('name')}\nPhone: ${f.get('phone')}`); };
lead.onsubmit = e => { e.preventDefault(); const f = new FormData(lead), { c, n, d, m } = pay(); hand_over(`Payment request\nCar: ${c.name}, ${usd(c.price)}\nDown: ${usd(d)}\nTerm: ${n} months at ${(+sum.rate.value).toFixed(1)}%\nEstimate: ${usd(m)} a month\nName: ${f.get('name')}\nPhone: ${f.get('phone')}`); };
