// StudyVerse ECS components. System-free: systems import these, never the reverse.

import { createComponent, Types } from '@iwsdk/core';

export const EnvironmentId = {
  Room: 'room',
  Ocean: 'ocean',
  Forest: 'forest',
  Lake: 'lake',
  Space: 'space',
} as const;
export type EnvironmentIdValue = (typeof EnvironmentId)[keyof typeof EnvironmentId];

/** One per scene: which environment is active and whether the player is seated. */
export const StudySession = createComponent(
  'StudySession',
  {
    environment: { type: Types.Enum, enum: EnvironmentId, default: EnvironmentId.Room },
    seated: { type: Types.Boolean, default: false },
  },
  'Session-wide study state',
);

export const PomodoroPhase = {
  Focus: 'focus',
  ShortBreak: 'short-break',
  LongBreak: 'long-break',
} as const;

/** Pomodoro timer state, kept on the timer panel entity. */
export const Pomodoro = createComponent(
  'Pomodoro',
  {
    phase: { type: Types.Enum, enum: PomodoroPhase, default: PomodoroPhase.Focus },
    remaining: { type: Types.Float32, default: 1500, min: 0, help: 'Seconds left in this phase' },
    running: { type: Types.Boolean, default: false },
    focusMinutes: { type: Types.Float32, default: 25, min: 1 },
    shortMinutes: { type: Types.Float32, default: 5, min: 1 },
    longMinutes: { type: Types.Float32, default: 15, min: 1 },
    completedFocus: { type: Types.Int32, default: 0 },
  },
  'Pomodoro timer state',
);

/** Analog clock driven by local time; hands are child groups named HourHand/MinuteHand/SecondHand. */
export const WallClock = createComponent('WallClock', {}, 'Analog clock that shows local time');

/** A hand-held study object; homePosition lets the desk be tidied back. */
export const StudyProp = createComponent(
  'StudyProp',
  {
    label: { type: Types.String, default: '' },
  },
  'A grabbable study object',
);

/** Study task list on the planner panel. Bit i of `done` marks task i complete. */
export const TaskList = createComponent(
  'TaskList',
  {
    done: { type: Types.Int32, default: 0, help: 'Bitmask of completed tasks' },
    total: { type: Types.Int8, default: 5, min: 1, max: 8 },
  },
  'Study task checklist state',
);


export const InkColor = { Black: 'black', Blue: 'blue', Red: 'red' } as const;

/**
 * A surface you write on: the whiteboard or the notebook. Draw with the mouse, a laptop pen,
 * a controller ray, or by touching it with a Marker. `strokes` counts strokes since the last clear.
 */
export const DrawSurface = createComponent(
  'DrawSurface',
  {
    surface: { type: Types.String, default: 'BoardSurface', help: 'Name of the mesh to draw on' },
    panel: { type: Types.String, default: '', help: 'Scene node id of the ink/clear panel' },
    width: { type: Types.Float32, default: 1.6, help: 'Surface width in metres' },
    height: { type: Types.Float32, default: 1.0, help: 'Surface height in metres' },
    pixels: { type: Types.Int16, default: 2048, help: 'Canvas width in pixels' },
    paper: { type: Types.String, default: 'blank', help: 'blank or ruled' },
    strokes: { type: Types.Int32, default: 0 },
    ink: { type: Types.Enum, enum: InkColor, default: InkColor.Black },
    clearCount: { type: Types.Int32, default: 0 },
  },
  'Drawable surface state',
);

/** A pen, pencil or marker whose ends write on a DrawSurface they touch. Its length runs along local Y (or X). */
export const Marker = createComponent(
  'Marker',
  {
    tipOffset: { type: Types.Float32, default: 0.07, help: 'Distance from the origin to each writing end' },
    alongX: { type: Types.Boolean, default: false, help: 'Length runs along local X instead of Y' },
  },
  'Writing tool',
);

/** The open book on the desk. doc indexes DOCS; DOCS.length means the PDF the student added. page is the left page. */
export const Reader = createComponent(
  'Reader',
  {
    doc: { type: Types.Int8, default: 0, min: 0 },
    page: { type: Types.Int8, default: 0, min: 0 },
    pageCount: { type: Types.Int8, default: 0 },
    loading: { type: Types.Boolean, default: false },
  },
  'Desk book state',
);

/** A book on the shelf that opens a document on the reading screen. */
export const ShelfBook = createComponent(
  'ShelfBook',
  { doc: { type: Types.Int8, default: 0, min: 0 } },
  'Shelf book that opens a document',
);

/** Where an entity belongs: shown only in the study room, or only in space. Untagged entities show everywhere. */
export const EnvScope = createComponent(
  'EnvScope',
  { only: { type: Types.Enum, enum: { Room: 'room', Space: 'space' }, default: 'room' } },
  'Limits an entity to one kind of place',
);
