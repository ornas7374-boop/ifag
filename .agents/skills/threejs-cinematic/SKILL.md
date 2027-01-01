---
name: "threejs-cinematic"
description: "Build cinematic Three.js/WebGL scenes for websites: renderer, HDR lighting, glTF models, shaders, bloom and post-processing, scroll-driven cameras, performance."
---

# Three.js for cinematic web

Condensed from github.com/CloudAI-X/threejs-skills (MIT, 13 skills, three.js r186). Use with gsap-motion / gsap-scroll-text-svg for scroll choreography.

## When 3D earns its place
Use WebGL when depth, light, or material *is* the message (a product to inspect, a hero object, a world to move through). Not as decoration behind text. Always ship a static poster image fallback and a reduced-motion state.

## Setup (no bundler)
```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/"
} }
</script>
<script type="module">import * as THREE from "three";</script>
```
`three.min.js` script tags were removed in r161: three loads as an ES module.

## Renderer, camera, loop
```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // cap fill rate
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;   // or AgXToneMapping / NeutralToneMapping for product color
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;          // PCFSoftShadowMap is deprecated

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100); // 30–40° FOV reads cinematic
const timer = new THREE.Timer(); timer.connect(document); // Clock is deprecated
renderer.setAnimationLoop(() => {
  timer.update();
  const t = timer.getElapsed(), dt = timer.getDelta();
  // update here; no allocations inside the loop
  renderer.render(scene, camera);
});
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
```
Use `setAnimationLoop`, not a manual `requestAnimationFrame`. Leave `outputColorSpace` at its sRGB default.

## Lighting that looks expensive
Image-based lighting does most of the work:
```js
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
const hdr = await new HDRLoader().loadAsync("studio.hdr");
hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr;            // lights PBR materials
scene.environmentIntensity = 1;     // not material.envMapIntensity
scene.backgroundBlurriness = 0.3;   // if also used as background
```
No HDR file? `scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture` (`three/addons/environments/RoomEnvironment.js`).
Then add a key DirectionalLight (shadow caster) and a rim light behind the subject. Point/spot lights use physical units (candela), so intensities like 100 are normal. Cheap grounding: a contact-shadow plane instead of full shadow maps.

## Materials
`MeshStandardMaterial` for most surfaces; `MeshPhysicalMaterial` for glass (`transmission`, `thickness`, `ior`), car paint (`clearcoat`), fabric (`sheen`), and iridescence. Emissive with `emissiveIntensity > 1` feeds bloom.

## Models (glTF/GLB)
```js
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader()).setMeshoptDecoder(MeshoptDecoder)
  .setKTX2Loader(new KTX2Loader().detectSupport(renderer));
const gltf = await loader.loadAsync("model.glb");
scene.add(gltf.scene);
if (gltf.animations.length) { const mixer = new THREE.AnimationMixer(gltf.scene); mixer.clipAction(gltf.animations[0]).play(); /* mixer.update(dt) in loop */ }
```
Compress assets with `gltf-transform` (meshopt + KTX2). Use a `LoadingManager` to drive a real progress bar.

## Shaders (signature effects)
ShaderMaterial fragment shaders end with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`.
- **Vertex displacement** (liquid/flag/terrain): `pos.z += sin(pos.x*5.0 + time) * amp;` on a subdivided plane.
- **Fresnel rim:** `pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0)` with both vectors in the same space.
- **Dissolve reveal:** sample noise, `if (noise < progress) discard;`, glow on the edge with `smoothstep`. Drive `progress` from ScrollTrigger.
- To tweak built-in materials instead of rewriting them, use `material.onBeforeCompile` with shader chunks.
Animate uniforms with GSAP: `gsap.to(mat.uniforms.progress, { value: 1, scrollTrigger: {...} })`.

## Post-processing
```js
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.4, 0.85));
composer.addPass(new OutputPass()); // last (before FXAA only)
// in the loop: composer.render() instead of renderer.render()
```
Order: RenderPass → effects (bloom, DOF/Bokeh, SSAO, outline) → SMAA → OutputPass → FXAA. Keep bloom subtle; selective bloom uses a layer (`mesh.layers.enable(1)`, never `set`). Resize both renderer and composer.

## Scroll-driven camera (with GSAP)
```js
const tl = gsap.timeline({ scrollTrigger: { trigger: "#story", start: "top top", end: "+=3000", scrub: 1, pin: true } });
tl.to(camera.position, { x: 4, y: 1.5, z: 6, onUpdate: () => camera.lookAt(target) })
  .to(model.rotation, { y: Math.PI * 0.75 }, "<")
  .to(mat.uniforms.progress, { value: 1 }, ">");
```
Pointer parallax: lerp the camera toward `pointer * 0.3` each frame for subtle life. For interaction use `Raycaster` against an explicit list of pickable meshes, not the whole scene.

## Performance
- Cap pixel ratio at 2 (1.5 on mobile); lower post-processing resolution on mobile.
- Watch `renderer.info.render.calls` (read *after* render). Merge static meshes, use `InstancedMesh` for repeats, `LOD` for distance.
- No `new Vector3()` inside the loop; reuse objects.
- Pause rendering when the canvas is offscreen (IntersectionObserver) or the tab is hidden.
- Prewarm shaders with `await renderer.compileAsync(scene, camera)` before revealing the canvas, to avoid a first-frame stall.
- Dispose on teardown: geometry, every texture on the material, the material, then `renderer.dispose()`.

## Common mistakes
`PCFSoftShadowMap` → `PCFShadowMap` · `Clock` → `Timer` · `outputEncoding/sRGBEncoding` → not needed · `physicallyCorrectLights` → removed · `three/examples/jsm/` → `three/addons/` · `scene.background = texture` without `EquirectangularReflectionMapping` draws a flat quad · disabling frustum culling scene-wide · `mesh.layers.set(1)` hides the mesh from the default camera.

## Verify
Screenshot the canvas at desktop and mobile sizes; check it is not black (lighting or colorspace bug), that the model is framed, that the frame rate holds while scrolling, and that the fallback image shows when WebGL is unavailable.