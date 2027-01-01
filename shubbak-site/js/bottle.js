/* The bottle. One shader follows each ray through the glass, the hollow and the perfume, bending it at every surface, and then reads the picture of the room behind. */
import * as T from 'three';
export const BODY = new T.Vector3(.9, 1.05, .45), CAP_Y = 1.2;
export const lin = (h) => new T.Color(h);
/* the colour that comes out as `h` after the ACES curve */
export const flat = (h) => { const c = new T.Color(h), f = (y) => { const a = 2.43 * y - 2.51, b = .59 * y - .03, k = .14 * y; return (-b - Math.sqrt(b * b - 4 * a * k)) / (2 * a); }; return new T.Color(f(c.r), f(c.g), f(c.b)); };
export const gl = (c) => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
export const NOISE = /* glsl */`float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export function rounded(w, h, d, r, n = 4) {
  const s = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, b = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.copy(v).normalize(); N.setXYZ(i, q.x, q.y, q.z); P.setXYZ(i, b[0] * Math.sign(v.x) + q.x * r, b[1] * Math.sign(v.y) + q.y * r, b[2] * Math.sign(v.z) + q.z * r); }
  /* the flat middles keep a straight normal */
  const S = (k, a) => { const m = Math.max(Math.abs(a.x), Math.abs(a.y), Math.abs(a.z)); return m > .94 ? a.set(Math.abs(a.x) === m ? Math.sign(a.x) : 0, Math.abs(a.y) === m ? Math.sign(a.y) : 0, Math.abs(a.z) === m ? Math.sign(a.z) : 0) : a; };
  for (let i = 0; i < P.count; i++) { S(i, v.fromBufferAttribute(N, i)); N.setXYZ(i, v.x, v.y, v.z); } return g;
}
const VERT = 'varying vec3 vP,vW; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const FRAG = /* glsl */`precision highp float; varying vec3 vP,vW;
uniform mat4 uMat,uInv,uVP; uniform sampler2D uBg; uniform vec3 uTint,uLit,uSky,uFloorC; uniform float uTime,uSun,uBackZ,uFloor,uGlint,uFade,uRip,uNight,uPtr,uPale; uniform vec2 uRes;
const vec3 B=vec3(.45,.525,.225), C=vec3(.39,.43,.165), CO=vec3(0.,.045,0.); const float LV=.305;
vec2 slab(vec3 o,vec3 d,vec3 h){ vec3 i=1./(d+vec3(1e-6)),a=(-h-o)*i,b=(h-o)*i,n=min(a,b),f=max(a,b); return vec2(max(n.x,max(n.y,n.z)),min(f.x,min(f.y,f.z))); }
vec3 rn(vec3 p,vec3 h,float r){ vec3 k=clamp(p,-(h-r),h-r); return normalize(p-k+sign(p)*step(h-1e-3,abs(p))*1e-4); }
float fres(float c,float e){ float g2=e*e-1.+c*c; if(g2<0.) return 1.; float g=sqrt(g2),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*a*a*(1.+b*b); }
float card(vec3 d,vec3 n,vec2 s,float b){ float t=dot(d,n); if(t<=.03) return 0.; vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u); vec2 p=abs(vec2(dot(d,u),dot(d,v))/t),e=smoothstep(s+b,s-b,p); return e.x*e.y; }
/* what stands around the bottle where the picture of the room does not reach: tall soft lights, the window, dark walls */
vec3 room(vec3 d){ vec3 c=mix(vec3(.010,.0085,.008),vec3(.045,.030,.022),smoothstep(-.3,.9,d.y))*(1.+uPale*5.);
  c+=uLit*card(d,normalize(vec3(-.86,.10,.34)),vec2(.20,.95),.05)*2.1; c+=uLit*card(d,normalize(vec3(.94,.05,.22)),vec2(.07,1.1),.03)*1.9; c+=uLit*card(d,normalize(vec3(-.35,.62,.72)),vec2(.34,.16),.10)*.55;
  c+=uLit*smoothstep(.55,1.,d.y)*.35; c+=uSky*smoothstep(.1,-.7,d.z)*smoothstep(-.25,.15,d.y)*.8; return c; }
