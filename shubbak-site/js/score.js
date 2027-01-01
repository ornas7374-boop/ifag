/* All timing lives here. Scroll is percent of the page; lengths are the units of the brief (1 unit = 10 cm). */
export const TRACK = 1000, SCRUB = .8, INTRO = { s: 2.4, from: 9.6, ease: 'power2.out' };
/* camera: percent, position, target, easing into the row. Two equal percents are a cut, hidden by the veil */
export const WIDE = [
  [0, [0, 1.6, 9], [0, 1.1, 0]], [10, [0, 1.4, 7], [0, 1.2, 0], 'sine.inOut'], [23.5, [0, 1.4, 7], [0, 1.2, 0]], [23.5, [1.13, 1.2, 7], [1.13, .9, 0]],
  [42, [1.13, 1.2, 7], [1.13, .9, 0]], [46, [1.03, 1.2, 6.4], [1.03, .9, 0], 'sine.inOut'], [54, [1.03, 1.2, 6.4], [1.03, .9, 0]], [58, [1.13, 1.2, 7], [1.13, .9, 0], 'sine.inOut'],
  [62, [1.13, 1.2, 7], [1.13, .9, 0]], [67, [.74, 2, 10], [.74, 1.7, 0], 'power2.inOut'], [84, [.74, 2, 10], [.74, 1.7, 0]], [89, [0, 2, -7], [0, 1.6, -14], 'sine.inOut'], [94, [0, 1.4, -13], [0, 1, -19], 'sine.inOut'],
];
export const TALL = [
  [0, [0, 1.6, 9], [0, 1.1, 0]], [23.5, [0, 1.6, 9], [0, 1.1, 0]], [23.5, [0, .2, 7], [0, 0, 0]], [62, [0, .2, 7], [0, 0, 0]], [67, [-1.5, 0, 16.8], [-1.5, -.43, 0], 'power2.inOut'],
  [84, [-1.5, 0, 16.8], [-1.5, -.43, 0]], [89, [-.6, 1.2, -2.4], [-.6, 1, -12], 'sine.inOut'], [94, [-1.2, 1.3, -9], [-1.2, -.73, -19], 'sine.inOut'],
];
/* the chosen bottle: percent, x, y, z. Read with a monotone cubic */
export const FLIGHT = { wide: [[80, 1.2, .9, 3], [84, 1, 1.5, 1.6], [89, 0, 1.6, -14], [92, -1.15, .5, -18.9], [94, -1.2, 0, -19]], tall: [[80, -1.5, -2.2, 3], [84, -1.3, .3, 1.6], [89, -.9, 1.5, -14], [92, -1.2, .5, -18.9], [94, -1.2, 0, -19]] };
/* where the chosen bottle stands in front of the shelves, and the slots it leaves */
export const FRONT = { wide: [1.2, .9, 3], tall: [-1.5, -2.2, 3], from: 67, to: 70.5 }, SLOTS = [[0, 0, 0], [-1.5, 0, 0], [-3, 0, 0], [0, 2.2, 0], [-1.5, 2.2, 0], [-3, 2.2, 0]];
export const YAW = [[0, .46], [10, .30], [23.4, .24], [23.6, -.34], [42, -.24], [47, .20], [62, .30], [67, 0], [80, 0], [94, .36]];
/* one value, monotone cubic between keys */
export const CURVES = {
  wind: [[0, .15], [12, .15], [24, .5], [37, .7], [44, 1], [47, 1], [62, .3], [80, .2], [94, .05], [100, .05]],
  sun: [[0, 2.2], [37, 1.2], [62, .5], [84, 0], [100, 0]], eve: [[0, 0], [24, .22], [62, .7], [84, 1], [100, 1]],
};
/* moves with their easing */
export const MOVES = {
  cap: [[12, 0], [17, 1, 'power2.inOut']], spray: [[18, 0], [28, 1, 'none']], veil: [[18.6, 0], [23, 1, 'power2.in'], [24, 1], [28, 0, 'power2.out']],
  layer1: [[23.5, 0], [23.5, 1]], layer2: [[38, 0], [42, 1, 'power3.out']], layer3: [[50, 0], [54, 1, 'power3.out']],
  ledge1: [[37, 1], [38.4, 0, 'power2.inOut']], ledge2: [[49, 1], [50.4, 0, 'power2.inOut']],
  close: [[60, 0], [62, 1, 'power2.inOut']], widen: [[62, 0], [65, 1, 'power2.inOut']], shelf: [[63, 0], [66, 1, 'power2.inOut']], strips: [[64.5, 0], [67, 1, 'sine.inOut']], others: [[65, 0], [67, 1, 'sine.inOut']],
  sink: [[80, 0], [84, 1, 'power2.in']], lamps: [[50, 0], [84, 1, 'none']], land: [[53, 0], [57, 1, 'sine.inOut'], [62, 1], [67, 0, 'sine.inOut']],
};
/* the bottle floats a little while the ledge under it is changed */
export const FLOAT = [[37, 0], [38, .1], [41.6, .1], [42.6, 0], [49, 0], [50, .1], [53.6, .1], [54.6, 0]];
/* words: in from, in to, out from, out to */
export const WORDS = { 1: [-2, -1, 8, 12], 2: [12.2, 15, 18.8, 21], 3: [27, 30, 35, 37], 4: [42, 44, 47, 49], 5: [54, 56.5, 60, 62], 6: [67, 70, 80, 82.5], 7: [93, 96, 101, 102] };
export const JUMP = { start: 0, layers: 31, scents: 72, order: 96, seconds: 1.8 };
export const STILLS = [0, 17.4, 31, 46, 58.5, 74, 98], SPLIT = [11, 23.5, 40, 51.5, 64, 86];   // reduced motion: one view per scene
export const SWAP = { out: .6, in: .9, ease: 'power3.out' }, SPIN = 14, GLINT = { every: 11, last: 2.5 };
/* ---------- readers ---------- */
const E = new Map(), ease = (n) => { if (!E.has(n)) E.set(n, window.gsap.parseEase(n || 'none')); return E.get(n); };
const seg = (K, p) => { let i = 1; while (i < K.length - 1 && p >= K[i][0]) i++; return i; };
export function move(K, p) { if (p < K[0][0]) return K[0][1]; if (p >= K.at(-1)[0]) return K.at(-1)[1]; const i = seg(K, p), a = K[i - 1], b = K[i], d = b[0] - a[0]; return d <= 0 ? b[1] : a[1] + (b[1] - a[1]) * ease(b[2])((p - a[0]) / d); }
export function row(K, p, pos, aim) { const n = K.length; if (p >= K[n - 1][0]) { pos.fromArray(K[n - 1][1]); aim.fromArray(K[n - 1][2]); return; } const i = seg(K, p), a = K[i - 1], b = K[i], d = b[0] - a[0], t = d <= 0 ? 1 : ease(b[3])(Math.max(0, (p - a[0]) / d)); pos.fromArray(a[1].map((v, k) => v + (b[1][k] - v) * t)); aim.fromArray(a[2].map((v, k) => v + (b[2][k] - v) * t)); }
/* monotone cubic (Fritsch and Carlson): passes every key and never goes past it */
export function curve(K, p, c = 1) {
  const n = K.length; if (p <= K[0][0]) return K[0][c]; if (p >= K[n - 1][0]) return K[n - 1][c]; let i = 0; while (p > K[i + 1][0]) i++;
  const s = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
