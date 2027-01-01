// The film's whole timing. x is the share of the scroll (0 to 1). Every table is read with a monotone cubic, so nothing overshoots;
// a third value on a key names the ease that carries the value INTO that key.
export const LENGTH = 11;                                    // screens of scroll
export const SCRUB = 1;                                      // seconds the film trails the hand
// camera rows: from, to, ease, pose at the end. p = position, t = target, f = field of view
export const ROWS = [
  [.00, .06, 'none',  { p: [25.2, 3.1, 24], t: [11.1, 4.8, -2.5], f: 47 }],
  [.06, .12, 'io2',   { p: [25.2, 7, 24], t: [0, 4, 0], f: 45 }],
  [.12, .18, 'none',  { p: [25.2, 7, 24], t: [0, 4, 0], f: 45 }],
  [.18, .40, 'orbit', { p: [2.72, 5, -25.86], t: [0, 3.5, 0], f: 45 }],
  [.40, .44, 'none',  { p: [2.72, 5, -25.86], t: [0, 3.5, 0], f: 45 }],
  [.44, .52, 'io2',   { p: [2.8, 1.6, -6], t: [2.8, 1.5, 0], f: 50 }],
  [.52, .58, 'sine',  { p: [2.8, 1.6, -.6], t: [4.5, 1.5, 1.8], f: 58 }],
  [.58, .64, 'sine',  { p: [3.6, 1.6, 0], t: [14, 1.8, -4], f: 58 }],
  [.64, .70, 'io1',   { p: [15, 1.8, 0], t: [45, 4, -10], f: 50 }],
  [.70, .78, 'io2',   { p: [22, 21, 14], t: [0, 4, -4], f: 45 }],
  [.78, .90, 'none',  { p: [22, 21, 14], t: [0, 4, -4], f: 45 }],
  [.90, 1.0, 'io2',   { p: [25.2, 3.1, 24], t: [11.1, 4.8, -2.5], f: 47 }],
];
export const ORBIT = { az: [[.18, 46.4], [.30, 115], [.40, 174]], r: [[.18, 34.8], [.30, 30], [.40, 26]], y: [[.18, 7], [.30, 6], [.40, 5]], ty: [[.18, 4], [.24, 3.5]] };
export const INTRO = { dur: 2, from: [26.2, 3.1, 25] };       // the move the page opens with
export const OPEN = [[0, 1], [.44, 1], [.48, 0], [.68, 0], [.73, 1], [1, 1]];   // 1 where a tall screen must show the whole house
export const PARTS = {      // y = lift, x / z = slide, grow = stands up from its base, show = solid, sink = how far the lines went into the ground
  roof:  { y: [[.06, 0], [.12, 6, 'io2'], [.145, 1.2, 'io1'], [.16, 0, 'io1'], [.30, 4], [.34, 0, 'o3'], [.78, 0], [.80, 2, 'io2'], [.84, 2], [.86, 2], [.90, 0, 'io2']], z: [[.80, 0], [.84, -10, 'io3'], [.85, -10], [.885, 0, 'io2']], show: [[.12, 1], [.14, 0], [.30, 0], [.315, 1]] },
  slab:  { y: [[.06, 0], [.12, 1, 'io2'], [.145, .2, 'io1'], [.16, 0, 'io1'], [.222, 2.4], [.25, 0, 'o3']], show: [[.12, 1], [.14, 0], [.222, 0], [.235, 1]] },
  uwall: { y: [[.06, 0], [.12, 3, 'io2'], [.145, .6, 'io1'], [.16, 0, 'io1']], grow: [[.24, 1], [.2401, 0], [.25, 0], [.30, 1, 'o3']], show: [[.12, 1], [.14, 0], [.245, 0], [.255, 1]] },
  board: { y: [[.06, 0], [.12, 3, 'io2'], [.145, .6, 'io1'], [.16, 0, 'io1']], grow: [[.30, 1], [.3001, 0], [.34, 0], [.385, 1]], show: [[.12, 1], [.14, 0], [.335, 0], [.34, 1]] },
  uglass:{ y: [[.06, 0], [.12, 3, 'io2'], [.145, .6, 'io1'], [.16, 0, 'io1']], x: [[.06, 0], [.12, 3, 'io2'], [.145, 0, 'io1'], [.355, 1.2], [.392, 0, 'o3']], show: [[.12, 1], [.14, 0], [.355, 0], [.375, 1]] },
  lwall: { grow: [[.18, 1], [.1801, 0], [.235, 1]], show: [[.12, 1], [.14, 0], [.18, 0], [.183, 1]] },
  lfurn: { show: [[.12, 1], [.14, 0], [.385, 0], [.40, 1]] },
  rail:  { y: [[.06, 0], [.12, 1, 'io2'], [.145, .2, 'io1'], [.16, 0, 'io1']], x: [[.06, 0], [.12, 3, 'io2'], [.145, 0, 'io1'], [.37, 1.2], [.397, 0, 'o3']], show: [[.12, 1], [.14, 0], [.37, 0], [.385, 1]] },
  lglass:{ x: [[.06, 0], [.12, 3, 'io2'], [.145, 0, 'io1'], [.345, 1.2], [.38, 0, 'o3']], show: [[.12, 1], [.14, 0], [.345, 0], [.36, 1]] },
  doorT: { z: [[.62, 0], [.64, -2.25, 'io2'], [.70, -2.25], [.73, 0, 'io2']] },
  doorR: { x: [[.415, 0], [.44, 2.3, 'io2'], [.66, 2.3], [.69, 0, 'io2']] },
};
export const LINES = { on: [[.115, 0], [.135, 1], [.156, 1], [.162, 0]], sink: [[.142, 0], [.16, 10.5, 'i2']] };
export const SKY = {
  wind:  [[0, .15], [.12, .15], [.34, .8], [.64, .8], [.86, .3], [1, .25]],
  storm: [[0, 0], [.12, 0], [.34, .8], [.62, 1], [.76, .45], [.86, .2], [1, 0]],
  rain:  [[.335, 0], [.38, 1], [.64, 1], [.70, .45], [.76, 0]],
  wet:   [[.335, 0], [.42, 1], [.80, 1], [.90, .75], [1, .5]],
  mist:  [[0, .35], [.3, .4], [.62, .5], [.74, 1], [.84, .9], [1, .45]],
  gap:   [[.86, 0], [.95, 1], [1, 1]],                         // the clouds open
  sun:   [[.87, 0], [.96, 1, 'io1'], [1, 1]],                  // the low warm beam on the timber front
  key:   [[0, 1], [.12, 1], [.34, .74], [.64, .74], [.84, .82], [1, .9]],
  lamps: [[0, 1], [.115, 1], [.14, 0], [.40, 0], [.44, 1], [1, 1]],   // windows come on one by one between the last two
  indoor:[[.50, 0], [.56, 1], [.63, 1], [.67, 0]],
  roofOff: [[.07, 0], [.11, 1], [.30, 1], [.34, 0], [.79, 0], [.83, .8], [.865, .8], [.89, 0]],
  smoke: [[.06, 1], [.09, 0], [.345, 0], [.38, 1], [.78, 1], [.79, 0], [.90, 0], [.92, 1]],
};
export const FLASH = { at: .61, back: .595, dur: .5 };        // lightning, once per pass
export const TITLE = [[0, 1], [.06, 1], [.08, 0]];
export const WORDS = [[0, 1], [.05, 1], [.075, 0]];
export const NOTES = [['idea', .085, .118], ['plan', .122, .158], ['build', .19, .38], ['done', .402, .44], ['comfort', .53, .58], ['views', .592, .638], ['nature', .79, .86], ['ready', .95, 2]];
export const FADE = .012;                                     // share of the scroll a caption takes to come and go
export const STAGES = { idea: .1, plan: .14, build: .24, done: .42, arrow: .18 };
export const DRAG = { out: 12, in: 15, back: 1.2 };            // degrees, and seconds to ease back
export const JUMP = 1.8;
export const STILLS = { top: 0, done: .435, comfort: .575, nature: .845 };   // reduced motion
const E = { none: x => x, io1: x => x, io2: x => x < .5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2, io3: x => x < .5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3, o3: x => 1 - (1 - x) ** 3, i2: x => x * x, sine: x => .5 - Math.cos(Math.PI * x) / 2 };
E.io1 = x => x * x * (3 - 2 * x); export const ease = (n, x) => (E[n] || E.none)(Math.max(0, Math.min(1, x)));
export function at(k, x) {      // monotone cubic, or the key's own ease
  const n = k.length; if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (x > k[i + 1][0]) i++;
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h; if (k[i + 1][2]) return k[i][1] + (k[i + 1][1] - k[i][1]) * ease(k[i + 1][2], t);
  const d = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => j === 0 ? d(0) : j === n - 1 ? d(n - 2) : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j)), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
