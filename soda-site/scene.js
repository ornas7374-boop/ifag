import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const WY = -0.62;          // water surface height
const FZ = 2.6;            // front edge of the water (z)
const HALF = 1.2;          // half can height
const R = 0.69;            // can radius
const GRAV = 13;
const MAX_RIPPLES = 10;

export function createScene(canvas, opts) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobile = matchMedia("(max-width: 700px)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const camBase = new THREE.Vector3(0, 1.7, 13.2);
  const lookAt = new THREE.Vector3(0, 0.62, 0);
  camera.position.copy(camBase);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 6, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(5, 3, -4);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // ---------- textures ----------
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const labelTex = {};
  for (const [k, url] of Object.entries(opts.labels)) {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    labelTex[k] = t;
  }
  const propTex = {};
  for (const [k, list] of Object.entries(opts.props)) {
    propTex[k] = list.map((url) => {
      const t = loader.load(url, (tx) => { tx.userData.ready = true; });
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
  }
  const drops = makeDropletNormal();

  // ---------- can ----------
  const can = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, metalness: 1, roughness: 0.26, normalMap: drops, normalScale: new THREE.Vector2(0.35, 0.35) });
  const prof = [
    [0, -1.1], [0.42, -1.155], [0.5, -1.2], [0.57, -1.192], [0.64, -1.15], [0.685, -1.06], [0.69, -1.0],
    [0.69, 0.99], [0.684, 1.04], [0.63, 1.11], [0.575, 1.16], [0.565, 1.19], [0.575, 1.205], [0.578, 1.22],
    [0.56, 1.228], [0.54, 1.212], [0.535, 1.17], [0.0, 1.16],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), metal);
  can.add(body);
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: labelTex[opts.initial], roughness: 0.38, metalness: 0.12, clearcoat: 0.9, clearcoatRoughness: 0.12,
    normalMap: drops, normalScale: new THREE.Vector2(0.28, 0.28),
  });
  const labelGeo = new THREE.CylinderGeometry(R + 0.004, R + 0.004, 2.0, 128, 1, true, Math.PI, Math.PI * 2);
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.y = -0.02;
  can.add(label);
  const tab = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 4, 12), metal);
  tab.rotation.set(Math.PI / 2, 0, 0.35);
  tab.scale.set(1, 1, 0.22);
  tab.position.set(0.06, 1.175, 0.12);
  can.add(tab);
  scene.add(can);
  const pickables = [body, label, tab];

  renderer.localClippingEnabled = true;
  const clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), WY)];
  const mMetal = metal.clone(); mMetal.clippingPlanes = clip;
  const mLabel = labelMat.clone(); mLabel.clippingPlanes = clip;
  const mirror = can.clone();
  mirror.traverse((o) => { if (o.isMesh) o.material = o.geometry === labelGeo ? mLabel : mMetal; });
  mirror.scale.y = -1;
  scene.add(mirror);

  // ---------- water ----------
  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleIdx = 0;
  const common = {
    uTime: { value: 0 },
    uR: { value: ripples },
    uWater: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() },
    uBg: { value: new THREE.Color() },
  };
  const waveGLSL = /* glsl */`
    uniform float uTime; uniform vec4 uR[${MAX_RIPPLES}];
    float waveH(vec2 p){
      float t=uTime;
      float h=0.034*sin(p.x*1.15+t*1.25)+0.024*sin(p.y*1.9-t*1.05+p.x*0.45)+0.012*sin((p.x+p.y)*3.2+t*2.2);
      for(int i=0;i<${MAX_RIPPLES};i++){
        vec4 r=uR[i]; float age=t-r.z;
        if(age<0.0||age>4.5) continue;
        float d=distance(p,r.xy); float fr=age*2.5;
        float env=r.w*exp(-age*1.05)*exp(-(d-fr)*(d-fr)*1.4);
        h+=env*sin(d*6.0-age*11.0);
      }
      return h;
    }`;
  const surfGeo = new THREE.PlaneGeometry(44, 15 + FZ, 260, 90);
  surfGeo.rotateX(-Math.PI / 2);
  surfGeo.translate(0, 0, -(15 + FZ) / 2 + FZ);
  const surfMat = new THREE.ShaderMaterial({
    uniforms: common, transparent: true, depthWrite: false,
    vertexShader: waveGLSL + /* glsl */`
      varying vec3 vW; varying vec3 vN;
      void main(){
        vec3 p=position; vec2 xz=p.xz;
        float h=waveH(xz); float e=0.06;
        float hx=waveH(xz+vec2(e,0.0)); float hz=waveH(xz+vec2(0.0,e));
        vN=normalize(vec3(h-hx, e, h-hz));
        p.y+=h;
        vec4 w=modelMatrix*vec4(p,1.0); vW=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater; uniform vec3 uBg; uniform vec3 uDeep;
      varying vec3 vW; varying vec3 vN;
      void main(){
        vec3 V=normalize(cameraPosition-vW); vec3 N=normalize(vN);
        float fres=pow(1.0-max(dot(V,N),0.0),5.0);
        float far=smoothstep(${FZ.toFixed(2)},-11.0,vW.z);
        vec3 col=mix(uWater,uBg,0.22+0.62*far);
        col=mix(col,uBg*1.04,fres*0.45);
        vec3 L=normalize(vec3(-0.35,0.75,0.55)); vec3 H=normalize(L+V);
        float spec=pow(max(dot(N,H),0.0),220.0);
        col+=vec3(1.0)*spec*0.9;
        float a=mix(0.62,0.0,pow(far,1.15))+fres*0.15+spec*0.5;
        float edge=smoothstep(${FZ.toFixed(2)}-0.02,${FZ.toFixed(2)}-0.35,vW.z);
        col=mix(col+0.12,col,edge);
        gl_FragColor=vec4(col,clamp(a,0.0,1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const surface = new THREE.Mesh(surfGeo, surfMat);
  surface.position.y = WY;
  surface.renderOrder = 2;
  scene.add(surface);

  const frontGeo = new THREE.PlaneGeometry(44, 10, 260, 1);
  frontGeo.translate(0, -5, 0);
  const frontMat = new THREE.ShaderMaterial({
    uniforms: common, transparent: true, depthWrite: false,
    vertexShader: waveGLSL + /* glsl */`
      varying vec2 vUv; varying float vDepth; varying vec3 vW;
      void main(){
        vec3 p=position;
        if(p.y>-0.01) p.y+=waveH(vec2(p.x,${FZ.toFixed(2)}));
        vDepth=-position.y; vUv=uv;
        vec4 w=modelMatrix*vec4(p,1.0); vW=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater; uniform vec3 uDeep; uniform vec3 uBg; uniform float uTime;
      varying vec2 vUv; varying float vDepth; varying vec3 vW;
      void main(){
        float d=clamp(vDepth/3.2,0.0,1.0);
        vec3 col=mix(mix(uWater,uBg,0.12),uDeep,smoothstep(0.0,1.0,d));
        float caust=sin(vW.x*2.3+uTime*0.7+sin(vW.y*3.0+uTime*0.5)*1.5)*sin(vW.x*1.1-uTime*0.4+vW.y*2.0);
        col+=caust*0.025*(1.0-d);
        float men=smoothstep(0.05,0.0,vDepth);
        col=mix(col,mix(uWater,vec3(1.0),0.45),men*0.8);
        float a=mix(0.9,0.98,smoothstep(0.0,0.9,d));
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const front = new THREE.Mesh(frontGeo, frontMat);
  front.position.set(0, WY, FZ);
  front.renderOrder = 3;
  scene.add(front);

  function waveH(x, z, t) {
    let h = 0.034 * Math.sin(x * 1.15 + t * 1.25) + 0.024 * Math.sin(z * 1.9 - t * 1.05 + x * 0.45) + 0.012 * Math.sin((x + z) * 3.2 + t * 2.2);
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const r = ripples[i]; const age = t - r.z;
      if (age < 0 || age > 4.5) continue;
      const d = Math.hypot(x - r.x, z - r.y); const fr = age * 2.5;
      h += r.w * Math.exp(-age * 1.05) * Math.exp(-(d - fr) * (d - fr) * 1.4) * Math.sin(d * 6 - age * 11);
    }
    return h;
  }
  function addRipple(x, z, amp) {
    const r = ripples[rippleIdx]; rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
    r.set(x, z, time, amp);
  }

  // ---------- particles (droplets, foam, bubbles) ----------
  const N = 900;
  const pPos = new Float32Array(N * 3), pVel = new Float32Array(N * 3), pCol = new Float32Array(N * 3);
  const pSize = new Float32Array(N), pLife = new Float32Array(N), pAlpha = new Float32Array(N), pKind = new Uint8Array(N);
  let pNext = 0;
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("aAlpha", new THREE.BufferAttribute(pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexColors: true,
    uniforms: { uScale: { value: 1 } },
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aAlpha; uniform float uScale;
      varying vec3 vC; varying float vA;
      void main(){ vC=color; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);
        gl_PointSize=aSize*uScale/-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; varying float vA;
      void main(){ vec2 c=gl_PointCoord-0.5; float d=length(c); if(d>0.5) discard;
        float body=smoothstep(0.5,0.38,d);
        float hi=smoothstep(0.16,0.0,length(c-vec2(-0.14,-0.14)));
        float rimL=smoothstep(0.3,0.48,d)*body;
        vec3 col=vC*(0.85+0.25*rimL)+hi*0.85;
        gl_FragColor=vec4(col,vA*body); }`,
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  points.renderOrder = 4;
  scene.add(points);
  const tmpC = new THREE.Color();
  function emit(x, y, z, vx, vy, vz, size, life, color, kind) {
    const i = pNext; pNext = (pNext + 1) % N;
    pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z;
    pVel[i * 3] = vx; pVel[i * 3 + 1] = vy; pVel[i * 3 + 2] = vz;
    pSize[i] = size; pLife[i] = life; pAlpha[i] = 1; pKind[i] = kind;
    pCol[i * 3] = color.r; pCol[i * 3 + 1] = color.g; pCol[i * 3 + 2] = color.b;
  }

  // ---------- floating props ----------
  let props = [];
  const propGroup = new THREE.Group();
  scene.add(propGroup);
  function buildProps(key) {
    for (const p of props) { p.mesh.geometry.dispose(); p.mesh.material.dispose(); }
    propGroup.clear(); props = [];
    const texs = propTex[key];
    const count = mobile ? 6 : 9;
    const hw = viewHalfWidth(FZ - 1) * 0.95;
    for (let i = 0; i < count; i++) {
      const tex = texs[i % texs.length];
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, alphaTest: 0.04 });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      let x, z, tries = 0;
      do {
        x = (i % 2 ? 1 : -1) * (1.7 + Math.random() * (hw - 1.7));
        z = -2.6 + Math.random() * (FZ - 0.4 + 2.6);
        tries++;
      } while (Math.abs(x) < 1.6 && tries < 20);
      const s = 0.34 + Math.random() * 0.26;
      const p = { mesh, x, z, y: WY, vx: 0, vz: 0, vy: 0, air: false, s, tilt: 0.25 + Math.random() * 0.75, spin: Math.random() * Math.PI * 2, wob: Math.random() * 10, aspect: 1 };
      props.push(p);
      propGroup.add(mesh);
    }
  }

  // ---------- state ----------
  const st = {
    x: 0, y: 6, vx: 0, vy: 0, rz: 0, wz: 0, ry: 0, wy: 0, restTilt: 0.18,
    held: false, grabOff: new THREE.Vector3(), target: new THREE.Vector3(),
    fizz: 0, base: 0.4, lastVy: 0, flips: [], wasUnder: false, hidden: true,
  };
  let time = 0;
  let paused = false;
  let colors = null;

  function viewHalfWidth(z) {
    const dist = camera.position.z - z;
    return Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * camera.aspect;
  }
  function viewTop(z) {
    const dist = camera.position.z - z;
    return camera.position.y + Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the can large enough on tall screens and inside short ones
    const portrait = h > w;
    const narrow = w < 700;
    camera.fov = portrait ? (narrow ? 44 : 36) : 26;
    camBase.set(0, portrait ? 1.3 : 1.55, portrait ? (narrow ? 11.5 : 12.5) : 11.0);
    lookAt.y = portrait ? 0.62 : 0.32;
    camera.updateProjectionMatrix();
    pMat.uniforms.uScale.value = 13 * renderer.getPixelRatio() * h / 900;
  }

  function setFlavour(f) {
    colors = f;
    common.uWater.value.set(f.water);
    common.uDeep.value.set(f.deep);
    common.uBg.value.set(f.bg);
    labelMat.map = labelTex[f.key];
    labelMat.needsUpdate = true;
    mLabel.map = labelTex[f.key];
    mLabel.needsUpdate = true;
    st.restTilt = f.tilt;
    st.base = f.co2;
    buildProps(f.key);
  }

  function dropIn() {
    const hw = viewHalfWidth(0);
    st.x = hw * 0.32; st.y = viewTop(0) + 2.2;
    st.vx = -hw * 0.22; st.vy = -2;
    st.rz = -0.55; st.wz = 1.2; st.ry = -0.45; st.wy = 0.5;
    st.held = false; st.hidden = false; st.fizz = 0;
    if (reduce) { st.x = 0; st.y = WY + HALF - 0.4; st.vx = st.vy = 0; st.rz = st.restTilt; st.wz = 0; st.ry = 0; st.wy = 0; st.wasUnder = true; }
  }

  // ---------- pointer ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -WY);
  const hit = new THREE.Vector3();
  let lastStir = 0, lastWater = null;
  const vHist = [];

  function setNdc(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function overCan(e) {
    setNdc(e);
    return ray.intersectObjects(pickables, false).length > 0;
  }
  function onDown(e) {
    if (st.hidden || !overCan(e)) return false;
    ray.ray.intersectPlane(dragPlane, hit);
    st.grabOff.set(st.x - hit.x, st.y - hit.y, 0);
    st.held = true; vHist.length = 0; st.flips.length = 0;
    opts.onGrab?.(true);
    return true;
  }
  function onMove(e) {
    setNdc(e);
    if (st.held) {
      ray.ray.intersectPlane(dragPlane, hit);
      st.target.set(hit.x + st.grabOff.x, hit.y + st.grabOff.y, 0);
      return;
    }
    opts.onHover?.(!st.hidden && ray.intersectObjects(pickables, false).length > 0);
    if (ray.ray.intersectPlane(waterPlane, hit) && hit.z < FZ && hit.z > -6) {
      const now = performance.now();
      if (lastWater) {
        const dx = hit.x - lastWater.x, dz = hit.z - lastWater.z;
        const sp = Math.hypot(dx, dz);
        if (now - lastStir > 110 && sp > 0.05) {
          lastStir = now;
          addRipple(hit.x, hit.z, Math.min(0.05, 0.012 + sp * 0.04));
        }
        for (const p of props) {
          const d = Math.hypot(p.x - hit.x, p.z - hit.z);
          if (d < 1.4) { const f = (1.4 - d) / 1.4; p.vx += dx * f * 3.5; p.vz += dz * f * 2.0; }
        }
      }
      lastWater = hit.clone();
    } else lastWater = null;
  }
  function onUp() {
    if (!st.held) return;
    st.held = false;
    opts.onGrab?.(false);
    if (st.fizz > 0.35) burst(st.fizz);
  }

  function burst(power) {
    const up = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(0, 0, st.rz));
    const top = new THREE.Vector3(st.x, st.y, 0).addScaledVector(up, HALF + 0.05);
    const n = Math.floor(160 + power * 260);
    const foam = new THREE.Color(0xffffff);
    const tint = new THREE.Color(colors.light);
    for (let i = 0; i < n; i++) {
      const sp = 5 + Math.random() * 9 * power;
      const a = (Math.random() - 0.5) * 0.7;
      const dir = up.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), a);
      emit(top.x + (Math.random() - 0.5) * 0.3, top.y, (Math.random() - 0.5) * 0.4,
        dir.x * sp, dir.y * sp, (Math.random() - 0.5) * 2,
        14 + Math.random() * 26, 1.2 + Math.random() * 1.2, Math.random() < 0.55 ? foam : tint, 1);
    }
    st.vx -= up.x * 3 * power; st.vy -= up.y * 3 * power; st.wz += (Math.random() - 0.5) * 6 * power;
    st.fizz = 0;
    opts.onBurst?.(power);
  }

  function splash(speed) {
    const n = Math.min(240, Math.floor(speed * 26));
    const c1 = new THREE.Color(colors.light).lerp(new THREE.Color(0xffffff), 0.35), c2 = new THREE.Color(colors.light);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = R * (0.9 + Math.random() * 0.4);
      const out = 1.2 + Math.random() * speed * 0.55;
      emit(st.x + Math.cos(a) * r, WY + 0.02, Math.sin(a) * r * 0.6,
        Math.cos(a) * out, 2.5 + Math.random() * speed * 0.95, Math.sin(a) * out * 0.5,
        4 + Math.random() * 11, 0.9 + Math.random() * 0.9, tmpC.copy(c1).lerp(c2, Math.random()), 0);
    }
    addRipple(st.x, 0, Math.min(0.22, speed * 0.022));
    for (const p of props) {
      const dx = p.x - st.x, dz = p.z, d = Math.hypot(dx, dz) + 0.3;
      if (d < 4.5) {
        const f = (4.5 - d) / 4.5;
        p.vx += (dx / d) * f * speed * 0.55; p.vz += (dz / d) * f * speed * 0.25;
        if (f > 0.35) { p.air = true; p.vy = f * speed * 0.7; }
      }
    }
    opts.onSplash?.(speed);
  }

  function ambientBubbles(dt) {
    if (Math.random() < dt * 6) {
      const hw = viewHalfWidth(FZ);
      emit((Math.random() * 2 - 1) * hw, WY - 0.6 - Math.random() * 2.5, FZ + 0.05, 0, 0.35 + Math.random() * 0.4, 0, 3 + Math.random() * 6, 4, tmpC.set(0xffffff), 2);
    }
  }

  // ---------- loop ----------
  const clock = { last: performance.now() };
  const eul = new THREE.Euler();
  function step() {
    const now = performance.now();
    let dt = Math.min(0.033, (now - clock.last) / 1000);
    clock.last = now;
    if (paused) return;
    time += dt;
    common.uTime.value = time;

    // camera drift
    camera.position.x += (camBase.x + ndc.x * 0.25 - camera.position.x) * 0.03;
    camera.position.y += (camBase.y + ndc.y * 0.12 - camera.position.y) * 0.03;
    camera.position.z = camBase.z;
    camera.lookAt(lookAt);

    // ---- can physics ----
    if (!st.hidden) {
      const hw = viewHalfWidth(0) - R * 1.05;
      const top = viewTop(0) - HALF;
      if (st.held) {
        const tx = THREE.MathUtils.clamp(st.target.x, -hw, hw);
        const ty = THREE.MathUtils.clamp(st.target.y, WY - 0.2, top + 0.6);
        const nvx = (tx - st.x) * 18, nvy = (ty - st.y) * 18;
        const ax = (nvx - st.vx) / dt, ay = (nvy - st.vy) / dt;
        st.vx = nvx; st.vy = nvy;
        st.x += st.vx * dt; st.y += st.vy * dt;
        const tiltT = THREE.MathUtils.clamp(-st.vx * 0.045, -0.9, 0.9);
        st.wz += ((tiltT - st.rz) * 40 - st.wz * 8) * dt;
        // shake -> fizz
        const acc = Math.hypot(ax, ay);
        if (acc > 160) st.fizz = Math.min(1, st.fizz + acc * 0.00004);
        if (Math.sign(st.vy) !== Math.sign(st.lastVy) && Math.abs(st.vy) > 3) st.fizz = Math.min(1, st.fizz + 0.035);
        st.lastVy = st.vy;
        if (st.fizz >= 1) burst(1);
      } else {
        const bottom = st.y - HALF * Math.cos(st.rz) - R * Math.abs(Math.sin(st.rz));
        const surf = WY + waveH(st.x, 0, time);
        const sub = surf - bottom;
        let ay = -GRAV;
        if (sub > 0) {
          ay += Math.min(sub, 2.4) * 34;
          st.vy *= 1 - Math.min(1, 4.6 * dt);
          st.vx *= 1 - Math.min(1, 1.6 * dt);
          st.wz += ((st.restTilt - st.rz) * 7 - st.wz * 2.6) * dt;
          st.wy += ((Math.sin(time * 0.4) * 0.22 - st.ry) * 4.5 - st.wy * 2.6) * dt;
          if (!st.wasUnder && st.vy < -2.2) splash(-st.vy);
          st.wasUnder = true;
        } else {
          st.wasUnder = false;
          st.wz *= 1 - 0.25 * dt;
        }
        st.vy += ay * dt;
        st.x += st.vx * dt; st.y += st.vy * dt;
        if (st.x > hw) { st.x = hw; st.vx = -Math.abs(st.vx) * 0.5; st.wz += 2; }
        if (st.x < -hw) { st.x = -hw; st.vx = Math.abs(st.vx) * 0.5; st.wz -= 2; }
        if (st.y > top + 0.8 && st.vy > 0) { st.vy = -st.vy * 0.3; }
        if (sub > 0.2 && Math.random() < dt * 1.2) addRipple(st.x, 0.2, 0.025);
        st.fizz = Math.max(0, st.fizz - dt * 0.35);
      }
      st.rz += st.wz * dt;
      st.ry += st.wy * dt;
      st.wy *= 1 - 0.5 * dt;
    }
    can.position.set(st.x, st.y, 0);
    can.rotation.set(0, st.ry, st.rz);
    can.visible = !st.hidden;
    mirror.visible = !st.hidden;
    mirror.position.set(st.x, 2 * WY - st.y, 0);
    mirror.rotation.set(0, st.ry, -st.rz);
    opts.onFizz?.(Math.max(st.base, st.fizz), st.fizz);

    // ---- props ----
    const hwp = viewHalfWidth(FZ - 1) * 1.05;
    for (const p of props) {
      const tex = p.mesh.material.map;
      if (tex.image && p.aspect === 1 && tex.image.width) {
        p.aspect = tex.image.width / tex.image.height;
      }
      p.x += p.vx * dt; p.z += p.vz * dt;
      p.vx *= 1 - 0.9 * dt; p.vz *= 1 - 0.9 * dt;
      p.z = THREE.MathUtils.clamp(p.z, -4, FZ - 0.25);
      if (p.x > hwp) p.x = -hwp; if (p.x < -hwp) p.x = hwp;
      const surf = WY + waveH(p.x, p.z, time);
      if (p.air) {
        p.vy -= GRAV * 0.8 * dt; p.y += p.vy * dt; p.spin += dt * 4;
        if (p.y < surf && p.vy < 0) { p.air = false; addRipple(p.x, p.z, 0.04); }
      } else p.y = surf + 0.01;
      const slope = waveH(p.x + 0.2, p.z, time) - waveH(p.x - 0.2, p.z, time);
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.scale.set(p.s * Math.max(1, p.aspect), p.s * Math.max(1, 1 / p.aspect), 1);
      eul.set(-Math.PI / 2 + p.tilt + Math.sin(time + p.wob) * 0.06, 0, p.spin + slope * 2.5);
      p.mesh.rotation.copy(eul);
    }

    // ---- particles ----
    if (!reduce) ambientBubbles(dt);
    for (let i = 0; i < N; i++) {
      if (pLife[i] <= 0) { pAlpha[i] = 0; continue; }
      pLife[i] -= dt;
      const k = pKind[i];
      if (k === 2) {
        pPos[i * 3] += Math.sin(time * 3 + i) * dt * 0.08;
        pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
        pAlpha[i] = Math.min(1, pLife[i]) * 0.45 * (pPos[i * 3 + 1] < WY - 0.06 ? 1 : 0);
        continue;
      }
      pVel[i * 3 + 1] -= GRAV * (k === 1 ? 0.55 : 0.9) * dt;
      const drag = k === 1 ? 1.6 : 0.4;
      pVel[i * 3] *= 1 - drag * dt; pVel[i * 3 + 2] *= 1 - drag * dt;
      pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      if (pPos[i * 3 + 1] < WY && pVel[i * 3 + 1] < 0) { pLife[i] = 0; if (Math.random() < 0.04) addRipple(pPos[i * 3], pPos[i * 3 + 2], 0.015); }
      pAlpha[i] = Math.min(1, pLife[i] * 2) * (k === 1 ? 0.85 : 0.7);
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.aAlpha.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
    pGeo.attributes.aSize.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function frontEdgeScreenY() {
    const v = new THREE.Vector3(0, WY, FZ).project(camera);
    return (1 - (v.y + 1) / 2) * canvas.clientHeight;
  }
  function surfaceFarScreenY() {
    const v = new THREE.Vector3(0, WY, -4).project(camera);
    return (1 - (v.y + 1) / 2) * canvas.clientHeight;
  }
  function canScreen() {
    const v = new THREE.Vector3(st.x, st.y, 0).project(camera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - (v.y + 1) / 2) * canvas.clientHeight };
  }

  resize();
  addEventListener("resize", resize);
  renderer.setAnimationLoop(step);

  return {
    setFlavour, dropIn,
    hide() { st.hidden = true; },
    onDown, onMove, onUp,
    burst: () => burst(0.8),
    frontEdgeScreenY, surfaceFarScreenY, canScreen,
    setPaused(b) { paused = b; clock.last = performance.now(); },
    get held() { return st.held; },
    compile: () => renderer.compileAsync(scene, camera),
  };
}

function makeDropletNormal() {
  const w = 1024, h = 512;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) { d[i] = 128; d[i + 1] = 128; d[i + 2] = 255; d[i + 3] = 255; }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let n = 0; n < 1400; n++) {
    const cx = rnd() * w, cy = rnd() * h;
    const r = 1.2 + Math.pow(rnd(), 3) * 7;
    const ry = r * (1 + rnd() * 0.5);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const nx = (x - cx) / r, ny = (y - cy) / ry;
        const q = nx * nx + ny * ny;
        if (q > 1) continue;
        const nz = Math.sqrt(1 - q);
        const xx = (x + w) % w, yy = (y + h) % h;
        const i = (yy * w + xx) * 4;
        d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (-ny * 0.5 + 0.5) * 255; d[i + 2] = nz * 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}
