import * as THREE from 'three';

const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* One camera path through six stills. f = where the camera flies next (x, y from top),
   cy = crop centre (y from top) when the screen is wider than the still. */
const STILLS = [
  { src: 'assets/frames/01.webp', f: [0.53, 0.45], cy: 0.42 },
  { src: 'assets/frames/02.webp', f: [0.50, 0.62], cy: 0.56 },
  { src: 'assets/frames/03.webp', f: [0.50, 0.56], cy: 0.56 },
  { src: 'assets/frames/04.webp', f: [0.50, 0.52], cy: 0.58 },
  { src: 'assets/frames/05.webp', f: [0.50, 0.43], cy: 0.50 },
  { src: 'assets/frames/06.webp', f: [0.51, 0.44], cy: 0.48 },
];
const LAST = STILLS.length - 1;
const P_MAX = LAST + 0.6; // the last 0.6 walks into the sunrise

/* chapter copy windows, in path units */
const CHAPTERS = [
  { el: '#ch-1', side: 'left', at: 0, from: -1, to: 0.56 },
  { el: '#gate', side: 'right', at: 1, from: 0.86, to: 1.56 },
  { el: '#court', side: 'left', at: 2, from: 1.86, to: 3.56 },
  { el: '#colonnade', side: 'right', at: 4, from: 3.86, to: 4.56 },
  { el: '#terrace', side: 'left', at: 5, from: 4.86, to: 99 },
];
const FADE = 0.14;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp01 = (v) => Math.min(1, Math.max(0, v));

const stage = $('.stage');
const journey = $('.journey');
const canvas = $('.gl');

/* ---------- WebGL ---------- */
const VERT = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D tA, tB;
uniform vec2 fA, fB;
uniform float cyA, cyB;
uniform float uT, uF, uBloom, uAspect, uImg, uIntro, uLod, uZoomIn, uTime, uReduce;
uniform vec2 uPtr, uRes;
varying vec2 vUv;

void cropOf(float cy, out vec2 s, out vec2 c){
  s = uAspect > uImg ? vec2(1.0, uImg / uAspect) : vec2(uAspect / uImg, 1.0);
  c = clamp(vec2(0.5, cy), s * 0.5, 1.0 - s * 0.5);
}
vec2 toImg(vec2 p, float cy){ vec2 s, c; cropOf(cy, s, c); return c + (p - 0.5) * s; }
vec2 toScr(vec2 p, float cy){ vec2 s, c; cropOf(cy, s, c); return 0.5 + (p - c) / s; }

