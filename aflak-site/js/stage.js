import * as THREE from '../vendor/three.module.js';
import { wordmark, markLoops } from './letters.js';
import { keys, smooth, span, lerp, clamp, SLAB } from './score.js';

THREE.ColorManagement.enabled = false;
const V2 = THREE.Vector2, V3 = THREE.Vector3;
const FOV = 30, CAM = 10;

const NOISE = /* glsl */`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.6+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.12;}`;

const WALL_FRAG = /* glsl */`
uniform sampler2D uWord,uImg,uImgB; uniform float uTime,uZebra,uWordOn,uGlow,uMix,uAspect,uTilt; uniform vec2 uPtr;
varying vec2 vP; ${NOISE}
float zebra(vec2 p){
  float t=uTime*.045;
  vec2 w=vec2(vn(p*.36+t)-.5,vn(p*.33+9.-t)-.5);
  vec2 q=p+w*1.7; q+=.10*(vec2(vn(p*1.1+w*3.-t),vn(p*1.1+4.+w*3.))-.5);
  vec2 d=(q-vec2(4.4,-4.3))*vec2(.80,1.0); float a=atan(d.y,-d.x);
  float r=length(d);
  float s=r*(.92+.10*sin(a*2.+t))-a*.9;
  vec2 l=q-vec2(1.1,-1.55); s=mix(s,length(l*vec2(1.,.72))*1.05+.30,exp(-dot(l,l)*.55)*.9);
  float x=.5+.5*sin(s*6.2);
  float cut=.44+.16*(vn(q*.6+2.)-.5); float e=fwidth(x)*.9+.02;
  return smoothstep(cut-e,cut+e,x);
}
void main(){
  vec2 cell=vec2(.54,.56); vec2 g=vP/cell; vec2 id=floor(g); vec2 f=fract(g);
  float h=hash(id+.5), h2=hash(id*1.7+3.1);
  vec2 off=(vec2(h,h2)-.5)*.10; vec2 p=vP+off;            // each tile sits at its own depth
  float gap=min(min(f.x,1.-f.x)*cell.x,min(f.y,1.-f.y)*cell.y);
  float tile=smoothstep(.006,.018,gap);
  float face=.72+.28*h; 
  float light=exp(-dot(vP*vec2(.245,.33)-vec2(-.05,.02),vP*vec2(.245,.33)-vec2(-.05,.02))*1.15);
  light*=.55+.45*vn(vP*.35+uTime*.03);
  float z=zebra(p);
  vec3 col=vec3(.012,.013,.02);
  col+=vec3(.92,.92,.96)*z*light*uZebra*face;
  vec2 fg=fract(g*5.); float fine=1.-smoothstep(.0,.09,min(min(fg.x,1.-fg.x),min(fg.y,1.-fg.y)));
  col+=vec3(.30)*fine*z*light*uZebra*.55;
  // the picture passing in front lights the tiles in blocks
  vec2 iu=(id+.5)*cell/vec2(9.,5.4)+.5;
  vec3 im=mix(textureLod(uImg,iu,6.2).rgb,textureLod(uImgB,iu,6.2).rgb,uMix);
  im=mix(vec3(dot(im,vec3(.33))),im,1.9);
  float pulse=.35+.9*vn(id*.37+uTime*.35);
  float ring=exp(-dot(vP*vec2(.24,.36),vP*vec2(.24,.36))*1.1);
  col+=max(im,0.)*uGlow*ring*pulse*(.35+.65*h2)*1.6;
  // big word printed across the tiles
  vec2 wp=p; float ca=cos(uTilt),sa=sin(uTilt); wp=mat2(ca,sa,-sa,ca)*wp;
  wp.x*=1.+wp.x*.028; wp.x+=wp.y*-.06; vec2 wu=wp/vec2(9.3,3.75)+.5;
  float w=0.; if(wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.) w=texture2D(uWord,wu).r;
  float sweep=mix(1.,.45,smoothstep(.0,1.,abs(wu.x-.42)*1.5));
  col+=vec3(.78,.77,.8)*w*uWordOn*sweep*(.55+.45*h)*(.5+.7*vn(vP*.8+uTime*.1));
  float ptr=exp(-dot(vP-uPtr,vP-uPtr)*.9); col*=1.+ptr*.55;
  col*=mix(.16,1.,tile);
  gl_FragColor=vec4(col,1.);
}`;

