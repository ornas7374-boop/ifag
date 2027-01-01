import { createSystem, type Object3D } from '@iwsdk/core';
import { WallClock } from '../study/components.js';

const TAU = Math.PI * 2;

/** Turns the clock hands to local time. Hands rotate about +Z, clockwise seen from the front. */
export class ClockSystem extends createSystem({ clocks: { required: [WallClock] } }) {
  private hands = new Map<number, [Object3D | undefined, Object3D | undefined, Object3D | undefined]>();
  private offsetMs = 0;

  init(): void {
    this.offsetMs = -new Date().getTimezoneOffset() * 60000;
    const bind = (entity: { index: number; object3D?: Object3D | null }) => {
      const o = entity.object3D;
      if (!o) return;
      this.hands.set(entity.index, [
        o.getObjectByName('HourHand'),
        o.getObjectByName('MinuteHand'),
        o.getObjectByName('SecondHand'),
      ]);
    };
    this.cleanupFuncs.push(
      this.queries.clocks.subscribe('qualify', bind),
      this.queries.clocks.subscribe('disqualify', (e) => this.hands.delete(e.index)),
    );
    for (const e of this.queries.clocks.entities) bind(e);
  }

  update(): void {
    const local = (Date.now() + this.offsetMs) / 1000;
    const s = local % 60;
    const m = (local / 60) % 60;
    const h = (local / 3600) % 12;
    for (const entity of this.queries.clocks.entities) {
      const hands = this.hands.get(entity.index);
      if (!hands) continue;
      if (hands[0]) hands[0].rotation.z = -(h / 12) * TAU;
      if (hands[1]) hands[1].rotation.z = -(m / 60) * TAU;
      if (hands[2]) hands[2].rotation.z = -(Math.floor(s) / 60) * TAU;
    }
  }
}
