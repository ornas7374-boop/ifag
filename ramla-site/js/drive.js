// The jeep: arcade handling on real sand heights, a driver that can take you there, and ten barrels to knock over.
import * as THREE from 'three';
import { ground, SOLID, EDGE, route } from './world.js';
import { DRUMS } from './data.js';
import * as S from './scene.js';
const { sin, cos, abs, min, max, hypot, atan2, PI, sign, random } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const car = { x: 0, z: 0, y: 0, a: -.55, v: 0, side: 0, vy: 0, air: false, steer: 0, path: null, done: null, stuck: 0, back: 0, roll: 0, hit: 0 };
export const input = { gas: 0, turn: 0, boost: false };
const SC = 1.12, AX = 1.2 * SC, TR = .8 * SC; let root, body, wheels = [], beams = [], spin = 0, last = null, bob = 0, bobV = 0;
const up = V(0, 1, 0), n = V(0, 1, 0), f = V(0, 0, -1), r = V(1, 0, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion();
const pins = [];
export function build() {
  root = new THREE.Group(); root.scale.setScalar(SC); body = S.model('jeep'); root.add(body);
  for (const [x, z] of [[-.8, -1.2], [.8, -1.2], [-.8, 1.2], [.8, 1.2]]) { const g = new THREE.Group(), w = S.model('wheel'); g.position.set(x, .5, z); g.add(w); root.add(g); wheels.push({ g, w, x, z }); }
  for (const s of [-1, 1]) { const l = new THREE.SpotLight('#ffe0a6', 0, 30, .5, 1, 1.5); l.position.set(s * .6, 1.15, -1.9); l.target.position.set(s * 1.1, -.4, -12); body.add(l, l.target); beams.push(l); }
  S.scene.add(root); const rows = [[0], [-.55, .55], [-1.1, 0, 1.1], [-1.65, -.55, .55, 1.65]];
  rows.forEach((row, i) => row.forEach(x => { const o = S.model('drum'); S.scene.add(o); const p = { o, hx: DRUMS[0] + x * 1.25, hz: DRUMS[1] + i * 1.15, p: V(0, 0, 0), v: V(0, 0, 0), w: V(0, 0, 0), q: new THREE.Quaternion() }; pins.push(p); })); rack();
}
export function rack() { for (const p of pins) { p.p.set(p.hx, ground(p.hx, p.hz) + .5, p.hz); p.v.set(0, 0, 0); p.w.set(0, 0, 0); p.q.identity(); p.live = p.down = false; } }
export const downCount = () => pins.reduce((a, p) => a + p.down, 0);
export function go(x, z, done) { car.path = route(car.x, car.z, x, z); car.done = done; car.stuck = car.back = car.lost = car.trip = 0; car.goal = [x, z]; }
export function stop() { car.path = null; car.done = null; }
export const place = (x, z, a) => { Object.assign(car, { x, z, y: ground(x, z), v: 0, side: 0, vy: 0, air: false }); if (a != null) car.a = a; last = null; };
export function step(dt, t) {
  let gas = input.gas, turn = input.turn, top = input.boost ? 21 : 14.5;
  if (car.path) {
    if (abs(gas) + abs(turn) > .15) stop(); else {
      const far = i => hypot(car.path[i][0] - car.x, car.path[i][1] - car.z); while (car.path.length > 1 && (far(0) < 4.2 || far(1) < far(0))) car.path.shift();
      const [gx, gz] = car.path[0], end = hypot(car.goal[0] - car.x, car.goal[1] - car.z), want = atan2(-(gx - car.x), -(gz - car.z)); let d = want - car.a; d = atan2(sin(d), cos(d));
      if (car.back > 0) { car.back -= dt; gas = -.8; turn = -sign(d); } else { turn = max(-1, min(1, d * 2.4)); gas = max(.28, 1 - abs(d) * .75); const lim = min(13, 2.4 + end * .62); if (car.v > lim) gas = -.55; car.stuck = abs(car.v) < .7 ? car.stuck + dt : 0; car.lost = abs(d) > 1.1 ? car.lost + dt : 0; if (car.stuck > 1.1 || car.lost > 2) { car.back = car.lost > 2 ? 1.3 : .9; car.stuck = car.lost = 0; } } if ((car.trip += dt) > 40) place(...car.goal);
      if (car.path.length === 1 && end < 1.7) { const cb = car.done; stop(); gas = 0; car.v *= .5; cb?.(); }
    }
  }
  car.steer += (turn - car.steer) * min(1, dt * 7); const fx = -sin(car.a), fz = -cos(car.a), e = 1.1, slope = (ground(car.x + fx * e, car.z + fz * e) - ground(car.x - fx * e, car.z - fz * e)) / (2 * e);
  if (!car.air) { const brake = gas * car.v < 0; car.v += gas * (brake ? 26 : 13 * (1 - min(1, abs(car.v) / (gas < 0 ? 6 : top)))) * dt - slope * 7.5 * dt; car.v *= 1 - (abs(gas) < .05 ? 1.5 : .22) * dt; if (abs(gas) < .05 && abs(car.v) < .5) car.v *= 1 - 7 * dt;
    const g = car.v / (1 + abs(car.v) * .055), da = car.steer * g * .3 * dt; car.a += da; car.side += -da * abs(car.v) * .62; car.side *= 1 - 3.4 * dt; } else car.a += car.steer * .4 * dt;
  car.x += (fx * car.v + cos(car.a) * car.side) * dt; car.z += (fz * car.v - sin(car.a) * car.side) * dt; car.hit = 0;
  for (const [x, z, R] of SOLID) { const dx = car.x - x, dz = car.z - z, d = hypot(dx, dz), w = R + 1.45; if (d < w && d > .001) { car.x = x + dx / d * w; car.z = z + dz / d * w; const into = -(dx * fx + dz * fz) / d * sign(car.v); if (into > .25) { car.hit = abs(car.v) * into; car.v *= 1 - .85 * into; } } }
  const R = hypot(car.x, car.z); if (R > EDGE) { car.x *= EDGE / R; car.z *= EDGE / R; car.v *= 1 - 2 * dt; }
  // height, jumps, landing
  const gy = ground(car.x, car.z), was = car.gy ?? gy, climb = (gy - was) / max(dt, .001); car.gy = gy;
  if (car.air) { car.vy -= 17 * dt; car.y += car.vy * dt; if (car.y <= gy) { bobV -= min(3.2, -car.vy * .32); if (car.vy < -4) for (let i = 0; i < 14; i++) dust(random() * 2 - 1, 1.6); car.air = false; car.y = gy; } }
  else { if (abs(car.v) > 7 && climb < car.vy - 17 * dt - 2.2 && car.vy > 1) { car.air = true; car.y += car.vy * dt; } else { car.y = gy; car.vy = climb * .6 + car.vy * .4; } }
  bobV += (-bob * 130 - bobV * 11) * dt; bob += bobV * dt;
  // tilt to the sand
  r.set(cos(car.a), 0, -sin(car.a)); const h = (a, b) => ground(car.x + fx * a + r.x * b, car.z + fz * a + r.z * b); if (!car.air) { f.set(fx * 2 * AX, h(AX, 0) - h(-AX, 0), fz * 2 * AX).normalize(); r.set(r.x * 2 * TR, h(0, TR) - h(0, -TR), r.z * 2 * TR).normalize(); n.crossVectors(r, f).normalize(); } else { f.set(fx, max(-.5, car.vy * .035), fz).normalize(); n.crossVectors(r, f).normalize(); }
  m.makeBasis(r.crossVectors(f, n).normalize(), n, f.negate()); q.setFromRotationMatrix(m); f.negate(); root.quaternion.slerp(q, 1 - Math.exp(-dt * (car.air ? 3 : 13))); root.position.set(car.x, car.y + .02, car.z);
  car.roll += ((-car.steer * min(1, abs(car.v) / 11) * .085 * sign(car.v || 1)) - car.roll) * min(1, dt * 6); body.position.y = bob + sin(t * 31) * .004; body.rotation.set(-gas * .025 * (abs(car.v) < 12 ? 1 : .2), 0, car.roll);
  spin -= car.v * dt / (.5 * SC); for (const w of wheels) { w.w.rotation.x = spin; w.g.rotation.y = w.z < 0 ? car.steer * .5 : 0; w.g.position.y = .5 + (car.air ? -.12 : 0); }
  const on = (.12 + .88 * S.now.star ** 1.5) * S.reveal.on.value * (S.now.star > .05 ? 1 : 0); for (const l of beams) l.intensity = on * 210;
  // tracks and dust
  if (!car.air) { const now = [-1, 1].map(s => [car.x - fx * AX + cos(car.a) * TR * s, car.z - fz * AX - sin(car.a) * TR * s]); if (!last) last = now; else if (hypot(now[0][0] - last[0][0], now[0][1] - last[0][1]) > .16) { S.stamp(now.map((p, i) => [...last[i], ...p])); last = now; } const k = abs(car.v) / 14 + abs(car.side) * .35 + abs(gas) * .15 * (abs(car.v) < 4 ? 1 : 0); if (abs(car.v) > 1.2 && random() < k * dt * 62) dust(random() > .5 ? 1 : -1, 1); } else last = null;
  drums(dt);
}
function dust(s, k) { const fx = -sin(car.a), fz = -cos(car.a); S.puff(car.x - fx * AX * 1.1 + cos(car.a) * TR * s, car.y + .25, car.z - fz * AX * 1.1 - sin(car.a) * TR * s, -fx * car.v * .16 + (random() - .5) * 1.8 * k, .7 + random() * .9 * k, -fz * car.v * .16 + (random() - .5) * 1.8 * k, 1 + random() * .9, 1.0 + random() * .8, 0); }
const d = V(0, 0, 0), ax = V(0, 0, 0), qa = new THREE.Quaternion();
function drums(dt) {
  const fx = -sin(car.a), fz = -cos(car.a);
  for (const p of pins) {
    for (const k of [1.35, 0, -1.35]) { const dx = p.p.x - car.x - fx * k, dz = p.p.z - car.z - fz * k, l = hypot(dx, dz); if (l < 1.38 && p.p.y - car.y < 1.8) { p.p.x += dx / l * (1.38 - l); p.p.z += dz / l * (1.38 - l); const s = max(0, (fx * dx + fz * dz) / l * car.v); if (s > .4) { p.v.set(dx / l * s * .75 + fx * car.v * .45, 1.4 + s * .26, dz / l * s * .75 + fz * car.v * .45); p.w.set(p.v.z * 1.3, (random() - .5) * 5, -p.v.x * 1.3); p.live = true; car.v *= .965; car.hit = max(car.hit, s * .4); } } }
    if (p.live) { p.v.y -= 15 * dt; p.p.addScaledVector(p.v, dt); const wl = p.w.length(); if (wl > .01) p.q.premultiply(qa.setFromAxisAngle(ax.copy(p.w).divideScalar(wl), wl * dt)); d.set(0, 1, 0).applyQuaternion(p.q); const rest = .33 + .17 * abs(d.y) ** 3, g = ground(p.p.x, p.p.z) + rest;
      if (p.p.y < g) { p.p.y = g; if (p.v.y < 0) p.v.y *= -.28; const fr = Math.exp(-2.1 * dt); p.v.x *= fr; p.v.z *= fr; if (abs(d.y) < .9) { p.w.set(p.v.z / .33, p.w.y * .97, -p.v.x / .33); // lie down flat, then roll
          ax.set(d.z, 0, -d.x).normalize(); p.q.premultiply(qa.setFromAxisAngle(ax, d.y * min(1, dt * 7) * -1)); } else if (p.v.length() < .3) p.w.multiplyScalar(.85); if (p.v.lengthSq() < .02 && abs(d.y) < .05) p.live = false; }
      p.down = p.down || abs(d.y) < .75; }
    for (const o of pins) if (o !== p) { const dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, l = hypot(dx, dz), w = .67; if (l < w && l > .001 && abs(o.p.y - p.p.y) < .8 && (p.live || o.live)) { const k = (w - l) / 2; o.p.x += dx / l * k; o.p.z += dz / l * k; p.p.x -= dx / l * k; p.p.z -= dz / l * k; const s = ((p.v.x - o.v.x) * dx + (p.v.z - o.v.z) * dz) / l; if (s > .5) { o.v.x += dx / l * s * .8; o.v.z += dz / l * s * .8; o.v.y += .7; o.w.set(o.v.z * 1.6, 0, -o.v.x * 1.6); p.v.x -= dx / l * s * .6; p.v.z -= dz / l * s * .6; o.live = true; } } }
    const k = S.reveal.r.value > 22 ? 1 : 0; p.o.visible = !!k; p.o.position.copy(p.p); p.o.quaternion.copy(p.q);
  }
}
