// All timing and all carousel geometry live here as tables. Times are milliseconds.
// Read with a monotone cubic, so a value never overshoots between two rows.
export function mono(k, x, c = 1) {
  const n = k.length; if (x <= k[0][0]) return k[0][c]; if (x >= k[n - 1][0]) return k[n - 1][c];
  let i = 0; while (x > k[i + 1][0]) i++;
  const s = (j) => (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * k[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
export const INTRO = {
  room: [[0, 0], [400, 1]],
  bar: [[200, 0], [700, 1]],
  front: [[400, 0], [1000, 1]],
  fan: [[600, 0], [1200, 1]],
  rest: [[900, 0], [1300, 1]],
  end: 1300,
};
export const CARD = { ms: 500, ease: [.22, .8, .24, 1] };
export const FLOAT = { ms: 8000, px: 4 };
export const TILT = { deg: 3, follow: .07 };
export const OPEN = { ms: 480, close: 360 };
// distance from the front | x (card widths) | z (card widths) | turn (deg) | scale | opacity | shade | drop (card widths)
export const RING = [
  [0, 0, 0, 0, 1, 1, 0, 0],
  [1, .533, -.286, 28, .80, 1, .04, .062],
  [2, 1.0, -.60, 40, .745, 1, .08, .075],
  [3, 1.06, -1.10, 48, .64, 0, .5, .08],
];
// where the short caption starts inside a side card, as a share of its width
export const CAPTION = { left: [[1, 8], [2, 5.5]], right: [[1, 57], [2, 57]] };
export function bezier([x1, y1, x2, y2]) {
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, t = x; for (let i = 0; i < 22; i++) { f(x1, x2, t) < x ? a = t : b = t; t = (a + b) / 2; } return f(y1, y2, t); };
}
