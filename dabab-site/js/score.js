/* All timing lives here. Scroll is percent of the page; lengths are the units of the brief, y is up. */
export const TRACK = 1400, SCRUB = .8, INTRO = { s: 2.4, from: 2, ease: 'power2.out' };
/* the four sets. They change only under a full veil: percent where each one starts */
export const SETS = [[0, 'field'], [32, 'paris'], [43, 'lab'], [66, 'row'], [89, 'gift']];
/* the six stops in the row: first stop, length of one stop, how long the camera rests in it, step in x */
export const ROW = { from: 72, each: 2.5, rest: 1.3, x: 7.6, step: 9, seconds: .9 };
export const stopAt = (i) => ROW.from + ROW.each * (i + .5);
/* camera: percent, position, target, easing into the row, 'down' when it looks straight down. Two equal percents are a cut */
const stops = (x0, y, z, ty, tz) => { const L = []; for (let i = 0; i < 6; i++) { const x = x0 - ROW.step * i, c = stopAt(i), h = ROW.rest / 2; L.push([i ? c - h : ROW.from, [x, y, z], [x, ty, tz], 'sine.inOut'], [i < 5 ? c + h : 89, [x, y, z], [x, ty, tz]]); } return L; };
const DIVE = [[17, [0, 17, 0], [0, 9, 0], 'sine.inOut', 'down'], [18, [0, 17, 0], [0, 9, 0], '', 'down'], [23, [0, 6.4, 0], [0, 0, 0], 'power2.in', 'down'], [26, [0, 3.6, 0], [-12, 4.5, 0], 'power2.out'], [32, [0, 3.6, 0], [-12, 4.5, 0]]];
export const WIDE = [
  [0, [0, 6, 33], [0, 6, 0]], [8, [0, 6, 33], [0, 6, 0]], [13, [0, 19, 12], [0, 9, 0], 'sine.inOut'], ...DIVE,
  [32, [0, 28, 40], [0, 12, -140]], [43, [0, 20, -20], [0, 12, -140], 'sine.inOut'],
  [43, [3.6, 13, 22], [3.6, 13, 0]], [51, [3.6, 13, 20], [3.6, 13, 0], 'sine.out'], [52, [3.6, 13, 20], [3.6, 13, 0]], [55, [6, 6, 33], [6, 6, 0], 'power2.inOut'], [66, [6, 6, 33], [6, 6, 0]],
  [66, [-22.5, 6, 80], [-22.5, 6, 0]], [69, [-22.5, 6, 80], [-22.5, 6, 0]], ...stops(7.6, 6, 47, 6, 0),
  [89, [9, 7, 50], [9, 7, 0]], [100, [9, 7, 50], [9, 7, 0]],
];
export const TALL = [
  [0, [0, 6, 56], [0, 2.8, 0]], [8, [0, 6, 56], [0, 2.8, 0]], [13, [0, 19, 12], [0, 9, 0], 'sine.inOut'], ...DIVE,
  [32, [-40, 28, 40], [-40, 12, -140]], [43, [-40, 20, -20], [-40, 12, -140], 'sine.inOut'],
  [43, [0, 13, 30], [0, 11, 0]], [52, [0, 13, 30], [0, 11, 0]], [55, [0, 6, 56], [0, 2.8, 0], 'power2.inOut'], [66, [0, 6, 56], [0, 2.8, 0]],
  [66, [-22.5, 6, 80], [-22.5, 6, 0]], [69, [-22.5, 6, 80], [-22.5, 6, 0]], ...stops(0, 6, 61, .4, 5),
  [89, [0, 7, 74], [0, -1.4, 0]], [100, [0, 7, 74], [0, -1.4, 0]],
];
/* one value, monotone cubic between keys */
export const CURVES = {
  mist: [[0, .15], [8, .15], [32, .35], [43, .7], [43.3, 1], [46, 1], [52, .7], [66, .35], [67, .2], [87, .2], [94, 0], [100, 0]],
  veil: [[28.6, 0], [31.6, 1], [32.4, 1], [35, 0], [41, 0], [42.6, 1], [43.4, 1], [46, 0], [64, 0], [65.6, 1], [66.4, 1], [68, 0], [87, 0], [88.6, 1], [89.4, 1], [91.6, 0]],
  ripple: [[17, .02], [20, .03], [22.4, .05], [23.2, .30], [25, .06], [30, .03], [52, .01], [54.6, .01], [55.4, .16], [58.5, .05], [61, .02]],
  bubbles: [[0, .35], [20, .5], [25, .8], [29, 1], [32, 1]],
  name: [[6.5, 1], [10, 0]],
  turn: [[0, .18], [8, .18], [14, 0], [32, 0], [43, -.12], [58, -.12], [66, .23]],
};
/* moves with their easing */
export const MOVES = {
  capUp: [[8, 0], [10.4, 1, 'power2.inOut']], capAway: [[9.9, 0], [12, 1, 'sine.inOut']],
  swell: [[44, .15], [51, 1, 'sine.inOut']], fall: [[52, 0], [55, 1, 'power2.in']], fill: [[55, 0], [58, 1, 'power2.inOut']],
  aside: [[57.4, 0], [59, 1, 'power3.out']], seat: [[59, 0], [61, 1, 'power3.out']],
  apart: [[69, 0], [72, 1, 'sine.inOut']],
  wall: [[92, 0], [94, 1, 'power2.inOut']], lid: [[93.4, 0], [95, 1, 'power3.out']], wrap: [[95, 0], [97, 1, 'sine.inOut']], bow: [[96.7, 0], [98, 1, 'power3.out']],
};
export const FILL = { y0: .84, y1: 6.6 }, DROP = { from: 17, to: 1 }, LID_UP = 9;
/* words: in from, in to, out from, out to */
export const WORDS = { 1: [-2, -1, 6, 8], 2: [24, 25.4, 27.8, 29], 3: [35, 36.5, 39.8, 41], 4: [46, 47.5, 50, 51], 5: [60, 61.4, 63, 64], 6: [71.2, 72.3, 86, 87.2], 7: [95, 97, 101, 102] };
export const JUMP = { start: 0, inside: 26, paris: 38, lab: 49, scents: 73, order: 98, seconds: 2 };
export const STILLS = [0, 26.5, 38, 49, 62.3, 73.25, 99], SPLIT = [11, 32, 43, 54, 66, 89];   // reduced motion: one view per scene
export const WIND = { every: 6, lean: [3, 9] }, SWEEP = { every: 11, last: 2.5 }, CIRCLE = { rx: 5, rz: 3.2, y: [2, 10], deg: 12 }, SWAP = 1.6;
/* ---------- readers ---------- */
const E = new Map(), ease = (n) => { n ||= 'none'; if (!E.has(n)) E.set(n, window.gsap.parseEase(n)); return E.get(n); };
const seg = (K, p) => { let i = 1; while (i < K.length - 1 && p >= K[i][0]) i++; return i; };
export function move(K, p) { if (p < K[0][0]) return K[0][1]; if (p >= K.at(-1)[0]) return K.at(-1)[1]; const i = seg(K, p), a = K[i - 1], b = K[i], d = b[0] - a[0]; return d <= 0 ? b[1] : a[1] + (b[1] - a[1]) * ease(b[2])((p - a[0]) / d); }
/* the two camera rows around p and how far along, eased */
export function span(K, p) { const n = K.length; if (p >= K[n - 1][0]) return [K[n - 1], K[n - 1], 1]; const i = seg(K, p), a = K[i - 1], b = K[i], d = b[0] - a[0]; return [a, b, d <= 0 ? 1 : ease(b[3])(Math.max(0, (p - a[0]) / d))]; }
/* monotone cubic (Fritsch and Carlson): passes every key and never goes past it */
export function curve(K, p, c = 1) {
  const n = K.length; if (p <= K[0][0]) return K[0][c]; if (p >= K[n - 1][0]) return K[n - 1][c]; let i = 0; while (p > K[i + 1][0]) i++;
  const s = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
