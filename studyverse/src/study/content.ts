// Study content shown by the tools. Plain data: no systems, DOM or rendering here.

export interface StudyDoc {
  subject: string;
  title: string;
  file: string;
}

/** Documents on the reading screen; index i is opened by shelf book i. */
export const DOCS: StudyDoc[] = [
  { subject: 'Calculus', title: 'Derivatives', file: 'docs/calculus-derivatives.pdf' },
  { subject: 'World History', title: 'The Industrial Revolution', file: 'docs/history-industrial-revolution.pdf' },
  { subject: 'Cell Biology', title: 'The Cell', file: 'docs/biology-the-cell.pdf' },
];

/** Today's study tasks, in the order the planner lists them. */
export const TASKS: string[] = [
  'Read: The Cell, pages 1-2',
  'Practice 3 derivative problems',
  'Summarise the Industrial Revolution',
  'Two focus sessions with the timer',
  'Sketch a plant cell on the whiteboard',
];

/** A place to study. Outdoor places are real 360° photos projected onto a ground under the desk. */
export interface StudyPlace {
  id: 'room' | 'ocean' | 'forest' | 'lake' | 'space';
  name: string;
  note: string;
  /** Equirectangular photo under public/, or null for the study room. */
  photo: string | null;
  /** Camera height of the photo in metres: the ground projection puts its floor at y = 0. 0 = no ground (space). */
  photoHeight: number;
  /** Turn of the photo about Y, in degrees, so its best view sits behind the desk. */
  yaw: number;
  sun: { color: string; intensity: number };
  fill: number;
  ibl: number;
  exposure: number;
  /** Where the sun shines from, as a point the light looks from toward the desk. Room keeps its window sun. */
  sunFrom?: [number, number, number];
}

export const PLACES: StudyPlace[] = [
  { id: 'room', name: 'Study room', note: 'Alpine valley window', photo: null, photoHeight: 0, yaw: 0,
    sun: { color: '#ffe6c2', intensity: 2.6 }, fill: 0.9, ibl: 0.55, exposure: 1.05 },
  { id: 'ocean', name: 'Ocean balcony', note: 'Sea view, morning sun', photo: 'textures/env/ocean.jpg', photoHeight: 1.7, yaw: 191,
    sun: { color: '#fff2dc', intensity: 2.4 }, fill: 0.35, ibl: 1, exposure: 0.95 },
  { id: 'forest', name: 'Forest deck', note: 'Treetops at dusk', photo: 'textures/env/forest.jpg', photoHeight: 1.7, yaw: 133,
    sun: { color: '#ffe4c4', intensity: 1.2 }, fill: 0.35, ibl: 1, exposure: 1.05 },
  { id: 'lake', name: 'Alpine summit', note: 'Peaks above the clouds', photo: 'textures/env/alps.jpg', photoHeight: 1.7, yaw: 0,
    sun: { color: '#fff4e2', intensity: 2.2 }, fill: 0.3, ibl: 1, exposure: 1 },
  { id: 'space', name: 'Orbit', note: 'Above the Earth', sunFrom: [4, 5, 3], photo: 'textures/env/space.jpg', photoHeight: 0, yaw: 0,
    sun: { color: '#fff8ee', intensity: 3.4 }, fill: 0.22, ibl: 0.6, exposure: 1.1 },
];
