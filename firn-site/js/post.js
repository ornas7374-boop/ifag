import * as THREE from 'three';
import { NOISE } from './glsl.js';

/* Two scenes in, one graded frame out: fog wipe between scenes, bloom, lens fringe, grain. */
export function makePost(renderer) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene();
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false; scene.add(quad);
  const rt = (s = 0) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: s, depthBuffer: s > 0, colorSpace: THREE.NoColorSpace });
  const A = rt(4), B = rt(4), C = rt(), D = [rt(), rt()], E = [rt(), rt()], res = new THREE.Vector2();
  const V = `varying vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
  const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: NOISE + 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
  const mix = mk({ a: { value: A.texture }, b: { value: B.texture }, T: { value: 0 }, asp: { value: 1 }, time: { value: 0 }, plain: { value: 0 } }, `
    uniform sampler2D a,b; uniform float T,asp,time,plain;
    vec3 pick(sampler2D s,vec2 u,float k){ vec2 d=vec2(k*.6,k); return vec3(texture2D(s,u+d).r,texture2D(s,u).g,texture2D(s,u-d).b); }
    void main(){
      if(T<=0.){gl_FragColor=texture2D(a,v);return;} if(T>=1.){gl_FragColor=texture2D(b,v);return;}
      if(plain>.5){gl_FragColor=mix(texture2D(a,v),texture2D(b,v),T);return;}
      float n=fbm2(vec2(v.x*asp*1.5,v.y*2.2-T*2.4)+time*.03), w=fbm2(vec2(v.x*asp*3.4+7.,v.y*4.-T*4.));
      float line=T*1.75-.36-v.y+(n-.47)*.75+(w-.47)*.14;
      float m=smoothstep(-.03,.26,line), band=smoothstep(-.34,.05,line)*smoothstep(.72,.12,line);
      float k=band*.0085+.0015; vec2 bend=vec2((w-.47)*.05,(n-.47)*.07)*band;
      vec3 x=pick(a,vec2(v.x,v.y-T*T*.55)+bend,k), y=pick(b,vec2(v.x,v.y+(1.-T)*.50)+bend,k);
      vec3 col=mix(x,y,m); col=mix(col,vec3(.80,.84,.845)+(w-.47)*.12,band*.80);
      gl_FragColor=vec4(col,1.); }`);
  const bright = mk({ t: { value: null } }, `uniform sampler2D t; void main(){ vec3 c=min(texture2D(t,v).rgb,1.3); float l=max(c.g,c.b); gl_FragColor=vec4(c*smoothstep(.80,1.1,l),1.); }`);
  const blur = mk({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.1964; c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.2969; c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0944; c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104; gl_FragColor=vec4(c,1.); }`);
  const last = mk({ t: { value: C.texture }, g1: { value: D[0].texture }, g2: { value: E[0].texture }, time: { value: 0 }, r: { value: res }, dark: { value: 0 } }, `
    uniform sampler2D t,g1,g2; uniform float time; uniform vec2 r;
    void main(){ vec2 c=v-.5; float q=dot(c,c); vec2 k=c*q*.010;
      vec3 x=vec3(texture2D(t,v-k).r,texture2D(t,v).g,texture2D(t,v+k).b);
      x+=texture2D(g1,v).rgb*.13+texture2D(g2,v).rgb*.17;
      x=mix(x,1.-exp(-x*1.6),smoothstep(.72,1.5,max(x.r,x.b))*.55);
      x*=1.02-q*.16; x+=(h12(gl_FragCoord.xy+fract(time)*71.)-.5)*.024;
      gl_FragColor=vec4(x,1.); }`);
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(scene, cam); };
  const glow = (src, pair) => { blur.uniforms.t.value = src; blur.uniforms.d.value.set(1 / pair[0].width, 0); draw(blur, pair[1]); blur.uniforms.t.value = pair[1].texture; blur.uniforms.d.value.set(0, 1 / pair[0].height); draw(blur, pair[0]); };
  return {
    size(w, h) { res.set(w, h); [A, B, C].forEach(t => t.setSize(w, h)); D.forEach(t => t.setSize(w >> 2, h >> 2)); E.forEach(t => t.setSize(w >> 4, h >> 4)); mix.uniforms.asp.value = w / h; },
    render(first, second, T, time, plain) {
      renderer.setRenderTarget(A); renderer.clear(); renderer.render(...first);
      if (second && T > 0) { renderer.setRenderTarget(B); renderer.clear(); renderer.render(...second); }
      mix.uniforms.T.value = second ? T : 0; mix.uniforms.time.value = last.uniforms.time.value = time; mix.uniforms.plain.value = plain ? 1 : 0;
      draw(mix, C); bright.uniforms.t.value = C.texture; draw(bright, D[0]);
      glow(D[0].texture, D); glow(D[0].texture, E); glow(E[0].texture, E);
      draw(last, null);
    },
  };
}
