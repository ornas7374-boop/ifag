import * as THREE from 'three';
import * as T from './timing.js';
import * as G from './glsl.js';
const { read, lerp, clamp, smooth } = T, RAD = Math.PI / 180, FOV = 28, TAN = Math.tan(FOV / 2 * RAD), SM = THREE.ShaderMaterial, P = 100;   // 100 picture pixels to a unit

/* The film, drawn in one canvas that stays fixed while the page scrolls. */
export function makeFilm({ $, $$, ptr, still }) {
  const cv = $('#film'), F = { t: still ? T.AUTO : 0, prog: 0, ready: null, ok: false, yaw: 0, spin: 0, boom: 0 }, small = innerWidth < 760;
  const title = $('#title'), words = $$('[data-at]', title), labs = $$('#labels article'), ring = $('#years'), tools = $('#tools'), dish = $('#dish'), hint = $('#hint');
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('nogl'); F.ready = Promise.resolve(); F.frame = () => {}; F.size = () => {}; return F; }
  R.setClearColor(0, 0); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .1, 120), rig = new THREE.Group(); scene.add(rig);
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), post = new THREE.Scene(), pcam = new THREE.Camera();
  const pm = new SM({ vertexShader: G.SMOKE_VS, fragmentShader: G.POST_FS, uniforms: { uT: { value: rt.texture }, uBloom: { value: .55 }, uFringe: { value: 0 }, uFlash: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  post.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pm)); post.children[0].frustumCulled = false;
  const quad = (fs, vs, order, u, add) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new SM({ vertexShader: vs, fragmentShader: fs, uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.renderOrder = order; m.frustumCulled = false; return m; };
  const su = () => ({ uA: { value: 0 }, uTime: { value: 0 }, uWipe: { value: -1 }, uAsp: { value: 1 }, uMove: { value: 0 }, uWarm: { value: 0 } });
  const room = quad(G.SMOKE_FS, G.SMOKE_VS, -100, su()), wipe = quad(G.SMOKE_FS, G.SMOKE_VS, 100, su()); scene.add(room, wipe);
  // drifting embers
  const nd = small ? 90 : 170, dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nd * 3), 3)); dg.setAttribute('aS', new THREE.BufferAttribute(Float32Array.from({ length: nd * 4 }, Math.random), 4));
  const dust = new THREE.Points(dg, new SM({ vertexShader: G.DUST_VS, fragmentShader: G.DUST_FS, uniforms: { uTime: { value: 0 }, uPx: { value: 4 }, uMove: { value: 0 }, uA: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; dust.renderOrder = 90; scene.add(dust);
  const tex = (u) => new Promise((ok, no) => new THREE.TextureLoader().load(u, (t) => { t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t); }, undefined, () => no(new Error(u))));

  /* scenes */
  const A = new THREE.Group(), C = new THREE.Group(), D = new THREE.Group(), E = new THREE.Group(); rig.add(A, C, D, E);
  let brick, glow, steak, salad, steam, steam2, slabs = [], rings = [], grains, plate, plateSteam;
  const layer = (map, data, w, h, relief, c) => new THREE.Mesh(new THREE.PlaneGeometry(w, h, small ? 72 : 128, small ? 40 : 64), new SM({ vertexShader: G.LAYER_VS, fragmentShader: G.LAYER_FS, uniforms: { uMap: { value: map }, uData: { value: data }, uRelief: { value: relief }, uSize: { value: new THREE.Vector2(w, h) }, uOut: { value: 0 }, uDraw: { value: 0 }, uFill: { value: 0 }, uAlpha: { value: 1 }, uTime: { value: 0 }, uLight: { value: 0 }, uAsp: { value: w / h }, uDim: { value: 1 }, uC: { value: new THREE.Vector2(...c) } }, transparent: true, depthWrite: false, depthTest: false }));
  const slabShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  F.ready = (async () => {
    const names = ['table', 'table-d', 'steak', 'steak-d', 'salad', 'salad-d', 'pasta', 'pasta-d', 'salmon', 'beef', 'chicken', 'cake'], tx = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await tex(`img/${n}.webp`)])));
    // A: bricks, the two plates, light and steam
    const nx = 14, ny = 10, cw = 11.2 / nx, ch = 7.9 / ny, bg = new THREE.InstancedBufferGeometry(), e = new THREE.ExtrudeGeometry(slabShape(.955, .955, .035), { depth: .24, bevelEnabled: true, bevelThickness: .022, bevelSize: .0225, bevelSegments: 2, curveSegments: 3 }); e.translate(0, 0, -.262);
    bg.index = e.index; bg.attributes = { position: e.attributes.position, normal: e.attributes.normal }; const b = [], r = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { b.push((i + .5) * cw - 5.6, (j + .5) * ch - 3.95, 0, 0); r.push(Math.random(), Math.random(), Math.random(), Math.random()); }
    bg.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); bg.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(r), 4)); bg.instanceCount = nx * ny;
    brick = new THREE.Mesh(bg, new SM({ vertexShader: G.BRICK_VS, fragmentShader: G.BRICK_FS, uniforms: { uMap: { value: tx.table }, uData: { value: tx['table-d'] }, uHalf: { value: new THREE.Vector2(5.6, 3.95) }, uCell: { value: new THREE.Vector2(cw, ch) }, uC: { value: new THREE.Vector2(-2.4, -1.35) }, uOpen: { value: 0 }, uPush: { value: 0 }, uPtr: { value: new THREE.Vector3() }, uSpread: { value: 0 }, uDraw: { value: 0 }, uTime: { value: 0 }, uGlow: { value: 0 }, uAlpha: { value: 1 }, uDim: { value: 1 }, uSoft: { value: 0 } }, transparent: true })); brick.frustumCulled = false; brick.renderOrder = 2;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 7.9), new SM({ defines: { SHEET: 1 }, vertexShader: G.SHEET_VS, fragmentShader: G.BRICK_FS, uniforms: brick.material.uniforms, transparent: true, depthTest: false, depthWrite: false })); sheet.renderOrder = 3; brick.add(sheet);
    glow = new THREE.Mesh(new THREE.PlaneGeometry(13, 9.4), new SM({ vertexShader: G.UV_VS, fragmentShader: G.GLOW_FS, uniforms: { uA: { value: 0 }, uTime: { value: 0 } }, transparent: true, depthWrite: false })); glow.position.z = -1.1; glow.renderOrder = 1;
    salad = layer(tx.salad, tx['salad-d'], 4.76, 2.36, .55, [.5, .45]); salad.renderOrder = 4; steak = layer(tx.steak, tx['steak-d'], 6.12, 2.34, .62, [.52, .5]); steak.renderOrder = 6;
    const st = (o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new SM({ vertexShader: G.UV_VS, fragmentShader: G.STEAM_FS, uniforms: { uA: { value: 0 }, uTime: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = o; return m; }; steam = st(7); steam2 = st(5); A.add(glow, brick, salad, steak, steam, steam2);
    // C: four slabs
    const sg = new THREE.ExtrudeGeometry(slabShape(4.6, 2.02, .16), { depth: .20, bevelEnabled: true, bevelThickness: .016, bevelSize: .016, bevelSegments: 2, curveSegments: 8 }); sg.translate(0, 0, -.108);
    slabs = ['salmon', 'beef', 'chicken', 'cake'].map((n) => { const m = new THREE.Mesh(sg, new SM({ vertexShader: G.SLAB_VS, fragmentShader: G.SLAB_FS, uniforms: { uMap: { value: tx[n] }, uHalf: { value: new THREE.Vector2(2.316, 1.026) }, uShift: { value: new THREE.Vector2() }, uR: { value: .19 }, uGlow: { value: 0 } }, transparent: true })); m.renderOrder = 10; m.visible = false; C.add(m); return m; });
    // D: six rings cut into arcs
    [[3.1, 2.2, 5], [2.9, 1.95, 3], [2.55, 1.7, 6], [2.2, 1.45, 4], [1.8, 1.15, 5], [1.35, .8, 3]].forEach(([ro, ri, n], i) => { const g = new THREE.Group(), u = { uLit: { value: 0 }, uFar: { value: 0 }, uA: { value: 1 }, uGroove: { value: lerp(ri, ro, i % 2 ? .3 : .72) } }, mat = new SM({ vertexShader: G.RING_VS, fragmentShader: G.RING_FS, uniforms: u, transparent: true });
      for (let k = 0; k < n; k++) { const gap = .10 + .16 * ((k * 37 + i * 13) % 10) / 10, a0 = k / n * Math.PI * 2 + gap / 2, a1 = (k + 1) / n * Math.PI * 2 - gap / 2, s = new THREE.Shape(); s.absarc(0, 0, ro, a0, a1, false); s.absarc(0, 0, ri, a1, a0, true); const eg = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 40 }); const m = new THREE.Mesh(eg, mat); m.renderOrder = 20 - i; g.add(m); }
      g.userData = { u, z: -i * 5.4, spin: (i % 2 ? -1 : 1) * (.05 + .03 * i), a: i * 1.3 }; D.add(g); rings.push(g); });
    // E: the plate, and its grains
    const pw = 6.6, ph = pw * 900 / 1520; plate = layer(tx.pasta, tx['pasta-d'], pw, ph, .85, [.48, .5]); plate.renderOrder = 31; F.pw = pw; F.ph = ph;
    const im = tx.pasta.image, dm = tx['pasta-d'].image, w = 460, h = Math.round(w * 900 / 1520), px = (i) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, cd = px(im), dd = px(dm), pts = []; for (let i = 0; i < w * h; i++) if (cd[i * 4 + 3] > 120) pts.push(i);
    const N = small ? 26000 : 60000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sd = new Float32Array(N * 4); for (let k = 0; k < N; k++) { const i = pts[(Math.random() * pts.length) | 0], x = (i % w + Math.random()) / w, y = 1 - (((i / w) | 0) + Math.random()) / h; pos.set([(x - .5) * pw, (y - .5) * ph, dd[i * 4 + 1] / 255 * .85 + (Math.random() - .5) * .04], k * 3); col.set([cd[i * 4] / 255, cd[i * 4 + 1] / 255, cd[i * 4 + 2] / 255], k * 3); sd.set([Math.sqrt(Math.random()), Math.random(), Math.random(), Math.random()], k * 4); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('aC', new THREE.BufferAttribute(col, 3)); gg.setAttribute('aS', new THREE.BufferAttribute(sd, 4));
    grains = new THREE.Points(gg, new SM({ vertexShader: G.GRAIN_VS, fragmentShader: G.GRAIN_FS, uniforms: { uG: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uBoom: { value: 0 }, uFade: { value: 1 }, uRelief: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false })); grains.frustumCulled = false; grains.renderOrder = 32; plateSteam = st(33); E.add(plate, grains, plateSteam);
    F.size(); for (const g of [A, C, D, E]) g.visible = true; slabs.forEach((m) => { m.visible = true; }); await R.compileAsync(scene, cam); F.ok = true;
  })().catch((e) => { console.error(e); document.documentElement.classList.add('nogl'); });

  let W = 1, H = 1, asp = 1, tall = false, L = {}, Dz = 10, vh = 6;
  F.size = () => {
    W = document.documentElement.clientWidth; H = cv.clientHeight || innerHeight; asp = W / H; tall = asp < 1.05; const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75, Math.sqrt(3.2e6 / (W * H))); R.setPixelRatio(dpr); R.setSize(W, H, false); rt.setSize(Math.round(W * dpr), Math.round(H * dpr));
    cam.aspect = asp; cam.updateProjectionMatrix(); room.material.uniforms.uAsp.value = wipe.material.uniforms.uAsp.value = asp; dust.material.uniforms.uPx.value = 3.4 * dpr; F.dpr = dpr;
    // how the picture sits in the window: visible width in picture pixels, and each layer's place (centre x, centre y, scale)
    if (!tall) { const w = 1024, h = w / asp, y1 = 450 + h * clamp(.03 + (h - 441) / 441 * .20, .02, .13); L = { w, h, x0: 0, y0: y1 - h, table: [512, 285, 1], salad: [830, 332, 1], steak: [266, 339, 1] }; }
    else { const w = lerp(520, 700, clamp((asp - .46) / .35)), h = w / asp, k = w / 1010, ty = Math.max(h * .435, 312 + 275 * k), sy = Math.max(h * .60, ty + 140), by = Math.max(h * .775, sy + 128); L = { w, h, x0: 0, y0: 0, table: [w * .5, ty, k], salad: [w * .70, sy, w * .60 / 476], steak: [w * .47, by, w * .93 / 612] }; }
    vh = L.h / P; Dz = vh / 2 / TAN; const s = document.documentElement.style, u = W / L.w; s.setProperty('--u', `${u}px`); s.setProperty('--ty', `${-L.y0 * u}px`); s.setProperty('--h', `${H}px`);
  };
  const place = (m, [x, y, k], z, D0 = Dz) => { const q = (D0 - z) / D0; m.position.set((x - L.x0 - L.w / 2) / P * q, -(y - L.y0 - L.h / 2) / P * q, z); m.scale.setScalar(k * q); };
  const vis = (e, on, o = '') => { const v = on ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; if (o !== '') e.style.opacity = o; };
  let last = 0, sx = 0, sy = 0, ps = 0, p1 = [0, 0, 0], p2 = [0, 0, 0], lt = 0, speed = 0, shown = -2, off = false; F.slot = null;
  F.frame = (now) => {
    const dt = Math.min(.06, now - last || .016); last = now; if (!F.ok) return; const t = F.t;
    const done = t >= T.END - .001 && !F.force; if (done) { if (!off) { off = true; cv.style.visibility = 'hidden'; dish.classList.add('in'); [title, tools, ring, hint].forEach((e) => vis(e, false)); labs.forEach((e) => vis(e, false)); } return; }
    if (off) { off = false; cv.style.visibility = 'visible'; } dish.classList.toggle('in', false);
    const [px, py, pin] = ptr(), k = 1 - Math.exp(-dt * 4.5); sx += (px - sx) * k; sy += (py - sy) * k; const v = Math.abs(t - lt) / Math.max(dt, .008); lt = t; speed += (Math.min(v, 6) - speed) * (1 - Math.exp(-dt * 7));
    const a = t < 5.68, c = t >= 5.68 && t < 9.62, d = t >= 9.5 && t < 12.45, e = t >= 11.75; A.visible = a; C.visible = c; D.visible = d; E.visible = e;
    cam.rotation.set(0, 0, 0); rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    if (a) {
      const sh = clamp(-read(T.CAMA, t, 1) / 165), zf = tall ? lerp(read(T.CAMA, t, 3), 1, .55 * (t < 5 ? 1 : 0)) : read(T.CAMA, t, 3), nx = still ? 0 : sx, ny = still ? 0 : sy, ty = tall ? .45 : 1; const stx = (L.steak[0] - L.w / 2) / P, sty = -(L.steak[1] - L.y0 - L.h / 2) / P + .5; cam.position.set((tall ? stx * sh : read(T.CAMA, t, 1) / P) + nx * .22, (tall && t < 5 ? sty * sh : -read(T.CAMA, t, 2) / P) - ny * .10, Dz * zf); cam.rotation.x = -read(T.CAMA, t, 4) * RAD * ty * .6; cam.rotation.y = nx * .012;
      const op = still ? 0 : read(T.OPEN, t); place(brick, L.table, -.9); place(salad, L.salad, .15 + op * .35); place(steak, L.steak, .85 + op * .6); glow.position.set(brick.position.x, brick.position.y, -1.9); glow.scale.setScalar(brick.scale.x);
      // the pointer in brick space, through two smoothing filters
      const q = (Dz + .9) / Dz / brick.scale.x, wx = (px * L.w / 2 / P) * q - brick.position.x / brick.scale.x, wy = (-py * L.h / 2 / P) * q - brick.position.y / brick.scale.x, on = pin && t > 4.7 && t < 5.4 && !still ? 1 : 0; [wx, wy, on].forEach((g, i) => { p1[i] += (g - p1[i]) * .05 * dt * 60; p2[i] += (p1[i] - p2[i]) * .06 * dt * 60; });
      const bu = brick.material.uniforms; bu.uPtr.value.set(...p2); bu.uOpen.value = op; bu.uSpread.value = read(T.SPREAD, t); bu.uDraw.value = smooth(.6, 2.2, t) * 1.2; bu.uTime.value = still ? 0 : now; bu.uGlow.value = Math.min(1, op); bu.uSoft.value = tall ? 1 : 0; bu.uDim.value = 1;
      glow.material.uniforms.uA.value = Math.min(1, op * 1.1 + p2[2] * .55); glow.material.uniforms.uTime.value = now;
      const lt0 = Math.min(1, op) * .5; for (const [m, f, w] of [[steak, read(T.FILL, t), read(T.DRAW, t)], [salad, smooth(1.9, 3.2, t) * 1.15, smooth(.5, 2.1, t)]]) { const u = m.material.uniforms; u.uFill.value = f; u.uDraw.value = w; u.uTime.value = now; u.uLight.value = lt0; m.rotation.set(-ny * .035, nx * .05, 0); }
      steam.position.set(steak.position.x + .05 * steak.scale.x, steak.position.y + 1.55 * steak.scale.x, .95); steam.scale.set(3.4 * steak.scale.x, 3.1 * steak.scale.x, 1); steam2.position.set(salad.position.x, salad.position.y + 1.6 * salad.scale.x, .3); steam2.scale.set(2.4 * salad.scale.x, 2.4 * salad.scale.x, 1); steam.material.uniforms.uTime.value = now; steam2.material.uniforms.uTime.value = now + 9; steam.material.uniforms.uA.value = smooth(2.2, 4, t); steam2.material.uniforms.uA.value = smooth(3, 4.4, t) * .4;
    } else {
      cam.position.set(still ? 0 : sx * .28, still ? 0 : -sy * .16, 6 / 2 / TAN); cam.lookAt(0, 0, 0);
    }
    const vw = 6 * asp, fit = Math.min(1, vw / 7.4);
    if (c) slabs.forEach((m, i) => {
      const [t0, t1, t2, t3] = T.DISH[i]; m.visible = t > t0 - .05 && t < t3 + .05; if (!m.visible) return; const side = i % 2 ? 1 : -1, r = t < t1 ? -1 + smooth(t0, t1, t) * .94 : t < t2 ? lerp(-.06, .06, (t - t1) / (t2 - t1)) : .06 + Math.pow(clamp((t - t2) / (t3 - t2)), 1.7) * .94, in_ = 1 - Math.abs(r), s = tall ? Math.min(1, vw * .86 / 4.66) : Math.min(1.12, vw * .50 / 4.66);
      m.position.set(tall ? 0 : side * Math.min(vw * .20, 2.6), r * 6.2 + (tall ? .75 : 0) + Math.sin(now * .9 + i) * .04, -.6 * Math.abs(r)); m.scale.setScalar(s); m.rotation.set(-r * .95 + sy * .10, side * -.20 - r * .75 * side + (t - (t1 + t2) / 2) * .55 * side + sx * .16, r * .22 * side); m.material.uniforms.uShift.value.set(m.rotation.y * .035, -r * .06); m.material.uniforms.uGlow.value = in_;
    });
    if (d) { const z0 = read(T.FALL, t), tl = read(T.TILT, t) * RAD, near = cam.position.z; D.rotation.set(tl * .10, tl * .06, 0); rings.forEach((g, i) => { const z = near - z0 + g.userData.z + 5; g.position.set(Math.sin(i * 2.1) * .22, Math.cos(i * 1.7) * .16, z); g.rotation.x = tl * (1.1 - i * .12); g.rotation.y = tl * (.35 + i * .10); g.rotation.z = g.userData.a + now * g.userData.spin * (still ? 0 : 1) + t * g.userData.spin * 9; const dd = near - z; g.visible = dd > -.2 && dd < 40; g.userData.u.uLit.value = smooth(9.5, 3.2, dd) * smooth(-.2, .8, dd); g.userData.u.uA.value = smooth(9.5, 9.9, t); g.scale.setScalar(tall ? .74 : 1); }); }
    let land = 0;
    if (e) {
      land = read(T.LAND, t); const go = read(T.GATHER, t), ang = read(T.RISE, t) * RAD, solid = read(T.SOLID, t), u = plate.material.uniforms, gu = grains.material.uniforms;
      if (F.boomOn) F.boom = Math.min(1, F.boom + dt * 2.2); else F.boom = Math.max(0, F.boom - dt * .62); const bm = F.boom * F.boom * (3 - 2 * F.boom); if (F.boomOn && F.boom >= 1) F.boomOn = false;
      if (!F.drag) { F.spin += (0 - F.spin) * (1 - Math.exp(-dt * 2.2)); F.yaw += F.spin; F.yaw += (0 - F.yaw) * (1 - Math.exp(-dt * 1.6)); }
      let x = 0, y = tall ? .25 : -.05, s = tall ? fit * 1.02 : Math.min(1, vw / 8);
      if (land > 0 && F.slot) { const r = F.slot, w2 = (r.x + r.w / 2 - W / 2) / H * 6, h2 = -(r.y + r.h / 2 - H / 2) / H * 6, s2 = r.w / H * 6 / F.pw; x = lerp(x, w2, land); y = lerp(y, h2, land); s = lerp(s, s2, land); cam.position.x *= 1 - land; cam.position.y *= 1 - land; cam.lookAt(0, 0, 0); }
      const flat = 1 - land; E.position.set(x, y + Math.sin(now * .8) * .05 * solid * flat, 0); E.scale.setScalar(s); E.rotation.set(ang + (sy * .07) * flat * solid, (read(T.TURN, t) * RAD * 1.1 + F.yaw + sx * .16) * flat, 0);
      const fade = clamp(solid - bm * 1.6); u.uDraw.value = 1; u.uFill.value = fade >= 1 ? 1.4 : fade * 1.15; u.uTime.value = now; u.uRelief.value = .85 * flat; plate.visible = fade > .001;
      gu.uG.value = go; gu.uTime.value = still ? 0 : now; gu.uBoom.value = bm; gu.uFade.value = 1 - smooth(.55, 1, fade); gu.uRelief.value = flat; gu.uPx.value = 6.4 * F.dpr * s * H / 900 * (small ? 2.6 : 1.9) * lerp(1.45, 1, smooth(.7, 1, go)); grains.visible = gu.uFade.value > .004 || (land < .2 && t < 14.6);
      plateSteam.position.set(-.1, 1.75, .9); plateSteam.scale.set(3.4, 2.9, 1); plateSteam.material.uniforms.uTime.value = now; plateSteam.material.uniforms.uA.value = fade * .95 * (1 - smooth(.8, 1, land)); 
    }
    // room and wipes
    const ru = room.material.uniforms, wu = wipe.material.uniforms; ru.uTime.value = wu.uTime.value = still ? 3 : now; ru.uA.value = 1 - smooth(14.72, 15.1, t); ru.uMove.value = (t - 5) * .35; ru.uWarm.value = a ? 0 : .10 + .35 * smooth(12.6, 13.6, t);
    let wa = 0, wl = 0; for (const [i, f0, f1, o] of T.WIPES) if (t > i && t < o) { wl = smooth(i, f0, t); wa = 1 - smooth(f1, o, t); } wipe.visible = wa > .002 && !still; wu.uA.value = wa; wu.uWipe.value = wl * 1.02; wu.uMove.value = t * .8;
    ps += dt * speed * .05; const du = dust.material.uniforms; du.uTime.value = still ? 0 : now; du.uMove.value = ps; du.uA.value = smooth(1.2, 3, t) * (1 - smooth(14.7, 15.2, t)); dust.visible = du.uA.value > .01;
    pm.uniforms.uFringe.value = still ? 0 : clamp((speed - 1.2) / 4) * .014 * (1 - smooth(15.3, 15.8, t)); pm.uniforms.uFlash.value = read(T.FLASH, t); pm.uniforms.uBloom.value = (a ? .16 + .5 * Math.min(1, read(T.OPEN, t)) * (still ? 0 : 1) : c ? .10 : lerp(.8, .10, smooth(12.6, 13.5, t))) * (1 - smooth(15.0, 15.6, t));
    R.setRenderTarget(rt); R.clear(); R.render(scene, cam); R.setRenderTarget(null); R.clear(); R.render(post, pcam);
    dom(t);
  };
  function dom(t) {
    const out = smooth(...T.TITLE.out, t), on = t > 3.2 && out < 1; vis(title, on, 1 - out); if (on) { title.style.transform = `translateY(${(-60 * out).toFixed(1)}px)`; words.forEach((w) => { const q = smooth(+w.dataset.at, +w.dataset.at + .55, t), e = 1 - Math.pow(1 - q, 2); w.style.opacity = e; w.style.filter = q < 1 ? `blur(${((1 - e) * 14).toFixed(1)}px)` : ''; w.style.transform = w.dataset.draw !== undefined ? `scaleX(${e})` : `translateY(${((1 - e) * 22).toFixed(1)}px)`; }); }
    vis(hint, t > 4.6 && t < 5.3, smooth(4.6, 5, t) * (1 - smooth(5.03, 5.2, t)));
    labs.forEach((l, i) => { const [t0, t1, t2, t3] = T.DISH[i], o = smooth(t1 - .22, t1 - .02, t) * (1 - smooth(t2 + .02, t2 + .2, t)); vis(l, o > .01, o); l.style.pointerEvents = o > .7 ? 'auto' : 'none'; if (o > .01) l.style.transform = `translateY(${((t < (t1 + t2) / 2 ? 1 : -1) * (1 - o) * 46).toFixed(1)}px)`; });
    const b = smooth(T.BADGE[0], T.BADGE[1], t), bo = 1 - smooth(T.BADGE[2], T.BADGE[3], t); vis(ring, b > 0 && bo > 0, bo); ring.style.setProperty('--d', b); vis(tools, t > 13.5 && t < 14.7, smooth(13.5, 13.75, t) * bo);
  }
  F.scatter = () => { if (!F.boomOn) F.boomOn = true; };
  return F;
}
