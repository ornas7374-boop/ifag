// Everything you see: sky, sand, props, fire, dust, tyre tracks and light for three times of day.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PLACES, DRUMS, ARCH } from './data.js';
import { build, ground, solid, HALF, EDGE } from './world.js';
const C = h => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, min, max, hypot, random } = Math;
const dir = (az, el) => V(cos(el) * sin(az), sin(el), cos(el) * cos(az));
export const TIMES = {
  asr: { top: C('#3f7fa6'), mid: C('#a9c6c0'), hor: C('#f6d9b4'), sun: C('#ffedcf'), sunI: 5, d: dir(-2.0, .72), sky: C('#a4bff0'), gnd: C('#e39c68'), hemi: 1.45, near: 60, far: 175, exp: .9, star: 0, fire: .35, env: .55, glow: .5 },
  maghrib: { top: C('#1f2350'), mid: C('#8d3f6b'), hor: C('#ff9a55'), sun: C('#ffb27a'), sunI: 4.4, d: dir(-2.25, .27), sky: C('#7f7ddc'), gnd: C('#a0585a'), hemi: 1.75, near: 52, far: 170, exp: .98, star: .35, fire: 1, env: .7, glow: 1 },
  layl: { top: C('#050817'), mid: C('#101c3d'), hor: C('#2f3d66'), sun: C('#9db7ff'), sunI: 2.1, d: dir(-2.5, .85), sky: C('#3a55a0'), gnd: C('#4a3a5c'), hemi: 1.75, near: 42, far: 150, exp: 1.12, star: 1, fire: 1.5, env: .5, glow: .22 },
};
export const now = {}; for (const [k, v] of Object.entries(TIMES.maghrib)) now[k] = v.clone ? v.clone() : v;
export const reveal = { r: { value: 0 }, c: { value: new THREE.Vector2(0, 0) }, on: { value: 0 }, arc: { value: 0 } };
const U = { time: { value: 0 }, track: { value: null }, star: { value: 0 }, sd: { value: V(0, 1, 0) }, glow: { value: 1 }, sunC: { value: C('#fff') } };

const small = matchMedia('(max-width:820px),(pointer:coarse)').matches;
export let renderer, scene, camera, composer, bloom; let sun, hemi, sky, stars, fires = [], envs = {}, trackScene, trackCam, trackQuad, terrain, water;
export const props = [];           // things that grow when the ring passes: {o, x, z, s}
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;

const MODELS = {}, mats = {};
export async function load(tick) {
  const J = await (await fetch('assets/models.json')).json(), res = await fetch('assets/models.txt'), total = 3622120; let got = 0; const parts = [];
  for (const rd = res.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; tick(min(1, got / total)); }
  const bin = atob(await new Blob(parts).text()), buf = new ArrayBuffer(bin.length), by = new Uint8Array(buf); for (let i = 0; i < by.length; i++) by[i] = bin.charCodeAt(i); // base64, so any plain host serves it
  for (const [name, groups] of Object.entries(J)) MODELS[name] = Object.entries(groups).map(([mat, g]) => {
    const p = new Int16Array(buf, g.o[0], g.n * 3), n = new Int8Array(buf, g.o[1], g.n * 3), c = new Uint8Array(buf, g.o[2], g.n * 3), ix = new (g.wide ? Uint32Array : Uint16Array)(buf, g.o[3], g.i), geo = new THREE.BufferGeometry();
    const P = new Float32Array(g.n * 3), K = new Float32Array(g.n * 3); for (let i = 0; i < P.length; i++) { P[i] = p[i] / 32767 * g.s; K[i] = (c[i] / 255) ** 2; }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1)); return [mat, geo];
  });
}
export function model(name) { const g = new THREE.Group(); for (const [m, geo] of MODELS[name]) { const o = new THREE.Mesh(geo, mats[m]); o.castShadow = m !== 'glow'; o.receiveShadow = m !== 'glow' && m !== 'glass'; g.add(o); } return g; }
function crowd(name, list) { return MODELS[name].map(([m, geo]) => { const o = new THREE.InstancedMesh(geo, mats[m], list.length); o.castShadow = m !== 'glow'; o.receiveShadow = true; o.frustumCulled = false; o.userData.list = list; list.forEach((p, i) => o.setMatrixAt(i, inst(p, 1))); scene.add(o); crowds.push(o); return o; }); }
const lamps = [], crowds = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(0, 0, 0), _s = V(0, 0, 0);
function inst(p, k) { return _m.compose(_p.set(p.x, p.y ?? ground(p.x, p.z) - .06 - (p.sink || 0), p.z), _q.setFromEuler(_e.set(p.tx || 0, p.r || 0, 0)), _s.setScalar(max(.0001, p.s * k))); }
function put(name, x, z, r = 0, s = 1, dy = -.04) { const o = model(name); o.position.set(x, ground(x, z) + dy, z); o.rotation.y = r; o.scale.setScalar(s); scene.add(o); props.push({ o, x, z, s, k: -1 }); return o; }

