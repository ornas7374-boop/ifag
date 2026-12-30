import * as T from 'three';
/* Three worlds share one shape of valley. Every shader asks worldAt() which world a pixel belongs to:
   mode 0 burns from world A into world B around a point, mode 1 shows all three side by side. */
export const U = { uRes: { value: new T.Vector2(1, 1) }, uMode: { value: 0 }, uP: { value: 0 }, uC: { value: new T.Vector2(.5, .5) }, uA: { value: new T.Vector3(1, 0, 0) }, uB: { value: new T.Vector3(0, 1, 0) }, uSplit: { value: new T.Vector2(.24, .76) }, uT: { value: 0 }, uPaper: { value: 0 }, uVoid: { value: 0 }, uMouse: { value: new T.Vector2() }, uShow: { value: 1 }, uSlide: { value: 0 } };
export const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
export const MASK = `uniform vec2 uRes,uC,uSplit; uniform float uMode,uP,uT; uniform vec3 uA,uB;
${NOISE}
float wav(float y){ return mix(-.085,.095,smoothstep(.10,.98,y))+.010*sin(y*8.+uT*.5); }
vec4 worldAt(vec2 px){ vec2 v=px/uRes;
  if(uMode<.5){ if(uP<=.001) return vec4(uA,0.); if(uP>=.999) return vec4(uB,0.);
    float as=uRes.x/uRes.y; vec2 q=v*vec2(as,1.); float n=fbm(q*2.3+uB.xy*9.)*1.05+fbm(q*8.+3.)*.34; float f=length((v-uC)*vec2(as,1.))+(n-.66)*.78, R=uP*(as*.86+.78)-.42, d=f-R; return vec4(mix(uA,uB,smoothstep(.010,-.010,d)),(d>0.?exp(-d*34.):exp(d*10.)*.55)*smoothstep(0.,.06,uP)*smoothstep(1.,.9,uP)); }
  float b1=uSplit.x+wav(v.y), b2=uSplit.y+wav(v.y), k=1.6/uRes.x, l=smoothstep(b1-k,b1+k,v.x), r=smoothstep(b2-k,b2+k,v.x); float e=exp(-min(abs(v.x-b1),abs(v.x-b2))*uRes.x/uRes.y*85.);
  return vec4(1.-l,l*(1.-r),r,e); }`;
