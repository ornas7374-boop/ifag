// Everything is timed in seconds of the reference clip.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function key(k, t) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i]; return x + (y - x) * (t - a) / (b - a); }
  return k[k.length - 1][1];
}
// clip second -> page scroll, in viewport heights
export const SCROLL = [[0, 0], [1.07, 1.45], [1.33, 2.6], [2.35, 3.45], [3.3, 4.95], [3.9, 5.6]];
export const secAt = s => key(SCROLL.map(([a, b]) => [b, a]), s);
export const scrollAt = t => key(SCROLL, t);
// clip second -> frame: 0-29 crater, 29-51 into the stone, 52-85 out onto the hand
export const MOON = [[0, 0], [1.07, 29], [1.2, 38], [1.33, 47], [1.5, 51]];
export const HAND = [[2.35, 0], [2.53, 9], [2.8, 14.5], [3.07, 20], [3.3, 27], [3.9, 33]];
export const CUT = [2.28, 2.42];              // same stone, new place
// copy: in from, in to, out from, out to
export const COPY = [[-1, -.9, .82, 1.07], [1.09, 1.13, 1.25, 1.31], [1.36, 1.45, 2.2, 2.32], [2.72, 2.82, 3.1, 3.2], [3.26, 3.36, 9, 9.1]];
export const FLY = .92;                       // seconds, cave to ring
export const OUT = .75;