const GLASS_FRAG = /* glsl */`
uniform sampler2D uBg,uBack,uEnvA,uEnvB; uniform float uEnv,uEnvMix; uniform vec2 uRes; uniform float uRough,uNoise,uTime,uFade; uniform vec3 uTint;
varying vec3 vN,vV,vO; ${NOISE}
vec3 spec(float x){return clamp(vec3(1.5-abs(4.*x-.55)*1.1,1.5-abs(4.*x-2.)*1.05,1.5-abs(4.*x-3.45)*1.1),0.,1.);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec3 n=normalize(vN),v=normalize(vV);
  vec3 b=texture2D(uBack,uv).xyz*2.-1.;
  // streaky ripples in the glass, as if it had been drawn while hot
  float k1=fbm(vO.xy*vec2(3.,7.)*uNoise+vO.z*3.), k2=fbm(vO.yx*vec2(9.,2.5)*uNoise+4.);
  vec3 nn=normalize(n+vec3(k1-.5,k2-.5,0.)*(.22+uRough*.6));
  vec3 bb=normalize(b+vec3(k2-.5,k1-.5,0.)*.35);
  vec3 acc=vec3(0.),ws=vec3(0.); float jit=hash(gl_FragCoord.xy)*.9;
  for(int i=0;i<12;i++){
    float x=(float(i)+jit)/12.; float eta=1./(1.16+.30*x);
    vec3 r=refract(-v,nn,eta); vec3 r2=refract(r,-bb,1./eta); if(dot(r2,r2)<.01) r2=reflect(r,bb);
    vec2 o=(r.xy*.20+r2.xy*.15); o.x*=uRes.y/uRes.x*1.2;
    o+=(vec2(hash(gl_FragCoord.xy+float(i)),hash(gl_FragCoord.yx-float(i)))-.5)*uRough*.09;
    vec3 s=texture2D(uBg,clamp(uv+o,.002,.998)).rgb; vec3 w=spec(x); acc+=s*w; ws+=w;
  }
  vec3 c=acc/ws;
  c=c*1.55+smoothstep(.06,.6,c)*.42;
  vec2 eu=vec2(.5)+n.xy*.28+vO.xy*.55+(vec2(k1,k2)-.5)*.35; vec3 ea=mix(textureLod(uEnvA,eu,4.2).rgb,textureLod(uEnvB,eu,4.2).rgb,uEnvMix);
  ea=mix(vec3(dot(ea,vec3(.33))),ea,1.7); ea/=.62+.75*dot(ea,vec3(.33)); float sh=.25+.95*smoothstep(.3,.7,fbm(vO.xy*4.+n.xy*2.+uTime*.1));
  c+=max(ea,0.)*uEnv*sh*.85;
  float mist=smoothstep(.35,.75,fbm(vO.xy*vec2(5.,2.2)+n.xy*1.7+3.)); c=mix(c,1.-exp(-c*1.5),.65); c+=vec3(.62,.62,.68)*mist*.26*(.45+.55*smoothstep(-.6,.5,vO.y+n.x*.4));                    // glass gathers light
  float fr=pow(1.-abs(dot(nn,v)),3.); vec3 rf=reflect(-v,nn);
  float strip=smoothstep(.72,.95,sin(rf.y*5.+rf.x*3.+1.))*.5+smoothstep(.55,.9,rf.y)*.5;
  c+=vec3(.75,.78,.9)*(fr*.42+strip*.13);
  gl_FragColor=vec4(c*uTint,uFade);
}`;

const CARD_VERT = /* glsl */`
uniform float uR,uW,uH,uA,uBend; varying vec2 vUv; varying float vE;
void main(){ vUv=uv; float a=uA+(uv.x-.5)*uW/uR; vec3 p=vec3(sin(a)*uR,(uv.y-.5)*uH,cos(a)*uR-uR);
  vE=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const CARD_FRAG = /* glsl */`
