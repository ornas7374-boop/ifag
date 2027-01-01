import * as THREE from 'three';
import { NOISE, FOG, BUMP } from './glsl.js';
import { bricks, rand, clamp, smooth } from './geo.js';

const TOP = 4.05, HALF = Math.PI / 2, DOOR = .72;                      // door azimuth, front right
const prof = a => [2.5 * Math.pow(Math.max(Math.cos(a), 0), .70), TOP * Math.sin(a)];
const at = (th, a, out) => {
  const [r, y] = prof(a), e = .01, [r0, y0] = prof(Math.max(a - e, 0)), [r1, y1] = prof(Math.min(a + e, HALF));
  let nr = y1 - y0, ny = r0 - r1; const l = Math.hypot(nr, ny); nr /= l; ny /= l;
  const R = r + nr * out; return [Math.sin(th) * R, y + ny * out, Math.cos(th) * R];
};
// tunnel cross-section: straight legs, then a half circle
const LEG = .50, ARC = .74, PER = LEG * 2 + Math.PI * ARC;
const arch = (q, out) => {
  const s = q * PER;
  if (s < LEG) return [-(ARC + out), s];
  if (s > PER - LEG) return [ARC + out, PER - s];
  const b = (s - LEG) / ARC; return [-Math.cos(b) * (ARC + out), LEG + Math.sin(b) * (ARC + out)];
};

