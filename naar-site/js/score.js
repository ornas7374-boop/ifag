/* The whole film in seconds of the reference clip. Screen positions are pixels in a 960x600 frame. */
export const FLAVOURS = [
  { name: ['Night', 'Berry'], body: '#123a86', deep: '#0a1f55', acc: '#4f9bff', spot: '#2f63c9', in: '#2c86e6', dir: 'Blueberry and blackcurrant with a cold finish. The first one we made, and still the late shift favourite.' },
  { name: ['Lime', 'Mint'], body: '#0f4a3f', deep: '#07302b', acc: '#35c08a', spot: '#2fa688', in: '#00aed2', dir: 'The freshest NAAR in the range. Lime brings the bite, garden mint cools it right back down.' },
  { name: ['Mango', 'Chili'], body: '#ee5316', deep: '#b9330a', acc: '#ffb14a', spot: '#e0702a', in: '#e08a12', dir: 'Ripe mango first, then a slow warmth at the back of the throat. The one that earned the name.' },
  { name: ['Pink', 'Guava'], body: '#c81fb4', deep: '#8d0f86', acc: '#ff8df0', spot: '#bb3fae', in: '#a13fe0', dir: 'Soft guava, a little rose, plenty of fizz. Sweet to smell, dry to drink.' },
  { name: ['Red', 'Pome'], body: '#b3164a', deep: '#6d0b33', acc: '#ff6a92', spot: '#b52a55', in: '#e0355f', dir: 'Pomegranate with sour cherry. Sharp, dark and a bit dramatic.' },
  { name: ['Black', 'Grape'], body: '#37299b', deep: '#1e1560', acc: '#9d86ff', spot: '#5a46c4', in: '#4c62f0', dir: 'Deep grape, lightly tannic, like juice that stayed up late.' }];
export const INSIDE = [
  { tag: 'Less sweet, more taste', h: ['Less', 'sugar'], p: 'A lighter recipe that uses cane sugar only, chosen for where it comes from and how it feels in the mouth.', icon: 'M8 21c0-7 2-12 8-18M8 21c0-5-1-8-4-11M9 14c3 0 6-1 8-4M10 9c-2-2-3-4-3-6' },
  { tag: 'Picked, not mixed in a lab', h: ['Natural', 'flavours'], p: 'We choose each fruit for its punch, then press and blend it into flavours that come from plants.', icon: 'M12 3c5 5 7 8 7 11a7 7 0 0 1-14 0c0-3 2-6 7-11zM12 21c-3-3-3-6 1-9' },
  { tag: 'Slow start, long run', h: ['Caffeine from', 'coffee beans'], p: 'For the energy we use green coffee beans, a natural source of caffeine, rounded out with guarana.', icon: 'M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 3c-3 5 3 8 0 18' },
  { tag: 'A leaf does the rest', h: ['Stevia'], p: 'To finish the cane sugar we add stevia, a sweetener from a leaf, so it stays soft without the sticky end.', icon: 'M12 21v-9M12 14C7 14 4 11 4 6c5 0 8 3 8 8zM12 12c0-4 3-7 8-7 0 5-3 8-8 8M6 21h12' }];