uniform sampler2D uImg; uniform float uFade,uAsp,uShift; varying vec2 vUv; varying float vE;
void main(){ vec2 u=vUv; float ia=1.73; if(uAsp>ia){u.y=(u.y-.5)*ia/uAsp+.5;}else{u.x=(u.x-.5)*uAsp/ia+.5;}
  u.x=(u.x-.5)*.94+.5-vE*uShift; vec3 c;
  float s=abs(vE)*.006; c.r=texture2D(uImg,u+vec2(s,0.)).r; c.g=texture2D(uImg,u).g; c.b=texture2D(uImg,u-vec2(s,0.)).b;
  float e=min(min(vUv.x,1.-vUv.x)*uAsp,min(vUv.y,1.-vUv.y)); c+=.5*(1.-smoothstep(.0,.007,e));
  c*=1.-.35*smoothstep(.1,.5,abs(vE));
  gl_FragColor=vec4(c*1.05,uFade); }`;

const HALL_FRAG = /* glsl */`
uniform sampler2D uWord,uA,uB; uniform float uMix,uWordOn,uTime,uRow,uLit; varying vec2 vP; ${NOISE}
void main(){
  vec2 p=vP; vec3 col=vec3(.010,.012,.014);
  vec2 iu=vec2(p.x*.055+.52,p.y*.095+.5); 
  vec3 a=textureLod(uA,fract(iu),3.4).rgb,b=textureLod(uB,fract(iu),3.4).rgb;
  vec3 im=mix(a,b,uMix); float l=dot(im,vec3(.33));
  float blot=smoothstep(.38,.60,fbm(p*vec2(1.1,.42)+vec2(uTime*.02,0.)))*(.6+.8*vn(p*2.6)); blot*=1.-.75*smoothstep(.70,.74,vn(p*1.7+5.))*step(p.y,1.4);
  float left=smoothstep(5.,-6.,p.x);
  col+=mix(vec3(l),im,.45)*(.06+.85*left)*(.22+.95*blot)*uLit;
  float row=3.1; float ry=p.y/row+.42; float ri=floor(ry); vec2 wu=vec2(p.x/12.6+uRow+ri*.13,fract(ry));
  float w=texture2D(uWord,vec2(fract(wu.x),wu.y)).r;
  col=mix(col,vec3(.86,.87,.86),w*uWordOn);
  vec2 c=vec2(.62); vec2 g=abs(fract(p/c+.5)-.5)*c; float px=fwidth(p.x);
  float ln=1.-smoothstep(0.,px*1.3,min(g.x,g.y)); col+=vec3(.5,.56,.54)*ln*.13*uLit;
  vec2 c2=c*2.; vec2 g2=abs(fract(p/c2+.5)-.5)*c2; float cr=(1.-smoothstep(px*.7,px*1.7,min(g2.x,g2.y)))*step(max(g2.x,g2.y),.10); col+=vec3(.9)*cr*uLit;
  gl_FragColor=vec4(col,1.); }`;

const PANEL_VERT = /* glsl */`
uniform float uR,uW,uH,uA,uFull,uY; varying vec2 vUv;
void main(){ vUv=uv; float a=uA+(uv.x-.5)*uW/uR; vec3 p=vec3(sin(a)*uR,(uv.y-.5)*uH+uY,-cos(a)*uR);
  vec4 c=projectionMatrix*modelViewMatrix*vec4(p,1.); float k=uFull;
  vec4 f=vec4((uv*2.-1.)*1.002,0.,1.); vec2 n=c.xy/max(c.w,.05);
  gl_Position=vec4(mix(n,f.xy,k),mix(c.z/c.w,0.,k),1.); }`;
const PANEL_FRAG = /* glsl */`
uniform sampler2D uImg; uniform float uFade,uAsp,uVeil,uZoom; varying vec2 vUv;
void main(){ vec2 u=vUv; float ia=1.73; if(uAsp>ia){u.y=(u.y-.5)*ia/uAsp+.5;}else{u.x=(u.x-.5)*uAsp/ia+.5;}
  u=(u-.5)*uZoom+.5; vec3 c=texture2D(uImg,u).rgb; float l=dot(c,vec3(.3,.59,.11));
  vec3 v=mix(vec3(l),c,.30)*vec3(.80,1.02,1.0); float left=smoothstep(.95,.25,vUv.x)*smoothstep(1.0,.55,vUv.y);
  v=v*mix(.98,.40,left)+vec3(.03,.16,.15)*left*.75; v*=mix(1.,.62,smoothstep(.62,.95,vUv.x)*smoothstep(.5,.1,vUv.y)); c=mix(c,v,uVeil); gl_FragColor=vec4(c,uFade); }`;

const OVER_FRAG = /* glsl */`
uniform sampler2D uHall; uniform vec2 uRes; uniform float uSheet,uCurve,uOpen,uGrad,uCA,uBlur,uDither,uLift,uTime,uOn; uniform vec4 uQ1,uQ2;
varying vec2 vUv; ${NOISE}
float side(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return (d.x*(p.y-a.y)-d.y*(p.x-a.x))/length(d);}
vec3 hall(vec2 u){ vec2 c=u-.5; float r=dot(c,c); vec3 o=vec3(0.); 
  float j=(hash(gl_FragCoord.xy+fract(uTime)*13.)-.5);
  for(int i=0;i<8;i++){ float k=(float(i)+j)/7.-.5; float a=float(i)*2.4+hash(gl_FragCoord.xy)*6.28*step(.001,uBlur);
    vec2 bl=vec2(cos(a),sin(a))*sqrt(float(i)/7.)*uBlur;
    vec2 s=c*(uCA*(.25+r*5.)); 
    o.r+=texture2D(uHall,u+bl+s*(.6+k*.5)).r; o.g+=texture2D(uHall,u+bl+s*k*.5).g; o.b+=texture2D(uHall,u+bl-s*(.6+k*.5)).b; }
  return o/8.; }
