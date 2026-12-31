// Every duration, delay, ease and scroll range on the page. Nothing about timing lives anywhere else.
// The opening: [target, key, from, to, start s, end s, ease, stagger s]
export const OPEN = [
  ['gl', 'sky',     0,   1, 0,   1.2, 'power2.out'],     // sky fades in
  ['gl', 'skyZoom', .08, 0, 0,   1.2, 'power2.out'],     // and settles from 1.08
  ['gl', 'rise',    40,  0, .4,  1.6, 'expo.out'],       // lettering comes up 40 px
  ['gl', 'reveal',  0,   1, .4,  1.6, 'expo.out'],       // out of a mask, from the bottom
  ['gl', 'slide',   -60, 0, .9,  2.0, 'power3.out'],     // the house slides in
  ['gl', 'front',   0,   1, .9,  1.7, 'power2.out'],
  ['gl', 'near',    -.04, 0, .9, 2.0, 'power3.out'],     // and comes forward
  ['gl', 'lights',  0,   1, 1.7, 2.5, 'sine.inOut'],     // somebody is home
  ['.enter', 'text', 20, 0, .9,  2.0, 'power2.out', .08],
  ['.bar', 'bar',   0,  .75, 1.8, 2.4, 'power3.inOut'],
];
// Scrubbed tracks. Hero: x is scroll in screen heights. The others: progress 0..1 between two scroll positions.
export const HERO = {
  dolly: [[0, 0], [.55, 1], [.9, 0], [1.1, 0]],          // in 180, back on the slide at 90, held to 110
  text:  [[0, 1], [.06, 1], [.24, 0], [.7, 0], [.9, 1], [1.1, 1]],
  hold: 1.1,
};
export const LAYERS = {   // at full dolly: [share of the frame height, scale]
  sky: [-.02, 1.02], letters: [-.05, 1.05], ridge: [-.01, 1.07], house: [.04, 1.15], grass: [.10, 1.26],
};
export const TRACKS = {
  tilt2:  { at: '#about .big',  range: ['top bottom', '+=40%'],      keys: [[0, 8], [1, 0]], ease: 'sine.inOut' },
  photo4: { at: '#homes .main', range: ['top bottom', 'center 68%'], keys: [[0, .9], [1, 1]] },
  side4:  { at: '#homes .main', range: ['top 90%', 'center 62%'],    keys: [[0, 120], [1, 0]] },
  word5:  { at: '#life',        range: ['top 90%', 'top 10%'],       keys: [[0, 200], [1, 0]] },
  valley: { at: '#life',        range: ['top bottom', 'top 10%'],    keys: [[0, 1], [1, 0]] },
  peak:   { at: '#life',        range: ['top 90%', 'top 15%'],       keys: [[0, 6], [1, 0]], ease: 'power2.out' },
  rule6:  { at: '#path',        range: ['top 66%', '+=56%'],         keys: [[0, 0], [1, 1]] },
  ghost:  { at: '#docs',        range: ['top bottom', 'bottom top'], keys: [[0, 4], [1, -4]] },
  disc:   { at: '#asset',       range: ['top 80%', 'bottom 60%'],    keys: [[0, 0], [1, 1]] },
};
export const DISC = { deg: 4, push: .1 };
export const ON = {   // things that play once, when they arrive
  count:  { start: 'top 88%', dur: 1.2, gap: 1.0, ease: 'power1.out' },
  bars:   { start: 'top 92%', dur: 1.2, ease: 'power3.inOut' },
  cols:   { start: 'top 92%', y: 80, step: .06, len: .4 },            // scrubbed: shares of the screen
  pop:    { dur: .5, ease: 'back.out(1.4)' },
  cards:  { start: 'top 82%', y: 30, dur: .7, gap: .06, ease: 'power2.out' },
  rows:   { start: 'top 78%', y: 16, dur: .7, gap: .12, ease: 'power2.out' },
  last:   { start: 'top 30%', y: 30, dur: 1.4, ease: 'expo.out', glow: 2.2, glowEase: 'sine.inOut' },
};
export const LAST = { hold: .25 };                       // screens the closing slide stays put
export const HAND = {
  lean: { x: 12, y: 8, lerp: .08, small: .5 },           // px between the nearest and the farthest thing
  drift: { px: 30, loop: 26 },                           // clouds
  passing: 26,                                           // px a photo's depth moves while it crosses the screen
  scroll: { lerp: .09, jump: 1.4 },
};
export const STILL = .3;                                 // reduced motion: one plain fade
// monotone cubic (Fritsch-Carlson): never passes a key's value on the way to the next
export function read(k, x) {
  const n = k.length; if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (x > k[i + 1][0]) i++;
  const d = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const m = j => j === 0 ? d(0) : j === n - 1 ? d(n - 2) : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j));
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
