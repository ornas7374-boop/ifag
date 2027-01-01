import * as THREE from 'three';
import { LINK } from './parts.js';

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3();
/* Links threaded on a curve. Frames are carried along the curve, so loops never flip. */
export function makeChain(points, geo, mat, max = 420, size = () => 1) {
  const mesh = new THREE.InstancedMesh(geo, mat, max); mesh.frustumCulled = false; let P, T, N, G, n = 0;
  const lay = pts => {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = pts.length * 40; const L = c.getLength(), F = c.getSpacedPoints(Math.ceil(L / .06)); let s = 0; P = []; G = []; T = []; N = []; while (s < L) { const p = F[Math.min(F.length - 1, Math.round(s / L * (F.length - 1)))].clone(), k = size(p.x); P.push(p); G.push(k); s += LINK * k; } n = P.length - 1; const nn = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= n; i++) { const t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); nn.addScaledVector(t, -nn.dot(t)).normalize(); T.push(t); N.push(nn.clone()); }
  };
  lay(points);
  return { mesh, lay, get count() { return n; }, at: i => P[i], update(from, to, reach, sway) {
    let k = 0; const last = Math.min(n, Math.floor(reach));
    for (let i = 0; i <= last && k < max; i++) { const p = P[i]; if (p.x < from || p.x > to) continue;
      const roll = (i % 2 ? .26 : -1.28) + Math.sin(i * 12.9) * .10; Y.copy(T[i]); Z.copy(N[i]).applyAxisAngle(Y, roll); X.crossVectors(Y, Z); M.makeBasis(X.multiplyScalar(G[i]), Y.multiplyScalar(G[i]), Z.multiplyScalar(G[i])); O.copy(p); if (sway) sway(O, i); M.setPosition(O); mesh.setMatrixAt(k++, M); }
    mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
  } };
}
