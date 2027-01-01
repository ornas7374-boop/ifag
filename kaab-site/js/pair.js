// The live sock: knit mesh, the particle scatter, and the photo cards that circle it.
import * as THREE from '../vendor/three.module.js';
import { clamp, lerp, ss, key, SOCK } from './score.js';
THREE.ColorManagement.enabled = false;
const N = 260, M = 144;

export async function makePair(canvas, load) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 40); cam.position.z = 10;
  const V = new Float32Array(Uint8Array.from(atob((await (await fetch('data/sock.txt')).text()).trim()), c => c.charCodeAt(0)).buffer);
  // seam column duplicated so the knit map wraps
  const W = M + 1, pos = new Float32Array(N * W * 3), uv = new Float32Array(N * W * 2), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) {
    const k = (i * M + j % M) * 3, q = i * W + j; pos[q * 3] = V[k]; pos[q * 3 + 1] = V[k + 2]; pos[q * 3 + 2] = -V[k + 1]; uv[q * 2] = j / M; uv[q * 2 + 1] = 1 - i / (N - 1);
    if (i < N - 1 && j < M) { const a = q, b = q + 1, c = q + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tl = new THREE.TextureLoader(), tex = u => new Promise(r => tl.load(u, t => { t.anisotropy = 8; load?.(); r(t); }));
  const [nm, cm] = await Promise.all([tex('img/knit-n.webp'), tex('img/knit-c.webp')]);
  const U = { uDis: { value: 0 }, uBase: { value: new THREE.Color('#f4f1ea') }, uMark: { value: new THREE.Color('#17131a') } };
  const mat = new THREE.MeshStandardMaterial({ normalMap: nm, map: cm, roughness: .92, side: THREE.DoubleSide, normalScale: new THREE.Vector2(1.1, 1.1) });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP; uniform float uDis; uniform vec3 uBase, uMark;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `float k = texture2D(map, vMapUv).r; float ink = 1. - smoothstep(.2, .55, k);
        diffuseColor.rgb = mix(uBase * (.45 + .55 * k), uMark, ink);
        if (!gl_FrontFacing) diffuseColor.rgb *= .22;
        if (uDis > .001 && h3(floor(vP * 520.)) < uDis * 1.02) discard;`);
  };
  const sock = new THREE.Mesh(g, mat), pivot = new THREE.Group(); pivot.add(sock); scene.add(pivot);
  scene.add(new THREE.HemisphereLight('#fff3e2', '#6b5446', 1.7));
  const L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); return l; };
  const kl = L('#ffe6bd', 2.4, 3.4, 5, 2.4), rim = L('#ffb25c', 1.7, 4, 2, -4), fill = L('#fff', .7, -4, 1, 4);

  // particles sampled on the sock
  const P = 8000, pp = new Float32Array(P * 3), pr = new Float32Array(P * 4); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < P; i++) {
    const q = Math.floor(rnd() * N * W) * 3; pp.set(pos.subarray(q, q + 3), i * 3);
    const a = rnd() * 6.283, z = rnd() * 2 - 1, r = Math.pow(rnd(), .85); pr.set([Math.cos(a) * Math.sqrt(1 - z * z) * r, Math.sin(a) * Math.sqrt(1 - z * z) * r, z * r, rnd()], i * 4);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('r', new THREE.BufferAttribute(pr, 4));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, time: { value: 0 }, px: { value: 1 }, a: { value: 0 } },
    vertexShader: `attribute vec4 r; uniform float k, time, px; varying float vW; void main(){ float d = clamp(k * 1.35 - r.w * .35, 0., 1.);
      vec3 p = mix(position, position * vec3(.6, .5, .8), d) + r.xyz * .145 * d * (1. + .3 * r.w) + .006 * sin(time * (.7 + r.w) + r.xyz * 40.) * d; float a = d * (1.2 + r.w); p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; vW = r.w; gl_PointSize = px * (2.3 + 6. * pow(r.w, 4.)); }`,
    fragmentShader: `uniform float a; varying float vW; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(mix(vec3(1., .82, .46), vec3(1., .98, .93), step(.52, vW)), a * smoothstep(.5, .25, d)); }` });
  const dots = new THREE.Points(pg, pm); dots.frustumCulled = false; pivot.add(dots);

  // slanted line of type behind the sock
  const word = document.createElement('canvas'); word.width = 1600; word.height = 460; const c = word.getContext('2d');
  c.font = '222px Anton'; c.textAlign = 'center'; const gr = c.createLinearGradient(200, 0, 1500, 0); gr.addColorStop(0, '#b08d70'); gr.addColorStop(.5, '#ecd3ae'); gr.addColorStop(1, '#cbb0a4'); c.fillStyle = gr;
  c.fillText('WITH YOU', 800, 205, 1500); c.fillText('EVERY POSSESSION.', 800, 432, 1560);
  const wt = new THREE.CanvasTexture(word), wm = new THREE.Mesh(new THREE.PlaneGeometry(1, 460 / 1600), new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, opacity: 0 })); scene.add(wm); wm.renderOrder = -2;

  // photo cards
  const names = ['p1', 'court', 'p2', 'p6', 'p3', 'c1', 'court', 'p2', 'p4', 'p5'], cards = [], cg = new THREE.PlaneGeometry(1, 1, 12, 1);
  const ims = {}; await Promise.all([...new Set(names)].map(async n => { ims[n] = await tex(`img/${n}.webp`); }));
  names.forEach((n, i) => {
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { map: { value: ims[n] }, a: { value: 0 }, v: { value: 0 }, asp: { value: n === 'c1' ? .74 : 1 } },
      vertexShader: 'varying vec2 u; uniform float v; void main(){ u = uv; vec3 p = position; p.z -= p.x * p.x * .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float a, v, asp; void main(){ vec2 q = gl_FrontFacing ? u : vec2(1. - u.x, u.y); q.y = (q.y - .5) * asp + .5;
        vec3 c = vec3(0.); for (int i = 0; i < 7; i++) c += texture2D(map, clamp(q + vec2((float(i) - 3.) * v * .02, 0.), .003, .997)).rgb; c = pow(c / 7., vec3(.82)) * 1.3; float e = smoothstep(0., .02, u.x) * smoothstep(1., .98, u.x); gl_FragColor = vec4(c, a * (.35 + .65 * e)); }` });
    const o = new THREE.Mesh(cg, m); scene.add(o); cards.push({ o, m, a: i / names.length * 6.283 * 2.02 + i * .3, y: [-.55, .75, .28, -.95, .12, .9, -.75, -.2, .5, -1.05][i], r: 1 + (i % 3) * .16, s: [1.2, .9, 1.25, 1.5, 1.05, .8, .95, .85, .95, 1.1][i] });
  });

  let w = 1, h = 1, dpr = 1, spin = 0, vel = 0, tilt = 0, dead = false; const size = (W_, H_, d) => { w = W_; h = H_; dpr = d; R.setPixelRatio(d); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const wh = () => 2 * 10 * Math.tan(14 * Math.PI / 180);
  const at = (x, y) => [(x - .5) * wh() * cam.aspect, (.5 - y) * wh()];
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; }); canvas.addEventListener('webglcontextrestored', () => { dead = false; });
  return {
    size, push(dx, dy) { vel += dx * .0045; tilt = clamp(tilt + dy * .003, -.6, .6); },
    colour(b, m) { U.uBase.value.set(b); U.uMark.value.set(m); },
    // t: clip frame, turn: rect of the gear stand or null, m: true on phones
    draw(t, dt, time, turn, mob, still) {
      if (dead) return; spin += vel; vel *= Math.pow(.92, dt * 60); if (!turn) tilt *= Math.pow(.96, dt * 60);
      const inS2 = t < 38.5, on = inS2 || turn; canvas.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      let X, Y, S, k = 0, rot, ty = 0;
      if (turn) { X = (turn.left + turn.width / 2) / w; Y = (turn.top + turn.height / 2) / h; S = Math.min(turn.height / h * .8, turn.width / h * .68); rot = -.5 + (still ? 0 : time * .35); }
      else {
        X = key(SOCK.x, t); Y = key(SOCK.y, t); S = key(SOCK.s, t); k = key(SOCK.scatter, t);
        if (mob) { const f = ss(10, 18, t); X = lerp(w ? 1 - (16 + 42) / w : .8, .5, f); Y = lerp(.46 + 56 / h, Y, f); S *= lerp(.8, .8, f); }
        ty = key([[8, 0], [9, 0]], t); rot = -.55 + Math.max(0, t - 21) * .19 + (still ? 0 : Math.sin(time * .8) * .12);
        if (t < 19 && t > 8) Y += 0;
      }
      const [x, y] = at(X, Y - ty); pivot.position.set(x, y, 0); const s = S * wh() / .33; pivot.scale.setScalar(s); pivot.rotation.set(tilt + .06, rot + spin, turn ? -.06 : lerp(-.42, -.30, ss(24, 32, t)));
      U.uDis.value = clamp(k * 1.7); sock.visible = k < .62; dots.visible = k > .01; pm.uniforms.k.value = k; pm.uniforms.time.value = time; pm.uniforms.px.value = dpr * h / 800; pm.uniforms.a.value = clamp(k * 3);
      const warm = turn ? 0 : ss(12, 20, t); kl.intensity = lerp(2.3, 3.4, warm); rim.intensity = lerp(.5, 2.2, warm); fill.intensity = lerp(1.5, .8, warm);
      // everything in the dark room is wiped from below by the next panel
      const cut = turn ? 0 : clamp(1 - key([[31, 1], [32, .78], [34, .49], [36, .28], [38, .05], [39, 0]], t)); R.setScissorTest(false); R.clear(); R.setScissor(0, cut * h, w, h); R.setScissorTest(cut > 0);
      const show = turn ? 0 : ss(17, 20, t); wm.visible = show > 0; if (show) {
        const ww = (mob ? 1.02 : .455) * wh() * cam.aspect, [a, b] = at(mob ? .5 : key([[17, .84], [20, .775], [26, .735], [30, .665], [34, .55]], t), mob ? .27 : .43); wm.scale.set(ww, ww, 1); wm.position.set(a, b, -1.2); wm.rotation.set(0, -.22, .10); wm.material.opacity = show; }
      const ca = turn ? 0 : ss(22.6, 24.5, t);
      for (const q of cards) { q.o.visible = ca > 0; if (!ca) continue;
        const an = q.a - (t - 24) * .30 + spin * .6, rad = (mob ? 1.35 : 2.05) * q.r, [cx, cy] = at(mob ? .5 : .5, .52), en = 1 + (1 - ca) * 1.4, z = Math.cos(an) * rad;
        q.o.position.set(cx + Math.sin(an) * rad * en, cy + q.y * (mob ? 1.25 : 1.02) + (t - 28) * .03, z); q.o.rotation.set(0, an * .9 % 6.283 > 3.14 ? an + 3.14 : an, Math.sin(q.a) * .1); const f = 1.14 * q.s; q.o.scale.set(f * 1.35, f, 1); q.o.renderOrder = z > 0 ? 3 : -1; q.m.uniforms.a.value = ca * lerp(.62, .97, clamp(z / rad * .5 + .5)); q.m.uniforms.v.value = clamp(Math.abs(q.v || 0), 0, 1.4); }
      R.render(scene, cam);
    },
    speed(v) { for (const q of cards) q.v = v; },
  };
}
