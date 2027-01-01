/* The bottle. One shader follows each ray through the glass, the hollow and the perfume, bending it at every surface, and then reads the picture of the world behind. The same walk runs from outside the glass and from inside the perfume. */
import * as T from 'three';
export const lin = (h) => new T.Color(h);
/* the colour that comes out as `h` after the ACES curve */
export const flat = (h) => { const c = new T.Color(h), f = (y) => { const a = 2.43 * y - 2.51, b = .59 * y - .03, k = .14 * y; return (-b - Math.sqrt(b * b - 4 * a * k)) / (2 * a); }; return new T.Color(f(c.r), f(c.g), f(c.b)); };
export const gl = (c) => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
export const NOISE = /* glsl */`float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export function rounded(w, h, d, r, n = 4) {
  const s = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, b = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.copy(v).normalize(); const m = Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)); P.setXYZ(i, b[0] * Math.sign(v.x) + q.x * r, b[1] * Math.sign(v.y) + q.y * r, b[2] * Math.sign(v.z) + q.z * r); if (m > .94) q.set(Math.abs(q.x) === m ? Math.sign(q.x) : 0, Math.abs(q.y) === m ? Math.sign(q.y) : 0, Math.abs(q.z) === m ? Math.sign(q.z) : 0); N.setXYZ(i, q.x, q.y, q.z); } return g;
}
const VERT = 'varying vec3 vP,vW; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
/* soft lights standing around the glass where the picture of the world does not reach */
const AIR = /* glsl */`uniform sampler2D uBg; uniform mat4 uVP; uniform vec3 uLit,uSky; uniform float uBackZ,uFloor,uMirror,uTime; uniform vec2 uRes;
float card(vec3 d,vec3 n,vec2 s,float b){ float t=dot(d,n); if(t<=.03) return 0.; vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u); vec2 p=abs(vec2(dot(d,u),dot(d,v))/t),e=smoothstep(s+b,s-b,p); return e.x*e.y; }
vec3 room(vec3 d){ vec3 c=mix(vec3(.0035,.0075,.014),uSky*.9,smoothstep(-.25,.35,d.y)); c=mix(c,uSky*.35,smoothstep(.35,1.,d.y));
  c+=uLit*card(d,normalize(vec3(-.90,.16,.28)),vec2(.16,1.1),.07)*1.5; c+=uLit*card(d,normalize(vec3(.94,.10,.10)),vec2(.07,1.2),.04)*1.9; c+=uLit*card(d,normalize(vec3(.25,.80,-.50)),vec2(.5,.22),.16)*.9; return c; }
vec3 seen(vec3 o,vec3 d,float soft){ vec3 r=room(d); if(uMirror>.5) return r*.7; float t=1e4; if(d.z<-.03) t=(uBackZ-o.z)/d.z; if(d.y<-.03){ float f=(uFloor-o.y)/d.y; if(f>=-.02&&f<t) t=max(f,.001); } if(t>9e3||t<0.) return r;
  vec4 q=uVP*vec4(o+d*t,1.); if(q.w<=0.) return r; vec2 u=q.xy/q.w; vec2 e=smoothstep(vec2(1.10),vec2(.86),abs(u)); return mix(r,textureLod(uBg,clamp(u*.5+.5,.002,.998),.3+t*.004+soft).rgb,e.x*e.y); }
