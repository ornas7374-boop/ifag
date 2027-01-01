import * as THREE from 'three';
import { NOISE, FOG } from './glsl.js';
import { makeDome } from './dome.js';
import { makeIce, ICE } from './ice.js';
import { makeRings } from './rings.js';
import { makePost } from './post.js';
import { makeSound } from './sound.js';
import { pose, HOLD, END } from './score.js';
import { clamp, smooth } from './geo.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, seekable = new URLSearchParams(location.search).has('still');
gsap.registerPlugin(ScrollTrigger);

const count = $('.load b'); const tell = v => { count.textContent = String(Math.round(v)).padStart(2, '0'); };
const fail = m => { document.body.classList.add('is-ready'); const p = document.createElement('p'); p.className = 'fail'; p.textContent = m; document.body.append(p); };

async function boot() {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); } catch { return fail('This page is drawn with WebGL, and this browser has it turned off. Turn on hardware acceleration, then reload.'); }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;   // shaders write display values
  const shared = { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uFogA: { value: new THREE.Vector4(.70, 0, .06, .1) } };
  const post = makePost(renderer), S = { drag: 0, burst: 0 }, sound = makeSound();
  tell(12); await new Promise(r => setTimeout(r));
  const dome = await makeDome(shared); tell(48); await new Promise(r => setTimeout(r));
  const ice = makeIce(shared); tell(66); await new Promise(r => setTimeout(r));
  const rings = makeRings(shared); tell(80);

  // Fog backdrop, drawn first in each scene with its own mood
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sky = new THREE.ShaderMaterial({ uniforms: shared, depthTest: false, depthWrite: false, vertexShader: `void main(){gl_Position=vec4(position.xy,1.,1.);}`, fragmentShader: NOISE + FOG + `void main(){gl_FragColor=vec4(tint(fogL(gl_FragCoord.xy/uRes)),1.);}` });
  [dome.scene, ice.scene, rings.scene].forEach(s => { const m = new THREE.Mesh(tri, sky); m.frustumCulled = false; m.renderOrder = -1; s.add(m); });

  const cams = [0, 1, 2].map(() => new THREE.PerspectiveCamera(30, 1, .3, 420)), ptr = new THREE.Vector2(); Object.assign(ptr, { on: false, sx: 0, sy: 0 });
  let W, H, asp, fit;
  const size = () => { W = innerWidth; H = $('#gl').clientHeight; asp = W / H; const pr = Math.min(devicePixelRatio, W < 800 ? 1.5 : 1.75, 2300 / W); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); const w = renderer.domElement.width, h = renderer.domElement.height; shared.uRes.value.set(w, h); post.size(w, h); rings.uni.uPx.value = h / (2 * Math.tan(Math.PI / 12)); cams.forEach(c => { c.aspect = asp; c.updateProjectionMatrix(); }); fit = v => clamp(v / asp, 1, 1.9); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { ptr.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ptr.on = e.pointerType !== 'touch' || e.buttons > 0; }); document.addEventListener('pointerleave', () => { ptr.on = false; });

  // --- clock: the opening plays, then scroll takes over
  const clock = { intro: 0, scroll: 0, t: 0 }, POSES = [4.95, 6.07, 8.0, 9.07, 10.87, 13.7, 16.2]; let forced = null;
  const ends = () => clock.scroll > .0005 ? HOLD + clock.scroll * (END - HOLD) : clock.intro;
  let lenis; if (!calm && !seekable) { lenis = new Lenis({ lerp: .085, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  ScrollTrigger.create({ trigger: '.track', start: 'top top', end: 'bottom bottom', onUpdate: s => { clock.scroll = s.progress; } });
  let intro; const play = () => { if (calm || seekable || scrollY > 10) { clock.intro = HOLD; return; } clock.intro = 0; lenis.scrollTo(0, { immediate: true, force: true }); lenis.stop(); intro = gsap.to(clock, { intro: HOLD, duration: HOLD, ease: 'none', onComplete: () => lenis.start() }); };
  const hurry = () => { if (intro?.isActive()) gsap.to(intro, { timeScale: 3.5, duration: .3 }); };
  ['wheel', 'touchmove', 'keydown'].forEach(n => addEventListener(n, hurry, { passive: true }));

  // --- interface
  const ui = Object.fromEntries(['fox', 'hint', 'end'].map(n => [n, $(`[data-ui=${n}]`)])), copy = $$('[data-ui=dome]'), top = $('.top'), snd = $('#sound');
  const texts = $$('[data-type]').map(el => { const nodes = []; const walk = n => n.childNodes.forEach(c => c.nodeType === 3 ? nodes.push([c, c.textContent]) : walk(c)); walk(el); return nodes; });
  const GLYPH = 'abcdefghikmnoprstuvxyz/<>0123456789'; const type = v => texts.forEach(ns => ns.forEach(([n, s]) => { const k = Math.floor(v * s.length); n.textContent = v >= 1 ? s : s.slice(0, k) + [...s.slice(k)].map(c => c === ' ' ? ' ' : k + 7 > k && Math.random() < .6 ? GLYPH[Math.random() * GLYPH.length | 0] : c).join(''); }));
  const show = (el, v) => { if (el.classList.contains('on') !== v) { el.classList.toggle('on', v); return v; } };
  const typed = { v: 1 }; const tags = $$('.tag').map(el => ({ el, i: +el.dataset.ice, at: el.dataset.at.split(',').map(Number), r: el.classList.contains('tag--r') })), ghosts = $('.ghosts'), gi = $$('.ghosts i'), v3 = new THREE.Vector3();
  snd.onclick = () => { const on = sound.toggle(); $('span', snd).textContent = on ? 'On' : 'Off'; snd.setAttribute('aria-pressed', on); };
  const back = e => { e.preventDefault(); if (calm) return scrollTo(0, 0); gsap.to('#gl', { opacity: 0, duration: .4, onComplete: () => { lenis.scrollTo(0, { immediate: true, force: true }); clock.scroll = 0; play(); gsap.to('#gl', { opacity: 1, duration: .5 }); } }); };
  $('#again').onclick = back; $('.logo').onclick = back;
  $$('.arrow').forEach(b => b.onclick = () => gsap.to(S, { drag: `+=${b.dataset.turn * Math.PI / 3}`, duration: calm ? 0 : 1.1, ease: 'expo.out' }));
  $('#scatter').onclick = () => { sound.whoosh(); gsap.killTweensOf(S, 'burst'); gsap.timeline().to(S, { burst: 1, duration: calm ? 0 : .9, ease: 'power3.out' }).to(S, { burst: 0, duration: calm ? 0 : 2.2, ease: 'power2.inOut' }, '+=.35'); };
  // drag anywhere to turn the figure
  let grab = null; addEventListener('pointerdown', e => { if (clock.t > 13 && clock.t < 14.7 && !e.target.closest('button,a')) grab = [e.clientX, S.drag]; }); addEventListener('pointermove', e => { if (grab) S.drag = grab[1] + (e.clientX - grab[0]) * .008; }); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { grab = null; }));

  const interfaceAt = (t) => {
    const domeOn = (t > 4.35 && t < 5.45) || t > 15.35;
    show(top, t > 4.2); show(snd, t > 3.6); show(ui.hint, t > 4.85 && t < 5.15); show(ui.end, t > 15.9); show(ui.fox, t > 13.25 && t < 14.55);
    copy.forEach((c, i) => { if (show(c, domeOn) && !i && !calm) { typed.v = 0; gsap.to(typed, { v: 1, duration: 1.1, ease: 'none', overwrite: true, onUpdate: () => type(typed.v) }); } });
    tags.forEach(o => { const d = S.ice - o.i, a = t > 5.8 && t < 9.7 ? smooth(.20, .10, Math.abs(d)) : 0; o.el.style.opacity = a; if (a > 0) { const m = ice.items[o.i]; v3.set(o.at[0], o.at[1], .1).multiplyScalar(ICE[o.i].s).add(m.position).project(cams[1]); const w = o.el.offsetWidth, x = (v3.x * .5 + .5) * W, y = (.5 - v3.y * .5) * H; o.el.style.transform = `translate(${clamp(asp < 1.1 ? (o.r ? W - w - 20 : 20) : o.r ? x + H * .055 : x - w - 14, 12, W - w - 12)}px, ${asp < 1.1 ? H * (o.r ? .80 : .125) - d * 60 : clamp(y - 24 - d * 60, 64, H - 90)}px)`; } });
    const g = t > 5.7 && t < 14.6 && !(t > 9.4 && t < 13) ? .9 : 0; ghosts.style.opacity = g * (t < 9.4 ? smooth(5.7, 6.2, t) : smooth(13, 13.5, t)); if (g) gi.forEach((e, i) => { const y = ((60 + i * 37 - (t - 5.7) * (70 + i * 16)) % 130 + 130) % 130 - 15; e.style.top = '0'; e.style.transform = `translateY(${y / 100 * H}px)`; });
  };

  // --- cameras
  const RAD = Math.PI / 180;
  const orbit = (cam, ty, R, el, az, tilt = 0) => { cam.position.set(Math.sin(az) * Math.cos(el) * R, ty + Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R); cam.rotation.set(-el + tilt, az, 0, 'YXZ'); cam.updateMatrixWorld(); };
  const FOGS = [[.67, .15, .06, .10], [.66, 0, .09, .22], [.67, 0, .08, .17]];
  let prevT = 0, passed = 0, landed = 0;
  const frame = (dt, now) => {
    let t = forced ?? ends(); if (calm && forced === null) t = POSES[Math.min(POSES.length - 1, Math.round(clock.scroll * (POSES.length - 1)))];
    if (calm && Math.abs(t - clock.t) > .01 && clock.t) gsap.fromTo('#gl', { opacity: .15 }, { opacity: 1, duration: .5 });
    clock.t = t; pose(t, S); if (!calm) shared.uTime.value = now;
    const k = 1 - Math.exp(-dt * 4), live = calm ? 0 : 1; ptr.sx += (ptr.x * live * (ptr.on ? 1 : 0) - ptr.sx) * k; ptr.sy += (ptr.y * live * (ptr.on ? 1 : 0) - ptr.sy) * k;
    orbit(cams[0], S.ty, S.dist * fit(1.35), S.el * RAD - ptr.sy * .02, S.az + ptr.sx * .035);
    cams[1].position.set(ptr.sx * .18, ptr.sy * .12, 6.5 * fit(.70)); cams[1].rotation.set(0, 0, 0); cams[1].updateMatrixWorld();
    orbit(cams[2], S.fty, S.R * (S.e > 60 ? 1 + (fit(.85) - 1) * smooth(12, 12.8, t) : fit(.85)), S.e * RAD, ptr.sx * .06 * smooth(70, 20, S.e), S.tilt * RAD);
    const pair = t < 5.98 ? [0, 1, S.t1] : t < 9.86 ? [1, 2, S.t2] : t < 15.16 ? [2, 0, S.t3] : [0, null, 0], set = [dome, ice, rings];
    const use = pair[2] >= 1 ? [pair[1]] : pair[2] > 0 ? [pair[0], pair[1]] : [pair[0]];
    use.forEach(i => set[i].update(S, dt, cams[i], ptr));
    post.render([set[use[0]].scene, cams[use[0]]], use[1] !== undefined ? [set[use[1]].scene, cams[use[1]]] : null, pair[2], now, calm);
    interfaceAt(t);
    const sp = Math.abs(t - prevT) / Math.max(dt, .001); sound.wind(sp);
    const pn = [10.98, 11.55, 11.95].filter(v => t > v).length; if (pn !== passed) { if (sp > 0) sound.whoosh(); passed = pn; }
    const ln = Math.floor(Math.max(0, t - 15) * 9); if (ln !== landed) { if (ln > landed) sound.click(); landed = ln; }
    prevT = t;
  };
  [dome.scene, ice.scene, rings.scene].forEach((s, i) => s.onBeforeRender = () => moodFor(i));
  function moodFor(i) { const f = FOGS[i], u = shared.uFogA.value; u.set(...f); if (i === 1) { const a = smooth(.5, 0, S.ice); u.y = -.75 * a + .1 * smooth(1.2, 2, S.ice); u.z = .10 + .26 * a; u.x = .62 + .03 * (1 - a); } if (i === 0) u.w = .05 + .06 * smooth(20, 50, S.ground); }

  pose(HOLD, S); tell(88);
  for (const [i, s] of [dome.scene, ice.scene, rings.scene].entries()) { await renderer.compileAsync(s, cams[i]); tell(92 + i * 3); }
  // draw every scene once so the first scroll never stalls
  forced = 5.5; frame(.016, 0); forced = 9.6; frame(.016, 0); forced = 12.6; frame(.016, 0); forced = null; await document.fonts.ready; tell(100); document.body.classList.add('is-ready');
  if (seekable) { window.firn = t => { forced = t; for (let i = 0; i < 3; i++) frame(.5, 12 + t); }; window.firnPtr = ptr; clock.intro = HOLD; window.firnReady = true; return; }
  play(); let last = performance.now(); prevT = 0;
  renderer.setAnimationLoop(now => { const dt = Math.min((now - last) / 1000, .1); last = now; frame(dt, now / 1000); });
}
boot().catch(e => { console.error(e); fail('The scene could not load. Check the connection, then reload the page.'); });
