"""Builds the watch: every part from outlines, lathes and tubes, then bakes two contact shadows per vertex
(assembled, and each part on its own). Units: dial radius = 1, z towards the reader. python tools/models.py assets"""
import bpy, sys, json, math, base64, numpy as np
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
from shapely.geometry import Polygon, Point, LineString, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as AF
OUT = sys.argv[1]; TAU = math.tau; R = math.radians
OFF = R(-15.5)  # the dial sits turned in the case, crown towards the lower right
BRIDGE, STEEL, GOLD, BLUE, RUBY, SNAIL, PLATE, DIAL, HAND, BLACK, LUME = range(11)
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
def lathe(part, mat, prof, x=0, y=0, n=48, pivot=None, M=None):
    """profile [(r, z)] turned about z; hard edges where it bends"""
    P = np.array(prof, float); d = np.diff(P, axis=0); d /= np.maximum(np.hypot(d[:, 0], d[:, 1])[:, None], 1e-9); sn = np.stack([-d[:, 1], d[:, 0]], 1) * -1; A = np.arange(n + 1) / n * TAU; V, N, T = [], [], []; rows = []
    def row(p, nn): 
        nn = nn / max(np.hypot(*nn), 1e-9); k = len(V); rows.append(k)
        for a in A: V.append((p[0] * math.cos(a), p[0] * math.sin(a), p[1])); N.append((nn[0] * math.cos(a), nn[0] * math.sin(a), nn[1]))
        return k
    prev = row(P[0], sn[0])
    for i in range(len(d)):
        soft = i + 1 < len(d) and sn[i] @ sn[i + 1] > .78; end = row(P[i + 1], sn[i] + sn[i + 1] if soft else sn[i])
        for j in range(n): T += [(prev + j, prev + j + 1, end + j + 1), (prev + j, end + j + 1, end + j)]
        prev = end if soft or i + 1 == len(d) else row(P[i + 1], sn[i + 1])
    V, N = np.array(V), np.array(N)
    if M is not None: V = V @ M[:3, :3].T + M[:3, 3]; N = N @ M[:3, :3].T
    add(part, mat, V + (x, y, 0), N, T, pivot or (x, y, 0))
