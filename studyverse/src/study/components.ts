// StudyVerse ECS components. System-free: systems import these, never the reverse.

import { createComponent, Types } from '@iwsdk/core';

export const EnvironmentId = {
  ModernStudy: 'modern-study',
  Forest: 'forest',
  MountainCabin: 'mountain-cabin',
  Ocean: 'ocean',
  Space: 'space',
  Library: 'library',
} as const;

/** One per scene: which environment is active and whether the player is seated. */
export const StudySession = createComponent(
  'StudySession',
  {
    environment: { type: Types.Enum, enum: EnvironmentId, default: EnvironmentId.ModernStudy },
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
