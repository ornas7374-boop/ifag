// Every value is keyed in tenths of a second of the reference clip (0 to 150).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function key(k, t) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i]; return x + (y - x) * (t - a) / (b - a); }
  return k[k.length - 1][1];
}
// clip time -> page scroll, in viewport heights
export const SCROLL = [[0, 0], [8, .12], [19, 1.2], [33, 3.9], [39.5, 5], [52, 6.4], [98, 10.8], [112, 12.2], [133, 14.7], [150, 16.7]];
export const END = 150;
export const scrollFor = f => key(SCROLL, f);
export const frameFor = s => key(SCROLL.map(([a, b]) => [b, a]), s);
export const HERO_Y = [[8, 0], [10, -.08], [12, -.30], [14, -.48], [16, -.71], [18, -.93], [19, -1.02]];
export const S3_Y = [[31, 1], [32, .78], [34, .49], [36, .28], [38, .05], [39, 0]];
export const PAN = [[40, 0], [42, -.03], [44, -.16], [46, -.22], [48, -.275], [51, -.40], [54, -.515], [57, -.66], [60, -.86], [66, -1.25]];
export const COURT_Y = [[132, 0], [134, -.39], [136, -.79], [138, -1.05]];
// live sock: screen x, y (share of the viewport), scale, scatter
export const SOCK = {
  x: [[8, .932], [12, .945], [14, .97], [16, .87], [18, .66], [20, .47], [24, .47], [34, .47]],
  y: [[8, .875], [10, .86], [12, .80], [14, .68], [16, .60], [18, .52], [20, .50], [24, .52], [28, .48], [32, .53], [34, .50]],
  s: [[8, .15], [12, .17], [14, .42], [16, .55], [18, .72], [20, .80], [22, .80], [24, .44], [28, .47], [34, .46]],
  scatter: [[11, 0], [13, .35], [16, .55], [20, 1], [22, 1], [24.4, 0]],
};
export const CHAPTERS = [
  { f: 0, id: 'top', name: 'Tip-off' }, { f: 22, id: 'court', name: 'On the court' }, { f: 36.5, id: 'tech', name: 'The tech' },
  { f: 107, id: 'branding', name: 'Branding' }, { f: 134, id: 'players', name: 'Players' }, { f: 146, id: 'gear', name: 'Get gear' }, { f: 999, id: 'quote', name: 'Buzzer' },
];
