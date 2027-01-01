// The particle cloud: position texture simulated on the GPU, drawn as additive point sprites, with a camera that follows the gaze.
(() => {
  const T = window.THREE, canvas = document.getElementById('bg'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let renderer;
  const fallback = () => { canvas.style.backgroundImage = 'url(media/poster.webp)'; };
  try { renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return fallback(); }
  const gl = renderer.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return fallback();
  const full = !!gl.getExtension('EXT_color_buffer_float'), mobile = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820, N = mobile ? 128 : 512, COUNT = N * N, DPR = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR); renderer.setClearColor(0x000000, 1); renderer.autoClear = true;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .1, 1000), base = new T.Vector3(-1.17, 0, 6), group = new T.Group(), rad = Math.PI / 180; camera.position.copy(base);
  group.rotation.set(-28.4 * rad, 390 * rad, 4.92 * rad); scene.add(group);

  const fill = (f) => { const a = new Float32Array(COUNT * 4); for (let i = 0; i < a.length; i++) a[i] = f(i % 4); return a; };
  const tex = (a) => { const t = new T.DataTexture(a, N, N, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t; };
  const start = fill((c) => (c < 3 ? Math.random() * 2 - 1 : 0)), random = fill(() => Math.random()), uv = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) { uv[i * 3] = ((i % N) + .5) / N; uv[i * 3 + 1] = (Math.floor(i / N) + .5) / N; }
  const tOrigin = tex(start), rt = () => new T.WebGLRenderTarget(N, N, { type: full ? T.FloatType : T.HalfFloatType, format: T.RGBAFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, stencilBuffer: false });
  let A = rt(), B = rt(), first = true;
  const sim = new T.ShaderMaterial({ vertexShader: AXON_GLSL.quad, fragmentShader: AXON_GLSL.sim, depthTest: false, depthWrite: false, blending: T.NoBlending,
    uniforms: { tPos: { value: tOrigin }, tOrigin: { value: tOrigin }, tRandom: { value: tex(random) }, tVel: { value: null }, tDen: { value: null }, time: { value: 0 }, HZ: { value: 1 }, form: { value: 0 }, uProj: { value: new T.Matrix4() }, uModel: { value: group.matrixWorld }, uCam: { value: new T.Matrix3() } } });
  const simScene = new T.Scene(), simCam = new T.Camera(), simQuad = new T.Mesh(new T.PlaneGeometry(2, 2), sim); simQuad.frustumCulled = false; simScene.add(simQuad);

  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(uv, 3)); geo.setAttribute('random', new T.BufferAttribute(random, 4));
  const mat = new T.ShaderMaterial({ vertexShader: AXON_GLSL.pvert, fragmentShader: AXON_GLSL.pfrag, transparent: true, blending: T.AdditiveBlending, depthTest: true, depthWrite: false,
    uniforms: { tPos: { value: tOrigin }, tMat: { value: new T.TextureLoader().load(MATCAP) }, time: { value: 0 }, DPR: { value: DPR }, uText: { value: new T.Vector4() } } });
  const points = new T.Points(geo, mat); points.frustumCulled = false; group.add(points);

  const fluid = new AxonFluid(renderer, mobile), mouse = { x: innerWidth / 2, y: innerHeight / 2 }, target = new T.Vector3(); let W = 1, H = 1, time = 0;
  function resize() {
    W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); fluid.resize(W, H);
    // Portrait screens are too narrow for the ring at full size: scale it to the width and lift it clear of the text.
    const k = Math.min(1, (W / H) / 1.12), lift = W <= 760 ? 1 : 0; group.scale.set(5 * k, 5 * k, 6 * k); group.position.set(lift ? .06 : .343, .16 + lift * .62, -1); mouse.x = W / 2; mouse.y = H / 2;
    const r = document.querySelector('.about').getBoundingClientRect(); mat.uniforms.uText.value.set(r.left, H - r.bottom, r.right, H - r.top).multiplyScalar(DPR);
  }
  const move = (x, y) => { mouse.x = x; mouse.y = y; fluid.move(x, y); };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); });
  const touch = (e) => { const t = e.touches[0]; if (e.type === 'touchstart') fluid.seen = false; move(t.clientX, t.clientY); };
  addEventListener('touchstart', touch, { passive: true }); addEventListener('touchmove', touch, { passive: true }); addEventListener('resize', resize); resize();

  function step(dt, now) {
    const HZ = Math.min(dt * 60, 2.5); time += Math.min(dt, .05);
    target.copy(base); if (!still) { target.x -= mouse.x / W * 2 - 1; target.y += (mouse.y / H * 2 - 1) * 2; } camera.position.lerp(target, 1 - Math.pow(.95, HZ)); camera.lookAt(0, 0, 0); scene.updateMatrixWorld(); camera.updateMatrixWorld();
    fluid.step(now);
    const u = sim.uniforms; u.uProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.uCam.value.setFromMatrix4(camera.matrixWorld);
    u.tPos.value = first ? tOrigin : A.texture; u.tVel.value = fluid.vel.a.texture; u.tDen.value = fluid.mask.texture; u.time.value = time; u.HZ.value = HZ; u.form.value = Math.min(1, .03 + Math.pow(time / 3, 2.2));
    renderer.setRenderTarget(B); renderer.render(simScene, simCam); [A, B] = [B, A]; first = false; mat.uniforms.tPos.value = A.texture; mat.uniforms.time.value = still ? 0 : time;
  }
  const draw = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); };
  let raf = 0, last = 0; const loop = (now) => { raf = requestAnimationFrame(loop); const dt = last ? (now - last) / 1000 : 1 / 60; last = now; step(dt, now); draw(); };
  const run = (on) => { cancelAnimationFrame(raf); raf = 0; last = 0; if (on) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', () => run(!document.hidden));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); run(false); fallback(); }); canvas.addEventListener('webglcontextrestored', () => location.reload());
  if (still) for (let i = 0; i < 200; i++) step(1 / 60, i * 16);
  window.AXON = { step, draw, run, move, renderer, count: COUNT }; run(true);
})();
