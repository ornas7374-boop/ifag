import { defineComponents } from '@iwsdk/core';
import { Pomodoro, StudyProp, StudySession, WallClock } from './study/components.js';

export default defineComponents([StudySession, Pomodoro, WallClock, StudyProp]);
