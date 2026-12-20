import { World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { ClockSystem } from './systems/clock.js';
import { PomodoroSystem } from './systems/pomodoro.js';
import { WelcomeSystem } from './systems/welcome.js';

World.create(document.getElementById('scene-container') as HTMLDivElement, projectOptions).then((world) => {
  world.registerSystem(WelcomeSystem);
  world.registerSystem(ClockSystem);
  world.registerSystem(PomodoroSystem);
});
