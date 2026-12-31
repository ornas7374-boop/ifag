/* One unit here is four units of the brief. The bottle: convex solids made from planes. The same planes make the mesh and are handed to the shader, which follows each ray through the crystal. */
import * as T from 'three';
export const H = 1.5, FILL = H * .7, TALL = 2.25;
const SIDE = [[.36, .42], [.54, .30], [.65, .11], [.65, -.11], [.54, -.30], [.36, -.42], [-.36, -.42], [-.54, -.30], [-.65, -.11], [-.65, .11], [-.54, .30], [-.36, .42]];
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
const W = walls(SIDE, .05), TOP = slope(W, H, 1, 30, .13), LOW = slope(W, 0, -1, 30, .05);
/* what surrounds a bottle: by day of the show a dark room with one lamp overhead, and in scene 3 the city, read from a picture of it */
const ROOM = /* glsl */`uniform float uBeam,uCity,uStreak; uniform sampler2D uCityT; uniform mat4 uCityM; uniform vec2 uFoot;
const vec3 WARM=vec3(1.,.72,.42)*.86, GOLD=vec3(.578,.245,.032), LAMP=vec3(-.10,.985,.14);
float card(vec3 d,vec3 n,vec2 s,float b){ float t=dot(d,n); if(t<=.02) return 0.; vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u); vec2 p=vec2(dot(d,u),dot(d,v))/t; vec2 e=smoothstep(s+b+.04,s-min(b,s.x*.8),abs(p)); return e.x*e.y*s.x/(s.x+b*.8); }
vec3 paris(vec3 d){ vec4 q=uCityM*vec4(d,0.); if(q.w<=0.) return vec3(0.); vec2 u=q.xy/q.w; vec2 e=smoothstep(vec2(1.),vec2(.86),abs(u)); return texture2D(uCityT,u*.5+.5).rgb*e.x*e.y; }
vec3 room(vec3 d,vec3 o,float b,vec3 v){
  vec3 c=vec3(0.); float l=dot(d,LAMP); c+=WARM*(smoothstep(.985-b*.25,.997,l)*24./(1.+b*60.)+smoothstep(.80,1.,l)*.5);
  float s=1.+uStreak*1.5;
  c+=WARM*card(d,normalize(vec3(-1.,.12,.50)),vec2(.12,.95),b)*1.9*s;
  c+=WARM*card(d,normalize(vec3(1.,.05,.62)),vec2(.045,1.1),b)*1.6*s;
  c+=GOLD*card(d,normalize(vec3(.55,.10,-1.)),vec2(.18,1.0),b)*1.5*s;
  c+=GOLD*card(d,normalize(vec3(-.75,.0,-1.)),vec2(.09,1.0),b)*1.2*s; c+=WARM*b*(.10+.12*d.y);
  if(d.y<-.02){ float t=-o.y/d.y; if(t>0.){ vec2 q=(o+d*t).xz-uFoot; c+=mix(WARM,GOLD,.45)*exp(-dot(q,q)*1.1)*.30; } }
  c*=uBeam;
  if(uCity>.001){ vec3 z=vec3(.10,.050,.018)*exp(-abs(d.y+.03)*9.)*.5; vec3 k=(d-v)*.003; c+=uCity*(z+vec3(paris(normalize(d-k)).r,paris(d).g,paris(normalize(d+k)).b)); }
  return c; }`;
