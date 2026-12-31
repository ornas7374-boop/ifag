import * as T from 'three';
import { makeBottle, POOL, CUTS } from './bottle.js';
import { SCORE, PLACE } from './score.js';
const G = window.gsap, D2R = Math.PI / 180, FOV = 42;
const eases = new Map(), E = (n) => { if (!n) return (t) => t; if (!eases.has(n)) eases.set(n, G.parseEase(n)); return eases.get(n); };
export const read = (K, p) => { if (p <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (p <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * E(b[2])((p - a[0]) / (b[0] - a[0])); } return K[K.length - 1][1]; };
const QUAD = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export function makeStage(canvas, small) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.autoClear = false;
  const U = { uBeam: { value: 0 }, uFoot: { value: new T.Vector3() }, uFloor: { value: 0 }, uGlow: { value: 0 }, uGlint: { value: 0 }, uSweep: { value: 0 }, uSweepOn: { value: 0 }, uSeam: { value: 0 }, uTime: { value: 0 } };
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 60), B = makeBottle(U); scene.add(B.root);
  const add = (o) => ({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...o });
  /* the pool of light: nothing of the floor itself is ever seen */
  const floor = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShaderMaterial(add({ uniforms: U, vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `precision highp float; varying vec3 w; ${POOL} uniform float uTime,uGlow;
    float ca(vec2 q){ float s=0.; for(int i=0;i<4;i++){ float f=float(i); q=mat2(.8,.6,-.6,.8)*q*1.45+vec2(.7,.3)*f; s+=pow(1.-abs(sin(q.x+1.7*sin(q.y*.8+f+uTime*.12))),7.)*(1.-f*.18); } return s; }
    void main(){ vec2 q=w.xz-uFoot.xz; float l=pool(w.xz), e=length(q*vec2(1./.60,1./.36)); float under=smoothstep(1.02,.62,e); vec2 far=q-vec2(.34,-.40); float c=ca(q*5.2)*exp(-dot(far,far)*2.4)*smoothstep(.75,1.15,e);
      vec3 k=WARM*l*.34*(1.-under*.72)+GOLD*(under*.42+c*.40+exp(-dot(far,far)*2.8)*.26)*(.5+uGlow*1.6); gl_FragColor=vec4(k*uBeam,1.); }` }))); scene.add(floor);
  /* the beam, seen in the air */
  const top = new T.Vector3(-1.2, 6, 1.5), CV = `varying vec3 vW,vC; varying float h; uniform vec3 A,D; void main(){ vec4 q=modelMatrix*vec4(position,1.); vW=q.xyz; h=uv.y; gl_Position=projectionMatrix*viewMatrix*q; }`;
  const beam = new T.Mesh(new T.CylinderGeometry(.16, 1.32, 6.6, 64, 1, true), new T.ShaderMaterial(add({ side: T.FrontSide, uniforms: { ...U, uA: { value: top }, uD: { value: new T.Vector3() } }, vertexShader: CV.replace('uniform vec3 A,D; ', ''), fragmentShader: `precision highp float; varying vec3 vW,vC; varying float h; uniform vec3 uA,uD; uniform float uBeam,uTime;
    void main(){ vec3 v=normalize(vW-cameraPosition), x=cross(v,uD); float gap=abs(dot(vW-uA,normalize(x))), along=dot(vW-uA,uD), rad=mix(.16,1.32,clamp(along/6.6,0.,1.)); float k=1.-clamp(gap/rad,0.,1.); k=k*k*(3.-2.*k);
      float smoke=.86+.14*sin(vW.x*3.1+uTime*.21+sin(vW.y*1.7-uTime*.17)*1.4); float a=.12*pow(clamp(h,0.,1.),.85)*k*smoke; gl_FragColor=vec4(vec3(.888,.791,.604)*a*uBeam*1.15,1.); }` }))); beam.renderOrder = 3; scene.add(beam);
  const px = { value: 1 };
  const motes = (() => { const n = 130, a = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { a[i * 3] = Math.random(); a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random(); s[i] = Math.random(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
    const m = new T.Points(g, new T.ShaderMaterial(add({ uniforms: { ...U, px, uA: { value: top }, uD: beam.material.uniforms.uD }, vertexShader: `attribute float s; uniform float uTime,px,uBeam; uniform vec3 uA,uD; varying float o; void main(){ float l=fract(position.y+uTime*.006*(.5+s)); float a=position.x*6.283+uTime*.05*(s-.5), r=sqrt(position.z)*mix(.2,1.05,l); vec3 u=normalize(cross(uD,vec3(0.,0.,1.))), w=cross(uD,u); vec3 p=uA+uD*l*6.+(u*cos(a)+w*sin(a))*r+vec3(sin(uTime*.2+s*20.),0.,cos(uTime*.17+s*30.))*.05; vec4 q=viewMatrix*vec4(p,1.); o=(.25+.75*s*s)*(1.-l*.7)*(.6+.4*sin(uTime*.7+s*40.))*uBeam*smoothstep(0.,.08,l); gl_Position=projectionMatrix*q; gl_PointSize=(1.+2.2*s*s)*px; }`, fragmentShader: 'varying float o; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.888,.791,.604)*o*.42*smoothstep(.5,.1,d),1.); }' }))); m.frustumCulled = false; m.renderOrder = 4; return m; })(); if (!small) scene.add(motes);
  /* the mist */
  const MU = { ...U, px, uRise: { value: 0 }, uSet: { value: 0 }, uFrom: { value: new T.Vector3() }, uWaist: { value: 0 }, uTall: { value: 2.5 } }, mist = (() => { const n = small ? 900 : 2200, a = new Float32Array(n * 4), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) a[i * 4 + k] = Math.random(); b[i * 3] = 0; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b, 3)); g.setAttribute('s', new T.BufferAttribute(a, 4));
    const m = new T.Points(g, new T.ShaderMaterial(add({ uniforms: MU, vertexShader: `attribute vec4 s; uniform float uTime,px,uRise,uSet,uWaist,uTall,uBeam; uniform vec3 uFrom; varying float o; varying vec3 k;
      vec3 curl(vec3 p){ return vec3(sin(p.y*2.3+uTime*.31)+cos(p.z*3.1-uTime*.23),sin(p.z*2.7+uTime*.27)+cos(p.x*2.1+uTime*.19),sin(p.x*2.9-uTime*.29)+cos(p.y*3.3+uTime*.21))*.5; }
      float g(float x){ return (x-.5)*abs(x-.5)*4.; }
      void main(){ float u=pow(s.x,.82), born=clamp((uRise*1.12-u)/.12,0.,1.), arm=3.9;
        float an=u*9.425+arm+uTime*.22, rad=mix(.05,.82,pow(u,.95)); vec3 p=uFrom+vec3(cos(an)*rad,u*uTall*mix(.55,1.,uRise),sin(an)*rad); float sp=mix(.012,.115,u); p+=vec3(g(s.y),g(s.z)*.8,g(fract(s.y*7.3+s.z)))*sp*1.7; p+=curl(p*1.3+s.w)*.11*u;
        float rn=s.x*6.283+uTime*(.10+.05*s.y), rr=1.02+g(s.z)*.15+.035*sin(uTime*.8+s.x*12.566); vec3 q=vec3(cos(rn)*rr,uWaist+g(s.y)*.075+.03*sin(rn*3.+uTime*.6),sin(rn)*rr); q+=curl(q*1.7)*.05;
        float t=smoothstep(0.,1.,clamp(uSet*1.45-s.w*.45,0.,1.)); vec3 w=mix(p,q,t); w.y-=sin(t*3.1416)*.18; vec4 e=viewMatrix*vec4(w,1.);
        float tw=.55+.45*sin(uTime*(1.2+s.y*2.4)+s.z*40.); o=1.35*born*tw*mix(mix(1.,.34,u),.62,t)*uBeam; k=mix(vec3(1.,.80,.46),vec3(.578,.305,.048)*1.5,s.y); gl_Position=projectionMatrix*e; gl_PointSize=mix(1.5,4.,s.z*s.z)*px*clamp(6./-e.z,.6,1.6); }`, fragmentShader: 'varying float o; varying vec3 k; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(k*o*(smoothstep(.5,.05,d)*.55+smoothstep(.22,.0,d)*.9),1.); }' }))); m.frustumCulled = false; m.renderOrder = 6; return m; })(); scene.add(mist);
  /* glow, tone and grain */
  const RT = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o }), main = RT({ depthBuffer: true, samples: 4 }), mips = [0, 1, 2, 3, 4].map(() => RT()), ups = [0, 1, 2, 3].map(() => RT());
  const q = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; qs.add(q);
  const pass = (f, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: QUAD, fragmentShader: 'precision highp float; varying vec2 v; ' + f });
  const down = pass('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 g(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(12.)); return mix(c,c*smoothstep(.55,1.5,max(c.r,max(c.g,c.b))),first); } void main(){ gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625,1.); }', { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } });
  const up = pass('uniform sampler2D t,b; uniform vec2 px; vec3 g(vec2 o){ return texture2D(t,v+o*px).rgb; } void main(){ vec3 c=g(vec2(0.))*.25+(g(vec2(1.,0.))+g(vec2(-1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*.125+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.0625; gl_FragColor=vec4(texture2D(b,v).rgb+c*.85,1.); }', { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } });
  const out = pass(`uniform sampler2D t,b; uniform float uTime; vec3 tone(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract(p.x*p.y); }
    void main(){ vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.11; c=tone(c*1.02); c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); c=max(c,vec3(0.))*.9608+vec3(.0392,.0392,.0431); float n=h(gl_FragCoord.xy*.0137+fract(uTime*7.13))-.5; float l=dot(c,vec3(.3,.6,.1)); c+=n*.08*(.22+.78*smoothstep(.0,.35,l)*(1.-l)); gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, uTime: U.uTime });
  const blit = (m, to) => { q.material = m; r.setRenderTarget(to); r.render(qs, qc); };
  let W = 1, H = 1, tall = false; const at = new T.Vector3(), dir = new T.Vector3();
  const S = { r, spin: 0, scale: 1, bounds: { slabs: [0, 0, 0], dpr: 1 }, resize(w, h, dpr) { W = Math.round(w * dpr); H = Math.round(h * dpr); tall = w <= 900 && h > w * 1.05; r.setPixelRatio(1); r.setSize(W, H, false); px.value = dpr * Math.min(1.25, Math.max(.8, h / 900)); main.setSize(W, H); mips.forEach((m, i) => m.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); ups.forEach((m, i) => m.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); cam.aspect = W / H; S.bounds.dpr = dpr; S.tall = tall; },
    draw(p, time, light) {
      const V = {}; for (const k in SCORE) V[k] = read(SCORE[k], p); const L = tall ? PLACE.phone : PLACE.wide, sx = read(L.x, p), sy = read(L.y, p), k = read(L.k, p);
      U.uTime.value = time; U.uBeam.value = light * V.beam; U.uGlow.value = V.glow; U.uGlint.value = V.glint; U.uSweep.value = V.sweep; U.uSweepOn.value = read([[0, 0], [39, 0], [41, 1], [48, 1], [51, 0]], p); U.uSeam.value = V.seam;
      const fall = V.part * 1.02; U.uFloor.value = -fall; floor.position.y = -fall + .001; B.root.rotation.y = (V.yaw + S.spin) * D2R; B.root.scale.setScalar(S.scale);
      const parted = V.part > .0008; B.whole.visible = !parted; B.parts.forEach((g, i) => { g.visible = parted; const u = V.part / .55, b = V.bob * Math.sin(time * (.9 + i * .17) + i * 2.1); g.position.set(0, g.userData.c + (i - 1) * V.part + b, 0); g.rotation.set(0, u * (i - 1) * 9 * D2R + V.bob * 1.6 * Math.sin(time * .5 + i), (i === 2 ? 6 : i === 0 ? -4 : 0) * D2R * u); });
      const topG = B.parts[2]; B.neck.position.set(0, 1.5, 0); B.neck.rotation.set(0, 0, 0); if (parted) { at.set(0, 1.5 - topG.userData.c, 0).applyEuler(topG.rotation).add(topG.position); B.neck.position.copy(at); B.neck.rotation.copy(topG.rotation); }
      B.cap.position.copy(B.neck.position); at.set(0, .12 + .25, 0).applyEuler(B.neck.rotation); B.cap.position.add(at); B.cap.rotation.copy(B.neck.rotation); const c = V.cap; B.cap.position.y += .5 * c - Math.sin(Math.min(1, Math.max(0, c)) * Math.PI) * -.03; B.cap.position.x += .50 * Math.max(0, c - .35) / .65; B.cap.rotation.z -= 25 * D2R * c; B.cap.rotation.y += 25 * D2R * c;
      MU.uRise.value = V.rise; MU.uSet.value = V.settle; MU.uFrom.value.set(0, 1.79 * S.scale, 0); MU.uWaist.value = .72 * S.scale; mist.visible = V.rise > .001; MU.uTall.value = tall ? 1.7 : 1.62;
      /* camera: distance, height and tilt from the table, then a lens shift puts the bottle where the page wants it */
      const mid = 1.06, a = V.orbit * D2R, z = V.z / k, base = 1.2; cam.position.set(Math.sin(a) * z, base, Math.cos(a) * z); const t = V.tilt * D2R * .55; cam.lookAt(0, base + Math.tan(t) * z, 0);
      const hgt = 2 * Math.tan(FOV / 2 * D2R) * z, cy = .5 - (mid - base) / hgt; cam.setViewOffset(W, H, (.5 - sx) * W, (cy - sy) * H, W, H); cam.updateMatrixWorld();
      const foot = at.set(0, .9, 0); dir.copy(foot).sub(top).normalize(); beam.material.uniforms.uD.value.copy(dir); beam.position.copy(top).addScaledVector(dir, 3.3); beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir);
      S.bounds.slabs = B.parts.map((g) => { at.copy(g.position).multiplyScalar(S.scale).project(cam); return .5 - at.y / 2; });
      r.setRenderTarget(main); r.setClearColor(0, 1); r.clear(); r.render(scene, cam);
      let src = main; mips.forEach((m, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; blit(down, m); src = m; });
      for (let i = 3; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.b.value = mips[i].texture; up.uniforms.px.value.set(1.2 / src.width, 1.2 / src.height); blit(up, ups[i]); src = ups[i]; }
      out.uniforms.t.value = main.texture; out.uniforms.b.value = ups[0].texture; blit(out, null);
    },
    ready: () => r.compileAsync(scene, cam) };
  void CUTS; return S;
}
