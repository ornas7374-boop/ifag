// Loads the packed garments and builds one hanging object per rack item.
import * as T from 'three';
import { ITEMS } from './data.js';
export const fog = { stage: { value: new T.Color('#141210') } };
const tl = new T.TextureLoader(), once = {};
const tex = (u, srgb, rep) => once[u] ||= Object.assign(tl.load('assets/' + u + '.webp'), { flipY: false, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace, anisotropy: 8, ...(rep ? { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, repeat: new T.Vector2(rep, rep), channel: 1 } : {}) });
const TILE = { knit: 5.2, twill: 9, weave: 9, jersey: 8, wool: 4.5 };
const geo = {}; let meta;
export async function load(onP) {
  meta = await (await fetch('assets/clothes.json')).json();
  const r = await fetch('assets/clothes.txt'), total = 5078016, parts = []; let got = 0;
  if (r.body?.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onP(Math.min(1, got / total)); } } else parts.push(await r.arrayBuffer());
  const b = atob(await new Blob(parts).text()), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); const buf = u.buffer;
  for (const k in meta) { if (k === 'size') continue; const m = meta[k], g = new T.BufferGeometry(), nk = new Int8Array(buf, m.o[1], m.v * 4), ib = new T.InterleavedBuffer(nk, 4), S = meta.size[k] || [500, 1000], uv = new Uint16Array(buf, m.o[2], m.v * 2), uv1 = new Float32Array(m.v * 2);
    const sx = k === 'shemagh' ? S[0] / 500 : S[0] / 250, sy = k === 'shemagh' ? S[1] / 500 : (S[1] + 20) / 1000; for (let i = 0; i < m.v; i++) { uv1[i * 2] = uv[i * 2] / 65535 * sx; uv1[i * 2 + 1] = uv[i * 2 + 1] / 65535 * sy; }
    const p = new Float32Array(m.v * 3), q = new Int16Array(buf, m.o[0], m.v * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * 1.6;
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aK', new T.InterleavedBufferAttribute(ib, 1, 3, false));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); g.setAttribute('uv1', new T.BufferAttribute(uv1, 2)); g.setAttribute('aO', new T.BufferAttribute(new Uint8Array(buf, m.o[3], m.v), 1, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, m.o[4], m.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += .12; geo[k] = g; }
  onP(1);
}
const BEND = `uniform vec3 uSway;
vec3 hang(vec3 p){ float h=clamp(-p.y,0.,1.5); float k=h*h*.55; p.x+=uSway.x*k; p.z+=uSway.y*k; float a=uSway.z*h*.9, c=cos(a), s=sin(a); p.xz=mat2(c,-s,s,c)*p.xz; return p; }`;
function fabric(id, col) {
  const d = ITEMS[id], u = { uSway: { value: new T.Vector3() }, uTint: { value: new T.Color(col) }, uMask: { value: tex(id + '-m') }, uFuzz: { value: d.fuzz }, uDim: { value: 1 }, uStage: fog.stage, uFur: { value: id === 'farwa' ? 1 : 0 } };
  const m = new T.MeshStandardMaterial({ map: tex(id, true), normalMap: tex('n-' + d.grain, false, TILE[d.grain]), normalScale: new T.Vector2(1, 1).multiplyScalar(d.grain === 'knit' ? 1.1 : .55), roughness: d.rough, metalness: 0 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; attribute float aO; varying float vK; varying float vO;\n' + BEND).replace('#include <begin_vertex>', 'vec3 transformed=hang(position); vK=aK/20.; vO=aO;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; varying float vO; uniform vec3 uTint,uStage; uniform sampler2D uMask; uniform float uFuzz,uDim,uFur;')
      .replace('#include <map_fragment>', `float kIn=step(.5,vK)*step(vK,1.5), kBand=step(1.5,vK)*step(vK,2.5), kMet=step(2.5,vK)*step(vK,3.5), kBtn=step(3.5,vK);
        vec3 art=texture2D(map,vMapUv).rgb; float mk=texture2D(uMask,vMapUv).g; vec3 cloth=art*mix(vec3(1.),uTint,mk);
        cloth=mix(cloth,uTint*mix(.62,1.,uFur*0.),kIn); cloth=mix(cloth,vec3(.72,.62,.47),kIn*uFur); cloth=mix(cloth,uTint*.93,kBand); cloth=mix(cloth,vec3(.55,.40,.22),kMet); cloth=mix(cloth,vec3(.92,.9,.86),kBtn);
        diffuseColor.rgb=cloth*uDim;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.32,kMet);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kMet*.9;')
      .replace('#include <aomap_fragment>', `float oc=mix(.18,1.,vO); reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular*=oc; reflectedLight.directDiffuse*=mix(.62,1.,vO);
        float fz=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); reflectedLight.indirectDiffuse+=fz*uFuzz*oc*(diffuseColor.rgb*.55+uStage*.25)*(1.-kMet);`); };
  m.customProgramCacheKey = () => 'cloth'; m.userData.u = u; return m;
}
const N = 16;
function fur(u) {
  const g = new T.InstancedBufferGeometry(); for (const k in geo.fur.attributes) g.setAttribute(k, geo.fur.attributes[k]); g.setIndex(geo.fur.index); g.instanceCount = N; g.setAttribute('aL', new T.InstancedBufferAttribute(new Float32Array(N).map((_, i) => i / (N - 1)), 1));
  const m = new T.MeshStandardMaterial({ color: '#e6d6ba', roughness: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uSway: u.uSway, uDim: u.uDim }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aL; varying float vL; varying vec2 vF;\n' + BEND).replace('#include <begin_vertex>', `vL=aL; vF=uv*vec2(430.,24.); float cl=sin(uv.x*160.+uv.y*12.)*.5+sin(uv.x*71.-uv.y*25.)*.5; vec3 transformed=hang(position+normal*(aL*.024)+vec3(cl*.006,-.018*aL*aL,cl*.004)*aL);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vL; varying vec2 vF; uniform float uDim; float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
      .replace('#include <map_fragment>', `vec2 q=vF*2.2, id=floor(q), f=fract(q)-.5; float len=h2(id)*.7+.3; float r=length(f+ (h2(id+7.)-.5)*.5); if(vL>.02&&(vL>len||r>.62*(1.-vL/len)+.10)) discard; diffuseColor.rgb*=mix(.34,1.08,pow(vL,.7))*mix(.82,1.1,h2(floor(vF*.35)))*uDim;`); };
  m.customProgramCacheKey = () => 'fur'; const o = new T.Mesh(g, m); g.boundingSphere = geo.farwa.boundingSphere; return o;
}
// wooden hanger, with a bar for trousers and scarves
const wood = new T.MeshStandardMaterial({ color: '#7a4a28', roughness: .42 }), steel = new T.MeshStandardMaterial({ color: '#cfd2d6', roughness: .2, metalness: 1 });
let hg; function hanger(bar) {
  if (!hg) { const c = new T.CatmullRomCurve3([[-.226, -.092, .006], [-.16, -.064, 0], [-.085, -.040, 0], [0, -.022, 0], [.085, -.040, 0], [.16, -.064, 0], [.226, -.092, .006]].map(p => new T.Vector3(...p))), a = new T.TubeGeometry(c, 40, .013, 10); const p = a.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 1.25);
    const k = []; for (let i = 0; i <= 18; i++) { const t = -.45 + i / 18 * 3.9; k.push(new T.Vector3(Math.sin(t + Math.PI) * -.026 + 0, .102 + Math.cos(t + Math.PI) * -.0 + Math.sin(t - 1.57) * .026, 0)); }
    const hook = [new T.Vector3(0, -.02, 0), new T.Vector3(0, .045, 0), new T.Vector3(.004, .058, 0), new T.Vector3(.024, .078, 0), new T.Vector3(.029, .104, 0), new T.Vector3(.016, .126, 0), new T.Vector3(-.006, .131, 0), new T.Vector3(-.026, .118, 0), new T.Vector3(-.031, .100, 0)];
    hg = { a, h: new T.TubeGeometry(new T.CatmullRomCurve3(hook), 40, .0033, 8), b: new T.CylinderGeometry(.007, .007, .44, 12).rotateZ(Math.PI / 2).translate(0, -.12, 0), e: new T.SphereGeometry(.0165, 14, 10) }; }
  const g = new T.Group(), add = (x, m) => { const o = new T.Mesh(x, m); o.castShadow = true; g.add(o); return o; }; const arms = add(hg.a, wood), full = [arms]; if (!bar) { const s = add(hg.a, wood); s.scale.set(.33, .8, .8); s.position.y = -.012; g.userData.neck = s; } g.userData.full = full; add(hg.h, steel); if (bar) add(hg.b, wood); for (const s of [-1, 1]) { const e = add(hg.e, wood); e.position.set(s * .226, -.092, .006); full.push(e); }; return g;
}
export function garment({ id, c }) {
  const root = new T.Group(), body = new T.Group(), mat = fabric(id, ITEMS[id].colors[c][1]), u = mat.userData.u, mesh = new T.Mesh(geo[id], mat); mesh.castShadow = mesh.receiveShadow = true; body.add(mesh); if (id === 'farwa') { const f = fur(u); body.add(f); }
  body.position.y = id === 'pants' || id === 'shemagh' ? 0 : .010; const hgr = hanger(id === 'pants' || id === 'shemagh'); root.add(hgr, body); // inside a garment only the part at the neck is drawn root.position.y = 0;
  return { id, c, bare(b) { const { neck, full } = hgr.userData; if (neck) { neck.visible = !b; for (const o of full) o.visible = b; } }, root, body, mesh, u, low: meta[id].low };
}
