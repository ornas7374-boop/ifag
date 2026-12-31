// Every duration, delay, ease and scroll range on the page. Nothing about timing lives anywhere else.
// Opening film: [target, from, to, start s, end s, ease, stagger s]
export const OPEN = [
  ['sky',    { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1 }, 0, 1.4, 'power2.out'],
  ['letter', { y: 120, opacity: 0 },      { y: 0, opacity: 1 },     .4, 1.8, 'expo.out', .06],
  ['house',  { x: -80, y: 40, opacity: 0 }, { x: 0, y: 0, opacity: 1 }, 1.0, 2.2, 'power3.out'],
  // 2.2 to 2.6: nothing moves
  ['lamps',  { opacity: 0 },              { opacity: 1 },           2.6, 3.4, 'sine.inOut'],
  ['enter',  { y: 24, opacity: 0 },       { y: 0, opacity: 1 },     2.9, 3.6, 'power2.out', .12],
  ['bar',    { scaleX: 0 },               { scaleX: .68 },          2.9, 3.6, 'power2.out'],
];
// Scrubbed tracks: value against progress 0..1 of the section crossing the screen.
//   range: [section edge, screen edge] at the start and at the end
export const TRACKS = {
  skyY:    { of: 'hero',    range: ['top top', 'bottom top'],       keys: [[0, 0], [1, -60]] },
  wordY:   { of: 'hero',    range: ['top top', 'bottom top'],       keys: [[0, 0], [1, -180]] },
  houseY:  { of: 'hero',    range: ['top top', 'bottom top'],       keys: [[0, 0], [1, -40]] },
  night:   { of: 'houses',  range: ['top bottom', 'bottom bottom'], keys: [[0, 0], [1, 1]] },
  ghostX:  { of: 'living',  range: ['top bottom', 'bottom top'],    keys: [[0, 8], [1, -8]] },
  listRot: { of: 'living',  range: ['top bottom', 'top top'],       keys: [[0, 8], [.35, 8], [1, 0]] },
  line:    { of: 'steps',   range: ['top 75%', 'bottom 60%'],       keys: [[0, 0], [1, 1]] },
};
export const ON = {   // things that play once, when they arrive
  count:    { start: 'top 70%', dur: 1.6, ease: 'power1.out' },
  unmask:   { start: 'top 80%', dur: .9, overlap: .15, ease: 'power3.inOut', from: 'inset(100% 0% 0% 0%)', to: 'inset(0% 0% 0% 0%)' },
  thumb:    { dur: .7, ease: 'back.out(1.2)', from: .6 },
  flip:     { start: 'top 85%', dur: .8, ease: 'power2.out', stagger: .08, rotationX: 20, y: 40 },
  bars:     { start: 'top 70%', dur: 1.2, ease: 'power2.out' },
  windows:  { start: 'top 25%', gap: .25, dur: .5, ease: 'sine.inOut' },
  headline: { dur: 1.2, ease: 'expo.out', spacing: .08 },
};
export const HAND = {   // what answers the pointer
  tilt: { deg: 4, lerp: .1 }, cursor: { dur: .3, ease: 'power2.out', small: 12, big: 64 }, scroll: { lerp: .08, jump: 1.4 }, dialog: .3,
};
export const STILL = .3;   // reduced motion: one plain fade
// monotone cubic (Fritsch-Carlson): never passes a key's value on the way to the next
export function read(k, x) {
  const n = k.length; if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (x > k[i + 1][0]) i++;
  const d = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const m = j => j === 0 ? d(0) : j === n - 1 ? d(n - 2) : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j));
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
