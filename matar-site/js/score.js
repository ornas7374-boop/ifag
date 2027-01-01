/* All timing lives here. Scroll is percent of the page; lengths are the units of the brief, y is up. */
export const TRACK = [1000, 800], SCRUB = .8, INTRO = { light: 1.6, from: .4, turn: 2, deg: 90, ease: 'power2.out' };
/* camera: percent, position, target, easing into the row, and on tall screens how far down the frame the target sits */
export const WIDE = [
  [0, [0, 1.5, 8], [0, 1.5, 0]], [5, [0, 1.5, 8], [0, 1.5, 0]], [12, [.3, 1.5, 7.2], [.3, 1.4, 0], 'sine.inOut'], [20, [.71, 1.5, 4.6], [.71, 1.15, 0], 'power2.inOut'], [26, [.71, 1.5, 4.6], [.71, 1.15, 0]],
  [30, [1.32, 2.3, 11], [1.32, 2.3, 0], 'power3.out'], [32, [1.32, 2.3, 11], [1.32, 2.3, 0]], [42, [.17, 2.3, 10.94], [1.32, 2.3, 0], 'sine.inOut'], [52, [1.37, 1.5, 8], [1.37, 1.5, 0], 'power2.inOut'], [54, [1.37, 1.5, 8], [1.37, 1.5, 0]],
  [58, [1.30, 1.6, 9.5], [1.30, 1.4, 0], 'sine.inOut'], [70, [1.30, 1.6, 9.5], [1.30, 1.4, 0]], [76, [1.54, 1.9, 10.7], [1.54, 1.9, 0], 'power2.inOut'], [88, [1.54, 1.9, 10.7], [1.54, 1.9, 0]], [92, [1.37, 1.5, 8], [1.37, 1.5, 0], 'power2.inOut'], [100, [1.37, 1.5, 8], [1.37, 1.5, 0]],
];
export const TALL = [
  [0, [0, 1.5, 11.6], [0, 1.37, 0], '', .44], [5, [0, 1.5, 11.6], [0, 1.37, 0], '', .44], [12, [0, 1.5, 10.4], [0, 1.37, 0], 'sine.inOut', .40], [20, [0, 1.5, 8], [0, 1.37, 0], 'power2.inOut', .38], [26, [0, 1.5, 8], [0, 1.37, 0], '', .38],
  [30, [0, 2.3, 16], [0, 2.3, 0], 'power3.out', .42], [32, [0, 2.3, 16], [0, 2.3, 0], '', .42], [42, [-1.1, 2.3, 15.96], [0, 2.3, 0], 'sine.inOut', .42], [52, [0, 1.5, 11.6], [0, 1.37, 0], 'power2.inOut', .40], [54, [0, 1.5, 11.6], [0, 1.37, 0], '', .40],
  [58, [0, 1.6, 15.5], [0, 1.4, 0], 'sine.inOut', .37], [70, [0, 1.6, 15.5], [0, 1.4, 0], '', .37], [76, [0, 1.9, 9], [0, 1.9, 0], 'power2.inOut', .355], [88, [0, 1.9, 9], [0, 1.9, 0], '', .355], [92, [0, 1.5, 11.6], [0, 1.37, 0], 'power2.inOut', .32], [100, [0, 1.5, 11.6], [0, 1.37, 0], '', .32],
];
/* one value, monotone cubic between keys */
export const CURVES = {
  rain: [[0, .33], [12, .33], [26, 1], [54, 1], [70, .14], [80, .02], [83, 0]],
  rate: [[0, 1], [26, 1], [30, 0], [42, 0], [45, 1], [100, 1]],
  frozen: [[26.5, 0], [30, 1], [42, 1], [43.6, 0]],
  dew: [[0, .25], [12, .35], [26, 1], [42, .8], [86, 0]],
  wet: [[0, .45], [26, .22], [60, .26], [100, .40]],
  rings: [[0, .35], [12, .4], [26, 1], [30, 0], [43, 0], [47, 1], [54, .9], [70, .15], [80, 0]],
  wind: [[0, .3], [12, .35], [26, .7], [42, .6], [60, .35], [100, .3]],
  front: [[26, 0], [30, 1], [54, 1], [58, 0], [68, 0], [71, 1], [76, 1], [78, 0], [88, 0], [92, 1], [100, 1]],   // how firmly the bottle faces the viewer
  glow: [[0, .55], [12, .6], [26, .75], [38, .7], [40, 1.25], [43, .8], [52, .7], [88, .6], [92.6, .8], [94.5, 1.15], [97, .7]],
  puff: [[50, 0], [51, 1], [54, .8], [58, 0]], spread: [[50, .05], [52, .35], [58, 1]],
  name: [[5, 0], [12, 1]],
  ring: [[70, 0], [72, 1], [86, 1], [88, 0]],
  others: [[86, 1], [88, 0]],
};
/* moves with their easing */
export const MOVES = {
  cap: [[32, 0], [34, 1.85, 'power3.inOut'], [46, 1.85], [50, .45, 'power3.out'], [51, .45], [52, 0, 'power2.inOut']],
  spray: [[33.5, 0], [36, 1.3, 'power3.inOut'], [45.5, 1.3], [48, 0, 'power3.inOut']],
  halves: [[35.5, 0], [38.5, .9, 'power3.inOut'], [44, .9], [46.5, 0, 'power3.inOut']],
  rose: [[55, 0], [58, 1, 'power2.out']], jasmine: [[59, 0], [62, 1, 'power2.out']], wood: [[63, 0], [66, 1, 'power2.out']], notesOut: [[70, 0], [72.4, 1, 'power2.inOut']],
  shelf: [[70, 0], [73, 1, 'power2.inOut']], open: [[72, 0], [75, 1, 'power2.inOut']], posts: [[73, 0], [75.5, 1, 'power2.inOut']],
  b1: [[73, 0], [74.4, 1, 'power2.out']], b2: [[73.8, 0], [75.2, 1, 'power2.out']], b3: [[74.6, 0], [76, 1, 'power2.out']],
  ahead: [[76, 0], [77.6, 1, 'power3.out'], [88, 1], [88.01, 1]], home: [[88, 0], [92, 1, 'power2.inOut']],
  lastDrop: [[82, 0], [84, 1, 'power2.in']], lastRing: [[84, 0], [86.5, 1, 'power2.out']],
  stream: [[93, 0], [97, 1, 'power1.inOut']], sun: [[93.3, 0], [97, 1, 'power1.inOut']],
};
/* words: in from, in to, out from, out to */
export const WORDS = { 1: [-2, -1, 6.5, 9], 2: [14, 16, 24, 25], 3: [31, 32.4, 40, 41], 4: [44, 45.6, 52, 53], 5: [56, 57.6, 68, 69], 6: [74, 75.6, 84.2, 85.2], 7: [94, 96, 101, 102] }, TAGS = [38.2, 39.4, 40.2, 41];
export const JUMP = { start: 0, glass: 21, scents: 78, order: 98, seconds: 2 };
export const STILLS = [1, 21, 39.9, 52.5, 67, 78.5, 99], SPLIT = [11, 28, 42.5, 55, 71.5, 88];   // reduced motion: one view per scene
export const SPIN = 12, SWAP = { back: .5, out: .9, turn: 2.4 }, CIRCLE = { r: 1.7, small: 1.5, y: [1.0, 1.7], deg: 14 }, SHELF = { x: [1.875, .625, -.625, -1.875], y: 1.2, z: -.5, s: .62, ahead: 1.4, lift: .15, grow: 1.15 }, AWNING = { every: 5.3, deg: 2 }, LIQUID = { every: 7.1, deg: 1.2 }, MIST = 38, TILT = { deg: 5, back: .6 };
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