vec3 tap(sampler2D t, vec2 uv, float lod){
  return textureLod(t, clamp(uv, vec2(0.001), vec2(0.999)), lod).rgb;
}
vec3 still(sampler2D t, vec2 uv, vec2 focal, float blur, float lod){
  vec3 c = vec3(0.0);
  for (int i = 0; i < 8; i++){
    float k = float(i) / 7.0;
    c += tap(t, mix(uv, focal, k * blur), lod);
  }
  c /= 8.0;
  vec3 g = max(textureLod(t, uv, 4.5).rgb - 0.62, 0.0);
  return c + g * 0.55;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec2 suv = vUv + uPtr * 0.006;
  float t = uT;
  float move = 1.0 - uReduce;

  /* A: pushes in toward its focal point, faster and faster */
  float eA = t * t * (0.55 + 0.45 * t);
  float scA = 1.04 + uZoomIn + (0.08 * uF + 1.75 * eA + 0.7 * uBloom) * move;
  vec2 FsA = toScr(fA, cyA);
  vec2 iA = toImg(FsA + (suv - FsA) / scA, cyA);
  float blur = (sin(3.14159 * t) * 0.05 + uBloom * 0.02) * move;
  vec3 col = still(tA, iA, fA, blur, uLod);

  /* B: opens out of A's focal point and grows to fill the frame */
  if (t > 0.0){
    float eB = t * t * (3.0 - 2.0 * t);
    vec2 FsB = toScr(fB, cyB);
    vec2 P = mix(FsA, FsB, eB);
    float sB = mix(0.3, 1.04, eB);
    vec2 sp = mix(suv, FsB + (suv - P) / sB, move);
    vec2 iB = toImg(mix(FsB + (sp - FsB) / mix(1.0, 1.04, uReduce), sp, move), cyB);
    vec3 cB = still(tB, iB, fB, blur * 0.6, uLod);
    vec2 w = sp;
    float m = smoothstep(0.0, 0.24, w.x) * smoothstep(1.0, 0.76, w.x) * smoothstep(0.0, 0.24, w.y) * smoothstep(1.0, 0.76, w.y);
    float a = mix(smoothstep(0.08, 0.6, t) * mix(m, 1.0, smoothstep(0.5, 0.95, t)), t, uReduce);
    col = mix(col, cB, a);
  }

  /* sunrise: the camera walks into the light */
  if (uBloom > 0.0){
    vec2 d = (suv - FsA) * vec2(uAspect, 1.0);
    float r = length(d);
    col += vec3(1.0, 0.78, 0.52) * exp(-r * 3.6) * uBloom * 0.6;
    col = mix(col, vec3(0.93, 0.82, 0.66), uBloom * 0.34 * smoothstep(1.2, 0.0, r));
  }

  /* grade */
  col = col * 0.86 + vec3(0.008, 0.004, 0.0);
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 0.97);
  col = col / (1.0 + max(col - 0.72, 0.0) * 1.1);
  float v = smoothstep(1.25, 0.32, length((vUv - 0.5) * vec2(max(uAspect, 1.0) * 0.72, 1.0)));
  col *= mix(0.42, 1.0, v);
  col += (hash(vUv * uRes + fract(uTime) * 61.0) - 0.5) * 0.045;
  col *= uIntro;
  gl_FragColor = vec4(col, 1.0);
}`;

const DUST_VERT = /* glsl */`
attribute float aSeed;
uniform float uPx, uTime;
varying float vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = 0.035 + 0.06 * fract(aSeed * 7.31);
  gl_PointSize = size * uPx / -mv.z;
  float near = smoothstep(-0.6, -2.2, mv.z) * smoothstep(-14.0, -9.0, mv.z);
  vA = near * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0)));
}`;
const DUST_FRAG = /* glsl */`
uniform float uAlpha;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vec3(1.0, 0.78, 0.5) * a * vA * uAlpha, 1.0);
}`;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  renderer = null;
}

const state = { target: 0, p: 0, ptr: new THREE.Vector2(), ptrT: new THREE.Vector2(), speed: 0, introDone: false };

let mat, dust, dustGeo, dustPos, dustSeed, camera, bgScene, bgCam, fxScene;
const textures = [];

function setupGL() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.autoClear = false;
  bgScene = new THREE.Scene();
  bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tA: { value: null }, tB: { value: null },
      fA: { value: new THREE.Vector2() }, fB: { value: new THREE.Vector2() },
      cyA: { value: 0.5 }, cyB: { value: 0.5 },
      uT: { value: 0 }, uF: { value: 0 }, uBloom: { value: 0 },
      uAspect: { value: 1 }, uImg: { value: 0.83 },
      uIntro: { value: 0 }, uLod: { value: 6 }, uZoomIn: { value: 0.16 },
      uTime: { value: 0 }, uReduce: { value: reduced ? 1 : 0 },
      uPtr: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) },
    },
  });
  bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  fxScene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 40);
  const N = innerWidth < 700 ? 120 : 220;
  dustPos = new Float32Array(N * 3);
  dustSeed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 12;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    dustPos[i * 3 + 2] = -1 - Math.random() * 13;
    dustSeed[i] = Math.random();
  }
  dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 1));
  dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uPx: { value: 600 }, uTime: { value: 0 }, uAlpha: { value: 0 } },
  }));
  dust.frustumCulled = false;
  fxScene.add(dust);
  resize();
}

function resize() {
  if (!renderer) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  const dpr = renderer.getPixelRatio();
  mat.uniforms.uAspect.value = w / h;
  mat.uniforms.uRes.value.set(w * dpr, h * dpr);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  dust.material.uniforms.uPx.value = h * dpr * 0.9;
}

function loadTextures(onProgress) {
  const loader = new THREE.TextureLoader();
  let done = 0;
  return Promise.all(STILLS.map((s, i) => new Promise((res, rej) => {
    loader.load(s.src, (tex) => {
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      textures[i] = tex;
      renderer.initTexture(tex);
      onProgress(++done / STILLS.length);
      res(tex);
    }, undefined, rej);
  })));
}

/* ---------- copy ---------- */
const chapters = CHAPTERS.map((c) => {
  const el = $(c.el);
  const title = $('.ch__title', el);
  const split = new SplitText(title, { type: 'words', wordsClass: 'word' });
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  if (!reduced) {
    tl.from($('.ch__eyebrow', el), { opacity: 0, y: 14, duration: 0.5 }, 0)
      .from(split.words, { opacity: 0, yPercent: 45, filter: 'blur(14px)', duration: 0.7, stagger: 0.07 }, 0.08)
      .from($('.ch__body', el), { opacity: 0, y: 14, duration: 0.55 }, 0.42);
  }
  tl.progress(0);
  return { ...c, node: el, tl, inV: -1, outV: -1 };
});
const scrimL = $('.scrim--left'), scrimR = $('.scrim--right');
const railItems = $$('.rail li');
const railFill = $('.rail__line i');
const cue = $('.cue');
const nav = $('.nav');
let introCopy = { v: 0 };

function chapterIndex(p) {
  let idx = 0;
  chapters.forEach((c, i) => { if (p >= c.from + FADE * 0.5) idx = i; });
  return idx;
}

function updateCopy(p) {
  let l = 0, r = 0;
  for (let i = 0; i < chapters.length; i++) {
    const c = chapters[i];
    const vin = i === 0 ? introCopy.v : clamp01((p - c.from) / FADE);
    const vout = clamp01((c.to - p) / FADE);
    if (reduced) {
      const o = Math.min(vin, vout);
      if (Math.abs(o - c.outV) > 0.001) { gsap.set(c.node, { opacity: o }); c.outV = o; }
    } else {
      if (Math.abs(vin - c.inV) > 0.001) { c.tl.progress(vin); c.inV = vin; }
      if (Math.abs(vout - c.outV) > 0.001) {
        gsap.set(c.node, { opacity: vout, y: (1 - vout) * -26, filter: vout < 1 ? `blur(${(1 - vout) * 8}px)` : 'none' });
        c.outV = vout;
      }
    }
    const vis = Math.min(vin, vout);
    if (c.side === 'left') l = Math.max(l, vis); else r = Math.max(r, vis);
  }
  scrimL.style.opacity = l.toFixed(3);
  scrimR.style.opacity = r.toFixed(3);
  const idx = chapterIndex(p);
  railItems.forEach((li, i) => li.classList.toggle('is-on', i === idx));
  railFill.style.transform = `scaleY(${(p / P_MAX).toFixed(4)})`;
  cue.style.opacity = state.introDone ? clamp01(1 - p * 10).toFixed(3) : cue.style.opacity;
}

/* ---------- scroll ---------- */
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const STOPS = [0, 1, 2, 3, 4, 5, P_MAX];
ScrollTrigger.create({
  trigger: journey,
  start: 'top top',
  end: 'bottom bottom',
  onUpdate(self) {
    const p = self.progress * P_MAX;
    if (!reduced) { state.target = p; return; }
    let s = 0;
    for (const v of STOPS) if (p >= v - 0.5) s = v;
    if (s !== state.target) {
      state.target = s;
      gsap.to(state, { p: s, duration: 0.6, ease: 'power1.inOut', overwrite: true });
    }
  },
});

function scrollToPath(p) {
  const top = journey.offsetTop;
  const len = journey.offsetHeight - innerHeight;
  const y = top + (p / P_MAX) * len + 2;
  if (lenis) lenis.scrollTo(y, { duration: 1.6 + Math.min(1.6, Math.abs(y - scrollY) / innerHeight * 0.25), easing: (x) => 1 - Math.pow(1 - x, 4) });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
$$('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const go = a.dataset.go;
  if (go === 'end') {
    const y = $('#reserve').offsetTop;
    if (lenis) lenis.scrollTo(y, { duration: 2.4, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else window.scrollTo({ top: y });
    return;
  }
  scrollToPath(CHAPTERS[+go].at);
}));

/* ---------- pointer ---------- */
addEventListener('pointermove', (e) => {
  state.ptrT.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight);
}, { passive: true });

/* ---------- frame ---------- */
let last = performance.now();
function frame() {
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const prev = state.p;
  if (!reduced) state.p += (state.target - state.p) * Math.min(1, dt * 9);
  const p = state.p;
  const vel = Math.abs(p - prev) / Math.max(dt, 1e-4);
  state.speed += (vel - state.speed) * Math.min(1, dt * 6);
  state.ptr.lerp(state.ptrT, Math.min(1, dt * 3));

  const k = Math.min(Math.floor(p), LAST);
  const f = p - k;
  const u = mat.uniforms;
  const A = STILLS[k], B = STILLS[Math.min(k + 1, LAST)];
  u.tA.value = textures[k];
  u.tB.value = textures[Math.min(k + 1, LAST)];
  u.fA.value.set(A.f[0], 1 - A.f[1]);
  u.fB.value.set(B.f[0], 1 - B.f[1]);
  u.cyA.value = 1 - A.cy;
  u.cyB.value = 1 - B.cy;
  if (k < LAST) {
    const t = clamp01((f - 0.42) / 0.58);
    u.uT.value = t * t * (3 - 2 * t);
    u.uF.value = clamp01(f / 0.42);
    u.uBloom.value = 0;
  } else {
    u.uT.value = 0;
    u.uF.value = 0;
    u.uBloom.value = reduced ? 0 : clamp01(f / 0.6);
  }
  u.uTime.value = now / 1000;
  u.uPtr.value.copy(state.ptr).multiplyScalar(reduced ? 0 : 1);

  if (!reduced) {
    const drift = 0.22 + Math.min(state.speed, 3) * 4.5;
    for (let i = 0; i < dustSeed.length; i++) {
      const j = i * 3;
      dustPos[j + 2] += drift * dt * (0.6 + dustSeed[i]);
      dustPos[j + 1] += dt * 0.05 * (dustSeed[i] - 0.3);
      if (dustPos[j + 2] > -0.5) {
        dustPos[j] = (Math.random() - 0.5) * 12;
        dustPos[j + 1] = (Math.random() - 0.5) * 8;
        dustPos[j + 2] = -13 - Math.random() * 2;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;
    camera.position.x = state.ptr.x * 0.35;
    camera.position.y = state.ptr.y * 0.2;
  }
  dust.material.uniforms.uTime.value = now / 1000;

  renderer.clear();
  renderer.render(bgScene, bgCam);
  renderer.render(fxScene, camera);
  updateCopy(p);
  nav.classList.toggle('is-solid', scrollY > journey.offsetTop + journey.offsetHeight - innerHeight * 1.02);
}

/* ---------- boot ---------- */
const loaderFill = $('.loader__line i');
const intro = gsap.timeline({ paused: true });

function playIntro() {
  const u = mat ? mat.uniforms : null;
  intro
    .to('.loader', { opacity: 0, duration: 0.7, ease: 'power2.inOut', onComplete: () => $('.loader').remove() }, 0.15)
    .add(() => {}, 0.2);
  if (u) {
    if (reduced) {
      u.uLod.value = 0; u.uZoomIn.value = 0;
      intro.to(u.uIntro, { value: 1, duration: 0.6 }, 0.3);
    } else {
      intro.to(u.uIntro, { value: 1, duration: 2.2, ease: 'power2.out' }, 0.3)
        .to(u.uLod, { value: 0, duration: 2.6, ease: 'expo.out' }, 0.3)
        .to(u.uZoomIn, { value: 0, duration: 3.4, ease: 'expo.out' }, 0.3)
        .to(dust.material.uniforms.uAlpha, { value: 1, duration: 2.5 }, 1.2);
    }
  }
  intro
    .from('.nav > *', { opacity: 0, y: reduced ? 0 : -14, duration: 1, stagger: 0.08, ease: 'power3.out' }, reduced ? 0.4 : 1.1)
    .from('.rail', { opacity: 0, duration: 1 }, reduced ? 0.4 : 1.5)
    .fromTo('.cue', { opacity: 0 }, { opacity: 1, duration: 1 }, reduced ? 0.5 : 2.2)
    .to(introCopy, { v: 1, duration: reduced ? 0.6 : 1.5, ease: 'none' }, reduced ? 0.4 : 1.0)
    .add(() => { state.introDone = true; });
  intro.play();
}

function fallback() {
  // no WebGL: show the stills as backgrounds, one per chapter
  canvas.remove();
  stage.style.background = `#0d0906 center/cover no-repeat url(${STILLS[0].src})`;
  const frameNoGL = () => {
    const p = state.target;
    updateCopy(p);
    const k = Math.min(Math.round(p), LAST);
    const src = STILLS[k].src;
    if (stage.dataset.src !== src) { stage.dataset.src = src; stage.style.backgroundImage = `url(${src})`; }
  };
  gsap.ticker.add(frameNoGL);
  gsap.ticker.add(() => nav.classList.toggle("is-solid", scrollY > journey.offsetTop + journey.offsetHeight - innerHeight * 1.02));
  loaderFill.style.transform = 'scaleX(1)';
  playIntro();
}

