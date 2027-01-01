"""Builds every model of the Ramla world from code, bakes contact shade into vertex colour and
writes assets/models.bin + models.json.  Run: python models.py OUT_DIR   (needs the bpy package)
Blender axes: x right, y forward (away), z up. Exported as three.js: x, z, -y."""
import bpy, bmesh, json, math, random, sys
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
OUT = sys.argv[1]; R = random.Random(7)
H = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5))
PARTS = []  # (bmesh, matte|gloss|glass|glow|tail, colour or function(point, normal))

def add(bm, col, mat='matte', M=None, smooth=False):
    if M is not None: bm.transform(M)
    for f in bm.faces: f.smooth = smooth
    PARTS.append((bm, mat, H(col) if isinstance(col, str) else col)); return bm
def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    S = Matrix.Diagonal((*(s if isinstance(s, tuple) else (s,)*3), 1))
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ S
def box(sx, sy, sz, col, M=None, b=.05, mat='matte', cut=1, taper=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x*sx, v.co.y*sy, v.co.z*sz))
        if taper and v.co.z > 0: v.co.x *= taper[0]; v.co.y = v.co.y*taper[1] + (taper[2] if len(taper) > 2 else 0)
    if cut: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cut, use_grid_fill=True)
    if b:
        E = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle() > .5]
        bmesh.ops.bevel(bm, geom=E, offset=min(b, sx*.4, sy*.4, sz*.4), segments=2, affect='EDGES', profile=.6)
    return add(bm, col, mat, M)
def lathe(prof, col, M=None, n=20, mat='matte', smooth=True):
    bm = bmesh.new(); rings = [[bm.verts.new((r*math.cos(a), r*math.sin(a), z)) for a in [i/n*math.tau for i in range(n)]] for r, z in prof]
    for A, B in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((A[i], A[(i+1) % n], B[(i+1) % n], B[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return add(bm, col, mat, M, smooth)
def cyl(r, h, col, M=None, n=14, r2=None, mat='matte', b=.02):
    r2 = r if r2 is None else r2; b = min(b, r*.5, h*.3); return lathe([(max(r-b, .001), 0), (r, b), (r2, h-b), (max(r2-b, .001), h)], col, M, n, mat, False)
def tube(pts, r, col, M=None, n=8, mat='matte', smooth=True):
    bm = bmesh.new(); P = [Vector(p) for p in pts]; rings = []; up = Vector((0, 0, 1))
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)] - P[max(i-1, 0)]).normalized(); a = d.cross(up if abs(d.z) < .95 else Vector((1, 0, 0))).normalized(); c = d.cross(a)
        k = r[i] if isinstance(r, (list, tuple)) else r
        rings.append([bm.verts.new(p + a*k*math.cos(t) + c*k*math.sin(t)) for t in [j/n*math.tau for j in range(n)]])
    for A, B in zip(rings, rings[1:]):
        for j in range(n): bm.faces.new((A[j], A[(j+1) % n], B[(j+1) % n], B[j]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return add(bm, col, mat, M, smooth)
def ball(r, col, M=None, sub=2, amp=0, f=1, seed=0, mat='matte', smooth=True):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if amp:
        for v in bm.verts: v.co *= 1 + amp*noise.noise(v.co*f + Vector((seed*7.3, seed*3.1, 0)))
    return add(bm, col, mat, M, smooth)
def sheet(fn, nu, nv, col, M=None, thick=.03, smooth=True):
    bm = bmesh.new(); g = [[bm.verts.new(fn(i/nu, j/nv)) for j in range(nv+1)] for i in range(nu+1)]
    for i in range(nu):
        for j in range(nv): bm.faces.new((g[i][j], g[i+1][j], g[i+1][j+1], g[i][j+1]))
    if thick: bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=thick)
    return add(bm, col, 'matte', M, smooth)
def blob(shapes, col, M=None, voxel=.05, ratio=.35):
    """Soft one-piece body: spheres and capsules joined, remeshed, smoothed."""
    bm = bmesh.new()
    for a, b, ra, rb in shapes:
        a, b = Vector(a), Vector(b); n = max(2, int((b-a).length/(min(ra, rb)*.35))+1)
        for i in range(n): k = i/(n-1); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=ra+(rb-ra)*k, matrix=Matrix.Translation(a.lerp(b, k)))
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 7; m.factor = .6
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); out = bmesh.new(); out.from_mesh(e.to_mesh()); bpy.data.objects.remove(o); return add(out, col, 'matte', M, True)

SPH = []
for i in range(56):
    z = 1-(i+.5)/56; a = i*2.39996; q = math.sqrt(1-z*z); SPH.append(Vector((q*math.cos(a), q*math.sin(a), z)))
