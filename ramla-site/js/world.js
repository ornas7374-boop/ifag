// The ground: one height field shared by the mesh, the wheels and the props.
import { PLACES, DRUMS } from './data.js';
export const HALF = 150, EDGE = 74;
const { sin, cos, abs, hypot, min, max, exp, pow, floor } = Math;
const sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const flat = [[0, 0, 9, 17], [-6, -29, 10, 18], [-35, -9, 8, 14], [-36, 30, 6, 16], [5, 42, 9, 16], [DRUMS[0], DRUMS[1], 7, 12], [35, -30, 6, 13], [13, -13, 5, 10], ...PLACES.map(p => [...p.spot, 4, 9])];
function raw(x, z) {
  const wx = x + 9 * sin(z * .031 + 1.3) + 4 * sin(z * .083), wz = z + 6 * sin(x * .037);
  const a = 1 - abs(sin(wx * .052 + .4)), b = 1 - abs(sin(wx * .021 + wz * .043 + 2.1));
  let h = 2.5 * pow(a, 1.7) * (.45 + .55 * sin(wz * .036 + .7) ** 2) + 2.1 * pow(b, 1.5) + .28 * sin(x * .19 + z * .11) * sin(z * .17);
  const r = hypot(x, z); h += sm(EDGE - 8, 128, r) * (13 + 7 * sin(x * .05) * cos(z * .04) + 6 * pow(1 - abs(sin(wx * .06 + wz * .02)), 1.6));
  let k = 1; for (const [cx, cz, i, o] of flat) k *= sm(i, o, hypot(x - cx, z - cz));
  h = .55 + (h - .55) * k;
  // the tall dune: slip face towards the parking spot, long back on the far side
  const dx = x - 41, dz = (z - 21 + 3 * sin(x * .1)) / 1.5, s = dx < 0 ? 13.5 : 24, d = hypot(dx / s, dz / 13);
  h += 11.5 * pow(max(0, 1 - d), dx < 0 ? 1.05 : 1.3);
  h += 3.2 * (1 - sm(6, 15, hypot(x - 35, z + 30)));                    // the star knoll
  h -= 1.5 * (1 - sm(2.5, 7.4, hypot((x + 37) * .8, (z - 29.5) * 1.15))); // the spring
  return h;
}
let G, M, C; export function build(seg) { M = seg + 1; C = 2 * HALF / seg; G = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) G[j * M + i] = raw(i * C - HALF, j * C - HALF); return { G, M, C }; }
export function ground(x, z) { const u = min(M - 2.001, max(0, (x + HALF) / C)), v = min(M - 2.001, max(0, (z + HALF) / C)), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * M + i;
  // same triangle split as PlaneGeometry, so tyres sit exactly on the mesh
  return a + b <= 1 ? G[k] + (G[k + 1] - G[k]) * a + (G[k + M] - G[k]) * b : G[k + M + 1] + (G[k + M] - G[k + M + 1]) * (1 - a) + (G[k + 1] - G[k + M + 1]) * (1 - b); }
export const smooth = sm;

// Solid things as circles: x, z, radius
export const SOLID = [];
export const solid = (x, z, r) => SOLID.push([x, z, r]);

// Route finding on a 2 m grid, steep sand costs more
const Q = 2, W = 76; const at = i => (i - W / 2) * Q;
let cost; function grid() { cost = new Float32Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = at(i), z = at(j), s = hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2; let c = 1 + s * s * 14; if (hypot(x, z) > EDGE - 4 || hypot((x + 37) * .8, (z - 29.5) * 1.15) < 7) c = 1e9; for (const [a, b, r] of SOLID) { const d = hypot(x - a, z - b); if (d < r + 1.9) c = 1e9; else if (d < r + 3.6) c += 4; } cost[j * W + i] = c; } }
export function route(x0, z0, x1, z1) {
  if (!cost) grid(); const id = (x, z) => min(W - 1, max(0, Math.round(z / Q + W / 2))) * W + min(W - 1, max(0, Math.round(x / Q + W / 2)));
  const s = id(x0, z0), g = id(x1, z1), D = new Float32Array(W * W).fill(1e18), P = new Int32Array(W * W).fill(-1), open = [[0, s]]; D[s] = 0; const hh = k => hypot(k % W - g % W, floor(k / W) - floor(g / W));
  while (open.length) { let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i; const [, k] = open.splice(b, 1)[0]; if (k === g) break; const i = k % W, j = floor(k / W);
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj) continue; const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= W || c >= W) continue; const n = c * W + a; if (cost[n] > 1e8 && n !== g) continue; const d = D[k] + hypot(di, dj) * cost[n]; if (d < D[n] - 1e-4) { D[n] = d; P[n] = k; open.push([d + hh(n), n]); } } }
  if (P[g] < 0) return [[x1, z1]];
  let L = []; for (let k = g; k >= 0 && k !== s; k = P[k]) L.unshift([at(k % W), at(floor(k / W))]); L[L.length - 1] = [x1, z1];
  for (let n = 0; n < 3; n++) L = L.map((p, i) => i && i < L.length - 1 ? [(L[i - 1][0] + 2 * p[0] + L[i + 1][0]) / 4, (L[i - 1][1] + 2 * p[1] + L[i + 1][1]) / 4] : p); return L;
}