vec3 grad(vec2 u){ 
  vec2 q=u; q.x+=.06*sin(q.y*3.+uTime*.3); vec3 teal=vec3(.42,.86,.82),pale=vec3(.60,.98,.97),dk=vec3(.30,.60,.57);
  vec3 c=mix(dk,teal,smoothstep(-.1,.55,q.x*.7+q.y*.4)); c=mix(c,pale,smoothstep(.35,1.1,q.x+q.y*.15));
  float cv=.22+.50*sin(clamp(q.y*1.02+.02,0.,1.)*3.1416)-.26*q.y*q.y; float band=exp(-pow((q.x-cv)*4.6,2.)); 
  c=mix(c,vec3(.68,.68,.47),band*.9); c=mix(c,vec3(.90,.92,.70),exp(-pow((q.x-cv-.30)*3.6,2.))*smoothstep(.75,.0,q.y)*.75);
  c=mix(c,vec3(.33,.45,.95),smoothstep(.55,1.05,q.x)*smoothstep(.30,-.05,q.y)); 
  c=mix(c,vec3(.82,.55,.62),exp(-pow((q.y-1.02+q.x*.55)*5.5,2.))*smoothstep(.75,.1,q.x)*.8);
  return c; }
void main(){
  vec2 p=vec2(vUv.x,1.-vUv.y); float asp=uRes.x/uRes.y; vec4 o=vec4(0.);
  float x=p.x*2.-1.; float edge=1.-uSheet*1.25+uCurve*(1.-x*x);
  float aa=1.5/uRes.y; float sheet=smoothstep(edge-aa,edge+aa,p.y);
  vec3 paper=vec3(.905,.905,.918)-.03*smoothstep(.3,1.2,length((p-.5)*vec2(asp,1.)));
  o=vec4(paper,sheet*uOn);
  if(uOpen>0.){
    vec2 s=vec2(asp,1.),P=p*s,a=uQ1.xy*s,b=uQ1.zw*s,c=uQ2.xy*s,d=uQ2.zw*s; float bow=.012*sin(3.14159*clamp((p.y-uQ1.y)/(uQ2.w-uQ1.y),0.,1.))*(1.-uDither);
    float m=min(min(side(P,a,b),side(P+vec2(bow,0.),b,c)),min(side(P,c,d),side(P+vec2(bow*.4,0.),d,a)));
    float ins=smoothstep(-aa,aa,m)*uOpen;
    float v=clamp((p.y-uQ1.y)/(uQ2.w-uQ1.y),0.,1.); float lx=mix(uQ1.x,uQ2.z,v),rx=mix(uQ1.z,uQ2.x,v);
    vec2 u=vec2((p.x-lx)/max(rx-lx,.001),v);
    vec3 g=grad(u); g=mix(g,vec3(.95),.25*(1.-smoothstep(0.,.006,m))); 
    vec2 hu=vUv; hu.y-=uLift; vec3 h=hu.y<0.?vec3(.016,.02,.045):hall(hu);
    float n=hash(floor(gl_FragCoord.xy/1.5))*.26+.74*clamp(1.-dot(h,vec3(.33))*1.15,0.,1.);
    vec3 inner=mix(g,h,smoothstep(n-.24,n+.24,uDither*1.5-.22));
    o=mix(o,vec4(inner,1.),ins);
  }
  gl_FragColor=o; }`;

function text(word, { w, h, size, y = 0.5, font = '800', stretch = 'normal', pad = 0, fit = 0 }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = `${font} ${size}px Archivo`; g.textBaseline = 'middle'; g.textAlign = 'center';
  const m = g.measureText(word).width; const sx = fit ? (w * fit) / m : 1;
  g.setTransform(sx, 0, 0, 1, w / 2, h * y); g.fillText(word, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = THREE.RepeatWrapping;
  return t;
}
const shapeOf = ({ outer, hole }) => {
  const s = new THREE.Shape(outer.map((p) => new V2(...p)));
  if (hole) s.holes.push(new THREE.Path(hole.map((p) => new V2(...p))));
  return s;
};

export async function createStage(canvas, { works, halls, lite, onProgress }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  const loader = new THREE.TextureLoader(); let done = 0; const total = works.length + halls.length;
  const load = (src) => loader.loadAsync(src).then((t) => {
    t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    onProgress?.(++done / total); return t;
  });
  const [wt, ht] = await Promise.all([Promise.all(works.map((w) => load(w.img))), Promise.all(halls.map((w) => load(w.img)))]);
  await document.fonts.load('800 100px Archivo');

  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100); cam.position.z = CAM;
  const hallCam = new THREE.PerspectiveCamera(48, 1, 0.05, 100);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rtBg = new THREE.WebGLRenderTarget(4, 4, { samples: lite ? 0 : 4 });
  const rtN = new THREE.WebGLRenderTarget(4, 4); const rtH = new THREE.WebGLRenderTarget(4, 4, { samples: lite ? 0 : 4 });
  const mat = (o) => new THREE.ShaderMaterial(o);
  const PV = 'varying vec2 vP; void main(){ vP=position.xy; vec3 p=position; p.z-=p.x*p.x*.045+p.y*p.y*.02; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }';

  // ---- wall, wordmark
  const back = new THREE.Scene();
  const wallM = mat({ vertexShader: PV, fragmentShader: WALL_FRAG, uniforms: {
    uWord: { value: text('WORKS', { w: 1792, h: 666, size: 640, fit: 0.97, y: 0.56 }) }, uImg: { value: wt[0] }, uImgB: { value: wt[0] },
    uTime: { value: 0 }, uZebra: { value: 1 }, uWordOn: { value: 0 }, uGlow: { value: 0 }, uMix: { value: 0 }, uAspect: { value: 1.6 }, uTilt: { value: 0 }, uPtr: { value: new V2(9, 9) } } });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 11, 60, 30), wallM); wall.position.z = -2; back.add(wall);
  const wm = wordmark(); const wordG = new THREE.ShapeGeometry(wm.letters.map(shapeOf)); wordG.translate(-wm.width / 2, -0.5, 0);
  const wordM = new THREE.MeshBasicMaterial({ color: 0xf3f2f8, transparent: true }); const word = new THREE.Mesh(wordG, wordM); word.position.z = -1; back.add(word);

  // ---- glass
  const glassG = new THREE.ExtrudeGeometry(shapeOf(markLoops(1, 0.34, 0.2)), { depth: 0.15, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 1 });
  glassG.translate(0, 0, -0.06);
  const GV = 'varying vec3 vN,vV,vO; void main(){ vO=position; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-m.xyz; gl_Position=projectionMatrix*m; }';
  const glassM = mat({ vertexShader: GV, fragmentShader: GLASS_FRAG, transparent: true, uniforms: { uBg: { value: rtBg.texture }, uBack: { value: rtN.texture }, uRes: { value: new V2() }, uEnvA: { value: wt[0] }, uEnvB: { value: wt[0] }, uEnv: { value: 0 }, uEnvMix: { value: 0 }, uRough: { value: 0.1 }, uNoise: { value: 1 }, uTime: { value: 0 }, uFade: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } } });
  const backM = mat({ vertexShader: GV, fragmentShader: 'varying vec3 vN; void main(){ gl_FragColor=vec4(normalize(vN)*.5+.5,1.); }', side: THREE.BackSide });
  const glass = new THREE.Mesh(glassG, glassM); const glassScene = new THREE.Scene(); glassScene.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glassG, 28), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); glass.add(edges);

  // ---- cards on a drum in front of the wall
  const front = new THREE.Scene(); const ring = new THREE.Group(); front.add(ring);
  const cardG = new THREE.PlaneGeometry(1, 1, 40, 1);
  const cards = wt.map((t) => { const m = new THREE.Mesh(cardG, mat({ vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, transparent: true, depthTest: false,
    uniforms: { uImg: { value: t }, uR: { value: 7 }, uW: { value: 4 }, uH: { value: 2 }, uA: { value: 0 }, uFade: { value: 1 }, uAsp: { value: 1.75 }, uShift: { value: 0.09 }, uBend: { value: 0 } } })); m.frustumCulled = false; ring.add(m); return m; });

  // ---- service hall
  const hall = new THREE.Scene(); const HR = 9;
  const hallM = mat({ side: THREE.DoubleSide, vertexShader: `varying vec2 vP; void main(){ float a=position.x/${HR}.; vP=position.xy; vec3 p=vec3(sin(a)*${HR}.,position.y,-cos(a)*${HR}.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: HALL_FRAG,
    uniforms: { uWord: { value: text('SERVICE', { w: 2048, h: 520, size: 560, fit: 0.93, y: 0.56 }) }, uA: { value: ht[0] }, uB: { value: ht[0] }, uMix: { value: 0 }, uWordOn: { value: 1 }, uTime: { value: 0 }, uRow: { value: 0 }, uLit: { value: 1 } } });
  const hw = new THREE.Mesh(new THREE.PlaneGeometry(30, 14, 80, 1), hallM); hw.frustumCulled = false; hall.add(hw);
  const panels = ht.map((t) => { const m = new THREE.Mesh(cardG, mat({ vertexShader: PANEL_VERT, fragmentShader: PANEL_FRAG, transparent: true, depthTest: false,
    uniforms: { uImg: { value: t }, uR: { value: HR - 0.5 }, uW: { value: 4.6 }, uH: { value: 3 }, uA: { value: 1 }, uFull: { value: 0 }, uY: { value: 0 }, uFade: { value: 1 }, uAsp: { value: 1.6 }, uVeil: { value: 0 }, uZoom: { value: 1 } } })); m.frustumCulled = false; hall.add(m); return m; });

  // ---- white sheet, slab, doorway
  const overM = mat({ transparent: true, depthTest: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: OVER_FRAG,
    uniforms: { uHall: { value: rtH.texture }, uRes: { value: new V2() }, uSheet: { value: 0 }, uCurve: { value: 0 }, uOpen: { value: 0 }, uGrad: { value: 0 }, uCA: { value: 0 }, uBlur: { value: 0 }, uDither: { value: 0 }, uLift: { value: 0 }, uTime: { value: 0 }, uOn: { value: 1 }, uQ1: { value: new THREE.Vector4() }, uQ2: { value: new THREE.Vector4() } } });
  const over = new THREE.Scene(); over.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), overM));
  const copyM = mat({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,1.); }', uniforms: { t: { value: rtBg.texture } } });
  const copy = new THREE.Scene(); copy.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copyM));

  let W = 1, H = 1, vw = 1, vh = 1, portrait = false;
  function resize(w, h, dpr) {
    W = w; H = h; portrait = w / h < 0.9; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    [rtBg, rtN, rtH].forEach((r) => r.setSize(pw, ph)); glassM.uniforms.uRes.value.set(pw, ph); overM.uniforms.uRes.value.set(pw, ph);
    cam.aspect = hallCam.aspect = w / h; cam.updateProjectionMatrix();
    vh = 2 * CAM * Math.tan((FOV * Math.PI) / 360); vw = vh * cam.aspect;
    hallCam.fov = portrait ? 64 : 48 * clamp(1.75 / cam.aspect, 0.8, 1.12); hallCam.updateProjectionMatrix();
    word.scale.setScalar(((portrait ? 0.92 : 0.83) * vw * 1.1) / wm.width);
  }

  const user = new THREE.Quaternion(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const poseKeys = [ // frame, [x, y, z] turns in degrees
    [0, [4, -14, 0]], [10, [2, -4, 0]], [14, [-4, 12, 0]], [20, [-10, 38, 8]], [24, [-20, 62, 20]], [28, [10, 104, -34]], [31, [-8, 118, 34]],
    [36, [16, 142, -14]], [39, [6, 176, 4]], [42.5, [0, 262, -14]], [45, [10, 300, 10]], [48.5, [6, 282, 18]], [52, [2, 336, -8]], [56, [2, 372, 6]], [59, [4, 390, 4]], [64, [4, 430, 4]]];

  // which card is centred at a given frame
  const centre = (t) => (t - 26.2) / 5.75;

  function render(t, time, { ptr, motion }) {
    const showA = t < 62.6, showOver = t > 58.4;
    renderer.setRenderTarget(null); renderer.setClearColor(0x05060d, 1); renderer.clear();
    if (showA) {
      const u = wallM.uniforms; const c = centre(t); const i = clamp(Math.floor(c), 0, works.length - 1), j = clamp(i + 1, 0, works.length - 1);
      u.uTime.value = time; u.uImg.value = wt[i]; u.uImgB.value = wt[j]; u.uMix.value = clamp(c - i);
      const colour = smooth(t, 17, 22) * (1 - smooth(t, 50, 54)); u.uGlow.value = colour; const G = glassM.uniforms; G.uEnvA.value = wt[i]; G.uEnvB.value = wt[j]; G.uEnvMix.value = clamp(c - i); G.uEnv.value = colour;
      u.uZebra.value = Math.max(1 - smooth(t, 13, 20) * 0.98, smooth(t, 50.5, 55)) ; u.uTilt.value = lerp(-0.02, -0.12, smooth(t, 14, 24));
      u.uWordOn.value = smooth(t, 14, 17) * (1 - smooth(t, 26, 31)); u.uPtr.value.set(ptr.x * vw * 0.62, ptr.y * vh * 0.62);
      wordM.opacity = 1 - smooth(t, 12.4, 16.6); word.visible = wordM.opacity > 0.002; word.position.y = portrait ? 0 : 0.05 * vh * 0;
      cam.position.x = ptr.x * 0.18 * motion; cam.position.y = ptr.y * 0.1 * motion; cam.lookAt(0, 0, 0);
      const s = portrait ? vw * 0.86 : Math.min(vh * 0.92, vw * 0.45);
      glass.scale.set(s, s * 0.78, s); glass.position.set(0, -0.07 * vh, 0.2);
      const [ex, ey, ez] = keys(poseKeys, t); const d = Math.PI / 180;
      E.set((ex + Math.sin(time * 0.5) * 3 * motion - ptr.y * 7 * motion) * d, (ey + Math.sin(time * 0.37) * 5 * motion + ptr.x * 9 * motion) * d, ez * d);
      glass.quaternion.setFromEuler(E).multiply(user);
      renderer.setRenderTarget(rtBg); renderer.setClearColor(0x04050a, 1); renderer.clear(); renderer.render(back, cam);
      glass.material = backM; edges.visible = false; renderer.setRenderTarget(rtN); renderer.setClearColor(0x8080ff, 1); renderer.clear(); renderer.render(glassScene, cam);
      glass.material = glassM; edges.visible = true; glassM.uniforms.uTime.value = time; edges.material.opacity = 0.34;
      renderer.setRenderTarget(null); renderer.render(copy, flat); renderer.clearDepth(); renderer.render(glassScene, cam);
      if (t > 19) {
        const cw = (portrait ? 0.84 : 0.475) * vw, chh = cw / 1.78, R = portrait ? 5 : 7.2, step = ((portrait ? 1.0 : 0.605) * vw) / R;
        ring.position.z = 0.9; ring.rotation.z = -0.055;
        cards.forEach((m, k) => {
          const a = (k - c) * step; const U = m.material.uniforms; U.uA.value = a; U.uR.value = R; U.uW.value = cw; U.uH.value = chh; U.uAsp.value = cw / chh;
          U.uFade.value = k === cards.length - 1 ? 1 - smooth(t, 56.2, 59) : k === 0 ? smooth(t, 19.6, 21.5) : 1; m.visible = Math.abs(a) < 1.5 && U.uFade.value > 0.01;
        });
        renderer.render(front, cam);
      }
    }
    if (showOver) {
      const U = overM.uniforms; U.uTime.value = time; U.uSheet.value = keys([[58.4, 0], [60, 0.49], [61.8, 0.86], [62.6, 1.1]], t); U.uCurve.value = 0.10 * Math.sin(Math.PI * span(t, 58, 63.4)) + 0.02;
      const q = keys(SLAB, t); U.uQ1.value.set(q[0], q[1], q[2], q[3]); U.uQ2.value.set(q[4], q[5], q[6], q[7]);
      U.uOpen.value = smooth(t, 66.4, 69.5); U.uDither.value = smooth(t, 79.8, 86.6);
      U.uCA.value = keys([[80, 0.06], [86, 0.05], [90, 0.012], [92, 0]], t); U.uBlur.value = keys([[80, 0.045], [84, 0.02], [87, 0.007], [90, 0]], t);
      U.uLift.value = smooth(t, 119.6, 124.6) * 1.02;
      if (t > 79 && t < 124.8) {
        const k = keys([[80, 0], [84, 0.35], [88, 0.62], [92, 1]], t); const h = hallM.uniforms;
        // starts pressed against one letter and pulls back while turning to the panels
        const z = keys([[80, -7.7], [82, -7.3], [84, -6.0], [86, -4.6], [88, -3.4], [91, -1.0], [96, 0.3]], t);
        const x = keys([[80, -0.8], [82, -0.75], [84, -0.7], [86, -0.6], [88, -0.9], [92, -3.4], [96, -4.4]], t);
        hallCam.position.set(portrait ? x * 0.35 : x, keys([[80, 0.5], [88, 0.25], [94, 0]], t) + ptr.y * 0.12 * motion, z);
        hallCam.rotation.set(0, -ptr.x * 0.03 * motion + keys([[80, 0.05], [90, 0], [120, 0]], t), keys([[80, 0.06], [92, 0]], t));
        const f = t < 101 ? smooth(t, 96, 101) : smooth(t, 104.5, 108.5); const a = t < 101 ? 0 : 1;
        h.uA.value = ht[a]; h.uB.value = ht[a + 1]; h.uMix.value = f; h.uTime.value = time; h.uRow.value = keys([[80, 0.19], [87, 0.2], [92, 0.41], [97, 0.47]], t);
        h.uWordOn.value = keys([[84, 1], [87, 0.9], [90, 0.42], [94, 0.17], [97, 0.0]], t); h.uLit.value = smooth(t, 84, 91);
        const path = [[0, 1.22], [0.6, 0.94], [2.6, 0.705], [4.6, 0.585], [6.6, 0.41], [8.6, 0.285], [10.4, 0.1], [12.4, -0.35]]; const starts = [89.3, 97.4, 105.4];
        const R0 = HR - 0.5, tan = Math.tan((hallCam.fov * Math.PI) / 360) * hallCam.aspect;
        const angle = (sx) => { let lo = -1.5, hi = 1.4; for (let i = 0; i < 18; i++) { const a = (lo + hi) / 2, d = Math.cos(a) * R0 + z; const x2 = d < 0.2 ? -9 : (Math.sin(a) * R0 - hallCam.position.x) / d / tan; if (x2 < sx * 2 - 1) lo = a; else hi = a; } return (lo + hi) / 2; };
        panels.forEach((m, n) => {
          const P = m.material.uniforms; const lt = t - starts[n]; P.uA.value = angle(keys(path, lt)); P.uW.value = portrait ? 3.4 : 5.7; P.uH.value = portrait ? 3.6 : 3.5;
          if (n === 2) { P.uFull.value = smooth(t, 108.6, 116); P.uVeil.value = smooth(t, 111, 116.5); P.uAsp.value = lerp(P.uW.value / P.uH.value, W / H, P.uFull.value); P.uZoom.value = lerp(1, 0.92, smooth(t, 110, 120)); }
          else P.uAsp.value = P.uW.value / P.uH.value;
          m.visible = lt > 0 && lt < 12.4 || (n === 2 && lt > 0); P.uFade.value = 1;
        });
        renderer.setRenderTarget(rtH); renderer.setClearColor(0x04060a, 1); renderer.clear(); renderer.render(hall, hallCam); renderer.setRenderTarget(null);
      }
      if (t < 124.8) renderer.render(over, flat);
    }
  }
  return { render, resize, user, glass, material: glassM.uniforms, centre, renderer,
    wake: () => { [wallM].forEach(() => {}); renderer.compile(back, cam); renderer.compile(glassScene, cam); renderer.compile(front, cam); renderer.compile(hall, hallCam); renderer.compile(over, flat); } };
}
