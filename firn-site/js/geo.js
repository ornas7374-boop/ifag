import * as THREE from 'three';
import MESH from '../assets/meshes.js';

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function sculpt(name) {
  const m = MESH[name], g = new THREE.BufferGeometry();
  const p = new Int16Array(bytes(m.p).buffer), pos = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) pos[i] = p[i] / 32767 * m.k;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.n).buffer), 3, true));
  g.setAttribute('aBake', new THREE.BufferAttribute(bytes(m.a), 2, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i).buffer), 1));
  return g;
}

/* A welded, rounded brick in a [-1,1] frame; `map` bends it into place. */
function brick(size, r, seg, map) {
  const b = new THREE.BoxGeometry(2, 2, 2, ...seg), P = b.attributes.position, ix = b.index.array;
  const key = new Map(), remap = [], pos = [], loc = [];
  const h = size.map(s => s / 2);
  for (let i = 0; i < P.count; i++) {
    const c = [P.getX(i), P.getY(i), P.getZ(i)], k = c.map(v => v.toFixed(4)).join();
    if (!key.has(k)) {
      key.set(k, pos.length / 3);
      // push the outer rows of vertices onto the rounding
      const q = c.map((v, a) => { const n = seg[a], t = Math.abs(v), last = 1 - 2 / n; return Math.sign(v) * (n > 2 && t < 1 && t > last - 1e-4 ? h[a] - r * .9 : t * h[a]); });
      const inn = q.map((v, a) => Math.max(-h[a] + r, Math.min(h[a] - r, v)));
      const d = q.map((v, a) => v - inn[a]), L = Math.hypot(...d) || 1;
      const s = d.map((v, a) => L > 1e-5 && L !== 1 ? inn[a] + v / L * r : q[a]);
      pos.push(...map(s[0] / h[0], s[1] / h[1], s[2] / h[2]));
      loc.push(s[0] / h[0], s[1] / h[1], s[2] / h[2]);
    }
    remap.push(key.get(k));
  }
  return { pos, loc, idx: Array.from(ix, i => remap[i]) };
}

/* list: {size,r,seg,map,flip} -> one geometry with a block id and local frame per vertex. */
export function bricks(list) {
  const pos = [], loc = [], id = [], cen = [], idx = [], centers = [];
  list.forEach((o, n) => {
    const b = brick(o.size, o.r, o.seg, o.map), off = pos.length / 3;
    const c = [0, 0, 0]; for (let i = 0; i < b.pos.length; i++) c[i % 3] += b.pos[i] / (b.pos.length / 3);
    centers.push(new THREE.Vector3(...c));
    for (const v of b.pos) pos.push(v); for (const v of b.loc) loc.push(v);
    for (let i = 0; i < b.pos.length / 3; i++) { id.push(n); cen.push(...c); }
    for (let i = 0; i < b.idx.length; i += 3) o.flip ? idx.push(b.idx[i] + off, b.idx[i + 2] + off, b.idx[i + 1] + off) : idx.push(b.idx[i] + off, b.idx[i + 1] + off, b.idx[i + 2] + off);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aLoc', new THREE.Float32BufferAttribute(loc, 3));
  g.setAttribute('aId', new THREE.Float32BufferAttribute(id, 1));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(cen, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return { geometry: g, centers };
}

export const rand = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
