/* the guided tour: one take through the four projects, driven with the same moves a visitor has */
import { RM, $ } from './core.js';

const CUT = [0, 5.5, 12.1, 17.79, 29.6];

export default async function tour({ go, get, ghost, view, end }) {
  let dead = false, tl = null; const P = [];
  view.classList.add('touring'); const stop = () => end(); view.addEventListener('pointerdown', stop);
  const kill = () => { dead = true; if (tl) tl.kill(); view.classList.remove('touring'); view.removeEventListener('pointerdown', stop); gsap.killTweensOf(ghost); if (P[3]) P[3].api.free(); P.forEach((p) => p && p.el.classList.remove('led')); };

  /* the pointer */
  const box = (p) => { const a = p.stage.host.getBoundingClientRect(), b = view.getBoundingClientRect(); return [a.left - b.left, a.top - b.top]; };
  const to = (i, xy, d) => { const p = P[i]; if (!p) return; const q = xy(p.api, p); if (!q) return; const [x, y] = box(p); gsap.to(ghost, { x: x + q[0], y: y + q[1], duration: RM ? 0.01 : d, ease: 'power2.inOut', overwrite: 'auto' }); };
  const T = gsap.timeline({ paused: true, onComplete: () => end() }); tl = T;
  const at = (t, f) => T.call(() => { if (!dead) f(); }, null, Math.max(0, t));
  const mv = (i, t, d, xy) => at(t - d, () => to(i, xy, d));
  const tap = (t) => at(t, () => { if (!RM) gsap.fromTo(ghost, { scale: 1 }, { scale: 0.72, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.inOut' }); });
  const act = (i, t, f) => at(i > 1 ? t - 0.05 : t, () => P[i] && f(P[i].api, P[i]));
  const swap = (i, t, f) => at(t, () => { const run = () => { if (dead) return; f(P[i].api, P[i]); go(i, { cut: true }); T.play(); }; if (P[i]) return run(); T.pause(); load(i).then(run); });
  const ready = []; const load = (i) => (ready[i] ||= get(i).then(async (p) => { await p.ready(); P[i] = p; p.el.classList.add('led'); return p; }));

  /* ---- 1  Nawras Tower ---- */
  [[0.02, 30], [0.27, 29], [0.37, 26], [0.47, 24], [0.57, 22], [0.67, 19], [0.77, 17]].forEach(([t, f]) => { act(0, t, (a) => a.hover(f)); mv(0, t + 0.02, 0.1, (a) => { const q = a.floorAt(f); return [q[0] - 0.05 * view.clientWidth, q[1]]; }); }); tap(0.95); act(0, 1.0, (a) => a.open(17));
  mv(0, 3.32, 0.45, (a) => a.hot('live')); tap(3.36); act(0, 3.4, (a) => a.enter('live')); at(3.6, () => gsap.to(ghost, { autoAlpha: 0, duration: 0.15 }));

  /* ---- 2  Rimal ---- */
  swap(1, CUT[1], (a) => { a.jump('aerial'); at0(1, (q) => { const k = q.block(); return [k[0] - 260, k[1] - 120]; }); });
  mv(1, 6.04, 0.3, (a) => a.backAt()); tap(6.05); act(1, 6.07, (a) => a.go('street', { d: 0.29 }));
  mv(1, 6.5, 0.22, (a, p) => [p.stage.W / 2 + 12, p.stage.H * 0.6]); tap(6.5); act(1, 6.53, (a) => a.go('aerial', { d: 0.23, lift: 0.2 }));
  mv(1, 7.4, 0.3, (a) => a.block()); act(1, 7.42, (a) => a.hot(true)); tap(8.68); act(1, 8.72, (a) => { a.hot(); a.go('cluster', { d: 0.21 }); });
  mv(1, 10.3, 0.9, (a) => a.bld(4)); tap(10.32); act(1, 10.36, (a) => a.go('building', { d: 0.24 }));
  mv(1, 10.98, 0.26, (a) => a.unitAt('C4')); act(1, 11.0, (a) => { a.hot('C4'); a.startCar(0, 0.46); });
  mv(1, 11.4, 0.26, (a) => a.unitAt('C2')); act(1, 11.42, (a) => a.hot('C2')); tap(11.66); act(1, 11.7, (a) => { a.hot(); a.pick('C2', { d: 0.12, hold: 0.28, push: 0.16 }); });

  /* ---- 3  Mawj House ---- */
  const AZ = [[12.13, -28], [12.17, -14], [12.23, 14], [12.3, 47], [12.37, 92], [12.43, 122], [12.5, 158], [12.57, 193], [12.63, 222], [12.7, 268], [12.77, 298], [12.83, 313], [12.87, 317.4]];
  const back = [[16.93, 0], [17, -19.4], [17.07, -42.4], [17.13, -89.4], [17.2, -137.4], [17.27, -143.4]];
  const turn = (K, off) => { const o = { t: K[0][0] }; T.to(o, { t: K[K.length - 1][0], duration: K[K.length - 1][0] - K[0][0], ease: 'none', onUpdate: () => { if (!P[2]) return; let i = 1; while (i < K.length - 1 && K[i][0] < o.t) i++; const a = K[i - 1], b = K[i], f = Math.min(1, Math.max(0, (o.t - a[0]) / (b[0] - a[0]))); P[2].api.set((a[1] + (b[1] - a[1]) * f + off) / 6); } }, K[0][0]); };
  swap(2, CUT[2], (a) => { a.dark(); at0(2, (q, p) => [p.stage.W * 0.7, p.stage.H * 0.55]); }); turn(AZ, 42.6);
  act(2, 12.88, (a) => a.veil(1, 0.03));
  const seen = (t, id, d = 0.12) => { mv(2, t, d, (a) => a.hot(id)); act(2, t, (a) => a.touch(id)); };
  seen(12.93, '8E', 0.05); seen(13.0, '9C', 0.06); seen(13.12, '8D', 0.1); seen(13.22, '11C', 0.08); seen(13.42, '10C'); seen(13.52, '9C', 0.08); tap(13.76); act(2, 13.8, (a) => { a.hover(null); a.pick('9C'); });
  mv(2, 14.36, 0.42, (a) => a.btn('.m-tools [data-m=p]')); tap(14.36); act(2, 14.38, (a) => a.openPlan(true)); act(2, 14.86, (a) => a.openPlan(false));
  seen(15.16, '8B', 0.1); seen(15.25, '8D', 0.08); seen(15.47, '5C', 0.12); tap(15.66); act(2, 15.7, (a) => { a.hover(null); a.pick('5C'); });
  mv(2, 16.2, 0.24, (a) => a.btn('.m-plan')); tap(16.2); act(2, 16.2, (a) => a.openPlan(true)); act(2, 16.56, (a) => a.openPlan(false)); seen(16.76, '6E', 0.06); seen(16.82, '6B', 0.05); seen(16.88, '6A', 0.05);
  act(2, 16.92, (a) => { a.hover(null); a.stop(); a.veil(0, 0.06); }); turn(back, 0); at(16.93, () => { const w = P[2] ? P[2].stage.W : 800; gsap.to(ghost, { x: `+=${w * 0.3}`, duration: 0.3, ease: 'power1.inOut' }); });
  act(2, 17.3, (a) => a.settle()); act(2, 17.33, (a) => a.veil(1, 0.03)); seen(17.36, '6N', 0.03); seen(17.43, '8N', 0.03); seen(17.5, '9J', 0.05); seen(17.57, '10K', 0.05); seen(17.69, '9L', 0.08);

  /* ---- 4  Nahr Park ---- */
  swap(3, CUT[3], (a) => { a.hold(); a.jump('river', 0); a.mark('river', 3); at0(3, (q) => q.pt('river', 3)); });
  act(3, 18.1, (a) => a.mark()); act(3, 18.08, (a) => a.season(1, 1.02, 'power1.out')); mv(3, 18.4, 0.3, (a) => a.btn('.h-arc')); mv(3, 19.05, 0.5, (a) => a.btn('.h-arc i'));
  act(3, 19.25, (a) => a.runBoat(1.62, 0.134)); mv(3, 19.42, 0.24, (a) => a.pt('river', 2)); act(3, 19.44, (a) => a.mark('river', 2)); mv(3, 19.8, 0.16, (a) => a.pt('river', 0)); act(3, 19.8, (a) => a.mark('river', 0));
  mv(3, 20.14, 0.16, (a) => a.pt('river', 1)); act(3, 20.14, (a) => a.mark('river', 1)); tap(20.82); act(3, 20.86, (a) => a.go('villas', { d: 0.24 }));
  mv(3, 21.02, 0.12, (a) => a.pt('villas', 3)); act(3, 21.02, (a) => a.mark('villas', 3)); mv(3, 21.55, 0.2, (a) => a.pt('villas', 4)); act(3, 21.55, (a) => a.mark('villas', 4)); mv(3, 21.67, 0.1, (a) => a.pt('villas', 2)); act(3, 21.67, (a) => a.mark('villas', 2)); mv(3, 21.92, 0.12, (a) => a.pt('villas', 11)); act(3, 21.92, (a) => a.mark('villas', 11)); act(3, 22.2, (a) => a.mark());
  mv(3, 22.46, 0.24, (a) => a.pt('villas', 6)); act(3, 22.44, (a) => a.mark('villas', 6)); tap(22.56); act(3, 22.6, (a) => a.openVilla(6, { d: 0.2 }));
  mv(3, 23.68, 0.6, (a) => a.btn('.h-main')); tap(23.7); act(3, 23.74, (a) => a.go('plan', { d: 0.12, quick: true }));
  mv(3, 24.44, 0.3, (a) => a.pt('plan', 3)); act(3, 24.46, (a) => a.mark('plan', 3)); tap(24.98); act(3, 25.02, (a) => a.openRoom(3)); act(3, 25.72, (a) => a.mark()); mv(3, 25.9, 0.18, (a) => a.pt('plan', 4)); act(3, 25.86, (a) => a.mark('plan', 4)); act(3, 26.42, (a) => a.mark()); mv(3, 26.58, 0.14, (a) => a.pt('plan', 0)); act(3, 26.58, (a) => a.mark('plan', 0)); act(3, 26.7, (a) => a.mark());
  mv(3, 27, 0.26, (a) => a.btn('.h-back')); tap(27.02); act(3, 27.06, (a) => a.go('front', { d: 0.2 })); tap(27.84); act(3, 27.88, (a) => a.go('villas', { d: 0.2 })); tap(28.82); act(3, 28.86, (a) => a.go('river', { d: 0.2 }));
  act(3, 29.04, (a) => a.runBoat(24)); mv(3, 29.24, 0.2, (a) => a.pt('river', 2)); act(3, 29.24, (a) => a.mark('river', 2)); mv(3, 29.5, 0.16, (a) => a.pt('river', 4)); act(3, 29.38, (a) => a.mark('river', 4)); act(3, 29.58, (a) => a.mark());
  T.to({}, { duration: 0.05 }, CUT[4]);

  function at0(i, xy) { const p = P[i], q = xy(p.api, p), [x, y] = box(p); gsap.killTweensOf(ghost); gsap.set(ghost, { x: x + q[0], y: y + q[1], scale: 1 }); gsap.to(ghost, { autoAlpha: 1, duration: 0.12 }); }

  const p0 = await load(0); if (dead) return { kill };
  await go(0); p0.reset(); at0(0, (a) => { const q = a.floorAt(30); return [q[0] - 0.05 * view.clientWidth, q[1]]; }); T.play(0);
  load(1).then(() => !dead && load(2)).then(() => !dead && load(3));
  return { kill, tl: T };
}