float fres(float c,float e){ float g2=e*e-1.+c*c; if(g2<0.) return 1.; float g=sqrt(g2),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*a*a*(1.+b*b); }`;
/* local space: the middle of the body is 0. Body 6.8 x 8 x 3.6, hollow 6 x 6.8 x 2.8 from y .8 */
const WALK = /* glsl */`uniform mat4 uMat,uInv; uniform vec3 uTint; uniform float uLv,uRip,uGlow,uIn;
const vec3 B=vec3(3.4,4.,1.8), C=vec3(3.,3.4,1.4), CO=vec3(0.,.2,0.);
vec2 slab(vec3 o,vec3 d,vec3 h){ vec3 i=1./(d+vec3(1e-6)),a=(-h-o)*i,b=(h-o)*i,n=min(a,b),f=max(a,b); return vec2(max(n.x,max(n.y,n.z)),min(f.x,min(f.y,f.z))); }
vec3 rn(vec3 p,vec3 h,float r){ vec3 k=clamp(p,-(h-r),h-r); return normalize(p-k+sign(p)*step(h-1e-3,abs(p))*1e-4); }
float wave(vec2 p){ return sin(length(p)*5.-uTime*3.2)*.55*exp(-length(p)*.35)+.35*sin(p.x*1.9+uTime*1.7)+.25*sin(p.y*2.6-uTime*1.2+p.x); }
vec3 far(vec3 o,vec3 d){ /* seen from inside: the world beyond the wall, out of focus */ vec3 s=vec3(0.); float w=0.; vec3 u=normalize(cross(d,vec3(.03,1.,.02))),v=cross(u,d); for(int i=0;i<9;i++){ float a=float(i)*2.4,r=sqrt(float(i)/9.)*.13; vec3 e=normalize(d+(u*cos(a)+v*sin(a))*r); vec4 q=uVP*vec4(o+e*70.,1.); vec2 c=abs(q.xy/max(q.w,.001)); float k=q.w>0.?smoothstep(1.12,.9,max(c.x,c.y)):0.; s+=mix(room(e)*.8,textureLod(uBg,clamp(q.xy/max(q.w,.001)*.5+.5,.002,.998),3.6).rgb,k); w+=1.; } return s/w; }
vec3 walk(vec3 p,vec3 r,int m,vec3 A){ vec3 col=vec3(0.); mat3 R=mat3(uMat); float lv=uLv-4.; vec3 K=-log(max(uTint*vec3(1.12,.97,.84),vec3(.004)))*.30+vec3(.006), W=vec3(1.10,.99,.84)*dot(uSky,vec3(.3,.5,.2))*1.5; bool done=false;
  for(int k=0;k<9;k++){
    float t; vec3 q; float n1,n2; int nx;
    if(m==0){ t=slab(p,r,B).y; vec2 s=slab(p-CO,r,C); n1=1.5; if(s.x>1e-3&&s.x<s.y&&s.x<t){ t=s.x; vec3 h=p+r*t; q=rn(h-CO,C,.35); nx=h.y<lv?2:1; n2=nx==2?1.36:1.; } else { q=-rn(p+r*t,B,.4); nx=3; n2=1.; } }
    else { n1=m==2?1.36:1.; t=slab(p-CO,r,C).y; q=-rn(p+r*t-CO,C,.35); nx=0; n2=1.5; float f=(lv-p.y)/(abs(r.y)<1e-5?1e-5:r.y); if(f>1e-3&&f<t&&uLv>.85){ t=f; vec2 w=(p+r*f).xz; vec2 g=vec2(wave(w+vec2(.06,0.))-wave(w-vec2(.06,0.)),wave(w+vec2(0.,.06))-wave(w-vec2(0.,.06)))*uRip*4.; q=normalize(vec3(-g.x,1.,-g.y))*(m==2?-1.:1.); nx=m==2?1:2; n2=m==2?1.:1.36; } }
    t=max(t,0.);
    if(m==2){ vec3 h=p+r*t*.5; float up=.30+.70*smoothstep(-3.4,2.8,h.y), sh=1.; if(uIn>.5){ sh=0.; for(int i=0;i<7;i++){ vec3 z=p+r*t*(float(i)+.5)/7.; vec2 c=z.xz*1.15+z.y*vec2(.42,-.25); float a=vn(c*1.7+uTime*vec2(.16,.10)),b=vn(c*2.9-uTime*vec2(.12,.19)+5.); sh+=pow(1.-abs(a+b-1.),9.)*(.35+.65*smoothstep(-3.,3.,z.y)); } sh=.55+sh/7.*3.4; }
      col+=A*uTint*(1.-exp(-t*.42))*(W+vec3(.20,.185,.16)*up+uGlow*.16)*up*sh*(uIn>.5?1.9:1.); A*=exp(-t*K*(uIn>.5?.62:1.)); } else if(m==0) A*=exp(-t*vec3(.045,.022,.014));
    p+=r*t; if(dot(r,q)>0.) q=-q; float c=-dot(r,q), f=fres(c,n2/n1);
    if(f>=.999){ r=reflect(r,q); p+=q*2e-3; continue; }
    vec3 o=refract(r,q,n1/n2);
    if(nx==3){ vec3 wp=(uMat*vec4(p,1.)).xyz,wd=normalize(R*o); col+=A*(1.-f)*(uIn>.5?far(wp,wd):seen(wp,wd,float(max(k-2,0))*.7)); A*=f; if(max(A.r,A.b)<.03||k>5){ done=true; break; } r=reflect(r,q); p+=q*2e-3; }
    else { if(uIn>.5&&m==1) col+=A*f*uSky*.8; A*=1.-f*.8; r=o; m=nx; p-=q*2e-3; }
  } /* light that never found its way out */ if(!done) col+=A*(uSky*.55+uLit*.05); return col; }`;
const GLASS = `precision highp float; varying vec3 vP,vW; uniform float uGlint,uFade,uDew; ${NOISE} ${AIR} ${WALK}
vec3 dew(vec2 p){ vec2 o=vec2(0.); float a=0.; for(int k=0;k<2;k++){ float s=k==0?1.1:2.3; vec2 q=p*s; float id0=h21(vec2(floor(q.x),float(k)*7.)); q.y+=step(.72,id0)*uTime*.2*s*(k==0?1.:0.); vec2 i=floor(q),f=fract(q)-.5; float h=h21(i+float(k)*31.); vec2 c=(vec2(h21(i+3.1),h21(i+9.7))-.5)*.5; float R=(.09+.12*fract(h*17.))*step(.45,h); vec2 d=(f-c)*vec2(1.,.86); float l=length(d); if(l<R){ float z=l/R; o+=d/R*z*.55; a=max(a,smoothstep(1.,.75,z)); } } return vec3(o,a); }
void main(){
  vec3 eye=(uInv*vec4(cameraPosition,1.)).xyz, d=normalize(vP-eye), n=rn(vP,B,.4); mat3 R=mat3(uMat);
  if(uDew>.01&&abs(n.z)>.9){ vec3 w=dew(vP.xy); n=normalize(n+vec3(w.xy,0.)*w.z*uDew); }
  float c0=clamp(-dot(d,n),.001,1.), F=fres(c0,1.5); vec3 rr=normalize(R*reflect(d,n)); vec3 col=F*(rr.z<0.&&rr.y>-.05?seen(vW,rr,.5):room(rr));
  if(vP.y>3.98&&length(vP.xz)<1.1) col=walk(vP,d,1,vec3(1.)); else col+=walk(vP,refract(d,n,1./1.5),0,vec3(1.-F));
  float rim=pow(1.-c0,3.5); col+=uLit*rim*.20; float ed=smoothstep(.985,.80,max(abs(n.x),max(abs(n.y),abs(n.z)))); col+=uLit*ed*.06;
  if(uGlint>=0.){ float g=(vP.x+vP.y*.45)-mix(-7.,7.,uGlint); col+=vec3(.42,.56,.68)*(exp(-g*g*14.)*.34*step(.5,abs(n.z))+exp(-g*g*3.)*ed*.8); }
  if(uFade<1.) col=mix(textureLod(uBg,gl_FragCoord.xy/uRes,0.).rgb,col,uFade); gl_FragColor=vec4(col,1.); }`;
/* the view from inside: the whole frame is one walk that starts in the hollow or in the perfume */
export const insideFrag = `uniform mat4 uUn; uniform vec3 uEye; ${NOISE} ${AIR} ${WALK}
void main(){ vec4 q=uUn*vec4(v*2.-1.,1.,1.); vec3 w=normalize(q.xyz/q.w-uEye), p=(uInv*vec4(uEye,1.)).xyz, d=normalize(mat3(uInv)*w); p=clamp(p,CO-C+.01,CO+vec3(C.x-.01,3.9,C.z-.01)); gl_FragColor=vec4(walk(p,d,p.y<uLv-4.?2:1,vec3(1.)),1.); }`;
/* thin glass of revolution: the neck, the flasks, the dropper. Its liquid is part of the same surface, never a second mesh */
export function thin(U, { level = -99, r = 1, tint = '#b08d57', k = 1 } = {}) {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, uFade: { value: 1 }, uLevel: { value: level }, uRad: { value: r }, uTint: { value: lin(tint) }, uK: { value: k } }, vertexShader: 'varying vec3 vP,vW,vN,vV; uniform mat4 uVP; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(mat3(viewMatrix)*vN); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `precision highp float; varying vec3 vP,vW,vN,vV; uniform float uFade,uLevel,uRad,uK; uniform vec3 uTint; ${AIR}
    void main(){ vec3 d=normalize(vW-cameraPosition),n=normalize(vN); float s=gl_FrontFacing?1.:-1.; n*=s; vec3 vv=normalize(vV)*s; float c=clamp(-dot(d,n),.001,1.),F=fres(c,1.45); vec2 uv=gl_FragCoord.xy/uRes; float e=1.-c; vec2 o=-vv.xy*pow(e,2.)*.045*uK*vec2(uRes.y/uRes.x,1.);
      vec3 bg=uMirror>.5?uSky*.5:textureLod(uBg,clamp(uv+o,.002,.998),.4+e).rgb, col=bg*mix(vec3(.90,.95,.98),vec3(.22,.31,.39),pow(e,2.));
      float t=(uLevel-vP.y)/(abs(d.y)<1e-4?1e-4:d.y); vec2 q=(vP+d*t).xz; bool under=vP.y<uLevel, top=t>0.&&length(q)<uRad&&!under&&d.y<0.;
      if(under||top){ float thick=2.*uRad*c; vec3 a=exp(-(-log(max(uTint,vec3(.004))))*thick*.30); col=bg*a+uTint*(1.-exp(-thick*.5))*(vec3(.17,.155,.135)+uLit*.10); if(top) col=mix(col,uTint*(uSky*1.4+uLit*.18),.4); col+=uLit*.10*smoothstep(.07,0.,abs(vP.y-uLevel)); }
      col+=F*room(reflect(d,n))*1.05+uLit*pow(e,4.)*.40; gl_FragColor=vec4(mix(textureLod(uBg,uv,0.).rgb,col,uFade),1.); }` });
}
export const lathe = (L, n = 64) => new T.LatheGeometry(L.map((p) => new T.Vector2(...p)), n);
/* caps: smooth, ribbed, faceted. All hollow */
function outline(kind) { const s = new T.Shape(), a = 1.8;
  if (kind === 2) { const c = .62, L = [[a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c], [-a + c, -a], [a - c, -a]]; L.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
  const r = .32, pts = [], n = kind === 1 ? 260 : 72; for (let i = 0; i < n; i++) { const t = i / n * 4, e = Math.floor(t), f = (t - e) * 2 - 1; let x = a, y = f * a; const lim = a - r; if (Math.abs(y) > lim) { const q = (Math.abs(y) - lim) / r, g = q * Math.PI / 4; x = lim + r * Math.cos(g); y = Math.sign(y) * (lim + r * Math.sin(g)); } if (kind === 1) x += .05 * (Math.cos(f * Math.PI * 10) - 1); const c = [[1, 0], [0, 1], [-1, 0], [0, -1]][e]; pts.push(new T.Vector2(x * c[0] - y * c[1], x * c[1] + y * c[0])); } s.setFromPoints(pts); return s; }
function capGeo(kind) { const s = outline(kind), b = kind === 2 ? .32 : .12, hole = new T.Path(); hole.absarc(0, 0, 1.55, 0, Math.PI * 2, true); const o = { steps: 1, curveSegments: 40, bevelEnabled: true, bevelThickness: b, bevelSize: .1, bevelOffset: -.1, bevelSegments: kind === 2 ? 1 : 4 }, top = new T.ExtrudeGeometry(s, { ...o, depth: .8 }); s.holes.push(hole); const wall = new T.ExtrudeGeometry(s, { ...o, depth: 2.2, bevelThickness: .06 });
  for (const g of [top, wall]) g.rotateX(-Math.PI / 2); wall.translate(0, .06, 0); top.translate(0, 3.2 - .8 - b, 0); const g = new T.BufferGeometry(), A = [wall, top]; for (const k of ['position', 'normal', 'uv']) { const n = A.map((x) => x.attributes[k].array), m = new Float32Array(n[0].length + n[1].length); m.set(n[0]); m.set(n[1], n[0].length); g.setAttribute(k, new T.BufferAttribute(m, k === 'uv' ? 2 : 3)); } return g; }
export function makeKit(U, metal) {
  const body = rounded(6.8, 8, 3.6, .4), caps = [0, 1, 2].map(capGeo), neck = lathe([[1.1, 0], [1.5, 0], [1.5, 1.45], [1.42, 1.58], [1.28, 1.6], [1.14, 1.56], [1.1, 1.45], [1.1, 0]]);
  return (tint, kind) => {
    const root = new T.Group(), u = (v) => ({ value: v }), own = { uMat: u(new T.Matrix4()), uInv: u(new T.Matrix4()), uTint: u(lin(tint)), uLv: u(6.6), uGlint: u(-1), uFade: u(1), uDew: u(0), uGlow: u(0) }, glass = new T.Mesh(body, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: GLASS, uniforms: { ...U, ...own, uIn: u(0) } }));
    glass.position.y = 4; glass.layers.set(1); const nk = new T.Mesh(neck, thin(U, { k: .6 })); nk.position.y = 8; nk.layers.set(3); nk.renderOrder = 1;
    /* light goes through glass, so its shadow is a broken one */
    const sh = new T.Mesh(body, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.position.y = 4; sh.castShadow = true; sh.customDepthMaterial = new T.ShaderMaterial({ vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: '#include <packing>\nvarying vec3 p; void main(){ if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5&&abs(p.x)<3.1&&abs(p.y)<3.6) discard; gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }' });
    const mat = Object.assign(metal.clone(), { onBeforeCompile: metal.onBeforeCompile, customProgramCacheKey: metal.customProgramCacheKey }), cap = new T.Group(), cm = new T.Mesh(caps[kind], mat); cm.castShadow = true; cap.add(cm); cap.position.y = 8.8; root.add(glass, nk, sh, cap);
    return { root, cap, own, glass, nk, sync() { glass.updateWorldMatrix(true, false); own.uMat.value.copy(glass.matrixWorld); own.uInv.value.copy(glass.matrixWorld).invert(); },
      fade(v) { own.uFade.value = nk.material.uniforms.uFade.value = v; root.visible = v > .005; mat.transparent = v < 1; mat.opacity = v; cm.castShadow = sh.castShadow = v > .6; } };
  };
}
