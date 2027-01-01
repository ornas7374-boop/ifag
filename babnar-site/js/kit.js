/* Shared pieces: colours, noise, fog, scanned materials, boxes, free-form surfaces. */
import * as T from 'three';
export const PAL = { bg: '#091608', deep: '#273826', green: '#366858', teal: '#3c9487', mint: '#78b5a9', ice: '#c8d9e5', kraft: '#a48c66', text: '#f4f8f2', accent: '#698509', fire: '#ff8a3c' };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lin = (h) => new T.Color(h), gl = (c) => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
export const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, D2R = Math.PI / 180;
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const NOISE = /* glsl */`float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export function rounded(w, h, d, r, n = 4) {
  const s = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, b = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.copy(v).normalize(); const m = Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)); P.setXYZ(i, b[0] * Math.sign(v.x) + q.x * r, b[1] * Math.sign(v.y) + q.y * r, b[2] * Math.sign(v.z) + q.z * r); if (m > .94) q.set(Math.abs(q.x) === m ? Math.sign(q.x) : 0, Math.abs(q.y) === m ? Math.sign(q.y) : 0, Math.abs(q.z) === m ? Math.sign(q.z) : 0); N.setXYZ(i, q.x, q.y, q.z); } return g;
}
/* smooth noise in space, for shapes */
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function n3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z); let s = 0; for (let i = 0; i < 8; i++) { const p = i & 1, q = i >> 1 & 1, r = i >> 2; s += h3(X + p, Y + q, Z + r) * (p ? a : 1 - a) * (q ? b : 1 - b) * (r ? c : 1 - c); } return s * 2 - 1; }
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fogDensity*vFogDepth));\n#endif';
let hooks = 0;
export const std = (o) => new T.MeshStandardMaterial(o), hook = (m, f) => { const id = `bab${++hooks}`; m.onBeforeCompile = f; m.customProgramCacheKey = () => id; return m; };
/* scans are packed: red is lightness, green and blue the slope */
export const scan = (map, tint, rough, bump, { more = '', head = '', un = {}, end = '', env = 1 } = {}) => hook(std({ map, roughness: rough, envMapIntensity: env }), (s) => { Object.assign(s.uniforms, un); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; ${NOISE} ${head}`).replace('#include <map_fragment>', `vec3 mm=texture2D(map,vMapUv).rgb; diffuseColor.rgb=${gl(lin(tint))}*(mm.r*2.);${more}`).replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv); vec3 a=q0*s1.y-q1*s0.y,b=-q0*s1.x+q1*s0.x; float k=inversesqrt(max(dot(a,a),1e-12)); normal=normalize(normal+(a*k*(mm.g-.5)+b*k*(mm.b-.5))*${bump.toFixed(1)}*faceDirection*sign(s0.x*s1.y-s0.y*s1.x)); }`).replace('#include <opaque_fragment>', `${end}\n#include <opaque_fragment>`); });
/* boxes carry their size in the texture, one repeat = `tile` metres */
export function box(x0, x1, y0, y1, z0, z1, mat, tile = 1, bevel = 0) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, g = bevel ? rounded(w, h, d, bevel, 2) : new T.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, u = new Float32Array(P.count * 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  for (let i = 0; i < P.count; i += 3) { let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) { ax += Math.abs(N.getX(i + k)); ay += Math.abs(N.getY(i + k)); az += Math.abs(N.getZ(i + k)); } for (let k = 0; k < 3; k++) { const X = P.getX(i + k) + cx, Y = P.getY(i + k) + cy, Z = P.getZ(i + k) + cz; u.set(ay >= ax && ay >= az ? [X / tile, Z / tile] : ax > az ? [Z / tile, Y / tile] : [X / tile, Y / tile], (i + k) * 2); } }
  g.setAttribute('uv', new T.BufferAttribute(u, 2)); const m = new T.Mesh(g, mat); m.position.set(cx, cy, cz); m.castShadow = m.receiveShadow = true; return m;
}
/* a surface from a function: f(u, v) gives x, y, z, s, t. Normals come from the function itself, so seams do not show */
export function surf(f, nu, nv, flip = 1) {
  const P = [], N = [], U = [], I = [], e = 1e-3, a = V(), b = V(), c = V(), n = V();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = f(u, v), w = Math.max(e * 2, Math.min(1 - e * 2, v)); P.push(q[0], q[1], q[2]); U.push(q[3], q[4]); a.fromArray(f(u + e, w)); b.fromArray(f(u - e, w)); a.sub(b); b.fromArray(f(u, w + e)); c.fromArray(f(u, w - e)); b.sub(c); n.crossVectors(a, b).multiplyScalar(flip).normalize(); N.push(n.x, n.y, n.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, l = k + nu + 1; I.push(...(flip > 0 ? [k, k + 1, l, k + 1, l + 1, l] : [k, l, k + 1, k + 1, l, l + 1])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
