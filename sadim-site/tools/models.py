"""Builds the sprayer (nine parts), its circuit board, the stone letters and the slab they are cut from.
Units: the sprayer is 11 tall, 2.5 wide, 1.2 deep, y up. Letters are 1 high. python tools/models.py assets"""
import bpy, sys, json, math, base64, numpy as np
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
from shapely.geometry import Polygon, Point, LineString, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as AF
OUT = sys.argv[1]; TAU = math.tau; R = math.radians
ALU, GLASS, LIQUID, LIGHT, RUBBER, STEEL, DARK, CELL, PCB, CERAMIC, WIRE, ROCK, CUT, WHITE, GOLD = range(15)
PARTS = {}
def add(part, mat, P, N, T, pivot=(0, 0, 0)):
    d = PARTS.setdefault(part, dict(pivot=pivot, v=[], n=[], t=[], m=[], k=0)); P = np.asarray(P, float).reshape(-1, 3); T = np.asarray(T, int).reshape(-1, 3)
    d['v'].append(P); d['n'].append(np.asarray(N, float).reshape(-1, 3)); d['t'].append(T + d['k']); d['m'] += [mat] * len(T); d['k'] += len(P)
circ = lambda x, y, r, n=48: Polygon([(x + r * math.cos(a), y + r * math.sin(a)) for a in np.arange(n) / n * TAU])
fil = lambda g, a, b=0: g.buffer(a, 12).buffer(-a - b, 12).buffer(b, 12) if b else g.buffer(a, 12).buffer(-a, 12)
def stroke(L, n=26):
    """a limb: circles (x, y, r) swept along a smooth path"""
    L = np.array(L, float); k = len(L); out = []
    for i in range(k - 1):
        p0, p1, p2, p3 = L[max(i - 1, 0)], L[i], L[i + 1], L[min(i + 2, k - 1)]
        for t in np.linspace(0, 1, n // 2 + 1): out.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return unary_union([unary_union([circ(*a, 28), circ(*b, 28)]).convex_hull for a, b in zip(out, out[1:])])
def sector(cx, cy, r0, r1, a0, a1, q=.012):
    A = np.linspace(R(a0), R(a1), 40); g = Polygon([(cx + r1 * math.cos(a), cy + r1 * math.sin(a)) for a in A] + [(cx + r0 * math.cos(a), cy + r0 * math.sin(a)) for a in A[::-1]]); return g.buffer(-q, 8).buffer(q, 8)
def dense(c, step):
    c = np.array(c)[:-1]; o = []
    for a, b in zip(c, np.roll(c, -1, 0)):
        k = max(1, int(np.hypot(*(b - a)) / step)); o += [a + (b - a) * i / k for i in range(k)]
    return np.array(o)
def ext(part, mat, g, z0, z1, c=.007, grid=.03, simp=.0009, side=None, pivot=(0, 0, 0), step=.05, bottom=True):
    """an outline with thickness and a rounded, polished edge"""
    if isinstance(g, MultiPolygon) or g.geom_type == 'GeometryCollection':
        for h in g.geoms:
            if h.geom_type == 'Polygon' and h.area > 1e-5: ext(part, mat, h, z0, z1, c, grid, simp, side, pivot, step, bottom)
        return
    g = g.simplify(simp); from shapely.geometry.polygon import orient; g = orient(g); side = mat if side is None else side; caps = []
    for ring in [g.exterior, *g.interiors]:
        p = dense(ring.coords, step); n = len(p); e = np.roll(p, -1, 0) - p; L = np.hypot(e[:, 0], e[:, 1])[:, None]; e /= np.maximum(L, 1e-9); en = np.stack([e[:, 1], -e[:, 0]], 1); pn = np.roll(en, 1, 0)
        s = en + pn; s /= np.maximum(np.hypot(s[:, 0], s[:, 1])[:, None], 1e-6); mit = 1 / np.maximum((s * en).sum(1), .55)[:, None]; inn = p - s * c * mit; caps.append(inn)
        sharp = (en * pn).sum(1) < .8
        V, N, T = [], [], []
        def vert(q, z, nn): V.append((*q, z)); N.append(nn); return len(V) - 1
        L0, L1 = [], []
        for i in range(n):
            for which, nn in ((0, pn[i]), (1, en[i])) if sharp[i] else ((0, s[i]),):
                q = [vert(inn[i], z1, (nn[0] * .15, nn[1] * .15, .98)), vert(p[i], z1 - c, (nn[0] * .96, nn[1] * .96, .28)), vert(p[i], z1 - c * 1.6, (*nn, 0)), vert(p[i], z0, (*nn, 0))]
                if which == 0: L0.append(q)
                if which == 1 or not sharp[i]: L1.append(q)
        for i in range(n):
            a, b = L1[i], L0[(i + 1) % n]
            for k in range(3): T += [(a[k], a[k + 1], b[k + 1]), (a[k], b[k + 1], b[k])]
        add(part, side, V, N, T, pivot)
    pts = [q for r in caps for q in r]; E = []; k = 0
    for r in caps: E += [(k + i, k + (i + 1) % len(r)) for i in range(len(r))]; k += len(r)
    x0, y0, x1, y1 = g.bounds; I = g.buffer(-grid * .55); from shapely import contains_xy
    if not I.is_empty and grid < 1:
        X, Y = np.meshgrid(np.arange(x0, x1, grid), np.arange(y0, y1, grid)); X[1::2] += grid / 2; X, Y = X.ravel(), Y.ravel(); m = contains_xy(I, X, Y); pts += list(zip(X[m], Y[m]))
    v, _, f, *_ = delaunay_2d_cdt([Vector(q) for q in pts], E, [], 0, 1e-7)
    inner = Polygon(caps[0], [r for r in caps[1:]]).buffer(1e-6); v = np.array([(q.x, q.y) for q in v]); f = np.array([t for t in f if len(t) == 3]); cc = v[f].mean(1); f = f[contains_xy(inner, cc[:, 0], cc[:, 1])]
    a = v[f]; w = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); f[w < 0] = f[w < 0][:, ::-1]
    add(part, mat, np.c_[v, np.full(len(v), z1)], np.tile((0, 0, 1.), (len(v), 1)), f, pivot)
    if bottom: add(part, side, np.c_[v, np.full(len(v), z0)], np.tile((0, 0, -1.), (len(v), 1)), f[:, ::-1], pivot)