const VERT = /* glsl */`attribute float edge; varying vec3 vP,vN,vW,vNW; varying float vE; void main(){ vP=position; vN=normal; vE=edge; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vNW=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const GLASS = /* glsl */`precision highp float; varying vec3 vP,vN,vW,vNW; varying float vE;
uniform vec4 P[52]; uniform int uN; uniform vec2 uLiq; uniform mat4 uInv; uniform mat4 uMat; uniform float uGlow,uTime,uRip,uRim;
${ROOM}
const float IOR=1.55;
float fres(float c){ float g=sqrt(max(0.,IOR*IOR-1.+c*c)),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*a*a*(1.+b*b); }
void main(){
  vec3 eye=(uInv*vec4(cameraPosition,1.)).xyz, d=normalize(vP-eye), n=normalize(vN); float c0=max(.001,-dot(d,n)), F=fres(c0);
  mat3 R=mat3(uMat); vec3 v0=normalize(R*d); vec3 col=F*room(normalize(R*reflect(d,n)),vW,.012,v0);
  vec3 p=vP, r=refract(d,n,1./IOR), T=vec3(1.-F); float surf=uLiq.y+uRip*.25*(sin(vP.x*22.8+uTime*1.9)*.6+sin(vP.x*14.8-uTime*1.3+vP.z*9.)*.4);
  for(int k=0;k<6;k++){
    float t=1e3, a=0., b=1e3; vec3 q=n; 
    for(int i=0;i<uN;i++){ vec3 m=P[i].xyz; float v=dot(m,r), h=P[i].w-dot(m,p); if(v>1e-5){ float s=h/v; if(s>1e-4&&s<t){ t=s; q=m; } }
      if(abs(m.y)<.5){ float g=h-.07; if(v>1e-5) b=min(b,g/v); else if(v<-1e-5) a=max(a,g/v); else if(g<0.) b=-1.; } }
    if(t>9e2) break;
    { float g=surf-p.y; if(r.y>1e-5) b=min(b,g/r.y); else if(r.y<-1e-5) a=max(a,g/r.y); else if(g<0.) b=-1.; g=p.y-uLiq.x; if(r.y<-1e-5) b=min(b,-g/r.y); else if(r.y>1e-5) a=max(a,-g/r.y); else if(g<0.) b=-1.; }
    a=max(a,0.); b=min(b,t); float len=max(0.,b-a);
    T*=exp(-(t-len)*vec3(.05,.07,.11));                                   // a trace of amber in the crystal
    if(len>0.){ vec3 m=p+r*(a+b)*.5; vec3 K=exp(-len*mix(vec3(.62,2.55,6.9),vec3(.06,.38,1.25),uCity)); // the perfume takes the blue out first
      float down=.16+1.05*exp(-(surf-m.y)*1.9); vec2 ax=m.xz-vec2(-.20+.16*(surf-m.y),.02); float core=.22+1.15*exp(-dot(ax,ax)*13.), shaft=.74+.26*sin(ax.x*24.+sin(m.y*3.+uTime*.35)*1.3+uTime*.22);
      vec3 lit=(vec3(1.,.36,.055)*down*core*shaft*.78*uBeam+vec3(1.,.30,.03)*uGlow*(.30+.50*exp(-dot(m.xz,m.xz)*5.))*max(uBeam,.35*step(.001,uGlow))*.62*(1.-uCity)); col+=T*lit*(1.-exp(-len*1.15)); T*=K; }
    p+=r*t; float c=dot(r,q), s2=IOR*IOR*(1.-c*c);
    if(s2<1.){ vec3 o=refract(r,-q,IOR); float f=fres(sqrt(max(0.,1.-s2))); vec3 wp=(uMat*vec4(p,1.)).xyz; col+=T*(1.-f)*room(normalize(R*o),wp,.0,v0); T*=f; if(max(T.r,T.g)<.02) break; }
    r=reflect(r,q); p-=q*1e-4;
  }
  { float e=abs(vP.y-surf); col+=vec3(1.,.55,.2)*uCity*exp(-e*e*9000.)*.10*step(0.,uLiq.y); }
  float rim=pow(1.-c0,3.); col+=WARM*(uBeam*(rim*.16+vE*(.03+uStreak*.05))+uCity*(rim*.16+vE*.022)*vec3(1.,.80,.62));
  gl_FragColor=vec4(col,1.); }`;
const METAL = /* glsl */`precision highp float; varying vec3 vP,vN,vW,vNW; varying float vE; uniform float uRough; ${ROOM}
void main(){ vec3 v=normalize(cameraPosition-vW), n=normalize(vNW); float g=fract(sin(dot(floor(vP.xy*vec2(9.,520.)),vec2(12.9898,78.233)))*43758.5453); n=normalize(n+vec3(0.,(g-.5)*.022,0.)*(1.-abs(n.y)));
  vec3 r=reflect(-v,n); float c=max(0.,dot(v,n)); vec3 F0=vec3(.70,.44,.16), F=F0+(1.-F0)*pow(1.-c,5.);
  vec3 col=F*(room(r,vW,uRough,r)*1.15+room(normalize(r+vec3(.10,.05,0.)),vW,uRough*1.6,r)*.35); float l=max(0.,dot(n,LAMP)); col+=F0*l*.26*uBeam*WARM; 
  gl_FragColor=vec4(col,1.); }`;
/* the shapes are made once and shared by the five bottles */
const BODY = [...W.all, ...TOP, ...LOW, flat(H, 1), flat(0, -1)], GEM = [];
{ const rx = .235, a = .325, b = .20; for (let i = 0; i < 4; i++) { const t = (i + .5) / 4 * 2 * Math.PI, c = Math.cos(t), s2 = Math.sin(t); for (const [h, s] of [[a, 1], [b, -1]]) { const n = v3(c * h, s * rx * Math.SQRT1_2, s2 * h).normalize(); GEM.push({ n, w: n.y * s * h, e: .3 }); } } GEM.push(flat(-.155, -1), flat(.30, 1, .6)); for (let i = 0; i < 4; i++) { const t = i / 4 * 2 * Math.PI, n = v3(Math.cos(t), 0, Math.sin(t)); GEM.push({ n, w: rx * .93, e: .8 }); } }
const bodyG = solid(BODY), gemG = solid(GEM), collarG = cyl([[.0, 0], [.185, 0], [.185, .03], [.172, .045], [.172, .165], [.185, .18], [.185, .205], [.10, .21], [.0, .21]]);
export function makeBottle(U) {
  const root = new T.Group(), own = { uBeam: { value: 0 }, uGlow: { value: 0 }, uFoot: { value: new T.Vector2() } }, A = { ...U, ...own };
  const glass = (geo, P, lo, hi) => { const arr = Array.from({ length: 52 }, (_, i) => (P[i] ? new T.Vector4(P[i].n.x, P[i].n.y, P[i].n.z, P[i].w) : new T.Vector4(0, 1, 0, 99)));
    const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: GLASS, uniforms: { ...A, P: { value: arr }, uN: { value: P.length }, uLiq: { value: new T.Vector2(lo, hi) }, uInv: { value: new T.Matrix4() }, uMat: { value: new T.Matrix4() } } }));
    m.onBeforeRender = () => { m.material.uniforms.uMat.value.copy(m.matrixWorld); m.material.uniforms.uInv.value.copy(m.matrixWorld).invert(); }; return m; };
  const body = glass(bodyG, BODY, .09, FILL), gem = glass(gemG, GEM, 9, -9), collar = new T.Mesh(collarG, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: METAL, uniforms: { ...A, uRough: { value: .3 } } }));
  collar.position.y = H; gem.position.y = H + .21 + .155; root.add(body, collar, gem); return { root, own, body };
}
function cyl(pts) { const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 56).toNonIndexed(); /* flat along the profile, smooth around */ const P = g.attributes.position, N = g.attributes.normal, A = v3(), B = v3(), C = v3();
  for (let i = 0; i < P.count; i += 3) { A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); C.fromBufferAttribute(P, i + 2); const n = B.clone().sub(A).cross(C.clone().sub(A)); if (n.lengthSq() < 1e-14) continue; n.normalize(); const rad = Math.hypot(n.x, n.z); for (let k = 0; k < 3; k++) { const a = Math.atan2(P.getZ(i + k), P.getX(i + k)), r = Math.hypot(P.getX(i + k), P.getZ(i + k)); r > 1e-4 ? N.setXYZ(i + k, Math.cos(a) * rad * Math.sign(n.x * Math.cos(a) + n.z * Math.sin(a) || 1), n.y, Math.sin(a) * rad * Math.sign(n.x * Math.cos(a) + n.z * Math.sin(a) || 1)) : N.setXYZ(i + k, 0, n.y, 0); } }
  g.setAttribute('edge', new T.Float32BufferAttribute(new Float32Array(P.count), 1)); return g; }
