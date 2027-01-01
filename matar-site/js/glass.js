/* The bottle. One shader follows each ray through every part at once: two glass halves, the hollow, the perfume and the tube. It bends the ray at each surface and then reads the picture of the street behind. Because all parts live in the same walk, glass never hides the perfume, closed or open. */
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
/* what stands around the glass where the picture of the street does not reach: night, one golden light behind, two grey edges of light */
export const AIR = /* glsl */`uniform sampler2D uBg; uniform mat4 uVP; uniform vec3 uLit,uSky,uGold; uniform float uBackZ,uFloor,uMirror,uTime; uniform vec2 uRes;
float card(vec3 d,vec3 n,vec2 s,float b){ float t=dot(d,n); if(t<=.03) return 0.; vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u); vec2 p=abs(vec2(dot(d,u),dot(d,v))/t),e=smoothstep(s+b,s-b,p); return e.x*e.y; }
vec3 room(vec3 d){ vec3 c=mix(vec3(.004,.005,.006),uSky,smoothstep(-.25,.35,d.y)); c=mix(c,uSky*.4,smoothstep(.35,1.,d.y));
  c+=uLit*card(d,normalize(vec3(-.92,.12,.20)),vec2(.07,1.2),.05)*1.3; c+=uLit*card(d,normalize(vec3(.95,.10,.04)),vec2(.05,1.2),.04)*1.5; c+=uGold*card(d,normalize(vec3(.05,.35,-.93)),vec2(.42,.34),.30)*1.5; c+=uGold*card(d,normalize(vec3(.60,.16,-.78)),vec2(.05,.9),.05)*.55; c+=uGold*card(d,normalize(vec3(-.64,.16,-.75)),vec2(.05,.9),.05)*.55; return c; }
vec3 seen(vec3 o,vec3 d,float soft){ vec3 r=room(d); if(uMirror>.5) return r*.8; float t=1e4; if(d.z<-.03) t=(uBackZ-o.z)/d.z; if(d.y<-.03){ float f=(uFloor-o.y)/d.y; if(f>=-.02&&f<t) t=max(f,.001); } if(t>9e3||t<0.) return r;
  vec4 q=uVP*vec4(o+d*t,1.); if(q.w<=0.) return r; vec2 u=q.xy/q.w; vec2 e=smoothstep(vec2(1.10),vec2(.86),abs(u)); return mix(r,textureLod(uBg,clamp(u*.5+.5,.002,.998),.2+soft).rgb+r*.25,e.x*e.y); }
float fres(float c,float e){ float g2=e*e-1.+c*c; if(g2<0.) return 1.; float g=sqrt(g2),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*a*a*(1.+b*b); }`;
/* local space: the base of the bottle is y 0. Glass 1.5 x 1.7 x .6 with walls .09 and a base .18; each half slides by uS */
const WALK = /* glsl */`uniform mat4 uMat,uInv; uniform vec3 uTint,uLq; uniform float uS,uLv,uGlow,uTube,uTilt; uniform sampler2D uLabel;
const vec3 OH=vec3(.375,.85,.3), CH=vec3(.33,.715,.21);
bool inb(vec3 p,vec3 c,vec3 h){ p=abs(p-c); return p.x<h.x&&p.y<h.y&&p.z<h.z; }
vec3 oc(float s){ return vec3(s*(.375+uS),.85,0.); } vec3 cc(float s){ return vec3(s*(.33+uS),.895,0.); }
int md(vec3 p){ if(inb(p,vec3(0.,(.18+uLv)*.5,0.),vec3(uLq.x,(uLv-.18)*.5,uLq.z))) return 2; for(int i=0;i<2;i++){ float s=i==0?-1.:1.; if(inb(p,oc(s),OH+vec3(1e-5))) return inb(p,cc(s),CH+vec3(1e-5))?0:1; } return 0; }
vec2 slab(vec3 o,vec3 d,vec3 h){ vec3 i=1./(d+vec3(1e-6)),a=(-h-o)*i,b=(h-o)*i,n=min(a,b),f=max(a,b); return vec2(max(n.x,max(n.y,n.z)),min(f.x,min(f.y,f.z))); }
vec3 bn(vec3 p,vec3 h){ vec3 a=abs(p)/h-1.; return a.x>a.y&&a.x>a.z?vec3(sign(p.x),0.,0.):a.y>a.z?vec3(0.,sign(p.y),0.):vec3(0.,0.,sign(p.z)); }
vec3 on(vec3 p,float s){ /* outer glass: soft corners of .1, flat where the halves meet */ float x=p.x-s*uS; if(uS>.002&&abs(x)<2e-3) return vec3(-s,0.,0.); vec3 q=vec3(x,p.y-.85,p.z),h=vec3(.75,.85,.3),k=clamp(q,-(h-.1),h-.1); return normalize(q-k+sign(q)*step(h-1.5e-3,abs(q))*1e-4); }
float gSoft=0.;
bool lab(vec3 p,out vec2 u){ float s=p.x<0.?-1.:1.; float x=p.x-s*uS; u=vec2(x/.7+.5,(p.y-.56)/.5); return s*x>-.001&&all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.))); }
vec3 walk(vec3 p,vec3 r,int m,vec3 A){ vec3 col=vec3(0.); mat3 R=mat3(uMat); vec3 K=-log(max(uTint*vec3(1.10,.98,.80),vec3(.004)))*1.10+vec3(.02); float q0=0.; vec3 lc=vec3(0.,(.18+uLv)*.5,0.),lh=vec3(uLq.x,(uLv-.18)*.5,uLq.z); bool done=false; vec2 uv;
  for(int k=0;k<12;k++){
    float t=1e3; int w=-1; vec2 s; 
    #define TRY(C,H,ID) s=slab(p-(C),r,H); if(s.x<s.y){ if(s.x>6e-4&&s.x<t){ t=s.x; w=ID; } else if(s.y>6e-4&&s.y<t){ t=s.y; w=ID; } }
    TRY(oc(-1.),OH,0) TRY(oc(1.),OH,1) TRY(cc(-1.),CH,2) TRY(cc(1.),CH,3) TRY(lc,lh,4)
    if(w<0){ col+=A*seen((uMat*vec4(p,1.)).xyz,normalize(R*r),float(max(k-3,0))*.45+gSoft); done=true; break; }
    /* the tube runs down the middle of the perfume */
    { vec2 o=p.xz,d=r.xz; float a=dot(d,d); if(a>1e-5){ float f=clamp(-dot(o,d)/a,0.,t),y=p.y+r.y*f,l=length(o+d*f)/.034; if(l<1.&&y>uTube&&y<uTube+1.45){ float e=sqrt(1.-l*l); col+=A*(1.-e)*uTint*(uGold*.20+uSky*.5)*.9; A*=mix(vec3(.46,.44,.40),vec3(.97),e); } } }
    if(m==2){ vec3 h=p+r*t*.5; float up=smoothstep(.1,1.3,h.y),side=1.-.45*abs(h.x)/.66; vec3 L=uGold*(.16+.42*up)*side+uSky*.8+vec3(.26,.235,.20)*uGlow*(.45+.75*up)*side; col+=A*uTint*(1.-exp(-t*2.3))*L; A*=exp(-t*K*2.0); } else if(m==1) A*=exp(-t*vec3(.20,.13,.15));
    p+=r*t; int nx=md(p+r*1.2e-3); if(nx==m) { p+=r*4e-4; continue; }
    vec3 q=w==0?on(p,-1.):w==1?on(p,1.):w==2?bn(p-cc(-1.),CH):w==3?bn(p-cc(1.),CH):bn(p-lc,lh);
    if(w<2&&q.z>.9&&lab(p,uv)){ col+=A*vec3(.011,.012,.013); done=true; break; }
    if(abs(p.y-uLv)<2e-3&&m!=1&&nx!=1) q=normalize(vec3(uTilt+.012*sin(p.z*19.+uTime*1.3),sign(q.y),.012*sin(p.x*17.+uTime)));
    if(dot(r,q)>0.) q=-q; float n1=m==0?1.:m==1?1.5:1.36,n2=nx==0?1.:nx==1?1.5:1.36,c=-dot(r,q),f=fres(c,n2/n1);
    if(f>=.999){ r=reflect(r,q); p+=q*1e-3; continue; }
    if(f>.02) col+=A*f*room(normalize(R*reflect(r,q)))*.8; A*=1.-f; r=normalize(refract(r,q,n1/n2)); m=nx; p-=q*6e-4; if(max(A.r,A.g)<.012) { done=true; break; }
  } if(!done) col+=A*(uSky*.6+uGold*.14*uTint+uLit*.05); return col; }`;
