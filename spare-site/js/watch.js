import * as T from 'three';
/* The movement: geometry from assets/watch.txt, metals written as small changes to the standard material. */
const [BRIDGE, STEEL, GOLD, BLUE, RUBY, SNAIL, PLATE, DIAL, HAND, BLACK, LUME] = Array(11).keys();
const LOOK = { [BRIDGE]: ['#d9dbe0', .23, 1], [STEEL]: ['#d9dce2', .20, 1], [GOLD]: ['#e2a552', .25, 1], [BLUE]: ['#0b2c70', .16, 1], [RUBY]: ['#8e0a1c', .08, 0], [SNAIL]: ['#d3d7de', .24, 1], [PLATE]: ['#cbc4bf', .36, 1], [DIAL]: ['#7e8090', .34, .45], [HAND]: ['#b9bec8', .15, 1], [BLACK]: ['#4a4d57', .22, 1], [LUME]: ['#ff9a55', .4, .2] };
export const shared = { uReach: { value: 9 }, uTime: { value: 0 } };
const VERT = ['#include <common>', '#include <common>\nattribute vec2 ao; varying vec2 vAo; varying vec3 vO,vF,vTx,vTy; varying vec3 vON; uniform vec4 uPivot;', '#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao; vON=normal; vO=position*uPivot.w; vF=(modelMatrix*vec4(position,1.)).xyz; vTx=normalize(normalMatrix*vec3(1.,0.,0.)); vTy=normalize(normalMatrix*vec3(0.,1.,0.));'];
const HEAD = `#include <common>
varying vec2 vAo; varying vec3 vO,vF,vTx,vTy,vON; uniform vec4 uPivot; uniform float uOpen,uLit,uReach; uniform vec3 uHeart; float gSh=1.;
float hh(float n){ return fract(sin(n*127.1)*43758.5453); } float hn(float x){ float i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(hh(i),hh(i+1.),f); }
float hh2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float hn2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(hh2(i),hh2(i+vec2(1,0)),f.x),mix(hh2(i+vec2(0,1)),hh2(i+vec2(1,1)),f.x),f.y); }`;
const BUMP = {
  // Geneva stripes: shallow scallops, a hard edge between each
  [BRIDGE]: `vec2 q=vO.xy+uPivot.xy; vec2 sd=vec2(.988,.156); float su=dot(q,sd)/.0545, sf=fract(su)-.5, sw=fwidth(su); float sk=1.-smoothstep(.35,.9,sw); tilt+=sd*sf*.52*sk; tilt+=sd*(hn(su*34.)-.5)*.05*(1.-smoothstep(.01,.035,sw)); edge=mix(1.,.62,smoothstep(.40,.5,abs(sf))*sk);`,
  // circular graining on the winding wheels
  [SNAIL]: `float sr=length(vO.xy); vec2 sd=vO.xy/max(sr,1e-4); float fw=fwidth(sr); float sa=atan(vO.y,vO.x); tilt+=sd*((hn(sr*420.)-.5)*.34*(1.-smoothstep(.0015,.006,fw))); tilt+=vec2(-sd.y,sd.x)*sin(sa*2.+sr*26.)*.10;`,
  [GOLD]: `float sr=length(vO.xy); vec2 sd=vO.xy/max(sr,1e-4); tilt+=sd*(hn(sr*300.)-.5)*.16*(1.-smoothstep(.002,.007,fwidth(sr)));`,
  // hobnail pattern, small domes on a honeycomb
  [PLATE]: `vec2 q=(vO.xy+uPivot.xy)*mat2(.966,-.259,.259,.966)/.0285; const vec2 hs=vec2(1.,1.7320508); vec4 hc=floor(vec4(q,q-vec2(.5,.8660254))/hs.xyxy)+.5; vec4 hp=vec4(q-hc.xy*hs,q-(hc.zw+.5)*hs); vec2 ph=dot(hp.xy,hp.xy)<dot(hp.zw,hp.zw)?hp.xy:hp.zw; float pw=fwidth(q.x)+fwidth(q.y), pk=1.-smoothstep(.45,1.3,pw); vec2 pd=mat2(.966,.259,-.259,.966)*ph; tilt+=pd*.62*pk; edge=mix(1.,.74,smoothstep(.40,.56,length(ph))*pk);`,
  [DIAL]: `float sr=length(vO.xy); tilt+=vO.xy/sr*(hn(sr*520.)-.5)*.14*(1.-smoothstep(.0012,.005,fwidth(sr)));`,
  [STEEL]: `tilt+=vec2((hn2(vO.xy*vec2(240.,30.))-.5)*.05);` };
