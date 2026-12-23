// Drawn shapes: the thorn arch behind the jacket and the spiked wordmark. All generated here.
function seeded(a) { return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

/** a tapered, bent blade from (x,y) towards angle a, with side barbs */
function blade(rnd, x, y, a, len, w, bend, depth = 0) {
  const n = 9, L = [], R = [], P = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, wob = (rnd() - .5) * .34, ww = w * (1 - t) ** .8 * (.45 + rnd() * .95) + (i === 0 ? 0 : .4);
    P.push([x, y, a]); const c = Math.cos(a), s = Math.sin(a), k = i === n ? 0 : ww;
    L.push([x - s * k, y + c * k]); R.push([x + s * k, y - c * k]);
    a += bend / n + wob * .5; x += c * len / n; y += s * len / n;
  }
  let d = 'M' + L.concat(R.reverse()).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
  if (depth < 2) for (let i = 1; i < n - 1; i++) if (rnd() < (depth ? .35 : .78)) {
    const side = rnd() < .5 ? -1 : 1, [px, py, pa] = P[i]; d += blade(rnd, px, py, pa + side * (.35 + rnd() * .6), len * (.14 + rnd() * .22) * (1 - i / n * .5), w * .5, side * -.5, depth + 1);
  }
  return d;
}
export function thorns() {
  const rnd = seeded(77); let left = '';
  // claws fan out of an arch; the right half mirrors the left
  const claws = [[498, 236, 2.16, 560, 8, .16], [540, 222, 2.02, 400, 7, .08], [455, 318, 2.35, 330, 7, -.25], [575, 205, 1.96, 440, 7, -.05], [610, 190, 1.88, 400, 6, .06], [640, 178, 1.80, 440, 6, 0], [672, 170, 1.72, 380, 6, .04], [705, 165, 1.62, 430, 6, -.04], [530, 262, 2.28, 260, 8, -.2]];
  for (const c of claws) left += blade(rnd, ...c);
  for (let i = 0; i < 9; i++) left += blade(rnd, 470 + i * 29, 262 - i * 12, 2.200 + rnd() * .6, 50 + rnd() * 90, 5, .3, 1);
  const g = `<path d="${left}"/><path transform="translate(1440)scale(-1 1)" d="${left}"/>`;
  return `<svg viewBox="0 0 1440 900"><g class="dim">${g}</g></svg><svg viewBox="0 0 1440 900" class="lit">${g}</svg>`;
}
export function mark() {
  // Z A M H A R as thin bent blades with long outer spikes
  const s = (pts, w = 5) => { const [a, b] = pts, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return `M${a}Q${m[0] + nx * 1.6} ${m[1] + ny * 1.6} ${b}Q${m[0] - nx * .7} ${m[1] - ny * .7} ${a}Z`; };
  const L = [[[2, 30], [62, 22]], [[58, 16], [8, 66]], [[0, 68], [60, 58]], [[62, 74], [80, 12]], [[78, 10], [92, 70]], [[62, 50], [98, 44]], [[96, 74], [104, 10]], [[102, 14], [118, 52]], [[118, 54], [134, 12]], [[132, 8], [140, 74]], [[146, 14], [146, 80]], [[166, 12], [164, 78]], [[138, 48], [176, 42]], [[168, 74], [186, 10]], [[184, 10], [196, 72]], [[168, 52], [200, 46]], [[204, 8], [200, 82]], [[198, 14], [232, 26]], [[234, 24], [204, 46]], [[206, 42], [240, 78]]];
  const sp = [[[2, 30], [-14, 8]], [[0, 68], [-18, 88]], [[118, 50], [118, 90]], [[104, 12], [92, -10]], [[132, 10], [146, -10]], [[60, 58], [48, 86]], [[186, 12], [178, -8]], [[232, 26], [254, 2]], [[240, 78], [262, 90]], [[30, 63], [24, 84]], [[212, 14], [222, -6]]];
  return `<path d="${L.map((p) => s(p, 5)).join('')}${sp.map((p) => s(p, 2.6)).join('')}"/>`;
}
