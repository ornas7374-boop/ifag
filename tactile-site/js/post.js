import * as THREE from 'three';
const V = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
/* Transparent output: smear along the scroll, glow, colour grade, soft shoulder. */
export function makePost(renderer, light) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new THREE.Camera(), sc = new THREE.Scene(), quad = new THREE.Mesh(tri); quad.frustumCulled = false; sc.add(quad);
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }), main = rt({ depthBuffer: true, samples: light ? 2 : 4 }), a = rt(), b = rt();
  const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const pick = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)-.5,floor(float(i)/2.)-.5)*d*2.;vec3 s=min(texture2D(t,v+o).rgb,4.);c+=s*smoothstep(.75,1.6,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const blur = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/18.);c+=texture2D(t,v+d*float(i)*1.5).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const u = { t: { value: main.texture }, g: { value: a.texture }, uGlow: { value: 0 }, uCool: { value: 0 }, uSmear: { value: 0 } };
  const fin = M(`varying vec2 v;uniform sampler2D t,g;uniform float uGlow,uCool,uSmear;
    void main(){ vec4 c=vec4(0.); for(int i=0;i<9;i++) c+=texture2D(t,v+vec2(uSmear*(float(i)/8.-.5),0.)); c/=9.;
      vec3 k=c.a>.001?c.rgb/c.a:vec3(0.); k=min(k,vec3(6.)); k=mix(k,.80+.2*(1.-exp(-(k-.80)*2.)),step(.80,k)); k=pow(k,vec3(1./2.2)); k=mix(k,k*k*(3.-2.*k),.75);
      float n=min(k.g,k.b); vec3 cool=vec3(k.r-.68*n,k.g*mix(.74,.91,n)+.10*k.r*(1.-n),k.b*.98); k=mix(k,cool,uCool);
      vec3 bl=pow(texture2D(g,v).rgb*uGlow,vec3(.75)); bl=mix(bl,bl*vec3(.30,.9,1.),uCool);
      gl_FragColor=vec4(k*c.a+bl*(1.-k*c.a),clamp(c.a+max(bl.g,bl.r)*.5,0.,1.)); }`, u);
  const go = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); }; let W = 4, H = 4;
  return { u, size(w, h) { W = w; H = h; main.setSize(w, h); a.setSize(w >> 2, h >> 2); b.setSize(w >> 2, h >> 2); }, render(scene, camera) {
    renderer.setRenderTarget(main); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera);
    if (u.uGlow.value > .01) { pick.uniforms.t.value = main.texture; pick.uniforms.d.value.set(1 / W, 1 / H); go(pick, a); for (const r of [1, 2.2]) { blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(4 * r / W, 0); go(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 4 * r / H); go(blur, a); } }
    go(fin, null); } };
}
