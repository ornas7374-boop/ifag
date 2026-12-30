// The film, measured from the clip. Screen units: a 640 x 360 sheet, focal length 1134. The dial's radius is 1.
// key: [u, x, y, z, tilt away from the reader, direction the dial faces (90 = up the screen), turn about its own axis]
export const LOADER = [.322, .122, -6.3, 48.6, 90, 0];          // the hands' pivot, before the watch is shown
export const WIDE = [
  [0, .265, -.012, -5.22, 53, 90, 0], [.16, .24, -.07, -5.36, 53.6, 92, 4], [.27, .220, -.135, -5.59, 54.6, 95.8, 12], [.38, .181, -.24, -6.49, 58.1, 112.2, 40], [.48, .115, -.215, -6.95, 59, 120, 56],
  [.55, .015, -.152, -7.40, 60.2, 127.6, 61], [.61, -.04, -.11, -7.60, 61.3, 131.2, 63], [.68, -.33, .05, -8.45, 60, 143, 66], [.76, -.717, .247, -9.28, 61, 154.4, 69], [.84, -.93, .299, -9.59, 62.7, 160.7, 71],
  [.92, -1.2, .30, -9.84, 65.4, 166, 72], [1, -1.224, .22, -9.98, 67.4, 171.6, 73]];
export const TALL = [ // portrait screens: the watch opens downwards instead
  [0, -.05, .24, -9.6, 50, 90, 0], [.2, -.04, .28, -9.7, 50, 92, 6], [.4, .0, .55, -10.2, 55, 89, 22], [.6, .0, .85, -10.8, 62, 87, 40], [.8, 0, 1.12, -11.4, 69, 87, 52], [1, .0, 1.22, -11.8, 73, 87, 58]];
export const RIGHT = [.86, .02, -7.2, 40, 64, -14], RIGHT_TALL = [-.06, 1.12, -10.6, 46, 84, -8]; // closed again, beside the form
// how far each part travels along the axis, and how the hands and the dial wheels run ahead of the rest
export const TRAVEL = { second: .92, minute: .74, hour: .57, motion: -.04, minutewheel: -.04, dial: 0, feet: 0, cock: -.72, balance: -1.0, spring: -.90, bridge: -1.40, barrelbridge: -1.46, ratchet: -1.34, crownwheel: -1.34, center: -1.62, third: -1.74, fourth: -1.72, idle: -1.80, palletcock: -2.26, escape: -2.36, fork: -2.36, cover: -2.54, barrel: -2.82, plate: -3.2, crown: -3.2 };
export const EASE_ALL = [[0, 0], [.27, 0], [.38, .02], [.48, .08], [.55, .15], [.61, .19], [.68, .36], [.76, .60], [.84, .83], [.92, .97], [1, 1]];
export const EASE_HANDS = [[0, 0], [.2, 0], [.27, .06], [.38, .42], [.48, .64], [.55, .76], [.61, .80], [.76, .92], [1, 1]];
export const LABELS = [
  ['hands', 'Hands', 'All most people<br>ever see.', .62, 'hour', [0, .46]], ['dial', 'Dial', 'Twelve marks and<br>a clear view.', .70, 'dial', [-.55, -.82]], ['balance', 'Balance', 'The pulse. Five<br>beats a second.', .77, 'cock', [-.775, -.05]],
  ['train', 'Wheel train', 'Slows the spring<br>down to hours.', .85, 'idle', [0, -.42]], ['escapement', 'Escapement', 'Where the tick<br>comes from.', .90, 'palletcock', [-.3, -.02]], ['barrel', 'Barrel', 'Two days of push,<br>coiled up.', .94, 'barrel', [.1, .05]], ['plate', 'Main plate', 'Everything is<br>screwed to this.', .97, 'plate', [-.2, -.85]]];
export const FAULTS = [
  { q: 'It won’t start', price: 85, part: 'Mainspring', days: 6, light: ['barrel', 'cover', 'ratchet', 'crownwheel'], at: ['ratchet', 0, 0], act: 'stop' },
  { q: 'It gains time', price: 45, part: 'Hairspring', wait: 'while you wait', light: ['balance', 'spring', 'cock'], at: ['balance', -.27, -.10], act: 'fast' },
  { q: 'It went swimming', price: 120, part: 'Strip, dry, oil', days: 12, light: ['plate', 'center', 'third', 'fourth', 'idle', 'barrel'], at: ['plate', -.55, -.35], act: 'wet' },
  { q: 'The crystal cracked', price: 60, part: 'Crystal', days: 3, light: ['dial'], at: ['dial', -.93, -.3], act: 'glass' },
  { q: 'It was my father’s', price: 290, part: 'All 128 parts', days: 21, light: null, at: ['bridge', .03, -.45], act: 'all' }];
const mix = (a, b, t) => a + (b - a) * t;
export function curve(K, u) { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1], t = Math.max(0, Math.min(1, (u - a) / (b - a))), p = K[i - 1] || K[i], n = K[i + 2] || K[i + 1], h = b - a, m0 = p === K[i] ? (y - x) / h : (y - p[1]) / (b - p[0]), m1 = n === K[i + 1] ? (y - x) / h : (n[1] - x) / (n[0] - a), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * y + (t3 - t2) * h * m1; }
export const track = (K, u) => [1, 2, 3, 4, 5, 6].map(c => curve(K.map(k => [k[0], k[c]]), u));
export const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
