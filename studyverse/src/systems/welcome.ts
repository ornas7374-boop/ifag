import { createSystem, type UIKitMLAsset, VisibilityState } from '@iwsdk/core';

/** Enter / exit VR buttons on the welcome panel. Without WebXR the buttons hide and the panel explains why. */
export class WelcomeSystem extends createSystem({}) {
  init(): void {
    const panel = this.world.getSceneObject<UIKitMLAsset>('welcome-panel');
    const enter = panel?.getElementById('xr-button');
    const exit = panel?.getElementById('exit-button');
    const note = panel?.getElementById('xr-note');
    if (!panel || !enter || !exit) return;
    enter.name = 'xr-button';
    exit.name = 'exit-button';
    if (!this.world.xrEnabled) {
      enter.setProperties({ display: 'none' });
      exit.setProperties({ display: 'none' });
      note?.setProperties({ text: 'This browser has no WebXR. Open StudyVerse in the Meta Quest Browser to step inside.' });
      return;
    }
    const canExit = !navigator.userAgent.includes('IWERNative');
    const launch = () => this.world.launchXR();
    const leave = () => this.world.exitXR();
    enter.addEventListener('click', launch);
    exit.addEventListener('click', leave);
    this.cleanupFuncs.push(
      () => enter.removeEventListener('click', launch),
      () => exit.removeEventListener('click', leave),
      this.world.visibilityState.subscribe((state) => {
        const flat = state === VisibilityState.NonImmersive;
        enter.setProperties({ display: flat ? 'flex' : 'none' });
        exit.setProperties({ display: canExit && !flat ? 'flex' : 'none' });
      }),
    );
  }
}
