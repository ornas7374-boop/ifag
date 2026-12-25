import { createSystem, type Entity, type UIKit } from '@iwsdk/core';
import { TASKS } from '../study/content.js';
import { TaskList } from '../study/components.js';
import { bindPanel } from './panel.js';

const PANEL_ID = 'planner-panel';
const ROW_ON = { backgroundColor: '#1f2a1c' };
const ROW_OFF = { backgroundColor: '#23221f' };
const BOX_ON = { borderColor: '#7fb069', backgroundColor: '#7fb069' };
const BOX_OFF = { borderColor: '#6d675c', backgroundColor: '#23221f' };
const TICK_ON = { backgroundColor: '#14220f' };
const TICK_OFF = { backgroundColor: '#23221f' };
const TEXT_ON = { color: '#8f9a86' };
const TEXT_OFF = { color: '#e9e3d7' };

/** Study task checklist: tap a task to tick it off. State is the TaskList bitmask. */
export class PlannerSystem extends createSystem({ lists: { required: [TaskList] } }) {
  private entity: Entity | null = null;
  private rows: { row?: UIKit.Text; box?: UIKit.Text; tick?: UIKit.Text; text?: UIKit.Text }[] = [];
  private count?: UIKit.Text;
  private fill?: UIKit.Text;
  private shown = -1;

  init(): void {
    this.entity = this.world.getSceneEntity(PANEL_ID) ?? null;
    const { el, on } = bindPanel(this.world, PANEL_ID, this.cleanupFuncs);
    this.count = el('task-count');
    this.fill = el('task-fill');
    for (let i = 0; i < TASKS.length; i++) {
      const text = el(`task-${i}-text`);
      text?.setProperties({ text: TASKS[i] });
      this.rows.push({ row: el(`task-${i}`), box: el(`task-${i}-box`), tick: el(`task-${i}-tick`), text });
      on(`task-${i}`, () => this.toggle(i));
    }
    this.entity?.setValue(TaskList, 'total', TASKS.length);
  }

  private toggle(i: number): void {
    const e = this.entity;
    if (!e) return;
    e.setValue(TaskList, 'done', (e.getValue(TaskList, 'done') ?? 0) ^ (1 << i));
  }

  update(): void {
    const e = this.entity;
    if (!e) return;
    const done = e.getValue(TaskList, 'done') ?? 0;
    if (done === this.shown) return;
    this.shown = done;
    let n = 0;
    for (let i = 0; i < this.rows.length; i++) {
      const on = (done & (1 << i)) !== 0;
      if (on) n++;
      const r = this.rows[i];
      r.row?.setProperties(on ? ROW_ON : ROW_OFF);
      r.box?.setProperties(on ? BOX_ON : BOX_OFF);
      r.tick?.setProperties(on ? TICK_ON : TICK_OFF);
      r.text?.setProperties(on ? TEXT_ON : TEXT_OFF);
    }
    this.count?.setProperties({ text: `${n}/${this.rows.length}` });
    this.fill?.setProperties({ width: `${Math.round((n / this.rows.length) * 100)}%` as `${number}%` });
  }
}
