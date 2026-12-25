import * as THREE from 'three';
import { makeKit, clamp, smooth, mix, rand } from './parts.js';
import { makeChain } from './chain.js';
import { makeCards } from './cards.js';
import { makeBadge } from './badge.js';
import { makePost } from './post.js';
import { CARDS, HERO_CHAIN, STRIP_CHAIN, THEME, SERVICES, LENGTH, TILT } from './layout.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement.style;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = new URLSearchParams(location.search).has('still');
gsap.registerPlugin(ScrollTrigger);
const word = $('.word'); [...'TACTILE'].forEach(c => { const s = document.createElement('span'); s.textContent = c; word.append(s); });
$('.services').innerHTML = '<ul>' + SERVICES.map(([t, d], i) => `<li><button type="button" aria-expanded="${!i}"><small>0${i + 1}</small>${t}<em aria-hidden="true">+</em></button><div><p>${d}</p></div></li>`).join('') + '</ul>';
$('.services').onclick = e => { const b = e.target.closest('button'); if (b) $$('.services button').forEach(o => o.setAttribute('aria-expanded', o === b && b.getAttribute('aria-expanded') !== 'true')); };
const dlg = $('.brief'); $$('[data-open]').forEach(b => b.onclick = () => dlg.showModal()); $('.brief form').onsubmit = async e => { if (e.submitter?.id !== 'copy') return; e.preventDefault(); const f = new FormData(e.target), n = $('.note'), text = `Name: ${f.get('who')}\nProject: ${f.get('what')}\nFeel: ${f.get('feel')}`; try { await navigator.clipboard.writeText(text); n.textContent = 'Brief copied. Paste it wherever you like.'; } catch { const a = $('.brief textarea'); a.value = text; a.select(); n.textContent = 'This browser blocked the clipboard. Your brief is selected above, ready to copy.'; } };
$('.brief .x').formNoValidate = true;
const fail = m => { const p = document.createElement('p'); p.className = 'fail'; p.textContent = m; document.body.append(p); $('.load').remove(); gsap.set('.word span,.ln b', { y: 0 }); gsap.set('[data-in],.bar', { opacity: 1 }); };
const tell = v => { $('.load b').style.scale = `${v} 1`; return new Promise(r => setTimeout(r)); };

