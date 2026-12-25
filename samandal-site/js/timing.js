// All timing in one place. Seconds unless noted.
export const INTRO = {
  scene: { at: 0, dur: .6, scale: 1.05 },
  nav: { at: .1, dur: .5, y: -16 },
  lines: { at: .2, dur: .58, y: 24, each: .12 },
  copy: { at: .55, dur: .45, y: 14, each: .08 },
  can: { at: .7, dur: .75, y: 40, ease: 'back.out(1.25)' },
  shimmer: { at: 1.2, dur: .9 },
  badges: { at: .9, dur: .5, x: 28, each: .09 },
};
export const REVEAL = {
  panel: { y: 30, dur: .6 },
  items: { scale: .9, dur: .5, each: .08 },
  cards: { y: 30, dur: .55, each: .09 },
  rings: { dur: .9, each: .12 },
  start: 'top 88%',
};
export const SCENE = { parallax: .8, ripple: 1, fall: .42 };   // background speed against the page
export const CAN = { turn: 12, tilt: 6, follow: .08 };          // degrees, share per frame
export const EASE = 'power3.out';