// the softbox's shadow also dims what the metal reflects
const LIGHTS = T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\([^)]*\) \? getShadow\( directionalShadowMap[^;]*);/, 'float shD = $1; gSh=min(gSh,shD); directLight.color *= shD;');
if (!LIGHTS.includes('gSh')) console.warn('shadow hook missing');
function metal(kind, own) {
  const [color, roughness, metalness] = LOOK[kind], m = new T.MeshStandardMaterial({ color, roughness, metalness });
  if (kind === LUME) { m.emissive.set('#ff7a2c'); m.emissiveIntensity = .3; } if (kind === RUBY) { m.emissive.set('#5a0210'); m.emissiveIntensity = .35; }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, own, { uReach: shared.uReach });
    s.vertexShader = s.vertexShader.replace(VERT[0], VERT[1]).replace(VERT[2], VERT[3]);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', HEAD).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(distance(vF,uHeart)>uReach) discard;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec2 tilt=vec2(0.); float edge=1.; float flatTop=smoothstep(.90,.985,vON.z); ${BUMP[kind] ? `if(flatTop>.0){ ${BUMP[kind]} }` : ''}\nnormal=normalize(normal+(vTx*tilt.x+vTy*tilt.y)*flatTop); edge=mix(1.,edge,flatTop);`)
      .replace('#include <lights_fragment_begin>', LIGHTS).replace('#include <aomap_fragment>', `float occ=mix(vAo.x,vAo.y,uOpen); occ=clamp(occ*1.12,0.,1.); float hold=mix(mix(.30,.88,uOpen),1.,gSh); reflectedLight.indirectDiffuse*=occ*edge*hold; reflectedLight.indirectSpecular*=mix(occ*occ,1.,.04)*edge*hold; reflectedLight.directSpecular*=mix(occ,1.,.35)*edge; reflectedLight.directDiffuse*=edge;`)
      .replace('#include <color_fragment>', kind === DIAL ? '#include <color_fragment>\ndiffuseColor.rgb*=mix(.16,1.,uOpen);' : '#include <color_fragment>').replace('#include <opaque_fragment>', 'outgoingLight*=uLit; \n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'spare' + kind; return m;
}
export async function load(tick) {
  const [meta, res] = await Promise.all([fetch('assets/watch.json').then(r => r.json()), fetch('assets/watch.txt')]); if (!res.ok) throw new Error('model');
  const total = 2204536, parts = []; let got = 0; if (res.body) { const rd = res.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; tick(Math.min(1, got / total)); } } else parts.push(await res.arrayBuffer());
  const bin = atob(await new Blob(parts).text()), buf = new ArrayBuffer(bin.length), by = new Uint8Array(buf); for (let i = 0; i < by.length; i++) by[i] = bin.charCodeAt(i); // base64, so any plain host serves it
  const root = new T.Group(), P = {}, heart = { value: new T.Vector3() };
  for (const [name, g] of Object.entries(meta)) {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Int16Array(buf, g.o[0], g.n * 3), 3, true)); geo.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, g.o[1], g.n * 3), 3, true)); geo.setAttribute('ao', new T.BufferAttribute(new Uint8Array(buf, g.o[2], g.n * 2), 2, true)); geo.setIndex(new T.BufferAttribute(new (g.w ? Uint32Array : Uint16Array)(buf, g.o[3], g.i), 1)); geo.boundingSphere = new T.Sphere(new T.Vector3(), 1.75);
    const own = { uPivot: { value: new T.Vector4(...g.p, g.s) }, uOpen: { value: 0 }, uLit: { value: 1 }, uHeart: heart }, mats = g.g.map(([k, s, n], i) => { geo.addGroup(s, n, i); return metal(k, own); });
    const mesh = new T.Mesh(geo, mats); mesh.scale.setScalar(g.s); mesh.position.set(...g.p); mesh.castShadow = mesh.receiveShadow = true; mesh.name = name; const hold = new T.Group(); hold.add(mesh); root.add(hold); P[name] = { mesh, hold, own, home: g.p, lit: 1 };
  }
  return { root, P, heart };
}
/* The studio the metal reflects: one long softbox overhead, a cold strip behind, a warm floor. */
export function studio(r) {
  const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d;
    float box(vec3 n,vec3 c,vec3 u,vec2 h,float e){ vec3 v=normalize(cross(c,u)); u=normalize(cross(v,c)); float k=dot(n,c); if(k<=0.) return 0.; vec2 p=vec2(dot(n,v),dot(n,u))/k; vec2 q=smoothstep(h+e,h-e,abs(p)); return q.x*q.y; }
    void main(){ vec3 n=normalize(d); vec3 c=vec3(.012,.013,.017);
      c+=vec3(1.,.985,.97)*2.5*box(n,normalize(vec3(-.34,1.,-.30)),vec3(0,0,1),vec2(.30,.66),.26);
      c+=vec3(1.,.98,.95)*3.*box(n,normalize(vec3(-.30,1.,-.12)),vec3(0,0,1),vec2(.10,.24),.12);
      c+=vec3(.80,.88,1.)*.9*box(n,normalize(vec3(.95,.75,-.25)),vec3(0,1,0),vec2(.16,.7),.12);
      c+=vec3(.92,.95,1.)*3.0*box(n,normalize(vec3(-1.,.22,-.80)),vec3(0,1,0),vec2(.60,.40),.24);
      c+=vec3(1.,.98,.96)*1.7*box(n,normalize(vec3(.05,.55,-.85)),vec3(0,1,0),vec2(.50,.26),.24);
      c+=vec3(1.,.60,.30)*.70*box(n,normalize(vec3(.35,-1.,.35)),vec3(0,0,1),vec2(.75,.45),.4);
      c+=vec3(.86,.90,1.)*.34*box(n,normalize(vec3(.1,.12,1.)),vec3(0,1,0),vec2(1.1,.8),.6);
      c+=vec3(1.,.60,.28)*1.1*box(n,normalize(vec3(1.,-.15,.5)),vec3(0,1,0),vec2(.18,.5),.15);
      c+=vec3(.75,.82,1.)*1.0*box(n,normalize(vec3(-.8,-.12,.8)),vec3(0,1,0),vec2(.20,.7),.12);
      gl_FragColor=vec4(c,1.); }` });
  s.add(new T.Mesh(new T.SphereGeometry(5, 48, 32), m)); const g = new T.PMREMGenerator(r), t = g.fromScene(s, .012, .1, 20).texture; g.dispose(); return t;
}