export async function makeDome(shared) {
  const scene = new THREE.Scene(), rnd = rand(5), list = [], meta = [];
  const ROW = [0, .185, .375, .58, .80, 1.05, 1.31, HALF], CNT = [11, 11, 10, 9, 8, 6, 3], T = .46;
  ROW.slice(0, -1).forEach((a0, k) => {
    const a1 = ROW[k + 1], n = CNT[k], off = (k % 2) * .5 + k * .13, am = (a0 + a1) / 2;
    for (let i = 0; i < n; i++) {
      const j = (rnd() - .5) * .10, th = (i + off + j) / n * Math.PI * 2, w = Math.PI * 2 / n * .974;
      const dd = Math.atan2(Math.sin(th - DOOR), Math.cos(th - DOOR));
      if (k < 2 && Math.abs(dd) * 2.4 < .60) continue;
      const W = w * prof(am)[0], H = Math.hypot(prof(a1)[0] - prof(a0)[0], prof(a1)[1] - prof(a0)[1]), ha = (a1 - a0) / 2 * .972;
      list.push({ size: [Math.max(W, .3), H, T], r: .055, seg: [10, 7, 4], map: (u, v, z) => at(th + u * w / 2, am + v * ha, z * T / 2 - T / 2) });
      meta.push({ row: k, w: [0.02, .26, .85, 1.15, 1.2, 1.1, 1.0][k], th });
    }
  });
  const sd = Math.sin(DOOR), cd = Math.cos(DOOR);
  for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) {
    const cuts = t % 2 ? [0, .17, .40, .62, .83, 1] : [0, .21, .37, .63, .79, 1], q0 = cuts[i], q1 = cuts[i + 1], z0 = 2.0 + t * .80, D = .78;
    list.push({ size: [(q1 - q0) * PER, D, .34], r: .05, seg: [8, 5, 3], flip: true, map: (u, v, z) => {
      const [x, y] = arch(q0 + (q1 - q0) * (.5 + u * .487), z * .17 + .17), a = z0 + D / 2 + v * D * .487;
      return [sd * a + cd * x, y, cd * a - sd * x];
    } });
    meta.push({ row: Math.min(i, 4 - i), w: [.12, .75, 1.35][Math.min(i, 4 - i)] * (.6 + t * .4), th: DOOR, tunnel: t + 1 });
  }
  const { geometry, centers } = bricks(list), N = list.length;
  meta.forEach((m, i) => { m.c = centers[i]; m.r = [rnd(), rnd(), rnd(), rnd()]; m.a = 0; m.b = 0; m.n = m.c.clone().setY((m.c.y - .9) * .8).normalize(); });

  const uni = { ...shared, uSolid: { value: 4 }, uCore: { value: 4 }, uOpen: { value: 0 }, uGround: { value: 60 }, uFogMix: { value: 0 }, uLine: { value: 0 }, uLineFade: { value: 1 },
    uP: { value: meta.map(() => new THREE.Vector4()) }, uQ: { value: meta.map(() => new THREE.Vector4(0, 0, 0, 1)) }, uHill: { value: null }, uRange: { value: null }, uDoor: { value: new THREE.Vector2(sd, cd) } };
  const mat = (vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader, fragmentShader: NOISE + FOG + BUMP + fragmentShader, ...o });

  const dissolve = `float edge=uSolid+(vn(vO*3.)-.5)*.55; float d=vO.y-(4.25-edge*1.12); if(d<0.) discard; float burn=smoothstep(.34,.0,d);`;
  const blocks = new THREE.Mesh(geometry, mat(`
    uniform vec4 uP[${N}],uQ[${N}]; attribute vec3 aLoc,aC; attribute float aId;
    vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);} varying vec3 vO,vW,vN,vL; varying float vE,vI;
    void main(){int i=int(aId+.5);vO=position;vL=aLoc;vE=uP[i].w;vI=aId;vec4 w=vec4(rot(uQ[i],position-aC)+aC+uP[i].xyz,1.);vW=w.xyz;vN=rot(uQ[i],normal);gl_Position=projectionMatrix*viewMatrix*w;}`, `
    uniform float uSolid,uOpen; varying vec3 vO,vW,vN,vL; varying float vE,vI;
    void main(){ ${dissolve}
      vec3 N=bump(normalize(vN),vO*vec3(1.,1.4,1.),3.4,.42); N=bump(N,vO,15.,.22);
      vec3 V=normalize(cameraPosition-vW);
      float back=max(dot(N,normalize(vec3(-.62,.52,-.58))),0.), up=N.y*.5+.5;
      float alb=.37+.11*fbm(vO*2.2+vI)+.05*(h12(vec2(vI,3.))-.5);
      float l=alb*(.38+.62*up)+back*.30+.05*max(dot(N,normalize(vec3(.5,.3,.8))),0.);
      l*=mix(.62,1.,smoothstep(-.2,1.6,vW.y));
      l+=pow(1.-max(dot(N,V),0.),3.)*.12;
      float e=max(abs(vL.x),abs(vL.y)); l+=smoothstep(.90,1.0,e)*.16*vn(vO*9.);            // frosted edges
      float inner=smoothstep(.80,-.35,vL.z);                                                 // light leaking round the sides
      l=mix(l,.98,inner*(.70+.3*vn(vO*5.)));
      l=mix(l,.88+.20*vN.y,vE*(.80+.2*vn(vO*6.)));
      l+=burn*1.0*step(uSolid,3.9);
      gl_FragColor=vec4(tint(l),1.); }`));
  blocks.frustumCulled = false; scene.add(blocks);

  // The light inside: a smooth shell just behind the bricks.
  const pts = []; for (let i = 0; i <= 24; i++) { const [r, y] = prof(i / 24 * HALF); pts.push(new THREE.Vector2(Math.max(r - .43, .001), y * .90)); }
  scene.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat(`varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `
    uniform float uSolid,uOpen,uCore; uniform vec2 uDoor; varying vec3 vO;
    void main(){ ${dissolve} if(vO.y>uCore) discard;
      float door=smoothstep(.62,.90,dot(normalize(vO.xz),uDoor))*smoothstep(1.9,1.4,vO.y);
      float l=mix(.98,1.0,uOpen)-.20*fbm(vO*1.7); l=mix(l,mix(.12,.62,uOpen),door);
      gl_FragColor=vec4(tint(l)*vec3(.95,1.,1.015),1.); }`, { side: THREE.DoubleSide })));

  // Hairlines: brick outlines, then a broken lattice over the ground.
  const seg = [], push = (a, b, k) => seg.push([a, b, k]);
  list.slice(0, N).forEach((o) => { const m = 4, z = 1, e = .985;
    for (const [f, g] of [[t => [t, -e], 0], [t => [t, e], 0], [t => [-e, t], 0], [t => [e, t], 0]]) for (let i = 0; i < m; i++) { const p = f(-1 + 2 * i / m), q = f(-1 + 2 * (i + 1) / m); push(o.map(p[0], p[1], z), o.map(q[0], q[1], z), 0); } });
  const net = []; for (let i = -15; i <= 15; i++) for (let j = -15; j <= 15; j++) net.push([i * 1.9 + (rnd() - .5) * 2.0, (rnd() - .3) * 1.5 - Math.hypot(i, j) * .2, j * 1.9 + (rnd() - .5) * 2.0]);
  net.forEach((p, i) => { for (const o of [1, 31, 32, 30]) { const q = net[i + o]; if (q && Math.hypot(p[0] - q[0], p[2] - q[2]) < 4 && rnd() < .40) push(p, q, 1); } });
  const lp = new Float32Array(seg.length * 6), lo = new Float32Array(seg.length * 6), lk = new Float32Array(seg.length * 2), lr = new Float32Array(seg.length * 2);
  seg.forEach(([a, b, k], i) => { lp.set([...a, ...b], i * 6); lo.set([...a, ...a], i * 6); lk.set([k, k], i * 2); const r = rnd(); lr.set([r, r + 1], i * 2); });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aFrom', new THREE.BufferAttribute(lo, 3)); lg.setAttribute('aK', new THREE.BufferAttribute(lk, 1)); lg.setAttribute('aR', new THREE.BufferAttribute(lr, 1));
  const lines = new THREE.LineSegments(lg, mat(`
    attribute vec3 aFrom; attribute float aK,aR; uniform float uLine,uGround,uSolid; varying float vA;
    void main(){ float r=fract(aR), dist=length(aFrom.xz);
      float birth=aK<.5?(4.2-aFrom.y)/4.2*.36+r*.08:.10+dist/30.*.80+r*.10;
      float g=clamp((uLine-birth)/.13,0.,1.); vec3 p=mix(aFrom,position,g*g*(3.-2.*g));
      vA=g*(aK<.5?.9:.80*(.40+.6*r))*(aK<.5?1.:smoothstep(-2.,3.,dist+3.-uGround*.72));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, `
    uniform float uLineFade; varying float vA; void main(){gl_FragColor=vec4(vec3(1.02,1.02,.99),vA*uLineFade);}`, { transparent: true, depthWrite: false }));
  lines.frustumCulled = false; scene.add(lines);

  // Ground: baked height and light.
  const load = async (n) => {
    const [h, l] = await Promise.all([`assets/${n}-h.png`, `assets/${n}.webp`].map(u => new THREE.TextureLoader().loadAsync(u)));
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(h.image, 0, 0);
    l.anisotropy = 8; l.colorSpace = THREE.NoColorSpace; return { px: x.getImageData(0, 0, 512, 512).data, map: l };
  };
  const [hill, range] = await Promise.all([load('hill'), load('range')]);
  uni.uHill.value = hill.map; uni.uRange.value = range.map;
  const land = (px, L, lo, hi, n) => {
    const g = new THREE.PlaneGeometry(2 * L, 2 * L, n, n); g.rotateX(-HALF); const p = g.attributes.position;
    const s = (i, j) => { const k = (clamp(j, 0, 511) * 512 + clamp(i, 0, 511)) * 4; return px[k] * 256 + px[k + 1]; };
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L) / (2 * L) * 512 - .5, v = (p.getZ(i) + L) / (2 * L) * 512 - .5, a = Math.floor(u), b = Math.floor(v), f = u - a, q = v - b;
      p.setY(i, lo + (hi - lo) * ((s(a, b) * (1 - f) + s(a + 1, b) * f) * (1 - q) + (s(a, b + 1) * (1 - f) + s(a + 1, b + 1) * f) * q) / 65535); }
    return g;
  };
  const landV = `varying vec3 vW;varying vec2 vU;void main(){vW=position;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const reveal = `float r=length(vW.xz-vec2(.4,.6))+(fbm2(vW.xz*.32)-.5)*7.+(fbm2(vW.xz*1.6)-.5)*1.6; float gd=uGround-r; if(gd<0.) discard; float hot=smoothstep(2.2,0.,gd)*step(uGround,45.);`;
  scene.add(new THREE.Mesh(land(hill.px, 22, HILL[0], HILL[1], 360), mat(landV, `
    uniform sampler2D uHill; uniform float uGround,uOpen,uFogMix; varying vec3 vW; varying vec2 vU;
    void main(){ ${reveal}
      float l=texture2D(uHill,vU).r; l=.015+l*.90+(vn2(vW.xz*22.)-.5)*.045;
      float rr=length(vW.xz), near=smoothstep(2.35,3.5,rr); vec2 dr=vec2(${sd.toFixed(4)},${cd.toFixed(4)}); float al=dot(vW.xz,dr), ac=abs(dot(vW.xz,vec2(dr.y,-dr.x)));
      near=min(near,1.-smoothstep(1.75,1.05,ac)*smoothstep(4.4,3.5,al)*step(0.,al));
      l*=mix(.42,1.,near); l+=uOpen*.07*exp(-max(rr-2.4,0.)*1.0);
      float dist=length(cameraPosition-vW), f=1.-exp(-max(dist-19.,0.)*.018); f=max(f,smoothstep(17.,21.8,max(abs(vW.x),abs(vW.z))));
      f=max(f,smoothstep(-3.4,-7.,vW.y)*.75);
      l=mix(l,fogL(gl_FragCoord.xy/uRes),clamp(f+uFogMix,0.,1.)); l=mix(l,1.05,hot*hot); gl_FragColor=vec4(tint(l),1.); }`)));
  scene.add(new THREE.Mesh(land(range.px, 150, RANGE[0], RANGE[1], 300), mat(landV, `
    uniform sampler2D uRange; uniform float uGround,uFogMix; varying vec3 vW; varying vec2 vU;
    void main(){ float k=smoothstep(14.,44.,uGround);
      float l=texture2D(uRange,vU).r*.92+.05, dist=length(cameraPosition-vW);
      float f=1.-exp(-dist*.0092); f=max(f,smoothstep(6.,-9.,vW.y+(fbm2(vW.xz*.045+uTime*.02)-.5)*9.)*.94);
      l=mix(l,fogL(gl_FragCoord.xy/uRes)+.02,clamp(max(f,1.-k)+uFogMix,0.,1.)); gl_FragColor=vec4(tint(l),1.); }`)));

  // Pointer pushes bricks; two low-pass stages give them weight.
  const ray = new THREE.Raycaster(), ball = new THREE.Sphere(new THREE.Vector3(0, 1.6, 0), 3.0), hit = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3();
  const update = (S, dt, cam, ptr) => {
    let on = false; if (ptr.on && S.open > .5 && S.fall >= 1) { ray.setFromCamera(ptr, cam); on = !!ray.ray.intersectSphere(ball, hit); }
    const k1 = 1 - Math.exp(-dt * 7), k2 = 1 - Math.exp(-dt * 5), t = shared.uTime.value;
    meta.forEach((m, i) => {
      const near = on ? smooth(2.3, .3, m.c.distanceTo(hit)) : 0;
      m.a += (near - m.a) * k1; m.b += (m.a - m.b) * k2;
      const o = S.open * m.w * (.26 + .52 * m.r[0]) + m.b * (.45 + .3 * m.r[1]) * (m.row ? 1 : .35) + S.open * m.w * .025 * Math.sin(t * .8 + m.r[2] * 9);
      const d = m.tunnel ? .3 + (3 - m.tunnel) * .06 : 0, f = 1 - clamp((S.fall * 1.75 - (m.c.y / 4) * .62 - m.r[3] * .20 - d * .2) / .52), drop = f * f;
      p.copy(m.n).multiplyScalar(o * (m.tunnel ? .55 : 1)); if (m.tunnel) { p.x += sd * S.open * .16 * (m.tunnel - 1); p.z += cd * S.open * .16 * (m.tunnel - 1); }
      p.x += drop * ((m.r[0] - .5) * 3.2 + m.n.x * 1.2); p.z += drop * (m.r[1] - .5) * 3; p.y += drop * (2.6 + m.r[2] * 3.4) + o * .10;
      e.set((m.r[0] - .5) * (o * 1.1 + f * 3), (m.r[1] - .5) * (o * .9 + f * 3), (m.r[2] - .5) * (o * 1.3 + f * 3.4)); q.setFromEuler(e);
      uni.uQ.value[i].copy(q);
      uni.uP.value[i].set(p.x, p.y, p.z, Math.max(smooth(.02, .5, f), smooth(.5, 1, S.whiteTop) * smooth(2.9, 3.7, m.c.y + m.r[0] * .6) * 1.25, m.b * .35));
    });
    uni.uSolid.value = S.solid; uni.uOpen.value = S.open; uni.uGround.value = S.ground; uni.uLine.value = S.line; uni.uLineFade.value = S.lineFade; uni.uFogMix.value = S.fogMix; uni.uCore.value = S.fall >= 1 ? 6 : Math.max(0, (S.fall * 1.75 - .60) / .62 * 4);
    lines.visible = S.lineFade > 0;
  };
  return { scene, update };
}
export const HILL = [-6.329, 1.692], RANGE = [-11.31, 23.078];
