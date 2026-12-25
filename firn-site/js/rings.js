import * as THREE from 'three';
import { NOISE, FOG, BUMP } from './glsl.js';
import { bricks, sculpt, rand, clamp, smooth } from './geo.js';

const TAU = Math.PI * 2;
/* Rings hang above the plinth on one axis: y, radius, width, height, arc spans, spin */
const RINGS = [
  { y: 17.0, r: 3.10, w: .74, h: .86, spin: .10, gl: 1, arcs: [[.02, .98], [1.02, 2.02], [2.06, 3.12], [3.16, 3.95], [3.99, 5.10], [5.14, 6.24]] },
  { y: 18.9, r: 1.45, w: .42, h: .70, spin: -.35, gl: 0, arcs: [[.35, .95], [1.20, 1.55], [2.35, 5.05], [5.35, 5.72]] },
  { y: 18.3, r: .82, w: .30, h: .52, spin: .6, gl: 0, arcs: [[.1, 1.1], [1.5, 1.8], [2.3, 4.4], [5.0, 5.4]] },
  { y: 7.8, r: 1.95, w: .44, h: .56, spin: -.15, gl: 1, arcs: [[.02, 1.20], [1.25, 2.50], [2.54, 3.70], [3.75, 5.0], [5.04, 6.24]] },
  { y: 8.3, r: 1.05, w: .20, h: .34, spin: .45, gl: 0, arcs: [[.2, .75], [.95, 1.5], [1.75, 2.3], [2.6, 4.3], [4.7, 5.2], [5.5, 5.8]] },
  { y: 3.6, r: 1.12, w: .24, h: .26, spin: .1, gl: 1, arcs: [[0, 2.06], [2.08, 4.16], [4.18, 6.27]] },
];
export const FOX = new THREE.Vector3(0, 1.42, 0);

