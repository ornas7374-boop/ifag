import * as THREE from 'three';
import { FILM, RING, LINE, SPREAD, PROPS, BURST, PACE, FOCUS, STAGES, PER, LAMP, read, lerp, clamp, smooth } from './timing.js';
import { BACK, icon } from './data.js';
import { label, beads, shapes, studioEnv, makeCan } from './can.js';

const RAD = Math.PI / 180;
/* The film played inside the picture. At both ends the 3D can stands exactly where the picture's can stands. */
export function makeFilm({ $, $$, G, scene, ptr, mob }) {
  const cv = $('#film'), F = { lamp: { t: 0 }, t: 1.8, prog: 0 }, info = $('#finfo'), words = $('#fwords'), line = $('#fline'), bar = $('#bar'), can = $('#can'), say = $('.say'), badges = $('#badges'), rest = $('#rest'), foot = $('#foot'), hero = $('.hero');
  info.innerHTML = BACK.map((b) => `<article><b>${icon(b.i)}</b><h3>${b.h.join('<br>').replace('&', '&amp;')}</h3><p>${b.p}</p></article>`).join(''); const arts = $$('article', info);
  bar.insertAdjacentHTML('beforeend', Array.from({ length: STAGES + 1 }, (_, i) => `<u style="left:${i / STAGES * 100}%"></u>`).join(''));
  F.length = () => Math.round(innerHeight * STAGES * (mob() ? PER.phone : PER.wide)); F.seek = (p) => { F.prog = p; };
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { F.ready = Promise.resolve(); F.length = () => 0; F.frame = () => {}; F.lamp.t = 9; return F; }
  const FOV = 20, stage = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 80); cam.position.z = 5 / Math.tan(FOV / 2 * RAD);
  const key = new THREE.DirectionalLight('#f4fff2', 2.6), fill = new THREE.DirectionalLight('#d8fff0', 1.0); key.position.set(-2.5, 7, 9); fill.position.set(6, 1, 6); stage.add(key, fill, new THREE.AmbientLight('#fff', .55));
  let W = 0, H = 0, tall = false; const size = () => { W = document.documentElement.clientWidth; H = cv.clientHeight; tall = W < H; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 800 ? 1.5 : 1.75, 2400 / W)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  let cans = null, props = []; const small = innerWidth < 800, N = 13, MID = 6;
  const pic = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
  F.ready = (async () => {
    const names = ['tea', 'guarana', 'maca', 'schisandra', 'mint'], [lab, ...im] = await Promise.all([pic('img/label.webp'), ...names.map((k) => pic(`img/${k}.webp`)), document.fonts.load('500 40px Barlow'), document.fonts.load('400 16px Inter')]);
    size(); const env = studioEnv(renderer), S = shapes(), tex = label(lab, BACK, ['Natural energy', 'from nature'], small ? 1230 : 1840, small ? 1000 : 1500), drops = beads(small ? 870 : 1738, small ? 768 : 1536);
    cans = Array.from({ length: N }, () => { const c = makeCan(S, env, tex, drops); c.m.envMapIntensity = .5; c.u.uGlow.value.set('#c4ecb8'); c.g.rotation.order = 'ZXY'; stage.add(c.g); return c; });
    props = PROPS.map(([k, x, y, h, a, spin, z]) => { const i = im[names.indexOf(k)], t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = z > 0 ? 5 : -5; s.visible = false; stage.add(s); return { s, x, y, h, a, spin, z, q: i.width / i.height }; });
    await renderer.compileAsync(stage, cam); renderer.render(stage, cam);
  })().catch((e) => { console.error(e); cans = null; });

  // x, y, height in frame pixels (960x600, the height is the screen) to the 3D world
  const place = (c, x, y, h, rz, rx, ry, z = 0) => { const s = h / 60; c.g.position.set((x - 480) / 60, (300 - y) / 60, z); c.g.scale.setScalar(s); c.g.rotation.set(rx * RAD, ry * RAD, rz * RAD); };
  const mainAt = (x, y, h) => (tall ? [480 + (x - 480) * .5, 300 + (y - 300) * .62 - 62, h * (mob() ? .66 : .74)] : [x, y, h]);
  let sx = 0, sy = 0, last = 0, shown = -1, was = -1, touched = false; const a = [], b = [], c0 = [];
  F.frame = (now) => {
    const dt = Math.min(.08, now - last || .016); last = now; if (!cans) return; if (W !== document.documentElement.clientWidth || H !== cv.clientHeight) size();
    const L = F.lamp.t, t = F.force ?? read(PACE, F.prog * STAGES, 1), opening = L < LAMP.len, idle = !opening && (F.prog <= 0 || F.prog >= 1) && F.force === undefined; F.t = t;
    const [px, py] = ptr(), k = 1 - Math.exp(-dt * 5); sx += (px - sx) * k; sy += (py - sy) * k;
    if (idle) { if (was !== 1) { was = 1; cv.style.visibility = 'hidden'; clear(); } return; } was = 0; cv.style.visibility = 'visible'; touched = true;
    const f = 600 / H, R = [480 + (G.can.x - W / 2) * f, G.can.y * f, G.can.h * f];
    const lit = smooth(LAMP.open, LAMP.open + .9, L), out = smooth(1.84, 2.15, t) * (1 - smooth(9.55, 9.95, t)), hold = 1 - smooth(1.8, 2.3, t) + smooth(9.25, 9.9, t);   // hold 1 = the picture's place
    const dark = smooth(2.85, 3.05, t) * (1 - smooth(5.95, 6.2, t)), M = read(FILM, clamp(t, 1.8, 9.4), 0, a), [mx, my, mh] = mainAt(M[0], t > 9.2 ? lerp(M[1], R[1], smooth(9.2, 9.9, t)) : M[1], M[2]), row = t > 7.5, sp = read(SPREAD, t, 1), gather = smooth(7.45, 7.8, t);
    const X = lerp(mx, R[0], hold), Y = lerp(my + gather * (tall ? 96 : 26), R[1], hold), Hh = lerp(mh, R[2], hold), rz = M[3] * (1 - hold), rx = lerp(M[4], 4, hold), ry = M[5] * (1 - hold) + sx * 8 * (1 - hold);
    cans.forEach((c, i) => {
      const d = i - MID; c.g.visible = true;
      if (!d) { c.g.visible = !opening; place(c, X, Y + Math.sin(now * 1.1) * 3 * (1 - hold), Hh, rz, rx + sy * 3 * (1 - hold), ry); c.u.uDark.value = dark; c.u.uFocus.value = 1 - read(FOCUS, t, 1); c.u.uLit.value = 1; c.u.uRim.value = .2; c.g.userData.base.material.color.setScalar(.5 * (1 - .8 * dark)); c.metal.envMapIntensity = lerp(1, .8, dark); return; }
      if (opening && L < LAMP.open + .75) {                       // the dark row, before the lamp opens up the picture
        const q = read(RING, d, 0, b), z = R[2] / 290, go = smooth(LAMP.open - .1, LAMP.open + .65, L); if (Math.abs(d) > 6) { c.g.visible = false; return; }
        place(c, R[0] + (q[0] - 480) * z * (tall ? .92 : 1) + Math.sign(d) * go * go * 1150, R[1] + (q[1] - 305) * z, q[2] * z, q[3], q[4] + 10, q[5]); c.u.uLit.value = .02; c.u.uRim.value = [.3, .6, .9, .5, 0, .9, .5, .4, .3][clamp(d + 4, 0, 8)] * smooth(0, .5, L); c.u.uDark.value = 0; c.g.userData.base.material.color.setScalar(.12); c.metal.envMapIntensity = .35; return;
      }
      if (!row || t > 9.98) { c.g.visible = false; return; }
      const q = read(LINE, d, 0, b), z = tall ? .86 : 1, sl = sx * 46 * gather * (1 - hold); place(c, X + d * sp * z - sl, Y + q[0] * z + sl * .144, q[1] * (Hh / 215) * lerp(1, .72, hold), q[2], q[3], q[4] + (1 - gather) * -70 * Math.sign(d), -Math.abs(d) * .02); c.u.uLit.value = 1; c.u.uRim.value = .2; c.u.uDark.value = 0; c.g.userData.base.material.color.setScalar(.5); c.metal.envMapIntensity = 1.2; c.m.envMapIntensity = .5;
    });
    const roll = read(BURST, t, 1), on = smooth(6.14, 6.3, t) * (1 - smooth(7.36, 7.6, t)); props.forEach((p, i) => { p.s.visible = on > .002; if (!p.s.visible) return; const z = (.55 + .45 * Math.min(1, roll)) * (tall ? .62 : 1), an = p.a + p.spin * (roll - 1) + Math.sin(now * .7 + i * 2) * 5, ax = (p.x - 480) / 60 * (tall ? .46 : clamp(W / H / 1.6, .8, 1.35)), ay = (300 - p.y) / 60; p.s.position.set(ax * roll + sx * p.z * .09, ay * roll + Math.sin(now * .9 + i) * .08, 0); p.s.scale.set(p.h / 60 * p.q * z, p.h / 60 * z, 1); p.s.material.rotation = an * RAD; p.s.material.opacity = on * (p.z > 0 ? 1 : .75); p.s.material.color.setScalar(p.z > 0 ? 1 : .75); });
    renderer.render(stage, cam);

    // river: night, lamp, green pool, mist
    const flick = L < LAMP.on ? 0 : L < LAMP.on + .32 ? (Math.sin(L * 71) > -.1 ? .85 : .12) : 1, night = opening ? 1 - lit : 0, mist = smooth(6.1, 6.3, t) * (1 - smooth(7.42, 7.72, t));
    scene.film = [Math.max(night, out * lerp(.62, .90, dark) * (1 - .5 * smooth(7.6, 8, t))), mist, smooth(6.08, 6.75, t) * 1.05, 0]; scene.beam = opening ? flick * (1 - lit) : 0; scene.pool = [lerp(X, 480, 0) / 960 * 0 + (.5 + (X - 480) * H / 600 / W), Y / 600, out * (.72 - .22 * dark) * (1 - .55 * gather), (G.can.y + G.can.h * .5) / H]; scene.zoom = 1 + .22 * smooth(1.8, 2.6, t) * (1 - smooth(9.2, 9.95, t));
    // the picture's own can hands over to the 3D one and takes it back
    can.style.opacity = opening ? smooth(LAMP.on, LAMP.on + .02, L) : 1 - smooth(1.8, 1.835, t) + smooth(9.93, 9.99, t); can.style.filter = opening ? `brightness(${lerp(flick, 1, lit).toFixed(3)})` : ''; foot.style.opacity = opening ? flick : 1 - out;
    // the picture's words step aside and come back
    const gone = smooth(1.82, 1.98, t) * (1 - smooth(9.72, 9.98, t)), put = (e, x, y) => { e.style.opacity = opening && e === badges ? lit : opening ? '' : 1 - gone; e.style.visibility = gone > .995 ? 'hidden' : ''; e.style.transform = gone ? `translate(${x * gone}px,${y * gone}px)` : ''; };
    put(say, -70, 0); put(badges, 70, 0); if (!opening) put(rest, 0, 130); hero.style.setProperty('--shade', 1 - gone);
    words.style.visibility = t > 6.3 && t < 7.7 ? 'visible' : 'hidden'; words.style.opacity = .92 * smooth(6.32, 6.5, t) * (1 - smooth(7.36, 7.64, t)); words.style.setProperty('--k', `${(lerp(-16, 100, smooth(6.38, 6.92, t))).toFixed(1)}%`); words.style.filter = t > 7.3 ? `blur(${(smooth(7.3, 7.64, t) * 18).toFixed(1)}px)` : '';
    line.style.visibility = t > 7.85 && t < 9.4 ? 'visible' : 'hidden'; line.style.opacity = smooth(7.9, 8.15, t) * (1 - smooth(9.05, 9.35, t));
    const n = t < 3.12 || t > 6.02 ? -1 : t < 3.98 ? 0 : t < 4.86 ? 1 : t < 5.62 ? 2 : 3; if (n !== shown) { shown = n; arts.forEach((e, i) => e.classList.toggle('on', i === n)); } info.style.visibility = t > 3 && t < 6.3 ? 'visible' : 'hidden'; info.style.opacity = 1;
    bar.style.opacity = opening ? 0 : out; bar.firstElementChild.style.transform = `scaleX(${F.prog})`;
  };
  function clear() {                                               // back to the untouched picture
    if (!touched) return; scene.film = [0, 0, 0, 0]; scene.pool[2] = 0; scene.beam = 0; scene.zoom = 1; hero.style.setProperty('--shade', 1); can.style.opacity = 1; can.style.filter = ''; foot.style.opacity = 1; for (const e of [say, badges, rest]) { e.style.opacity = ''; e.style.visibility = ''; e.style.transform = ''; }
    for (const e of [words, line, info]) { e.style.visibility = 'hidden'; } bar.style.opacity = 0; if (shown !== -1) { shown = -1; arts.forEach((e) => e.classList.remove('on')); }
  }
  return F;
}
