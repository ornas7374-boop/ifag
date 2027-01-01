// A small cloth solver: points joined by threads, pinned along the top, pushed by wind, by the pointer and by its own swing.
import * as T from 'three';
export const G = 9.8, DT = 1 / 120;
export class Cloth {
  constructor(w, h) {
    this.w = w; this.h = h; const s = Math.max(w, h) / 34, nx = this.nx = Math.max(16, Math.round(w / s)), ny = this.ny = Math.max(16, Math.round(h / s)), n = this.n = (nx + 1) * (ny + 1);
    this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.nrm = new Float32Array(n * 3); const uv = new Float32Array(n * 2), uv1 = new Float32Array(n * 2), id = [], L = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, x = (i / nx - .5) * w, y = -j / ny * h; this.p.set([x, y, Math.sin(i * .5) * .004], k * 3); uv.set([i / nx, 1 - j / ny], k * 2); uv1.set([i / nx * w * 7, j / ny * h * 7], k * 2); if (i < nx && j < ny) id.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
    this.q.set(this.p); const add = (a, b, st) => { const d = Math.hypot(uv[a * 2] * w - uv[b * 2] * w, uv[a * 2 + 1] * h - uv[b * 2 + 1] * h); L.push([a, b, d, st]); };
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; if (i < nx) add(k, k + 1, 1); if (j < ny) add(k, k + nx + 1, 1); if (i < nx && j < ny) { add(k, k + nx + 2, .35); add(k + 1, k + nx + 1, .35); } if (i < nx - 1) add(k, k + 2, .10); if (j < ny - 1) add(k, k + 2 * nx + 2, .10); }
    this.la = new Uint16Array(L.map(l => l[0])); this.lb = new Uint16Array(L.map(l => l[1])); this.ll = new Float32Array(L.map(l => l[2])); this.ls = new Float32Array(L.map(l => l[3]));
    // five clips, the cloth a touch wider than the gap between them so the top edge sags
    this.pins = []; const m = Math.max(3, Math.round(w / .24)) + 1; for (let c = 0; c < m; c++) { const i = Math.round(c / (m - 1) * nx); this.pins.push({ k: i, x: (i / nx - .5) * w * .955, y: 0 }); }
    const g = this.geo = new T.BufferGeometry(); this.pa = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage); this.na = new T.BufferAttribute(this.nrm, 3).setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.pa); g.setAttribute('normal', this.na); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('uv1', new T.BufferAttribute(uv1, 2)); g.setIndex(id); this.id = id; this.grab = null; this.acc = 0;
    this.x = this.y = this.z = this.a = 0; this.seen = false;
  }
  // where the clips are now; the cloth follows on its own
  place(x, y, z, a) { if (!this.seen) { const c = Math.cos(a), s = Math.sin(a), p = this.p; for (let i = 0; i < p.length; i += 3) { const u = p[i], w = p[i + 2]; p[i] = x + u * c + w * s; p[i + 1] += y; p[i + 2] = z - u * s + w * c; } this.q.set(p); this.x = x; this.y = y; this.z = z; this.a = a; this.seen = true; } this.to = [x, y, z, a]; }
  shift(dx) { for (let i = 0; i < this.p.length; i += 3) { this.p[i] += dx; this.q[i] += dx; } this.x += dx; }
  step(dt, wind, hit) {
    this.acc = Math.min(this.acc + dt, DT * 5); const N = Math.floor(this.acc / DT); if (!N) return; this.acc -= N * DT; const { p, q, n, nx, ny, nrm, la, lb, ll, ls, to } = this, X0 = this.x, Y0 = this.y, Z0 = this.z, A0 = this.a;
    for (let s = 1; s <= N; s++) { const f = s / N; this.x = X0 + (to[0] - X0) * f; this.y = Y0 + (to[1] - Y0) * f; this.z = Z0 + (to[2] - Z0) * f; this.a = A0 + (to[3] - A0) * f; const dd = DT * DT, t = (wind.t += 0);
      for (let i = 0; i < n; i++) { const k = i * 3, nX = nrm[k], nY = nrm[k + 1], nZ = nrm[k + 2], u = p[k], v = p[k + 1];
        // wind in patches that travel across the cloth, plus the air the cloth itself moves through
        const g = Math.sin(u * 3.1 - t * 2.1 + v * 1.7) * .5 + Math.sin(u * 7.3 + t * 3.3 - v * 4.1) * .3 + Math.sin(v * 5.2 - t * 2.7) * .35, wx = wind.x * (1 + g), wz = wind.z * (.35 + g) - (0), vx = (p[k] - q[k]) / DT, vy = (p[k + 1] - q[k + 1]) / DT, vz = (p[k + 2] - q[k + 2]) / DT, r = (wx - vx) * nX - vy * nY + (wz - vz) * nZ, d = 2.6 * r;
        const ax = nX * d, ay = nY * d - G, az = nZ * d; for (let c = 0; c < 3; c++) { const o = p[k + c], a = c ? c === 1 ? ay : az : ax; p[k + c] = o + (o - q[k + c]) * .9965 + a * dd; q[k + c] = o; } }
      if (hit) for (let i = 0; i < n; i++) { const k = i * 3, dx = p[k] - hit.x, dy = p[k + 1] - hit.y, d = Math.hypot(dx, dy) / hit.r; if (d < 1 && Math.abs(p[k + 2] - hit.z) < .5) { const w = (1 - d * d) ** 2; p[k + 2] -= w * hit.push * DT; p[k] += w * hit.vx * DT * .55; p[k + 1] += w * hit.vy * DT * .55; } }
      for (let it = 0; it < 7; it++) { for (let i = 0; i < la.length; i++) { const a = la[i] * 3, b = lb[i] * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, m = (d - ll[i]) / d * .5 * ls[i]; p[a] += dx * m; p[a + 1] += dy * m; p[a + 2] += dz * m; p[b] -= dx * m; p[b + 1] -= dy * m; p[b + 2] -= dz * m; }
        const c = Math.cos(this.a), si = Math.sin(this.a); for (const e of this.pins) { const k = e.k * 3; p[k] = this.x + e.x * c; p[k + 1] = this.y; p[k + 2] = this.z - e.x * si; } const g = this.grab; if (g) { const k = g.k * 3; for (let c = 0; c < 3; c++) p[k + c] += (g.to[c] - p[k + c]) * .5; } }
    }
    // normals
    nrm.fill(0); const id = this.id; for (let i = 0; i < id.length; i += 3) { const a = id[i] * 3, b = id[i + 1] * 3, c = id[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { nrm[k] += x; nrm[k + 1] += y; nrm[k + 2] += z; } }
    for (let i = 0; i < nrm.length; i += 3) { const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l; }
    this.pa.array.set(p); this.pa.needsUpdate = this.na.needsUpdate = true;
  }
  nearest(o, d) { let b = -1, bd = 9; const p = this.p; for (let i = this.nx + 1; i < this.n; i++) { const x = p[i * 3] - o.x, y = p[i * 3 + 1] - o.y, z = p[i * 3 + 2] - o.z, t = x * d.x + y * d.y + z * d.z, e = Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t); if (e < bd) { bd = e; b = i; } } return { k: b, d: bd }; }
}