export function makeRings(shared) {
  const scene = new THREE.Scene(), rnd = rand(3);
  const uni = { ...shared, uForm: { value: 0 }, uBurst: { value: 0 }, uHalo: { value: 0 }, uPx: { value: 1 }, uVeil: { value: 0 }, uCloud: { value: 1 } };
  const mat = (vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...uni, ...(o.u || {}) }, vertexShader, fragmentShader: NOISE + FOG + BUMP + fragmentShader, side: o.side ?? THREE.FrontSide, transparent: !!o.t, depthWrite: !o.t });
  const groups = RINGS.map((R) => {
    const { geometry } = bricks(R.arcs.map(([a, b]) => ({ size: [(b - a) * R.r, R.h, R.w], r: .07, seg: [Math.ceil((b - a) * 20), 4, 4], map: (u, v, z) => { const th = a + (b - a) * (.5 + u * .5), q = R.r + z * R.w / 2; return [Math.sin(th) * q, v * R.h / 2, Math.cos(th) * q]; } })));
    const m = new THREE.Mesh(geometry, mat(`attribute vec3 aLoc; varying vec3 vO,vW,vN,vL; void main(){vO=position;vL=aLoc;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, `
      uniform float uGlow,uShow; varying vec3 vO,vW,vN,vL;
      void main(){ vec3 N=bump(normalize(vN),vO,5.,.20), V=normalize(cameraPosition-vW);
        float l=.13+.42*max(dot(N,normalize(vec3(-.45,.55,.70))),0.)+.12*(N.y*.5+.5)+.10*fbm(vO*3.);
        l*=mix(.74,1.,smoothstep(1.,.55,max(abs(vL.y),abs(vL.z)))); l+=pow(1.-max(dot(N,V),0.),3.)*.16;
        float inn=smoothstep(.9,-1.05,vL.z), end=smoothstep(.90,1.,abs(vL.x));
        float gl=uGlow*pow(max(inn,0.),1.25)*(.72+.5*fbm(vO*1.6)); l=mix(l,1.08,clamp(gl,0.,1.));
        float d=length(cameraPosition-vW), f=max(smoothstep(17.6,21.,d),1.-exp(-max(d-4.,0.)*.022)); f=max(f,1.-uShow); if(f>.995) discard;
        l=mix(l,fogL(gl_FragCoord.xy/uRes),f); gl_FragColor=vec4(tint(l)*mix(vec3(1.),vec3(.90,1.0,1.06),clamp(gl*1.4,0.,1.)*(1.-smoothstep(.8,1.1,l))),1.); }`, { u: { uGlow: { value: 0 }, uShow: { value: 1 } } }));
    m.position.y = R.y; m.frustumCulled = false; scene.add(m); return m;
  });

  // Plinth
  const disc = [[5.9, 0, .34], [2.02, .16, .18]].map(([r, y, h]) => {
    const g = new THREE.LatheGeometry([[0.001, y], [r - .06, y], [r - .015, y - .02], [r, y - .07], [r, y - h], [r + .9, y - h - .02], [r === 5.9 ? 46 : r, y - h - .02]].map(p => new THREE.Vector2(...p)).reverse(), 160);
    const m = new THREE.Mesh(g, mat(`varying vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `
      varying vec3 vW,vN; float ln(float r,float a,float w){return smoothstep(w,0.,abs(r-a));}
      void main(){ float r=length(vW.xz), a=atan(vW.x,vW.z); vec3 N=normalize(vN); float w=fwidth(r)*1.1+.006;
        float l=.44+.17*fbm(vec3(vW.xz*1.4,1.))+(vn2(vW.xz*42.)-.5)*.045-.10*smoothstep(1.2,5.5,r);
        l=mix(l*.62,l,smoothstep(.2,.9,N.y));
        l-=.13*(ln(r,2.75,.05+w)+ln(r,3.62,.03+w)+ln(r,1.42,.012+w)); l+=.10*(ln(r,2.82,.03+w)+ln(r,3.67,.02+w));
        l+=.85*(ln(r,4.62,.045+w)+.30*exp(-abs(r-4.62)*3.))*smoothstep(-1.2,.3,sin(a*2.+.9));
        l+=.65*ln(r,2.06,.012+w)*smoothstep(-.8,.8,sin(a-.9)); l+=.35*ln(r,5.93,.03+w);
        l*=1.-.62*exp(-dot(vW.xz,vW.xz)*2.4)*smoothstep(.0,.6,uForm);
        float d=length(cameraPosition-vW), f=1.-exp(-max(d-6.,0.)*.055); f=max(max(f,smoothstep(5.8,13.,r)),uVeil);
        l=mix(l,fogL(gl_FragCoord.xy/uRes),f); gl_FragColor=vec4(tint(l),1.); }`.replace('varying vec3 vW,vN; float', 'uniform float uForm,uVeil; varying vec3 vW,vN; float')));
    scene.add(m); return m;
  });

  // The figure
  const fg = sculpt('fox'), fox = new THREE.Group(); fox.position.copy(FOX); scene.add(fox);
  const LAND = `float land(float y,float r){return clamp((uForm*1.75-(1.16-y)/2.32*.72-r*.26)/.34,0.,1.);}`;
  const body = new THREE.Mesh(fg, mat(`attribute vec2 aBake; varying vec3 vO,vN,vW; varying float vB; void main(){vO=position;vB=aBake.x;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, `
    uniform float uForm; varying vec3 vO,vN,vW; varying float vB; ${LAND}
    void main(){ float g=land(vO.y,vn(vO*9.)*.6+h13(floor(vO*62.))*.4); if(g<.80) discard;
      vec3 N=bump(normalize(vN),vO,26.,.34), V=normalize(cameraPosition-vW);
      float key=dot(N,normalize(vec3(.35,.85,.40)))*.5+.5, l=.17+.56*key*key*key+.13*max(dot(N,normalize(vec3(-.85,.15,.25))),0.);
      l*=mix(.50,1.10,smoothstep(.10,.95,vB)); l+=pow(1.-max(dot(N,V),0.),3.)*.20*vB;
      l+=(h13(floor(vO*105.))-.5)*.085+smoothstep(.80,.96,vn(vO*58.))*.16*smoothstep(-.2,.9,N.y);
      l=mix(l,1.05,smoothstep(1.,.80,g)*.6); float d=length(cameraPosition-vW); l=mix(l,fogL(gl_FragCoord.xy/uRes),1.-exp(-max(d-7.,0.)*.05));
      gl_FragColor=vec4(tint(l),1.); }`)); fox.add(body);
  const N = 26000, src = fg.attributes.position, ix = fg.index, P = new Float32Array(N * 3), Q = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const f = Math.floor(rnd() * ix.count / 3) * 3; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    for (let a = 0; a < 3; a++) P[i * 3 + a] = src.array[ix.array[f] * 3 + a] * (1 - u - v) + src.array[ix.array[f + 1] * 3 + a] * u + src.array[ix.array[f + 2] * 3 + a] * v;
    Q.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(Q, 4));
  const dust = new THREE.Points(pg, mat(`attribute vec4 aS; uniform float uForm,uPx,uTime,uBurst,uCloud; varying float vL,vA; ${LAND}
    void main(){ float g=land(position.y,aS.x), e=g*g*(3.-2.*g);
      float th=aS.y*6.283+uTime*.35+aS.x*2., ph=acos(2.*aS.z-1.), R=pow(fract(aS.w*7.3+aS.x),.7)*(.80+.22*sin(th*3.+uTime*.5)*sin(ph*2.+uTime*.4));
      vec3 c=vec3(sin(ph)*cos(th)*R*1.0,cos(ph)*R*1.15+.25,sin(ph)*sin(th)*R);
      c.x+=.22*sin(c.y*3.+uTime*.7); c.z+=.18*cos(c.y*2.6+uTime*.5); c*=uCloud;
      vec3 p=mix(c,position,e); float sw=sin(e*3.1416); p.x+=sw*.55*sin(position.y*4.+aS.y*3.); p.z+=sw*.45*cos(position.y*3.+aS.z*3.); p.y+=sw*(aS.w-.4)*.5;
      p+=normalize(position+.001)*uBurst*(.4+1.3*aS.x);
      vL=mix(.80+.22*aS.y,.62,smoothstep(.75,1.,g)); vA=(1.-smoothstep(.93,1.,g)*(1.-uBurst))*(.30+.45*aS.z);
      vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uPx*(.010+.017*aS.w*aS.w)/-m.z; vA*=smoothstep(26.,14.,-m.z)*clamp(gl_PointSize,.25,1.); gl_PointSize=max(gl_PointSize,1.); }`, `
    varying float vL,vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||vA<.01) discard; gl_FragColor=vec4(tint(vL),vA*smoothstep(.5,.25,d)); }`, { t: 1 }));
  dust.frustumCulled = false; fox.add(dust);

  // Ring light overhead, soft enough to read as lit fog
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(Math.PI / 2), mat(`varying vec2 vU;void main(){vU=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `
    uniform float uHalo; varying vec2 vU; void main(){ float r=length(vU); float a=exp(-pow(abs(r-1.18)/.13,2.))*.9+exp(-abs(r-1.18)*3.6)*.34; gl_FragColor=vec4(vec3(1.06,1.1,1.1),a*uHalo*smoothstep(4.4,3.,r)); }`, { t: 1, side: THREE.DoubleSide }));
  halo.position.y = 3.16; scene.add(halo);

  const update = (S, dt, cam) => {
    const t = shared.uTime.value; uni.uForm.value = S.form * (1 - S.burst); uni.uHalo.value = S.halo; uni.uBurst.value = 0;
    groups.forEach((g, i) => { const R = RINGS[i], d = cam.position.y - R.y; g.rotation.y = R.spin * (t * .25 + S.fall2 * 2.2); g.visible = d > (R.gl ? -.4 : 1.6) && d < 21.5; const flat = smooth(10.75, 9.6, S.t); g.rotation.x = ([-.42, .98, -.80][i] || 0) * flat; g.material.uniforms.uShow.value = i < 5 ? 1 : smooth(11.42, 11.62, S.t) * smooth(12.08, 11.93, S.t); if (i === 5 && !g.material.uniforms.uShow.value) g.visible = false; g.material.uniforms.uGlow.value = (R.gl ? 1 : .0) * (i ? smooth(17, 13, d) : smooth(14.2, 12.4, d)); });
    fox.rotation.y = S.turn + S.drag; fox.position.y = FOX.y + Math.sin(t * .9) * .035;
    uni.uVeil.value = 1 - S.disc; uni.uCloud.value = S.cloud; body.visible = S.form > .05; disc.forEach(m => { m.visible = S.disc > 0; });
  };
  return { scene, update, uni };
}
