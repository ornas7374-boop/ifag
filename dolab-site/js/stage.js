// Camera, light, the rail and the floor. The page behind the canvas paints the room, so the canvas is transparent.
import * as T from 'three';
export const RAIL = 1.92, HOOK = .131;
export function stage(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.18; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 30);
  // studio: two long softboxes, a warm fill and a dark room
  const env = new T.Scene(), box = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ color: '#1b1917', side: T.BackSide }))); box('#fff1dc', 9, 2.4, 6, -6, 3, 4); box('#dfe8ff', 5, 1.4, 6, 7, 2, 1); box('#ffffff', 7, 7, 1.2, 0, 7, 1); box('#ffd9b0', 2, 6, 2, 0, -3, 7);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(env, .03).texture; scene.environmentIntensity = .62;
  const key = new T.SpotLight('#ffe9cf', 62, 12, .62, .8, 1.6); key.position.set(-1.9, 3.7, 3.4); key.target.position.set(.1, 1.1, 0); key.castShadow = true; key.shadow.mapSize.setScalar(innerWidth < 821 ? 1024 : 2048); key.shadow.camera.near = 1.5; key.shadow.camera.far = 8; key.shadow.bias = -.0006; key.shadow.normalBias = .012; key.shadow.radius = 4;
  const rim = new T.SpotLight('#cfe0ff', 40, 9, .9, 1, 1.6); rim.position.set(2.6, 3.1, -2.4); rim.target.position.set(0, 1.2, 0); scene.add(key, key.target, rim, rim.target);
  const chrome = new T.MeshStandardMaterial({ color: '#d9dadc', metalness: 1, roughness: .16 }), rail = new T.Group();
  const bar = new T.Mesh(new T.CylinderGeometry(.016, .016, 1, 24).rotateZ(Math.PI / 2), chrome); bar.position.y = RAIL; bar.scale.x = 12; bar.castShadow = true; rail.add(bar);
  const posts = [-1, 1].map(() => { const g = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(.016, .016, RAIL, 20), chrome), f = new T.Mesh(new T.CylinderGeometry(.014, .014, .62, 16).rotateX(Math.PI / 2), chrome), k = new T.Mesh(new T.SphereGeometry(.024, 20, 14), chrome); p.position.y = RAIL / 2; f.position.y = .02; k.position.y = RAIL; g.add(p, f, k); g.traverse(o => o.castShadow = true); rail.add(g); return g; }); scene.add(rail);
  const floor = new T.Mesh(new T.PlaneGeometry(16, 8).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .42 })); floor.receiveShadow = true; scene.add(floor);
  let dpr = Math.min(devicePixelRatio, 2);
  const S = { r, scene, cam, key, rim, rail, bar, posts, floor, aspect: 1, size() { const w = innerWidth, h = innerHeight; r.setPixelRatio(dpr); r.setSize(w, h, false); S.aspect = cam.aspect = w / h; cam.updateProjectionMatrix(); }, lower() { if (dpr <= .8) return false; dpr = Math.max(.8, dpr - .35); S.size(); return true; } };
  S.size(); return S;
}
