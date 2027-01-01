/* Shared pieces: colours, fog, materials, boxes, merged geometry. */
import * as T from 'three';
import { gl, lin, NOISE, rounded } from './glass.js';
export const PAL = { bg: '#05080b', large: '#252728', panel: '#131618', text: '#f3f1ea', grey: '#55575a', grey2: '#74777a', steel: '#a5a7a9', gold: '#d7a957', glow: '#ead49b', bronze: '#a9854a' };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fogDensity*vFogDepth));\n#endif';
let hooks = 0;
export const std = (o) => new T.MeshStandardMaterial(o), hook = (m, f) => { const id = `mtr${++hooks}`; m.onBeforeCompile = f; m.customProgramCacheKey = () => id; return m; };
/* boxes carry their size in the texture, one repeat = `tile` units */
export function box(x0, x1, y0, y1, z0, z1, mat, tile = 10, bevel = 0) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, g = bevel ? rounded(w, h, d, bevel, 2) : new T.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, u = new Float32Array(P.count * 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  for (let i = 0; i < P.count; i += 3) { let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) { ax += Math.abs(N.getX(i + k)); ay += Math.abs(N.getY(i + k)); az += Math.abs(N.getZ(i + k)); } for (let k = 0; k < 3; k++) { const X = P.getX(i + k) + cx, Y = P.getY(i + k) + cy, Z = P.getZ(i + k) + cz; u.set(ay >= ax && ay >= az ? [X / tile, Z / tile] : ax > az ? [Z / tile, Y / tile] : [X / tile, Y / tile], (i + k) * 2); } }
  g.setAttribute('uv', new T.BufferAttribute(u, 2)); const m = new T.Mesh(g, mat); m.position.set(cx, cy, cz); m.castShadow = m.receiveShadow = true; return m;
}
/* scans are packed: red is lightness, green and blue the slope */
export const scan = (map, tint, rough, bump, more = '') => hook(std({ map, roughness: rough }), (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec3 mm=texture2D(map,vMapUv).rgb; diffuseColor.rgb=${gl(lin(tint))}*(mm.r*2.);${more}`).replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv); vec3 a=q0*s1.y-q1*s0.y,b=-q0*s1.x+q1*s0.x; float k=inversesqrt(max(dot(a,a),1e-12)); normal=normalize(normal+(a*k*(mm.g-.5)+b*k*(mm.b-.5))*${bump.toFixed(1)}*faceDirection*sign(s0.x*s1.y-s0.y*s1.x)); }`); });
export const brushed = (tint, k = 2.1) => hook(std({ color: lin(tint), metalness: 1, roughness: .3, envMapIntensity: k }), (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp; ${NOISE}`).replace('#include <roughnessmap_fragment>', 'float br=vn(vec2(vLp.y*120.,(vLp.x+vLp.z)*.8)); float roughnessFactor=roughness+(br-.5)*.08;').replace('#include <normal_fragment_maps>', 'normal=normalize(normal+vec3(0.,(br-.5)*.014,0.));'); });
/* many small parts in one mesh: [geometry, colour, matrix] */
export function merge(L) {
  const P = [], N = [], C = [], Q = []; const v = V(), n3 = new T.Matrix3(), c = new T.Color();
  for (const [g0, col, m] of L) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; if (m) n3.getNormalMatrix(m); c.set(col); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); const t = g.attributes.uv; Q.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); return g;
}
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));
/* a ribbon through points; `w` gives half its width as a vector at each step */
export function strip(pts, w) { const P = [], U = [], I = []; pts.forEach((p, i) => { const d = w(i / (pts.length - 1), i); P.push(p.x - d.x, p.y - d.y, p.z - d.z, p.x + d.x, p.y + d.y, p.z + d.z); U.push(0, i / (pts.length - 1), 1, i / (pts.length - 1)); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
