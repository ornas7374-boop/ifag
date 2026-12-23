import * as T from '../vendor/three.module.js';

/** Loads the jacket panels (int16 grids) and draws them with studio light strips. */
export async function createJacket(canvas, { lite }) {
  const file = await (await fetch('models/jacket.json')).json();
  const bytes = Uint8Array.from(atob(file.data), (c) => c.charCodeAt(0));
  const raw = new Int16Array(bytes.buffer), k = file.scale / 32767;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 100); cam.position.set(0, .62, 25); cam.lookAt(0, 0, 0);

  // studio: long strips, blue on the left, warm on the right, a white rim behind
  const studio = new T.Scene(); studio.background = new T.Color(.006, .006, .01);
  const strip = (x, y, z, w, h, r, g, b, e) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ side: T.DoubleSide, color: new T.Color(r * e, g * e, b * e) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  strip(-9, 1.500, 5, 3.400, 8, .02, .09, 1, 42); strip(-5, 3.600, 8, 1.300, 1.800, .62, .76, 1, 26); strip(-3, -5, 8, 2, 1, .08, .08, .9, 14);
  strip(6.800, .500, 6.500, .900, 6, .02, .09, 1, 30); strip(5.200, 4, 8, .900, 1.400, .62, .76, 1, 20); strip(9.800, 0, 1.800, .800, 7, 1, .36, .10, 24); strip(9, 4, -2, .8, 6, 1, .6, .36, 17);
  strip(0, 10, -5, 12, .900, 1, .84, .76, 14); strip(-7, 3, -8.500, 1, 9, 1, .8, .72, 20); strip(7, 3, -8.500, 1, 9, 1, .74, .6, 20);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(studio, .012, .1, 100).texture; pm.dispose();

  // two soft key lights put the blue bloom and its white core on every quilted panel
  for (const [c, e, x, y, z] of [[0x0a2cff, 3.200, -.55, .45, 1], [0xbfd0ff, 1.300, -.42, .55, 1], [0x0a26ff, 1.200, .75, .1, 1]]) { const l = new T.DirectionalLight(c, e); l.position.set(x, y, z); scene.add(l); }
  const gloss = new T.MeshPhysicalMaterial({ color: 0x050508, roughness: .32, metalness: .1, clearcoat: 1, clearcoatRoughness: .10, side: T.DoubleSide });
  const mats = [gloss, new T.MeshPhysicalMaterial({ color: 0x07070b, roughness: .34, clearcoat: .6, clearcoatRoughness: .22, side: T.DoubleSide }), new T.MeshBasicMaterial({ color: 0x07070c, side: T.DoubleSide }), new T.MeshStandardMaterial({ color: 0x0c0c12, roughness: .6, side: T.DoubleSide })];
  const jacket = new T.Group(); let at = 0;
  for (const [name, part, wrap, A, B] of file.panels) {
    const s = lite && A > 12 ? 2 : 1, ia = [], ib = [];
    for (let i = 0; i < A; i += s) ia.push(i); if (!wrap && ia.at(-1) !== A - 1) ia.push(A - 1);
    for (let j = 0; j < B; j += s) ib.push(j); if (ib.at(-1) !== B - 1) ib.push(B - 1);
    const a = ia.length, b = ib.length, P = new Float32Array(a * b * 3), I = [];
    ia.forEach((i, m) => ib.forEach((j, n) => { const o = at + (i * B + j) * 3, q = (m * b + n) * 3; P[q] = raw[o] * k; P[q + 1] = raw[o + 2] * k - 2.35; P[q + 2] = -raw[o + 1] * k; }));
    for (let i = 0; i < (wrap ? a : a - 1); i++) for (let j = 0; j < b - 1; j++) { const p = i * b + j, q = ((i + 1) % a) * b + j; I.push(p, q, q + 1, p, q + 1, p + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const mesh = new T.Mesh(g, mats[part]); mesh.name = name; jacket.add(mesh); at += A * B * 3;
  }
  const pivot = new T.Group(); pivot.add(jacket); scene.add(pivot);
  const size = { w: 0, h: 0 };
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === size.w && h === size.h)) return; size.w = w; size.h = h; renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.500 : 2)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  /** x, y: centre in px; px: jacket height in px; yaw, pitch in radians; light: strip rotation */
  function draw({ x, y, px, yaw, pitch, light }) {
    resize(); const unit = 2 * 25 * Math.tan(Math.PI / 18) / size.h; // world units per css px on the jacket plane
    pivot.position.set((x - size.w / 2) * unit, (size.h / 2 - y) * unit, 0); pivot.scale.setScalar(px * unit / 5.2); pivot.rotation.set(pitch, yaw, 0);
    scene.environmentRotation.set(0, light, 0); renderer.render(scene, cam);
  }
  return { draw, resize, size };
}
