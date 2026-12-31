/* The bottle: convex solids made from planes. The same planes make the mesh and are handed to the shader, which follows each ray through the crystal. */
import * as T from 'three';
export const H = 1.5, CUTS = [0, .55, 1.05, 1.5], FILL = H * .82;
const SIDE = [[.28, .31], [.46, .2], [.55, 0], [.46, -.2], [.28, -.31], [-.28, -.31], [-.46, -.2], [-.55, 0], [-.46, .2], [-.28, .31]];
const v3 = (x, y, z) => new T.Vector3(x, y, z);
/* side planes of a prism, with a flat of `cham` cut on every upright edge */
function walls(pts, cham) {
  const n = pts.length, N = [], out = [];
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; let q = v3(b[1] - a[1], 0, a[0] - b[0]).normalize(); if (q.x * a[0] + q.z * a[1] < 0) q.negate(); N.push(q); out.push({ n: q, w: q.x * a[0] + q.z * a[1], e: 0 }); }
  for (let i = 0; i < n; i++) { const a = N[(i + n - 1) % n], b = N[i], m = a.clone().add(b).normalize(), half = Math.acos(Math.min(1, a.dot(b))) / 2, p = pts[i]; out.push({ n: m, w: m.x * p[0] + m.z * p[1] - cham / 2 * Math.tan(half), e: 1 }); }
  return { all: out, main: out.slice(0, n) };
}
/* a sloped cut around the top (+1) or the bottom (-1): `deg` from level, starting `drop` below the end */
const slope = (W, y, s, deg, drop) => W.main.map((p) => { const a = deg * Math.PI / 180, n = v3(p.n.x * Math.sin(a), s * Math.cos(a), p.n.z * Math.sin(a)); return { n, w: Math.sin(a) * p.w + Math.cos(a) * s * (y - s * drop), e: .6 }; });
const flat = (y, s, e = 0) => ({ n: v3(0, s, 0), w: s * y, e });
/* corners = every meeting point of three planes that lies inside all the others */
export function solid(P) {
  const pos = [], nor = [], edge = [], pts = P.map(() => []), A = v3(), B = v3(), C = v3();
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
    const d = P[i].n.dot(A.crossVectors(P[j].n, P[k].n)); if (Math.abs(d) < 1e-5) continue;
    const p = A.multiplyScalar(P[i].w).add(B.crossVectors(P[k].n, P[i].n).multiplyScalar(P[j].w)).add(C.crossVectors(P[i].n, P[j].n).multiplyScalar(P[k].w)).divideScalar(d).clone();
    if (P.every((q) => q.n.dot(p) <= q.w + 1e-5)) for (const m of [i, j, k]) if (!pts[m].some((q) => q.distanceTo(p) < 1e-4)) pts[m].push(p);
  }
  P.forEach((q, m) => { const L = pts[m]; if (L.length < 3) return; const c = L.reduce((s, p) => s.add(p), v3()).divideScalar(L.length), u = L[0].clone().sub(c).normalize(), w = q.n.clone().cross(u); L.sort((a, b) => Math.atan2(a.clone().sub(c).dot(w), a.clone().sub(c).dot(u)) - Math.atan2(b.clone().sub(c).dot(w), b.clone().sub(c).dot(u)));
    for (let i = 1; i < L.length - 1; i++) for (const p of [L[0], L[i], L[i + 1]]) { pos.push(p.x, p.y, p.z); nor.push(q.n.x, q.n.y, q.n.z); edge.push(q.e); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(edge, 1)); g.computeBoundingSphere(); return g;
}
const W = walls(SIDE, .06), TOP = slope(W, H, 1, 12, .085), LOW = slope(W, 0, -1, 12, .06), POOL = /* glsl */`
uniform float uBeam; uniform vec3 uFoot; uniform float uFloor;
const vec3 WARM=vec3(.888,.791,.604), GOLD=vec3(.578,.305,.048);
float pool(vec2 q){ q-=uFoot.xz+vec2(.10,-.12); q.y*=1.25; float r=dot(q,q); return exp(-r*1.5)*.55+exp(-r*5.)*.45; }`;
/* the dark room: one lamp overhead, a tall narrow card each side, a gold rim behind, the lit floor. b = how much a rough surface blurs it */
const ROOM = /* glsl */`${POOL}
const vec3 LAMP=vec3(-.1903,.9515,.2379);
float card(vec3 d,vec3 n,vec2 s,float b){ float t=dot(d,n); if(t<=.02) return 0.; vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u); vec2 p=vec2(dot(d,u),dot(d,v))/t; vec2 e=smoothstep(s+b+.04,s-min(b,s.x*.8),abs(p)); return e.x*e.y*s.x/(s.x+b*.8); }
vec3 room(vec3 d,vec3 o,float b){
  vec3 c=vec3(0.); float l=dot(d,LAMP); c+=WARM*(smoothstep(.985-b*.25,.997,l)*26./(1.+b*60.)+smoothstep(.80,1.,l)*.55);
  c+=WARM*card(d,normalize(vec3(-1.,.12,.50)),vec2(.13,.95),b)*2.1;
  c+=WARM*card(d,normalize(vec3(1.,.05,.62)),vec2(.045,1.1),b)*1.7;
  c+=WARM*card(d,normalize(vec3(-.22,.62,1.)),vec2(.30,.10),b)*.13;
  c+=GOLD*card(d,normalize(vec3(.55,.10,-1.)),vec2(.20,1.0),b)*1.5;
  c+=GOLD*card(d,normalize(vec3(-.75,.0,-1.)),vec2(.10,1.0),b)*1.1; c+=WARM*b*(.10+.12*d.y);
  if(d.y<-.02){ float t=(uFloor-o.y)/d.y; if(t>0.) c+=mix(WARM,GOLD,.35)*pool((o+d*t).xz)*.55; }
  return c*uBeam; }`;
const VERT = /* glsl */`attribute float edge; varying vec3 vP,vN,vW,vNW; varying float vE; void main(){ vP=position; vN=normal; vE=edge; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vNW=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const GLASS = /* glsl */`precision highp float; varying vec3 vP,vN,vW,vNW; varying float vE;
uniform vec4 P[42]; uniform int uN; uniform vec2 uLiq; uniform mat4 uInv; uniform mat4 uMat; uniform float uGlow,uGlint,uSweep,uSweepOn,uSeam,uTime; uniform vec2 uCutY;
${ROOM}
const float IOR=1.52;
float fres(float c){ float g=sqrt(max(0.,IOR*IOR-1.+c*c)),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*a*a*(1.+b*b); }
void main(){
  vec3 eye=(uInv*vec4(cameraPosition,1.)).xyz, d=normalize(vP-eye), n=normalize(vN); float c0=max(.001,-dot(d,n)), F=fres(c0);
  mat3 R=mat3(uMat); vec3 col=F*room(normalize(R*reflect(d,n)),vW,.012);
  vec3 p=vP, r=refract(d,n,1./IOR), T=vec3(1.-F); float surf=uLiq.y+.008*sin(uTime*2.513+vP.x*2.6);
  for(int k=0;k<6;k++){
    float t=1e3, a=0., b=1e3; vec3 q=n; 
    for(int i=0;i<uN;i++){ vec3 m=P[i].xyz; float v=dot(m,r), h=P[i].w-dot(m,p); if(v>1e-5){ float s=h/v; if(s>1e-4&&s<t){ t=s; q=m; } }
      if(abs(m.y)<.5){ float g=h-.07; if(v>1e-5) b=min(b,g/v); else if(v<-1e-5) a=max(a,g/v); else if(g<0.) b=-1.; } }
    if(t>9e2) break;
    { float g=surf-p.y; if(r.y>1e-5) b=min(b,g/r.y); else if(r.y<-1e-5) a=max(a,g/r.y); else if(g<0.) b=-1.; g=p.y-uLiq.x; if(r.y<-1e-5) b=min(b,-g/r.y); else if(r.y>1e-5) a=max(a,-g/r.y); else if(g<0.) b=-1.; }
    a=max(a,0.); b=min(b,t); float len=max(0.,b-a);
    T*=exp(-(t-len)*vec3(.10,.13,.20));                                   // a trace of amber in the crystal
    if(len>0.){ vec3 m=p+r*(a+b)*.5; vec3 K=exp(-len*vec3(.50,2.05,6.2)); // the perfume takes the blue out first
      float down=.16+1.05*exp(-(surf-m.y)*1.9); vec2 ax=m.xz-vec2(-.20+.16*(surf-m.y),.02); float core=.22+1.15*exp(-dot(ax,ax)*13.), shaft=.74+.26*sin(ax.x*24.+sin(m.y*3.+uTime*.35)*1.3+uTime*.22);
      float sw=mix(1.,.38+1.5*exp(-pow((m.y-mix(1.45,.10,uSweep))*3.4,2.)),uSweepOn);
      vec3 lit=(vec3(1.,.44,.085)*down*core*shaft*1.05*uBeam+vec3(1.,.30,.03)*uGlow*(.30+.50*exp(-dot(m.xz,m.xz)*5.))*uBeam)*sw; col+=T*lit*(1.-exp(-len*1.15)); T*=K; }
    p+=r*t; float c=dot(r,q), s2=IOR*IOR*(1.-c*c);
    if(s2<1.){ vec3 o=refract(r,-q,IOR); float f=fres(sqrt(max(0.,1.-s2))); vec3 wp=(uMat*vec4(p,1.)).xyz; col+=T*(1.-f)*room(normalize(R*o),wp,.0); T*=f; if(max(T.r,T.g)<.02) break; }
    r=reflect(r,q); p-=q*1e-4;
  }
  // edges: a warm line that runs down them once, then stays faint
  float yy=1.-clamp(vP.y/1.5,0.,1.), run=exp(-pow((yy-(uGlint*1.5-.25))*5.5,2.))*step(.001,uGlint)*step(uGlint,.999);
  float rim=pow(1.-c0,3.); col+=WARM*uBeam*(rim*.20+vE*(.030+run*1.25)+run*.05);
  float cut=min(abs(vP.y-uCutY.x),abs(vP.y-uCutY.y)); col+=vec3(1.,.72,.36)*uSeam*(exp(-cut*cut*1500.)*.62+exp(-cut*8.)*.20);
  gl_FragColor=vec4(col,1.); }`;
const METAL = /* glsl */`precision highp float; varying vec3 vP,vN,vW,vNW; varying float vE; uniform float uRough,uGlint; ${ROOM}
void main(){ vec3 v=normalize(cameraPosition-vW), n=normalize(vNW); float g=fract(sin(dot(floor(vP.xy*vec2(9.,520.)),vec2(12.9898,78.233)))*43758.5453); n=normalize(n+vec3(0.,(g-.5)*.022,0.)*(1.-abs(n.y)));
  vec3 r=reflect(-v,n); float c=max(0.,dot(v,n)); vec3 F0=vec3(.80,.50,.17), F=F0+(1.-F0)*pow(1.-c,5.);
  vec3 col=F*(room(r,vW,uRough)*1.15+room(normalize(r+vec3(.10,.05,0.)),vW,uRough*1.6)*.35); float l=max(0.,dot(n,LAMP)); col+=F0*l*.26*uBeam*WARM; col*=.62+.55*smoothstep(-.28,.26,vP.y); 
  float run=exp(-pow((.0-(uGlint*1.5-.25))*5.5,2.))*step(.001,uGlint)*step(uGlint,.999); col+=WARM*uBeam*vE*(.05+run*1.1);
  gl_FragColor=vec4(col,1.); }`;
export function makeBottle(U) {
  const root = new T.Group(), parts = [], glass = (P, lo, hi) => {
    const arr = Array.from({ length: 42 }, (_, i) => (P[i] ? new T.Vector4(P[i].n.x, P[i].n.y, P[i].n.z, P[i].w) : new T.Vector4(0, 1, 0, 99)));
    const m = new T.Mesh(solid(P), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: GLASS, uniforms: { ...U, P: { value: arr }, uN: { value: P.length }, uLiq: { value: new T.Vector2(lo, hi) }, uInv: { value: new T.Matrix4() }, uMat: { value: new T.Matrix4() }, uCutY: { value: new T.Vector2(CUTS[1], CUTS[2]) } } }));
    m.onBeforeRender = () => { m.material.uniforms.uMat.value.copy(m.matrixWorld); m.material.uniforms.uInv.value.copy(m.matrixWorld).invert(); }; return m; };
  const whole = glass([...W.all, ...TOP, ...LOW, flat(H, 1), flat(0, -1)], .1, FILL); root.add(whole);
  /* three slabs, base first; each turns about its own middle */
  const g = .055, S = [[[...W.all, ...LOW, flat(CUTS[1], 1), flat(0, -1)], .1, CUTS[1] - g], [[...W.all, flat(CUTS[2], 1), flat(CUTS[1], -1)], CUTS[1] + g, CUTS[2] - g], [[...W.all, ...TOP, flat(H, 1), flat(CUTS[2], -1)], CUTS[2] + g, FILL]];
  S.forEach(([P, lo, hi], i) => { const h = new T.Group(), m = glass(P, lo, hi), c = (CUTS[i] + CUTS[i + 1]) / 2; m.position.y = -c; h.add(m); h.userData.c = c; root.add(h); parts.push(h); });
  const metal = (P, rough) => new T.Mesh(P.isBufferGeometry ? P : solid(P), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: METAL, uniforms: { ...U, uRough: { value: rough } } }));
  const neck = new T.Group(); neck.add(metal(cyl([[.0, 0], [.17, 0], [.17, .025], [.125, .035], [.11, .045], [.11, .12], [.0, .12]]), .3), metal(cyl([[0, .11], [.05, .11], [.05, .17], [.082, .18], [.086, .19], [.086, .285], [.074, .30], [0, .30]]), .24)); neck.position.y = H;
  const oct = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * 2 * Math.PI, r = .21 / Math.cos(Math.PI / 8); return [Math.cos(a) * r, Math.sin(a) * r]; }), CW = walls(oct, .028);
  const cap = new T.Group(), body = metal([...CW.all, ...slope(CW, .5, 1, 38, .045), ...slope(CW, 0, -1, 45, .012), flat(.5, 1), flat(0, -1)], .16); body.position.y = -.25; cap.add(body);
  const hole = new T.Mesh(new T.CircleGeometry(.125, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000 })); hole.position.y = -.251; cap.add(hole);
  root.add(neck, cap); return { root, whole, parts, neck, cap, POOL };
}
function cyl(pts) { const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 56).toNonIndexed(); /* flat along the profile, smooth around */ const P = g.attributes.position, N = g.attributes.normal, A = v3(), B = v3(), C = v3();
  for (let i = 0; i < P.count; i += 3) { A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); C.fromBufferAttribute(P, i + 2); const n = B.clone().sub(A).cross(C.clone().sub(A)); if (n.lengthSq() < 1e-14) continue; n.normalize(); const rad = Math.hypot(n.x, n.z); for (let k = 0; k < 3; k++) { const a = Math.atan2(P.getZ(i + k), P.getX(i + k)), r = Math.hypot(P.getX(i + k), P.getZ(i + k)); r > 1e-4 ? N.setXYZ(i + k, Math.cos(a) * rad * Math.sign(n.x * Math.cos(a) + n.z * Math.sin(a) || 1), n.y, Math.sin(a) * rad * Math.sign(n.x * Math.cos(a) + n.z * Math.sin(a) || 1)) : N.setXYZ(i + k, 0, n.y, 0); } }
  g.setAttribute('edge', new T.Float32BufferAttribute(new Float32Array(P.count), 1)); return g; }
export { POOL };
