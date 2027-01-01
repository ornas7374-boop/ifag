// Every key moment is written in frames of the reference clip (30 per second).
// SCROLL maps viewport heights to those frames; the rest reads the current frame.
export const SCROLL = [
  [0, 0], [0.55, 10], [1.4, 19], [2.3, 25], [8.3, 56], [8.9, 59], [9.6, 62.5], [12.1, 76.5],
  [13.4, 84], [14.1, 88], [18.2, 109], [19.2, 116.5], [20.4, 119.5], [21.4, 125], [23, 135], [24.2, 146],
];
export const TOTAL = SCROLL[SCROLL.length - 1][0];
export const END = SCROLL[SCROLL.length - 1][1];

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t, a, b) => { const k = span(t, a, b); return k * k * (3 - 2 * k); };
export function keys(list, t) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t1, b] = list[i], [t0, a] = list[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k);
    }
  }
  return list[list.length - 1][1];
}
export const frameAt = (vh) => keys(SCROLL, vh);
export const scrollFor = (frame) => keys(SCROLL.map(([a, b]) => [b, a]), frame);

// Slab seen edge-on in the white room, then the doorway into the service hall.
// Corners: top-left, top-right, bottom-right, bottom-left, in 0..1 screen space from the top.
export const SLAB = [
  [66, [0.497, 0.17, 0.5, 0.17, 0.343, 0.78, 0.34, 0.78]],
  [70, [0.487, 0.165, 0.506, 0.165, 0.349, 0.78, 0.336, 0.78]],
  [76.5, [0.48, 0.165, 0.508, 0.165, 0.352, 0.785, 0.332, 0.785]],
  [78, [0.385, -0.01, 0.58, -0.01, 0.46, 0.94, 0.285, 0.94]],
  [80, [0.265, -0.02, 0.685, -0.02, 0.61, 1.02, 0.22, 1.02]],
  [82, [0.165, -0.02, 0.79, -0.02, 0.76, 1.02, 0.155, 1.02]],
  [84, [0.07, -0.02, 0.905, -0.02, 0.905, 1.02, 0.06, 1.02]],
  [86, [-0.1, -0.02, 1.1, -0.02, 1.1, 1.02, -0.1, 1.02]],
];
