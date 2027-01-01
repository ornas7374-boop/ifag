// Shared shader pieces: the sky and far mountains come from the picture itself, folded round the horizon.
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DArray;
uniform float time, flow, wind, wet, key, storm, gap, sunK, lampK, flash, roofOff, smokeK; uniform sampler2D skyT, landT, maskT; uniform vec3 fogC; uniform float warm, bare;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float hash1(float n){ return fract(sin(n*127.1)*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.1; a*=.5; } return s; }
vec3 lin(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
const float HF=.658900, TAU=6.2831853;
// a direction in the world -> its place in the picture (v from the top). outside the picture's own 75 degrees it is folded like a mirror
vec2 pano(vec3 d){ float s=-(atan(d.x,d.z)-3.630285); s=mod(s+HF,TAU)-HF; float q=s;
 if(s>HF){ float e=s-HF; if(e<2.0944) q=HF-e/2.0944*2.*HF; else { e-=2.0944; float w=(TAU-2.*HF-2.0944)*.5; q= e<w ? -HF+e/w*2.*HF : HF-(e-w)/w*2.*HF; } }
 float te=d.y/max(length(d.xz),1e-3); te=min(te,1.25); vec3 l=vec3(sin(q),te,cos(q)); float cp=.99840,sp=.05650; float z=l.z*cp+l.y*sp,y=l.y*cp-l.z*sp; return vec2(.5+.5*l.x/(z*.775460),.5-.5*y/(z*.434812)); }
vec3 skyAt(vec3 d,float lod){ vec2 u=pano(d); u.y=abs(u.y); vec3 c=lin(textureLod(skyT,u,lod).rgb); return c; }
vec3 env(vec3 d,float r){ d.y=abs(d.y)*.9+.02; vec3 c=skyAt(d,1.+r*7.); return c*key*(1.-.25*storm)+flash*vec3(.5,.6,.75)*.5; }
vec3 fog(vec3 c,float dist){ float f=clamp((dist-45.)/215.,0.,1.); f=pow(f,1.25)*.86; return mix(c,fogC*key,f); }
// cloud shadows sliding over the ground
float cloudy(vec2 p){ return mix(1.,.55+.75*smoothstep(.3,.66,fbm(p*.045+vec2(flow*.35,flow*.12))),.8); }
`;
export const PART = /* glsl */`
uniform vec4 pOff[12]; uniform vec4 pSt[12];   // off.xyz + show, grow + base + spread + line sink
vec3 place(vec3 p,float part,float seed,out float show){ int i=int(part+.5); vec4 o=pOff[i],s=pSt[i]; float g=clamp(s.x*(1.+s.z)-seed*s.z,0.,1.); p.y=mix(s.y,p.y,g); show=o.w*step(.001,g); return p+o.xyz; }
`;
export const HOUSE_V = COMMON + PART + /* glsl */`
attribute vec2 luv; attribute vec3 info; varying vec3 vP,vN,vW; varying vec2 vL; varying vec2 vI; varying float vShow;
void main(){ vP=position; vN=normal; vL=luv; vI=vec2(info.x,info.z); float sh; vec3 p=info.y<-.5?position:place(position,info.y,info.z,sh); if(info.y<-.5) sh=1.; vShow=sh; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const SURF = /* glsl */`
uniform sampler2DArray texC, texN; uniform sampler2D lmH;
vec3 tri(float layer,float tile,vec3 p,vec3 n,vec2 o,out vec3 nn,out float r){ vec3 a=abs(n); vec2 u; vec3 T,B; if(a.y>a.x&&a.y>a.z){ u=p.xz; T=vec3(1,0,0);B=vec3(0,0,1);} else if(a.x>a.z){ u=p.zy; T=vec3(0,0,1);B=vec3(0,1,0);} else { u=p.xy; T=vec3(1,0,0);B=vec3(0,1,0);} u=u/tile+o;
 vec3 t=texture(texN,vec3(u,layer)).rgb; r=t.b; vec2 k=(t.rg-.5)*2.; nn=normalize(n+(T*k.x+B*k.y)*.8); return lin(texture(texC,vec3(u,layer)).rgb)/.18; }
`;
export const HOUSE_F = COMMON + SURF + /* glsl */`
varying vec3 vP,vN,vW; varying vec2 vL; varying vec2 vI; varying float vShow;
void main(){ float dz=hash(gl_FragCoord.xy*.731); if(vShow<.999&&dz>vShow*1.02-.01) discard; int m=int(vI.x+.5); vec3 n=normalize(vN),V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW);
 vec3 c; float r=.8,metal=0.,layer=-1.,tile=2.; vec2 o=vec2(0.); vec3 em=vec3(0.);
 if(m==0){ c=vec3(.033,.0245,.0185)*(.55+.9*hash1(vI.y*91.7+1.)); layer=0.; r=.85; o=vec2(hash1(vI.y*37.),hash1(vI.y*53.)); }
 else if(m==1){ c=vec3(.0066,.0074,.0078); r=.5; metal=.5; }
 else if(m==2){ c=vec3(.15,.082,.045); layer=1.; r=.7; }
 else if(m==3){ c=vec3(.19,.185,.165); layer=2.; r=.95; }
 else if(m==4||m==5){ c=vec3(.198,.205,.195); layer=3.; tile=3.; r=.9; }
 else if(m==6){ c=vec3(.216,.117,.05)*1.15; layer=4.; r=.45; }
 else if(m==7){ c=vec3(.50,.43,.33); } else if(m==8){ c=vec3(.016,.017,.017); r=.6; } else if(m==9){ c=vec3(.66,.62,.55); r=.55; } else if(m==10){ c=vec3(.006,.0065,.007); r=.35; metal=.4; }
 else if(m==11){ c=vec3(.8,.66,.45); em=vec3(1.,.62,.28)*3.2; } else if(m==12){ c=vec3(.05,.02,.01); }
 else if(m==13){ c=vec3(.24,.245,.225); layer=3.; tile=3.; r=.7; } else if(m==14){ c=vec3(.52,.46,.36); } else if(m==15){ c=vec3(.012,.010,.009); } else if(m==16){ c=vec3(.09,.055,.032); } else if(m==17){ c=vec3(.39,.32,.21); r=.95; } else { c=vec3(.085,.092,.086); layer=6.; tile=2.6; r=.95; }
 vec3 nn=n; if(layer>=0.){ float tr; c*=tri(layer,tile,vP,n,o,nn,tr); r=clamp(r*(.55+.6*tr),.08,1.); }
 if(m==13){ vec2 g=abs(fract(vP.xz/vec2(1.2,.8))-.5); c*=1.-.45*smoothstep(.488,.497,max(g.x,g.y)); }
 if(m==18){ c=mix(c,vec3(.03,.042,.016)*(.6+noise(vP.xz*6.)),smoothstep(.35,.85,n.y+.5*(noise(vP.xz*2.7)-.5))*.75); }
 if(!gl_FrontFacing){ n=-n; nn=-nn; }
 // baked light: r sky, g lamps, b the low warm sun
 vec3 L=vec3(1.05,0.,0.); if(vL.x>=0.){ vec3 e=texture2D(lmH,vL).rgb; L=e*e*vec3(2.,LAMPMAX,1.2); } else if(vL.x<-1.5){ L=vec3(.10,(.42+.5*max(n.y,0.)+.16*max(-n.z,0.))*smoothstep(-.25,.6,fract(vP.y*.3003+.0)*3.3),0.); } else { L.r=.75+.5*n.y; L.b=max(0.,dot(n,normalize(vec3(40,18,30)))); }
 float up=max(n.y,0.)*.6+.25; L.r=max(L.r,roofOff*up*(vP.y>3.2&&vP.y<6.25?1.:0.)*.9); if(vP.y<3.) L.r=max(L.r,bare*(.55+.6*n.y));
 float d1=dot(nn-n,normalize(vec3(.55,.6,-.55))); float bump=clamp(1.+d1*1.1,.35,1.7);
 float phase=clamp((vP.x+9.)/17.,0.,1.); float on=smoothstep(phase*.72,phase*.72+.28,lampK); float fl=1.+.06*(noise(vec2(time*1.3,vP.x*.2))-.5)*2.;
 // the wet outside: darker and shinier where the sky is seen
 float open=smoothstep(.45,1.1,L.r)*(1.-step(3.2,vP.y)*step(vP.y,6.25)*.0); float w=wet*open*(m==11||m==12?0.:1.); if(vL.x>=0.&&vP.y>.2&&vP.y<6.2&&n.y>.5&&abs(vP.x)<7.4&&vP.z>-2.7&&vP.z<4.2) w=0.;
 c*=1.-.32*w; r=mix(r,min(r,.24),w*smoothstep(-.2,.7,n.y)+w*.25);
 vec3 lamp=vec3(1.,.66,.39); vec3 sky=vec3(.66,.80,.88);
 vec3 col=c*(1.-metal*.6)*(L.r*bump*sky*.62*key*cloudy(vP.xz)*(1.-.15*storm)+L.g*on*fl*lamp*1.25+L.b*sunK*vec3(1.,.64,.34)*3.6*clamp(1.+dot(nn-n,normalize(vec3(40,18,30)))*1.4,.2,2.));
 col+=c*flash*vec3(.5,.6,.8)*max(0.,.4+.6*nn.x)*L.r;
 float ripple=w*step(.7,n.y); if(ripple>0.) nn=normalize(nn+vec3(noise(vP.xz*9.+time*2.)-.5,0.,noise(vP.zx*9.-time*2.)-.5)*.10*ripple);
 vec3 R=reflect(-V,nn); float F=.04+(mix(1.,.6,metal)-.04)*pow(1.-max(dot(nn,V),0.),5.); F=mix(F,max(F,.10),metal); col+=env(R,r)*F*(1.-r*.75)*clamp(L.r*.9,0.,1.)*(vL.x<0.?.4:1.);
 // lit rooms mirrored in the wet terrace
 if(w>0.&&n.y>.7){ vec3 P2=vW+R*max(0.,(6.9-vW.x)/min(-.02,R.x))*step(R.x,-.02); float hit=step(R.x,-.02)*step(6.8,vW.x)*smoothstep(2.9,2.2,P2.y)*smoothstep(3.2,2.,abs(P2.z+.4)); col+=hit*lamp*on*F*2.2*w; }
 col+=em*on*fl*.9; if(m==12){ float f=fbm(vec2(vP.z*9.,vP.x*9.-time*1.6)); col+=vec3(1.,.36,.08)*smoothstep(.3,.8,f)*3.5*on; }
 gl_FragColor=vec4(fog(col,dist),1.); }`;
export const GLASS_F = COMMON + /* glsl */`
varying vec3 vP,vN,vW; varying vec2 vL; varying vec2 vI; varying float vShow; uniform float rainK;
void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vW); if(dot(n,V)<0.) n=-n; float a=.06; vec3 nn=n; float drops=0.;
 if(wet>0.&&vP.y<6.1){ vec2 u=abs(n.x)>.5?vP.zy:vP.xy; for(int k=0;k<2;k++){ float s=k==0?26.:13.; vec2 g=u*s; float col=floor(g.x); g.y+=k==1?time*(.25+hash1(col)*.5)*1.6:0.; vec2 i=floor(g),f=fract(g)-.5; float h=hash(i+float(k)*17.); vec2 o=vec2(h-.5,fract(h*7.3)-.5)*.85; float d=length((f-o)*vec2(1.,k==1?.55:.9)); float rd=.13+.17*fract(h*13.7); float q=smoothstep(rd,rd*.35,d)*step(.66-.1*wet,h); drops=max(drops,q*wet); nn.xz+=((f-o)*q*1.1).xx*vec2(abs(n.z),abs(n.x)); nn.y+=(f-o).y*q*1.1; } }
 nn=normalize(nn); float F=.05+.95*pow(1.-abs(dot(n,V)),5.); vec3 R=reflect(-V,nn); vec3 c=env(R,.05)*F*1.1; c+=drops*env(normalize(-V+nn*.9),.3)*.16; a=clamp(F*.9+.05+drops*.16,0.,1.);
 gl_FragColor=vec4((c+vec3(.48,.55,.56)*.012*key)*vShow,a*vShow); }`;
export const LINE_V = COMMON + PART + /* glsl */`attribute vec3 info; uniform float sink; varying float vY; void main(){ float s; vec3 p=position; int i=int(info.y+.5); p+=pOff[i].xyz; p.y-=sink; vY=p.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const LINE_F = /* glsl */`precision highp float; uniform float lineK; varying float vY; void main(){ if(vY<-.12) discard; float e=smoothstep(.5,0.,vY)*.8; gl_FragColor=vec4(vec3(.50,.62,.67)*(.62+e*1.6)*lineK,1.); }`;
export const GROUND_F = COMMON + SURF + /* glsl */`
varying vec3 vP,vN,vW; uniform sampler2D lmG; uniform vec3 O;
void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW), R0=length(vP.xz); vec3 nn; float r; vec3 g=tri(5.,2.3,vP,vec3(0,1,0),vec2(0.),nn,r); float gl=dot(g,vec3(.33)); float q; vec3 n2; vec3 g2=tri(5.,11.,vP+3.7,vec3(0,1,0),vec2(.3),n2,q); float big=noise(vP.xz*.16)*.6+noise(vP.xz*.5)*.4;
 float lawn=smoothstep(7.5,4.5,length((vP.xz-vec2(16.5,1.5))*vec2(.75,.62)))*smoothstep(11.6,12.4,vP.x);
 vec3 dry=vec3(.060,.058,.030),grn=vec3(.026,.041,.017); vec3 c=mix(grn,dry,smoothstep(.42,.72,big)*(1.-lawn))*(.45+.55*gl)*(.6+.4*dot(g2,vec3(.33))); c=mix(c,vec3(.030,.052,.018)*(.72+.28*gl),lawn*.85);
 vec3 rn; float rr; vec3 rk=tri(6.,4.5,vP,vec3(0,1,0),vec2(0.),rn,rr)*vec3(.075,.08,.074); float rock=smoothstep(.80,.70,n.y+.16*(noise(vP.xz*1.3)-.5)); rock=max(rock,smoothstep(.70,.78,noise(vP.xz*.42+11.))*(1.-lawn)*.75*smoothstep(8.,14.,R0)); c=mix(c,rk,rock); nn=normalize(mix(n+(nn-vec3(0,1,0))*.9,n+(rn-vec3(0,1,0)),rock));
 vec2 lu=(vP.xz+26.)/52.; vec3 L=vec3(1.3,0.,.45); float in_=smoothstep(0.,.06,min(min(lu.x,lu.y),min(1.-lu.x,1.-lu.y))); if(in_>0.){ vec3 e=texture2D(lmG,lu).rgb; L=mix(L,e*e*vec3(2.,LAMPMAX,1.2),in_); }
 L.r=max(L.r,bare*1.2); float phase=clamp((vP.x+9.)/17.,0.,1.),on=smoothstep(phase*.72,phase*.72+.28,lampK); c*=1.-.35*wet;
 float d1=clamp(1.+dot(nn-n,normalize(vec3(.55,.5,-.6)))*1.3,.3,1.8);
 vec3 col=c*(L.r*d1*vec3(.66,.80,.88)*.84*key*cloudy(vP.xz)+L.g*on*vec3(1.,.66,.39)+L.b*sunK*vec3(1.,.64,.34)*2.6*clamp(1.+dot(nn-n,normalize(vec3(40,18,30)))*1.5,.2,2.)+flash*vec3(.5,.6,.8)*.5);
 float pud=wet*smoothstep(.66,.8,noise(vP.xz*.7+4.))*smoothstep(.985,.998,n.y)*(1.-smoothstep(14.,40.,R0)); vec3 wn=normalize(mix(nn,vec3(noise(vP.xz*8.+time*2.)-.5,9.,noise(vP.zx*8.-time*2.)-.5),pud)); float F=.03+.97*pow(1.-max(dot(wn,V),0.),5.); col+=env(reflect(-V,wn),mix(.55,.08,pud))*min(F,.35)*(wet*.16+.84*pud)*clamp(L.r,0.,1.);
 col=fog(col,dist); // far out it becomes the picture's own valley
 float az=mod(atan(vP.x,vP.z)+TAU,TAU); vec2 pu=pano(normalize(vW-O)); vec3 far_=mix(lin(texture2D(landT,pu).rgb),fogC*(.30+.4*noise(vP.xz*.03+time*.02)),smoothstep(8.,18.,cameraPosition.y)*.94)*key; col=mix(col,far_,smoothstep(44.,86.,R0)*smoothstep(1.35,1.65,az)*smoothstep(3.62,3.38,az)); gl_FragColor=vec4(col,1.); }`;
export const WORLD_V = COMMON + /* glsl */`varying vec3 vP,vN,vW; void main(){ vP=position; vN=normal; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const SKY_V = `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`;
export const SKY_F = COMMON + /* glsl */`varying vec3 vD;
vec3 S(vec2 u){ u.y=abs(u.y); return lin(texture2D(skyT,u).rgb); }
void main(){ vec3 d=normalize(vD); vec2 u=pano(d); float top=clamp(.62-u.y,0.,1.); vec2 dir=vec2(.055,-.010)*(.5+top); float t=flow*.22; float a=fract(t),b=fract(t+.5); vec2 wob=vec2(noise(u*5.+flow*.05),noise(u*5.+9.-flow*.04))-.5; vec3 c=mix(S(u+dir*(b-.5)+wob*.012),S(u+dir*(a-.5)+wob*.012),1.-abs(2.*a-1.));
 float dk=fbm(u*vec2(3.4,5.5)+vec2(-flow*.16,flow*.03)),dk2=fbm(u*vec2(7.,9.)+vec2(-flow*.3,2.)); c*=mix(1.,.45+.85*smoothstep(.25,.75,dk*.65+dk2*.35),.25+.5*storm); c*=key*(1.-.2*storm);
 float z=smoothstep(.55,1.15,d.y/max(length(d.xz),1e-3)); c=mix(c,vec3(.075,.095,.11)*key*(.7+.6*dk),z);
 float g=gap*smoothstep(.42,.64,dk*.6+dk2*.4)*smoothstep(-.1,.25,d.y); float lu=dot(c,vec3(.33)); c=mix(c,vec3(1.05,.80,.55),g*.34*smoothstep(.05,.4,lu)); c*=1.+gap*vec3(.38,.16,-.04)*smoothstep(.03,.35,lu); c+=gap*vec3(.12,.065,.02)*smoothstep(.4,0.,abs(d.y-.05));
 vec3 f=normalize(vec3(1.,.22,0.)); float l=pow(max(dot(d,f),0.),9.); c+=flash*vec3(.75,.85,1.)*l*(.35+1.3*smoothstep(.3,.7,dk2));
 gl_FragColor=vec4(c,1.); }`;
export const LAND_F = COMMON + /* glsl */`varying vec3 vP,vN,vW; uniform vec3 O; void main(){ vec3 d=normalize(vW-O); vec2 u=pano(d); float a=texture2D(maskT,u).r; if(a<.01) discard; vec3 c=lin(texture2D(landT,u).rgb); float m=fbm(vec2(u.x*5.-flow*.25,u.y*9.)); c=mix(c,fogC*1.25,smoothstep(.5,.85,m)*.35*smoothstep(.75,.45,u.y)); c=mix(c,fogC*(.42+.45*m),max(smoothstep(.74,.92,u.y),smoothstep(.56,.68,u.y)*smoothstep(.57,.47,u.x))); c=mix(c,fogC*(.34+.4*m),smoothstep(8.,18.,cameraPosition.y)*smoothstep(.47,.58,u.y)*.92); c*=key; c=mix(c,c*vec3(1.5,1.18,.86)+vec3(.02,.01,0.),gap*.5); c+=flash*vec3(.3,.36,.45)*.25; gl_FragColor=vec4(c,a); }`;
export const ART_F = COMMON + `varying vec2 vUv; varying vec3 vW; uniform sampler2D map; uniform float on; void main(){ if(on<.5) discard; vec2 e=abs(vUv-.5)*vec2(1.5,1.); vec3 c=lin(texture2D(map,vec2(vUv.x,1.-vUv.y)).rgb)*1.25+.01; if(max(e.x-.25,e.y)>.478) c=vec3(.02); gl_FragColor=vec4(c*vec3(1.,.74,.5)*(.12+1.2*lampK),1.); }`;
export const TITLE_F = `uniform sampler2D map; uniform float k; varying vec2 vUv; void main(){ float a=texture2D(map,vec2(vUv.x,1.-vUv.y)).a; gl_FragColor=vec4(vec3(.0116,.0110,.0116),a*k); }`;
export const GRASS_V = COMMON + /* glsl */`attribute vec4 inst; attribute vec4 inst2; uniform sampler2D lmG; varying vec3 vC; varying float vD; varying vec3 vN2;
void main(){ float c=cos(inst.w),s=sin(inst.w); vec3 p=position; float h=p.y; p.xz=mat2(c,s,-s,c)*p.xz; p*=inst2.x; p.y*=inst2.y; float g=noise(inst.xz*.16+vec2(time*wind*1.6,0.)+p.xz*.1)-.3; float b=(.03+.42*wind)*h*h*(.5+g)*inst2.y; p.x-=b*inst2.x*2.; p.z+=b*inst2.x*.7; p.y-=b*b*.4; p+=inst.xyz;
 vec2 lu=(inst.xz+26.)/52.; vec3 L=vec3(1.3,0.,.45); if(lu.x>0.&&lu.y>0.&&lu.x<1.&&lu.y<1.){ vec3 e=textureLod(lmG,lu,2.).rgb; L=e*e*vec3(2.,LAMPMAX,1.2); } L.r=mix(L.r,1.25,.35);
 vec3 a=mix(vec3(.022,.036,.014),vec3(.090,.082,.042),inst2.z)*(.35+1.15*h); a*=1.-.3*wet; float phase=clamp((inst.x+9.)/17.,0.,1.);
 vC=a*(L.r*vec3(.66,.80,.88)*.9*key*cloudy(inst.xz)+L.g*smoothstep(phase*.72,phase*.72+.28,lampK)*vec3(1.,.66,.39)+L.b*sunK*vec3(1.,.64,.34)*2.6+flash*vec3(.5,.6,.8)*.5)+wet*h*env(vec3(0,1,0),.9)*.014; vec4 v=viewMatrix*vec4(p,1.); vD=-v.z; gl_Position=projectionMatrix*v; }`;
export const GRASS_F = COMMON + `varying vec3 vC; varying float vD; void main(){ gl_FragColor=vec4(fog(vC,vD),1.); }`;
export const FLORA_V = COMMON + /* glsl */`attribute vec4 inst; attribute vec4 inst2; varying vec2 vU; varying float vD,vS,vH; uniform vec3 eye;
void main(){ vec3 to=eye-inst.xyz; vec2 r=normalize(vec2(to.z,-to.x)); float sway=(.006+.05*wind)*uv.y*uv.y*inst2.y*(sin(time*(1.+inst2.w)+inst.x)+.6*wind); vec3 p=inst.xyz+vec3(r.x,0.,r.y)*((position.x)*inst2.x*(inst2.w>.5?-1.:1.)+sway)+vec3(0.,position.y*inst2.y,0.); vU=vec2((uv.x+inst.w)*.25,1.-uv.y); vS=inst2.z; vH=uv.y; vec4 v=viewMatrix*vec4(p,1.); vD=length(v.xyz); gl_Position=projectionMatrix*v; }`;
export const FLORA_F = COMMON + `uniform sampler2D map; varying vec2 vU; varying float vD,vS,vH; void main(){ vec4 t=texture2D(map,vU); if(t.a<.42) discard; vec3 c=lin(t.rgb)*vec3(.13,.18,.165)*vS*(.45+.7*vH); c*=vec3(.66,.8,.88)*.85*key*(1.-.25*wet)+sunK*vec3(1.,.6,.3)*.8+flash*.4; gl_FragColor=vec4(fog(c,vD),1.); }`;
export const RAIN_V = COMMON + /* glsl */`attribute vec4 inst; uniform float rainK, roofOn, inside; uniform vec3 eye; varying float vA; varying float vX;
void main(){ vec3 box=vec3(30.,18.,30.); vec3 vel=vec3(-.208,-.978,.06); vec3 q=inst.xyz*box+vel*11.*time*(.85+.3*inst.w); vec3 c=mod(q-eye,box)-box*.5+eye; float len=.42+.36*inst.w; vec3 p=c-vel*len*position.y; vec3 side=normalize(cross(vel,normalize(c-eye))); float d=length(c-eye); p+=side*position.x*(.0016+.0007*d);
 float cov=step(abs(c.x),9.5)*step(abs(c.z),6.5)*step(c.y,mix(3.1,6.5,roofOn)); vA=step(inst.w*.999,rainK)*(1.-cov)*smoothstep(2.,5.,d)*smoothstep(15.,11.,d)*(1.-inside*step(d,2.)); vX=position.x; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(vA<.001) gl_Position=vec4(2.,2.,2.,1.); }`;
export const RAIN_F = COMMON + `varying float vA,vX; void main(){ gl_FragColor=vec4(vec3(.62,.72,.78)*key*.36*vA*(1.-vX*vX),1.); }`;
export const RING_V = COMMON + /* glsl */`attribute vec4 inst; varying vec2 vU; varying float vA; uniform float rainK; void main(){ float t=fract(time*(1.1+inst.w*.6)+inst.w*7.); float n=floor(time*(1.1+inst.w*.6)+inst.w*7.); vec2 j=vec2(hash1(n+inst.w*31.),hash1(n*1.7+inst.w*11.))-.5; vec3 p=inst.xyz+vec3(j.x,0.,j.y)*2.2; p.xz+=position.xy*(.03+.16*t); vU=position.xy; vA=(1.-t)*rainK; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const RING_F = COMMON + `varying vec2 vU; varying float vA; void main(){ float d=length(vU); float r=smoothstep(.16,.0,abs(d-.78)); gl_FragColor=vec4(vec3(.45,.52,.56)*r*vA*.5*key,1.); }`;
export const MIST_V = COMMON + /* glsl */`attribute vec4 inst; attribute vec4 inst2; uniform vec3 eye; varying vec2 vU; varying float vA,vS; void main(){ vec3 to=eye-inst.xyz; vec2 r=normalize(vec2(to.z,-to.x)); vec3 p=inst.xyz+vec3(r.x,0.,r.y)*position.x*inst2.x+vec3(0.,position.y*inst2.y,0.); p.y+=inst2.w; vU=uv; vS=inst.w; vA=inst2.z*smoothstep(8.,26.,length(to)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const MIST_F = COMMON + `uniform float mistK; varying vec2 vU; varying float vA,vS; void main(){ vec2 e=smoothstep(0.,.35,vU)*smoothstep(1.,.6,vU); float f=fbm(vec2(vU.x*4.+vS*9.-time*.018,vU.y*2.2+vS*5.-time*.012)); float a=smoothstep(.34,.8,f)*e.x*e.y*vA*mistK; gl_FragColor=vec4(mix(fogC*1.25,vec3(.75,.55,.38),gap*.35)*key,a); }`;
export const SMOKE_V = COMMON + /* glsl */`attribute vec4 inst; uniform vec3 eye; varying vec2 vU; varying float vA,vR; void main(){ float l=fract(inst.x+time/6.); vec3 c=vec3(.5,9.5,1.)+vec3(-(1.2+4.5*wind)*l*l*2.+(inst.y-.5)*.5*l,l*3.,(inst.z-.5)*.6*l+wind*l*l*1.5); float s=.18+1.5*l; vec3 f=normalize(c-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f); vec3 p=c+(r*position.x+u*position.y)*s; vU=position.xy; vR=inst.w; vA=smoothstep(0.,.12,l)*pow(1.-l,1.6)*smokeK; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const SMOKE_F = COMMON + `varying vec2 vU; varying float vA,vR; void main(){ float d=length(vU); float a=smoothstep(1.,.1,d+.5*(fbm(vU*1.6+vR*9.)-.45))*vA*.2; gl_FragColor=vec4(fogC*1.15*key,a); }`;
