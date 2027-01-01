/* All timing. Numbers are shares of the scroll, 0 to 100. */
export const TRACK = [1000, 800], SCRUB = .8, JUMP = { start: 0, inside: 36, grill: 52, types: 78, order: 100, seconds: 2.4 };
/* camera: p, position, target. Read with a monotone cubic, so it glides through the door without a jolt */
const ROAD = [[6, 0, 1.7, 9.8, 0, 2.6, 0], [13, 0, 1.7, 2, 0, 2, -9], [17, 0, 1.9, -2, 0, 2, -9], [22, 0, 2, -4.5, 0, 2.02, -9], [25, 0, 2, -4.5, 0, 2.02, -9], [34, 0, 2.3, -3, 0, 2.3, -9], [43, 0, 2.3, -3, 0, 2.3, -9], [50, 0, 2.9, -4.6, 0, 1.1, -9], [57, 0, 2.9, -4.6, 0, 1.1, -9], [61, 0, 2.2, -3, 0, 2.1, -9], [71, 0, 2.2, -3, 0, 2.1, -9], [76, 0, 2.1, -2, 0, 2, -8], [86, 0, 2.1, -2, 0, 2, -8], [91, 0, 2.3, -2.3, 0, 1.8, -6.9], [100, 0, 2.3, -2.3, 0, 1.8, -6.9]];
export const WIDE = [[0, 0, 1.7, 11, 0, 2.6, 0], ...ROAD], TALL = [[0, 0, 1.7, 12, 0, 2.6, 0], ...ROAD], FOV = [35, 50];
export const ORBIT = { deg: [[61, 0], [66, 18], [71, 0]], r: 6, h: 2.2, c: [0, 2.1, -9] };
/* how far the picture moves aside for the text: left on wide screens, up on phones */
export const ASIDE = [[[17, 0], [22, .173], [86, .173], [91, 0]], [[8, 0], [17, .2], [100, .2]]];
export const CURVES = { fire: [[0, .15], [17, .15], [25, .35], [34, .65], [41, .65], [50, 1], [57, 1], [71, .35], [86, .30], [96, .05], [100, .05]], accent: [[0, .6], [95, .6], [98, 2.2], [100, 2.2]], ring: [[72, 0], [75, 1], [86, 1], [88, 0]] };
/* the burger: 0 is closed, 1 is apart. p, value, easing */
const IO = 'power3.inOut', Q = 'power2.inOut';
export const MOVES = { top: [[25, 0], [31, 1, IO], [62.6, 1], [66, 0, Q]], cheese: [[26, 0], [32, 1, IO], [62.1, 1], [65.5, 0, Q]], patty: [[27, 0], [33, 1, IO], [61.6, 1], [65, 0, Q]], bottom: [[28, 0], [34, 1, IO], [61, 1], [64, 0, Q]],
  turn: [[34, 0], [40, 1, 'sine.inOut'], [41, 1], [45, 0, 'sine.inOut']], squash: [[65.4, 0], [66.1, 1, 'sine.inOut'], [67.4, 0, 'sine.inOut']],
  aside: [[41, 0], [45, 1, Q], [59, 1], [61, 0, 'power2.out']], grate: [[45, 0], [50, 1, Q], [57, 1], [59.4, 0, 'power2.out']], hop: [[53, 0], [54, 1, 'power2.out'], [55, 0, 'power2.in']], flip: [[53.1, 0], [54.9, 1, Q]],
  front: [[71, 0], [76, 1, 'power3.out']], row: [[71, 0], [76, 1, 'power3.out'], [86, 1], [88.5, 0, 'power2.in']], rise: [[86, 0], [90.5, 1, Q]], open: [[88, 0], [91, 1, Q]], sink: [[91, 0], [94, 1, 'power2.in']], pinch: [[94, 0], [95, 1, Q]], fold: [[94.9, 0], [96.3, 1, 'back.out(1.2)']] };
export const WORDS = { 1: [-2, -1, 6.4, 8], 2: [18, 19.6, 23.2, 24.6], 3: [30, 32, 39, 40.8], 4: [47, 49, 55, 56.8], 5: [61, 63, 69, 70.8], 6: [73, 75.4, 84.6, 86], 7: [91, 93, 101, 102] }, PILL = [8, 91], ROWS = [34, 41];
export const STILLS = [0, 22, 36, 52, 66, 78, 100], SPLIT = [11, 27, 44, 59, 72, 89];   // reduced motion: one view per scene
export const INTRO = { sign: 1.4, text: .6, drift: .15 }, ROW = { x: 1.55, back: -9, s: .55, secs: .6, ease: IO, spin: 9 }, LEAN = 3, AWAY = .06, FLOAT = .02, STEP = 4;
export const SIGN = { from: 5, to: 9, dip: .12, low: .55 }, LAMPS = [[1.5, 6.3], [1.5, 7.1]];
/* ---------- readers ---------- */
const E = new Map(), ease = (n) => { n ||= 'none'; if (!E.has(n)) E.set(n, window.gsap.parseEase(n)); return E.get(n); };
const seg = (K, p) => { let i = 1; while (i < K.length - 1 && p >= K[i][0]) i++; return i; };
export function move(K, p) { if (p < K[0][0]) return K[0][1]; if (p >= K.at(-1)[0]) return K.at(-1)[1]; const i = seg(K, p), a = K[i - 1], b = K[i], d = b[0] - a[0]; return d <= 0 ? b[1] : a[1] + (b[1] - a[1]) * ease(b[2])((p - a[0]) / d); }
/* monotone cubic (Fritsch and Carlson): passes every key and never goes past it */
export function curve(K, p, c = 1) {
  const n = K.length; if (p <= K[0][0]) return K[0][c]; if (p >= K[n - 1][0]) return K[n - 1][c]; let i = 0; while (p > K[i + 1][0]) i++;
  const s = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