def tube(part, mat, path, r, n=8, pivot=(0, 0, 0), flat=1):
    P = np.array(path, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; up = np.array((0, 0, 1.)); V, N, T = [], [], []
    for i, (p, d) in enumerate(zip(P, t)):
        s = np.cross(d, up); s /= max(np.linalg.norm(s), 1e-6); u = np.cross(s, d)
        for a in np.arange(n) / n * TAU: q = s * math.cos(a) / flat + u * math.sin(a); V.append(p + q * r); N.append(q)
    for i in range(len(P) - 1):
        for j in range(n): a, b, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j; T += [(a, b, c), (a, c, d)]
    add(part, mat, V, N, np.array(T)[:, ::-1], pivot)
def gear(r, k, h, kind='wheel'):
    o = []
    for i in range(k):
        a = i / k * TAU; w = TAU / k
        S = {'wheel': ((-.30, -h), (-.24, -h * .25), (-.10, 0), (.10, 0), (.24, -h * .25), (.30, -h)), 'square': ((-.27, -h), (-.22, -.002), (-.16, 0), (.16, 0), (.22, -.002), (.27, -h)), 'escape': ((-.30, -h), (.05, -h * .2), (.16, 0), (.26, 0), (.22, -h * .5), (.12, -h)), 'flute': ((-.32, -h), (-.18, 0), (.18, 0), (.32, -h))}[kind]
        o += [((r + d) * math.cos(a + w * t), (r + d) * math.sin(a + w * t)) for t, d in S]
    return Polygon(o)
at = lambda g, x, y, a=0: AF.translate(AF.rotate(g, a, origin=(0, 0)), x, y)
def spoked(g, rin, hub, k, w, q=.012, a0=0):
    for i in range(k):
        s = sector(0, 0, hub, rin, 0, 360 / k, 0); m = R(180 / k); bars = unary_union([LineString([(0, 0), (2 * math.cos(b), 2 * math.sin(b))]).buffer(w / 2) for b in (0, 2 * m)]); g = g.difference(AF.rotate(s.difference(bars).buffer(-q, 8).buffer(q, 8), a0 + i * 360 / k, origin=(0, 0)))
    return g
def screw(part, x, y, z, r=.034, a=30, pivot=(0, 0, 0)):
    head = circ(x, y, r, 40); ext(part, BLUE, head.difference(AF.rotate(box(x - 1, y - r * .16, x + 1, y + r * .16), a, origin=(x, y))), z - .016, z + .008, .004, 9, .0002, pivot=pivot); lathe(part, BLUE, [(r * .97, z - .03), (r * .97, z - .006), (0, z - .006)], x, y, 24, pivot)
hole = lambda x, y, r=.034: circ(x, y, r + .006, 40)
def jewel(part, x, y, z, r=.05, pivot=(0, 0, 0), pin=True):
    lathe(part, GOLD, [(r, z - .02), (r, z + .003), (r * .95, z + .007), (r * .80, z + .007), (r * .74, z - .002)], x, y, 40, pivot)
    lathe(part, RUBY, [(r * .75, z - .006), (r * .70, z + .003), (r * .58, z + .006), (r * .42, z + .001), (r * .26, z - .010), (r * .2, z - .012)], x, y, 40, pivot)
    lathe(part, BLACK, [(r * .22, z - .012), (0, z - .012)], x, y, 16, pivot)
    if pin: lathe(part, STEEL, [(r * .13, z - .02), (r * .13, z - .001), (r * .08, z + .002), (0, z + .003)], x, y, 16, pivot)

BAL = (-.41, -.30); BAR = (.41, .265); CRW = (.36, -.11); T3 = (.05, .33); T4 = (-.19, .14); ESC = (-.165, -.105); FRK = (-.275, -.185); IDL = (0, -.25)
# ---- main plate, two levels, open worked
base = circ(0, 0, .866, 160); lobe = circ(*BAL, .405, 90)
holes = unary_union([circ(BAL[0] + .225 * math.cos(R(a)), BAL[1] + .225 * math.sin(R(a)), .058, 40) for a in (-100, -48, 200, 150, -152)])
slots = unary_union([stroke([(-.22, -.735, .014), (-.14, -.70, .036), (-.04, -.635, .04), (.03, -.585, .014)]), sector(0, 0, .47, .77, 118, 152, .03), sector(0, 0, .52, .80, 70, 104, .03), stroke([(.60, -.27, .02), (.66, -.16, .045), (.70, -.03, .02)]), sector(0, 0, .55, .79, 158, 171, .02), circ(-.02, .02, .07, 30)])
ext('plate', PLATE, base.difference(holes).difference(slots).difference(circ(*BAL, .043)), -.045, -.016, .006, .034, side=STEEL)
ext('plate', PLATE, base.buffer(-.012).difference(lobe).difference(slots).difference(holes), -.017, 0, .005, .034, side=STEEL)
jewel('plate', BAL[0], BAL[1], -.012, .043); [screw('plate', .8 * math.cos(R(a)), .8 * math.sin(R(a)), .001, .024, a) for a in (-118, -60, 44, 186)]
for x, y in ((-.30, -.02), (-.02, -.37), (.17, -.17)): jewel('plate', x, y, .003, .03)
lathe('plate', STEEL, [(.866, -.043), (.876, -.038), (.876, -.028), (.866, -.022)], n=140)
# ---- barrel
b = 'barrel'; pv = (*BAR, 0)
ext(b, GOLD, at(gear(.372, 96, .017).difference(circ(0, 0, .30)), *BAR), .02, .045, .003, .03, .0003, pivot=pv)
lathe(b, GOLD, [(.335, .02), (.335, .112), (.33, .118), (.305, .118)], *BAR, 96, pv); lathe(b, STEEL, [(.305, .118), (.305, .05), (0, .05)], *BAR, 72, pv); lathe(b, STEEL, [(.05, .05), (.05, .15), (0, .15)], *BAR, 30, pv)
A = np.linspace(0, 8 * TAU, 380); rr = .10 + .19 * (A / A[-1]) ** .8; tube(b, BLUE, np.stack([BAR[0] + rr * np.cos(A), BAR[1] + rr * np.sin(A), np.full(len(A), .078)], 1), .024, 6, pv, 5)
ext('cover', GOLD, at(spoked(circ(0, 0, .300, 100), .268, .06, 5, .03, .014, 12), *BAR), .108, .122, .004, .03, pivot=pv); lathe('cover', STEEL, [(.055, .122), (.052, .130), (.03, .130), (.028, .122), (0, .122)], *BAR, 30, pv)
lathe(b, GOLD, [(0, .02), (.335, .02)], *BAR, 64, pv)
# ---- the train
def wheel(p, c, r, k, z, sp, hub=.042, w=.022, th=.018, pin=(.034, 10, .06), a0=0, rim=.036):
    ext(p, GOLD, at(spoked(gear(r, k, .015), r - rim, hub, sp, w, a0=a0), *c), z, z + th, .003, .03, .0003, pivot=(*c, 0)); ext(p, STEEL, at(gear(pin[0], pin[1], .012), *c), z - pin[2] / 2, z + pin[2], .002, 9, .0003, pivot=(*c, 0)); lathe(p, STEEL, [(.014, z - .03), (.014, .165), (0, .165)], *c, 14, (*c, 0))
wheel('center', (0, 0), .285, 80, .128, 5, .05, .026, a0=20); wheel('third', T3, .235, 72, .075, 5, a0=5); wheel('fourth', T4, .205, 64, .095, 4, a0=30); wheel('idle', IDL, .17, 54, .05, 5, a0=50)
# ---- escapement
ext('escape', STEEL, at(spoked(gear(.088, 15, .024, 'escape'), .052, .02, 4, .009, .004), *ESC), .058, .070, .002, 9, .0002, pivot=(*ESC, 0)); lathe('escape', STEEL, [(.012, .02), (.012, .1), (0, .1)], *ESC, 12, (*ESC, 0))
fa = math.degrees(math.atan2(BAL[1] - FRK[1], BAL[0] - FRK[0])); fk = unary_union([LineString([(0, 0), (.105, 0)]).buffer(.009), LineString([(-.02, -.085), (.004, -.03), (.004, .03), (-.02, .085)]).buffer(.011), Polygon([(.10, -.026), (.135, -.024), (.135, -.012), (.112, 0), (.135, .012), (.135, .024), (.10, .026)])]).buffer(.004).buffer(-.004)
ext('fork', STEEL, at(fk, *FRK, fa), .060, .072, .002, 9, .0002, pivot=(*FRK, 0))
for s in (-1, 1): ext('fork', RUBY, at(AF.rotate(box(-.05, s * .085 - .008, .0, s * .085 + .008), s * 14, origin=(-.02, s * .085)), *FRK, fa), .058, .074, .001, 9, pivot=(*FRK, 0))
pc = fil(stroke([(-.30, -.01, .038), (-.285, -.09, .026), (FRK[0], FRK[1], .034)]), .02); ext('palletcock', BRIDGE, pc.difference(hole(-.30, -.01, .02)).difference(circ(*FRK, .021)), .085, .11, .005, .03, side=STEEL); screw('palletcock', -.30, -.01, .11, .02, 70); jewel('palletcock', *FRK, .108, .021); ext('palletcock', STEEL, circ(-.30, -.01, .034), 0, .085, .002, 9)
# ---- balance, spring, cock
pb = (*BAL, 0); rim = circ(0, 0, .292, 120).difference(circ(0, 0, .258, 120)); arms = unary_union([AF.rotate(LineString([(-.27, 0), (.27, 0)]).buffer(.013), a, origin=(0, 0)) for a in (25, 115)]); hubb = circ(0, 0, .035)
ext('balance', GOLD, at(unary_union([arms, hubb]).buffer(.01).buffer(-.01), *BAL), .088, .100, .003, .04, pivot=pb); ext('balance', GOLD, at(rim, *BAL), .078, .112, .005, .02, pivot=pb)
lathe('balance', STEEL, [(.03, .06), (.03, .072), (.013, .072), (.013, .155), (0, .155)], *BAL, 20, pb); lathe('balance', RUBY, [(.006, .06), (.006, .078), (0, .078)], BAL[0] + .02, BAL[1], 8, pb)
A = np.linspace(0, 10.5 * TAU, 460); rr = .026 + (.142 - .026) * A / A[-1]; tube('spring', BLUE, np.stack([BAL[0] + rr * np.cos(A), BAL[1] + rr * np.sin(A), np.full(len(A), .137)], 1), .0085, 6, pb, 3)
ck = fil(stroke([(-.775, .0, .083), (-.755, -.10, .088), (-.70, -.185, .07), (-.60, -.215, .044), (-.50, -.262, .042), (*BAL, .084)]), .05)
ext('cock', BRIDGE, ck.difference(hole(-.775, .01, .044)).difference(hole(-.735, -.135, .017)).difference(circ(*BAL, .05)), .165, .21, .010, .024, side=STEEL); screw('cock', -.775, .01, .21, .044, 20); screw('cock', -.735, -.135, .21, .017, 60); jewel('cock', *BAL, .212, .05, pin=False)
ext('cock', STEEL, ck.intersection(stroke([(-.775, .0, .083), (-.755, -.10, .088), (-.735, -.16, .06)])).buffer(-.012), 0, .166, .003, 9)
reg = unary_union([circ(*BAL, .080, 60), stroke([(*BAL, .03), (-.50, -.245, .02), (-.575, -.20, .013), (-.625, -.215, .010)])]).difference(circ(*BAL, .056, 60)); ext('cock', STEEL, fil(reg, .012), .211, .222, .003, .03); lathe('cock', BLUE, [(.017, .21), (.017, .238), (.013, .243), (0, .243)], -.60, -.165, 20, (0, 0, 0)); ext('cock', STEEL, box(-.635, -.18, -.565, -.15).buffer(.004), .211, .23, .002, 9)
# ---- the three-armed bridge
tb = unary_union([circ(0, 0, .105, 60), stroke([(0, 0, .085), (.045, .20, .07), (*T3, .086), (.015, .47, .052), (-.035, .60, .062), (-.065, .71, .082)]), stroke([(0, 0, .07), (-.10, .08, .058), (*T4, .068), (-.36, .235, .05), (-.52, .315, .062), (-.625, .37, .068)]), stroke([(0, 0, .085), (0, -.14, .066), (*IDL, .084), (.022, -.40, .055), (.05, -.54, .062), (.09, -.70, .096)])]); tb = fil(tb, .035)
F3 = ((-.065, .725, .036, 100), (-.625, .372, .036, 35), (.095, -.715, .040, 20)); hs = unary_union([hole(x, y, r) for x, y, r, _ in F3] + [circ(*T3, .05), circ(*T4, .05), circ(*IDL, .05), circ(0, 0, .05, 40)] + [hole(*q, .011) for q in ((.115, .395), (-.015, .27), (-.115, .175), (-.245, .085), (.065, -.20), (-.065, -.30))])
ext('bridge', BRIDGE, tb.difference(hs), .165, .21, .010, .024, side=STEEL)
for x, y, r, a in F3: screw('bridge', x, y, .21, r, a); ext('bridge', STEEL, tb.intersection(circ(x, y, .125)).buffer(-.012), 0, .166, .003, 9)
for q in (T3, T4, IDL): jewel('bridge', *q, .212, .05)
for q in ((.115, .395), (-.015, .27), (-.115, .175), (-.245, .085), (.065, -.20), (-.065, -.30)): screw('bridge', *q, .209, .011, 50)
# ---- barrel bridge with the winding wheels on top
sp = [(.13, .60), (.17, .685), (.28, .735), (.45, .715), (.62, .605), (.755, .43), (.835, .22), (.86, 0), (.835, -.22), (.76, -.40), (.63, -.565), (.47, -.685), (.33, -.72), (.215, -.67), (.185, -.585), (.25, -.51), (.325, -.45), (.355, -.35), (.44, -.285), (.565, -.265), (.62, -.20), (.59, -.12), (.61, -.02), (.66, .06), (.64, .16), (.56, .22), (.50, .32), (.47, .44), (.38, .52), (.25, .545)]
P = np.array(sp); n = len(P); cur = []
for i in range(n):
    a, b1, c1, d1 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
    for t in np.arange(12) / 12: cur.append(.5 * (2 * b1 + (c1 - a) * t + (2 * a - 5 * b1 + 4 * c1 - d1) * t * t + (3 * b1 - a - 3 * c1 + d1) * t ** 3))
bb = Polygon(cur).buffer(0); arm = stroke([(.62, .12, .07), (*BAR, .075)]); arm2 = stroke([(.62, -.12, .05), (*CRW, .06)]); bb = fil(unary_union([bb, arm, arm2]), .03)
S4 = ((.36, .655, .036, 60), (.775, .34, .030, 10), (.40, -.575, .040, 45)); hs = unary_union([hole(x, y, r) for x, y, r, _ in S4])
ext('barrelbridge', BRIDGE, bb.difference(hs), .165, .21, .010, .026, side=GOLD)
for x, y, r, a in S4: screw('barrelbridge', x, y, .21, r, a)
low = bb.intersection(Polygon([(.1, -.52), (.36, -.44), (.62, -.60), (.5, -.9), (.1, -.9)])).buffer(-.012); up = bb.intersection(Polygon([(.40, .52), (.9, .1), (1, .6), (.5, .9)])).difference(circ(*BAR, .39)).buffer(-.012); tipb = bb.intersection(circ(.2, .64, .11)).buffer(-.012); ear = bb.intersection(Polygon([(.70, -.12), (1, -.1), (.9, -.45), (.68, -.35)])).buffer(-.012)
for g in (low, up, tipb, ear): ext('barrelbridge', GOLD, g, 0, .166, .003, 9)
rw = spoked(gear(.238, 60, .018, 'square'), .182, .072, 6, .046, .016, 15); ext('ratchet', SNAIL, at(rw, *BAR), .226, .252, .005, .024, .0003, pivot=(*BAR, 0)); lathe('ratchet', STEEL, [(.07, .252), (.066, .258), (.05, .258), (.048, .252)], *BAR, 40, (*BAR, 0)); screw('ratchet', *BAR, .256, .046, 25, (*BAR, 0))
cw = gear(.150, 40, .018, 'square'); ext('crownwheel', SNAIL, at(cw, *CRW), .222, .246, .005, .02, .0003, pivot=(*CRW, 0)); lathe('crownwheel', STEEL, [(.078, .246), (.076, .252), (0, .252)], *CRW, 40, (*CRW, 0)); [screw('crownwheel', CRW[0] + s * .038, CRW[1] + .01 * s, .254, .017, 40 * s, (*CRW, 0)) for s in (-1, 1)]
clk = fil(stroke([(.70, .10, .038), (.675, .145, .022), (.645, .19, .010)]), .01); ext('barrelbridge', STEEL, clk, .222, .246, .004, .03); screw('barrelbridge', .70, .10, .248, .024, 15); screw('barrelbridge', .635, .015, .222, .020, 80)
tube('barrelbridge', STEEL, [(.635, .015, .235), (.70, .02, .235), (.775, .05, .235), (.80, .12, .235), (.78, .185, .235), (.725, .175, .235), (.70, .14, .235)], .006, 6)
# ---- keyless works: stem and crown along three o'clock
c, s = math.cos(OFF), math.sin(OFF); MX = np.array([[0, -s, c, 0], [0, c, s, 0], [-1, 0, 0, .062], [0, 0, 0, 1.]])  # local z runs out along the stem
def alongstem(part, mat, prof, n=40): lathe(part, mat, prof, n=n, pivot=(0, 0, 0), M=MX)
alongstem('crown', STEEL, [(0, .50), (.024, .50), (.024, .60), (.040, .60), (.040, .66), (.026, .66), (.026, .74), (.017, .74), (.017, .92), (.021, .92), (.021, 1.05), (.038, 1.05), (.038, 1.085), (.062, 1.085)])
fl = gear(.099, 44, .010, 'flute'); q = dense(fl.exterior.coords, 1); n = len(q); e = np.roll(q, -1, 0) - q; en = np.stack([e[:, 1], -e[:, 0]], 1); en /= np.hypot(en[:, 0], en[:, 1])[:, None]; V, N, T = [], [], []
for i in range(n):
    a, b1 = q[i], q[(i + 1) % n]; k = len(V)
    for w, z, u in ((a, 1.085, 0), (b1, 1.085, 0), (b1, 1.235, 0), (a, 1.235, 0)): V.append((*w, z)); N.append((*en[i], 0))
    T += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
V, N = np.array(V), np.array(N); add('crown', STEEL, V @ MX[:3, :3].T + MX[:3, 3], N @ MX[:3, :3].T, T)
alongstem('crown', STEEL, [(.036, 1.080), (.095, 1.085)]); alongstem('crown', STEEL, [(.098, 1.235), (.092, 1.245), (.070, 1.252), (.045, 1.257), (0, 1.26)], 48)
# ---- dial ring, hour marks and feet
lathe('dial', STEEL, [(.915, .026), (.99, .026), (1.0, .034), (1.0, .069), (.997, .077), (.990, .080), (.984, .072)], n=180); lathe('dial', DIAL, [(.984, .072), (.916, .040), (.912, .040)], n=180); lathe('dial', STEEL, [(.912, .040), (.905, .036), (.905, .030), (.915, .026)], n=180)
def mark(a, r0, r1, w):  # a flat bar lying on the sloped ring
    zz = lambda r: .040 + (r - .916) / .068 * .032 + .0022; c, s_ = math.cos(a), math.sin(a); P = [(r * c - o * s_, r * s_ + o * c, zz(r)) for r, o in ((r0, -w), (r1, -w), (r1, w), (r0, w))]; nn = np.array((-c * .42, -s_ * .42, .905)); add('dial', LUME, P, [nn] * 4, [(0, 1, 2), (0, 2, 3)])
for i in range(60):
    a = OFF + math.pi / 2 - i * TAU / 60
    if i % 5: mark(a, .9635, .9685, .0026)
    else: [mark(a + o, .927, .974, .0042) for o in ((-.0125, .0125) if i == 0 else (0,))]
for a, mm in ((-14, GOLD), (100, STEEL), (205, STEEL)): ext('feet', mm, sector(0, 0, .905, .955, a, a + 11, .003), -.17, .030, .003, 9)
# ---- motion work: hour wheel and minute wheel
ext('motion', GOLD, gear(.115, 48, .012).difference(circ(0, 0, .034)), .236, .252, .003, .03, .0003); lathe('motion', GOLD, [(.05, .252), (.05, .272), (.034, .272)]); lathe('motion', STEEL, [(.034, .20), (.034, .285), (0, .285)], n=30)
ext('minutewheel', GOLD, at(gear(.062, 26, .012).difference(circ(0, 0, .03)), -.13, .115), .236, .250, .003, .03, .0003, pivot=(-.13, .115, 0)); lathe('minutewheel', STEEL, [(.03, .236), (.03, .258), (0, .258)], -.13, .115, 24)
# ---- hands, drawn pointing at twelve (+y)
def hand(p, mat, L, w, z, tail, r, peak=.4, h=.008):
    Y = np.linspace(-tail, L, 40); W = np.array([max(.0015, w * (math.sin(math.pi * min(1, max(0, (y + tail) / (L + tail))) ** (math.log(.5) / math.log((peak * L + tail) / (L + tail)))) ** .9)) for y in Y]); V, N, T = [], [], []
    for sx in (-1, 1):
        k = len(V); nn = np.array((sx * h, 0, w)); nn = nn / np.linalg.norm(nn)
        for y, ww in zip(Y, W): V += [(0, y, z + h * min(1, ww / w * 1.6)), (sx * ww, y, z), (sx * ww, y, z - .004)]; N += [nn, nn, (sx, 0, 0)]
        for i in range(len(Y) - 1):
            a, b1 = k + i * 3, k + i * 3 + 3; q = [(a, a + 1, b1 + 1), (a, b1 + 1, b1), (a + 1, a + 2, b1 + 2), (a + 1, b1 + 2, b1 + 1)]; T += q if sx > 0 else [t[::-1] for t in q]
    add(p, mat, V, N, T); lathe(p, mat, [(r, z - .006), (r, z + h), (r * .92, z + h + .003), (r * .6, z + h + .003)], n=36)
hand('hour', HAND, .50, .036, .292, .05, .042, .42); hand('minute', HAND, .78, .030, .312, .06, .038, .38)
lathe('minute', HAND, [(.03, .30), (.03, .333), (.026, .337), (0, .337)], n=30)
ext('second', BLACK, unary_union([Polygon([(-.0075, -.27), (.0075, -.27), (.0022, .84), (-.0022, .84)]), circ(0, 0, .02, 24)]), .340, .346, .0015, 9, .0002)
lathe('second', HAND, [(.046, .338), (.046, .345), (.040, .349), (.030, .349), (.026, .345), (.026, .338)], 0, -.305, 36, (0, 0, 0)); lathe('second', HAND, [(.018, .34), (.018, .356), (.014, .360), (0, .360)], n=24)

# ---------------------------------------------------------------- contact shadows, then pack
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'; sc.world = bpy.data.worlds.new('w'); sc.render.bake.target = 'VERTEX_COLORS'; sc.render.bake.margin = 0
names = list(PARTS)
for d in PARTS.values(): d['v'], d['n'], d['t'], d['m'] = np.vstack(d['v']), np.vstack(d['n']), np.vstack(d['t']), np.array(d['m']); d['n'] /= np.maximum(np.linalg.norm(d['n'], axis=1)[:, None], 1e-9)
def bake(shift, dist):
    V, T, Nn, k = [], [], [], 0
    for i, a in enumerate(names): d = PARTS[a]; V.append(d['v'] + (0, 0, i * shift)); Nn.append(d['n']); T.append(d['t'] + k); k += len(d['v'])
    V, T, Nn = np.vstack(V), np.vstack(T), np.vstack(Nn); me = bpy.data.meshes.new('m'); me.from_pydata((V + Nn * .0008).tolist(), [], T.tolist()); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(T)); me.normals_split_custom_set_from_vertices(Nn.tolist())
    ob = bpy.data.objects.new('m', me); sc.collection.objects.link(ob); mt = bpy.data.materials.new('m'); me.materials.append(mt); col = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = col; bpy.context.view_layer.objects.active = ob; ob.select_set(True); sc.world.light_settings.distance = dist
    bpy.ops.object.bake(type='AO'); o = np.empty(len(V) * 4, 'f4'); col.data.foreach_get('color', o); bpy.data.objects.remove(ob); return np.nan_to_num(o.reshape(-1, 4)[:, 0])
