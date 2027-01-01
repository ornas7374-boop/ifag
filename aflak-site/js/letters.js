// The wordmark and the mark, drawn as straight-edged polygons. Unit: cap height = 1, y up.
const R3 = Math.sqrt(3);

// Triangle ring whose inner triangle is turned a few degrees: the AFLAK mark.
export function markLoops(size = 1.16, inner = 0.42, twist = 0.2) {
  const ring = (r, a) => [0, 1, 2].map((i) => {
    const t = Math.PI / 2 + a + (i * 2 * Math.PI) / 3;
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
  const r = size / R3;
  return { outer: ring(r, 0), hole: ring(r * inner, twist) };
}

const A = () => {
  const { outer, hole } = markLoops(2 / R3 * 1.0);
  const lift = 1 / 3;
  return { w: 2 / R3, outer: outer.map(([x, y]) => [x + 1 / R3, y + lift]), hole: hole.map(([x, y]) => [x + 1 / R3, y + lift]) };
};
const s = 0.235;
const F = () => ({ w: 0.68, outer: [[0, 0], [s, 0], [s, 0.38], [0.6, 0.38], [0.6, 0.6], [s, 0.6], [s, 0.78], [0.68, 0.78], [0.68, 1], [0, 1]] });
const L = () => ({ w: 0.64, outer: [[0, 0], [0.64, 0], [0.64, 0.22], [s, 0.22], [s, 1], [0, 1]] });
const K = () => ({ w: 0.86, outer: [[0, 0], [s, 0], [s, 0.27], [0.33, 0.39], [0.58, 0], [0.86, 0], [0.5, 0.56], [0.84, 1], [0.56, 1], [s, 0.6], [s, 1], [0, 1]] });

export function wordmark(gap = 0.13) {
  const out = [];
  let x = 0;
  const kern = [0.0, 0.03, 0.03, 0.05, 0];
  [A, F, L, A, K].forEach((make, i) => {
    const g = make();
    const shift = (p) => p.map(([a, b]) => [a + x, b]);
    out.push({ outer: shift(g.outer), hole: g.hole && shift(g.hole), x, w: g.w });
    x += g.w + gap - kern[i];
  });
  const last = out[out.length - 1];
  return { letters: out, width: last.x + last.w };
}

export const path = (loops, H = 1) => loops.filter(Boolean)
  .map((l) => 'M' + l.map(([x, y]) => `${(x).toFixed(4)} ${(H - y).toFixed(4)}`).join('L') + 'Z').join('');
