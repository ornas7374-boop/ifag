/* TALLA: shell around the four explorers: tabs, loading, enquiry, guided tour */
import { $, $$, RM, qs, show } from './core.js';
import { icon } from './icons.js';

/** fill either one to send requests straight to you instead of copying them */
export const CONTACT = { whatsapp: '', email: '' };

const KEYS = ['nawras', 'rimal', 'mawj', 'nahr'], NAMES = ['Nawras Tower', 'Rimal', 'Mawj House', 'Nahr Park'];
const LOAD = [() => import('./p1.js'), () => import('./p2.js'), () => import('./p3.js'), () => import('./p4.js')];
const P = [], tabs = $$('.tabs a'), veil = $('.veil'), view = $('#view');
let cur = -1;
if (qs.has('bare')) document.documentElement.classList.add('bare');
if (RM) document.documentElement.classList.add('rm');

/* ---------- enquiry ---------- */
const dlg = $('.ask'), form = $('form', dlg), ok = $('.ask-ok', dlg);
$('.ask-x').innerHTML = icon('x');
let subject = '';
function ask(s) {
  subject = s; $('.ask-s', dlg).textContent = s; $('.ask-e', dlg).textContent = ''; form.hidden = false; ok.hidden = true; ok.dataset.on = '';
  if (CONTACT.whatsapp || CONTACT.email) { $('form .ask-go', dlg).textContent = 'Send my request'; $('.ask-n', dlg).textContent = ''; }
  dlg.showModal(); if (!RM) gsap.fromTo(dlg, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' }); $('input', form).focus();
}
form.addEventListener('submit', async (e) => {
  e.preventDefault(); const d = new FormData(form), name = (d.get('name') || '').trim(), phone = (d.get('phone') || '').trim(), er = $('.ask-e', dlg);
  if (name.length < 2) { er.textContent = 'Please write your name.'; form.elements.name.focus(); return; }
  if (phone.replace(/\D/g, '').length < 8) { er.textContent = 'Please check the mobile number, it looks short.'; form.elements.phone.focus(); return; }
  const t = `Visit request\n${subject}\nName: ${name}\nMobile: ${phone}\nCall me in the ${d.get('when').toLowerCase()}`;
  if (CONTACT.whatsapp) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  else if (CONTACT.email) location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Visit request')}&body=${encodeURIComponent(t)}`;
  let copied = true; try { await navigator.clipboard.writeText(t); } catch { copied = false; }
  $('h2', ok).textContent = copied ? 'Request copied' : 'Your request'; $('p', ok).textContent = copied ? 'Paste it into WhatsApp or an email and we will call you back.' : 'Select the text below and paste it into WhatsApp or an email.'; $('pre', ok).textContent = t; form.hidden = true; ok.hidden = false; $('button', ok).focus();
});
$('.ask-x').onclick = () => dlg.close(); $('.ask-ok button').onclick = () => dlg.close();
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) { stopTour(); ask(b.dataset.ask); } });

const shell = { icon, ask, go: (i) => go(i) };

/* ---------- projects ---------- */
const busy = (on) => gsap.to(veil, { autoAlpha: on ? 1 : 0, duration: on ? 0.12 : 0.35, overwrite: true });
async function get(i) {
  if (!P[i]) P[i] = LOAD[i]().then(async (m) => { const n = $(`#p${i + 1}`); n.hidden = false; n.style.visibility = 'hidden'; const p = m.default(n, shell); await p.load(); return p; });
  return P[i];
}
async function go(i, { push = true, cut = false } = {}) {
  if (i === cur) return P[i]; const last = cur; cur = i;
  tabs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
  tabs[i].scrollIntoView({ block: 'nearest', inline: 'center' });
  const wait = setTimeout(() => busy(true), 140), p = await get(i); clearTimeout(wait); busy(false);
  if (cur !== i) return p;
  document.title = `${NAMES[i]} · TALLA`; if (push && location.hash !== `#${KEYS[i]}`) history.replaceState(null, '', `#${KEYS[i]}`);
  view.dataset.p = i + 1;
  $$('.proj').forEach((n, k) => { const on = k === i; n.inert = !on; if (on) { n.hidden = false; n.style.zIndex = 2; } else n.style.zIndex = k === last ? 1 : 0; });
  p.enter();
  gsap.fromTo(p.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: last < 0 || RM || cut ? 0.01 : 0.32, ease: 'none', onComplete: () => $$('.proj').forEach((n, k) => { if (k !== cur) { n.style.visibility = 'hidden'; } }) });
  if (last >= 0 && P[last]) P[last].then((q) => q.leave());
  return p;
}
tabs.forEach((t, i) => t.addEventListener('click', (e) => { e.preventDefault(); stopTour(); go(i); }));
$('.mark').addEventListener('click', (e) => { e.preventDefault(); stopTour(); go(0).then((p) => p.reset()); });
addEventListener('hashchange', () => { const i = KEYS.indexOf(location.hash.slice(1)); if (i >= 0) go(i, { push: false }); });

let live = null; const each = () => { const i = cur; if (i >= 0 && P[i]) { if (!live || live.i !== i) P[i].then((p) => (live = { i, p })); else live.p.tick(gsap.globalTimeline.time()); } };

/* ---------- guided tour ---------- */
const play = $('.play'); let tour = null;
async function startTour() {
  play.setAttribute('aria-pressed', 'true'); $('span', play).textContent = 'Stop the tour'; const m = await import('./tour.js'); if (play.getAttribute('aria-pressed') !== 'true') return null;
  tour = await m.default({ go, get, ghost: $('.ghost'), view, end: stopTour }); return tour;
}
function stopTour() { if (play.getAttribute('aria-pressed') !== 'true') return; play.setAttribute('aria-pressed', 'false'); $('span', play).textContent = 'Play the tour'; if (tour) { tour.kill(); tour = null; } gsap.to('.ghost', { autoAlpha: 0, duration: 0.2 }); }
play.onclick = () => (play.getAttribute('aria-pressed') === 'true' ? stopTour() : startTour());
addEventListener('keydown', (e) => { if (e.key === 'Escape') stopTour(); });

/* ---------- start ---------- */
const first = Math.max(0, KEYS.indexOf(location.hash.slice(1)));
if (qs.has('step')) {
  // frame-accurate stepping for side by side checks
  gsap.ticker.remove(gsap.updateRoot); let T = 0;
  window.__to = async (t) => { while (T < t - 1e-6) { T = Math.min(t, T + 1 / 60); gsap.updateRoot(T); each(); await 0; await 0; } each(); return T; };
  window.__P = P; window.__get = get; window.__go = go; window.__tour = startTour; go(first).then(() => (window.__ready = true));
} else {
  gsap.ticker.lagSmoothing(200, 33); gsap.ticker.add(each); go(first).then(() => { window.__ready = true; });
  window.__get = get;
}
