import * as THREE from 'three';
import { G } from './kit.js';
/* World goes to A. A blurred copy feeds the glass, which is drawn over A into B. B gets its glow and grade. */
export function makePost(R, light) {
  const V = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new THREE.Camera(), sc = new THREE.Scene(), q = new THREE.Mesh(tri); q.frustumCulled = false; sc.add(q); const rt = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const A = rt({ depthBuffer: true, samples: light ? 0 : 4 }), B = rt({ samples: light ? 0 : 4 }), a = rt(), b = rt(), c = rt(), d = rt(), M = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const copy = M('varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,3.),1.);}', { t: { value: null } }), pick = M('varying vec2 v;uniform sampler2D t;void main(){vec3 s=min(texture2D(t,v).rgb,2.5);float m=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.55,1.15,m),1.);}', { t: { value: null } });
  const blur = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);c+=texture2D(t,v+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const u = { t: { value: B.texture }, g: { value: c.texture }, uV: { value: 0 }, uT: G.uT }, fin = M(`varying vec2 v;uniform sampler2D t,g;uniform float uV,uT; void main(){ vec2 e=(v-.5); vec2 o=vec2(.0009*e.x,.0009*e.y+uV); vec3 k=vec3(texture2D(t,v+o).r,texture2D(t,v).g,texture2D(t,v-o).b); k=mix(k,texture2D(t,v+o*2.).rgb,.18); k+=texture2D(g,v).rgb*.75; k=mix(k,.78+.22*(1.-exp(-(k-.78)*2.6)),step(.78,k)); k*=1.-.28*dot(e,e); k+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9,78.2)))*43758.5)-.5)*.016; gl_FragColor=vec4(k,1.); }`, u);
  const go = (m, to) => { q.material = m; R.setRenderTarget(to); R.render(sc, cam); }; let W, H; const bl = (x, y, s, w, h) => { blur.uniforms.t.value = x.texture; blur.uniforms.d.value.set(s / w, 0); go(blur, y); blur.uniforms.t.value = y.texture; blur.uniforms.d.value.set(0, s / h); go(blur, x); };
  G.uA.value = A.texture; G.uB.value = a.texture; R.autoClear = false;
  return { u, size(w, h) { W = w; H = h; A.setSize(w, h); B.setSize(w, h); for (const x of [a, b]) x.setSize(w >> 2, h >> 2); for (const x of [c, d]) x.setSize(w >> 2, h >> 2); }, render(scene, camera, glass) {
    G.uA.value = null; G.uB.value = null; camera.layers.set(0); R.setRenderTarget(A); R.clear(); R.render(scene, camera); G.uA.value = A.texture;
    if (glass) { copy.uniforms.t.value = A.texture; go(copy, a); bl(a, b, 1.5, W >> 2, H >> 2); G.uB.value = a.texture; go(copy, B); camera.layers.set(1); R.render(scene, camera); }
    const from = glass ? B : A; u.t.value = from.texture; pick.uniforms.t.value = from.texture; go(pick, c); bl(c, d, 1.2, W >> 2, H >> 2); bl(c, d, 2.6, W >> 2, H >> 2); go(fin, null); } };
}