vec3 seen(vec3 o,vec3 d,float soft){ vec3 r=room(d); float t=1e4; if(d.z<-.03) t=(uBackZ-o.z)/d.z; if(d.y<-.03){ float f=(uFloor-o.y)/d.y; if(f>=-.02&&f<t){ t=max(f,.001); } } if(t>9e3||t<0.) return r;
  vec4 q=uVP*vec4(o+d*t,1.); if(q.w<=0.) return r; vec2 u=q.xy/q.w; vec2 e=smoothstep(vec2(1.08),vec2(.86),abs(u)); float k=e.x*e.y; return mix(r,textureLod(uBg,clamp(u*.5+.5,.002,.998),.6+t*.05+soft).rgb,k); }
void main(){
  vec3 eye=(uInv*vec4(cameraPosition,1.)).xyz, d=normalize(vP-eye), n=rn(vP,B,.06); float c0=clamp(-dot(d,n),.001,1.), F=fres(c0,1.5); mat3 R=mat3(uMat);
  vec3 rr=normalize(R*reflect(d,n)); vec3 col=F*(rr.z<0.&&rr.y>-.05?seen(vW,rr,.5):room(rr)); vec3 p=vP,r=refract(d,n,1./1.5),A=vec3(1.-F); int m=0;
  float lv=LV+uRip*(sin(vP.x*14.+uTime*1.7)+.6*sin(vP.x*9.-uTime*1.1));
  vec3 K=-log(max(uTint,vec3(.004)))*3.2+vec3(.05);
  for(int k=0;k<9;k++){
    float t; vec3 q; float n1,n2; int nx;
    if(m==0){ t=slab(p,r,B).y; vec2 s=slab(p-CO,r,C); n1=1.5; if(s.x>1e-4&&s.x<s.y&&s.x<t){ t=s.x; vec3 h=p+r*t; q=rn(h-CO,C,.07); nx=h.y<lv?2:1; n2=nx==2?1.36:1.; } else { q=-rn(p+r*t,B,.06); nx=3; n2=1.; } }
    else { n1=m==2?1.36:1.; t=slab(p-CO,r,C).y; q=-rn(p+r*t-CO,C,.07); nx=0; n2=1.5; float f=(lv-p.y)/(abs(r.y)<1e-5?1e-5:r.y); if(f>1e-4&&f<t){ t=f; q=vec3(0.,m==2?-1.:1.,0.); nx=m==2?1:2; n2=m==2?1.:1.36; } }
    t=max(t,0.);
    if(m==2){ vec3 h=p+r*t*.5; float side=.35+.65*smoothstep(.45,-.35,h.x), up=.35+.65*smoothstep(-.42,.32,h.y); col+=A*uTint*(1.-exp(-t*3.2))*(uSun*.34*side*up+uLit*.16*up+uNight*.13); A*=exp(-t*K); } else if(m==0) A*=exp(-t*vec3(.10,.13,.17));
    p+=r*t; if(dot(r,q)>0.) q=-q; float c=-dot(r,q), f=fres(c,n2/n1);
    if(f>=.999){ r=reflect(r,q); p+=q*1e-4; continue; }
    vec3 o=refract(r,q,n1/n2);
    if(nx==3){ col+=A*(1.-f)*seen((uMat*vec4(p,1.)).xyz,normalize(R*o),float(max(k-2,0))*.9); A*=f; if(max(A.r,A.g)<.03||k>5) break; r=reflect(r,q); p+=q*1e-4; }
    else { A*=1.-f*.8; r=o; m=nx; p-=q*1e-4; }
  }
  float rim=pow(1.-c0,3.5); col+=uLit*rim*.30; float ed=smoothstep(.985,.80,max(abs(n.x),max(abs(n.y),abs(n.z)))); col+=uLit*ed*(.035+.10*uPtr*smoothstep(.5,-.2,abs(vP.x-uPtr*.3)));
  if(uGlint>=0.){ float g=(vP.x+vP.y*.45)-mix(-1.1,1.1,uGlint); col+=vec3(.72,.55,.42)*exp(-g*g*900.)*.55*step(.5,abs(n.z))+vec3(.9,.66,.48)*exp(-g*g*160.)*ed*.9; }
  if(uFade<1.) col=mix(textureLod(uBg,gl_FragCoord.xy/uRes,0.).rgb,col,uFade); gl_FragColor=vec4(col,1.); }`;
/* caps: smooth, ribbed, faceted. All hollow, so the raised cap shows its dark inside */
function outline(kind) { const s = new T.Shape(), a = .19;
  if (kind === 2) { const c = .085, L = [[a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c], [-a + c, -a], [a - c, -a]]; L.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
  const r = .035, pts = [], n = kind === 1 ? 200 : 64; for (let i = 0; i < n; i++) { let t = i / n * 4, e = Math.floor(t), f = (t - e) * 2 - 1, x = a, y = f * a; const lim = a - r; if (Math.abs(y) > lim) { const q = (Math.abs(y) - lim) / r, ang = q * Math.PI / 4; x = lim + r * Math.cos(ang); y = Math.sign(y) * (lim + r * Math.sin(ang)); } if (kind === 1) { const k = .0075 * (Math.cos(f * Math.PI * 9) - 1) / 2 * 1.6; x += k; } const c = [[1, 0], [0, 1], [-1, 0], [0, -1]][e]; pts.push(new T.Vector2(x * c[0] - y * c[1], x * c[1] + y * c[0])); } s.setFromPoints(pts); return s; }
function capGeo(kind) { const s = outline(kind), b = kind === 2 ? .04 : .016, hole = new T.Path(); hole.absarc(0, 0, .135, 0, Math.PI * 2, true); const o = { steps: 1, curveSegments: 24, bevelEnabled: true, bevelThickness: b, bevelSize: .016, bevelSegments: kind === 2 ? 1 : 3 }, top = new T.ExtrudeGeometry(s, { ...o, depth: .07 }); s.holes.push(hole); const wall = new T.ExtrudeGeometry(s, { ...o, depth: .30 - b, bevelThickness: .012 });
  for (const g of [top, wall]) g.rotateX(-Math.PI / 2); wall.translate(0, .012, 0); top.translate(0, .4 - .07 - b, 0); const g = new T.BufferGeometry(), A = [wall, top]; for (const k of ['position', 'normal', 'uv']) { const n = A.map((x) => x.attributes[k].array), m = new Float32Array(n[0].length + n[1].length); m.set(n[0]); m.set(n[1], n[0].length); g.setAttribute(k, new T.BufferAttribute(m, k === 'uv' ? 2 : 3)); } return g; }
const lathe = (L, n = 48) => new T.LatheGeometry(L.map((p) => new T.Vector2(...p)), n);
export function makeKit(U, metal) {
  const body = rounded(BODY.x, BODY.y, BODY.z, .06), caps = [0, 1, 2].map(capGeo), collar = lathe([[0, 0], [.172, 0], [.178, .006], [.178, .05], [.168, .06], [.160, .064], [.160, .135], [.150, .148], [.06, .15], [0, .15]]), atom = lathe([[0, 0], [.088, 0], [.092, .006], [.092, .085], [.086, .092], [.072, .094], [.070, .1], [.070, .15], [.064, .158], [0, .160]], 32), dot = new T.CircleGeometry(.011, 16);
  const dark = new T.MeshBasicMaterial({ color: 0x0b0908 }), tube = new T.MeshStandardMaterial({ color: 0xdad6d3, roughness: .2, transparent: true, opacity: .35 }); void tube;
  return (tint, kind) => {
    const root = new T.Group(), own = { uMat: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uTint: { value: lin(tint) }, uGlint: { value: -1 }, uFade: { value: 1 } }, glass = new T.Mesh(body, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, ...own } }));
    glass.position.y = BODY.y / 2; glass.layers.set(1); glass.onBeforeRender = () => { own.uMat.value.copy(glass.matrixWorld); own.uInv.value.copy(glass.matrixWorld).invert(); };
    /* light goes through glass, so its shadow is a broken one */
    const sh = new T.Mesh(body, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.position.copy(glass.position); sh.castShadow = true; sh.customDepthMaterial = new T.ShaderMaterial({ vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: '#include <packing>\nvarying vec3 p; void main(){ if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5&&abs(p.x)<.40&&abs(p.y)<.47) discard; gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }' });
    const mat = Object.assign(metal.clone(), { onBeforeCompile: metal.onBeforeCompile, customProgramCacheKey: metal.customProgramCacheKey }), cap = new T.Group(), cm = new T.Mesh(caps[kind], mat), co = new T.Mesh(collar, mat), at = new T.Mesh(atom, mat), dt = new T.Mesh(dot, dark); cm.castShadow = co.castShadow = true; cap.add(cm); cap.position.y = CAP_Y; co.position.y = 1.05; at.position.y = 1.2; dt.position.set(0, 1.315, .0705); root.add(glass, sh, co, at, dt, cap);
    return { root, cap, own, mat, fade(v) { own.uFade.value = v; root.visible = v > .005; mat.transparent = v < 1; mat.opacity = v; cm.castShadow = co.castShadow = sh.castShadow = v > .6; } };
  };
}
