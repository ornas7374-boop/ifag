// Seconds of the film. One place for every timing.
export const END = 9.5;
export const HOLD = .5;                                    // extra scroll on the last frame
export const FLASH = [3.7, 3.93, 5.13, 6.88, 7.32, 8.55];  // the view burns out to light, then the next place appears
export const CUTS = [1.5, ...FLASH];                       // frames on either side of a cut never mix
export const STOPS = [0, 1.9, 3.4, 4.8, 6.4, 8.1];         // marks on the left rail
export const TOUR = 24;                                    // length of the self-playing walk-round, in seconds
// On upright screens the frame is wider than the view: where to look (0 left, 1 right) at each time.
export const LOOK = [[0, .35], [1.3, .55], [1.6, .5], [2.7, .5], [3.4, .55], [3.9, .4], [4.8, .45], [5.4, .5], [6.4, .35], [7.1, .35], [7.5, .6], [8.2, .4], [9.4, .5]];
