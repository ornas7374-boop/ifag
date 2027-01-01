import * as THREE from 'three';
/* The black stage: three plinths, one lamp, two banks of drapes. */
export function makeStage(small) {
  const s = new THREE.Scene(); s.background = new THREE.Color(.0022, .0026, .0040); s.fog = new THREE.Fog(new THREE.Color(.0022, .0026, .0040), 9, 22);
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 205 + Math.random() * 50; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const g1 = grain.clone(); g1.repeat.set(14, 14); const top = new THREE.MeshStandardMaterial({ color: '#a0a5ae', roughness: .85, map: grain }), side = new THREE.MeshStandardMaterial({ color: '#0b0c0f', roughness: .7 }), floorM = new THREE.MeshStandardMaterial({ color: '#a4a8af', roughness: .9, map: g1 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorM); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.55; floor.receiveShadow = true; s.add(floor);
  const plinth = (x, z, r, y) => { const h = y + 1.55, m = new THREE.Mesh(new THREE.LatheGeometry([[0, h], [r - .02, h], [r - .006, h - .006], [r, h - .02], [r, 0]].reverse().map(p => new THREE.Vector2(...p)), 128), side); const c = new THREE.Mesh(new THREE.CircleGeometry(r - .012, 128), top); c.rotation.x = -Math.PI / 2; c.position.y = h + .001; m.add(c); m.position.set(x, -1.55, z); [m, c].forEach(o => { o.castShadow = o.receiveShadow = true; }); s.add(m); return m; };
  plinth(0, 0, 1, 0); plinth(1.68, .10, .80, -.62); const front = plinth(.42, 1.98, .90, -.92);
  // drapes: a folded sheet, lit from the lamp side
  const cloth = new THREE.MeshStandardMaterial({ color: '#6f747d', roughness: .95, side: THREE.DoubleSide }), drape = (x, z, ry, w, folds) => { const g = new THREE.PlaneGeometry(w, 11, folds * 14, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) / w + .5) * folds * Math.PI * 2; p.setZ(i, Math.pow(Math.abs(Math.sin(a / 2)), .55) * .34 + Math.sin(a * .37) * .06); } g.computeVertexNormals(); const m = new THREE.Mesh(g, cloth); m.position.set(x, 3.95, z); m.rotation.y = ry; m.receiveShadow = true; s.add(m); return m; };
  drape(-3.75, -.9, 1.0, 2.4, 4); drape(.9, -5.2, -.05, 2.2, 4); drape(4.4, -4.6, -.4, 3.0, 5);
  const lamp = new THREE.SpotLight('#eef2fa', 260, 0, .33, 1, 1.7); lamp.position.set(-4.4, 7.8, -1.2); lamp.target.position.set(-.75, -.6, .75); lamp.castShadow = true; lamp.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); lamp.shadow.camera.near = 3; lamp.shadow.camera.far = 18; lamp.shadow.bias = -.0004; lamp.shadow.normalBias = .012; lamp.shadow.radius = 4;
  const back = new THREE.SpotLight('#e6edf8', 60, 0, .5, .9, 1.6); back.position.set(3.2, 5.5, -3.6); back.target.position.set(0, 0, 0); const wash = new THREE.PointLight('#e3e9f4', 9, 6, 1.6); wash.position.set(-2.6, 1.2, .6); const wash2 = new THREE.PointLight('#e3e9f4', 10, 6, 1.6); wash2.position.set(2.6, 1.4, -3.0);
  s.add(lamp, lamp.target, back, back.target, wash, wash2, new THREE.AmbientLight('#b8c0d0', .05));
  return { s, lamp, back, wash, wash2, front };
}