const COVER = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
/* the painted valley, its drifting fog, the dark room and the paper */
export function backdrop(tex, depth) {
  const own = { p0: { value: tex[0] }, p1: { value: tex[1] }, p2: { value: tex[2] }, dm: { value: depth }, uCover: { value: new T.Vector2(1, 1) }, uPush: { value: 0 }, uFog: { value: 1 }, uGlow: { value: new T.Vector4(.5, .5, 0, 0) } };
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, ...own }, vertexShader: COVER, fragmentShader: `varying vec2 v; uniform sampler2D p0,p1,p2,dm; uniform vec2 uCover,uMouse; uniform vec4 uGlow; uniform float uPush,uFog,uPaper,uVoid,uShow,uSlide; ${MASK}
  vec2 look(vec2 v){ vec2 u=(v-.5)*uCover/1.07; u.y+=.012; vec2 w=u; for(int i=0;i<2;i++){ float d=texture2D(dm,w+.5).r; w=u/(1.+uPush*(.45+d*.30))-uMouse*(d-.30)*.014; } return clamp(w+.5,.001,.999); }
  void main(){ vec4 W=worldAt(gl_FragCoord.xy); float as=uRes.x/uRes.y; vec3 c=vec3(0.); vec2 s=v; 
    if(uPaper<.999&&uVoid<.999){ vec2 q=look(v+vec2(0.,uSlide*.10)); if(W.x>.001) { vec3 k=texture2D(p0,q).rgb; c+=W.x*pow(k,vec3(1.0))*mix(.20,1.10,smoothstep(.03,.30,dot(k,vec3(.33))+.10*smoothstep(.45,.18,v.y)))*vec3(.96,1.,1.07); } if(W.y>.001) c+=W.y*texture2D(p1,q).rgb*1.02; if(W.z>.001) c+=W.z*texture2D(p2,q).rgb*mix(vec3(.80,.835,.86),vec3(.93,.95,.96),smoothstep(.75,.25,v.y)); }
    float f1=fbm(vec2(s.x*as*1.5-uT*.030,s.y*3.4+uT*.012)), f2=fbm(vec2(s.x*as*2.6+uT*.022,s.y*5.-uT*.015)+f1);
    float band=smoothstep(.56,.06,s.y+(f1-.5)*.34)*(.35+.75*f2); vec3 fc=W.x*vec3(.40,.435,.50)+W.y*vec3(.92,.33,.38)+W.z*vec3(.72,.78,.78);
    c=mix(c,fc,clamp(band*uFog,0.,1.)*.62);
    float g=exp(-dot((s-uGlow.xy)*vec2(as,1.),(s-uGlow.xy)*vec2(as,1.))*uGlow.w); c+=(W.x*vec3(1.,.62,.32)+W.y*vec3(1.,.55,.55)+W.z*vec3(.6,.9,.2))*g*uGlow.z*(.35+band);
    vec3 ec=mix(uB.x>.5?vec3(.6,.7,.9):uB.y>.5?vec3(1.5,.42,.42):vec3(1.2,1.5,.35),vec3(1.7,.62,.55),step(.5,uMode)); c=mix(c,ec,clamp(W.w*(uMode>.5?.9:.75),0.,1.));
    vec3 vd=vec3(.0022,.0024,.0032)+vec3(.30,.33,.38)*smoothstep(.50,-.10,s.y+(f1-.5)*.30)*(.25+.9*f2)*.62; c=mix(c,vd,uVoid);
    if(uPaper>.001){ float d=fbm(vec2(s.x*as*1.2+s.y*2.2,s.y*1.1-s.x*.7)*1.6); vec3 pc=vec3(.765,.765,.785)*(.975+.05*d)-.035*smoothstep(.2,1.1,length((s-vec2(.42,.55))*vec2(as*.7,1.))); float k=smoothstep(0.,.55,uPaper*1.55-s.y*.55+(f1-.5)*.5*(1.-uPaper)); c=mix(c,pc,max(k,smoothstep(.9,1.,uPaper))); }
    gl_FragColor=vec4(c*uShow,1.); }` });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -20; o.own = own; return o;
}
/* cut-out pictures placed on the screen: x,y from -.5 to .5, size as a share of the unit (see main.js) */
const plane = new T.PlaneGeometry(1, 1);
export function sprite(tex, s) {
  const own = { t: { value: tex }, r: { value: new T.Vector4(...(s.r || [0, 0, 1, 1])) }, at: { value: new T.Vector4(0, 0, 0, 1) }, rot: { value: 0 }, sz: { value: new T.Vector2(1, 1) }, mine: { value: new T.Vector3(...s.w) }, tint: { value: new T.Vector3(...(s.tint || [1, 1, 1])) }, blur: { value: s.blur || 0 } };
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, ...own }, vertexShader: 'uniform vec2 sz,uRes; uniform vec4 at,r; uniform float rot; varying vec2 k; void main(){ k=r.xy+uv*r.zw; float c=cos(rot),s=sin(rot); vec2 p=position.xy*sz; p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+at.xy; gl_Position=vec4(p/uRes*2.,0.,1.); }',
    fragmentShader: `varying vec2 k; uniform sampler2D t; uniform vec4 at; uniform vec3 mine,tint; uniform float blur; ${MASK} void main(){ vec4 c=texture2D(t,k,blur); if(c.a<.004||at.w<.003) discard; float w=dot(worldAt(gl_FragCoord.xy).xyz,mine); if(w<.01) discard; float a=c.a*at.w*w; gl_FragColor=vec4(c.rgb*tint,a); }` });
  const o = new T.Mesh(plane, m); o.frustumCulled = false; o.renderOrder = s.front ? 30 : 5; o.own = own; o.s = s; return o;
}
/* petals in the pink world, dust in the grey one, seeds in the green one */
export function drift(n = 150) {
  const g = new T.InstancedBufferGeometry(); g.index = plane.index; g.attributes.position = plane.attributes.position; g.attributes.uv = plane.attributes.uv; const a = new Float32Array(n * 4), b = new Float32Array(n * 4); let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const w = i < n * .56 ? 1 : i < n * .8 ? 0 : 2; a.set([R(), R(), R(), R()], i * 4); b.set([w, w === 1 ? .007 + .026 * Math.pow(R(), 3) : .002 + .004 * R(), .4 + R(), R()], i * 4); }
  g.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n; const own = { uAmt: { value: 1 }, uWind: { value: 0 }, uUnit: { value: 900 } };
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, ...own }, vertexShader: `attribute vec4 a,b; uniform vec2 uRes,uMouse; uniform float uT,uAmt,uWind,uUnit; varying vec2 k; varying vec4 vB; varying float o; void main(){ k=uv*2.-1.; vB=b; float t=uT*(.028+.05*b.z)+a.w; float y=1.12-fract(t+a.y)*1.26, x=fract(a.x+uWind*(.3+b.z*.5)+.035*sin(t*9.+a.z*6.28)); vec2 c=(vec2(x,y)-.5)*1.12+uMouse*(b.y*.9); float an=a.z*6.28+uT*(b.z-.9)*.7, f=cos(uT*(.6+b.z)+a.w*9.); vec2 p=position.xy*b.y*uUnit*2.*vec2(1.,.35+.65*abs(f)); p=vec2(p.x*cos(an)-p.y*sin(an),p.x*sin(an)+p.y*cos(an)); o=uAmt; gl_Position=vec4((c*uRes+p)/uRes*2.,0.,1.); }`,
    fragmentShader: `varying vec2 k; varying vec4 vB; varying float o; ${MASK} void main(){ if(o<.01) discard; vec4 W=worldAt(gl_FragCoord.xy); float w=vB.x<.5?W.x:vB.x<1.5?W.y:W.z; if(w<.5) discard; vec3 c; float a; if(vB.x>.5&&vB.x<1.5){ vec2 q=k; float w1=mix(.10,.66,smoothstep(-1.05,.30,k.y))*sqrt(max(0.,1.-pow(max(k.y,-.98)*.98,4.))); float nt=.90-.06*exp(-pow(k.x*7.,2.))-k.x*k.x*.34; a=smoothstep(w1,w1-.10,abs(k.x))*smoothstep(nt,nt-.10,k.y); float s=clamp(.50+.45*k.y+.22*k.x*sign(vB.w-.5),0.,1.); float cr=1.-.20*exp(-pow((k.x-.12*sin(k.y*3.))*9.,2.))*smoothstep(.6,-.4,k.y); c=mix(vec3(.86,.36,.42),vec3(1.,.84,.83),s)*cr; if(vB.w>.72) c=mix(vec3(.80,.03,.28),vec3(1.,.16,.46),s); } else { a=smoothstep(1.,.0,length(k))*(vB.x<.5?.5:.55); c=vB.x<.5?vec3(.75,.8,.9):vec3(.55,.75,.12); } a*=o; if(a<.01) discard; gl_FragColor=vec4(c,a); }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 31; o.own = own; return o;
}
/* the spray: soft puffs that leave the nozzle, slow down and thin out */
export function spray(n = 90) {
  const g = new T.InstancedBufferGeometry(); g.index = plane.index; g.attributes.position = plane.attributes.position; g.attributes.uv = plane.attributes.uv; const at = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(T.DynamicDrawUsage); g.setAttribute('at', at); g.instanceCount = n; const P = Array.from({ length: n }, () => ({ l: 1, x: 0, y: 0, vx: 0, vy: 0, d: 1, s: 0 })); let k = 0, acc = 0;
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uRes: U.uRes, uT: U.uT, col: { value: new T.Vector3(.8, .84, .9) } }, vertexShader: 'attribute vec4 at; uniform vec2 uRes; varying vec2 v; varying float o; varying vec2 c; void main(){ v=uv*2.-1.; o=at.w; c=at.xy; gl_Position=vec4((at.xy+position.xy*at.z)/uRes*2.,0.,1.); }', fragmentShader: `varying vec2 v,c; varying float o; uniform float uT; uniform vec3 col; ${NOISE} void main(){ float r=length(v); if(r>1.||o<.003) discard; float n=fbm(v*1.7+c*.01+uT*.12); float a=pow(1.-r,1.4)*smoothstep(.18,.75,n+.25*(1.-r))*o; gl_FragColor=vec4(col,a); }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 40; o.visible = false;
  o.puff = (x, y, vx, vy, size, unit) => { const p = P[k = (k + 1) % n]; Object.assign(p, { l: 0, d: .9 + Math.random() * .8, x, y, vx: vx * unit, vy: vy * unit, s: unit * size * (.7 + Math.random() * .7) }); };
  o.step = (dt, amt, x, y, dx, dy, unit) => { acc += dt * amt * 46; while (acc > 1) { acc--; const p = P[k = (k + 1) % n], a = (Math.random() - .5) * .30, v = unit * (.75 + .6 * Math.random()); Object.assign(p, { l: 0, d: 1.5 + Math.random() * 1.6, x, y, vx: (dx * Math.cos(a) - dy * Math.sin(a)) * v, vy: (dx * Math.sin(a) + dy * Math.cos(a)) * v, s: unit * (.022 + .02 * Math.random()) }); }
    let on = false; P.forEach((p, i) => { p.l += dt / p.d; if (p.l >= 1) { at.setXYZW(i, 0, 0, 0, 0); return; } on = true; const k = Math.exp(-dt * 2.3); p.vx *= k; p.vy = p.vy * k + unit * .02 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += unit * .20 * dt; at.setXYZW(i, p.x, p.y, p.s, .34 * Math.min(1, p.l * 9) * Math.pow(1 - p.l, 1.4)); }); at.needsUpdate = true; o.visible = on; };
  return o;
}
