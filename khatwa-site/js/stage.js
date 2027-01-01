// The 3D stage: loads the packed shoes, lights them, and draws one shoe on a clear canvas.
import * as T from 'three';
import MODELS from './models.js';

const tl = new T.TextureLoader(), texes = new Map(), shoes = new Map();
const tex = (name, srgb) => { if (!name) return null; if (!texes.has(name)) texes.set(name, tl.loadAsync(`assets/${name}.webp`).then(t => { t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; })); return texes.get(name); };
async function unpack(id) {
  const s = atob((await (await fetch(`assets/${id}.txt`)).text()).trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export function load(id) { if (!shoes.has(id)) shoes.set(id, make(id).catch(e => { shoes.delete(id); throw e; })); return shoes.get(id); }
async function make(id) {
  const M = MODELS[id], [buf, ...tx] = await Promise.all([unpack(id), ...M.parts.map(p => Promise.all([tex(p.map, 1), tex(p.nor), tex(p.orm)]))]), g = new T.Group();
  M.parts.forEach((p, k) => {
    const geo = new T.BufferGeometry(); let o = p.off; const n = p.n, q = new Uint16Array(buf, o, n * 3), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = q[i] / 65535 * 1.2 - .6;
    o += n * 6; const uq = new Uint16Array(buf, o, n * 2), U = new Float32Array(n * 2), [a, b, c, d] = p.uv; for (let i = 0; i < n; i++) { U[i * 2] = a + uq[i * 2] / 65535 * (c - a); U[i * 2 + 1] = b + uq[i * 2 + 1] / 65535 * (d - b); }
    o += n * 4; const I = p.big ? new Uint32Array(buf.slice(o, o + p.t * 4)) : new Uint16Array(buf, o, p.t); o += p.t * (p.big ? 4 : 2); o += -o & 3;
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); geo.setIndex(new T.BufferAttribute(I, 1)); geo.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, o, n * 3), 3, true)); o += n * 3;
    if (p.vc) { const v = new Uint8Array(buf, o, n * 3), C = new Float32Array(n * 3), L = new T.Color(); for (let i = 0; i < n; i++) { L.setRGB(v[i * 3] / 255, v[i * 3 + 1] / 255, v[i * 3 + 2] / 255, T.SRGBColorSpace); L.toArray(C, i * 3); } geo.setAttribute('color', new T.BufferAttribute(C, 3)); }
    const [map, normalMap, orm] = tx[k], m = new T.MeshStandardMaterial({ map, normalMap, roughnessMap: orm, roughness: p.rough ?? .7, metalness: p.metal || 0, vertexColors: !!p.vc, side: T.DoubleSide });
    if (p.color) m.color.set(p.color); if (normalMap) m.normalScale.setScalar(p.ns || 1);
    const o3 = new T.Mesh(geo, m); o3.castShadow = o3.receiveShadow = true; g.add(o3);
  });
  g.userData.h = M.size[1]; return g;
}

let R, scene, cam, holder, spin, shadow, key, W = 1, H = 1, cur = null;
export const S = { x: .52, y: .56, s: 1, a: 1, rz: 0, ry: 0, rx: 0, drag: 0, dragX: 0, lift: 0, sh: 1 }; // everything the timeline may move
function studio() { // softbox room: large top light, two side strips, a dim floor
  const s = new T.Scene(), box = (w, h, x, y, z, i, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color(.16, .16, .17); box(7, 5, 0, 6, 1.5, 7); box(2, 6, -6, 1.6, 3.4, 5); box(1.4, 6, 6, 1.5, 1.5, 7); box(5, 1.2, 0, 1.2, 7, 2.2); box(8, 3, 0, 2.4, -6, 3); box(9, 9, 0, -5, 0, .22); return s;
}
export function init(canvas, opts = {}) {
  R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  scene = new T.Scene(); const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(studio(), .03).texture; pm.dispose(); scene.environmentIntensity = .62;
  cam = new T.PerspectiveCamera(16, 1, .1, 60);
  key = new T.DirectionalLight(0xfff6ea, 2.3); key.position.set(-1.6, 3.6, 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -.8, right: .8, top: .8, bottom: -.8, near: 1, far: 9 }); key.shadow.normalBias = .004; key.shadow.bias = -.0006; key.shadow.radius = 3;
  const rim = new T.DirectionalLight(0xffffff, 1.5); rim.position.set(2.6, 1.8, -2.4);
  holder = new T.Group(); spin = new T.Group(); holder.add(spin, key, key.target, rim, rim.target); scene.add(holder);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.scale(1, .25); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.35, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); shadow.renderOrder = -1; scene.add(shadow);
  size(opts.dpr); return R;
}
export function size(dpr) { const r = R.domElement.parentElement.getBoundingClientRect(); W = r.width; H = r.height; R.setPixelRatio(dpr || Math.min(devicePixelRatio, W < 700 ? 2 : 1.75)); R.setSize(W, H, false); cam.aspect = W / H; cam.position.z = 10; cam.updateProjectionMatrix(); }
export function show(g) { if (cur) spin.remove(cur); cur = g; if (g) spin.add(g); }
export const fit = () => { const vh = 2 * 10 * Math.tan(8 * Math.PI / 180), vw = vh * W / H, wide = W / H > .9; return wide ? Math.min(.5 * vw, .88 * vh) : Math.min(.88 * vw, .5 * vh); };
let shape = 1; // how far a tall shoe is taken down so that it keeps clear of the words
export const setTall = h => { shape = h > .6 ? .92 : 1; };
export function draw(t = 0) {
  if (!cur) { R.clear(); return; }
  const vh = 2 * 10 * Math.tan(8 * Math.PI / 180), vw = vh * W / H, k = fit() * shape * S.s, bob = Math.sin(t * 1.5) * .008 * S.sh;
  holder.position.set((S.x - .5) * vw, (.5 - S.y) * vh + (bob + S.lift) * k, 0); holder.scale.setScalar(k); spin.rotation.set(S.rx + S.dragX, S.ry + S.drag, S.rz, 'ZXY');
  const turn = Math.abs(Math.cos(S.ry + S.drag)); shadow.position.set(holder.position.x, (.5 - S.y) * vh - k * .4, -.9); shadow.scale.set(k * (.5 + .34 * turn) * (1 - bob * 4), k * .075, 1); shadow.material.opacity = .62 * S.a * S.sh;
  R.render(scene, cam);
}
export const warm = g => { const p = g.parent; if (!p) { g.visible = true; spin.add(g); R.compile(scene, cam); spin.remove(g); g.traverse(o => { if (o.material) for (const k of ['map', 'normalMap', 'roughnessMap']) if (o.material[k]) R.initTexture(o.material[k]); }); } };
export const canvas = () => R.domElement;
export const info = () => R.info.render;