export function init(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.info.autoReset = false;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#000', 60, 180); camera = new THREE.PerspectiveCamera(30, 1, .5, 420);
  mats.matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide }); mats.gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .12 }); mats.glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .6 });
  mats.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); mats.tail = new THREE.MeshBasicMaterial({ vertexColors: true });
  // --- sky
  sky = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: now.top }, mid: { value: now.mid }, hor: { value: now.hor }, sun: { value: now.sun }, sd: U.sd, star: U.star, glow: U.glow, time: U.time, on: reveal.on },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,sun,sd;uniform float star,glow,time,on;${NOISE}
    void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.2,h));c=mix(c,top,smoothstep(.12,.62,h));float s=max(dot(n,normalize(sd)),0.);
    c+=sun*(pow(s,7.)*.32*glow+pow(s,60.)*.5*glow);float disc=smoothstep(.99935,.9996,s);if(star>.6){float m=smoothstep(.9991,.99945,s);vec3 q=n-normalize(sd);disc=m*(1.-.35*fb(q.xy*130.));}c+=sun*disc*mix(5.,1.7,star);
    float cl=fb(vec2(atan(n.x,n.z)*3.,n.y*16.)+vec2(time*.004,0.));c=mix(c,mix(hor,sun,.35)*1.05,smoothstep(.55,.85,cl)*.4*smoothstep(.02,.1,h)*smoothstep(.4,.12,h)*(1.-star*.85));
    float b=dot(n,normalize(vec3(.55,.45,-.62)));float mw=exp(-b*b*22.)*star*smoothstep(.05,.4,h);vec2 u=vec2(atan(n.x,n.z)*2.2,n.y*3.);c+=mix(vec3(.2,.24,.5),vec3(.55,.36,.42),fb(u*2.))*mw*pow(fb(u*2.6+3.),1.5)*2.1;
    gl_FragColor=vec4(mix(vec3(.007,.004,.013),c,on),1.);}` })); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  const N = 4200, sp = new Float32Array(N * 3), ss = new Float32Array(N); for (let i = 0; i < N; i++) { const y = random() ** .8, a = random() * 6.283, r = Math.sqrt(1 - y * y); sp.set([r * cos(a) * 390, y * 390, r * sin(a) * 390], i * 3); ss[i] = random() ** 6 * 3 + .95; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('size', new THREE.BufferAttribute(ss, 1)); stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { star: U.star, time: U.time, dpr: { value: 1 }, on: reveal.on },
    vertexShader: 'attribute float size;uniform float star,time,dpr,on;varying float a;void main(){vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_PointSize=size*1.6*dpr;a=star*on*smoothstep(10.,90.,position.y)*(.65+.35*sin(time*2.+position.x));}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.)*1.5,a*smoothstep(.5,.1,d));}' })); stars.frustumCulled = false; scene.add(stars);
  // --- tyre tracks: painted once into a texture, read by the sand
  const T = new THREE.WebGLRenderTarget(small ? 1024 : 2048, small ? 1024 : 2048, { depthBuffer: false, format: THREE.RGBAFormat }); U.track.value = T.texture; U.track.rt = T;
  trackScene = new THREE.Scene(); trackCam = new THREE.OrthographicCamera(-80, 80, 80, -80, 0, 10); trackCam.position.y = 5; trackCam.up.set(0, 0, -1); trackCam.lookAt(0, 0, 0);
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 4 * 3), 3)); tg.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]); trackQuad = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide })); trackQuad.frustumCulled = false; trackScene.add(trackQuad);
  // --- sand
  const seg = small ? 220 : 300, { G, M } = build(seg), g = new THREE.PlaneGeometry(HALF * 2, HALF * 2, seg, seg); g.rotateX(-PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, G[i]); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: '#dfae7c', roughness: 1 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: U.time, uTrack: U.track, uR: reveal.r, uC: reveal.c, uOn: reveal.on, uArc: reveal.arc, uStar: U.star });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wp;uniform sampler2D uTrack;uniform float uT,uR,uOn,uArc,uStar;uniform vec2 uC;${NOISE}
float trk(vec2 p){vec2 u=vec2(p.x/160.+.5,.5-p.y/160.);return texture2D(uTrack,u).r;}
float rip(vec2 p){float w=fb(p*.16)*7.;float a=sin(p.x*5.2+p.y*1.7+w*2.4+sin(p.y*.8)*.9);return a*.5+.5;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float far=smoothstep(26.,70.,vViewPosition.z);float n1=fb(wp.xz*.09),n2=vn(wp.xz*9.),tk=trk(wp.xz),rp=rip(wp.xz);
diffuseColor.rgb*=mix(vec3(.88,.82,.86),vec3(1.12,1.06,.98),n1);diffuseColor.rgb*=.95+.1*n2;diffuseColor.rgb*=mix(.9+.16*rp*(1.-far),1.,tk);diffuseColor.rgb*=1.-.34*tk;`)
      .replace('#include <normal_fragment_maps>', `{float k=(1.-far)*.16*(1.-tk);float e=.05;vec2 q=wp.xz;float r0=rp;vec2 gr=vec2(rip(q+vec2(e,0.))-r0,rip(q+vec2(0.,e))-r0)/e*.075*k*4.;vec2 gt=vec2(trk(q+vec2(.09,0.))-trk(q-vec2(.09,0.)),trk(q+vec2(0.,.09))-trk(q-vec2(0.,.09)))*-.75;vec3 wn=normalize(vec3(-gr.x-gt.x,1.,-gr.y-gt.y));normal=normalize(normal+(viewMatrix*vec4(wn.x,0.,wn.z,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float rd=length(wp.xz-uC);float inR=(1.-smoothstep(uR-.05,uR+.05,rd))*uOn;
float sp=pow(hash(floor(wp.xz*22.)),60.)*(1.-far);totalEmissiveRadiance+=sp*vec3(.5,.55,.7)*max(0.,uStar-.5)*.16*inR;`)
      .replace('#include <opaque_fragment>', `vec2 gd=abs(fract(wp.xz/2.)-.5);float dots=smoothstep(.055,.02,length(gd-.5+.5*step(.25,gd)*0.));vec2 c2=fract(wp.xz/2.+.5)-.5;dots=smoothstep(.05,.025,length(c2));
vec3 dk=vec3(.012,.007,.017)+dots*vec3(.32,.13,.06)*exp(-rd*.045);float ang=atan(wp.x-uC.x,wp.z-uC.y)/6.28318+.5;float arc=step(ang,uArc);float ring=exp(-abs(rd-uR)*(uR>14.?1.1:9.))*arc*step(rd,170.)*smoothstep(150.,60.,uR);
outgoingLight=mix(dk*(1.-smoothstep(30.,110.,rd)),outgoingLight,inR);outgoingLight+=vec3(1.,.36,.09)*(ring*3.2+exp(-abs(rd-uR)*1.3)*.16*arc*smoothstep(150.,60.,uR));
#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', '#ifdef USE_FOG\nfloat ff=smoothstep(fogNear,fogFar,vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff*uOn);\n#endif'); };
  terrain = new THREE.Mesh(g, m); terrain.receiveShadow = terrain.castShadow = true; scene.add(terrain);
  hemi = new THREE.HemisphereLight('#fff', '#a55', 1); scene.add(hemi); sun = new THREE.DirectionalLight('#fff', 4); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -34; sc.right = sc.top = 34; sc.near = 1; sc.far = 190; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 3; scene.add(sun, sun.target);
  // --- output
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 }); composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, .95); composer.addPass(bloom); composer.addPass(new OutputPass());
}
let env0; function makeEnvs() { const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), was = { ...now }, on = reveal.on.value; reveal.on.value = 1; const m = sky.clone(); s.add(m, new THREE.Mesh(new THREE.CircleGeometry(300, 24).rotateX(-PI / 2).translate(0, -6, 0), new THREE.MeshBasicMaterial({ color: '#7a4a34' }))); for (const k in TIMES) { mix(TIMES[k], TIMES[k], 1); s.children[1].material.color.copy(TIMES[k].gnd).multiplyScalar(k === 'layl' ? .12 : .8); envs[k] = pm.fromScene(s, .03, 1, 450).texture; } mix(TIMES.maghrib, TIMES.maghrib, 1); reveal.on.value = on; }
const A = V(0, 0, 0);
function mix(a, b, t) { for (const k in a) if (a[k].isColor) now[k].copy(a[k]).lerp(b[k], t); else if (a[k].isVector3) now[k].copy(a[k]).lerp(b[k], t).normalize(); else now[k] = a[k] + (b[k] - a[k]) * t; U.sd.value.copy(now.d); U.star.value = now.star; U.glow.value = now.glow; }
export function setTime(from, to, t) { mix(TIMES[from], TIMES[to], t); scene.environment = envs[t > .5 ? to : from]; }

export function plant() {
  makeEnvs(); setTime('maghrib', 'maghrib', 1);
  const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
  put('tent', ...P.tent.at, 0, 1); for (const x of [-10, -8, -6, -4, -2]) solid(x, -31, 2.9);
  const [cx, cz] = P.coffee.at; P.coffee.pot = put('dallah', cx - 2.6, cz - 2.6, -.35, 1.15); put('cups', cx - 2.6, cz - 2.6, -.35, 1.15); solid(cx - 2.6, cz - 2.6, 2.2); put('fire', cx + 1.3, cz + .8); put('seats', cx + 1.3, cz + .8, 4.7); solid(cx + 1.3, cz + .8, 4.3);
  put('fire', 2.6, -24.4, 0, .8); solid(2.6, -24.4, 1.2);
  addFire(cx + 1.3, cz + .8, 1); addFire(2.6, -24.4, .8);
  for (const x of [-9.6, -2.4]) { const l = new THREE.PointLight('#ffab5e', 0, 15, 1.6); l.position.set(x, 2.3, -29.6); scene.add(l); lamps.push(l); }
  put('camelA', 3, 41.5, .5, 1.12); put('camelA', 9, 45, 2.7, 1.02); put('camelB', 6.4, 40.2, -.35, 1.05); put('camelB', -.8, 45, .9, .98); for (const p of [[3, 41.5], [9, 45], [6.4, 40.2], [-.8, 45]]) solid(...p, 1.7);
  put('scope', ...P.stars.at, .25, 1.15); solid(...P.stars.at, 2); solid(P.stars.at[0] - 3.4, P.stars.at[1], 2);
  P.dune.rack = put('rack', 27.5, 16.5, -.7, 1.1); solid(27.5, 16.5, 1.6);
  P.dune.board = boardOnly(); scene.add(P.dune.board); P.dune.board.visible = false;
  put('arch', ...ARCH, -.35, 1.32, -.3); { const c = cos(-.35), s = sin(-.35); for (const [x, r] of [[-4.3, 2], [4.9, 2.4]]) solid(ARCH[0] + x * c, ARCH[1] - x * s, r); }
  put('gate', -4, -11.5, 0, 1); solid(-7.2, -11.5, .8); solid(-.8, -11.5, .8);
  for (const p of PLACES) { const [x, z, r] = p.sign3, o = put('sign', x, z, r, 1.05); solid(x, z, 1.2); o.add(label(p.sign)); }
  const home = put('sign', -4.3, -3.4, .28, 1); home.add(label('رملة')); solid(-4.3, -3.4, 1.2); put('lamp', 4.6, -2.8, .6, 1); solid(4.6, -2.8, .4); put('lamp', 7, -21, 2.6); put('lamp', -14.5, -23, .4); put('lamp', -24.5, -7.5, 1); put('lamp', 26, -19.5, 3);
  // palms, bushes, rocks
  const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41), pa = [], pb = [];
  for (const [x, z, k] of [[-42.5, 24, 1.1], [-44, 30, 1.3], [-41, 35.6, 1.05], [-35, 37.4, 1.2], [-38.6, 21.4, .95], [-30.5, 36.2, .9], [-46, 36, 1.15], [-17, -30, 1.1], [6.5, -6.6, .95]]) pa.push({ x, z, s: k, r: R() * 6 }); for (const [x, z, k] of [[-43.6, 27, 1], [-32, 38.6, 1.1], [-46.4, 26.5, 1.2], [-39, 38.4, 1], [-15.4, -33, 1], [8.3, -7.8, .8]]) pb.push({ x, z, s: k, r: R() * 6 });
  crowd('palmA', pa); crowd('palmB', pb); [...pa, ...pb].forEach(p => solid(p.x, p.z, .7));
  const bA = [], bB = [], rk = [[], [], []], busy = (x, z, r) => PLACES.some(p => hypot(x - p.spot[0], z - p.spot[1]) < 5 + r || hypot(x - p.at[0], z - p.at[1]) < 7 + r) || hypot(x, z) < 3.4 + r || hypot(x - DRUMS[0], z - DRUMS[1]) < 6 || hypot(x - ARCH[0], z - ARCH[1]) < 6 + r;
  for (let i = 0; i < 420; i++) { const a = R() * 6.283, r = 6 + R() ** .7 * 100, x = cos(a) * r, z = sin(a) * r; if (busy(x, z, 0) || hypot(x - 41, z - 21) < 20) continue; (R() > .55 ? bA : bB).push({ x, z, r: R() * 6, s: .6 + R() * .95 }); }
  for (let i = 0; i < 46; i++) { const a = -.7 + R() * 2.2, x = -39 + cos(a * 3) * (7 + R() * 3), z = 29.5 + sin(a * 3) * (6 + R() * 2.4); bA.push({ x, z, r: R() * 6, s: .8 + R() * .7 }); }
  for (let i = 0; i < 64; i++) { const a = R() * 6.283, r = 14 + R() * 100, x = cos(a) * r, z = sin(a) * r, s = .4 + R() ** 2 * (r > EDGE ? 5 : 1.7); if (busy(x, z, s) || hypot(x - 41, z - 21) < 24 || (z < -34 && x > -24 && x < 12)) continue; rk[i % 3].push({ x, z, r: R() * 6, s, sink: s * .22 }); if (s > .6 && r < EDGE + 4) solid(x, z, s * 1.05); }
  rk[0].push({ x: -4.9, z: 1.9, r: 1, s: .7 }); solid(-4.9, 1.9, .7); bA.push({ x: 4.2, z: 2.9, r: 1, s: 1 }, { x: -5.8, z: .4, r: 3, s: .8 }); bB.push({ x: 5.6, z: -.4, r: 1, s: .9 });
  crowd('bushA', bA); crowd('bushB', bB); rk.forEach((l, i) => crowd('rock' + i, l));
  // spring water
  water = new THREE.Mesh(new THREE.CircleGeometry(9, 48).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#0e4a4d', roughness: .2, metalness: .1, transparent: true, opacity: .93 })); water.position.set(-37, .02, 29.5); water.scale.set(1, 1, .74);
  water.material.onBeforeCompile = s => { s.uniforms.uT = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wp;uniform float uT;${NOISE}`).replace('#include <normal_fragment_maps>', 'vec2 q=wp.xz*2.2;float e=.2;float a0=fb(q+uT*.25);normal=normalize(normal+vec3(fb(q+vec2(e,0.)+uT*.25)-a0,0.,fb(q+vec2(0.,e)+uT*.25)-a0)*.7);'); };
  water.receiveShadow = true; scene.add(water); props.push({ o: water, x: -37, z: 29.5, s: 1, k: -1, sq: .74 });
  return P;
}
function boardOnly() { const all = new THREE.Group(), g = new THREE.CapsuleGeometry(.24, 1.5, 4, 14).rotateX(PI / 2).scale(1, .16, 1), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e4572e', roughness: .35 })); o.castShadow = true; const man = model('rider'); man.rotation.y = PI; man.position.y = .03; all.add(o, man); return all; }
function label(t) { const c = document.createElement('canvas'); c.width = 512; c.height = 190; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9c4'; x.font = '150px Lalezar'; const w = x.measureText(t).width; if (w > 460) x.font = 150 * 460 / w + 'px Lalezar'; x.fillText(t, 256, 104); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; const o = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .78), new THREE.MeshBasicMaterial({ map: m, transparent: true })); o.position.set(0, 1.65, .075); return o; }
function addFire(x, z, s) { const y = ground(x, z), o = new THREE.Mesh(new THREE.PlaneGeometry(1.9 * s, 2.7 * s).translate(0, 1.3 * s, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.time, k: { value: x }, on: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,k,on;${NOISE}void main(){vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=(fb(vec2(p.x*2.,p.y*2.6-t*1.9)+k)-.5)*.9*p.y;float w=.62*(1.-p.y)*smoothstep(-.02,.16,p.y);float f=fb(vec2(p.x*3.2,p.y*2.6-t*2.5)+k);float a=smoothstep(w,w*.25,abs(p.x))*smoothstep(.1+p.y*.62,.5+p.y*.5,f+.3*(1.-p.y));vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.72,.25),smoothstep(.2,.9,a*(1.2-p.y)));gl_FragColor=vec4(c*2.1*a*on,a);}` }));
  o.position.set(x, y + .12, z); scene.add(o); const l = new THREE.PointLight('#ff8433', 0, 24, 1.7); l.position.set(x, y + 1.5, z); scene.add(l); fires.push({ o, l, x, y, z, s, p: props.length - 1 }); }

// --- dust, embers and fireflies share one pool
const MAXP = small ? 260 : 520, pp = new Float32Array(MAXP * 3), pc = new Float32Array(MAXP * 4), ps = new Float32Array(MAXP), pv = Array.from({ length: MAXP }, () => ({ l: 0, m: 1, x: 0, y: 0, z: 0, k: 0, s: 1 })); let pi = 0, points;
export function puff(x, y, z, vx, vy, vz, life, size, kind = 0) { const p = pv[pi]; p.l = p.m = life; p.x = vx; p.y = vy; p.z = vz; p.k = kind; p.s = size; pp.set([x, y, z], pi * 3); pi = (pi + 1) % MAXP; }
export function particles() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('c', new THREE.BufferAttribute(pc, 4)); g.setAttribute('s', new THREE.BufferAttribute(ps, 1)); points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 c;attribute float s;varying vec4 v;uniform float h;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*h/-m.z;}', fragmentShader: 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=v.a*pow(max(0.,1.-d),1.4);if(a<.004)discard;gl_FragColor=vec4(v.rgb,a);}' })); points.frustumCulled = false; scene.add(points); }
const dustC = C('#fff');
export function stepParticles(dt) { dustC.set('#d39a6a').multiply(now.sun).multiplyScalar(.16 * now.sunI ** .5).add(A2.copy(now.sky).multiplyScalar(.09)); for (let i = 0; i < MAXP; i++) { const p = pv[i]; if (p.l <= 0) { ps[i] = 0; continue; } p.l -= dt; const j = i * 3, t = 1 - max(0, p.l) / p.m; pp[j] += p.x * dt; pp[j + 1] += p.y * dt; pp[j + 2] += p.z * dt; if (p.k === 0) { p.x *= 1 - 1.6 * dt; p.z *= 1 - 1.6 * dt; p.y = p.y * (1 - 1.4 * dt); ps[i] = p.s * (.5 + 1.9 * t); pc.set([dustC.r * 2, dustC.g * 2, dustC.b * 2, .34 * (1 - t) * min(1, t * 9)], i * 4); } else { p.x += (random() - .5) * 5 * dt; p.z += (random() - .5) * 5 * dt; ps[i] = p.s; const f = 1 - t; pc.set(p.k === 1 ? [4 * f + 1, 1.5 * f + .2, .25, f] : [2.6, 2.4, .8, sin(t * PI) * (.5 + .5 * sin(p.l * 7))], i * 4); } } for (const k of ['position', 'c', 's']) points.geometry.attributes[k].needsUpdate = true; }
const A2 = C('#fff');

export function stamp(w) { // w: [prevX,prevZ,x,z] per rear wheel, plus the sideways vector
  const a = trackQuad.geometry.attributes.position, h = .17; w.forEach(([x0, z0, x1, z1], i) => { let dx = x1 - x0, dz = z1 - z0; const l = hypot(dx, dz) || 1; dx = dx / l * h; dz = dz / l * h; const o = i * 4; a.setXYZ(o, x0 - dz, 0, z0 + dx); a.setXYZ(o + 1, x0 + dz, 0, z0 - dx); a.setXYZ(o + 2, x1 - dz, 0, z1 + dx); a.setXYZ(o + 3, x1 + dz, 0, z1 - dx); }); a.needsUpdate = true;
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(U.track.rt); renderer.render(trackScene, trackCam); renderer.setRenderTarget(null); renderer.autoClear = ac; }

const back = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; let grown = false;
export function step(t, dt, focus) {
  U.time.value = t; renderer.toneMappingExposure = now.exp; const f = scene.fog; f.color.copy(now.hor).lerp(now.mid, .28); f.near = now.near; f.far = now.far;
  sun.color.copy(now.sun); sun.intensity = now.sunI * (.25 + .75 * reveal.on.value); hemi.color.copy(now.sky); hemi.groundColor.copy(now.gnd); hemi.intensity = now.hemi * (.4 + .6 * reveal.on.value); scene.environmentIntensity = now.env; mats.glow.color.setScalar(.9 + 1.5 * min(1, now.star + .35)); mats.gloss.envMapIntensity = 1;
  const q = 68 / sun.shadow.mapSize.x * 4; sun.target.position.set(Math.round(focus.x / q) * q, focus.y, Math.round(focus.z / q) * q); sun.position.copy(sun.target.position).addScaledVector(now.d, 90);
  const R = reveal.r.value, cx = reveal.c.value.x, cz = reveal.c.value.y; if (!grown) { let all = true; for (const p of props) { const k = back((R - hypot(p.x - cx, p.z - cz)) / 5); if (k !== p.k) { p.k = k; p.o.visible = k > .001; p.o.scale.set(p.s * k || .001, p.s * k || .001, p.s * k * (p.sq || 1) || .001); } if (k < 1) all = false; } for (const o of crowds) { o.userData.list.forEach((p, i) => o.setMatrixAt(i, inst(p, back((R - hypot(p.x - cx, p.z - cz)) / 5)))); o.instanceMatrix.needsUpdate = true; } grown = all && R > 160; }
  for (const l of lamps) l.intensity = now.fire * 26 * min(1, max(0, (R - 34) / 8));
  for (const f of fires) { const k = props[f.p]?.k ?? 1, on = min(1, max(0, (R - hypot(f.x - cx, f.z - cz)) / 6)); f.o.material.uniforms.on.value = on; f.o.quaternion.setFromAxisAngle(A.set(0, 1, 0), Math.atan2(camera.position.x - f.x, camera.position.z - f.z)); f.l.intensity = on * now.fire * f.s * (62 + 14 * sin(t * 11) + 10 * sin(t * 17.3)); if (on > .5 && random() < dt * 9) puff(f.x + (random() - .5) * .5, f.y + .7, f.z + (random() - .5) * .5, (random() - .5) * .6, 1.6 + random() * 1.6, (random() - .5) * .6, 1.4 + random(), .07, 1); }
  if (now.star > .3 && random() < dt * 5) puff(-37 + (random() - .5) * 18, .7 + random() * 1.8, 29 + (random() - .5) * 15, (random() - .5), .2, (random() - .5), 3, .1, 2);
  stepParticles(dt);
}
let ratio = 1; export function size(w, h) { ratio = min(devicePixelRatio || 1, small ? 1.5 : 1.75) * quality; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); camera.aspect = w / h; camera.updateProjectionMatrix(); points.material.uniforms.h.value = h * ratio / (2 * Math.tan(camera.fov * PI / 360)); stars.material.uniforms.dpr.value = ratio; }
let quality = 1; export function lower() { if (quality < .6) { bloom.enabled = false; return false; } quality -= .2; return true; }
export const draw = () => { renderer.info.reset(); composer.render(); };
