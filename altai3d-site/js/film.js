// The scroll film's timing. t runs 0..1 over the track. Camera in metres from where the picture was taken: x right, y up, z back.
export const LENGTH = 7.5;                                  // screens of scroll
export const CAM = {                                        // [t, x, y, z,  look x, y, z,  zoom]
  keys: [
    [0,    0,    0,   0,    0,    0,   -30,  1],            // the picture itself
    [.05,  0,    0,   0,    0,    0,   -30,  1],
    [.17,  -1.2, .7,  -6,   -4,   .5,  -30,  1.06],         // walk up to it
    [.32,  -.6,  1.9, -5,   -6.2, 2.2, -29,  1.1],          // it opens in front of us
    [.45,  5.4,  2.3, -9,   -4.2, 1.9, -29,  1.12],         // round to the glass side
    [.60,  -5.5, 1.9, -8.5, -8,   1.5, -29,  1.1],          // across to the timber side while it closes
    [.70,  -7.6, 1.6, -9.5, -8.2, 1.0, -29,  1.14],
    [.84,  1.0,  .9,  -13,  -4.0, .6,  -28,  1.12],         // back to the corner, lights on
    [1,    2.6,  1.4, -19.6, -2.6, 1.3, -29.2, 1.2],        // up to the upper window
  ],
};
export const TRACK = {
  words:  [[0, 1], [.035, 1], [.09, 0], [1, 0]],
  title:  [[0, 0], [.03, 0], [.17, 1], [1, 1]],             // the lettering sinks behind the ridge
  roof:   [[0, 0], [.16, 0], [.31, 1], [.62, 1], [.73, 0], [1, 0]],
  boards: [[0, 0], [.19, 0], [.38, 1], [.45, 1], [.66, 0], [1, 0]],
  glass:  [[0, 0], [.2, 0], [.36, 1], [.5, 1], [.69, 0], [1, 0]],
  lights: [[0, 1], [.17, 1], [.3, .55], [.5, .28], [.68, .06], [.71, .06], [.83, 1], [1, 1]],
  done:   [[0, .75], [.16, .75], [.3, 0], [.47, 0], [.73, .75], [.84, 1], [1, 1]],
  mist:   [[0, .25], [.3, .6], [.6, .8], [1, .4]],
  out:    [[0, 0], [.93, 0], [1, 1]],
};
export const LIFT = { roof: 4.6, chimney: 7.4, tilt: .05, board: 5.2, glass: 4.2, rail: 3.0 };
export const NOTES = [                                      // which caption is on, from, to
  ['plan', .24, .43], ['build', .47, .69], ['done', .77, .93],
];
export const HAND3 = { drag: .3, back: .06, lean: [.9, .45], lerp: .07 };
export const INTRO = { lights: [.5, 1.9], from: .04, zoom: 1.05, dur: 2 };
