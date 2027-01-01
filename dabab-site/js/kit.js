/* Shared pieces: sky, fog, materials, boxes, merged geometry. */
import * as T from 'three';
import { flat, gl, lin, NOISE, rounded } from './bottle.js';
export const PAL = { bg: '#020b15', deep: '#162c44', mist: '#385676', pale: '#89a9c7', sea: '#4a88a8', mauve: '#786969', text: '#f8f9fa', rim: '#b9d4ea' };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* mist is plain exponential, as the brief asks */
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fogDensity*vFogDepth));\n#endif';
export const SKY = /* glsl */`uniform float uTime,uFog; uniform vec3 uHaze; ${NOISE}
vec3 sky(vec3 d){ float y=max(0.,d.y); float w=.5-.5*d.z; vec3 h=mix(${gl(flat('#2c4763'))},${gl(flat('#7f9dba'))},w*w*w); vec3 c=mix(h,${gl(flat('#1d3752'))},1.-exp(-y*9.)); c=mix(c,${gl(flat('#07131f'))},smoothstep(.10,.75,y));
  vec2 q=d.xz/(.13+y)*.55; float a=fbm(q*vec2(1.,1.9)+vec2(uTime*.004,0.)),b=fbm(q*vec2(1.9,3.6)-vec2(uTime*.007,uTime*.002)+7.); float k=smoothstep(.40,.74,a*.62+b*.45)*smoothstep(.01,.16,y);
  vec3 lit=mix(${gl(flat('#2f4a66'))},${gl(flat('#6f8fae'))},w*w*(1.-smoothstep(.05,.5,y))),dk=${gl(flat('#101f30'))}; c=mix(c,mix(dk,lit,smoothstep(.34,.72,b)),k*.72); return c; }
vec3 haze(vec3 c,float dist,float base){ return mix(c,uHaze,1.-exp(-dist*(uFog+base))); }`;
let hooks = 0;
export const std = (o) => new T.MeshStandardMaterial(o), hook = (m, f) => { const id = `dbb${++hooks}`; m.onBeforeCompile = f; m.customProgramCacheKey = () => id; return m; };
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
  const P = [], N = [], C = []; const v = V(), n3 = new T.Matrix3(), c = new T.Color();
  for (const [g0, col, m] of L) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; if (m) n3.getNormalMatrix(m); c.set(col); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));
/* lamps that twinkle on their own */
export function lamps(L, U, size) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.flatMap((o) => o.slice(0, 3)), 3)); g.setAttribute('s', new T.Float32BufferAttribute(L.map((o) => o[3]), 1));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uSz: { value: size } }, vertexShader: 'attribute float s; varying float a; uniform float uTime,uPx,uSz,uM,uFog; void main(){ vec4 q=viewMatrix*modelMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; float per=3.+6.*fract(s*17.3); a=(.8+.2*sin(uTime*6.283/per+s*50.))*exp(q.z*uFog*.5)*(.5+.7*fract(s*7.7)); gl_PointSize=uPx*clamp(uSz*900./-q.z,1.6,26.)*(1.+.4*uM); }', fragmentShader: 'precision highp float; varying float a; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); float k=exp(-r*14.)*1.9+exp(-r*3.5)*.22*(1.-r); if(r>1.) discard; gl_FragColor=vec4(vec3(1.,.90,.76)*a*k,1.); }' })); m.frustumCulled = false; m.layers.set(0); return m;
}
/* a ribbon through points; `w` gives half its width as a vector at each step */
export function strip(pts, w) { const P = [], U = [], I = []; pts.forEach((p, i) => { const d = w(i / (pts.length - 1), i); P.push(p.x - d.x, p.y - d.y, p.z - d.z, p.x + d.x, p.y + d.y, p.z + d.z); U.push(0, i / (pts.length - 1), 1, i / (pts.length - 1)); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