MODELS, BLOB = {}, bytearray()
def flush(name, ground=True, reach=1.4, dark=.74):
    global PARTS
    V, F = [], []
    for bm, _, _ in PARTS:
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); o = len(V); bm.verts.index_update()
        V += [v.co.copy() for v in bm.verts]; F += [[v.index+o for v in f.verts] for f in bm.faces]
    if ground: o = len(V); V += [Vector(p) for p in ((-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0))]; F += [[o, o+1, o+2], [o, o+2, o+3]]
    tree = BVHTree.FromPolygons(V, F); G = {}
    for bm, mat, col in PARTS:
        cache = {}; P, N, C = G.setdefault(mat, ([], [], []))
        for f in bm.faces:
            for l in f.loops:
                v = l.vert; n = v.normal if f.smooth else f.normal; k = (v.index, tuple(round(x, 2) for x in n))
                if k not in cache:
                    q = Vector((0, 0, 1)).rotation_difference(n); p = v.co + n*.012 + (f.calc_center_median()-v.co)*.03; s = 0
                    for d in SPH:
                        h = tree.ray_cast(p, q @ d, reach)
                        if h[0] is not None: s += 1-(h[3]/reach)**.7*.9
                    a = 1-dark*min(1, s/len(SPH)*1.25); c = col(v.co, n) if callable(col) else col; cache[k] = [min(1, x*a) for x in c]
                P.append((v.co.x, v.co.z, -v.co.y)); N.append((n.x, n.z, -n.y)); C.append(cache[k])
        bm.free()
    J = {}
    for mat, (P, N, C) in G.items():
        P = np.array(P, 'f4'); N = np.array(N); C = np.array(C)
        key = np.concatenate([np.round(P*2000).astype('i4'), np.round(N*40).astype('i4'), np.round(C*200).astype('i4')], 1)
        u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        P, N, C = P[first], N[first], C[first]; m = float(np.abs(P).max())
        parts = [np.round(P/m*32767).astype('<i2'), np.round(N*127).astype('i1'), np.round(np.clip(C, 0, 1)**.5*255).astype('u1'), inv.astype('<u4' if len(u) > 65535 else '<u2')]; off = []
        for a in parts:
            while len(BLOB) % 4: BLOB.append(0)
            off.append(len(BLOB)); BLOB.extend(a.tobytes())
        J[mat] = dict(n=len(u), i=len(inv), wide=len(u) > 65535, s=m, o=off)
    MODELS[name] = J; print(name, sum(j['i']//3 for j in J.values()), flush=True); PARTS = []

# ---------------------------------------------------------------- the jeep, nose towards +y
TEAL, CREAM, RUB, STEEL, AMB = '#23a59f', '#f3e6cd', '#1d1b20', '#8f8c8a', '#ff9a3c'
def jeep():
    box(1.72, 3.7, .34, TEAL, T(0, 0, .82), .07, 'gloss', 2)
    box(1.66, 1.25, .36, TEAL, T(0, 1.18, 1.12), .09, 'gloss', 2, (.96, .97))
    box(.5, 1.05, .05, CREAM, T(0, 1.18, 1.31), .02, 'gloss')
    box(1.72, 2.35, .42, TEAL, T(0, -.62, 1.14), .07, 'gloss', 2)
    box(1.62, 2.2, .62, TEAL, T(0, -.66, 1.62), .08, 'gloss', 2, (.93, .9, -.03))
    box(1.56, 2.12, .13, CREAM, T(0, -.7, 1.97), .05, 'gloss', 2)
    for s in (-1, 1):
        box(.03, .82, .4, '#13202b', T(s*.79, -.05, 1.62, 0, -s*.095), .03, 'glass'); box(.03, .86, .4, '#13202b', T(s*.79, -1.02, 1.62, 0, -s*.095), .03, 'glass')
        for y in (1.2, -1.2):
            tube([(s*.86, y+.56*math.cos(a), .62+.52*math.sin(a)) for a in [i/10*math.pi for i in range(11)]], .085, RUB)
        box(.2, 1.35, .07, RUB, T(s*.93, 0, .6), .03); box(.03, .2, .04, CREAM, T(s*.875, -.32, 1.27), .012, 'gloss'); box(.03, .2, .04, CREAM, T(s*.875, -1.3, 1.27), .012, 'gloss')
        box(.13, .1, .2, RUB, T(s*1.0, .62, 1.42), .035); cyl(.17, .08, STEEL, T(s*.6, 1.8, 1.12, -math.pi/2), 18, None, 'gloss'); cyl(.135, .09, '#fff0cf', T(s*.6, 1.81, 1.12, -math.pi/2), 18, None, 'glow')
        box(.12, .05, .08, AMB, T(s*.77, 1.8, .9), .02, 'gloss'); box(.13, .05, .24, '#ff3b22', T(s*.76, -1.85, 1.1), .02, 'tail')
    box(1.38, .04, .44, '#13202b', T(0, .47, 1.65, .28), .03, 'glass'); box(1.2, .04, .34, '#13202b', T(0, -1.75, 1.66, -.08), .03, 'glass')
    box(.8, .06, .26, RUB, T(0, 1.81, 1.1), .03)
    for i in range(6): box(.05, .05, .24, CREAM, T(-.3+i*.12, 1.84, 1.1), .015, 'gloss', 0)
    box(1.86, .2, .2, RUB, T(0, 1.94, .74), .06); box(1.8, .18, .18, RUB, T(0, -1.94, .74), .06); cyl(.12, .12, STEEL, T(0, 2.03, .74, -math.pi/2), 12)
    tube([(-.5, 2.02, .78), (-.46, 2.06, 1.2), (.46, 2.06, 1.2), (.5, 2.02, .78)], .035, RUB)
    # roof rack and load
    for s in (-1, 1): tube([(s*.7, .28, 2.14), (s*.7, -1.68, 2.14)], .028, RUB)
    for y in (.28, -.37, -1.02, -1.68): tube([(-.7, y, 2.14), (.7, y, 2.14)], .024, RUB)
    for s in (-1, 1):
        for y in (.2, -1.6): tube([(s*.7, y, 2.0), (s*.7, y, 2.14)], .024, RUB)
    box(.7, .55, .34, '#c8552b', T(-.26, -.1, 2.34), .05); box(.72, .1, .36, '#7d2f1c', T(-.26, -.1, 2.34), .02)
    for i, c in enumerate(('#e2b35b', '#8c3b2a', '#3e5a4f')): cyl(.15, 1.15, c, T(-.58, -.72-i*.31, 2.31, 0, math.pi/2), 14)
    for i in range(2): box(.2, .4, .48, '#4d6b4a', T(.52, -.85-i*.45, 2.4), .06)
    for x in (-.45, -.15, .15, .45): cyl(.1, .08, RUB, T(x, .3, 2.2, -math.pi/2), 14); cyl(.08, .09, '#ffe2a8', T(x, .305, 2.2, -math.pi/2), 14, None, 'glow')
    # spare wheel, ladder
    wheel(T(.12, -2.08, 1.3, 0, 0, math.pi/2, .86))
    for x in (-.74, -.5): tube([(x, -1.93, .95), (x, -1.78, 2.05)], .02, STEEL)
    for i in range(4): tube([(-.74, -1.9+i*.035, 1.12+i*.25), (-.5, -1.9+i*.035, 1.12+i*.25)], .017, STEEL)
    tube([(.82, .7, 1.25), (.84, .62, 2.6)], .012, RUB); sheet(lambda u, v: (.84-.01*v, .62-.55*u, 2.58-.3*v+.05*math.sin(u*5)), 8, 4, '#ff8a3d', None, .01)
def wheel(M):
    tread = lathe([(.36, -.15), (.44, -.14), (.47, -.08), (.47, .08), (.44, .14), (.36, .15)], RUB, M @ Matrix.Rotation(math.pi/2, 4, 'Y'), 26, 'matte', False)
    for i in range(18):
        a = i/18*math.tau
        for s in (-1, 1): box(.12, .07, .04, RUB, M @ Matrix.Rotation(a+s*.09, 4, 'X') @ T(s*.075, 0, .475, 0, 0, s*.3), .01, 'matte', 0)
    for s in (-1, 1):
        cyl(.29, .03, CREAM, M @ T(s*.13, 0, 0, 0, s*math.pi/2), 20, .24, 'gloss'); cyl(.09, .05, STEEL, M @ T(s*.14, 0, 0, 0, s*math.pi/2), 12, None, 'gloss')
        for i in range(6): a = i/6*math.tau; cyl(.035, .012, RUB, M @ T(s*.163, .175*math.cos(a), .175*math.sin(a), 0, s*math.pi/2), 8)
jeep(); flush('jeep', True, 1.0)
wheel(Matrix.Identity(4)); flush('wheel', False, .3)

# ---------------------------------------------------------------- goat hair tent
BLK, SADU, WHT = '#2a2120', '#a5281f', '#eadcc0'
def weave(p, n, w=1.0):
    k = (p.y*1.0) % 1.5; c = H(BLK) if k > .34 else H(WHT) if .13 < k < .21 else H(SADU); g = .85+.3*noise.noise(Vector((p.x*9, p.y*30, p.z*9))); return [x*g for x in c]
def rug(M, sx, sy, a, b, c):
    def col(p, n):
        q = M.inverted() @ p; u, v = q.x/sx+.5, q.y/sy+.5; e = min(u, 1-u)*sx, min(v, 1-v)*sy
        if min(e) < .09: return H(c)
        if min(e) < .17: return H(b)
        d = abs((u*sx*1.6) % 1-.5)+abs((v*sy*1.6) % 1-.5); return H(b) if d < .2 else H(c) if d < .3 else H(a)
    sheet(lambda u, v: ((u-.5)*sx, (v-.5)*sy, .05+.012*math.sin(u*9+v*5)), int(sx*13), int(sy*13), col, M, .03, False)
def tent():
    W, D, Z = 11, 5.4, 2.7; ridge = lambda u: .55+.45*(abs(math.cos(u*math.pi*3)))**1.5
    def roof(u, v):
        x = (u-.5)*W; y = (v-.42)*D*1.12; t = 1-abs(v-.42)/(.58 if v > .42 else .42); e = min(1, 5*min(u, 1-u)+.55)
        z = 1.5+(Z-1.5)*(max(0, t)**.8)*ridge(u)*e+.02*math.sin(x*9)-.1*math.sin(v*math.pi*2)**2; return x, y, z
    sheet(roof, 72, 40, weave, None, .04)
    back = lambda u, v: ((u-.5)*W*.985, D*.6+.12*math.sin(u*40)*(1-v), .02+v*1.5)
    def band(p, n):
        z = p.z; g = .88+.25*noise.noise(p*14)
        if .55 < z < .95:
            d = abs((p.x*1.7+p.y*1.7) % 1-.5)*2; c = H(WHT) if abs(d-(z-.55)/.4) < .2 else H(SADU)
        else: c = H(WHT) if .48 < z < .55 or .95 < z < 1.02 else H(BLK)
        return [x*g for x in c]
    sheet(back, 110, 16, band, None, .04)
    for s in (-1, 1): sheet(lambda u, v, s=s: (s*(W/2-.05+.08*math.sin(u*22)*(1-v)), (u-.36)*D*.95, .02+v*1.48), 50, 16, band, None, .04)
    for i in range(4):
        x = (i/3-.5)*W*.985
        for y, z in ((-2.45, 1.55), (.02, 2.55 if 0 < i < 3 else 2.0), (3.2, 1.5)): tube([(x, y, 0), (x*.995, y, z)], .055, '#6b4a30')
        for y, z, y2 in ((-2.5, 1.52, -4.3), (3.3, 1.48, 4.8)): tube([(x, y, z), (x*1.06, y2, .05)], .018, '#d9c49a', None, 5); cyl(.05, .3, '#6b4a30', T(x*1.06, y2, -.05, .3 if y < 0 else -.3), 6)
    for s in (-1, 1):
        for y in (-1.6, .6, 2.4): tube([(s*W/2, y, 1.5), (s*(W/2+1.7), y, .05)], .018, '#d9c49a', None, 5)
    rug(T(-2.7, .5), 4.6, 3.6, '#8f1f1c', '#e8cf9d', '#241a22'); rug(T(2.5, .5), 4.6, 3.6, '#1f4d57', '#e7b766', '#3a1a1c'); rug(T(0, -3.1), 3.4, 1.9, '#a5402a', '#f0dcae', '#2b2030')
    for i in range(9): x = -4.7+i*1.17; box(1.08, .34, .55, SADU if i % 2 else '#c77f34', T(x, 2.85, .36, -.16), .12, 'matte', 2); box(1.1, .7, .2, '#7c1d1b' if i % 2 else '#9b5a22', T(x, 2.35, .16), .08, 'matte', 2)
    for s in (-1, 1):
        for i in range(3): box(.62, .34, .3, '#d8b06a' if i % 2 else SADU, T(s*4.75, 1.3-i*1.05, .24), .1)
    box(1.5, .8, .28, '#6b4128', T(0, .7, .24), .05); lathe([(.02, 0), (.3, .02), (.34, .05), (.02, .06)], '#d9a441', T(0, .7, .39), 20, 'gloss')
    for i in range(5): a = i*1.256; lathe([(.03, 0), (.055, .06), (.05, .07)], '#fbf3e2', T(.2*math.cos(a), .7+.2*math.sin(a), .44), 10, 'gloss')
    for x in (-3.65, 0, 3.65): lantern(T(x, -2.55, 1.1, 0, 0, 0, .8))
def lantern(M):
    cyl(.13, .05, '#3a2c24', M, 10); lathe([(.09, .05), (.13, .12), (.13, .3), (.09, .36)], '#ffc46b', M, 10, 'glow'); cyl(.14, .06, '#3a2c24', M @ T(0, 0, .36), 10, .05)
    for i in range(4): a = i/4*math.tau+.78; tube([(.14*math.cos(a), .14*math.sin(a), .04), (.14*math.cos(a), .14*math.sin(a), .37)], .012, '#3a2c24', M, 5)
    tube([(-.07, 0, .41), (0, 0, .52), (.07, 0, .41)], .01, '#3a2c24', M, 5)
tent(); flush('tent', True, 2.0, .7)

# ---------------------------------------------------------------- giant dallah, fire, seats
def dallah(M=Matrix.Identity(4), g='#d99a35'):
    lathe([(.62, 0), (.72, .05), (.7, .12), (.6, .2), (.78, .42), (.94, .72), (.96, .95), (.84, 1.25), (.62, 1.55), (.5, 1.85), (.5, 2.02), (.6, 2.2), (.66, 2.28), (.6, 2.32)], g, M, 40, 'gloss')
    for z, r in ((1.25, .86), (1.85, .52), (.42, .8)): lathe([(r, z-.04), (r+.035, z), (r, z+.04)], '#8c5518', M, 40, 'gloss')
    lathe([(.58, 2.32), (.56, 2.42), (.38, 2.62), (.16, 2.78), (.09, 2.86), (.13, 2.96), (.08, 3.06), (.02, 3.26)], g, M, 32, 'gloss')
    bm = bmesh.new()  # beak
    P = [(.7, .95, .3, .3), (1.1, 1.35, .21, .26), (1.42, 1.85, .13, .2), (1.66, 2.2, .08, .15), (1.98, 2.34, .035, .06)]; rings = [[bm.verts.new((x+math.sin(a)*h*.55, math.cos(a)*w, z+math.sin(a)*h)) for a in [i/14*math.tau for i in range(14)]] for x, z, w, h in P]
    for A, B in zip(rings, rings[1:]):
        for i in range(14): bm.faces.new((A[i], A[(i+1) % 14], B[(i+1) % 14], B[i]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); add(bm, g, 'gloss', M, True)
    tube([(-.52, 0, 2.05), (-.95, 0, 2.2), (-1.32, 0, 2.05), (-1.42, 0, 1.6), (-1.3, 0, 1.1), (-1.05, 0, .8), (-.88, 0, .74)], [.09, .09, .1, .1, .1, .09, .08], g, M, 12, 'gloss')
def cup(M): lathe([(.2, 0), (.24, .03), (.34, .32), (.42, .5), (.38, .5), (.3, .3), (.18, .1)], '#fbf3e2', M, 24, 'gloss'); lathe([(.355, .3), (.385, .37), (.35, .37)], '#b0291f', M, 24, 'gloss'); cyl(.29, .02, '#7a4a18', M @ T(0, 0, .33), 20)
dallah(); flush('dallah', True, 1.6)
for x, y in ((2.72, 0), (2.05, -1.1), (3.05, -1.2)): cup(T(x, y, 0))
flush('cups', True, .8)
def fire():
    for i in range(13): a = i/13*math.tau; ball(.26, '#7b6a60', T(1.0*math.cos(a), 1.0*math.sin(a), .1, 0, 0, a, (1, .8, .75)), 2, .3, 3, i, 'matte', False)
    for i in range(6): a = i/6*math.tau; tube([(.62*math.cos(a), .62*math.sin(a), .06), (-.1*math.cos(a), -.1*math.sin(a), .62)], .085, lambda p, n: H('#51301f') if p.z < .3 else H('#1d1310'))
    cyl(.72, .05, '#241713', None, 18)
    for i in range(16): a = R.random()*6.28; r = R.random()*.6; ball(.08, '#ff5a1a', T(r*math.cos(a), r*math.sin(a), .07), 1, 0, 1, 0, 'glow')
fire(); flush('fire', True, .8)
def seats():
    for i in range(7):
        a = math.radians(-20+i*37); x, y = 3.7*math.cos(a), 3.7*math.sin(a); c = (SADU, '#d08a3a', '#1f5f63')[i % 3]
        box(.95, 1.9, .2, c, T(x, y, .14, 0, 0, a), .08, 'matte', 2); box(.3, 1.8, .55, '#7c1d1b' if i % 2 else '#33424d', T(x+.55*math.cos(a), y+.55*math.sin(a), .38, 0, 0, a), .11, 'matte', 2)
seats(); flush('seats', True, 1.2)

# ---------------------------------------------------------------- palm, bush, rocks, reeds
def palm(h=5.6, seed=1):
    r = random.Random(seed); bend = lambda t: (.9*t*t, .25*t*t, h*t)
    for i in range(17): t = i/17; x, y, z = bend(t); lathe([(.2-.05*t, 0), (.27-.07*t, .3), (.21-.05*t, .36)], '#7a573a' if i % 2 else '#8c6745', T(x, y, z, 0, .12+.16*t, i), 9, 'matte', False)
    x, y, z = bend(1)
    for i in range(24):
        a = i*2.39996; up = 1.15-i*.075; L = 2.7+r.random()*.5; dx, dy = math.cos(a), math.sin(a); col = '#3f7a3c' if i % 3 else '#5b9446'
        pt = lambda t: (L*t*(1-.22*t)*max(.45, math.cos(up)), up*L*t*.62-1.75*t*t)
        S = [pt(j/9) for j in range(10)]; tube([(x+dx*q[0], y+dy*q[0], z+.1+q[1]) for q in S], [.045-.004*j for j in range(10)], '#8a9a4a', None, 5); bm = bmesh.new()
        for j in range(1, 27):
            t = j/27; q, q2 = pt(t), pt(min(1, t+.05)); c = Vector((x+dx*q[0], y+dy*q[0], z+.1+q[1])); f = Vector((dx*(q2[0]-q[0]), dy*(q2[0]-q[0]), q2[1]-q[1])).normalized(); l = .72*math.sin(math.pi*min(1, t*.86+.12))+.08
            for s in (-1, 1):
                side = Vector((-dy*s, dx*s, 0)); tip = c+side*l*.86+f*l*.55+Vector((0, 0, -.2*l)); w = f*.05; bm.faces.new([bm.verts.new(p) for p in (c-w, c+w, tip)])
        add(bm, col)
    for i in range(4):
        a = i*1.57+.5; c = Vector((x+.42*math.cos(a), y+.42*math.sin(a), z-.42)); tube([(x, y, z), (x+.3*math.cos(a), y+.3*math.sin(a), z+.05), tuple(c+Vector((0, 0, .3)))], .025, '#d8a23a', None, 5)
        for k in range(22): ball(.055, '#b5561f' if k % 3 else '#d8862c', T(c.x+r.gauss(0, .09), c.y+r.gauss(0, .09), c.z+r.gauss(0, .17)), 1)
palm(5.6, 1); flush('palmA', True, 1.4, .6); palm(4.2, 5); flush('palmB', True, 1.4, .6)
def bush(seed, c1, c2, n=60, h=.9):
    r = random.Random(seed); bm = bmesh.new()
    for i in range(n):
        a = r.random()*6.28; l = h*(.6+.5*r.random()); o = .25+.75*r.random(); d = Vector((math.cos(a)*o, math.sin(a)*o, 0)); s = Vector((-d.y, d.x, 0)).normalized()*.035; b = d*.18; m = b+d*l*.45+Vector((0, 0, l*.62)); t = b+d*l*.8+Vector((0, 0, l*(1.05-.35*o)))
        v = [bm.verts.new(p) for p in (b-s, b+s, m+s*1.2, m-s*1.2, t)]; bm.faces.new((v[0], v[1], v[2], v[3])); bm.faces.new((v[3], v[2], v[4]))
    add(bm, lambda p, n, A=H(c1), B=H(c2): [x+(y-x)*min(1, p.z/h) for x, y in zip(A, B)])
bush(1, '#5f5a34', '#a9a55a'); flush('bushA', True, .6, .5); bush(2, '#74603a', '#d3b468', 44, 1.0); flush('bushB', True, .6, .5)
for k in range(3):
    bm = ball(1, lambda p, n: [x*(.82+.3*noise.noise(p*3)) for x in H(('#c58257', '#a9643f', '#b87349')[int((p.z+.1*noise.noise(p*2))*6+9) % 3])], T(0, 0, .3, 0, 0, k, (1.25, 1, .8+.28*k)), 3, .55, 1.1, k+3)
    for v in bm.verts: h = v.co.z*6+.7*noise.noise(v.co*1.6); w = 1+.055*math.sin(h*math.pi)+.05*noise.noise(v.co*5); v.co.x *= w; v.co.y *= w; v.co.z = min(v.co.z, .95+.28*k+.1*noise.noise(v.co*2))
    flush('rock%d' % k, True, 1.2)
# an arch of sandstone, the landmark of the world
blob([((-3.4, 0, -.4), (-3.0, 0, 3.2), 1.5, 1.05), ((-3.0, 0, 3.2), (-1.4, .1, 5.2), 1.05, .95), ((-1.4, .1, 5.2), (1.2, 0, 5.5), .95, .85), ((1.2, 0, 5.5), (2.9, -.1, 4.0), .85, .95), ((2.9, -.1, 4), (3.5, 0, -.4), .95, 1.7), ((5.2, .4, -.3), (4.6, .3, 1.6), 1.3, .7)],
     lambda p, n: [x*(.85+.25*noise.noise(p*2.2)) for x in H(('#c47b4e', '#a95f3e', '#d18f5e', '#b56a44')[int(p.z*1.7+.6*noise.noise(p*.7)+4) % 4])], None, .16, .5)
for v in PARTS[-1][0].verts: v.co += v.normal*(.16*noise.noise(Vector((v.co.x*1.1, v.co.y*1.1, v.co.z*3.4))))
flush('arch', True, 3, .7)

# ---------------------------------------------------------------- camels
def camel(sit, col, seed=0):
    z = .95 if sit else 1.95
    S = [((-.75, 0, z), (.7, 0, z+.02), .5, .52), ((-.05, 0, z+.35), (-.1, 0, z+.86), .42, .16), ((.8, 0, z+.02), (1.35, 0, z-.05), .36, .27), ((1.35, 0, z-.05), (1.78, 0, z+.45), .25, .17), ((1.78, 0, z+.45), (1.92, 0, z+1.02), .17, .15), ((1.9, 0, z+1.08), (2.42, 0, z+.98), .185, .12)]
    if sit:
        for s in (-1, 1): S += [((.62, s*.3, .75), (.95, s*.38, .2), .2, .13), ((.95, s*.38, .16), (.3, s*.4, .13), .12, .1), ((-.65, s*.3, .75), (-.25, s*.5, .24), .27, .15), ((-.25, s*.5, .17), (-1.05, s*.46, .13), .13, .1)]
    else:
        for s, k in ((-1, .12), (1, -.1)): S += [((.62, s*.26, z-.2), (.62+k, s*.27, .95), .22, .115), ((.62+k, s*.27, .95), (.62+k*1.4, s*.27, .1), .105, .085), ((-.66, s*.26, z-.15), (-.55-k, s*.28, 1.0), .29, .125), ((-.55-k, s*.28, 1.0), (-.72-k, s*.28, .1), .1, .085)]
    c, d = H(col), H('#5c3a22')
    blob(S, lambda p, n: [x+(y-x)*max(0, min(.75, (p.z-z-.62)*1.6 if abs(p.x) < .6 else (.28-p.z)*2 if not sit else 0)) for x, y in zip(c, d)], None, .055, .3)
    for s in (-1, 1): blob([((1.86, s*.12, z+1.24), (1.76, s*.2, z+1.36), .055, .03)], col, None, .02, .3); ball(.036, '#120c0a', T(2.1, s*.135, z+1.13), 1, 0, 1, 0, 'gloss')
    tube([(-1.2, 0, z+.1), (-1.36, 0, z-.2), (-1.36, 0, z-.62)], [.05, .035, .05], col)
    # saddle blanket, girth, halter
    def bl(u, v): a = (u-.5)*2.5; w = .56+.02*math.sin(v*20); return ((v-.5)*1.25-.08, math.sin(a)*w*1.02, z+math.cos(a)*w*(1.04 if abs(a) > .5 else 1.04)+.44*max(0, 1-abs(a)/.75)*(1-abs(v-.5)*1.1))
    def bc(p, n): e = abs(p.x+.08); q = (p.x*4+p.y*2+9) % 1; return H('#efd9a4') if e > .56 else H('#1f5f63') if e > .47 else H('#e6a53a') if q < .16 else H(SADU)
    sheet(bl, 34, 26, bc, None, .05)
    for v in range(12): 
        for s in (0, 1): p = bl(s, v/11); tube([(p[0], p[1]*1.03, p[2]), (p[0], p[1]*1.06, p[2]-.16)], [.022, .034], '#efd9a4', None, 5)
    tube([(2.2, .15*math.cos(a), z+1.02+.17*math.sin(a)) for a in [i/12*math.tau for i in range(13)]], .018, SADU)
camel(False, '#c99a58'); flush('camelA', True, 1.4, .62); camel(True, '#dcb878', 2); flush('camelB', True, 1.4, .62)

# ---------------------------------------------------------------- telescope, star deck, board rack, pins, sign, trough
def scope():
    for i in range(3): a = i/3*math.tau+.3; tube([(0, 0, 1.75), (1.05*math.cos(a), 1.05*math.sin(a), .03)], [.075, .05], '#7a5235'); 
    cyl(.17, .3, '#2b2a33', T(0, 0, 1.68), 14, None, 'gloss'); M = T(0, 0, 2.18, 0, .72)
    for r, a, b, c in ((.19, -1.25, .1, '#f2e8d6'), (.235, .02, 1.35, '#f2e8d6'), (.28, 1.3, 1.62, '#c8552b'), (.25, -.02, .1, '#d9a441'), (.11, -1.55, -1.2, '#2b2a33'), (.075, -1.75, -1.5, '#d9a441')): cyl(r, b-a, c, M @ T(0, 0, a), 22, None, 'gloss')
    cyl(.24, .01, '#23415f', M @ T(0, 0, 1.622), 22, None, 'glass'); cyl(.05, .5, '#2b2a33', M @ T(.25, 0, -.8), 10, None, 'gloss')
scope(); rug(T(-2.9, .3, 0, 0, 0, .2), 2.6, 3.2, '#26305c', '#e7c987', '#141531')
for i in range(3): box(.7, .5, .24, ('#e2b35b', SADU, '#3c6f8a')[i], T(-3.5+i*.78, 1.4+.1*i, .2, .2, 0, .2), .1)
lantern(T(-1.35, -.9, 0)); flush('scope', True, 1.2)
def rack():
    for x in (-1.5, 1.5): tube([(x, 0, -.2), (x, 0, 1.5)], .06, '#6b4a30')
    tube([(-1.65, 0, 1.4), (1.65, 0, 1.4)], .05, '#6b4a30')
    for i, c in enumerate(('#e4572e', '#17827f', '#f0b13c', '#7b2d59')):
        bm = bmesh.new(); L = [(math.copysign(abs(math.cos(a))**.6, math.cos(a))*.19, math.copysign(abs(math.sin(a))**.9, math.sin(a))*.92) for a in [k/28*math.tau for k in range(28)]]
        top = [bm.verts.new((x, .03+.09*abs(y/.92)**3, y+.95)) for x, y in L]; bot = [bm.verts.new((x, -.02+.09*abs(y/.92)**3, y+.95)) for x, y in L]; bm.faces.new(top); bm.faces.new(bot[::-1])
        for k in range(28): bm.faces.new((top[k], bot[k], bot[(k+1) % 28], top[(k+1) % 28]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); add(bm, c, 'gloss', T(-1.05+i*.7, -.18, 0, -.13)); 
        for z in (.7, 1.25): box(.3, .05, .07, '#1d1b20', T(-1.05+i*.7, -.3+z*.13, z, -.13), .02)
rack(); flush('rack', True, 1)
def rider():
    # low crouch across the board, arms out; feet along z after the board turns
    blob([((-.02, -.36, .1), (.1, -.27, .42), .085, .09), ((.1, -.27, .42), (-.1, -.09, .68), .1, .13), ((-.02, .36, .1), (.1, .27, .42), .085, .09), ((.1, .27, .42), (-.1, .09, .68), .1, .13)], '#2f3f5c', None, .03, .4)
    blob([((-.1, 0, .72), (.1, 0, 1.12), .16, .18), ((.1, .14, 1.16), (.1, .5, 1.2), .085, .07), ((.1, .5, 1.2), (.22, .78, 1.32), .065, .055), ((.1, -.14, 1.16), (.02, -.5, 1.14), .085, .07), ((.02, -.5, 1.14), (-.05, -.8, 1.3), .065, .055)], '#f0b13c', None, .03, .4)
    for y, z, x in ((.82, 1.34, .23), (-.84, 1.32, -.06)): ball(.065, '#a86f4c', T(x, y, z), 2)
    ball(.135, '#a86f4c', T(.2, 0, 1.4), 2); lathe([(.165, 0), (.17, .06), (.14, .16), (.07, .21), (.01, .225)], '#e4572e', T(.2, 0, 1.4), 18, 'gloss'); box(.06, .24, .07, '#15161c', T(.32, 0, 1.42), .03, 'glass')
    for y in (.36, -.36): box(.26, .14, .1, '#1d1b20', T(0, y, .07), .04)
rider(); flush('rider', True, .5, .6)
def drum(): lathe([(.3, 0), (.33, .02), (.33, .3), (.345, .32), (.33, .34), (.33, .62), (.345, .64), (.33, .66), (.33, .96), (.3, .98)], lambda p, n: H('#f3e6cd') if .36 < p.z < .6 else H('#c8552b'), T(0, 0, -.49), 20, 'gloss', False); cyl(.05, .03, '#1d1b20', T(.16, 0, .485), 8)
drum(); flush('drum', False, .4)
def sign(): 
    for x in (-.8, .8): tube([(x, 0, -.3), (x, 0, 2.05)], .055, '#6b4a30')
    box(2.3, .12, .85, '#7a4f31', T(0, 0, 1.65), .05, 'matte', 2); lantern(T(1.2, 0, 1.25, 0, 0, 0, .8))
sign(); flush('sign', True, .8)
def gate():
    for s in (-1, 1):
        for k in range(5): ball(.62-.07*k, '#a9673f' if k % 2 else '#c07c4e', T(s*3.2+.05*k, .04*k, .3+k*.62, 0, 0, k*2+s, (1.1, 1, .8)), 2, .3, 1.4, k+s*4+9, 'matte', False)
        lantern(T(s*3.2+.2, 0, 3.25, 0, 0, 0, 1.3))
gate(); flush('gate', True, 1.4)
tube([(0, 0, -.2), (0, 0, 2.6)], .05, '#6b4a30'); tube([(0, 0, 2.5), (.45, 0, 2.62)], .03, '#6b4a30'); lantern(T(.45, 0, 2.08)); flush('lamp', True, .6)

import base64; open(OUT+'/models.txt', 'wb').write(base64.b64encode(BLOB)); json.dump(MODELS, open(OUT+'/models.json', 'w'), separators=(',', ':')); print(len(BLOB)//1024, 'KB')
