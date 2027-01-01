export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* Smooth read of a table: monotone cubic, so nothing overshoots between keys. */
export function read(T, x, col, out = []) {
  const n = T.length; if (x <= T[0][0]) return col ? T[0][col] : T[0].slice(1); if (x >= T[n - 1][0]) return col ? T[n - 1][col] : T[n - 1].slice(1);
  let i = 0; while (x > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = T[i - 1], q = T[i + 2], one = c => {
    const s = (b[c] - a[c]) / h, sp = p ? (a[c] - p[c]) / (a[0] - p[0]) : 0, sq = q ? (q[c] - b[c]) / (q[0] - b[0]) : 0, m = (u, v) => u * v <= 0 ? 0 : 2 * u * v / (u + v), m0 = m(sp, s), m1 = m(s, sq), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * m1; };
  if (col) return one(col); for (let c = 1; c < a.length; c++) out[c - 1] = one(c); return out;
}
