"""Cuts each garment as a flat pattern, inflates it, lets Blender's cloth solver hang it from a hanger, and writes
OUT/<id>.npz (positions, normals, uv, occlusion, faces).   python garments.py OUT id [preview.png]
Units are metres. x across, y depth (front is -y), z up; the hanger hook is above the origin."""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector, geometry
from mathutils.bvhtree import BVHTree
OUT, ID = sys.argv[1], sys.argv[2]; PREV = sys.argv[3] if len(sys.argv) > 3 else None
random.seed(7); np.random.seed(7)

# half outlines from the neck point round to the hem centre: (x, z, seam?) seam says whether the edge that STARTS here joins front and back
def top(sh, slo, cuffo, cuffi, pit, waist, hem, neck=.085):
    return [(neck, 0, 1), (sh[0], sh[1], 1), (cuffo[0], cuffo[1], 0), (cuffi[0], cuffi[1], 1), (pit[0], pit[1], 1), (waist[0], waist[1], 1), (hem[0], hem[1], 0)]
G = dict(
 tee   =dict(o=top((.235,-.05),0,(.375,-.245),(.285,-.30),(.275,-.235),(.272,-.45),(.275,-.72)), nf=.085, nb=.022, puff=.085, m=.18, bend=.25, h=.0125, th=.0022),
 knit  =dict(o=top((.25,-.055),0,(.455,-.565),(.385,-.60),(.29,-.27),(.295,-.55),(.275,-.68)), nf=.07, nb=.02, puff=.10, m=.45, bend=7, h=.0125, th=.0055),
 denim =dict(o=top((.24,-.052),0,(.445,-.55),(.372,-.585),(.285,-.25),(.275,-.45),(.262,-.63)), nf=.075, nb=.02, puff=.095, m=.6, bend=7, h=.0125, th=.0035, open=1),
 thobe =dict(o=top((.24,-.05),0,(.45,-.60),(.365,-.635),(.285,-.26),(.285,-.60),(.345,-1.36)), nf=.06, nb=.018, puff=.10, m=.2, bend=.35, h=.0165, th=.0022),
 farwa =dict(o=top((.255,-.05),0,(.535,-.575),(.43,-.625),(.315,-.30),(.33,-.70),(.40,-1.30)), nf=.09, nb=.02, puff=.13, m=.8, bend=3.5, h=.0165, th=.010, open=1),
 bisht =dict(o=[(.10,0,1),(.24,-.05,1),(.50,-.50,0),(.47,-.68,1),(.46,-.95,1),(.45,-1.34,0)], nf=.10, nb=.02, puff=.10, m=.2, bend=.2, h=.0165, th=.0018, open=1),
 pants =dict(legs=1, puff=.07, m=.4, bend=1.6, h=.0125, th=.0028),
 shemagh=dict(drape=1, m=.18, bend=.3, h=.011, th=.0016),
)
g = G[ID]; H = g['h']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def split(a, b, s=None):
    n = max(1, round(math.dist(a, b)/(s or H))); return [(a[0]+(b[0]-a[0])*i/n, a[1]+(b[1]-a[1])*i/n) for i in range(n)]
def tri(loop, holes=()):
    """hexagonal points inside the outline, constrained Delaunay"""
    P = np.array(loop); x0, z0 = P.min(0); x1, z1 = P.max(0); pts = []
    def inside(x, z):
        c = False; q = loop[-1]
        for p in loop:
            if (p[1] > z) != (q[1] > z) and x < (q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0]: c = not c
            q = p
        return c
    j = 0; z = z0
    while z < z1:
        x = x0+(H/2 if j % 2 else 0)
        while x < x1:
            if inside(x, z) and np.min(np.hypot(P[:,0]-x, P[:,1]-z)) > H*.62: pts.append((x+random.uniform(-.1,.1)*H, z+random.uniform(-.1,.1)*H))
            x += H
        z += H*.866; j += 1
    V = [Vector(p) for p in loop]+[Vector(p) for p in pts]; n = len(loop)
    r = geometry.delaunay_2d_cdt(V, [(i, (i+1) % n) for i in range(n)], [], 1, 1e-6)
    return [tuple(v) for v in r[0]], [tuple(f) for f in r[2]]
