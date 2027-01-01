// One WebGL canvas. Every photo on the page is a plane at the place its element holds, with real relief from a depth map.
// The opening is js/house.js.
import * as THREE from '../vendor/three.module.min.js';
import { HAND } from './timing.js';
const VERT = `varying vec2 vUv; void main(){ vUv = vec2(uv.x, 1.-uv.y); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const HEAD = `precision highp float; varying vec2 vUv; uniform vec2 size; uniform float radius, fade, time;
float box(){ vec2 q=abs((vUv-.5)*size)-size*.5+radius; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius; return 1.-smoothstep(-.75,.75,d); }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float mist(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }`;
// a photo with relief: walk from near to far until the ray meets the surface
const RELIEF = HEAD + `uniform sampler2D map, depth, glow; uniform vec2 fit, focus, lean, cut; uniform float push, turn, lit, haze, flat_;
vec2 at(float h){ vec2 q=vUv-.5; float a=turn; q=mat2(cos(a),-sin(a),sin(a),cos(a))*(q*size)/size; return focus+(q/(1.+push*(.35+h)) - lean/size*(h-.45))*fit; }
void main(){ float m=box(); if(m<.004||vUv.x*size.x<cut.x||vUv.x*size.x>cut.y) discard; vec2 u=at(.45);
 if(flat_<.5){ float h=1.,ph=1.,pd=0.; for(int i=0;i<18;i++){ vec2 p=at(h); float d=texture2D(depth,p).r; if(d>=h){ float a=h-d,b=ph-pd; h=mix(h,ph,clamp(a/(a-b+1e-5),0.,1.)); break; } ph=h; pd=d; h-=1./18.; } u=at(max(h,0.)); }
 vec3 c=texture2D(map,u).rgb;
 if(lit<1.){ float g=texture2D(glow,u).r; c=mix(c,c*vec3(.2,.24,.3),g*(1.-lit)); } else if(lit>1.){ float g=texture2D(glow,u).r; c+=c*g*(lit-1.)*vec3(.55,.42,.22); }
 if(haze>0.){ float f=mist(vec2(u.x*3.-time*.018,u.y*5.+time*.006)); c=mix(c,vec3(.33,.38,.4),smoothstep(.42,.8,f)*haze*smoothstep(1.,.45,u.y)*(1.-texture2D(depth,u).r)); }
 gl_FragColor=vec4(c,1.)*m*fade; }`;
export async function start(holder, { calm }) {
  const canvas = document.createElement('canvas'); let r;
  try { r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); } catch { return null; }
  if (!r.capabilities.isWebGL2) return null;
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setClearColor(0, 0); holder.append(canvas);   // the pictures go through untouched
  const touch = matchMedia('(pointer: coarse)').matches, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 10, 20000), geo = new THREE.PlaneGeometry(1, 1), load = new THREE.TextureLoader();
  const tex = (n, mips = true) => new Promise(ok => load.load(`img/${n}.webp`, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 4; if (!mips) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } r.initTexture(t); ok(t); }, undefined, () => ok(null)));
  const st = { lean: [0, 0], want: [0, 0] };
  const wins = [], none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
  const mesh = (frag, uniforms) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { size: { value: new THREE.Vector2() }, radius: { value: 0 }, fade: { value: 1 }, time: { value: 0 }, ...uniforms } })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; };
  const v2 = (x = 0, y = 0) => ({ value: new THREE.Vector2(x, y) }), v = x => ({ value: x });
  let W = 0, H = 0, over = 0, D = 1;
  const size = () => { W = document.documentElement.clientWidth; const h = innerHeight; over = touch ? Math.round(h * .25) : 0; H = h + over * 2; r.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 1.5 : 1.75)); r.setSize(W, H); cam.aspect = W / H; D = H / 2 / Math.tan(17.5 * Math.PI / 180); cam.position.z = D; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  // all the others
  for (const el of document.querySelectorAll('[data-ph]')) { const n = el.dataset.ph, o = { el, n, asked: false, m: null, fx: (el.fx = { rx: 0, ry: 0, push: 0, turn: 0, lit: 1, fade: 1, haze: +(el.dataset.haze || 0) }), big: el.hasAttribute('data-lean') }; wins.push(o); }
  const need = async o => { o.asked = true; const flat = o.el.hasAttribute('data-flat'); const [map, d, g] = await Promise.all([tex(o.n), flat ? none : tex(o.n + '-d', false), o.el.dataset.glow ? tex(o.el.dataset.glow, false) : none]); if (!map) return; o.ar = map.image.width / map.image.height; o.m = mesh(RELIEF, { map: v(map), depth: v(d || none), glow: v(g || none), fit: v2(1, 1), focus: v2(.5, .5), lean: v2(), cut: v2(-1e5, 1e5), push: v(0), turn: v(0), lit: v(1), haze: v(0), flat_: v(flat || !d ? 1 : 0) }); o.el.classList.add('live'); };
  if (!calm && matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { st.want = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; }, { passive: true });
  if (!calm && touch) addEventListener('pointermove', e => { st.want = [(e.clientX / innerWidth - .5) * 1.2, 0]; }, { passive: true });
  const t0 = performance.now();
  st.draw = () => {
    const h = innerHeight, t = calm ? 0 : (performance.now() - t0) / 1000; let any = false;
    for (const i of [0, 1]) st.lean[i] += (st.want[i] - st.lean[i]) * HAND.lean.lerp;
    for (const o of wins) {
      const b = o.el.getBoundingClientRect(), vis = b.bottom > -over - 40 && b.top < h + over + 40 && b.width > 1 && b.right > -40 && b.left < W + 40;
      if (!o.asked && b.top < h * 2.5 && b.bottom > -h * 1.5) need(o);
      if (!o.m) continue; o.m.visible = vis; if (!vis) continue; any = true;
      const u = o.m.material.uniforms, w = o.el.offsetWidth, k = o.el.offsetHeight, s = b.width / w, cy = b.top + b.height / 2;
      o.m.scale.set(b.width, b.height, 1); o.m.position.set(b.left + b.width / 2 - W / 2, H / 2 - over - cy, 0); u.size.value.set(b.width, b.height); u.time.value = t;
      if (o.rad === undefined || o.rw !== w) { const c = getComputedStyle(o.el).borderTopLeftRadius; o.rad = c.endsWith('%') ? w / 2 : parseFloat(c) || 0; o.rw = w; } u.radius.value = Math.min(o.rad * s, b.width / 2, b.height / 2);
      const off = calm ? 0 : Math.max(-1, Math.min(1, (cy - h / 2) / h));
      {
        const f = o.el.fx, a = b.width / b.height; if (a > o.ar) u.fit.value.set(1, o.ar / a); else u.fit.value.set(a / o.ar, 1); const fx = +(o.el.dataset.fx ?? .5); u.focus.value.set(u.fit.value.x * .5 + (1 - u.fit.value.x) * fx, .5);
        if (o.row === undefined) o.row = o.el.closest('.cols') ? o.el.closest('.slide') : null; if (o.row) { const c = o.row.getBoundingClientRect(); u.cut.value.set(c.left - b.left, c.right - b.left); }
        const e = o.big ? 1 : HAND.lean.small; u.lean.value.set(-st.lean[0] * HAND.lean.x * 1.6 * e, -st.lean[1] * HAND.lean.y * 1.6 * e + off * HAND.passing);
        u.push.value = f.push; u.turn.value = f.turn; u.lit.value = f.lit; u.haze.value = f.haze; u.fade.value = f.fade; o.m.rotation.set(f.rx, f.ry, 0);
      }
    }
    if (over || !st.once) { canvas.style.transform = `translate3d(0,${scrollY - over}px,0)`; }
    canvas.style.transform = `translate3d(0,${scrollY - over}px,0)`; if (any || st.any) r.render(scene, cam); st.any = any;
  };
  await r.compileAsync(scene, cam).catch(() => {}); st.renderer = r; return st;
}
