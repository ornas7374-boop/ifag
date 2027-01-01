import * as THREE from 'three';
import STAR from '../assets/star.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const rand = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export function starGeo() {
  const g = new THREE.BufferGeometry(), p = new Int16Array(bytes(STAR.p)), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 32767 * 1.1;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(bytes(STAR.n)), 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(STAR.i)), 1)); return g;
}
/* Rounded box: faces pushed onto a rounding radius, optional taper towards +z. */
export function softBox(w, h, d, r, taper = 0, seg = 9) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, S = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    for (let a = 0; a < 3; a++) { let t = p.getComponent(i, a) * 2; const k = Math.abs(t), e = 1 - r / S[a]; t = Math.sign(t) * (k > .999 ? 1 : k < .56 ? k / .56 * e : e + (k - .56) / .44 * (1 - e)); v[a] = t * S[a]; q[a] = clamp(v[a], -S[a] + r, S[a] - r); }
    const D = v.map((x, a) => x - q[a]), L = Math.hypot(...D) || 1, N = D.map(x => x / L), z = q[2] + N[2] * r, k = 1 - taper * (z / d + .5);
    p.setXYZ(i, (q[0] + N[0] * r) * k, (q[1] + N[1] * r) * k, z); const nz = N[2] + taper * w * .5 / d * (Math.abs(N[2]) < .9 ? 1 : 0), l = Math.hypot(N[0], N[1], nz); n.setXYZ(i, N[0] / l, N[1] / l, nz / l);
    uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  }
  return g;
}
export const LINK = .47;                       // distance between link centres
export function linkGeo(seg = 44) {
  const L = .185, R = .170, c = new (class extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const per = 4 * L + 2 * Math.PI * R; let s = t * per; if (s < 2 * L) return o.set(R, -L + s, 0); s -= 2 * L; if (s < Math.PI * R) return o.set(Math.cos(s / R) * R, L + Math.sin(s / R) * R, 0); s -= Math.PI * R; if (s < 2 * L) return o.set(-R, L - s, 0); s -= 2 * L; return o.set(-Math.cos(s / R) * R, -L - Math.sin(s / R) * R, 0); } })();
  return new THREE.TubeGeometry(c, seg, .062, 10, true);
}
export function burst(x, cx, cy, R, r, n, col) { x.fillStyle = col; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? r : R; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.closePath(); x.fill(); }

/* 4x4 icon sheet for the keys, drawn white on black. */
export function icons() {
  const c = document.createElement('canvas'), N = 192; c.width = c.height = N * 4; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N * 4, N * 4); x.lineCap = x.lineJoin = 'round';
  const P = (...a) => { x.beginPath(); a.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u, v)); };
  const D = [
    () => burst(x, 0, 0, 46, 19, 12, '#fff'), () => { P([-26, 2], [-7, 21], [28, -20]); x.lineWidth = 13; x.stroke(); },
    () => { x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 36, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 4, 18, .3, 2.84); x.stroke(); x.fillRect(-15, -16, 8, 11); x.fillRect(8, -16, 8, 11); },
    () => { [22, 6, -12].forEach((y, i) => { P([-34, y], [0, y + 17], [34, y], [0, y - 17]); x.closePath(); x.fillStyle = i === 2 ? '#fff' : '#000'; x.fill(); x.lineWidth = 6; x.stroke(); }); },
    () => { P([-18, -28], [30, 0], [-18, 28]); x.closePath(); x.fillStyle = '#fff'; x.fill(); },
    () => { x.font = '700 32px Montserrat'; x.fillText('HTML', 0, 2); }, () => { x.lineWidth = 9; P([-18, -20], [-38, 0], [-18, 20]); x.stroke(); P([18, -20], [38, 0], [18, 20]); x.stroke(); },
    () => { x.font = '700 40px Montserrat'; x.fillText('esc', 0, 0); }, () => { x.lineWidth = 9; P([-24, 24], [24, -24]); x.stroke(); P([-10, -24], [24, -24], [24, 10]); x.stroke(); },
    () => { x.lineWidth = 8; x.strokeRect(-26, -26, 52, 52); P([-26, -8], [26, -8]); x.stroke(); }, () => { x.lineWidth = 9; P([0, -28], [0, 28]); x.stroke(); P([-28, 0], [28, 0]); x.stroke(); },
    () => { x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fill(); x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.stroke(); },
    () => { x.font = '700 38px Montserrat'; x.fillText('3D', 0, 2); }, () => {}, () => {}, () => {}];
  D.forEach((f, i) => { x.save(); x.translate((i % 4 + .5) * N, ((i / 4 | 0) + .5) * N); x.strokeStyle = x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; f(); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

/* A studio of softboxes: nearly black, so chrome reads black with hard white edges and a red bounce. */
export function studio(renderer, front) {
  const s = new THREE.Scene(), add = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.018, .018, .02);
  add(9, 5, 0, 9, 1, '#ffffff', 9); add(2.2, 10, -9, 2, 2, '#f4f8ff', 11); add(1.6, 9, 9, 3, 1, '#ffffff', 12); add(7, 2, 3, -8, 3, '#ff1a22', 6); add(5, 1.2, -5, -7, -4, '#ff2a2a', 4); add(12, 3, 0, 3, -10, '#ffffff', 3.2); add(1, 5, 5, -2, 8, '#dfe8ff', 2.4); add(3, 1, -4, 6, 8, '#ffffff', 5);
  if (front) { add(5, 4, 1.5, 1.5, 10, '#ffffff', 5); add(1.2, 6, -6, 0, 7, '#ffffff', 7); }
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .012).texture; g.dispose(); return t;
}