# ---------------------------------------------------------------- the sprayer
seam = lambda x: 2.46 + .30 * np.sin(np.clip(np.asarray(x) / 1.25, -1, 1) * math.pi / 2)  # the light runs along this line
def rr(w, d, r, n=22):
    """rounded rectangle, counter clockwise from +x: points and outward normals"""
    P, N = [], []
    for k, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        cx, cz = sx * (w / 2 - r), sz * (d / 2 - r)
        for a in np.linspace(k * math.pi / 2, (k + 1) * math.pi / 2, n): P.append((cx + r * math.cos(a), cz + r * math.sin(a))); N.append((math.cos(a), math.sin(a)))
    P, N = np.array(P), np.array(N); F = []; G = []   # flat sides get their own points so the wave stays smooth
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; F.append(a); G.append(N[i])
        if i % n == n - 1:
            k = 18 if (i // n) % 2 == 0 else 5
            for t in range(1, k): F.append(a + (b - a) * t / k); G.append(N[i])
    return np.array(F), np.array(G)
def loft(part, mat, rows, flip=False, pivot=(0, 0, 0)):
    """rows: (w, d, r, y or y(x)); neighbours share smooth normals, a repeated row makes an edge"""
    R_, V, NN, T = [], [], [], []
    for w, d, r, y in rows: p, n = rr(w, d, r); yy = y(p[:, 0]) if callable(y) else np.full(len(p), float(y)); R_.append((np.c_[p[:, 0], yy, p[:, 1]], n))
    m = len(R_[0][0])
    for i in range(len(R_) - 1):
        a, b = R_[i][0], R_[i + 1][0]
        if np.abs(a - b).max() < 1e-6: continue
        def nrm(k):
            acc = np.zeros((m, 3))
            for q in (k - 1, k):
                if 0 <= q < len(R_) - 1 and np.abs(R_[q][0] - R_[q + 1][0]).max() > 1e-6:
                    up = R_[q + 1][0] - R_[q][0]; t = np.roll(R_[q][0], -1, 0) - np.roll(R_[q][0], 1, 0); c = np.cross(up, t); L = np.linalg.norm(c, axis=1)[:, None]; c = c / np.maximum(L, 1e-9)
                    base = np.cross(b - a, np.roll(a, -1, 0) - np.roll(a, 1, 0)); base /= np.maximum(np.linalg.norm(base, axis=1)[:, None], 1e-9)
                    acc += np.where((c * base).sum(1)[:, None] > .35, c, 0) if q != i else c
            return acc / np.maximum(np.linalg.norm(acc, axis=1)[:, None], 1e-9)
        k = sum(len(v) for v in V); na, nb = nrm(i), nrm(i + 1); s = -1 if flip else 1; V += [a, b]; NN += [na * s, nb * s]
        for j in range(m):
            q = (j + 1) % m; t = [(k + j, k + m + j, k + m + q), (k + j, k + m + q, k + q)]; T += [x[::-1] for x in t] if flip else t
    add(part, mat, np.concatenate(V), np.concatenate(NN), T, pivot)
def lid(part, mat, w, d, r, y, up=1, pivot=(0, 0, 0)):
    p, _ = rr(w, d, r); yy = y(p[:, 0]) if callable(y) else np.full(len(p), float(y)); m = len(p); f = np.linspace(1, 0, 9)[:-1]; V = [np.c_[p[:, 0] * k, y(p[:, 0] * k) if callable(y) else yy, p[:, 1] * k] for k in f] + [np.array([[0, float(y(0.)) if callable(y) else y, 0]])]
    T = []
    for i in range(len(f) - 1):
        for j in range(m): q = (j + 1) % m; T += [(i * m + j, (i + 1) * m + j, (i + 1) * m + q), (i * m + j, (i + 1) * m + q, i * m + q)]
    c = len(f) * m; T += [((len(f) - 1) * m + j, c, (len(f) - 1) * m + (j + 1) % m) for j in range(m)]; T = np.array(T); T = T if up > 0 else T[:, ::-1]
    V = np.concatenate(V); add(part, mat, V, np.tile((0, float(up), 0), (len(V), 1)), T, pivot)
W, D, RD = 2.5, 1.2, .52
S0 = lambda x: seam(x) - .035
S1 = lambda x: seam(x) + .035
# 1 base: a polished steel foot
loft('base', STEEL, [(W - .34, D - .34, RD - .17, -5.5), (W - .16, D - .16, RD - .08, -5.47), (W - .05, D - .05, RD - .02, -5.38), (W, D, RD, -5.26), (W, D, RD, -5.17), (W - .05, D - .05, RD - .02, -5.14)]); lid('base', STEEL, W - .34, D - .34, RD - .17, -5.5, -1); lid('base', DARK, W - .05, D - .05, RD - .02, -5.14, 1)
loft('base', DARK, [(.95, .36, .18, -5.503), (.95, .36, .18, -5.44)], True); lid('base', DARK, .95, .36, .18, -5.502, -1)
# 2 shell: one aluminium sleeve, cut along the wave
loft('shell', ALU, [(W - .05, D - .05, RD - .02, -5.11), (W, D, RD, -5.07), (W, D, RD, -3), (W, D, RD, 0), (W, D, RD, lambda x: S0(x) - .06), (W - .03, D - .03, RD - .01, lambda x: S0(x) - .012), (W - .09, D - .09, RD - .04, S0)])
loft('shell', ALU, [(W - .09, D - .09, RD - .04, S0), (W - .24, D - .24, RD - .12, S0)]); loft('shell', DARK, [(W - .24, D - .24, RD - .12, -5.1), (W - .24, D - .24, RD - .12, S0)], True); loft('shell', ALU, [(W - .24, D - .24, RD - .12, -5.11), (W - .05, D - .05, RD - .02, -5.11)])
# 9 vial: clear walls, a funnel at the top, liquid inside
taper = lambda y: 1 - .075 * max(0, (y - 3.4) / 2.1) ** 1.5
def ring(y, o=0): k = taper(y); return ((W - .02) * k - 2 * o, (D - .02) * k - 2 * o, RD - o * .8, y)
loft('vial', GLASS, [((W - .10), (D - .10), RD - .05, S1), (W - .02, D - .02, RD - .01, lambda x: S1(x) + .05), ring(3.4), ring(4.0), ring(4.6), ring(5.1), ring(5.32), (ring(5.44, .04)), (ring(5.5, .14))]); lid('vial', GLASS, *ring(5.5, .14)[:3], 5.5, 1); lid('vial', GLASS, W - .10, D - .10, RD - .05, S1, -1)
loft('inner', GLASS, [(W - .26, D - .26, RD - .13, lambda x: S1(x) + .12), (*ring(3.6, .13)[:3], 3.6), (*ring(4.8, .13)[:3], 4.8), (*ring(5.22, .16)[:3], 5.22)], True)
loft('funnel', GLASS, [(.36, .30, .13, 4.55), (.44, .36, .15, 4.62), (.82, .52, .2, 5.30), (.96, .60, .24, 5.49)]); loft('funnel', GLASS, [(.26, .2, .09, 4.55), (.30, .22, .1, 4.64), (.70, .40, .16, 5.32), (.84, .48, .2, 5.49)], True)
LV = 4.18
loft('liquid', LIQUID, [(W - .30, D - .30, RD - .15, lambda x: S1(x) + .13), (*ring(3.6, .15)[:3], 3.6), (*ring(LV - .05, .15)[:3], LV - .05), (*ring(LV, .14)[:3], LV)]); lid('liquid', LIQUID, *ring(LV, .14)[:3], LV, 1); lid('liquid', LIQUID, W - .30, D - .30, RD - .15, lambda x: S1(x) + .13, -1)
# 7 light ring, 6 seal
loft('light', LIGHT, [(W - .16, D - .16, RD - .08, lambda x: seam(x) - .05), (W - .035, D - .035, RD - .015, lambda x: seam(x) - .034), (W - .035, D - .035, RD - .015, lambda x: seam(x) + .034), (W - .16, D - .16, RD - .08, lambda x: seam(x) + .05)]); loft('light', LIGHT, [(W - .30, D - .30, RD - .15, lambda x: seam(x) - .05), (W - .30, D - .30, RD - .15, lambda x: seam(x) + .05)], True)
for s in (-.05, .05): loft('light', LIGHT, [(W - .30, D - .30, RD - .15, lambda x, s=s: seam(x) + s), (W - .16, D - .16, RD - .08, lambda x, s=s: seam(x) + s)], s > 0)
q = lambda x: seam(x) - .20
loft('seal', RUBBER, [(W - .34, D - .34, RD - .17, lambda x: q(x) - .09), (W - .27, D - .27, RD - .14, lambda x: q(x) - .05), (W - .27, D - .27, RD - .14, lambda x: q(x) + .05), (W - .34, D - .34, RD - .17, lambda x: q(x) + .09)]); loft('seal', RUBBER, [(W - .52, D - .52, RD - .24, lambda x: q(x) - .09), (W - .52, D - .52, RD - .24, lambda x: q(x) + .09)], True)
for s in (-.09, .09): loft('seal', RUBBER, [(W - .52, D - .52, RD - .24, lambda x, s=s: q(x) + s), (W - .34, D - .34, RD - .17, lambda x, s=s: q(x) + s)], s > 0)
# 8 nozzle: a steel riser on a small ceramic pump
def turn(part, mat, prof, x=0, z=0, n=36):
    P = np.array(prof, float); A = np.linspace(0, TAU, n + 1)
    for (r0, y0), (r1, y1) in zip(P, P[1:]):
        nn = np.array((y1 - y0, -(r1 - r0))); nn /= max(np.hypot(*nn), 1e-9); V = [(x + r * math.cos(a), y, z + r * math.sin(a)) for r, y in ((r0, y0), (r1, y1)) for a in A]; N = [(nn[0] * math.cos(a), nn[1], nn[0] * math.sin(a)) for _ in (0, 1) for a in A]; m = n + 1
        add(part, mat, V, N, [t for j in range(n) for t in ((j, m + j, m + j + 1), (j, m + j + 1, j + 1))])
turn('nozzle', STEEL, [(0, 2.05), (.30, 2.05), (.34, 2.09), (.34, 2.30), (.30, 2.34), (.24, 2.34)]); turn('nozzle', CERAMIC, [(.24, 2.34), (.27, 2.38), (.27, 2.70), (.22, 2.78), (.16, 2.78)]); turn('nozzle', STEEL, [(.16, 2.78), (.145, 2.80), (.145, 4.40), (.115, 4.44), (.085, 4.44), (.085, 4.0)])
for y in (2.46, 2.56): turn('nozzle', RUBBER, [(.265, y - .025), (.295, y), (.265, y + .025)])
# 3 battery, 4 frame
loft('battery', CELL, [(1.7, .52, .2, -2.92), (1.86, .68, .3, -2.86), (1.9, .72, .32, -2.78), (1.9, .72, .32, -.12), (1.86, .68, .3, -.04), (1.7, .52, .2, 0)]); lid('battery', CELL, 1.7, .52, .2, 0, 1); lid('battery', CELL, 1.7, .52, .2, -2.92, -1); loft('battery', RUBBER, [(1.9, .72, .32, -2.66), (1.93, .75, .335, -2.64), (1.93, .75, .335, -2.42), (1.9, .72, .32, -2.40)])
def slab(part, mat, x0, x1, y0, y1, z0, z1, c=.03):
    """a box with softened edges"""
    c = min(c, .3 * min(x1 - x0, y1 - y0)); g = box(x0, y0, x1, y1); ext(part, mat, g, z0, z1, c, 9, .0001, None, (0, 0, 0), 9)
for s in (-1, 1): slab('frame', DARK, *(sorted((s * 1.02, s * 1.115))), -3.05, 2.30, -.34, .30)
slab('frame', DARK, -1.03, 1.03, -3.05, 2.30, -.44, -.38); slab('frame', DARK, -1.03, 1.03, .03, .09, -.40, .20); slab('frame', DARK, -1.03, 1.03, 2.24, 2.32, -.40, .24); slab('frame', DARK, -1.03, 1.03, -3.08, -3.0, -.40, .24)
for y in (-2.5, -1.4, .9, 1.7): slab('frame', DARK, 1.10, 1.15, y, y + .5, -.1, .16, .02)
# 5 board: a plate with rounded corners; what sits on it flies in one by one
B = dict(x0=-1.0, x1=1.0, y0=.14, y1=2.20, z=.335); ext('board', PCB, box(B['x0'], B['y0'], B['x1'], B['y1']).buffer(-.08).buffer(.08), B['z'] - .07, B['z'], .012, 9, .0005, None, (0, 0, 0), 9)
CY = (B['y0'] + B['y1']) / 2 + .02
bits = json.load(open('tools/board.json'))  # made by tools/board.py together with the copper picture
def cube(part, mat, w, h, t, c): ext(part, mat, box(-w / 2, -h / 2, w / 2, h / 2), 0, t, c, 9, .0001, None, (0, 0, 0), 9)
def tube(part, mat, pts, r, n=10):
    P = np.array(pts, float); Q_ = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for t in np.linspace(0, 1, 10, endpoint=i == len(P) - 2): Q_.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    Q_ = np.array(Q_); V, N, T = [], [], []; up = np.array((0, 0, 1.))
    for i in range(len(Q_)):
        d = Q_[min(i + 1, len(Q_) - 1)] - Q_[max(i - 1, 0)]; d /= np.linalg.norm(d); u = np.cross(d, up); u = u / np.linalg.norm(u) if np.linalg.norm(u) > .1 else np.array((1., 0, 0)); v = np.cross(d, u)
        for a in np.arange(n) / n * TAU: nn = u * math.cos(a) + v * math.sin(a); V.append(Q_[i] + nn * r); N.append(nn)
    for i in range(len(Q_) - 1):
        for j in range(n): q = (j + 1) % n; T += [(i * n + j, i * n + q, i * n + n + q), (i * n + j, i * n + n + q, i * n + n + j)]
    T = np.array(T); a, b, c = (np.array(V)[T[:, k]] for k in range(3)); g = (np.cross(b - a, c - a) * np.array(N)[T[:, 0]]).sum(1); T[g < 0] = T[g < 0][:, ::-1]; add(part, mat, V, N, T)
cx, cy = bits['plug']
tube('wires', WIRE, [(-.30, -.05, .20), (-.32, .02, .44), (-.20, .16, .52), (cx - .10, cy - .10, .47)], .035); tube('wires', DARK, [(.12, -.05, .20), (.10, .03, .46), (.08, .16, .53), (cx + .06, cy - .10, .47)], .035)
# ---------------------------------------------------------------- the letters
g = .045  # width of the saw cuts
def rbox(x0, y0, x1, y1, r):  # corner radii: bottom-left, bottom-right, top-right, top-left
    P = []
    for (cx, cy, a0), q in zip(((x0, y0, 180), (x1, y0, 270), (x1, y1, 0), (x0, y1, 90)), r):
        sx, sy = (1 if cx == x0 else -1), (1 if cy == y0 else -1); P += [(cx + sx * q + q * math.cos(R(a)), cy + sy * q + q * math.sin(R(a))) for a in np.linspace(a0, a0 + 90, 14)]
    return Polygon(P)
def wave(x0, x1, y, h, w=g, n=30): X = np.linspace(x0, x1, n); return LineString([(x, y + h * math.sin((x - x0) / (x1 - x0) * math.pi * 2 - 1.2)) for x in X]).buffer(w / 2, cap_style=2)
slit = lambda x, y0, y1, w=g: LineString([(x, y0), (x, y1)]).buffer(w / 2, cap_style=1)
soft = lambda P, q=.022: P.buffer(-q, 10).buffer(2 * q, 10).buffer(-q, 10)
def letters():
    L = []
    S = rbox(0, 0, .86, 1, (.05, .34, .05, .34)); S = S.difference(LineString([(.40, .665), (.62, .70), (.95, .645)]).buffer(g / 2)).difference(LineString([(-.1, .355), (.24, .30), (.47, .335)]).buffer(g / 2)); L.append((S, .86))
    A = Polygon([(0, 0), (.27, 1), (.70, 1), (.97, 0)]).buffer(-.07).buffer(.07, 14); A = A.difference(wave(-.1, 1.1, .40, .045)).difference(slit(.485, -.1, .16)); L.append((A, .97))
    Dd = rbox(0, 0, .90, 1, (.05, .44, .44, .05)).difference(slit(.40, .27, .73)); L.append((Dd, .90))
    I = rbox(0, 0, .37, 1, (.05, .05, .05, .05)); L.append((I, .37))
    M = rbox(0, 0, 1.12, 1, (.05, .05, .07, .07)).difference(slit(.375, -.1, .56)).difference(slit(.745, -.1, .56)).difference(Polygon([(.44, 1.05), (.56, .80), (.68, 1.05)]).buffer(.012)); L.append((M, 1.12))
    x, o = 0, []
    for P, w in L: o.append(AF.translate(soft(P), x)); x += w + .055
    return [AF.translate(P, -(x - .055) / 2, -.5) for P in o], x - .055
LET, LW = letters(); META_LET = []
for i, P in enumerate(LET):
    cxl = (P.bounds[0] + P.bounds[2]) / 2; parts = list(P.geoms) if P.geom_type == 'MultiPolygon' else [P]
    for Q in parts: ext(f'let{i}', ROCK, AF.translate(Q, -cxl), -.11, .11, .026, 9, .0012, CUT)
    META_LET.append(round(cxl, 4))
# the slab: what is left when the letters are taken out, broken along rough lines
hw = LW / 2 + .20; rng = np.random.default_rng(5)
edge = lambda: [(x, y) for x, y in [*[(x, -.70 + rng.uniform(-.018, .018)) for x in np.linspace(-hw, hw, 18)], *[(hw + rng.uniform(-.02, .02), y) for y in np.linspace(-.6, .62, 6)], *[(x, .70 + rng.uniform(-.02, .02)) for x in np.linspace(hw, -hw, 18)], *[(-hw + rng.uniform(-.02, .02), y) for y in np.linspace(.62, -.6, 6)]]]
rest = Polygon(edge()).difference(unary_union([P.buffer(.012) for P in LET])); jag = lambda a, b: LineString([np.array(a) + (np.array(b) - a) * t + (rng.normal(0, .018, 2) if 0 < t < 1 else 0) for t in np.linspace(0, 1, 7)])
cuts = [jag((-hw - .1, .02), (hw + .1, .05))] + [jag((x + rng.uniform(-.06, .06), .03), (x + rng.uniform(-.12, .12), s * .85)) for s in (-1, 1) for x in np.linspace(-hw * .80, hw * .80, 8) + s * .07]
rest = rest.difference(unary_union([c.buffer(.0035) for c in cuts])); SH = []
for Q in sorted((q for q in rest.geoms if q.area > .006), key=lambda q: q.centroid.x):
    c = Q.centroid; ext(f'sh{len(SH)}', ROCK, AF.translate(Q, -c.x, -c.y), -.12, .10, .006, 9, .002, CUT); SH.append((round(c.x, 4), round(c.y, 4)))
# ---------------------------------------------------------------- pack
BLOB = b''; META = dict(parts={}, let=META_LET, lw=round(LW, 4), shard=SH, bits=bits['bits'], chip=bits['chip'], z=B['z']); tris = 0
def put(a):
    global BLOB; BLOB += b'\0' * (-len(BLOB) % 4); o = len(BLOB); BLOB += a.tobytes(); return o
for n, d in PARTS.items():
    v, nn, t, m = np.concatenate(d['v']), np.concatenate(d['n']), np.concatenate(d['t']), np.array(d['m']); a, b, c = (v[t[:, k]] for k in range(3)); ok = np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-9; t, m = t[ok], m[ok]
    lo, hi = v.min(0), v.max(0); s = float(max((hi - lo).max() / 2, 1e-6)); mid = (hi + lo) / 2; nn = nn / np.maximum(np.linalg.norm(nn, axis=1)[:, None], 1e-9); order = np.argsort(m, kind='stable'); t, m = t[order], m[order]; G = [[int(k), int((m < k).sum() * 3), int((m == k).sum() * 3)] for k in np.unique(m)]
    META['parts'][n] = dict(p=put(np.round((v - mid) / s * 32767).astype('<i2')), q=[round(float(x), 6) for x in (*mid, s)], n=put(np.round(nn * 127).astype('i1')), i=put(t.astype('<u2').ravel()), c=len(v), k=int(t.size), g=G); assert len(v) < 65536, n; tris += len(t)
def svg(P, k=100, h=.5):
    o = ''
    for Q in (P.geoms if P.geom_type == 'MultiPolygon' else [P]):
        for ring_ in [Q.exterior, *Q.interiors]: c = list(ring_.simplify(.0012).coords); o += 'M' + 'L'.join(f'{round(x * k, 1):g} {round((h - y) * k, 1):g}' for x, y in c[:-1]) + 'Z'
    return o
def line(P):  # the cutting path the torch follows
    return [[round(float(v), 4) for q in np.array([r_.interpolate(t, normalized=True).coords[0] for t in np.linspace(0, 1, max(24, int(r_.length / .022)))]) for v in q] for Q in (P.geoms if P.geom_type == 'MultiPolygon' else [P]) for r_ in [Q.exterior, *Q.interiors]]
META['svg'] = dict(word=''.join(svg(AF.translate(P, LW / 2)) for P in LET), mark=svg(AF.translate(LET[0], LW / 2))); META['path'] = [line(P) for P in LET]
open(OUT + '/parts.txt', 'wb').write(base64.b64encode(BLOB)); json.dump(META, open(OUT + '/parts.json', 'w'), separators=(',', ':')); print(len(BLOB) // 1024, 'KB', tris, 'triangles', {k: d['k'] for k, d in PARTS.items() if not k.startswith('sh') or k == 'shell'}, len(SH), 'shards')
import pickle; pickle.dump({k: (np.concatenate(d['v']), np.concatenate(d['n']), np.concatenate(d['t']), np.array(d['m'])) for k, d in PARTS.items()}, open('/tmp/claude-0/s/394849311271/scratchpad/sdm/parts.pkl', 'wb'))