def curve(a, b, depth, s=None):
    """neckline: half ellipse from a to b"""
    n = 22; return [(a+(b-a)*i/n, -depth*math.sqrt(max(0, 1-(2*i/n-1)**2))) for i in range(n)]

verts, uvs, faces, seamd = [], [], [], []; pins = set(); loops = {}
def seam_dist(p, segs):
    d = 9
    for a, b in segs:
        ax, az = a; bx, bz = b; dx, dz = bx-ax, bz-az; t = max(0, min(1, ((p[0]-ax)*dx+(p[1]-az)*dz)/(dx*dx+dz*dz+1e-12))); d = min(d, math.hypot(p[0]-ax-dx*t, p[1]-az-dz*t))
    return d
key = {}
def add(V2, F2, side, segs, puff, shared=True):
    """side -1 front, +1 back; points on a seam are shared by both"""
    idx = []
    for x, z in V2:
        d = seam_dist((x, z), segs); k = (round(x, 5), round(z, 5))
        if d < 1e-5 and shared and k in key: idx.append(key[k]); continue
        arm = max(0, min(1, (abs(x)-.29)/.06)) if ID not in ('bisht', 'pants') else 0; w = .055; y = side*puff*(1-.45*arm)*(1-math.exp(-d/w))*(1+.10*math.sin(x*31+z*9+side)+.06*math.sin(z*23-x*17))
        verts.append((x, y, z)); uvs.append((x, z)); i = len(verts)-1; idx.append(i)
        if d < 1e-5 and shared: key[k] = i
    for f in F2:
        t = [idx[i] for i in f]; a, b, c = (V2[i] for i in f)
        ccw = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]) > 0
        faces.append((t if ccw == (side < 0) else t[::-1], side))
    return idx

if g.get('drape'):           # shemagh: a folded square laid over the trouser bar
    W, L = .27, .62; n, m = int(2*W/H), int(2*L/H)
    for lay in range(2):
        base = len(verts); off = .012+lay*.007
        for j in range(m+1):
            for i in range(n+1):
                x = -W+2*W*i/n+lay*.03; s = -L+2*L*j/m+lay*.05; r = off; a = s/r
                if abs(a) < math.pi/2: y, z = r*math.sin(a), r*math.cos(a)
                else: y, z = math.copysign(r, s), -(abs(s)-r*math.pi/2)
                dp = min(1, abs(s)/.3); ph = 2*math.pi*x/.15+lay*.12+(.6 if s > 0 else 0)+.5*math.sin(s*5); verts.append((x*(1-.13*dp)+.010*dp*math.sin(2*ph), y+math.copysign(1, s)*(.004+.013*dp*(1+math.sin(ph))+.006*dp*math.sin(ph*.43+1)), z-.12)); uvs.append((x+lay*.6, s))
                if abs(a) < .9: pins.add(len(verts)-1)
        for j in range(m):
            for i in range(n):
                a = base+j*(n+1)+i; faces += [((a, a+1, a+n+2), 1), ((a, a+n+2, a+n+1), 1)]
elif g.get('legs'):          # trousers clipped at the waist
    wb, hip, kn, an = .205, .26, .165, .125; zc = -.30; L = -1.02
    o = [(-wb, 0), (wb, 0), (hip, -.20), (hip-.012, -.55), (hip-.03, L), (hip-.03-2*an+.02, L), (.028, -.62), (0, zc), (-.028, -.62), (-(hip-.03-2*an+.02), L), (-(hip-.03), L), (-(hip-.012), -.55), (-hip, -.20)]
    opn = {0, 4, 9}; loop = []; segs = []
    for i, a in enumerate(o):
        b = o[(i+1) % len(o)]; loop += split(a, b)
        if i not in opn: segs.append((a, b))
    V2, F2 = tri(loop)
    for s in (-1, 1): add(V2, F2, s, segs, g['puff'])
    for i, v in enumerate(verts):
        if v[2] > -.004: verts[i] = (v[0], v[1]*.16, v[2]); pins.add(i)
    verts = [(x, y, z-.12) for x, y, z in verts]
