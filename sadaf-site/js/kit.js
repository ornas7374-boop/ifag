import * as THREE from 'three';
/* Uniforms every material shares, and the GLSL that turns a pixel into the 960x540 frame. */
export const G = { uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uK: { value: 1 }, uCut: { value: 900 }, uCut2: { value: 900 }, uA: { value: null }, uB: { value: null }, uPx: { value: 1 } };
export const HEAD = `uniform float uT,uK,uCut,uCut2,uPx; uniform vec2 uRes; uniform sampler2D uA,uB;
  vec2 frame(){ vec2 q=(gl_FragCoord.xy-.5*uRes)/(uRes.y/540.*uK); return vec2(q.x+480.,270.-q.y); }
  void cut1(){ vec2 f=frame(); if(f.y>uCut-(f.x-480.)*.1) discard; } void cut2(){ vec2 f=frame(); if(f.y>uCut2-(f.x-480.)*.03) discard; }
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
  vec3 iri(float x){return .5+.5*cos(6.2832*(x+vec3(.0,.30,.62)));}\n`;
export const mat = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...G, ...u }, vertexShader: 'uniform float uT,uK,uPx; uniform vec2 uRes;\n' + vs, fragmentShader: HEAD + fs, transparent: true, ...o });
export const add = { blending: THREE.AdditiveBlending, depthWrite: false };
export const VN = 'varying vec3 vN,vV; varying vec2 vU; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); vU=uv; gl_Position=projectionMatrix*p; }';
/* Thin bright edges, dark middle: how all the clear glass here is drawn. */
export const rim = (col, p = 3, o = {}, cut = '') => mat(VN, `varying vec3 vN,vV; varying vec2 vU; uniform vec3 uC; uniform float uI,uBr; void main(){ ${cut} vec3 n=normalize(vN); float f=1.-abs(dot(n,normalize(vV))); float s=pow(f,${p.toFixed(1)}); float g=smoothstep(.86,.97,abs(dot(n,normalize(vec3(.5,.45,.75))))); vec3 c=uC*(s*1.15+g*.5)+iri(n.x*.6+n.y*.4)*uC*s*.35; c*=mix(1.,.25+1.5*smoothstep(.38,.62,n1(frame()*vec2(.05,.09)+uC.r*40.)),uBr); gl_FragColor=vec4(c*uI,1.); }`, { uBr: { value: 0 }, uC: { value: new THREE.Color(...col) }, uI: { value: 1 } }, { ...add, side: THREE.DoubleSide, ...o });