both = bake(0, .45), bake(5, .45); BLOB = b''; META = {}; k = 0; tris = 0
def put(a): 
    global BLOB; BLOB += b'\0' * (-len(BLOB) % 4); o = len(BLOB); BLOB += a.tobytes(); return o
for a in names:
    d = PARTS[a]; n = len(d['v']); pv = np.array(d['pivot'], float); lo = d['v'] - pv; ext_ = np.abs(lo).max(); order = np.argsort(d['m'], kind='stable'); T = d['t'][order]; M = d['m'][order]; groups = [[int(m), int(np.argmax(M == m)) * 3, int((M == m).sum()) * 3] for m in np.unique(M)]; tris += len(T)
    META[a] = dict(p=[round(x, 5) for x in pv.tolist()], s=float(ext_), n=n, i=len(T) * 3, w=int(n > 65535), g=groups, o=[put(np.round(lo / ext_ * 32767).astype('i2')), put(np.round(d['n'] * 127).astype('i1')), put(np.round(np.clip(np.stack([b[k:k + n] for b in both], 1), 0, 1) * 255).astype('u1')), put(T.astype('u4' if n > 65535 else 'u2'))]); k += n
open(OUT + '/watch.txt', 'wb').write(base64.b64encode(BLOB)); json.dump(META, open(OUT + '/watch.json', 'w'), separators=(',', ':')); print(len(BLOB) // 1024, 'KB', tris, 'triangles', k, 'points', {a: PARTS[a]['t'].shape[0] for a in names})