async function boot() {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: false, powerPreference: 'high-performance' }); } catch { return fail('This page is drawn with WebGL, and this browser has it turned off.'); }
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  await Promise.all([document.fonts.load('600 20px Montserrat'), document.fonts.load('500 20px Montserrat')]); await tell(.2);
  const small = innerWidth < 800, kit = makeKit(renderer), post = makePost(renderer, small), cards = makeCards(kit, renderer); await tell(.45);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .5, 90), D = 5 / Math.tan(14 * Math.PI / 180); cam.position.z = D;
  const key = new THREE.DirectionalLight('#fff', 2.4); key.position.set(-4, 8, 9); const red = new THREE.PointLight('#ff2418', 26, 0, 1.5); red.position.set(2, -5, 3); const sunT = key.target; scene.add(key, sunT, red, new THREE.HemisphereLight('#fff', '#5a1512', .55));

  let sx = 10, K = 1, tilt = TILT, lastX = null;
  // --- sphere of keys around the star
  const hero = new THREE.Group(), R = 3.05, N = [], r = rand(21); scene.add(hero);
  for (let a = -3; a <= 3; a++) { const la = a * .385, n = Math.round(16.5 * Math.cos(la)), o = r() * 6; for (let i = 0; i < n; i++) { const lo = i / n * 6.2832 + (a % 2) * .19 + o * .1; N.push({ d: new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)) }); } } N.push({ d: new THREE.Vector3(0, 1, .02).normalize() }, { d: new THREE.Vector3(0, -1, .02).normalize() });
  const keys = kit.caps(N.length); keys.a.material.color.set('#fff'); hero.add(keys.group); const C = { red: '#c20d15', black: '#0a0a0c', white: '#dcdedd', grey: '#5a5c60', char: '#08080a' }; for (const k in C) C[k] = new THREE.Color(C[k]);
  N.forEach((k, i) => { const a = r() * 6.283, L = 11 + r() * 5; Object.assign(k, { from: new THREE.Vector3(Math.cos(a) * L * 1.05, Math.sin(a) * L * .72, (r() - .6) * 5), spin: new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(9), t0: -.12 + r() * .62, keep: r(), lift: 0, tap: 0, at: 2.0 + Math.acos(clamp(k.d.dot(new THREE.Vector3(-.5, .6, .62)))) * .20 + r() * .32, plate: [C.white, C.black, C.black, C.white, C.grey, C.red][r() * 6 | 0], body: C.red }); keys.icon(i, [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 13][r() * 14 | 0]); });
  const star = new THREE.Mesh(kit.star, kit.chrome.clone()); star.material.envMapIntensity = 1.25; star.material.color.set('#c4c6cc'); star.scale.setScalar(2.85); hero.add(star);

  // --- one chain through the whole site
  const steel = kit.chrome.clone(); steel.roughness = .16; const chain = makeChain([new THREE.Vector3(), new THREE.Vector3(1, 0, 0), new THREE.Vector3(2, 0, 0)], kit.link, steel, 420, x => { const v = (x - sx) / K, a = smooth(-2, 6, v), b = smooth(26, 36, v) * smooth(62, 54, v) + smooth(92, 100, v) * smooth(118, 110, v); return (1 + a * .42 + b * .5) * (K < 1 ? .8 : 1); }); scene.add(chain.mesh);
  const badge = makeBadge(kit); scene.add(badge.group);

  // --- cards
  const cg = new THREE.PlaneGeometry(1, 1, 24, 1), items = CARDS.map(c => { const o = cards.out[c.k], h = c.h, w = h * o.asp; const m = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: o.rt.texture }, s: { value: new THREE.Vector2(w, h) }, bend: { value: 0 } },
    vertexShader: 'varying vec2 v;uniform float bend;void main(){v=uv;vec3 p=position;p.z-=bend*sin(uv.x*3.1416);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 s;void main(){vec2 q=abs(v-.5)*s-s*.5+.13;float d=length(max(q,0.))-.13,a=1.-smoothstep(-fwidth(d),0.,d);if(a<.01)discard;gl_FragColor=vec4(texture2D(t,v).rgb,a);}' })); m.renderOrder = -1; scene.add(m); let cap; if (c.cap) { cap = document.createElement('p'); cap.className = 'caption'; cap.innerHTML = `<small>${c.cap[0]}</small>${c.cap[1]}<span>${c.cap[2]}</span>`; $('.caps').append(cap); } return { ...c, m, w, cap, hov: 0 }; });
  await tell(.65);

  // --- size and layout
  let W, H, asp, S, heroX, X1; const S0 = { x: 0, v: 0 }, P = v => sx + v * K;
  const size = () => {
    W = innerWidth; H = $('.bg').clientHeight; asp = W / H; const pr = Math.min(devicePixelRatio, small ? 1.6 : 1.75, 2400 / W); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); post.size(renderer.domElement.width, renderer.domElement.height); cam.aspect = asp; cam.updateProjectionMatrix();
    const tall = asp < 1; S = tall ? Math.min(asp > .6 ? .5 : .68, asp * 1.02 / .72 * .82) : 1; K = tall ? .62 : 1; tilt = tall ? .10 : TILT; heroX = tall ? 0 : -.28; hero.position.set(heroX, tall ? (asp > .6 ? 1.05 : .95) : .62, 0); hero.scale.setScalar(S); sx = asp * 5; X1 = P(LENGTH) + asp * 5;
    const oy = tall ? .5 : 0, pts = HERO_CHAIN.map(([x, y, z], i) => new THREE.Vector3(x * S * (i < 2 && tall ? 1.3 : 1), y * S + oy, z * S)); if (!tall) pts[pts.length - 1].x = Math.max(8.3, sx - .5); STRIP_CHAIN.forEach(([v, y, z]) => pts.push(new THREE.Vector3(P(v), y * (tall ? .9 : 1) + (tall ? Math.max(0, v - 154) * .95 : 0) - tilt * P(v), z * (tall ? .7 : 1)))); chain.lay(pts);
    items.forEach(c => { const w = c.w * K, h = c.h * K; c.m.scale.set(w, h, 1); c.m.position.set(P(c.v), c.y - tilt * P(c.at), c.z); });
    badge.group.position.set(X1 + (tall ? 0 : asp * 10 * .215), (tall ? 6.3 : 6.75) - tilt * X1, 0); badge.group.scale.setScalar(tall ? Math.min(.74, asp * 1.45) : 1.03);
    $$('.at').forEach(e => { e.style.left = `${W + e.dataset.v * K * H / 10}px`; e.style.top = `${e.dataset.y * H + tilt * P(+e.dataset.at) * H / 10}px`; });
    word.style.fontSize = '100px'; const ww = [...word.children].reduce((s, e) => s + e.offsetWidth, 0); word.style.fontSize = `${Math.min(W * .955 / ww * 100, H * .345 / .7)}px`; root.setProperty('--wh', `${word.offsetHeight}px`);
    $('.track').style.height = `${X1 / 10 * H * .8 + H}px`; ScrollTrigger.refresh(); lastX = null;
  };
  const ptr = { x: 0, y: 0, on: false, sx: 0, sy: 0, cx: 0, cy: 0 };
  addEventListener('pointermove', e => { ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; ptr.on = true; }); document.addEventListener('pointerleave', () => { ptr.on = false; });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let hot = -1;
  const pick = () => { hot = -1; if (!ptr.on || S0.x > 6 || clock.t < 2.6) return; ray.setFromCamera(v2.set(ptr.x, ptr.y), cam); keys.a.boundingSphere = null; const h = ray.intersectObject(keys.a)[0]; if (h) hot = h.instanceId; };
  const point = () => { document.body.style.cursor = hot >= 0 ? 'pointer' : ''; };
  const PAINT = [[C.red, C.white], [C.white, C.red], [C.black, C.black], [C.red, C.black], [C.red, C.red]]; let brush = 0;
  addEventListener('click', e => { if (e.target.closest('a,button,dialog')) return; pick(); if (hot >= 0) { const k = N[hot]; [k.body, k.plate] = PAINT[brush++ % PAINT.length]; k.tap = 1; } });

  // --- clock and scroll
  const clock = { t: 0 }; let prog = 0, forced = null, lenis;
  ScrollTrigger.create({ trigger: '.track', start: 'top top', end: 'bottom bottom', onUpdate: s => { prog = s.progress; } });
  if (!calm && !still) { lenis = new Lenis({ lerp: .09 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const jump = { '#top': () => 0, '#studio': () => asp < 1 ? P(33) + asp * 5 - .3 : P(41), '#work': () => asp < 1 ? P(64.2) + asp * 5 - .3 : P(69), '#contact': () => X1 };
  $$('a[href^="#"]').forEach(a => a.onclick = e => { e.preventDefault(); const y = jump[a.hash]() / X1 * ($('.track').offsetHeight - H); lenis ? lenis.scrollTo(y, { duration: 2.2, easing: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 }) : scrollTo(0, y); });

  // --- the opening, for the page's own text
  const intro = gsap.timeline({ paused: true }).to('.load', { opacity: 0, duration: .2 }, .12).to('.bar', { opacity: 1, duration: .3 }, .2).to('.word span', { y: 0, yPercent: 0, duration: .62, ease: 'expo.out', stagger: .022 }, 1.7).to('.ln b', { y: 0, yPercent: 0, duration: .5, ease: 'expo.out', stagger: .07 }, 1.72).to('[data-in]', { opacity: 1, duration: .35, stagger: .05 }, 1.75);
  gsap.set('.word span', { y: 0, yPercent: 105 }); gsap.set('.ln b', { y: 0, yPercent: 110 });

  const A = new THREE.Vector3(), B = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), O = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), SC = new THREE.Vector3(), hole = new THREE.Vector3(0, 0, 1), c1 = new THREE.Color(), c2 = new THREE.Color(), v3 = new THREE.Vector3();
  const sphere = (t, now) => {
    const open = smooth(2.45, 3.25, t), live = calm ? 0 : 1; hole.set(.02 + ptr.sx * .32 * live, .06 + ptr.sy * .28 * live, 1).normalize(); let painted = false;
    N.forEach((k, i) => {
      const e = clamp((t - k.t0) / (1.72 - k.t0 * .6)), ez = e * e * (3 - 2 * e); A.copy(k.d); let sc = 1;
      if (open > 0) { const ang = Math.acos(clamp(A.dot(hole), -1, 1)), to = ang < 1.571 ? mix(ang, .90 + ang * .43, open) : mix(ang, 1.571 + (ang - 1.571) * .6, open); B.crossVectors(hole, A).normalize(); if (B.lengthSq() > .1) A.copy(hole).applyAxisAngle(B, to); sc = 1 - open * (ang < 1.571 ? (k.keep < .50 * (1 - ang / 1.75) ? 1 : 0) : smooth(1.95, 2.5, ang)); }
      k.lift += ((i === hot ? .45 : 0) - k.lift) * .16; k.tap *= .9; O.copy(A).multiplyScalar(R + k.lift - k.tap * .4 + (calm ? 0 : Math.sin(now * .9 + i) * .03)); B.copy(A); if (open > 0 && A.dot(hole) > -.45) B.addScaledVector(hole, open * (.85 + k.keep * .5)).normalize(); Q.setFromRotationMatrix(M4.lookAt(B, v3.set(0, 0, 0), U));
      if (ez < 1) { O.lerpVectors(k.from, O, ez); const a = (1 - ez) * 1.7, x = O.x; O.x = x * Math.cos(a) - O.y * Math.sin(a); O.y = x * Math.sin(a) + O.y * Math.cos(a); Q2.setFromEuler(E.set(k.spin.x * (1 - ez), k.spin.y * (1 - ez), k.spin.z * (1 - ez))); Q.multiply(Q2); }
      keys.set(i, M4.compose(O, Q, SC.setScalar(Math.max(sc * smooth(k.t0 - .15, k.t0 + .1, t), .0001) * mix(.90, .82, open) * mix(.58, 1, smooth(.35, 1, ez)))));
      const p = smooth(k.at, k.at + .22, t); c1.copy(C.char).lerp(k.body, p); c2.copy(C.char).lerp(k.plate, p); keys.paint(i, c1, c2); painted = true;
    }); keys.done(painted);
    const g = smooth(.12, .75, t), sp = 1 - smooth(.1, .8, t); star.scale.setScalar(mix(1.7, 2.7, g) * smooth(.05, .3, t)); star.rotation.set(-.12 - ptr.sy * .25 + sp * .7, ptr.sx * .35 + sp * 4.2 + (calm ? 0 : Math.sin(now * .5) * .16), .06 + (calm ? 0 : Math.sin(now * .23) * .2)); hero.rotation.set(-ptr.sy * .06, ptr.sx * .08, 0);
  };
  const cols = THEME.map(k => ({ ...k, t0: new THREE.Color(k.t0), t1: new THREE.Color(k.t1), t2: new THREE.Color(k.t2), ink: new THREE.Color(k.ink), link: new THREE.Color(k.link) })), T = { t0: c1.clone(), t1: c1.clone(), t2: c1.clone(), ink: c1.clone(), link: c1.clone() }; let lastV = 1e9;
  const theme = v => { let i = cols.findIndex(k => k.v > v); if (i < 0) i = cols.length; const a = cols[Math.max(0, i - 1)], b = cols[Math.min(cols.length - 1, i)], f = b.v > a.v ? clamp((v - a.v) / (b.v - a.v)) : 0; for (const n of ['t0', 't1', 't2', 'ink', 'link']) T[n].lerpColors(a[n], b[n], f); T.glow = mix(a.glow, b.glow, f); T.lit = mix(a.lit, b.lit, f); T.cool = mix(a.cool, b.cool, f);
    if (Math.abs(v - lastV) > .02) { lastV = v; const css = c => '#' + c.getHexString(); root.setProperty('--t0', css(T.t0)); root.setProperty('--t1', css(T.t1)); root.setProperty('--t2', css(T.t2)); root.setProperty('--hi', css(T.ink)); const cyan = T.cool > .5; root.setProperty('--dot', cyan ? '#52eaf4' : '#fff'); root.setProperty('--talk', v < 24 || v > 128 ? '#0b0b0d' : '#c3110f'); } };
  let vel = 0, slack = 0; const seen = new Set(), nav = $$('.bar nav a');
  const frame = (dt, now) => {
    const t = forced ? forced.t : clock.t, x = forced ? P(forced.v) : calm ? (prog > .985 ? X1 : Math.min(X1, Math.round(prog * X1 / (asp * 2.5)) * asp * 2.5)) : prog * X1; S0.x = x; const V = (x - sx) / K, ctr = V, k = 1 - Math.exp(-dt * 5);
    if (lastX === null) lastX = x; vel += ((x - lastX) / Math.max(dt, .004) - vel) * (1 - Math.exp(-dt * 12)); lastX = x; if (forced || calm) vel = 0; slack += (clamp(vel / 60, -1, 1) - slack) * (1 - Math.exp(-dt * 3)); ptr.sx += ((ptr.on ? ptr.x : 0) - ptr.sx) * k; ptr.sy += ((ptr.on ? ptr.y : 0) - ptr.sy) * k;
    const camY = -tilt * x; cam.position.y = camY; cam.position.x = x; cam.updateMatrixWorld(); key.position.set(x - 4, camY + 8, 9); sunT.position.set(x, camY, 0); red.position.set(x + 2, camY - 5, 3);
    const on = x < asp * 5 + 7; hero.visible = on; if (on) { if ((now * 60 | 0) % 3 === 0) { pick(); point(); } sphere(t, now); } else if (hot >= 0) { hot = -1; point(); }
    theme(ctr); steel.color.copy(T.link); steel.envMapIntensity = T.lit; steel.emissive.copy(T.link).multiplyScalar(T.glow * .05);
    const reach = t > 5 ? 1e6 : smooth(2.05, 3.75, t) ** .85 * 150; chain.mesh.visible = t > 2.05; const w0 = calm ? 0 : 1; chain.update(x - asp * 7.4 - 3, x + asp * 7.4 + 3, reach, (p, i) => { const f = smooth(sx - 1, sx + 6, p.x) * w0; p.y += (Math.sin(p.x * .32 + now * .7) * .05 + Math.sin(p.x * .21 - now * 3) * slack * .18) * f + Math.sin(now * .8 + i * .1) * .03 * w0; });
    seen.clear(); items.forEach(c => { const m = c.m, z = D / (D - c.z), px = (m.position.x - x) * z, hw = c.w * K * z / 2, vis = Math.abs(px) - hw < asp * 5 + .6; m.visible = vis; if (!vis) { if (c.cap) c.cap.style.visibility = 'hidden'; return; } seen.add(c.k); const over = ptr.on && !calm && Math.abs(ptr.x * asp * 5 - px) < hw && Math.abs(ptr.y * 5 - (m.position.y - camY) * z) < c.h * K * z / 2; c.hov += ((over ? 1 : 0) - c.hov) * k; m.rotation.set(-ptr.sy * .12 * c.hov, ptr.sx * .2 * c.hov + clamp(slack, -1, 1) * -.10, 0); m.scale.set(c.w * K * (1 + c.hov * .03), c.h * K * (1 + c.hov * .03), 1); m.material.uniforms.bend.value = slack * .5;
      if (c.cap) { c.cap.style.visibility = 'visible'; c.cap.style.transform = `translate(${(px - hw + asp * 5) * H / 10 + 6}px, ${(5 - (m.position.y - camY) * z + c.h * K * z / 2) * H / 10 + 14}px)`; } });
    badge.group.visible = X1 - x < asp * 7; if (badge.group.visible) { badge.swing.rotation.z = (calm ? 0 : Math.sin(now * 1.1) * .018) + slack * .55; badge.card.rotation.y = -.10 + ptr.sx * .4 + (calm ? 0 : Math.sin(now * .7) * .07); badge.card.rotation.x = -ptr.sy * .15; }
    $('.strip').style.transform = `translate3d(${-x * H / 10}px,${camY * H / 10}px,0)`; const cx = (X1 - x) * H / 10, C0 = $('.contact'); C0.style.visibility = cx < W ? 'visible' : 'hidden'; C0.style.transform = `translate3d(${cx}px,${tilt * cx}px,0)`;
    const sec = V < 22 ? -1 : V < 56 ? 0 : V < LENGTH - 8 ? 1 : 2; nav.forEach((a, i) => a.classList.toggle('on', i === sec)); $('.prog').style.opacity = V > 2 - asp * 5 + 8 ? 1 : 0; $('.prog span').textContent = `0${Math.max(1, sec + 1)} / 03`; $('.prog b').style.scale = `${x / X1} 1`;
    if (!calm || !frame.done) cards.step([...seen], now); post.u.uGlow.value = T.glow; post.u.uCool.value = T.cool; post.u.uSmear.value = clamp(vel * dt / (asp * 10) * .9, -.024, .024); post.render(scene, cam);
  };
  size(); addEventListener('resize', size); await tell(.8); cards.all(0); await renderer.compileAsync(scene, cam); forced = { t: 9, v: 20 }; frame(.016, 0); forced = { t: 9, v: LENGTH }; badge.group.visible = true; frame(.016, 0); forced = null; await tell(1);
  if (still) { window.tac = (t, v) => { forced = { t, v: v === null ? (0 - sx) / K : v }; intro.progress(Math.min(1, t / intro.duration())); ptr.on = false; cards.all(t); for (let i = 0; i < 3; i++) frame(.3, t); }; window.tacReady = true; window.tacInfo = () => ({ sx, K, X1, asp }); return; }
  if (calm || scrollY > 20) { clock.t = 9; intro.progress(1); } else { clock.t = 0; lenis.stop(); intro.play(0); setTimeout(() => lenis.start(), 3000); }
  lastX = prog * X1; let last = performance.now(); renderer.setAnimationLoop(n => { const dt = Math.min((n - last) / 1000, .08); last = n; if (clock.t < 9) clock.t += dt; if (clock.t < 3 && lenis) intro.time(clock.t); frame(dt, n / 1000); });
}
boot().catch(e => { console.error(e); fail('The scene could not load. Reload the page to try again.'); });
