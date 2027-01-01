import * as THREE from 'three';
/* The cave, the flight along the rock and the white room, painted behind the objects in sheet units. */
export function bigText(str, { slant = 0, w = 2048, h = 512, space = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.font = '400 100px Anton'; x.letterSpacing = space + 'px';
  const m = x.measureText(str), cap = m.actualBoundingBoxAscent, k = Math.min((h - 16) / cap, (w - 16) / (m.width + cap * slant)); x.fillStyle = '#fff'; x.textAlign = 'left'; const W = (m.width + cap * slant) * k; x.setTransform(k, 0, -slant * k, k, (w - W) / 2, (h + cap * k) / 2); x.fillText(str, 0, 0);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.userData = { aspect: W / (cap * k), fw: w / W, fh: h / (cap * k) }; return t;
}
export function makeBack(pit, word, pro) {
  const n = ['hx', 'wx', 'wy', 'wh', 'g2', 'la', 'lx', 'ly', 'lw', 'lh', 'ra', 'rx', 'ry', 'ea', 'eb', 'slide', 'streak', 'sx', 'sy', 'sr', 'sa', 'tx', 'tk', 'hill', 'pa', 'px', 'pg', 'wht'];
  const u = Object.fromEntries(n.map(k => [k, { value: 0 }])); Object.assign(u, { pit: { value: pit }, word: { value: word }, pro: { value: pro }, wf: { value: new THREE.Vector3(word.userData.aspect, word.userData.fw, word.userData.fh) }, pf: { value: new THREE.Vector3(pro.userData.aspect, pro.userData.fw, pro.userData.fh) }, R: { value: new Float32Array(13) }, view: { value: new THREE.Vector4() }, mode: { value: 0 }, time: { value: 0 }, wake: { value: 1 }, ptr: { value: new THREE.Vector2() } });
  const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `
  precision highp float; varying vec2 v; uniform sampler2D pit,word,pro; uniform vec3 wf,pf; uniform float R[13]; uniform vec4 view; uniform vec2 ptr; uniform float mode,time,wake,${n.join(',')};
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
  float fb(vec2 p){ float a=0.,w=.5; for(int i=0;i<5;i++){ a+=w*vn(p); p=p*2.07+3.1; w*=.5; } return a; }
  float f3(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.10; }
  float ridge(float x){ float q=clamp(x/40.,0.,11.999); int i=int(q); float f=fract(q); f=f*f*(3.-2.*f); float a=R[0],b=R[1]; for(int k=0;k<12;k++) if(k==i){ a=R[k]; b=R[k+1]; } return mix(a,b,f); }
  float letters(sampler2D s,vec3 f,vec2 p,float cx,float cy,float h){ vec2 q=vec2((p.x-cx)/(h*f.x*f.y),(p.y-cy)/(h*f.z))+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 0.; return texture2D(s,vec2(q.x,1.-q.y)).a; }
  /* relief-lit stone: normal map, occlusion from height and a short march toward the light */
  float stone(sampler2D s,vec2 uv,vec2 l,float lz,float amp,vec2 smear){
    vec3 d=vec3(0.); float w=0.; int N=smear.x==0.&&smear.y==0.?1:10; float jt=h1(gl_FragCoord.xy*.071+fract(time)); for(int i=0;i<10;i++){ if(i>=N) break; vec2 o=N==1?vec2(0.):smear*((float(i)+jt)/10.-.5); d+=texture2D(s,uv+o).rgb; w+=1.; } d/=w;
    vec3 nn=vec3(d.xy*2.-1.,.0); nn.z=sqrt(max(.02,1.-dot(nn.xy,nn.xy))); float lit=max(0.,dot(normalize(vec3(nn.xy*amp,nn.z)),normalize(vec3(l,lz)))); float sh=0.; if(N==1){ for(int i=1;i<=9;i++){ float k=float(i)/9.; float hh=texture2D(s,uv+vec2(l.x,l.y)*k*.055).b; sh=max(sh,(hh-d.b-k*.22)*2.6); } }
    vec3 lo=texture2D(s,uv,4.6).rgb; vec2 ln=lo.xy*2.-1.; float form=clamp(.52+dot(ln,normalize(l))*3.4+(lo.b-.5)*1.5,.05,1.5);
    return (pow(lit,1.3)*(1.-clamp(sh,0.,.86))*1.05+.10)*form*smoothstep(.02,.75,d.b)*1.15; }
  const vec3 TEAL=vec3(.115,.36,.47), ROCK=vec3(.16,.44,.55), PALE=vec3(.60,.76,.84);
  vec3 cave(vec2 p){
    vec2 q=p+ptr*vec2(-5.,-3.); float jag=(f3(vec2(p.y*.040,3.))-.44)*40.+(f3(vec2(p.y*.17,9.))-.44)*7.; float edge=hx+jag-smoothstep(60.,130.,p.y)*4.; float open=smoothstep(-1.2,1.2,q.x-edge);
    float rj=(f3(vec2((p.x-hx*.35)*.05,1.))-.44)*14.+(f3(vec2(p.x*.21,5.))-.44)*3.4; float over=smoothstep(1.1,-1.1,q.y-ridge(p.x)-rj);
    vec2 a=vec2((q.x-wx+30.)/mix(105.,165.,smoothstep(120.,235.,hx)),(q.y-wy-12.)/125.); float g=exp(-dot(a,a)*1.5); vec3 sky=TEAL*g*.85+vec3(.05,.13,.16)*g*g*g+TEAL*.02*open; float t=letters(word,wf,q,wx,wy,wh); sky=mix(sky,PALE*(.30+.62*g)*mix(1.12,.82,clamp((q.y-wy)/wh+.5,0.,1.)),t*(.18+.82*smoothstep(.05,.75,g)));
    vec2 b=vec2((q.x-g2)/43.,(q.y-118.)/62.); sky+=vec3(.27,.56,.66)*exp(-pow(dot(b,b),1.25)*1.2);
    vec3 c=sky*open*over*wake;
    vec2 e=vec2((p.x-lx)/(112.*lw),(p.y-ly)/(118.*lh)); vec2 uv=vec2(e.x*.27*lw+.31,-e.y*.29*mix(1.,lh,.4)+.42)+ptr*vec2(-.004,.004); vec2 sm=vec2(.05,.012)*max(0.,streak); if(streak<.04) sm=vec2(0.);
    if(la>.01){ float hh=texture2D(pit,uv).b; float r=length(e+vec2(.0,.0))+(fb(uv*9.)-.5)*.75-(hh-.5)*.35; float mk=smoothstep(1.02,.42,r)*smoothstep(-1.75,-.4,e.x+e.y*.2+.2); c+=ROCK*stone(pit,uv,vec2(.62,.70),.34,2.0,sm)*mk*la*1.6*(.45+.75*smoothstep(-1.,.7,e.x-e.y*.6)); }
    if(ra>.01){ vec2 f=vec2((p.x-rx)/125.,(p.y-ry)/88.); vec2 w=vec2(f.x*.30+.72,-f.y*.21+.2)+ptr*vec2(-.005,.004); float r=length(f-vec2(0.,.12+f.x*.25))+(fb(w*8.)-.5)*.9; float mk=smoothstep(1.05,.3,r); float mt=smoothstep(.9,.2,length((p-vec2(rx+45.,ry-125.))/vec2(95.,62.))+(fb(w*11.)-.5)*.9); c+=ROCK*stone(pit,w,vec2(-.35,.80),.26,2.2,sm)*(mk*1.25+mt*.55)*ra; }
    return c; }
  float topline(float x){ x-=tx; float y=mix(-30.,20.,smoothstep(180.,232.,x)); y=mix(y,38.,smoothstep(232.,282.,x)); y=mix(y,52.,smoothstep(282.,345.,x)); y=mix(y,73.,smoothstep(370.,432.,x)); y=mix(y,68.,smoothstep(435.,480.,x)); return y; }
  vec3 flight(vec2 p){
    vec2 q=p+ptr*vec2(-5.,-3.); vec2 a=(q-vec2(sx,sy))/vec2(sr,sr*.80); float g=exp(-dot(a,a)*1.45); vec3 c=mix(vec3(.0016,.004,.011),vec3(.135,.36,.46),clamp(g*sa,0.,1.))+vec3(.20,.28,.29)*max(0.,g*sa-.72)*1.6;
    float tl=(topline(p.x)+(f3(vec2(p.x*.03,7.))-.44)*9.)*tk; c*=1.-smoothstep(1.4,-1.4,q.y-tl);
    if(hill>.01){ float hl=112.+(fb(vec2(p.x*.013+slide*.004,2.))-.5)*85.; float k=smoothstep(-3.,7.,q.y-hl)*hill; c=mix(c,vec3(.002,.005,.011),k); c+=ROCK*.5*k*smoothstep(.55,.8,fb(vec2(p.x*.012+slide*.01,p.y*.06)))*smoothstep(260.,170.,p.y); }
    float ln=ea+eb*p.x; vec2 dr=normalize(vec2(1.,eb)); float along=dot(p,dr), off=(p.y-ln)*dr.x; float jag=(f3(vec2((along+slide)*.030,4.))-.44)*15.+(f3(vec2((along+slide)*.13,8.))-.44)*3.; float d=off-jag;
    if(d>-2.){ float dep=clamp(d/190.,0.,1.); vec2 uv=vec2((along+slide)/620.,-d/(300.+dep*170.)+.55)+ptr*vec2(-.006,.004); float s=stone(pit,uv,vec2(.30,.88),.30,1.9,vec2(.075*streak+.002,0.)); float fall=(.72+.5*fb(vec2(along+slide,d*2.4)*.05))*mix(1.,.30,smoothstep(0.,.95,dep))*smoothstep(-1.,7.,d); float dim=mix(.62,1.,clamp(sa,0.,1.)); vec3 k=mix(ROCK,vec3(.30,.56,.64),.35)*s*fall*dim*1.4+vec3(.001,.003,.006); c=mix(c,k,smoothstep(-1.,1.,d)); }
    return c; }
  vec3 room(vec2 p){ vec2 a=(p-vec2(205.,120.))/vec2(330.,250.); vec3 c=mix(vec3(.70,.735,.79),vec3(.37,.395,.44),smoothstep(.05,1.25,length(a))); float t=letters(pro,pf,p+ptr*vec2(3.,2.),px,99.,120.); vec3 ink=mix(vec3(.19,.205,.235),mix(vec3(.004,.007,.014),vec3(.10,.12,.15),smoothstep(75.,162.,p.y)),pg); c=mix(c,ink,t*pa); return mix(c,vec3(1.15),wht); }
  void main(){ vec2 p=vec2(view.x+v.x*view.z,view.y-v.y*view.w); vec3 c=mode<.5?cave(p):mode<1.5?flight(p):room(p); gl_FragColor=vec4(c,1.); }` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -10; return { mesh, u, keys: n };
}
