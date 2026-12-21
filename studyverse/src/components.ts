import { defineComponents } from '@iwsdk/core';
import {
  DrawSurface,
  EnvScope,
  Marker,
  Pomodoro,
  Reader,
  ShelfBook,
  StudyProp,
  StudySession,
  TaskList,
  WallClock,
} from './study/components.js';

export default defineComponents([
  StudySession,
  Pomodoro,
  WallClock,
  StudyProp,
  TaskList,
  DrawSurface,
  Marker,
  Reader,
  ShelfBook,
  EnvScope,
]);
