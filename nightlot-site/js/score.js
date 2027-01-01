// Seconds of the film. One place for every timing.
export const END = 9.5;
export const HOLD = .5;                                    // extra scroll on the last frame
export const FLASH = [3.7, 3.93, 5.13, 6.88, 7.32, 8.55];  // the view burns out to light, then the next place appears
export const CUTS = [1.5, ...FLASH];                       // frames on either side of a cut never mix
export const STOPS = [0, 1.9, 3.4, 4.8, 6.4, 8.1];         // marks on the left rail
export const TOUR = 24;                                    // length of the self-playing walk-round, in seconds
// On upright screens the frame is wider than the view: where to look (0 left, 1 right) at each time.
export const LOOK = [[0, .5], [1.3, .5], [1.6, .28], [2.5, .28], [3.3, .78], [3.9, .78], [3.95, .4], [4.8, .45], [5.4, .5], [6.2, .2], [6.8, .2], [7.1, .35], [7.5, .6], [8.2, .2], [8.7, .2], [8.9, .35], [9.5, .42]];
