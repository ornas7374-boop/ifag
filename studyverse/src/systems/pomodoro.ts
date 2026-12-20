import { AudioUtils, createSystem, type Entity, type UIKit, type UIKitMLAsset } from '@iwsdk/core';
import { Pomodoro, PomodoroPhase } from '../study/components.js';

type Phase = (typeof PomodoroPhase)[keyof typeof PomodoroPhase];

const PANEL_ID = 'pomodoro-panel';
const PHASE_LABEL: Record<Phase, string> = {
  focus: 'Focus',
  'short-break': 'Short break',
  'long-break': 'Long break',
};
const CHIP_ON = { backgroundColor: '#f1e9dc', color: '#1b1a18' };
const CHIP_OFF = { backgroundColor: '#2a2926', color: '#bdb6a8' };

/** Runs the desk Pomodoro timer and keeps its panel in sync. State lives in the Pomodoro component. */
export class PomodoroSystem extends createSystem({ timers: { required: [Pomodoro] } }) {
  private entity: Entity | null = null;
  private timeText?: UIKit.Text;
  private phaseText?: UIKit.Text;
  private startLabel?: UIKit.Text;
  private sessionsText?: UIKit.Text;
  private fill?: UIKit.Text;
  private chips: Partial<Record<Phase, UIKit.Text>> = {};
  private shownSecond = -1;
  private shownRunning: boolean | null = null;
  private shownPhase: Phase | null = null;
  private shownCount = -1;

  init(): void {
    const panel = this.world.getSceneObject<UIKitMLAsset>(PANEL_ID);
    this.entity = this.world.getSceneEntity(PANEL_ID) ?? null;
    if (!panel || !this.entity) return;
    const el = <T = UIKit.Text>(id: string) => panel.getElementById<T & UIKit.Text>(id) as T | undefined;
    this.timeText = el('time-text');
    this.phaseText = el('phase-text');
    this.startLabel = el('start-label');
    this.sessionsText = el('sessions-text');
    this.fill = el('progress-fill');
    this.chips = { focus: el('chip-focus'), 'short-break': el('chip-short'), 'long-break': el('chip-long') };

    const on = (id: string, fn: () => void) => {
      const node = el(id);
      if (!node) return;
      node.name = id;
      node.addEventListener('click', fn);
      this.cleanupFuncs.push(() => node.removeEventListener('click', fn));
    };
    on('start-btn', () => this.toggle());
    on('reset-btn', () => this.setPhase(this.phase()));
    on('chip-focus', () => this.setPhase(PomodoroPhase.Focus));
    on('chip-short', () => this.setPhase(PomodoroPhase.ShortBreak));
    on('chip-long', () => this.setPhase(PomodoroPhase.LongBreak));
  }

  private phase(): Phase {
    return (this.entity?.getValue(Pomodoro, 'phase') ?? PomodoroPhase.Focus) as Phase;
  }

  private minutesFor(phase: Phase): number {
    const e = this.entity!;
    if (phase === PomodoroPhase.ShortBreak) return e.getValue(Pomodoro, 'shortMinutes') ?? 5;
    if (phase === PomodoroPhase.LongBreak) return e.getValue(Pomodoro, 'longMinutes') ?? 15;
    return e.getValue(Pomodoro, 'focusMinutes') ?? 25;
  }

  private toggle(): void {
    const e = this.entity;
    if (!e) return;
    e.setValue(Pomodoro, 'running', !e.getValue(Pomodoro, 'running'));
  }

  private setPhase(phase: Phase): void {
    const e = this.entity;
    if (!e) return;
    e.setValue(Pomodoro, 'phase', phase);
    e.setValue(Pomodoro, 'remaining', this.minutesFor(phase) * 60);
    e.setValue(Pomodoro, 'running', false);
  }

  update(delta: number): void {
    const e = this.entity;
    if (!e) return;
    let remaining = e.getValue(Pomodoro, 'remaining') ?? 0;
    const running = !!e.getValue(Pomodoro, 'running');
    if (running) {
      remaining = Math.max(0, remaining - delta);
      e.setValue(Pomodoro, 'remaining', remaining);
      if (remaining <= 0) this.complete(e);
    }
    this.render(e);
  }

  private complete(e: Entity): void {
    AudioUtils.play(e);
    const phase = this.phase();
    if (phase === PomodoroPhase.Focus) {
      const done = (e.getValue(Pomodoro, 'completedFocus') ?? 0) + 1;
      e.setValue(Pomodoro, 'completedFocus', done);
      this.setPhase(done % 4 === 0 ? PomodoroPhase.LongBreak : PomodoroPhase.ShortBreak);
    } else {
      this.setPhase(PomodoroPhase.Focus);
    }
  }

  private render(e: Entity): void {
    const remaining = e.getValue(Pomodoro, 'remaining') ?? 0;
    const running = !!e.getValue(Pomodoro, 'running');
    const phase = this.phase();
    const count = e.getValue(Pomodoro, 'completedFocus') ?? 0;
    const sec = Math.ceil(remaining);
    if (sec !== this.shownSecond) {
      this.shownSecond = sec;
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      this.timeText?.setProperties({ text: `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}` });
      const total = this.minutesFor(phase) * 60;
      const pct = total > 0 ? Math.min(100, Math.max(0, (1 - remaining / total) * 100)) : 0;
      this.fill?.setProperties({ width: `${Math.round(pct * 10) / 10}%` as `${number}%` });
    }
    if (running !== this.shownRunning) {
      this.shownRunning = running;
      this.startLabel?.setProperties({ text: running ? 'Pause' : 'Start' });
    }
    if (phase !== this.shownPhase) {
      this.shownPhase = phase;
      this.phaseText?.setProperties({ text: PHASE_LABEL[phase] });
      for (const key of Object.keys(this.chips) as Phase[]) {
        this.chips[key]?.setProperties(key === phase ? CHIP_ON : CHIP_OFF);
      }
    }
    if (count !== this.shownCount) {
      this.shownCount = count;
      this.sessionsText?.setProperties({ text: `${count} focus ${count === 1 ? 'session' : 'sessions'} done` });
    }
  }
}