else:
    o = g['o']; nk = o[0][0]; right = []; segs = []
    for i, a in enumerate(o):
        b = o[i+1] if i+1 < len(o) else None
        if b is None: break
        right += split(a, b)
        if a[2]: segs += [((a[0], a[1]), (b[0], b[1])), ((-a[0], a[1]), (-b[0], b[1]))]
    hemx, hemz = o[-1][0], o[-1][1]; mir = lambda L: [(-x, z) for x, z in L]
    side_r = right+[(hemx, hemz)]
    # back, whole
    back = side_r+split((hemx, hemz), (-hemx, hemz))[1:]+mir(side_r)[::-1]+curve(-nk, nk, g['nb'])[1:]
    V2, F2 = tri(back); add(V2, F2, 1, segs, g['puff'])
    if g.get('open'):
        gap = .012
        for s in (1, -1):
            nc = [p for p in curve(nk, -nk, g['nf']) if p[0] > gap+.004]
            half = side_r+split((hemx, hemz), (gap, hemz))[1:]+split((gap, hemz), (gap, -g['nf']))+[(gap, -g['nf'])]+nc[::-1][:-1]
            if s < 0: half = mir(half)[::-1]
            V2, F2 = tri(half); add(V2, F2, -1, segs, g['puff'])
    else:
        front = side_r+split((hemx, hemz), (-hemx, hemz))[1:]+mir(side_r)[::-1]+curve(-nk, nk, g['nf'])[1:]
        V2, F2 = tri(front); add(V2, F2, -1, segs, g['puff'])
    shx = o[1][0]
    for i, (x, y, z) in enumerate(verts):
        if abs(y) < 1e-6 and z > -.056 and nk+.022 <= abs(x) <= shx-.012: pins.add(i)

me = bpy.data.meshes.new('c'); me.from_pydata(verts, [], [f for f, _ in faces]); me.validate(); ob = bpy.data.objects.new('c', me); sc.collection.objects.link(ob)
vg = ob.vertex_groups.new(name='pin'); vg.add(list(pins), 1, 'REPLACE')
# hanger body as a collider
if not (g.get('drape') or g.get('legs')):
    cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); pts = [(-.222,.0,-.075),(-.16,0,-.050),(-.085,0,-.027),(0,0,-.012),(.085,0,-.027),(.16,0,-.050),(.222,0,-.075)]
    sp.points.add(len(pts)-1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    cu.bevel_depth = .013; cu.bevel_resolution = 3; cu.use_fill_caps = True
    ho = bpy.data.objects.new('h', cu); sc.collection.objects.link(ho); bpy.context.view_layer.objects.active = ho; ho.select_set(True); bpy.ops.object.convert(target='MESH')
    ho = bpy.context.view_layer.objects.active; ho.modifiers.new('k', 'COLLISION'); ho.collision.thickness_outer = .003
else:
    bpy.ops.mesh.primitive_cylinder_add(radius=.009, depth=.6, rotation=(0, math.pi/2, 0), location=(0, 0, -.12)); ho = bpy.context.object
    if g.get('drape'): ho.modifiers.new('k', 'COLLISION'); ho.collision.thickness_outer = .001
md = ob.modifiers.new('cl', 'CLOTH'); s = md.settings; s.quality = 7; s.mass = g['m']; s.vertex_group_mass = 'pin'
s.tension_stiffness = s.compression_stiffness = 18; s.shear_stiffness = 6; s.bending_stiffness = float(__import__('os').environ.get('BEND', g['bend'])); s.air_damping = g.get('air', 1.5); s.tension_damping = s.compression_damping = 6; s.bending_damping = .6
c = md.collision_settings; c.use_self_collision = True; c.self_distance_min = max(.002, g['th']*.7); c.distance_min = .003; c.collision_quality = 3
bpy.ops.object.effector_add(type='TURBULENCE', location=(0, 0, -.5)); t = bpy.context.object.field; t.strength = float(__import__('os').environ.get('TURB', g.get('turb', .12))); t.size = .25; t.noise = 1
N = 2 if g.get('drape') else 80; sc.frame_end = N; md.point_cache.frame_end = N
for f in range(1, N+1): sc.frame_set(f)
ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); em = ev.to_mesh(); co = np.array([v.co[:] for v in em.vertices])
me2 = bpy.data.meshes.new('r'); me2.from_pydata([tuple(v) for v in co], [], [f for f, _ in faces])
uv = np.array(uvs); fs = np.array([f for f, _ in faces]); side = np.array([s for _, s in faces])
# light smoothing against solver noise, borders kept
nb = [set() for _ in co]
for a, b, c_ in fs: nb[a] |= {b, c_}; nb[b] |= {a, c_}; nb[c_] |= {a, b}
from collections import Counter
ec = Counter(tuple(sorted(e)) for f in fs for e in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))); border = [e for e, n in ec.items() if n == 1]; bset = {i for e in border for i in e}
sv = {i for i in range(len(uvs)) if abs(verts[i][1]) < 1e-6}
for k in range(8):
    c2 = co.copy()
    for i, n in enumerate(nb):
        if i in bset and not g.get('drape'):
            m_ = [j for j in n if j in bset]
            if len(m_) == 2 and k < 3: c2[i] = co[i]*.5+co[m_].mean(0)*.5
        elif i not in bset and n and (k < (4 if g.get('drape') else 2) or i in sv or any(j in sv for j in n)): c2[i] = co[i]*.5+co[list(n)].mean(0)*.5
    co = c2
