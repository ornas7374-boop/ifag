export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;w*=.5;}return a;}`;
const GOLD = 'const vec3 GOLD=vec3(.855,.647,.278);const vec3 EMBER=vec3(1.,.52,.16);const vec3 INK=vec3(.020,.017,.014);';
export const COMMON = NOISE + GOLD;

/* a cut-out from the picture: outline first, then colour, then relief */
export const LAYER_VS = `uniform sampler2D uData;uniform float uRelief,uOut;uniform vec2 uSize;varying vec2 vUv;varying float vH;
void main(){vUv=uv;vH=texture2D(uData,uv).g;vec3 p=position;p.z+=vH*uRelief;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const LAYER_FS = `precision highp float;uniform sampler2D uMap,uData;uniform float uDraw,uFill,uAlpha,uTime,uLight,uAsp,uDim;uniform vec2 uC;varying vec2 vUv;varying float vH;${COMMON}
void main(){vec4 c=texture2D(uMap,vUv);float line=texture2D(uData,vUv).r;vec2 q=(vUv-uC)*vec2(uAsp,1.);float r=length(q)/uAsp,nn=fb(vUv*vec2(uAsp,1.)*5.);
 float a=atan(q.y,q.x)/6.2832+.5,ord=.45*r+.35*fract(a+.2)+.35*nn;                       // the pen moves round the plate and outwards
 float dr=smoothstep(ord-.02,ord+.05,uDraw*1.25),tip=smoothstep(.09,.0,abs(uDraw*1.25-ord))*(1.-step(1.,uDraw));
 float f=smoothstep(r+.18*nn-.03,r+.18*nn+.04,uFill),edge=smoothstep(.07,.0,abs(uFill-r-.18*nn))*step(.001,uFill)*(1.-smoothstep(1.,1.12,uFill));
 vec3 pen=mix(GOLD,vec3(1.,.93,.78),tip);vec3 col=c.rgb*uDim+uLight*vec3(1.,.72,.38)*c.a*(.10+.35*smoothstep(.25,.9,vH));
 float la=line*dr*(1.-f);vec3 o=col*c.a*f+pen*la*(1.+tip*1.6)+EMBER*edge*c.a*.95;float al=max(c.a*f,la)+edge*c.a*.6;
 gl_FragColor=vec4(o/max(al,.0001),clamp(al,0.,1.)*uAlpha);if(gl_FragColor.a<.004)discard;}`;

/* the table picture as bricks */
export const BRICK_VS = `attribute vec4 aB;attribute vec4 aR;uniform float uOpen,uPush;uniform vec3 uPtr;uniform vec2 uCell;centroid varying vec2 vP;varying vec3 vN;varying float vO;varying vec3 vW;
mat3 rot(vec3 a,float g){float c=cos(g),s=sin(g),t=1.-c;return mat3(t*a.x*a.x+c,t*a.x*a.y+s*a.z,t*a.x*a.z-s*a.y,t*a.x*a.y-s*a.z,t*a.y*a.y+c,t*a.y*a.z+s*a.x,t*a.x*a.z+s*a.y,t*a.y*a.z-s*a.x,t*a.z*a.z+c);}
void main(){vec2 at=aB.xy;float d=length((at-uPtr.xy)*vec2(.8,1.));float near=uPtr.z*pow(max(0.,1.-d/3.8),2.);
 float op=uOpen*(.55+.9*aR.x);vO=clamp(op+near*.9,0.,2.);vec3 ax=normalize(aR.yzw-.5);mat3 m=rot(ax,(op*.16+near*.20)*(aR.x-.5)*2.);
 vec2 cl=uCell*mix(1.035,.99,smoothstep(.0,.35,vO));float shut=1.-smoothstep(.0,.12,vO);cl*=1.-.10*shut*step(position.z,-.03);vec3 p=m*(position*vec3(cl,1.));vec2 dir=at/ (length(at)+.6);p.xy+=at*(1.+op*.085)+dir*near*.14;p.z+=op*(.3+1.5*aR.y)+near*(.5+.7*aR.z);
 vP=at+position.xy*cl;vN=normalize(m*normal);vec4 w=modelViewMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*w;}`;
/* the closed table: one flat sheet over the bricks, so no joint shows until they move */
export const SHEET_VS = `varying vec2 vP;varying vec3 vN,vW;varying float vO;void main(){vP=position.xy;vN=vec3(0.,0.,1.);vO=0.;vec4 w=modelViewMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*w;}`;
export const BRICK_FS = `precision highp float;uniform sampler2D uMap,uData;uniform vec2 uHalf,uC;uniform float uSpread,uDraw,uTime,uGlow,uAlpha,uDim,uSoft;
#ifdef SHEET
uniform float uOpen;uniform vec3 uPtr;varying vec2 vP;
#else
centroid varying vec2 vP;
#endif
varying vec3 vN,vW;varying float vO;${COMMON}
void main(){vec2 uv=vP/(2.*uHalf)+.5;vec3 c=texture2D(uMap,uv).rgb;float line=texture2D(uData,uv).r;
 float fl=.5+.3*sin(uTime*7.3)+.2*sin(uTime*12.7+1.3);vec2 k=(vP-vec2(-uHalf.x*.89,uHalf.y*.20))/vec2(1.6,1.5);c*=1.+(.10*fl+.02)*exp(-dot(k,k));   // the candle breathes
 float r=length(vP-uC)/length(uHalf*2.),nn=fb(vP*1.1);float f=smoothstep(r+.14*nn-.05,r+.14*nn+.05,uSpread),e=smoothstep(.05,.0,abs(uSpread-r-.14*nn))*step(.001,uSpread)*(1.-smoothstep(1.1,1.25,uSpread));
 vec3 col=mix(INK*.5,c*uDim,f)+GOLD*line*smoothstep(r*.9,r*.9+.1,uDraw)*(1.-f)*.6+EMBER*e*.5;
 float o=smoothstep(.02,.5,vO),front=smoothstep(.55,.95,vN.z);float lit=.5+.5*dot(normalize(vN),normalize(vec3(-.35,.7,.6)));
 vec3 side=mix(c*.35+vec3(.05,.032,.018),vec3(1.,.70,.34),(.10+.62*uGlow)*smoothstep(.0,-.9,vN.z-.6+vW.z*0.));
 col=mix(col,mix(side,col*(1.+.35*(lit-.5)),front),o);col+=o*(1.-front)*front*vec3(1.,.8,.5)*.7;
 vec2 b=abs(vP)/uHalf;float sf=mix(1.,smoothstep(1.,.80,b.x)*smoothstep(1.,.62,b.y),uSoft);gl_FragColor=vec4(col,uAlpha*sf);
#ifdef SHEET
 float mv=uOpen+uPtr.z*pow(max(0.,1.-length((vP-uPtr.xy)*vec2(.8,1.))/3.8),2.);gl_FragColor.a*=1.-smoothstep(.004,.045,mv);
#endif
}`;

/* light behind the bricks */
export const GLOW_FS = `precision highp float;uniform float uA,uTime;varying vec2 vUv;${COMMON}
void main(){vec2 p=vUv-.5;float r=length(p*vec2(1.,1.15));float g=exp(-r*r*7.);gl_FragColor=vec4(mix(vec3(1.,.55,.18),vec3(1.,.95,.82),g*g)*(.75+.5*g),uA*smoothstep(.52,.12,r)*(.85+.15*n2(p*8.+uTime)));}`;
export const UV_VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

/* steam over a hot plate */
export const STEAM_FS = `precision highp float;uniform float uA,uTime;varying vec2 vUv;${COMMON}
void main(){vec2 p=vUv;p.x+=(fb(vec2(p.y*2.2-uTime*.22,uTime*.07))-.47)*.42*p.y;float a=fb(vec2(p.x*5.5,p.y*2.6-uTime*.42)),b=fb(vec2(p.x*9.+a*2.,p.y*4.-uTime*.6)+3.);
 float m=smoothstep(.36,.0,abs(p.x-.5))*smoothstep(.0,.22,p.y)*smoothstep(1.,.35,p.y);float s=smoothstep(.36,.78,a*.55+b*.55)*m;gl_FragColor=vec4(vec3(.86,.80,.73),s*uA*.42);}`;

/* oven smoke: the room behind the scenes, and the wipes between them */
export const SMOKE_VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`;
export const SMOKE_FS = `precision highp float;uniform float uA,uTime,uWipe,uAsp,uMove,uWarm;varying vec2 vUv;${COMMON}
void main(){vec2 p=(vUv-.5)*vec2(uAsp,1.);vec2 q=p*1.35+vec2(0.,-uTime*.035-uMove);vec2 w=vec2(fb(q+uTime*.03),fb(q+vec2(5.2,1.3)-uTime*.025));float s=fb(q+1.9*w);
 float c=exp(-dot(p*vec2(.75,1.),p*vec2(.75,1.))*2.6);vec3 col=mix(vec3(.022,.018,.015),vec3(.135,.098,.066),smoothstep(.25,.78,s));col+=vec3(.30,.165,.062)*c*smoothstep(.30,.85,s)*(.45+uWarm);col+=GOLD*pow(smoothstep(.55,.95,s+.12*w.x),2.)*.10*(1.+uWarm);
 float a=uA;if(uWipe>=0.){float up=vUv.y+(s-.5)*.9;a=uA*smoothstep(1.25,.75,up/(.001+uWipe*1.9));col*=2.3;}
 col*=1.-.42*dot(p/uAsp*1.6,p/uAsp*1.6);gl_FragColor=vec4(col,clamp(a,0.,1.));}`;

/* a slab with a dish from the menu printed on its face */
export const SLAB_VS = `varying vec3 vN,vV;varying vec2 vP;varying float vF;void main(){vP=position.xy;vF=normal.z;vN=normalize(normalMatrix*normal);vec4 w=modelViewMatrix*vec4(position,1.);vV=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`;
export const SLAB_FS = `precision highp float;uniform sampler2D uMap;uniform vec2 uHalf,uShift;uniform float uR,uGlow;varying vec3 vN,vV;varying vec2 vP;varying float vF;${COMMON}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 uv=(vP/uHalf*.5)*.94+.5+uShift;vec3 c=texture2D(uMap,uv).rgb;float d=box(vP,uHalf,uR);vec3 L=normalize(vec3(-.4,.75,.55)),H=normalize(L+vV);float sp=pow(max(dot(vN,H),0.),60.),fr=pow(1.-max(dot(vN,vV),0.),3.);
 vec3 face=c*(.93+.12*dot(vN,L))+vec3(1.,.86,.62)*sp*.20;float bd=smoothstep(.020,.012,abs(d+.016));face=mix(face,GOLD*(1.+.5*sp),bd*.92);
 vec3 side=mix(vec3(.10,.072,.045),GOLD*.80,smoothstep(.1,.95,dot(vN,L)*.6+.35)*.6)+fr*vec3(1.,.72,.38)*.35;
 gl_FragColor=vec4(mix(side,face,smoothstep(.75,.97,vF))+uGlow*GOLD*.08,1.);}`;

/* stoneware rings, turned like the rim of the plates */
export const RING_VS = `varying vec3 vN,vV,vL;varying float vZ;void main(){vL=position;vN=normalize(normalMatrix*normal);vec4 w=modelViewMatrix*vec4(position,1.);vZ=-w.z;vV=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`;
export const RING_FS = `precision highp float;uniform float uLit,uFar,uA,uGroove;varying vec3 vN,vV,vL;varying float vZ;${COMMON}
void main(){float r=length(vL.xy),a=atan(vL.y,vL.x);float gr=sin(r*95.),sp2=n2(vec2(r*42.,a*7.));vec3 n=normalize(vN+vec3(vL.xy/r,0.)*gr*.10);vec3 L=normalize(vec3(-.45,.8,.5)),H=normalize(L+vV);
 vec3 base=mix(vec3(.060,.050,.043),vec3(.165,.132,.105),sp2*.8);float d=max(dot(n,L),0.),s=pow(max(dot(n,H),0.),34.),f=pow(1.-max(dot(n,vV),0.),2.6);
 vec3 c=base*(1.0+3.0*d)+vec3(1.,.82,.58)*s*.85+vec3(.95,.60,.28)*f*.42;float g=smoothstep(.020,.0,abs(r-uGroove));c+=mix(GOLD*.55,vec3(1.,.90,.66)*1.5,uLit)*g*(.75+uLit);c+=uLit*vec3(1.,.62,.26)*.22*(f+.35);
 float fog=smoothstep(14.,38.,vZ);c=mix(c,vec3(.15,.105,.065),fog);gl_FragColor=vec4(c,uA*(1.-fog*.55)*smoothstep(.4,1.6,vZ));}`;

/* grains that become the plate */
export const GRAIN_VS = `attribute vec4 aS;attribute vec3 aC;uniform float uG,uTime,uPx,uBoom,uFade,uRelief;varying vec3 vC;varying float vA;
void main(){float top=position.y*.5+.5;float dl=(1.-top)*.62+aS.w*.38;float g=clamp((uG*1.55-dl*.95)/.55,0.,1.);g=g*g*(3.-2.*g);
 float r=.25+aS.x*4.3,an=aS.y*6.2832+uTime*(.55/(.6+r*.35))+r*.75+(1.-g)*2.2;vec3 disc=vec3(cos(an)*r,(aS.z-.5)*.5+sin(uTime+an*3.)*.05,sin(an)*r);
 vec3 t=position;t.z*=uRelief;vec3 mid=mix(disc,t,g);float sw=sin(g*3.1416);mid.xy+=vec2(cos(an*2.),sin(an*2.))*sw*.55;mid.y+=sw*.35;
 vec3 bd=normalize(vec3(aS.y-.5,aS.z-.28,aS.x-.3));mid+=bd*uBoom*(1.4+3.2*aS.w)+vec3(sin(uTime*2.+aS.y*20.),cos(uTime*1.6+aS.z*20.),0.)*.12*uBoom;
 vec4 mv=modelViewMatrix*vec4(mid,1.);gl_Position=projectionMatrix*mv;float amb=step(.965,aS.w);vA=mix(mix(.95,1.,g)*uFade,.55*(1.-g)+.0,amb*(1.-uFade));
 gl_PointSize=uPx*(mix(1.1+aS.z*1.7,1.02,g)+uBoom*.4)/-mv.z;vC=mix(mix(vec3(.95,.62,.24),vec3(1.,.9,.72),aS.z),aC,smoothstep(.25,.9,g));}`;
export const GRAIN_FS = `precision highp float;varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.32,r)*vA;if(a<.01)discard;gl_FragColor=vec4(vC,a);}`;
export const DUST_VS = `attribute vec4 aS;uniform float uTime,uPx,uMove,uAsp;varying float vA;void main(){float y=fract(aS.y+uTime*.018*(.5+aS.z)+uMove*(.4+aS.w));vec3 p=vec3((fract(aS.x+sin(uTime*.11+aS.z*20.)*.02)-.5)*2.,y*2.-1.,0.);gl_Position=vec4(p.xy,0.,1.);vA=smoothstep(0.,.15,y)*smoothstep(1.,.75,y)*(.35+.65*sin(uTime*(.6+aS.w)+aS.z*30.)*.5+.3);gl_PointSize=uPx*(.5+aS.w*aS.w*2.6);}`;
export const DUST_FS = `precision highp float;uniform float uA;varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.74,.38,smoothstep(.5,.05,r)*vA*uA*.55);}`;

/* last pass: soft bloom, light fringing during fast moves */
export const POST_FS = `precision highp float;uniform sampler2D uT;uniform float uBloom,uFringe,uFlash;varying vec2 vUv;
void main(){vec2 d=(vUv-.5)*uFringe;vec4 c=texture(uT,vUv);if(uFringe>.0005){c.r=texture(uT,vUv+d).r;c.b=texture(uT,vUv-d).b;}
 vec3 b=max(textureLod(uT,vUv,3.).rgb-.66,0.)*.8+max(textureLod(uT,vUv,4.6).rgb-.56,0.)*.9+max(textureLod(uT,vUv,6.).rgb-.46,0.)*.8;
 c.rgb+=b*uBloom*c.a;float v=vUv.y;c.rgb+=uFlash*vec3(1.,.80,.50)*.20*smoothstep(.1,1.1,v)*c.a;gl_FragColor=c;}`;
