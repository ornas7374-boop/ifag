import * as THREE from 'three';
import { pose, toTime, toScroll, ridge, clamp, smooth, lerp, SKY, CUT, END } from './score.js';
import { makeBack, bigText } from './back.js';
import { makeKit, makeEnv } from './models.js';
import { makeStage } from './stage.js';
import { makePost } from './post.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DEG = Math.PI / 180;
gsap.registerPlugin(ScrollTrigger); history.scrollRestoration = 'manual';
const load = v => { $('.load i').style.transform = `scaleX(${v})`; return new Promise(r => setTimeout(r)); };

/* Shop */
const shop = { skin: 0, q: 1 }, buy = $('#buy'), vs = $('#vs'), NAMES = ['Midnight', 'Pearl'], look = { k: 0 };
const paint = () => { $$('.skins button').forEach(b => { const on = +b.dataset.skin === shop.skin; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); $$('[name=skin]').forEach(i => { i.checked = +i.value === shop.skin; }); $('#q').textContent = shop.q; $('#sum').textContent = '$' + 189 * shop.q; $('[data-q="-1"]').disabled = shop.q < 2; $('[data-q="1"]').disabled = shop.q > 5; };
const wear = n => { shop.skin = n; paint(); gsap.to(look, { k: n, duration: calm ? .01 : .7, ease: 'power2.inOut' }); };
$$('.skins button').forEach(b => { b.onclick = () => wear(+b.dataset.skin); b.onkeydown = e => { if (/Arrow/.test(e.key)) { e.preventDefault(); wear(1 - shop.skin); $('.skins [aria-checked=true]').focus(); } }; }); $$('[name=skin]').forEach(i => i.onchange = () => wear(+i.value)); $$('[data-q]').forEach(b => b.onclick = () => { shop.q = clamp(shop.q + +b.dataset.q, 1, 6); paint(); });
$$('[data-order]').forEach(b => b.onclick = () => { vs.close(); $('.note').textContent = 'Demo shop: the order is copied as text, nothing is sent or charged.'; paint(); buy.showModal(); }); $('#cmp').onclick = () => vs.showModal();
$('#copy').onclick = async () => { const s = `Hamsa Pro, ${NAMES[shop.skin]}, ${shop.q} ${shop.q > 1 ? 'pairs' : 'pair'}, $${189 * shop.q}`; try { await navigator.clipboard.writeText(s); $('.note').textContent = 'Copied: ' + s; } catch { $('.note').textContent = s; } }; paint();
[buy, vs].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

async function boot() {
  let r; try { r = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); } catch { const p = document.createElement('p'); p.className = 'fail'; p.textContent = 'This page is drawn with WebGL, and this browser has it turned off.'; document.body.append(p); $('.load').remove(); $$('.end,.corner').forEach(e => e.classList.add('on')); return; }
  r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; const small = Math.min(innerWidth, innerHeight) < 600;
  await Promise.all(['400 40px Anton', '700 40px "Host Grotesk"'].map(f => document.fonts.load(f))); await load(.15);
  const tex = async n => { const t = await new THREE.TextureLoader().loadAsync(`assets/${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }, pit = await tex('pit'); await load(.45);
  const back = makeBack(pit, bigText('HAMSA'), bigText('PRO', { w: 1024 })), kit = makeKit(), env = makeEnv(r); await load(.7);
  // one flat-on scene for cave, flight and white room; one real set for the stage
  const FOV = 22, D = 5 / Math.tan(FOV / 2 * DEG), S1 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .1, 90); S1.add(back.mesh);
  const box = kit.kase(), A = kit.bud(1), B = kit.bud(1), key = new THREE.DirectionalLight('#dff0f6', 2), fill = new THREE.DirectionalLight('#fff', 1); [box.g, A, B].forEach(o => { o.rotation.order = 'ZXY'; S1.add(o); }); S1.add(key, fill);
  const set = makeStage(small), box2 = kit.kase(), cam2 = new THREE.PerspectiveCamera(FOV, 1, .1, 60), line = bigText('ONE MORE SONG', { slant: .2, space: 2 }); box2.g.scale.setScalar(.25); box2.g.position.y = .232; set.s.add(box2.g, cam2);
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: line }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform float k; void main(){ float a=texture2D(t,v).a*smoothstep(0.,.25,k*1.25-v.x); gl_FragColor=vec4(mix(vec3(.30,.47,.56),vec3(.66,.76,.81),v.y),a); }' })); cam2.add(word);
  const post = makePost(r); await load(.85);

  let W, H, asp, zoom, tall; const V = back.u.view.value, size = () => { W = innerWidth; H = $('#gl').clientHeight; asp = W / H; tall = asp < 1; const px = Math.min(devicePixelRatio, small ? 1.75 : 2, 2400 / W); r.setPixelRatio(px); r.setSize(W, H, false); post.size(Math.round(W * px), Math.round(H * px)); cam.aspect = cam2.aspect = asp; cam.updateProjectionMatrix(); $('.track').style.height = `${H * (small ? 11 : 13)}px`; ScrollTrigger.refresh(); };
  const st = { p: 0, t: 0, forced: null, wake: Q.has('t') || calm ? 1 : 0 }; ScrollTrigger.create({ trigger: '.track', start: 'top top', end: 'bottom bottom', onUpdate: s => { st.p = s.progress; } }); size(); addEventListener('resize', size);
  let lenis; if (!calm && !Q.has('t')) { lenis = new Lenis({ lerp: .09 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const go = t => { const y = toScroll(t) * ($('.track').offsetHeight - H); lenis ? lenis.scrollTo(y, { duration: 2.4, easing: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2 }) : scrollTo(0, y); };
  $$('nav a').forEach(a => a.onclick = e => { e.preventDefault(); go(+a.dataset.t); }); $('.logo').onclick = e => { e.preventDefault(); go(0); };
  // pointer: lean the view; drag turns whatever is on show
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, down: null, spin: 0, v: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / W * 2 - 1; ptr.y = e.clientY / H * 2 - 1; } if (ptr.down !== null) { ptr.v = (e.clientX - ptr.down) * .009; ptr.spin += ptr.v; ptr.down = e.clientX; } }); $('#gl').addEventListener('pointerdown', e => { ptr.down = e.clientX; $('#gl').style.cursor = 'grabbing'; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { ptr.down = null; $('#gl').style.cursor = ''; });

  const S = {}, R = back.u.R.value, wx = x => (x - 240) / 30, wy = y => (150 - y) / 30, X = x => (x - (V.x - V.z)) / (2 * V.z) * W, Y = y => (y - (V.y - V.w)) / (2 * V.w) * H;
  const put = (o, x, y, s, p, w, z) => { o.position.set(wx(x), wy(y), 0); o.scale.setScalar(s / 30); o.rotation.set(p * DEG, w * DEG, z * DEG); };
  const pins = [['.p1', () => [S.ax, S.ay, -66, -22, 44, -36]], ['.p2', () => [S.bx - 6, S.by + 6, -52, 36, -66, 26]], ['.p3', () => [S.bx - 12, S.by - 2, -192, -28, -74, 112]], ['.p4', () => [S.bx - 58, S.by + 24, -184, 54, -92, 84]], ['.p5', () => [S.bx + 34, S.by + 6, 172, 8, 74, 60]]].map(([q, f]) => [$(q), $(q + ' span'), $(q + ' line'), f]);
  const ons = $$('[data-on]').map(e => [e, ...e.dataset.on.split(',').map(Number)]), links = $$('nav a'), sec = $('#sec'), bar = $('footer b'); let now0 = 0, was = -1, scene0 = '', shade = true;
  const T = kit.u, frame = (dt, now) => {
    const t = st.forced ?? (calm ? toTime(Math.round(st.p * 26) / 26) : toTime(st.p)), live = calm || Q.has('t') ? 0 : 1; pose(t, S); const speed = Math.abs(t - was) / Math.max(dt, .008); was = t;
    const e = 1 - Math.exp(-dt * 5); ptr.sx += (ptr.x * live - ptr.sx) * e; ptr.sy += (ptr.y * live - ptr.sy) * e; if (ptr.down === null) ptr.spin *= Math.exp(-dt * 2.2); kit.skin(look.k);
    const name = t < 3.44 ? 'cave' : t < SKY ? 'flight' : t < CUT ? 'white' : 'stage'; if (name !== scene0) { if (scene0 && (name === 'white' || name === 'stage' || scene0 === 'white' || scene0 === 'stage')) post.cut(); scene0 = name; kit.env(env[name]); document.body.classList.toggle('light', name === 'white'); }
    const bob = i => live * Math.sin(now * 1.15 + i * 2.1);
    if (name !== 'stage') {
      zoom = tall ? S.fz * clamp(asp / .46, .9, 1.25) : asp < 1.45 ? lerp(.82, 1, clamp((asp - 1) / .45)) : 1; const wide = tall ? 1 : 0, cxm = lerp(240, S.fx, wide), cym = lerp(150, S.fy, wide); V.set(cxm, cym, 150 * asp / zoom, 150 / zoom); cam.position.set(wx(cxm), wy(cym), D / zoom); cam.lookAt(wx(cxm), wy(cym), 0);
      for (const k of back.keys) back.u[k].value = S[k]; if (calm) back.u.streak.value = 0; ridge(t, R); back.u.mode.value = name === 'cave' ? 0 : name === 'flight' ? 1 : 2; back.u.wake.value = st.wake; back.u.ptr.value.set(ptr.sx, ptr.sy);
      T.sink.value = name === 'cave' ? 1 - .55 * smooth(1.9, 2.6, t) : 0; T.seam.value = 0; const caseOn = name === 'cave' || t > 8.93, budsOn = t > 3.42 && t < 9.06; box.g.visible = caseOn; A.visible = budsOn && t < 8.25; B.visible = budsOn;
      if (caseOn) { put(box.g, S.cx + (name === 'cave' ? 0 : ptr.sx * -2), S.cy, S.cs, S.cp + ptr.sy * 3, S.cw + ptr.sx * 5 + (t > 1.9 || name !== 'cave' ? ptr.spin * 57 : 0), S.cr); box.open(S.lid); box.seat(S.up); const f = name === 'white' ? 1 : 0; box.buds.forEach((b, i) => { b.visible = S.up < 4.6; if (f && S.up > .2) { const w = clamp((S.up - .1) / .9), m = i ? 1 : -1; b.position.x += m * .02 * w; b.position.y += (i ? .36 : 0) * w + bob(i) * .03; b.position.z -= .30 * w; b.rotation.x = (i ? -.5 : .4) * w; b.rotation.z = (i ? .5 : -.25) * w; b.rotation.y += (i ? .7 : -.2) * w; } }); }
      if (budsOn) { const a = ptr.spin * 57; put(A, S.ax + ptr.sx * 2, S.ay + bob(0) * 1.6 + ptr.sy, S.as, ptr.sy * 5, S.aw + ptr.sx * 8 + a, S.ar + bob(2)); put(B, S.bx + ptr.sx * 3, S.by + bob(1) * 1.8 + ptr.sy, S.bs, ptr.sy * 5 + (name === 'flight' ? 8 : 4), S.bw + ptr.sx * 8 + a, S.br + bob(3)); }
      if (name === 'cave') { T.rim.value.setRGB(.25, .5, .6); T.rimP.value = 3.2; T.rimD.value.set(.35, 1, -.1); key.color.set('#d8f2fb'); key.position.set(3, 8, -1); key.intensity = lerp(.5, 2.6, smooth(1.5, 2.4, t)); fill.color.set('#7fc4d8'); fill.position.set(-6, 3, 5); fill.intensity = lerp(.05, .5, smooth(1.6, 2.5, t)); }
      else if (name === 'flight') { const k = smooth(3.44, 3.6, t); T.rim.value.setRGB(4.6 * k, 5.8 * k, 6.3 * k); T.rimP.value = 3; T.rimD.value.set(.55, .85, -.35); key.position.set(4, 7, -6); key.color.set('#e6f7ff'); key.intensity = 3; fill.position.set(-4, 2, 6); fill.color.set('#9fd2e4'); fill.intensity = .35; }
      else { T.rim.value.setRGB(0, 0, 0); key.color.set('#fff'); key.position.set(-3, 7, 6); key.intensity = 1.1; fill.color.set('#fff'); fill.position.set(6, 2, 5); fill.intensity = .4; }
      post.render(S1, cam, { trail: live && speed > .55 ? clamp((speed - .55) * .22, 0, .52) : 0, lo: name === 'white' ? 1.6 : .85, glow: name === 'white' ? .35 : 1, vig: name === 'white' ? .25 : 1, fade: st.wake, time: now });
    } else {
      T.sink.value = 0; T.rim.value.setRGB(.55, .62, .7).multiplyScalar(1 + smooth(11.6, 12, t) * 2.4); T.rimP.value = 3; T.rimD.value.set(0, 1, -.35);
      const m = tall ? clamp(asp * 1.18, .5, 1) : asp < 1.45 ? .86 : 1, el = (S.el + ptr.sy * 1.2) * DEG, az = (S.az + ptr.sx * 2.5) * DEG, d = 771.7 / (S.rw * m); cam2.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d); cam2.lookAt(0, 0, 0); cam2.updateProjectionMatrix(); const drop = tall ? -.10 : 0; cam2.projectionMatrix.elements[9] += (S.rcy - 150) / 150 + drop; cam2.projectionMatrixInverse.copy(cam2.projectionMatrix).invert();
      set.front.visible = !tall; box2.g.rotation.y = (S.sw + ptr.spin * 57) * DEG; box2.open(S.sl); box2.seat(0); box2.buds.forEach((b, i) => { const k = S.drop; if (k > .05) { const w = smooth(0, .9, k), g = box2.g; b.position.set(lerp(b.userData.x, .02, w), .07 + k * 2.0 + (i ? 1.25 : 0) * w + bob(i) * .04 * w, .05 - .08 * w); b.rotation.y += w * (i ? 1.6 : -.4); } });
      const l = S.lamp; set.lamp.intensity = 330 * l; set.back.intensity = 40 * l; set.wash.intensity = 7 * l; set.wash2.intensity = 7 * l; T.seam.value = smooth(11.85, 12, t) * .9; key.intensity = 0;
      const z = d + 3.2, u = z * Math.tan(FOV / 2 * DEG) / 150, hh = (tall ? 27 : 73), f = line.userData; word.visible = S.big > 0; word.position.set((S.bigx - 240) * u * (tall ? .4 : 1), (150 - (tall ? 92 : 77) + (S.rcy - 150) + drop * 150) * u, -z); const fit = Math.min(1, 440 * Math.min(1, asp / 1.6) / (hh * f.aspect)); word.scale.set(hh * fit * f.aspect * f.fw * u, hh * fit * f.fh * u, 1); word.material.uniforms.k.value = S.big;
      r.shadowMap.needsUpdate = true; post.render(set.s, cam2, { trail: live && speed > .55 ? clamp((speed - .55) * .2, 0, .45) : 0, lo: .95, glow: .9, vig: 1, fade: st.wake, time: now });
    }
    for (const [el, a, b] of ons) el.classList.toggle('on', t >= a && t <= b && (st.wake > .6)); $('.feats').classList.toggle('late', t > 1.4); links.forEach((a, i) => a.classList.toggle('on', i === (t < 3.44 ? 0 : t < SKY ? 1 : t < CUT ? 2 : 3))); bar.style.transform = `scaleX(${t / END})`; sec.textContent = (smooth(1.7, 2.45, t) * .2).toFixed(1);
    if (name !== 'stage') for (const [el, sp, ln, f] of pins) if (el.classList.contains('on')) { const [x, y, ox, oy, tx, ty] = f(), x1 = X(x), y1 = Y(y), hw = sp.offsetWidth / 2 + 12, x2 = clamp(X(x + (tall ? tx : ox)), hw, W - hw), y2 = Y(y + (tall ? ty : oy)); sp.style.left = x2 + 'px'; sp.style.top = y2 + 'px'; const side = x1 > x2 ? 1 : -1, k = Math.abs(x1 - x2) < hw ? 0 : side; ln.setAttribute('x1', x1); ln.setAttribute('y1', y1); ln.setAttribute('x2', x2 + k * (hw - 12)); ln.setAttribute('y2', y2 + (k ? 0 : y1 > y2 ? 15 : -15)); }
  };
  // warm every material before the curtain lifts
  for (const t of [2.6, 4.7, 7.6, 11.3]) { st.forced = t; frame(.016, 0); await load(.88 + t * .01); } st.forced = Q.has('t') ? +Q.get('t') : null; was = -1; post.cut();
  $('.load').classList.add('done'); if (!st.wake) gsap.to(st, { wake: 1, duration: 1.8, ease: 'power2.out', delay: .15 });
  window.HAMSA = { still(t) { st.forced = t; look.k = shop.skin; frame(.016, 0); }, go, st, free() { st.forced = null; } };
  if (Q.has('t')) return frame(.016, 0); let last = performance.now(); r.setAnimationLoop(n => { const dt = Math.min(.05, (n - last) / 1000); last = n; now0 += dt; if (!document.hidden) frame(dt, now0); });
}
boot();
