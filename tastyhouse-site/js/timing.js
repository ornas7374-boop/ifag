/* All timing in one place, in seconds of film. 0 to 5 plays by itself, 5 to 16.2 follows the scroll. */
export const AUTO = 5, END = 16.2;
/* picture pixels: the top of the design, 1024 wide, moved by 48 and 110 inside table.webp (1120 x 790) */
export const LAYER = { table: [0, 0, 1120, 790], salad: [640, 324, 476, 236], steak: [8, 332, 612, 234] };

// scene A: the table. time, value
export const DRAW = [[0, 0], [.35, .12], [1.9, 1]];                    // gold outlines trace the food
export const FILL = [[.9, 0], [1.4, .42], [2.05, 1.15]];               // the steak plate takes its colour, from the inside out
export const SPREAD = [[1.7, 0], [2.4, .3], [3.3, .85], [3.9, 1.25]];  // the table spreads out as a growing circle
export const FLASH = [[3.2, 0], [3.45, 1], [4.3, .0]];
export const OPEN = [[2.95, 0], [3.7, 1], [4.05, .92], [4.9, 0], [5.15, 0], [5.9, 1.5], [6.1, 1.9]];   // the bricks slide apart and settle
export const CAMA = [ // time, x, y (picture px from the resting centre), distance, tilt (degrees)
  [0, -150, -120, .50, 16], [.9, -165, -112, .56, 13], [2, -120, -80, .72, 8], [3.3, -30, -20, .93, 2.5], [4.2, 0, 0, 1.01, 0], [5, 0, 0, 1, 0], [5.4, 0, -6, .95, -1], [6.1, 0, -40, .62, -6]];
export const TITLE = { food: 3.35, second: 3.75, rule: 4.05, line: 4.25, out: [5.12, 5.55] };

// smoke wipes: in, full, full, out
export const WIPES = [[5.2, 5.62, 5.72, 6.15], [9.1, 9.45, 9.55, 9.95], [14.55, 14.8, 14.85, 15.25]];

// scene C: four dishes rise through the frame. start, slow, slow end, gone
export const DISH = [[5.75, 6.25, 6.65, 7.1], [6.6, 7.1, 7.5, 7.95], [7.45, 7.95, 8.35, 8.8], [8.3, 8.8, 9.15, 9.6]];

// scene D: falling through the rings
export const FALL = [[9.45, 34], [10, 30], [10.8, 20], [11.6, 7], [12.05, 0], [12.4, -8]];
export const TILT = [[9.5, 24], [10.4, 20], [11.6, 5], [12, 0]];

// scene E: grains gather into the plate
export const RISE = [[11.7, 90], [12.1, 82], [12.6, 38], [13, 9], [13.35, 0]];
export const GATHER = [[11.8, 0], [12.2, .06], [12.7, .55], [13.15, .92], [13.4, 1]];
export const SOLID = [[13.05, 0], [13.6, 1]];
export const TURN = [[13, -9], [13.8, 7], [14.5, -3], [14.9, 0], [16.2, 0]];
export const BADGE = [13.35, 14.0, 14.5, 14.75];

// scene F: the plate drops into the page and the page locks together from the bottom row up
export const LAND = [[14.55, 0], [14.9, .35], [15.4, .92], [15.7, 1]];
export const LOCK = { from: 14.75, row: .17, dur: .5 };                // rows 0 (bottom) to 5 (top)

/* scroll stage -> second. Whole numbers are places to rest. */
export const PACE = [[0, 5], [.18, 5.14], [.8, 6.1], [1, 6.42], [1.2, 6.55], [1.8, 7.15], [2, 7.28], [2.2, 7.42], [2.8, 8.0], [3, 8.12], [3.2, 8.28], [3.8, 8.85], [4, 8.96], [4.2, 9.1], [4.8, 10.1], [5.4, 11.3], [6, 12.3], [6.4, 13.1], [6.8, 13.7], [7, 13.95], [7.35, 14.4], [7.6, 14.62], [8.6, 16.2]];
export const STAGES = 8.6, PER = { wide: 1, phone: .86 };              // the last stage is exactly one screen

export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* Monotone cubic, so nothing overshoots between keys. */
export function read(T, x, c = 1) {
  const n = T.length; if (x <= T[0][0]) return T[0][c]; if (x >= T[n - 1][0]) return T[n - 1][c];
  let i = 0; while (x > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = T[i - 1], q = T[i + 2], s = (b[c] - a[c]) / h;
  const sp = p ? (a[c] - p[c]) / (a[0] - p[0]) : 0, sq = q ? (q[c] - b[c]) / (q[0] - b[0]) : 0, m = (u, v) => u * v <= 0 ? 0 : 2 * u * v / (u + v), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m(sp, s) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * m(s, sq);
}
