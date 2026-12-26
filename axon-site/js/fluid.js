// Cursor fluid: curl, vorticity, divergence, pressure, gradient subtract, advection, then a viewport-sized density mask.
window.AxonFluid = class {
  constructor(renderer, mobile) {
    const T = THREE; this.r = renderer; this.mobile = mobile; this.scene = new T.Scene(); this.cam = new T.Camera(); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const rt = (w, h, f) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: f, magFilter: f, depthBuffer: false, stencilBuffer: false });
    const pair = (n, f) => ({ a: rt(n, n, f), b: rt(n, n, f), swap() { const x = this.a; this.a = this.b; this.b = x; } });
    const N = 256, D = 512, L = T.LinearFilter, P = T.NearestFilter; this.vel = pair(N, L); this.den = pair(D, L); this.prs = pair(N, P); this.div = rt(N, N, P); this.crl = rt(N, N, P); this.mask = rt(4, 4, L);
    const head = `precision highp float; varying vec2 vUv; uniform vec2 px; `, nb = `vec2 l = vUv - vec2(px.x, 0.), r = vUv + vec2(px.x, 0.), t = vUv + vec2(0., px.y), b = vUv - vec2(0., px.y); `;
    const mat = (u, body, pre = '') => new T.ShaderMaterial({ uniforms: Object.fromEntries(['px', ...u].map((k) => [k, { value: k === 'px' ? new T.Vector2(1 / N, 1 / N) : null }])), vertexShader: AXON_GLSL.quad, fragmentShader: head + pre + `void main(){ ${body} }`, depthTest: false, depthWrite: false, blending: T.NoBlending });
    this.m = {
      curl: mat(['v'], nb + `gl_FragColor = vec4(.5 * (texture2D(v, r).y - texture2D(v, l).y - texture2D(v, t).x + texture2D(v, b).x), 0., 0., 1.);`, 'uniform sampler2D v; '),
      vort: mat(['v', 'c', 'k', 'dt'], nb + `float L = texture2D(c, l).x, R = texture2D(c, r).x, T = texture2D(c, t).x, B = texture2D(c, b).x, C = texture2D(c, vUv).x; vec2 f = .5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); f /= length(f) + .0001; f *= k * C; f.y *= -1.; gl_FragColor = vec4(clamp(texture2D(v, vUv).xy + f * dt, -1000., 1000.), 0., 1.);`, 'uniform sampler2D v, c; uniform float k, dt; '),
      div: mat(['v'], nb + `vec2 C = texture2D(v, vUv).xy; float L = l.x < 0. ? -C.x : texture2D(v, l).x, R = r.x > 1. ? -C.x : texture2D(v, r).x, T = t.y > 1. ? -C.y : texture2D(v, t).y, B = b.y < 0. ? -C.y : texture2D(v, b).y; gl_FragColor = vec4(.5 * (R - L + T - B), 0., 0., 1.);`, 'uniform sampler2D v; '),
      scale: mat(['s', 'k'], `gl_FragColor = k * texture2D(s, vUv);`, 'uniform sampler2D s; uniform float k; '),
      prs: mat(['p', 'd'], nb + `gl_FragColor = vec4((texture2D(p, l).x + texture2D(p, r).x + texture2D(p, t).x + texture2D(p, b).x - texture2D(d, vUv).x) * .25, 0., 0., 1.);`, 'uniform sampler2D p, d; '),
      grad: mat(['p', 'v'], nb + `gl_FragColor = vec4(texture2D(v, vUv).xy - vec2(texture2D(p, r).x - texture2D(p, l).x, texture2D(p, t).x - texture2D(p, b).x), 0., 1.);`, 'uniform sampler2D p, v; '),
      adv: mat(['v', 's', 'k', 'dt'], `gl_FragColor = vec4(k * texture2D(s, vUv - dt * texture2D(v, vUv).xy * px).rgb, 1.);`, 'uniform sampler2D v, s; uniform float k, dt; '),
      splat: mat(['s', 'from', 'to', 'color', 'radius', 'aspect', 'add'], `vec2 p = vUv, a = from, c = to; p.x *= aspect; a.x *= aspect; c.x *= aspect; vec2 pa = p - a, ca = c - a; float h = clamp(dot(pa, ca) / max(dot(ca, ca), 1e-9), 0., 1.), x = clamp(length(pa - ca * h) / max(radius, 1e-5), 0., 1.), w = 1. - x * x * x; vec3 o = texture2D(s, vUv).rgb; gl_FragColor = vec4(add > .5 ? o + color * w : mix(o, color, w), 1.);`, 'uniform sampler2D s; uniform vec2 from, to; uniform vec3 color; uniform float radius, aspect, add; '),
      show: mat(['s'], `vec3 c = texture2D(s, vUv).rgb; gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));`, 'uniform sampler2D s; '),
    };
    Object.assign(this.m.splat.uniforms, { from: { value: new T.Vector2() }, to: { value: new T.Vector2() }, color: { value: new T.Vector3() } });
    this.cur = new T.Vector2(); this.prev = new T.Vector2(); this.last = -1e9; this.seen = false;
  }
  pass(name, u, target) { const m = this.m[name]; for (const k in u) m.uniforms[k].value = u[k]; this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  resize(w, h) { this.w = w; this.h = h; this.mask.setSize(w, h); }
  move(x, y) { this.cur.set(x, y); if (!this.seen) { this.prev.copy(this.cur); this.seen = true; } }
  step(now) {
    const dt = 1 / 60, V = this.vel, D = this.den, P = this.prs, map = (v, a, b) => Math.min(1, v / a) * b;
    const dx = this.cur.x - this.prev.x, dy = this.cur.y - this.prev.y, len = Math.hypot(dx, dy);
    if (len > .01) {
      if (now - this.last > 50) this.prev.copy(this.cur);
      const s = this.m.splat.uniforms, k = map(len, 15, 10), radius = map(len, 5, 60) * .6 * (this.mobile ? .8 : 1) / 200;
      s.from.value.set(this.prev.x / this.w, 1 - this.prev.y / this.h); s.to.value.set(this.cur.x / this.w, 1 - this.cur.y / this.h);
      const base = { radius, aspect: this.w / this.h };
      s.color.value.set(dx * k, -dy * k, 1); this.pass('splat', { s: V.a.texture, add: 1, ...base }, V.b); V.swap();
      s.color.value.set(1, 1, 1); this.pass('splat', { s: D.a.texture, add: 0, ...base }, D.b); D.swap();
      this.last = now; this.prev.copy(this.cur);
    }
    this.pass('curl', { v: V.a.texture }, this.crl);
    this.pass('vort', { v: V.a.texture, c: this.crl.texture, k: 30, dt }, V.b); V.swap();
    this.pass('div', { v: V.a.texture }, this.div);
    this.pass('scale', { s: P.a.texture, k: .95 }, P.b); P.swap();
    for (let i = 0; i < 5; i++) { this.pass('prs', { p: P.a.texture, d: this.div.texture }, P.b); P.swap(); }
    this.pass('grad', { p: P.a.texture, v: V.a.texture }, V.b); V.swap();
    this.pass('adv', { v: V.a.texture, s: V.a.texture, k: .98, dt }, V.b); V.swap();
    this.pass('adv', { v: V.a.texture, s: D.a.texture, k: .97, dt }, D.b); D.swap();
    this.pass('show', { s: D.a.texture }, this.mask);
  }
};
