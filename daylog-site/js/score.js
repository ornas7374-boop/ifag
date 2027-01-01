/* All timing. Percent of the film unless a name says seconds. */
const C = Math.cos, N = Math.sin, R = Math.PI / 180;
export const TRACK = [1200, 1000], SCRUB = 1, REST = -.35;
const at = (r, a, h) => [r * N(a * R), h, r * C(a * R)], line = (a, b) => (t) => a.map((v, i) => v + (b[i] - v) * t), orbit = (r, a, h, r2, a2, h2) => (t) => at(r + (r2 - r) * t, a + (a2 - a) * t, h + (h2 - h) * t);
const A = [-1.1, 3.2, 9.2], B = [-2.2, 4.3, 4.2], D = [.9, 3, 3], F = [0, 3.4, 11], I = [0, 3.3, .9], O = [4, 3.3, -3.6], H = at(12, 325, 3.4), W = at(12, 360, 5);
/* from, to, ease, position(t), target from, target to, fov from, fov to */
export const SHOTS = [
  [0, 6, 'none', line(A, A), [-1.1, 3.2, 0], [-1.1, 3.2, 0], 30, 30],
  [6, 16, 'power2.inOut', line(A, B), [-1.1, 3.2, 0], [0, 4.4, .3], 30, 32],
  [16, 24, 'sine.inOut', line(B, D), [0, 4.4, .3], [0, 3.1, .6], 32, 32],
  [24, 33, 'power1.inOut', orbit(3.13, 16.7, 3, 9, 180, 3.6), [0, 3.1, .6], [0, 3.2, 0], 32, 34],
  [33, 42, 'sine.inOut', orbit(9, 180, 3.6, 11, 360, 3.4), [0, 3.2, 0], [0, 3.4, 0], 34, 36],
  [42, 53, 'none', line(F, F), [0, 3.4, 0], [0, 3.4, 0], 36, 36],
  [53, 61, 'power2.inOut', line(F, I), [0, 3.4, 0], [0, 3.3, -2.6], 36, 44],
  [61, 68, 'sine.inOut', line(I, O), [0, 3.3, -2.6], [0, 3.3, -.5], 44, 44],
  [68, 75, 'power1.inOut', orbit(5.38, 132, 3.3, 12, 325, 3.4), [0, 3.3, -.5], [0, 3.4, 0], 44, 36],
  [75, 82, 'none', line(H, H), [0, 3.4, 0], [0, 3.4, 0], 36, 36],
  [82, 89, 'power3.out', orbit(12, 325, 3.4, 12, 360, 5), [0, 3.4, 0], [0, 3.6, 0], 36, 36],
  [89, 94, 'power2.inOut', line(W, A), [0, 3.6, 0], [-1.1, 3.2, 0], 36, 30],
  [94, 100, 'none', line(A, A), [-1.1, 3.2, 0], [-1.1, 3.2, 0], 30, 30]];
/* tall screens: how wide the whole hero must fit (half width in units, 0 = this row may crop), the widest view, first and last frame */
export const TALL = { fit: [[0, 0], [24, 0], [29, 1.45], [42, 1.5], [45, 4.05], [53, 4.05], [55.5, 0], [67, 0], [70.5, 4.2], [80, 4.1], [84, 4.75], [89, 4.75], [91, 0], [100, 0]], fov: [[0, 30], [6, 30], [16, 46], [24, 48], [42, 50], [45, 60], [89, 60], [94, 30], [100, 30]], ends: { pos: [0, 2.3, 14.5], aim: [0, 2.3, 0] }, far: 20 };
/* curves: [percent, value], read with a monotone cubic */
export const CURVES = {
  turn: [[0, REST], [38, REST], [42, 0], [89, 0], [94, REST], [100, REST]],
  wind: [[0, .08], [16, .1], [42, .35], [45, .35], [53, .8], [75, .8], [82, .2], [88, .08], [100, .08]],
  beam: [[0, .22], [45, .22], [53, .38], [75, .38], [84, .25], [100, .25]],
  key: [[0, 1], [33, 1], [42, .75], [82, .75], [89, 1], [100, 1]],
  lamp: [[0, 0], [52, 0], [57, 1], [64, 1], [68, 0], [100, 0]],
  open: [[0, 0], [45, 0], [48, 1], [79, 1], [82, 0], [100, 0]],
  thread: [[0, 0], [47, 0], [55, 1], [79.5, 1], [82, 0], [100, 0]],
  rail: [[0, 12], [82, 12], [89, 6.2], [100, 6.2]], railShow: [[0, 0], [82, 0], [83, 1], [100, 1]],
  side: [[0, 9], [82, 9], [88, 3.2], [89.5, 3.2], [93.5, 9], [100, 9]], sideDim: [[0, 1], [90, 1], [93.5, 0], [100, 0]], hanger: [[0, 0], [83, 0], [86, 1], [90, 1], [93, 0], [100, 0]],
  shift: [[0, 0], [6, 0], [10, .14], [24, .14], [28, 0], [100, 0]] };
export const APART = { out: [45, 53], back: [75, 82], stagger: .06, ease: 'power3.inOut', hover: .05 };
/* moved from the closed place: x, y, z, then a small turn */
export const PARTS = {
  front_left: [-1.9, 0, 2.15, 0, -.10, .02, 0], front_right: [1.9, 0, 2.15, 0, .10, -.02, 1], back: [0, 0, -2.15, .03, 0, 0, 2], sleeve_left: [-2.45, 0, 0, 0, .12, .05, 3], sleeve_right: [2.45, 0, 0, 0, -.12, -.05, 3],
  collar: [0, 1, 0, -.06, 0, 0, 1], belt: [0, -2.45, 0, .05, 0, 0, 0], belt_end_left: [0, -2.45, 0, .05, 0, 0, 0], belt_end_right: [0, -2.45, 0, .05, 0, 0, 0], buttons: [-1.9, 0, 2.5, 0, -.10, .02, 5] };
export const WORDS = { 1: [-2, -1, 4.6, 6.4], 2: [8, 10.5, 14, 16], 3: [17.5, 19.5, 22, 24], 4: [27, 29.5, 32, 34], 5: [42, 43, 44.4, 45.6], 6: [57.6, 58.6, 60.4, 61.6], 7: [79.4, 80.6, 81.6, 83], 8: [93.4, 95, 200, 201] };
export const SECONDS = { load: 2, sway: 7, swayBy: .02, sweep: 11, belt: 3.1, colour: .6, fly: .62, arrive: 1.5, jump: 1.6 }, STILLS = [3, 33, 53, 97], SPLIT = [25, 50, 75];
export const clamp = (v) => Math.max(0, Math.min(1, v));
const memo = new Map();
export function read(K, p) {
  if (p <= K[0][0]) return K[0][1]; const n = K.length; if (p >= K[n - 1][0]) return K[n - 1][1];
  let m = memo.get(K); if (!m) { const d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])); m = K.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]))); memo.set(K, m); }
  let i = 0; while (p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, a = t * t, b = a * t; return K[i][1] * (2 * b - 3 * a + 1) + m[i] * h * (b - 2 * a + t) + K[i + 1][1] * (3 * a - 2 * b) + m[i + 1] * h * (b - a);
}
