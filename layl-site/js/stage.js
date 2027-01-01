import * as T from 'three';
import { makeBottle, H, TALL } from './bottle.js';
import { makeCity } from './city.js';
import { SCORE, PLACE, BACK } from './score.js';
const G = window.gsap, D2R = Math.PI / 180, FOV = 35, Q = .25;   // Q: units of the brief to units here
const eases = new Map(), E = (n) => { if (!n) return (t) => t; if (!eases.has(n)) eases.set(n, G.parseEase(n)); return eases.get(n); };
export const read = (K, p) => { if (p <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (p <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * E(b[2])((p - a[0]) / (b[0] - a[0])); } return K[K.length - 1][1]; };
const clamp = (v) => Math.max(0, Math.min(1, v)), QUAD = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export function makeStage(canvas, small) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.autoClear = false;
  const val = (v) => ({ value: v }), U = { uTime: val(0), uRip: val(.03), uRim: val(0), uCity: val(0), uWave: val(0), uTrace: val(0), uStreak: val(0), uPx: val(1), uCityT: val(null), uCityM: val(new T.Matrix4()) };
  const back = new T.Scene(), front = new T.Scene(), town = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .05, 600), eye = new T.PerspectiveCamera(50, 1, 1, 600);
  const B = Array.from({ length: 5 }, () => makeBottle(U)); B.forEach((b) => back.add(b.root)); const city = makeCity(U, small); town.add(city); city.rotation.y = 16 * D2R;
  /* the shelf: black lacquer. It answers with the lamp's pool, and with a soft picture of every lit bottle */
  const SU = { ...U, B: val(Array.from({ length: 5 }, () => new T.Vector4())), Gl: val([0, 0, 0, 0, 0]), uSpot: val(new T.Vector2()) };
  const shelf = new T.Mesh(new T.BoxGeometry(15, .3, 2), new T.ShaderMaterial({ uniforms: SU, vertexShader: 'varying vec3 w,n; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; n=normal; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `precision highp float; varying vec3 w,n; uniform vec4 B[5]; uniform float Gl[5]; uniform vec2 uSpot; uniform float uCity,uTime;
    const vec3 WARM=vec3(1.,.72,.42);
    void main(){ vec3 v=normalize(w-cameraPosition), r=reflect(v,n); float F=.045+.955*pow(1.-max(0.,-dot(v,n)),5.); vec3 c=vec3(0.); bool top=n.y>.5;
      float q=(w.x-uSpot.x); float pool=exp(-(q*q+w.z*w.z*1.2)*.85); c+=WARM*uSpot.y*pool*(top?.075:.020*exp((w.y)*6.));
      for(int i=0;i<5;i++){ vec4 b=B[i]; float dx=w.x-b.x, up=exp(-b.z*2.2); vec3 amber=vec3(1.,.40,.07);
        if(top){ c+=amber*(b.w*.10+Gl[i]*.13)*exp(-(dx*dx*2.6+pow(max(0.,abs(w.z-b.y)-.30),2.)*7.))*up; if(abs(r.z)>1e-3){ float t=(b.y-w.z)/r.z; if(t>0.){ vec2 h=vec2(w.x+r.x*t-b.x, w.y+r.y*t-b.z); float s=.06+t*.34; float m=smoothstep(.62+s,.62-s,abs(h.x))*smoothstep(-s,s,h.y)*smoothstep(1.05+s,1.05-s,h.y); c+=amber*m*(b.w*.30+Gl[i]*.34)*(F*1.5+.03); m=smoothstep(.17+s,.17-s,abs(h.x))*smoothstep(1.5-s,1.5+s,h.y)*smoothstep(2.2+s,2.2-s,h.y); c+=WARM*m*b.w*.10*F; } } }
        else if(abs(n.z)>.5) c+=amber*(b.w*.05+Gl[i]*.09)*exp(-dx*dx*2.)*exp(w.y*7.)*up; }
      c+=vec3(.010,.0052,.0020)*uCity*F*3.*(top?1.:0.); gl_FragColor=vec4(c,1.); }` })); shelf.position.set(0, -.15, 0); back.add(shelf);
  /* the lamp's beam in the air */
  const LY = 5.2, beam = new T.Mesh(new T.CylinderGeometry(.10, 1.05, LY, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: SU, vertexShader: 'varying vec3 w; varying float h; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; h=uv.y; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `precision highp float; varying vec3 w; varying float h; uniform vec2 uSpot; uniform float uTime; void main(){ vec3 A=vec3(uSpot.x,${LY.toFixed(1)},0.), D=vec3(0.,-1.,0.), v=normalize(w-cameraPosition), x=cross(v,D); float gap=abs(dot(w-A,normalize(x))), rad=mix(.10,1.05,clamp(-(w.y-A.y)/${LY.toFixed(1)},0.,1.)), k=1.-clamp(gap/rad,0.,1.); k=k*k*(3.-2.*k); float smoke=.85+.15*sin(w.x*4.+uTime*.2+sin(w.y*2.-uTime*.16)*1.4); gl_FragColor=vec4(vec3(1.,.72,.42)*.105*pow(h,.7)*k*smoke*uSpot.y,1.); }` })); beam.position.y = LY / 2; beam.renderOrder = 5; back.add(beam);
  /* lens blur, glow, tone, grain */
  const RT = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o }), far = RT({ depthBuffer: true, samples: 4 }), main = RT({ depthBuffer: true, samples: 4 }), view = RT({ depthBuffer: true, samples: small ? 0 : 4 }), mips = [0, 1, 2, 3, 4].map(() => RT()), ups = [0, 1, 2, 3].map(() => RT()); U.uCityT.value = view.texture;
  const q = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; qs.add(q);
  const pass = (f, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: QUAD, fragmentShader: 'precision highp float; varying vec2 v; ' + f });
  const down = pass('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 g(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(12.)); return mix(c,c*smoothstep(.55,1.5,max(c.r,max(c.g,c.b))),first); } void main(){ gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625,1.); }', { t: val(null), px: val(new T.Vector2()), first: val(0) });
  const up = pass('uniform sampler2D t,b; uniform vec2 px; vec3 g(vec2 o){ return texture2D(t,v+o*px).rgb; } void main(){ vec3 c=g(vec2(0.))*.25+(g(vec2(1.,0.))+g(vec2(-1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*.125+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.0625; gl_FragColor=vec4(texture2D(b,v).rgb+c*.85,1.); }', { t: val(null), b: val(null), px: val(new T.Vector2()) });
  const lens = pass('uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); float n=0.; if(k<.01){ gl_FragColor=texture2D(t,v); return; } for(int i=0;i<40;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.5)/40.); vec3 s=texture2D(t,v+vec2(cos(a),sin(a))*r*px*k).rgb; float w=1.+min(4.,max(s.r,s.g))*2.; c+=s*w; n+=w; } gl_FragColor=vec4(c/n,1.); }', { t: val(null), px: val(new T.Vector2()), k: val(0) });
  const out = pass(`uniform sampler2D t,b; uniform float uTime; vec3 tone(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract(p.x*p.y); }
    void main(){ vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.10; c=tone(c*1.02); c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); vec2 e=(v-.5)*2.; float vg=smoothstep(.75,1.75,dot(e,e)); c=max(c,vec3(0.))*(1.-vg*.35)+mix(vec3(.0392,.0353,.0314),vec3(.0196,.0157,.0157),vg); c+=(h(gl_FragCoord.xy*.0137+fract(uTime*7.13))-.5)*.04; gl_FragColor=vec4(c,1.); }`, { t: val(null), b: val(null), uTime: U.uTime });
  const blit = (m, to) => { q.material = m; r.setRenderTarget(to); r.render(qs, qc); };
  let W = 1, Ht = 1, tall = false; const a = new T.Vector3(), LIFT = 7.6 * Q, NEAR = 5.5 * Q;
  const S = { r, pick: 2, w: [0, 0, 1, 0, 0], nudge: 0, boxes: [], tall: false,
    resize(w, h, dpr) { W = Math.round(w * dpr); Ht = Math.round(h * dpr); tall = S.tall = w <= 900 && h > w * 1.05; r.setPixelRatio(1); r.setSize(W, Ht, false); far.setSize(W, Ht); main.setSize(W, Ht); const s = Math.min(1.35, 2300 / Math.max(W, Ht)); view.setSize(Math.round(Math.max(W, Ht * .9) * s), Math.round(Ht * s)); mips.forEach((m, i) => m.setSize(Math.max(2, W >> (i + 1)), Math.max(2, Ht >> (i + 1)))); ups.forEach((m, i) => m.setSize(Math.max(2, W >> (i + 1)), Math.max(2, Ht >> (i + 1)))); cam.aspect = W / Ht; eye.aspect = view.width / view.height; S.px = Ht / 900; },
    draw(p, time) {
      const V = {}; for (const k in SCORE) V[k] = read(SCORE[k], p); const L = tall ? PLACE.tall : PLACE.wide, k = read(L.k, p) * (tall ? 1 + (Math.max(1, Math.min(1.6, cam.aspect / .462)) - 1) * V.row : 1), end = clamp((p - 78) / 4);
      U.uTime.value = time; U.uRip.value = V.ripple; U.uCity.value = V.city; U.uWave.value = V.wave; U.uTrace.value = V.trace; U.uStreak.value = V.streak;
      /* the row, right to left */
      const mine = S.pick; let sx = 0; B.forEach((b, i) => {
        const j = 2 - i, order = [1, 0, 0, 2, 3][i], home = p < BACK.from ? V.spread : 2.6 + (1 - 2.6) * E('power3.inOut')(clamp((p - BACK.from - order * BACK.each) / BACK.len)), x = j * V.gap * Q * (j ? home : 1), w = S.w[i] * end + (i === 2 ? 1 - end : 0), up = w * V.lift, hero = i === 2;
        b.root.position.set(x, up * LIFT, up * NEAR); const sway = .5 * Math.sin(time * .8976 + i * 1.7) * (p > 30 && p < 90 ? 0 : 1);
        b.root.rotation.y = ((hero && end < 1 ? V.yaw : hero ? V.yaw : 0) + sway + (i - 2) * 7 * (1 - w)) * D2R; sx += x * w; b.root.visible = hero || i === mine || !(p > 47 && p < BACK.from - .5); b.w = w; b.x = x; });
      const spot = end > 0 ? sx : V.spot * Q; SU.uSpot.value.set(spot + S.nudge * Q, V.beam * (1 - end * .35)); beam.position.x = SU.uSpot.value.x;
      B.forEach((b, i) => { const g = Math.exp(-Math.pow((b.x - spot - S.nudge * Q) / 1.15, 2)), seen = clamp((p - 3 - (18 - b.x / Q) / 36 * 9) * .7) * .17, rowed = V.beam * (i === 2 ? 1 : V.row) * Math.max(g, seen), last = V.beam * V.row ** .5 * (.24 + .76 * b.w), lit = rowed + (last - rowed) * end;
        b.own.uBeam.value = lit; b.own.uGlow.value = V.glow * (i === 2 || end > 0 ? b.w : 0) + .05 * lit; b.own.uFoot.value.set(b.x, 0); SU.B.value[i].set(b.x, b.root.position.z, b.root.position.y, b.root.visible ? lit : 0); SU.Gl.value[i] = b.root.visible ? V.glow * b.w * (end > 0 || i === 2 ? 1 : 0) : 0; });
      B.forEach((b, i) => { const to = i === mine ? front : back; if (b.root.parent !== to) to.add(b.root); });
      /* camera: always level, then the lens shifts so that the bottle sits where the page wants it */
      const R = V.r * Q / k, az = V.az * D2R, y = V.h * Q; cam.position.set(Math.sin(az) * R, y, Math.cos(az) * R); cam.fov = 2 * Math.atan(Math.tan(FOV / 2 * D2R) / read(L.f, p)) / D2R; cam.clearViewOffset(); cam.lookAt(0, y, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      a.set(0, TALL / 2, 0).project(cam); cam.setViewOffset(W, Ht, ((a.x + 1) / 2 - read(L.x, p)) * W, ((1 - a.y) / 2 - read(L.y, p)) * Ht, W, Ht);
      S.boxes = B.map((b) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, z] of [[-.65, 0], [.65, 0], [0, .42], [0, -.42]]) for (const h of [0, TALL]) { a.set(b.root.position.x + x, b.root.position.y + h, b.root.position.z + z).project(cam); x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); y0 = Math.min(y0, -a.y); y1 = Math.max(y1, -a.y); } return [(x0 + 1) / 2, (y0 + 1) / 2, (x1 + 1) / 2, (y1 + 1) / 2]; });
      if (V.city > .001) { eye.position.copy(cam.position); eye.quaternion.copy(cam.quaternion); eye.fov = Math.max(50, Math.min(78, cam.fov + 12)); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); U.uCityM.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse); U.uPx.value = view.height / 900 * 1.05; r.setRenderTarget(view); r.setClearColor(0, 1); r.clear(); r.render(town, eye); }
      U.uPx.value = Ht / 900 * Math.max(.8, 35 / cam.fov); r.setRenderTarget(far); r.setClearColor(0, 1); r.clear(); if (V.city > .001) { r.render(town, cam); r.clearDepth(); } r.render(back, cam);
      lens.uniforms.t.value = far.texture; lens.uniforms.k.value = V.blur; lens.uniforms.px.value.set(.012 * Ht / W, .012); r.setRenderTarget(main); r.clear(); blit(lens, main); r.render(front, cam);
      let src = main; mips.forEach((m, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; blit(down, m); src = m; });
      for (let i = 3; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.b.value = mips[i].texture; up.uniforms.px.value.set(1.2 / src.width, 1.2 / src.height); blit(up, ups[i]); src = ups[i]; }
      out.uniforms.t.value = main.texture; out.uniforms.b.value = ups[0].texture; blit(out, null);
    },
    ready: async () => { await Promise.all([r.compileAsync(back, cam), r.compileAsync(town, eye)]); } };
  void H; return S;
}