const GLASS = `precision highp float; varying vec3 vP,vN; uniform float uDew,uFade,uClock,uLiq,uSun; ${NOISE} ${AIR} ${WALK}
/* beads that cling and runners that slide: normal and cover */
vec3 dew(vec2 p){ vec2 o=vec2(0.); float a=0.; for(int k=0;k<3;k++){ float s=k==0?5.:k==1?11.:21.; vec2 q=p*s; float id0=h21(vec2(floor(q.x),float(k)*7.)); if(k==0){ q.y+=step(.55,id0)*uClock*.15*s*(.5+id0); q.x+=.18*sin(q.y*1.7+id0*40.); } vec2 i=floor(q),f=fract(q)-.5; float h=h21(i+float(k)*31.); if(h>uDew*(k==2?.75:.62)) continue; vec2 c=(vec2(h21(i+3.1),h21(i+9.7))-.5)*.5; float R=.10+.17*fract(h*57.); vec2 d=(f-c)*vec2(1.,k==0?.62:.88); float l=length(d); if(l<R){ float z=l/R; o+=d/R*z*.62; a=max(a,smoothstep(1.,.72,z)); } if(k==0&&id0>.55&&l>=R){ float tr=smoothstep(.055,.015,abs(f.x-c.x))*smoothstep(c.y,c.y+.1,f.y)*smoothstep(.5,.2,f.y); o.x+=(f.x-c.x)*4.*tr; a=max(a,tr*.3); } } return vec3(o,a); }
void main(){ vec3 eye=(uInv*vec4(cameraPosition,1.)).xyz,d=normalize(vP-eye); mat3 R=mat3(uMat); float s=vP.x<0.?-1.:1.; vec3 n=uLiq>.5?normalize(vN):on(vP,s),col; vec2 u; int m=md(vP+d*1.5e-3);
  if(uS>.002&&uLiq<.5&&m!=1&&abs(vP.x-s*uS)<3e-3) col=m==2?walk(vP,refract(d,n,1./1.36),2,vec3(1.)):walk(vP,d,0,vec3(1.));
  else { vec3 w=vec3(0.); if(uLiq<.5&&uDew>.01&&abs(n.z)>.9){ w=dew(vP.xy+s*uS*.37)*smoothstep(.68,.56,abs(vP.x-s*uS)); gSoft=w.z*1.6; n=normalize(n+vec3(w.xy,0.)*w.z); }
    float c0=clamp(-dot(d,n),.001,1.),e=uLiq>.5?1.36:1.5,F=fres(c0,e); vec3 rr=normalize(R*reflect(d,n)),wp=(uMat*vec4(vP,1.)).xyz;
    if(uLiq<.5&&on(vP,s).z>.9&&lab(vP,u)){ vec4 t=texture2D(uLabel,u); col=t.rgb*(vec3(.95,.93,.90)*(uLit*1.3+.25)+uGold*.07*(1.+uSun)+uSky*2.)*(.86+.3*u.y)+F*room(rr)*.7; if(w.z>.01) col+=w.z*(pow(max(0.,dot(n,normalize(vec3(-.3,.8,.5)))),9.)*.16); }
    else { if(m==0) m=uLiq>.5?2:1; col=F*(rr.z<0.&&rr.y>-.05?seen(wp,rr,.5):room(rr))+walk(vP,refract(d,n,1./e),m,vec3(1.-F)); float rim=pow(1.-c0,3.5),ed=smoothstep(.985,.80,max(abs(n.x),max(abs(n.y),abs(n.z)))); col+=(uLit*.10+uGold*.13)*rim+(uLit*.03+uGold*.07)*ed*(1.-w.z)*(uLiq>.5?0.:1.); } }
  if(uFade<1.) col=mix(textureLod(uBg,gl_FragCoord.xy/uRes,0.).rgb,col,uFade); if(!(dot(col,vec3(1.))>=0.)) col=uSky+uGold*uTint*.2; gl_FragColor=vec4(min(col,vec3(6.)),1.); }`;
