/* The coat: one file of named, hollow pieces. Cloth colour comes from the product picture; a colour change keeps its folds. */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PARTS, APART, SECONDS, clamp } from './score.js';
const TL = new T.TextureLoader(), G = window.gsap;
async function img(n, srgb = true) { const t = await TL.loadAsync(`assets/${n}.webp`); t.flipY = false; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export const wind = { uWind: { value: 0 }, uT: { value: 0 } }, sweep = { value: -9 };
const TWILL = /* glsl */`
uniform vec3 uTint; uniform float uTintK, uDim; varying vec3 vObj;
float tw(vec2 q){ float a=sin((q.x+q.y)*6.2832), f=fwidth(q.x+q.y); return a*(1.-smoothstep(.22,.6,f)); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }`;
function cloth(map, o = {}) {
  const m = new T.MeshStandardMaterial({ map, roughness: .84, metalness: 0, side: T.DoubleSide, envMapIntensity: .55 }); m.userData = { uTint: { value: new T.Color('#b48d65') }, uTintK: { value: 0 }, uDim: { value: 1 }, uOpen: { value: 0 }, uMap2: { value: o.open || map } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData, wind, { uSweep: sweep });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind,uT; varying vec3 vObj;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vObj=position; { float d=clamp((3.25-position.y)/2.2,0.,1.); d*=d; transformed.x-=uWind*d*(.10+.06*sin(uT*1.3+position.y*1.7+position.z*2.)); transformed.z+=uWind*d*.07*sin(uT*1.9+position.x*3.2+position.y); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uMap2; uniform float uOpen,uSweep;${TWILL}`).replace('#include <map_fragment>', `vec4 a0=texture2D(map,vMapUv); ${o.open ? 'a0=mix(a0,texture2D(uMap2,vMapUv),uOpen);' : ''}
      float L=dot(a0.rgb,vec3(.3,.59,.11)); vec3 tinted=uTint*clamp(L/.30,0.,2.4); a0.rgb=mix(a0.rgb*vec3(.70,.87,1.20),tinted*vec3(.92,.96,1.02),uTintK);
      vec3 gn=abs(normalize(cross(dFdx(vObj),dFdy(vObj)))); vec2 q=gn.x>gn.z*1.15?vObj.zy:vObj.xy; float w=tw(q*58.)*.04; float g=(hh(floor(q*380.))-.5)*.09*(1.-smoothstep(.3,1.1,max(fwidth(q.x),fwidth(q.y))*380.)); a0.rgb*=1.+w+g; a0.rgb*=uDim; diffuseColor.rgb*=a0.rgb;`)
      .replace('#include <opaque_fragment>', '{ float e=(vObj.x+(vObj.y-3.2)*.35-uSweep)/.34; outgoingLight*=1.+.30*exp(-e*e); }\n#include <opaque_fragment>').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 gm=abs(normalize(cross(dFdx(vObj),dFdy(vObj)))); vec2 q2=(gm.x>gm.z*1.15?vObj.zy:vObj.xy)*58.; float k=cos((q2.x+q2.y)*6.2832)*(1.-smoothstep(.16,.45,fwidth(q2.x+q2.y))); normal=normalize(normal+k*.07*normalize(dFdx(vViewPosition)+dFdy(vViewPosition))); }');
  };
  m.customProgramCacheKey = () => (o.open ? 'cloth2' : 'cloth'); return m;
}
function satin() {
  const m = new T.MeshStandardMaterial({ color: '#51443d', roughness: .5, side: T.DoubleSide, envMapIntensity: .9 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, wind); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind,uT; varying vec3 vObj;').replace('#include <begin_vertex>', `#include <begin_vertex>
    vObj=position; { float d=clamp((3.25-position.y)/2.2,0.,1.); d*=d; transformed.x-=uWind*d*(.10+.06*sin(uT*1.3+position.y*1.7+position.z*2.)); transformed.z+=uWind*d*.07*sin(uT*1.9+position.x*3.2+position.y); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <color_fragment>', `#include <color_fragment>
    { vec2 c=vec2(vObj.x*2.2,vObj.y*2.2); c=mat2(.707,-.707,.707,.707)*c; float e=min(abs(fract(c.x)-.5),abs(fract(c.y)-.5)); diffuseColor.rgb*=.92+.10*sin(vObj.x*9.+sin(vObj.y*2.)*1.5)*.6; float st=smoothstep(.012,.0,e); diffuseColor.rgb*=1.-.28*st; }`); }; return m;
}
function labelMat(name) { const c = document.createElement('canvas'); c.width = 512; c.height = 170; const x = c.getContext('2d'); x.fillStyle = '#1a1512'; x.fillRect(0, 0, 512, 170); x.strokeStyle = '#8a6b46'; x.lineWidth = 3; x.strokeRect(10, 10, 492, 150); x.fillStyle = '#e0b781'; x.font = '400 104px "Instrument Serif"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 256, 88); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; return new T.MeshStandardMaterial({ map: t, roughness: .7, side: T.DoubleSide }); }
export async function makeCoats(few, brand) {
  /* the .txt files are the .glb files as text: some hosts only hand a .glb out as a download */
  const z = few ? '-s' : '', L = new GLTFLoader(), glb = async (n) => { const t = await (await fetch(`assets/${n}.txt`)).text(), b = atob(t.trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return L.parseAsync(u.buffer, ''); }; const [hero, lite, top, body, open, sheet, back, horn, threads] = await Promise.all([glb(few ? 'hero-lite' : 'hero'), glb('hero-lite'), img('coat-top' + z), img('coat-body' + z), img('coat-body-open' + z), img('coat-sleeve' + z), img('coat-back' + z), img('coat-button'), fetch('assets/threads.json').then((r) => r.json())]);
  const set = () => ({ top: cloth(top), body: cloth(body, { open }), sheet: cloth(sheet), back: cloth(back) }), shared = { lining: satin(), horn: new T.MeshStandardMaterial({ map: horn, roughness: .34, envMapIntensity: 1.2, side: T.DoubleSide }), buckle: new T.MeshStandardMaterial({ color: '#4a3526', roughness: .4, envMapIntensity: 1.2, side: T.DoubleSide }), label: labelMat(brand) };
  const M = { ...set(), ...shared }, group = new T.Group(), parts = {}; const seen = []; hero.scene.children.slice().forEach((n) => { const g = new T.Group(); g.name = n.name; (n.isMesh ? [n] : n.children.slice()).forEach((m) => { m.material = M[m.material.name]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }); parts[n.name] = g; group.add(g); });
  /* the hanging belt ends turn about the knot */
  for (const k of ['belt_end_left', 'belt_end_right']) { const g = parts[k], piv = new T.Vector3(k.endsWith('left') ? .03 : .2, 3.32, .5); g.children.forEach((m) => m.position.sub(piv)); g.userData.piv = piv; }
  /* plain copies: one mesh per cloth, for the rail and for the reflection */
  const geo = {}; lite.scene.traverse((o) => { if (o.isMesh) (geo[o.material.name] ||= []).push(o.geometry); });
  const joined = {}; for (const [k, list] of Object.entries(geo)) { const P = [], N = [], U = [], I = []; let b = 0; for (const g of list) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(i + b); b += g.attributes.position.count; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); joined[k] = g; }
  const copy = (tint) => { const m = { ...set(), ...shared }, g = new T.Group(); for (const [k, q] of Object.entries(joined)) { if (k === 'label') continue; const o = new T.Mesh(q, m[k]); o.castShadow = !few; o.receiveShadow = true; o.frustumCulled = false; g.add(o); } g.userData.dim = (v) => { for (const k of ['top', 'body', 'sheet', 'back']) m[k].userData.uDim.value = v; }; if (tint) for (const k of ['top', 'body', 'sheet', 'back']) { m[k].userData.uTint.value.set(tint); m[k].userData.uTintK.value = 1; } return g; };
  const mats = ['top', 'body', 'sheet', 'back'].map((k) => M[k]), tint = { k: 0 };
  const E = G.parseEase(APART.ease), names = Object.keys(PARTS), v = new T.Vector3(), move = {};
  const C = { group, parts, copy, threads, mats,
    colour(hex, beige, secs) { const c = new T.Color(hex); G.killTweensOf(tint); const from = mats[0].userData.uTint.value.clone(), k0 = tint.k, k1 = beige ? 0 : 1, o = { t: 0 }; if (k0 === 0) from.copy(c); const f = () => mats.forEach((m) => { m.userData.uTint.value.copy(beige ? from : from.clone().lerp(c, o.t)); tint.k = k0 + (k1 - k0) * o.t; m.userData.uTintK.value = tint.k; }); if (!secs) { o.t = 1; f(); } else G.to(o, { t: 1, duration: secs, ease: 'power2.inOut', onUpdate: f }); },
    /* how far apart a piece is at this moment */
    far(n, p) { const d = PARTS[n][6] * APART.stagger, d0 = n === 'buttons' ? 0 : d, [a, b] = APART.out, [c, e] = APART.back, room = 1 - APART.stagger * 5; const o = E(clamp(((p - a) / (b - a) - d0) / room)), i = E(clamp(((p - c) / (e - c) - d * (n === 'buttons' ? 1 : .6)) / room)); return o * (1 - i); },
    pose(p, t, spring, still) { for (const n of names) { const g = parts[n]; if (!g) continue; const o = PARTS[n], k = C.far(n, p), arc = Math.sin(Math.PI * k) * .35, h = still ? 0 : k * APART.hover * Math.sin(t * .9 + o[6] * 1.7 + o[0]); v.set(o[0] * k, o[1] * k + arc * (o[1] ? 0 : .5) + h, o[2] * k); g.position.copy(v); g.rotation.set(o[3] * k + k * .02 * Math.sin(t * .7 + o[6]), o[4] * k, o[5] * k); if (g.userData.piv) { g.position.add(g.userData.piv); g.rotation.z += spring * (n.endsWith('left') ? 1 : .8); g.rotation.x += Math.abs(spring) * .35; } g.updateMatrix(); move[n] = g; } },
    place(n, q, out) { return out.fromArray(q).applyMatrix4(parts[n].matrix); } };
  return C;
}
