/* Every move on the page. A key is [percent, value, easing into it]; values never overshoot unless the easing says so. Lengths are the units of the brief. */
export const TRACK = 600;                                  // height of the scroll track in vh
export const INTRO = { to: 19, s: 8, hurry: 1.1 };          // the opening plays by itself, in seconds; scrolling hurries it
export const JUMP = 1.6;                                   // seconds, from scene to scene
export const PICK = { s: .8, ease: 'power3.inOut' };       // another bottle rises
export const SCENES = [19, 39, 70, 96], SPLIT = [24, 50, 78], STILLS = [20, 40, 70, 97];
export const SCORE = {
  r: [[0, 38], [22, 38], [30, 16, 'power3.inOut'], [52, 16], [62, 17, 'power4.inOut'], [70, 14, 'sine.inOut'], [76, 14.6, 'sine.inOut'], [86, 34, 'power3.inOut']],
  h: [[0, 4], [22, 4], [30, 5, 'power3.inOut'], [52, 5], [62, 4, 'power4.inOut'], [76, 4], [86, 6, 'power3.inOut']],
  az: [[0, 0], [30, 0], [42, 25, 'sine.inOut'], [46, 27, 'power2.out'], [52, 27], [62, 196, 'power4.inOut'], [76, 196], [86, 360, 'power3.inOut']],
  yaw: [[0, 0], [30, 0], [42, 140, 'sine.inOut'], [46, 150, 'power2.out'], [52, 150], [62, 196, 'power4.inOut'], [76, 196], [86, 340, 'power3.inOut'], [94, 360, 'power2.out']],
  spot: [[0, 18], [3, 18], [12, -18, 'sine.inOut'], [16, 0, 'sine.inOut']],   // along the shelf, right to left, then back to the middle
  beam: [[0, 0], [3.2, 1, 'power2.inOut'], [46, 1], [51, .5, 'sine.inOut'], [56, 0, 'sine.in'], [78, 0], [87, 1, 'sine.inOut']],
  row: [[0, 1], [22, 1], [29, 0, 'power2.inOut'], [79, 0], [88, 1, 'sine.inOut']],   // how much of the four neighbours is left in the light
  glow: [[0, 0], [13, 0], [18, .6, 'expo.out'], [46, .6], [54, 0, 'sine.inOut'], [80, 0], [90, .6, 'sine.out']],
  blur: [[0, 0], [22, 0], [29, 1, 'power3.inOut'], [50, 1], [58, .30, 'sine.inOut'], [76, .30], [84, 0, 'sine.inOut']],
  streak: [[0, 0], [30, 0], [35, 1, 'sine.inOut'], [39, 1], [44, 0, 'sine.inOut']],
  ripple: [[0, .03], [30, .03], [42, .06, 'sine.inOut'], [50, .03, 'sine.inOut']],
  city: [[0, 0], [48, 0], [60, 1, 'power2.inOut'], [76, 1], [83, 0, 'power3.inOut']],
  wave: [[0, 0], [54, 0], [67, 1, 'sine.out']],            // lights come on from the tower outward
  trace: [[0, 0], [56, 0], [66, 1, 'sine.inOut']],         // the tower's edge lights, bottom to top
  spread: [[0, 1], [22, 1], [30, 2.6, 'power3.inOut'], [79, 2.6]],
  lift: [[0, 0], [86, 0], [94, 1, 'back.out(1.2)']],
  gap: [[0, 9], [76, 9], [86, 6.8, 'power3.inOut']],
};
export const BACK = { from: 79, len: 6, each: 1.1 };       // the four slide home one after another
/* the middle of the hero bottle on the screen, k = size, w = width of view for upright screens */
export const PLACE = {
  wide: { x: [[0, .5], [22, .5], [30, .36, 'power3.inOut'], [52, .36], [62, .28, 'power4.inOut'], [76, .28], [86, .325, 'power3.inOut']], y: [[0, .545], [22, .545], [30, .5, 'power3.inOut'], [52, .5], [62, .53, 'power4.inOut'], [76, .53], [86, .66, 'power3.inOut']], k: [[0, .78], [22, .78], [30, .79, 'power3.inOut'], [52, .79], [62, 1, 'power4.inOut'], [76, 1], [86, .60, 'power3.inOut']], f: [[0, 1]] },
  tall: { x: [[0, .47], [22, .47], [30, .5, 'power3.inOut'], [76, .5], [86, .465, 'power3.inOut']], y: [[0, .60], [22, .60], [30, .33, 'power3.inOut'], [52, .33], [62, .42, 'power4.inOut'], [76, .42], [86, .49, 'power3.inOut']], k: [[0, .238], [22, .238], [30, .62, 'power3.inOut'], [52, .62], [62, 1, 'power4.inOut'], [76, 1], [86, .265, 'power3.inOut']], f: [[0, 1], [52, 1], [62, .56, 'power4.inOut'], [76, .56], [86, 1, 'power3.inOut']] },
};
/* words: [in from, in to, out from, out to] and how far they travel in px */
export const WORDS = {
  tag: { t: [12.5, 16, 22, 26], y: 24 }, h1: { t: [13, 17, 22, 26], y: 24 }, p1: { t: [14.5, 18.5, 22, 25.5], y: 24 },
  h2: { t: [27, 32, 42, 46.5], y: 24 }, p2: { t: [28.5, 33.5, 42, 46], y: 24 },
  h3: { t: [62, 69, 71, 76], words: 1 }, card: { t: [87, 94, 101, 102], x: 32 },
};
export const HALO = [94, 99];                              // the button's border lights up once
