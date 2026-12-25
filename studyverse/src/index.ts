import { World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { ClockSystem } from './systems/clock.js';
import { PomodoroSystem } from './systems/pomodoro.js';
import { DesktopLookSystem } from './systems/desktop-look.js';
import { DrawSystem } from './systems/draw.js';
import { PlacesSystem } from './systems/places.js';
import { PlannerSystem } from './systems/planner.js';
import { ReaderSystem } from './systems/reader.js';
import { WelcomeSystem } from './systems/welcome.js';

World.create(document.getElementById('scene-container') as HTMLDivElement, projectOptions).then((world) => {
  world.registerSystem(WelcomeSystem);
  world.registerSystem(ClockSystem);
  world.registerSystem(PomodoroSystem);
  world.registerSystem(PlannerSystem);
  world.registerSystem(DrawSystem);
  world.registerSystem(ReaderSystem);
  world.registerSystem(DesktopLookSystem);
  world.registerSystem(PlacesSystem);
  document.querySelectorAll<HTMLButtonElement>('[data-place]').forEach((button) => {
    button.addEventListener('click', () => {
      world.getSystem(PlacesSystem)?.choose(button.dataset.place as 'room');
    });
  });
});
