/* Canvas drawings. DRAW(ctx, viz, u, M): u = seconds since the scene began, M = moment the motion has finished. */
(() => {
  const C = { ink: '#f3efe7', mute: '#99a1ae', line: '#262c36', hot: '#ff7a3d', blue: '#4ea8ff', gold: '#f2c14e', ok: '#7fd18b', red: '#ff6b62' }, SER = [C.blue, C.hot, C.gold, C.ok, C.red];
  const X0 = 90, X1 = 990, Y0 = 78, Y1 = 474, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = (v) => { v = cl(v); return v < .5 ? 2 * v * v : 1 - 2 * (1 - v) ** 2; };
  let c, V, px, py;
  const text = (s, x, y, col, size = 32, al = 'left', it = true) => { c.font = `${it ? 'italic 500' : '600'} ${size}px ${it ? '"STIX Two Text"' : '"IBM Plex Sans Arabic"'}, "DejaVu Serif"`; c.textAlign = al; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = 'rgba(13,16,21,.9)'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  const line = (a, b, d, e, col, w = 4, dash = []) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.lineCap = 'round'; c.stroke(); c.setLineDash([]); };
  const dot = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const clip = () => { c.save(); c.beginPath(); c.rect(X0 - 40, Y0 - 12, X1 - X0 + 80, Y1 - Y0 + 24); c.clip(); };
  function setup(v) { V = v; px = (x) => X0 + (x - v.x[0]) / (v.x[1] - v.x[0]) * (X1 - X0); py = (y) => Y1 - (y - v.y[0]) / (v.y[1] - v.y[0]) * (Y1 - Y0); }
  const nice = (d) => { const p = 10 ** Math.floor(Math.log10(d)), m = d / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  function axes(k) {
    const ax = cl(py(0), Y0, Y1), ay = cl(px(0), X0, X1); c.globalAlpha *= k; line(X0 - 20, ax, X1 + 20, ax, '#47505e', 3); line(ay, Y1 + 12, ay, Y0 - 10, '#47505e', 3);
    const s = nice((V.x[1] - V.x[0]) / 6), q = nice((V.y[1] - V.y[0]) / 4);
    for (let i = Math.ceil(V.x[0] / s); i * s <= V.x[1]; i++) if (i) { const x = px(i * s); line(x, ax - 6, x, ax + 6, '#47505e', 3); text(String(+(i * s).toFixed(2)).replace('-', '−'), x, ax + 25 > Y1 + 14 ? ax - 24 : ax + 25, C.mute, 24, 'center', false); }
    for (let i = Math.ceil(V.y[0] / q); i * q <= V.y[1]; i++) if (i) { const y = py(i * q); line(ay - 6, y, ay + 6, y, '#47505e', 3); text(String(+(i * q).toFixed(2)).replace('-', '−'), ay - 14, y, C.mute, 24, 'right', false); }
    c.globalAlpha /= k || 1;
  }
  function graph(segs, k, col, w = 6, dash = []) { // k = share of the sideways range drawn so far
    const lim = V.x[0] + (V.x[1] - V.x[0]) * k; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash); c.beginPath();
    for (const s of segs) { let on = 0; for (const [x, y] of s) { if (x > lim) break; on++ ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)); } } c.stroke(); c.setLineDash([]);
  }
  const at = (segs, x) => { for (const s of segs) if (x >= s[0][0] && x <= s[s.length - 1][0]) { let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; s[m][0] <= x ? (a = m) : (b = m); } const u = (x - s[a][0]) / (s[b][0] - s[a][0] || 1); return s[a][1] + (s[b][1] - s[a][1]) * u; } return null; };
  function tangent(x, y, m, col = C.gold, L = 150) { const X = px(x), Y = py(y), sx = (X1 - X0) / (V.x[1] - V.x[0]), sy = (Y1 - Y0) / (V.y[1] - V.y[0]), a = Math.atan2(-m * sy, sx); line(X - Math.cos(a) * L, Y - Math.sin(a) * L, X + Math.cos(a) * L, Y + Math.sin(a) * L, col, 5); }
  const fmt = (m) => (Math.abs(m) < .005 ? 0 : m).toFixed(2).replace('-', '−');
  const legend = (L, k) => { L = L.map((s, i) => [s, SER[i]]).filter(([s]) => s); let x = X1 + 10; c.globalAlpha *= k; for (const [s, col] of [...L].reverse()) { text(s, x, 24, col, 38, 'right'); x -= c.measureText(s).width + 34; } c.globalAlpha /= k || 1; };
  const slope = (m, k = 1) => { c.globalAlpha *= k; text(`slope = ${fmt(m)}`, X0 - 10, 24, C.gold, 34, 'left', false); c.globalAlpha /= k || 1; };
  const K = {
    plot(u, M) {
      axes(io(u / .5)); clip(); graph(V.c[0], io((u - .2) / 1), C.blue);
      const g = V.c[1], k = cl((u - 1.2) / (M - 1.2));
      if (g && g.length) {
        const e = io(k) * .2 + k * .8, vis = V.c[0].flat().filter(([, y]) => y > V.y[0] && y < V.y[1]), a = Math.max(g[0][0][0], vis[0][0]), z = Math.min(g[g.length - 1].at(-1)[0], vis.at(-1)[0]), x = a + (z - a) * (.04 + .92 * e); if (k > 0) graph(g, ((x - V.x[0]) / (V.x[1] - V.x[0])), C.hot, 5);
        const y = at(V.c[0], x), m = at(g, x); if (k > 0 && y !== null && m !== null && Math.abs(m) < 5000) { tangent(x, y, m); dot(px(x), py(y), 11, C.ink); dot(px(x), py(m), 9, C.hot); c.restore(); slope(m, cl((u - 1.2) / .3)); clip(); }
      }
      if (V.dot) { const q = io((u - 1) / .7), [x, y] = V.dot; line(px(x), py(0), px(x), py(y * q), C.gold, 4, [10, 10]); if (q >= 1) line(px(0), py(y), px(x), py(y), C.gold, 4, [10, 10]); dot(px(x), py(y * q), 13, C.gold); if (q > .5) text(`(${fmt(x)}, ${fmt(y)})`, px(x) + 26, cl(py(y) + 34, Y0 + 60, Y1 - 60), C.gold, 32, 'left', false); }
      c.restore(); legend(V.l, cl((u - .6) / .4));
    },
    multi(u, M) { axes(io(u / .5)); clip(); const n = V.c.length, st = (M - .3) / n; V.c.forEach((g, i) => { const k = io((u - .3 - i * st) / st); if (k > 0) graph(g, k, SER[i], i ? 5 : 6, /^= |y = /.test(V.l[i]) ? [14, 12] : []); }); c.restore(); legend(V.l.filter((_, i) => u > .3 + i * st + st * .4), 1); },
    secant(u, M) {
      axes(io(u / .5)); clip(); graph(V.c[0], io((u - .2) / 1), C.blue); const k = cl((u - 1.3) / (M - 1.3)), t = 1 - io(k), i = Math.max(0, Math.round(t * 60) - 1), [h, fh] = V.h0[i], A = V.a, B = A + h, end = k >= .985, m = end ? V.s : (fh - V.fa) / h;
      if (u > 1.1) { tangent(A, V.fa, m, end ? C.ok : C.gold, 340); if (!end) { line(px(A), py(V.fa), px(B), py(V.fa), C.mute, 3, [8, 8]); line(px(B), py(V.fa), px(B), py(fh), C.mute, 3, [8, 8]); dot(px(B), py(fh), 11, C.hot); } dot(px(A), py(V.fa), 13, C.ink); }
      c.restore(); legend(V.l, 1); if (u > 1.1) { slope(m); text(end ? 'h → 0' : `h = ${h.toFixed(2)}`, X0 + 260, 24, end ? C.ok : C.hot, 34, 'left', false); }
    },
    corner(u, M) { axes(io(u / .5)); const a = V.at, k = io((u - .2) / 1); clip(); line(px(a), py(0), px(a - 3 * k), py(3 * k), C.blue, 6); line(px(a), py(0), px(a + 3 * k), py(3 * k), C.blue, 6); c.restore(); dot(px(a), py(0), 13, C.hot);
      const l = cl((u - 1.4) / .5), r = cl((u - 2.1) / .5); c.globalAlpha *= r; text('slope = −1', px(a - 2) - 20, py(1.2), C.gold, 34, 'right', false); c.globalAlpha /= r || 1; c.globalAlpha *= l; text('slope = +1', px(a + 2) + 20, py(1.2), C.gold, 34, 'left', false); c.globalAlpha /= l || 1; if (u > 2.8) text('corner', px(a) + 30, py(0) - 46, C.hot, 34, 'left', false); },
    jump(u) { axes(io(u / .5)); const k = io((u - .2) / 1); line(px(-3), py(-2), px(-3 + 3 * k), py(-2 + 3 * k), C.blue, 6); if (u > 1) { const q = io((u - 1) / .9); line(px(0), py(3), px(3 * q), py(3 + 3 * q), C.blue, 6); dot(px(0), py(3), 12, C.blue); dot(px(0), py(1), 12, C.blue); dot(px(0), py(1), 7, '#0d1015'); } if (u > 2) { line(px(0), py(1.25), px(0), py(2.75), C.hot, 5, [10, 10]); text('jump', px(0) - 24, py(2), C.hot, 34, 'right', false); } },
    curve(u, M) {
      axes(io(u / .5)); clip(); const k = io((u - .2) / 1.1); for (const s of V.c) { c.beginPath(); s.slice(0, Math.ceil(s.length * k)).forEach(([x, y], i) => i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))); c.strokeStyle = C.blue; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
      let m = null; if (u > 1.2) { if (V.at) { const [x, y, q] = V.at; m = q; tangent(x, y, m, C.gold, 190 * io((u - 1.2) / .6)); dot(px(x), py(y), 13, C.ink); } else { const s = V.c[0], n = s.length - 3, j = cl((u - 1.2) / (M - 1.2)) * n * .94 + n * .03 + 1, i = Math.floor(j), f = j - i, A = s[i], B = s[i + 1]; const x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f; m = (B[1] - A[1]) / (B[0] - A[0]); if (Math.abs(m) < 60) { tangent(x, y, m); dot(px(x), py(y), 12, C.ink); } } } c.restore(); if (m !== null && Math.abs(m) < 60) slope(m);
    },
    onion(u) { const cx = 540, cy = 268, R = [[200, C.blue, '( … )⁵', 'outer'], [140, C.hot, '3x + 1', 'inner']]; R.forEach(([r, col, s, n], i) => { const k = io((u - .3 - i * .8) / .7); c.beginPath(); c.arc(cx, cy, r * k, 0, 7); c.fillStyle = '#12161d'; c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); if (k >= 1) { text(s, cx, i ? cy : cy - 164, col, i ? 48 : 40, 'center'); text(n, cx + (i ? -320 : 320), cy + (i ? 90 : -90), col, 38, 'center', false); line(cx + (i ? -250 : 250), cy + (i ? 80 : -80), cx + (i ? -r * .92 : r * .95), cy + (i ? 45 : -40), col, 3); } }); if (u > 2.4) text('5(3x + 1)⁴', 150, 60, C.blue, 42, 'center'); if (u > 3) text('× 3', 300, 60, C.hot, 42, 'center'); },
  };
  window.DRAW = (ctx, v, u, M) => { c = ctx; if (v.x) setup(v); K[v.v](u, M); };
})();