/* Main can: t, x, y, height, roll, pitch, turn */
export const CAN = [[0, 480, 308, 290, 8, -21, 12], [1.45, 480, 305, 290, 8, -21, 12], [1.6, 484, 302, 290, 6, -13, 13], [1.7, 490, 312, 300, 5, -8, 16], [1.8, 486, 322, 370, 8, -3, 20], [1.9, 490, 345, 450, 12, 3, 24], [2.0, 498, 375, 540, 15, 7, 27], [2.2, 503, 398, 590, 17.5, 9, 30], [2.6, 505, 400, 605, 19.5, 10, 32], [2.7, 502, 392, 590, 18, 9, 16], [2.8, 498, 385, 565, 16, 9, -14], [2.9, 499, 390, 560, 13, 8, -66], [3.0, 500, 398, 560, 11, 8, -140], [3.3, 502, 436, 590, 9, 7, -172], [3.8, 502, 436, 595, 8, 7, -170], [4.0, 483, 420, 600, 0, 7, -168], [4.25, 474, 408, 600, -4.5, 7, -166], [4.7, 474, 400, 600, -5, 7, -164], [4.85, 480, 355, 590, 4, 7, -165], [5.1, 482, 320, 560, 12, 6, -168], [5.45, 482, 320, 560, 12, 5, -167], [5.6, 480, 258, 585, 0, 3, -166], [5.8, 488, 245, 588, -5, 0, -165], [6.15, 489, 244, 575, -5, -4, -160], [6.3, 490, 260, 485, -4, -5, -148], [6.4, 488, 260, 440, -4.5, -5, -96], [6.5, 480, 274, 400, -6, -5, -36], [6.6, 477, 280, 385, -6, -4, -2], [6.8, 476, 297, 366, -5, -3, 12], [7.3, 477, 298, 362, -5, -3, 14], [7.45, 490, 285, 320, -2, -3, 14], [7.6, 500, 267, 242, 2, -4, 14], [7.7, 488, 280, 230, 5, -3, 14], [7.85, 475, 297, 222, 6, 0, 14], [8.6, 470, 305, 215, 6, 2, 16], [9.4, 480, 470, 300, 0, -4, 12], [10, 480, 470, 300, 0, -4, 12]];
/* Spin of flavours: ring offset d -> x, y, height, roll, pitch, turn */
export const RING = [[-6, -290, 318, 170, -10, -24, 200], [-5, -190, 330, 180, 6, -24, 60], [-4, -90, 325, 190, -9, -24, 260], [-3, 28, 330, 205, -6, -25, 200], [-2, 152, 350, 232, -7, -26, -82], [-1, 298, 345, 255, -8, -27, -14], [0, 480, 305, 290, 8, -21, 12], [1, 660, 264, 256, 0, -19, 52], [2, 808, 262, 232, -5, -23, 130], [3, 925, 285, 206, 8, -24, 175], [4, 1050, 300, 190, 9, -24, 220], [5, 1160, 290, 180, -6, -24, 40], [6, 1260, 300, 170, 8, -24, 200]];
/* Line-up: offset d -> dy, height, roll, pitch, turn */
export const LINE = [[-9, 150, 170, -5, -48, -8], [-6, 104, 190, -4, -42, -8], [-5, 86, 200, -4, -38, -6], [-4, 66, 206, -3, -33, -2], [-3, 46, 209, 1, -26, 4], [-2, 30, 212, 4, -17, 8], [-1, 14, 214, 6, -8, 12], [0, 0, 215, 6, 2, 16], [1, -14, 212, 4, 12, 18], [2, -28, 212, 1, 23, 18], [3, -43, 212, -4, 33, 18], [4, -57, 212, -13, 42, 18], [5, -70, 212, -23, 50, 18], [6, -80, 210, -31, 57, 18], [9, -100, 200, -44, 66, 18]];
export const SPREAD = [[7.5, 640], [7.6, 480], [7.7, 312], [7.8, 183], [7.9, 116], [8.0, 97], [8.2, 91], [8.7, 88], [9.4, 116], [10, 116]];
export const SLIDE = [[1.42, 0], [1.5, 14], [1.6, 80], [1.7, 270], [1.8, 560], [2, 900]];
/* Scroll stage -> clip second. Whole numbers are resting places. */
export const PACE = [[0, 1.4], [.12, 1.45], [.75, 2.15], [1, 2.35], [1.25, 2.6], [1.75, 3.3], [2, 3.5], [2.25, 3.8], [2.75, 4.3], [3, 4.5], [3.25, 4.7], [3.75, 5.15], [4, 5.3], [4.25, 5.45], [4.75, 5.85], [5, 6], [5.2, 6.12], [5.85, 6.85], [6, 7.05], [6.2, 7.3], [6.85, 8.1], [7, 8.35], [7.2, 8.6], [7.9, 9.4], [8, 9.6]];
/* Progress line, as in the clip */
export const LINE_AT = [[1.4, 0], [1.8, .06], [2.4, .11], [3, .17], [3.8, .21], [4.6, .295], [4.8, .34], [5.4, .385], [5.6, .43], [6.1, .47], [6.5, .52], [7.2, .54], [7.6, .6], [8.4, .65], [9.4, 1]];
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* Smooth read of a table: monotone cubic, so nothing overshoots between keys. */
export function read(T, x, col, out = []) {
  const n = T.length; if (x <= T[0][0]) return col ? T[0][col] : T[0].slice(1); if (x >= T[n - 1][0]) return col ? T[n - 1][col] : T[n - 1].slice(1);
  let i = 0; while (x > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = T[i - 1], q = T[i + 2], one = c => {
    const s = (b[c] - a[c]) / h, sp = p ? (a[c] - p[c]) / (a[0] - p[0]) : 0, sq = q ? (q[c] - b[c]) / (q[0] - b[0]) : 0, m = (u, v) => u * v <= 0 ? 0 : 2 * u * v / (u + v), m0 = m(sp, s), m1 = m(s, sq), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * m1; };
  if (col) return one(col); for (let c = 1; c < a.length; c++) out[c - 1] = one(c); return out;
}
