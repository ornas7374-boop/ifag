/* Every move on the page. Scroll is a percentage of the track. A key is [scroll, value, easing into it]. */
export const TRACK = { wide: 700, phone: 500 };          // height of the scroll track in vh
export const INTRO = { beam: 1.6, ease: 'power2.inOut' }; // the light comes up on load, not on scroll
export const JUMP = 1.4;                                  // seconds, from scene to scene
export const SCENES = [13.5, 41, 74, 95];                 // where each scene reads best; the counter and the arrows stop here
export const SPLIT = [18, 53, 80];                        // the counter changes here
export const SCORE = {
  z: [[0, 7], [4, 7], [12, 6, 'sine.inOut'], [22, 6], [34, 7.5, 'expo.inOut'], [53, 7.5], [60, 5.8, 'power4.inOut'], [76, 5.8], [84, 6.4, 'sine.out']],
  tilt: [[0, -4], [4, -4], [12, 0, 'sine.inOut'], [64, 0], [76, 8, 'power2.out'], [84, 0, 'sine.out']],
  orbit: [[0, 0], [16, 0], [22, 10, 'power2.inOut'], [40, 10], [48, 24, 'sine.inOut'], [53, 24], [60, 0, 'power4.inOut']],
  yaw: [[0, -8], [16, -8], [22, 12, 'power2.inOut'], [53, 12], [60, -6, 'power4.inOut'], [84, -6], [92, 0, 'power3.out']],
  glint: [[0, 0], [4, 0], [12, 1, 'sine.inOut']],         // the bright line running down the edges
  glow: [[0, 0], [4, 0], [12, .35, 'sine.inOut'], [55, .35], [58.6, .6, 'power2.in'], [61, .35, 'power2.out']],
  beam: [[0, 1], [48, 1], [50, .7, 'sine.inOut'], [53, .7], [56, 1, 'sine.inOut']],
  part: [[0, 0], [22, 0], [34, .55, 'expo.inOut'], [53, .55], [60, 0, 'power4.inOut']],
  bob: [[0, 0], [34, 0], [40, .03, 'sine.inOut'], [48, .03], [50, 0, 'sine.inOut']],
  sweep: [[0, 0], [40, 0], [48, 1, 'sine.inOut'], [49, 1]], // the light passes over the slices, top first
  seam: [[0, 0], [21.5, 0], [23, .8, 'sine.out'], [26, 0, 'sine.in'], [57.6, 0], [59.3, 1.2, 'power2.in'], [62, 0, 'power2.out']],
  cap: [[0, 0], [60, 0], [64, 1, 'back.out(1.4)'], [76, 1], [83, 0, 'sine.inOut']],
  rise: [[0, 0], [63.5, 0], [76, 1, 'power2.out']],
  settle: [[0, 0], [76, 0], [86, 1, 'sine.inOut']],
};
/* where the middle of the bottle sits on the screen, and its size against the camera distance above */
export const PLACE = {
  wide: { x: [[0, .5], [22, .5], [34, .42, 'expo.inOut'], [53, .42], [60, .5, 'power4.inOut'], [84, .5], [92, .36, 'power3.out']], y: [[0, .52], [22, .52], [34, .5, 'expo.inOut'], [53, .5], [60, .475, 'power4.inOut'], [76, .475], [84, .55, 'sine.out'], [92, .52, 'power3.out']], k: [[0, 1], [53, 1], [60, .84, 'power4.inOut'], [76, .84], [84, .96, 'sine.out'], [92, 1, 'power3.out']] },
  phone: { x: [[0, .5]], y: [[0, .38], [22, .38], [34, .33, 'expo.inOut'], [53, .33], [60, .475, 'power4.inOut'], [84, .475], [92, .26, 'power3.out']], k: [[0, .87], [22, .87], [34, .84, 'expo.inOut'], [53, .84], [60, .76, 'power4.inOut'], [84, .76], [92, .80, 'power3.out']] },
};
/* words: [in from, in to, out from, out to] and how far they travel in px */
export const WORDS = {
  hint: { t: [-1, 0, 3, 7] }, h1: { t: [8, 13, 17, 22], y: 24 }, sub1: { t: [9.5, 14.5, 17, 21.5], y: 24 },
  t2: { t: [27, 32, 53, 57], y: 24 }, l1: { t: [30, 34, 53, 56.5], x: 14 }, l2: { t: [33, 37, 53, 57], x: 14 }, l3: { t: [36, 40, 53, 57.5], x: 14 }, note2: { t: [38, 43, 53, 57], y: 16 },
  line3: { t: [66, 74, 79, 83.5], wipe: 1 }, panel: { t: [84, 92, 101, 102], x: 40 },
};
export const STILLS = [15, 42, 73, 97];                   // the four stills for reduced motion
