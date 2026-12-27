// Seconds of the film. One place for every timing.
export const END = 16.9;
export const HOLD = 1.1;                                  // extra seconds of scroll on the last frame
export const DESK = [0.12, 1.0];                          // desk fades into the wooded lot
export const SINK = [2.0, 3.45];                          // the drawing drops into the ground
export const GROUND = .818;                               // where the lot meets the house front, as a share of the frame
export const STAGES = [0, 3.3, 6.35, 9.3, 12.1, 14.5];    // plan, foundation, framing, dried in, exterior, home
export const TOUR = 22;                                   // length of "Watch the build", in seconds
// On upright screens the frame is wider than the view: where to look (0 left, 1 right) at each time.
export const LOOK = [[0, .42], [3.3, .15], [4.6, .75], [6.3, .5], [7.6, .85], [9.4, .15], [11, .3], [12.8, .95], [14.2, .12], [15.1, .3], [16.6, .5]];