const today = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
const form = $('.book');
form.arrive.min = iso(today);
form.leave.min = iso(new Date(today.getTime() + 86400000));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('.book__msg');
  const a = form.arrive.value ? new Date(form.arrive.value) : null;
  const l = form.leave.value ? new Date(form.leave.value) : null;
  msg.classList.remove('is-error');
  if (!a || !l) { msg.textContent = 'Choose the night you arrive and the morning you leave.'; msg.classList.add('is-error'); return; }
  const nights = Math.round((l - a) / 86400000);
  if (a < new Date(iso(today))) { msg.textContent = 'That arrival date has already passed.'; msg.classList.add('is-error'); return; }
  if (nights < 2) { msg.textContent = 'Stays are two nights at least.'; msg.classList.add('is-error'); return; }
  const when = a.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  msg.textContent = `Held for 24 hours: ${nights} nights from ${when}, ${form.guests.value}.`;
  try { localStorage.setItem('saanjh-hold', JSON.stringify({ arrive: form.arrive.value, leave: form.leave.value, guests: form.guests.value, at: Date.now() })); } catch (_) {}
});

addEventListener('resize', () => { resize(); ScrollTrigger.refresh(); });
document.fonts.ready.then(() => ScrollTrigger.refresh());

if (!renderer) {
  fallback();
} else {
  setupGL();
  loadTextures((v) => gsap.to(loaderFill, { scaleX: v, duration: 0.4, ease: 'power2.out' }))
    .then(() => {
      frame();
      renderer.setAnimationLoop(frame);
      gsap.delayedCall(0.45, playIntro);
    })
    .catch(() => { renderer.dispose(); renderer = null; fallback(); });
}

window.__palace = { state, scrollToPath, P_MAX };