/* vP is in the space of the whole bottle, wherever the part has gone */
const VERT = 'varying vec3 vP,vN; uniform mat4 uInv; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=(uInv*w).xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }';
export const lathe = (L, n = 48) => new T.LatheGeometry(L.map((p) => new T.Vector2(...p)), n);
/* clear things outside the bottle: the tube when it is lifted, the ring that becomes the shelf */
export function clear(U, { vert = 'vec3 P=position,Nn=normal;', attr = '', k = 1, tint = '#ffffff', own = {} } = {}) {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, uFade: { value: 1 }, uK: { value: k }, uC: { value: lin(tint) }, ...own }, vertexShader: `${attr} varying vec3 vW,vN,vV; void main(){ ${vert} vec4 w=modelMatrix*vec4(P,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*Nn); vV=normalize(mat3(viewMatrix)*vN); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vW,vN,vV; uniform float uFade,uK; uniform vec3 uC; ${AIR} void main(){ vec3 d=normalize(vW-cameraPosition),n=normalize(vN); float s=dot(d,n)<0.?1.:-1.; n*=s; float c=clamp(-dot(d,n),.001,1.),F=fres(c,1.5),e=1.-c; vec2 uv=gl_FragCoord.xy/uRes,o=-normalize(vV).xy*s*pow(e,2.)*.04*uK*vec2(uRes.y/uRes.x,1.); vec3 bg=uMirror>.5?uSky*.5:textureLod(uBg,clamp(uv+o,.002,.998),.3+e).rgb; vec3 col=bg*uC*mix(.94,.55,pow(e,3.))+F*room(reflect(d,n))+(uLit*.16+uGold*.16)*pow(e,3.); gl_FragColor=vec4(mix(textureLod(uBg,uv,0.).rgb,col,uFade),1.); }` });
}
function square(a, r, hole) { const s = new T.Shape(), l = a - r; s.moveTo(a, -l); s.lineTo(a, l); s.absarc(l, l, r, 0, Math.PI / 2); s.lineTo(-l, a); s.absarc(-l, l, r, Math.PI / 2, Math.PI); s.lineTo(-a, -l); s.absarc(-l, -l, r, Math.PI, Math.PI * 1.5); s.lineTo(l, -a); s.absarc(l, -l, r, -Math.PI / 2, 0); if (hole) { const h = new T.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; }
/* a hollow cap .62 x .62 x .72 */
function capGeo() { const o = { steps: 1, curveSegments: 14, bevelEnabled: true, bevelSegments: 4 }, wall = new T.ExtrudeGeometry(square(.31 - .012, .06, .272), { ...o, depth: .556, bevelThickness: .012, bevelSize: .012 }), top = new T.ExtrudeGeometry(square(.31 - .03, .06), { ...o, depth: .09, bevelThickness: .03, bevelSize: .03 }); for (const g of [wall, top]) g.rotateX(-Math.PI / 2); wall.translate(0, .012, 0); top.translate(0, .60, 0); return [wall, top]; }
const half = (w, h, d, r, s) => { const g = rounded(w, h, d, r), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getX(i) * s < 0) P.setX(i, 0); g.translate(0, h / 2, 0); return g; };
export function makeKit(U, merge, label, steel) {
  const body = [-1, 1].map((s) => half(1.5, 1.7, .6, .1, s)), liq = rounded(1, 1, 1, .012, 2), cap = merge(capGeo().map((g) => [g, '#ffffff'])), tube = new T.CylinderGeometry(.034, .034, 1.42, 20, 1, true).translate(0, 1.01, 0);
  const head = merge([[lathe([[0, 1.70], [.262, 1.70], [.27, 1.708], [.27, 1.79], [.262, 1.80], [.205, 1.805], [.20, 1.815], [.20, 1.86], [.19, 1.87], [0, 1.87]]), '#ffffff'], [lathe([[0, 1.87], [.125, 1.87], [.135, 1.88], [.135, 2.05], [.118, 2.076], [.05, 2.08], [0, 2.075]]), '#ffffff'], [new T.CylinderGeometry(.022, .03, .02, 16).rotateX(Math.PI / 2).translate(0, 1.975, .136), '#5a5c5e']]);
  return (tint) => {
    const root = new T.Group(), u = (v) => ({ value: v }), own = { uMat: u(new T.Matrix4()), uInv: u(new T.Matrix4()), uTint: u(lin(tint)), uLq: u(new T.Vector3(.66, 0, .21)), uS: u(0), uLv: u(1.38), uDew: u(0), uFade: u(1), uGlow: u(.6), uTube: u(.30), uTilt: u(0), uLabel: u(label) }, mk = (q) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: GLASS, uniforms: { ...U, ...own, uLiq: u(q) } }), gm = mk(0), lm = mk(1);
    const H = body.map((g) => { const m = new T.Mesh(g, gm); m.layers.set(1); return m; }), L = new T.Mesh(liq, lm); L.layers.set(1);
    const black = new T.MeshPhysicalMaterial({ color: lin('#131618').multiplyScalar(.8), roughness: .30, clearcoat: 1, clearcoatRoughness: .10 }), C = new T.Mesh(cap, black), st = Object.assign(steel.clone(), { onBeforeCompile: steel.onBeforeCompile, customProgramCacheKey: steel.customProgramCacheKey, vertexColors: true }), Sp = new T.Group(), Hd = new T.Mesh(head, st), Tb = new T.Mesh(tube, clear(U, { k: .5 })); Tb.layers.set(1); Sp.add(Hd, Tb); root.add(...H, L, C, Sp);
    return { root, own, cap: C, spray: Sp, parts: [H[0], H[1], L],
      open(c, s, h, settle = 0) { own.uS.value = h; H[0].position.x = -h; H[1].position.x = h; C.position.y = 1.78 + c; Sp.position.y = s; own.uTube.value = .30 + s; Tb.visible = s > .02; const k = Math.min(1, h / .25), w = .66 - .06 * k, d = .21 - .01 * k, t = 1.38 + settle; own.uLq.value.set(w, 0, d); own.uLv.value = t; L.visible = h > .012; L.scale.set(w * 2 - .002, t - .18, d * 2 - .002); L.position.y = (t + .18) / 2; },
      sync() { root.updateWorldMatrix(true, true); own.uMat.value.copy(root.matrixWorld); own.uInv.value.copy(root.matrixWorld).invert(); },
      fade(v) { own.uFade.value = Tb.material.uniforms.uFade.value = v; root.visible = v > .005; for (const m of [black, st]) { m.transparent = v < 1; m.opacity = v; } } };
  };
}