def normals(P, F):
    n = np.zeros_like(P); a, b, c = P[F[:,0]], P[F[:,1]], P[F[:,2]]; k = np.cross(b-a, c-a)
    for j in range(3): np.add.at(n, F[:,j], k)
    return n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-9)
nr = normals(co, fs)
# occlusion, both faces
bv = BVHTree.FromPolygons([tuple(v) for v in co], [tuple(f) for f in fs]); K = 40; gold = math.pi*(3-5**.5)
dirs = [(math.sqrt(1-(1-(i+.5)/K)**2)*math.cos(gold*i), math.sqrt(1-(1-(i+.5)/K)**2)*math.sin(gold*i), 1-(i+.5)/K) for i in range(K)]
def ao(sign):
    o = np.ones(len(co))
    for i in range(len(co)):
        n = Vector(nr[i]*sign); q = Vector((0, 0, 1)).rotation_difference(n); p = Vector(co[i])+n*.004; w = h = 0
        for d in dirs:
            w += d[2]; r = bv.ray_cast(p, q @ Vector(d), .5)
            if r[0]: h += d[2]*(1-r[3]/.5)
        o[i] = 1-h/w
    return o
np.savez(f'{OUT}/{ID}.npz', p=co, n=nr, uv=uv, f=fs, side=side, ao=ao(1), aoi=ao(-1), border=np.array(border), th=g['th'])
print(ID, len(co), 'verts', len(fs), 'tris', 'box', co.min(0).round(2), co.max(0).round(2))
if PREV:
    for o_ in list(sc.objects):
        if o_ != ho: bpy.data.objects.remove(o_)
    me2.vertices.foreach_set('co', co.ravel()); me2.polygons.foreach_set('use_smooth', [True]*len(fs)); r = bpy.data.objects.new('r', me2); sc.collection.objects.link(r); k = r.modifiers.new('s', 'SOLIDIFY'); k.thickness = g['th']
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; zc = (co[:,2].min()+.05)/2; D = max(1.5, -co[:,2].min()*2.0+.6)
    cam.location = (.45*D, -.9*D, zc+.1); cam.rotation_euler = (Vector((0, 0, zc))-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 60
    for loc, e in (((-2, -2, 1.5), 90), ((2.5, -.5, .5), 25)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 1; lo = bpy.data.objects.new('l', l); lo.location = loc; lo.rotation_euler = (Vector((0, 0, -.5))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(lo)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = .25
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 460, 620; sc.render.filepath = PREV; bpy.ops.render.render(write_still=True)