/* Everything the scenes share: geometry and materials. */
export function makeKit(renderer) {
  const env = studio(renderer), bright = studio(renderer, true), sheet = icons();
  const body = softBox(1.12, 1.12, .92, .17, .13), plate = softBox(.80, .80, .22, .09, .05, 7);
  const plastic = o => new THREE.MeshPhysicalMaterial({ envMap: env, roughness: .34, clearcoat: .85, clearcoatRoughness: .16, envMapIntensity: .46, ...o });
  const iconed = m => { m.onBeforeCompile = s => { s.uniforms.uSheet = { value: sheet };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aIcon; varying vec3 vK; varying float vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=position; vI=aIcon;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSheet; varying vec3 vK; varying float vI;').replace('#include <color_fragment>', `#include <color_fragment>
      vec2 k=vK.xy/.74+.5; float ii=floor(vI+.5); if(vK.z>.085&&k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ vec2 u=(vec2(mod(ii,4.),3.-floor(ii/4.))+k)/4.; float a=texture2D(uSheet,u).r; float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum>.06?.006:.9),a); }`); }; return m; };
  const chrome = new THREE.MeshStandardMaterial({ envMap: env, metalness: 1, roughness: .07, color: '#d9dbe0', envMapIntensity: 1.15 });
  const caps = n => {   // two instanced meshes that move as one key
    const pg = plate.clone(), ic = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); pg.setAttribute('aIcon', ic);
    const a = new THREE.InstancedMesh(body, plastic(), n), b = new THREE.InstancedMesh(pg, iconed(plastic({ roughness: .42 })), n), off = new THREE.Matrix4().makeTranslation(0, 0, .43), M = new THREE.Matrix4(), g = new THREE.Group(); a.frustumCulled = b.frustumCulled = false; g.add(a, b);
    for (let i = 0; i < n; i++) { a.setColorAt(i, new THREE.Color(0)); b.setColorAt(i, new THREE.Color(0)); }
    return { group: g, a, b, icon: (i, v) => { ic.array[i] = v; ic.needsUpdate = true; }, set: (i, m) => { a.setMatrixAt(i, m); b.setMatrixAt(i, M.multiplyMatrices(m, off)); }, paint: (i, x, y) => { a.setColorAt(i, x); b.setColorAt(i, y); }, done: c => { a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; if (c) a.instanceColor.needsUpdate = b.instanceColor.needsUpdate = true; } };
  };
  return { env, bright, sheet, star: starGeo(), link: linkGeo(), chrome, caps, plastic };
}
