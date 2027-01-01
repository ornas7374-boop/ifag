import * as THREE from 'three';
import { burst } from './parts.js';
import { makeChain } from './chain.js';

/* The studio card: a memory card on a chain. */
export function makeBadge(kit) {
  const g = new THREE.Group(), swing = new THREE.Group(), w = 2.18, h = 3.12, s = new THREE.Shape(), P = [[-w, -h], [w, -h], [w, h - .75], [w - .62, h], [-w, h], [-w, 1.05], [-w - .10, .95], [-w - .10, -.05], [-w, -.15]];
  P.forEach(([x, y], i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], r = [0, 1, 4].includes(i) ? .24 : .07, A = Math.hypot(a[0] - x, a[1] - y), B = Math.hypot(b[0] - x, b[1] - y), p = [x + (a[0] - x) / A * r, y + (a[1] - y) / A * r], n = [x + (b[0] - x) / B * r, y + (b[1] - y) / B * r]; s[i ? 'lineTo' : 'moveTo'](...p); s.quadraticCurveTo(x, y, ...n); });
  const hole = new THREE.Path(); hole.absarc(-.38, h - .42, .14, Math.PI / 2, Math.PI * 1.5); hole.absarc(.38, h - .42, .14, -Math.PI / 2, Math.PI / 2); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 4, curveSegments: 14 }); geo.translate(0, 0, -.11);
  const shell = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ envMap: kit.env, color: '#0a0b0e', roughness: .38, metalness: .35, clearcoat: .6, envMapIntensity: 1.5 }));
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1500; const x = c.getContext('2d'); x.textAlign = 'center';
  const rr = (X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, r); };
  rr(70, 190, 860, 830, 22); x.fillStyle = '#e0120f'; x.fill(); burst(x, 500, 605, 350, 145, 16, '#070708');
  x.fillStyle = '#fff'; x.font = '500 196px Montserrat'; x.letterSpacing = '-6px'; x.fillText('tactile', 500, 1215); x.letterSpacing = '0px'; x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(110, 1275, 780, 3); x.fillStyle = '#fff'; x.font = '500 68px Montserrat'; x.fillText('Web Designer', 500, 1375);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.96, w * 2.94), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, envMap: kit.env, envMapIntensity: .35, emissive: '#fff', emissiveMap: t, emissiveIntensity: .45 })); face.position.set(0, -.20, .18);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(.16, .62, .2), new THREE.MeshStandardMaterial({ color: '#d5150f', roughness: .5 })); lock.position.set(-w - .08, 1.42, 0);
  const mat = kit.chrome.clone(); mat.color.set('#6d7886'); const ch = makeChain([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1.4, 0), new THREE.Vector3(0, -3.1, 0)], kit.link, mat, 14, () => 1.75); ch.mesh.scale.set(1, 1.12, 1); ch.update(-9, 9, 99);
  const card = new THREE.Group(); card.add(shell, face, lock); card.position.y = -6.35; swing.add(card, ch.mesh); g.add(swing);
  return { group: g, swing, card, icon: () => { const k = document.createElement('canvas'); k.width = 96; k.height = 120; } };
}
