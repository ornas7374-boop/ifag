"""Builds the plateau and its rammed-earth houses in Blender and renders one picture of the site.
   python mesa.py <shot> <out.png> [scale] [samples]     (needs bpy and the Poly Haven files listed in the README, in MESA_ASSETS)"""
import bpy, bmesh, math, os, sys, random, glob
import numpy as np
from mathutils import Vector, Matrix, noise, Euler
A = os.environ.get('MESA_ASSETS', '.'); SHOT, OUT = sys.argv[1], sys.argv[2]; SC = float(sys.argv[3]) if len(sys.argv) > 3 else 1; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 96
R = random.Random(7); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
# ---------------------------------------------------------------- materials
def mat(name): m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def img(p, raw=False): i = bpy.data.images.load(os.path.join(A, 'tex', p), check_existing=True); i.colorspace_settings.name = 'Non-Color' if raw else 'sRGB'; return i
def plain(name, c, rough=.6, metal=0, emit=None, es=0): m, N, L, b = mat(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; (emit and (b.inputs['Emission Color'].__setattr__('default_value', (*emit, 1)), b.inputs['Emission Strength'].__setattr__('default_value', es))); return m
def tex(N, L, f, scale, raw=False, box=True, co='Object'):
    t = N.new('ShaderNodeTexImage'); t.image = img(f, raw); c = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; L.new(c.outputs[co], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0])
    if box: t.projection = 'BOX'; t.projection_blend = .3
    return t
def mix(N, L, a, b, f, mode='MIX'):
    m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode; m.inputs[0].default_value = f if isinstance(f, (int, float)) else 0
    if not isinstance(f, (int, float)): L.new(f, m.inputs[0])
    for s, v in ((6, a), (7, b)):
        if isinstance(v, tuple): m.inputs[s].default_value = (*v, 1)
        else: L.new(v, m.inputs[s])
    return m.outputs[2]
def pbr(name, t, scale, tint=None, bump=.6, rough=None):
    m, N, L, b = mat(name); c = tex(N, L, t + '_d.jpg', scale).outputs[0]; c = mix(N, L, c, tint, 1, 'MULTIPLY') if tint else c; L.new(c, b.inputs['Base Color']); L.new(tex(N, L, t + '_r.jpg', scale, True).outputs[0], b.inputs['Roughness'])
    n = N.new('ShaderNodeBump'); n.inputs['Strength'].default_value = bump; n.inputs['Distance'].default_value = .04; L.new(tex(N, L, t + '_h.jpg', scale, True).outputs[0], n.inputs['Height']); L.new(n.outputs[0], b.inputs['Normal']); return m
def ramp(N, stops):
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1)
    return r
def earth():   # rammed earth: poured in layers a hand high, each a different mix
    m, N, L, b = mat('earth'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], x.inputs[0])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], n.inputs['Vector'])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .34; L.new(n.outputs[0], a.inputs[0]); L.new(x.outputs[2], a.inputs[2])
    c = N.new('ShaderNodeCombineXYZ'); L.new(a.outputs[0], c.inputs[2]); band = N.new('ShaderNodeTexNoise'); band.inputs['Scale'].default_value = 3.1; band.inputs['Detail'].default_value = 3; band.inputs['Roughness'].default_value = .62; L.new(c.outputs[0], band.inputs['Vector'])
    r = ramp(N, [(.28, (.20, .068, .042)), (.40, (.42, .175, .095)), (.47, (.50, .275, .150)), (.54, (.34, .125, .082)), (.61, (.60, .385, .235)), (.72, (.45, .195, .120))]); L.new(band.outputs[0], r.inputs[0])
    f = N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 34; f.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], f.inputs['Vector']); r2 = ramp(N, [(.3, (.62, .60, .58)), (.7, (1.18, 1.14, 1.10))]); L.new(f.outputs[0], r2.inputs[0]); col = mix(N, L, r.outputs[0], r2.outputs[0], 1, 'MULTIPLY')
    L.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .93
    pl = tex(N, L, 'clay_plaster_h.jpg', .8, True); w = N.new('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.inputs['Scale'].default_value = 1.35; w.inputs['Distortion'].default_value = 1.2; w.inputs['Detail'].default_value = 3; L.new(g.outputs['Position'], w.inputs['Vector'])
    s = N.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = .35; L.new(w.outputs[1], s.inputs[0]); L.new(pl.outputs[0], s.inputs[2]); s2 = N.new('ShaderNodeMath'); s2.operation = 'MULTIPLY_ADD'; s2.inputs[1].default_value = .5; L.new(f.outputs[0], s2.inputs[0]); L.new(s.outputs[0], s2.inputs[2])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .035; L.new(s2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def ground():
    m, N, L, b = mat('ground'); s1 = tex(N, L, 'red_sand_d.jpg', .30).outputs[0]; s2 = tex(N, L, 'red_laterite_soil_stones_d.jpg', .22).outputs[0]; ro = tex(N, L, 'sandstone_cracks_d.jpg', .14).outputs[0]
    g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .16; n.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], n.inputs['Vector']); r = ramp(N, [(.44, (0, 0, 0)), (.56, (1, 1, 1))]); L.new(n.outputs[0], r.inputs[0])
    c = mix(N, L, s1, s2, r.outputs[0]); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], x.inputs[0]); r2 = ramp(N, [(.80, (1, 1, 1)), (.93, (0, 0, 0))]); L.new(x.outputs[2], r2.inputs[0]); ro = mix(N, L, ro, (1.0, .52, .36), 1, 'MULTIPLY'); c = mix(N, L, c, ro, r2.outputs[0]); c = mix(N, L, c, (1.12, .82, .66), 1, 'MULTIPLY'); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.7; n2.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], n2.inputs['Vector']); r3 = ramp(N, [(.35, (.52, .50, .50)), (.65, (1.25, 1.2, 1.15))]); L.new(n2.outputs[0], r3.inputs[0]); c = mix(N, L, c, r3.outputs[0], 1, 'MULTIPLY'); L.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .95
    h1 = tex(N, L, 'red_laterite_soil_stones_h.jpg', .22, True).outputs[0]; h2 = tex(N, L, 'sandstone_cracks_h.jpg', .14, True).outputs[0]; h = mix(N, L, h1, h2, r2.outputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .16; L.new(h, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def strata():   # far cliffs: broad level bands of stone, and the haze of distance
    m, N, L, b = mat('strata'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], x.inputs[0]); c = N.new('ShaderNodeCombineXYZ'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .035; L.new(x.outputs[2], mu.inputs[0]); L.new(mu.outputs[0], c.inputs[2]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 7; L.new(c.outputs[0], n.inputs['Vector'])
    r = ramp(N, [(.35, (.16, .070, .055)), (.5, (.33, .155, .110)), (.65, (.24, .105, .085))]); L.new(n.outputs[0], r.inputs[0]); cam = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 250; mr.inputs[2].default_value = 6500; mr.inputs[4].default_value = .93; L.new(cam.outputs['View Distance'], mr.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 1
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*HAZE, 1); mx = N.new('ShaderNodeMixShader'); L.new(mr.outputs[0], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0]); return m
def glass():
    m, N, L, b = mat('glass'); N.remove(b); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.93, .95, .94, 1); g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .0; f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.5; x = N.new('ShaderNodeMixShader'); ge = N.new('ShaderNodeNewGeometry'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = -1; mu.inputs[2].default_value = 1; L.new(ge.outputs['Backfacing'], mu.inputs[0]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(f.outputs[0], m2.inputs[0]); L.new(mu.outputs[0], m2.inputs[1]); L.new(m2.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], N['Material Output'].inputs[0]); return m
NIGHT = SHOT in ('living', 'cta', 'cta_off', 'nightsky', 'j4', 'a3') or SHOT.startswith('cta'); HAZE = (.018, .017, .030) if NIGHT else (.058, .034, .060)
EARTH, STEEL, GLASS = earth(), plain('steel', (.012, .012, .013), .42, .85), glass(); PLAS, FLOOR = pbr('plaster', 'white_plaster_rough_01', .5, (1., .90, .80), .3), plain('floor', (.27, .19, .14), .35); WOOD = pbr('wood', 'weathered_planks', .5, (1., .72, .5), .3); STONE = pbr('stone', 'sandstone_cracks', .4, (1., .62, .46), .7)
# ---------------------------------------------------------------- shapes
def obj(name, me, m=None, M=None): o = bpy.data.objects.new(name, me); COL.objects.link(o); (m and me.materials.append(m)); o.matrix_world = M or Matrix(); return o
def box(x0, x1, y0, y1, z0, z1, m, M, bev=.012):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.transform(bm, matrix=Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1)), verts=bm.verts); (bev and bmesh.ops.bevel(bm, geom=bm.edges, offset=bev, segments=2, affect='EDGES')); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); return obj('b', me, m, M)
LAMPS = []
def lamp(p, M, room, w=70, r=.13, c=(1, .62, .30)):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = w; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); COL.objects.link(o); o.matrix_world = M @ Matrix.Translation(p); o.visible_camera = False
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12); s = bpy.context.object; s.matrix_world = M @ Matrix.Translation(p); e = plain('bulb', (0, 0, 0), .5, 0, (1, .66, .34), 5 if w else 0); s.data.materials.append(e); s.visible_shadow = False; s.visible_diffuse = False; LAMPS.append((room, l, w, e, 5))
def area(p, M, room, sx, sy, w, c=(1, .64, .34)): l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = w; l.color = c; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.matrix_world = M @ Matrix.Translation(p); o.visible_camera = False; LAMPS.append((room, l, w, None, 0))
CACHE = {}
def redden(m, c):   # stones and plants photographed elsewhere take on the colour of this ground
    if not m or m.get('red') or not m.node_tree: return
    m['red'] = 1; N, L = m.node_tree.nodes, m.node_tree.links
    for b in [x for x in N if x.type == 'BSDF_PRINCIPLED']:
        i = b.inputs['Base Color']
        if i.is_linked: f = i.links[0].from_socket; L.new(mix(N, L, f, c, 1, 'MULTIPLY'), i)
def model(n):
    if n not in CACHE:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/mod/{n}/*.gltf')[0]); new = [o for o in bpy.data.objects if o not in old]; c = bpy.data.collections.new(n); ms = [o for o in new if o.type == 'MESH']; bpy.context.view_layer.update(); tops = {}
        for o in ms: tops.setdefault((o.parent or o).name if len(ms) > 1 else o.name, []).append(o)
        lo = Vector((1e9,) * 3); hi = -lo
        for o in ms:
            for v in o.bound_box: w = o.matrix_world @ Vector(v); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
        out = []
        for o in ms:   # sets of rocks or plants arrive side by side: each piece is one thing to scatter
            l2 = Vector((1e9,) * 3); h2 = -l2
            for v in o.bound_box: w = o.matrix_world @ Vector(v); l2 = Vector(map(min, l2, w)); h2 = Vector(map(max, h2, w))
            out.append((o.data, o.matrix_world.copy(), l2, h2)); [redden(m, (1.02, .64, .50) if ('rock' in n or 'boulder' in n) else (.95, .86, .66)) for m in o.data.materials if 'rock' in n or 'boulder' in n or 'shrub' in n or 'bush' in n]
        for o in new: bpy.data.objects.remove(o)
        CACHE[n] = (out, lo, hi)
    return CACHE[n]
def put(n, p, h=None, rot=0, M=Matrix(), one=None, tilt=0):   # one=None puts the whole model, otherwise that piece alone
    L, lo, hi = model(n); use = L if one is None else [L[one % len(L)]]
    if one is not None: lo, hi = use[0][2], use[0][3]
    k = h / max(1e-6, hi.z - lo.z) if h else 1; c = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)); T = M @ Matrix.Translation(p) @ Euler((tilt, 0, rot)).to_matrix().to_4x4() @ Matrix.Scale(k, 4) @ Matrix.Translation(-c)
    for me, m0, *_ in use: o = bpy.data.objects.new(n, me); COL.objects.link(o); o.matrix_world = T @ m0
def yucca(p, h=1.0, bloom=True, s=0):
    r = random.Random(s); bm = bmesh.new(); up = Vector((0, 0, 1))
    for i in range(95):
        a = i * 2.39996; e = .12 + 1.25 * (i / 95) ** .8; d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); l = h * r.uniform(.42, .62); w = .016 * h; sd = d.cross(up).normalized(); q = []
        for t in (0, .35, .7, 1): c = d * l * t + up * (-.10 * l * t * t) + Vector((0, 0, .08 * h)); ww = w * (1, 1.2, .75, .02)[int(t * 3 + .1)]; q.append((bm.verts.new(c - sd * ww), bm.verts.new(c + sd * ww)))
        for u, v in zip(q, q[1:]): bm.faces.new((u[0], u[1], v[1], v[0]))
    me = bpy.data.meshes.new('y'); bm.to_mesh(me); bm.free(); obj('y', me, bpy.data.materials.get('leaf') or plain('leaf', (.13, .16, .085), .55), Matrix.Translation(p))
    if bloom:
        bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=7, radius1=.018 * h, radius2=.008 * h, depth=1.35 * h, matrix=Matrix.Translation((0, 0, .75 * h))); me = bpy.data.meshes.new('st'); bm.to_mesh(me); bm.free(); obj('st', me, plain('stalk', (.17, .13, .07), .7), Matrix.Translation(p)); bm = bmesh.new()
        for i in range(90): t = r.random(); a = i * 2.4; rr = .10 * h * (1 - t * .75); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.022 * h * r.uniform(.8, 1.3), matrix=Matrix.Translation((math.cos(a) * rr, math.sin(a) * rr, h * (.85 + .56 * t))) @ Matrix.Diagonal((1, 1, 1.5, 1)))
        me = bpy.data.meshes.new('fl'); bm.to_mesh(me); bm.free(); obj('fl', me, bpy.data.materials.get('petal') or plain('petal', (.46, .38, .28), .8), Matrix.Translation(p))
# ---------------------------------------------------------------- land
PADS = [(-11.4, 27, 15.5, 8.5, -32, 1.55)]   # x, y, half length, half depth, turn, height: level ground cut for a house
def land(x, y):
    n = lambda f, s=0: noise.fractal(Vector((x * f + s, y * f - s, 3.1)), 1, 2, 5); z = .55 * n(.045) + .16 * n(.21, 9) + .05 * n(.8, 4); z += -.35 * sm(9, 40, x) * (x - 9) * .16 - .000 * y; led = noise.fractal(Vector((x * .12, y * .12, 7)), 1, 2, 4); z += .5 * (math.floor((z + led) * 1.6) / 1.6 - z) * sm(.05, .4, led)
    z += 26 * sm(60, 150, y) * noise.noise(Vector((x * .006, y * .006, 1))) * .4 - 9 * sm(45, 160, y)
    for px, py, a, b, t, h in PADS:
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t)); u, v = (x - px) * c + (y - py) * s, -(x - px) * s + (y - py) * c; d = max(abs(u) - a, abs(v) - b); k = 1 - sm(0, 6.5 if d > 0 else 1, d + .4 * led); z = z * (1 - k) + (h - .16) * k
    return z
def terrain(x0, x1, y0, y1, st, f, m, grow=1.0):
    xs = np.arange(x0, x1, st); ys = [y0]
    while ys[-1] < y1: ys.append(ys[-1] + st * max(1, (ys[-1] - y0 - 30) * .02 * grow))
    V = [(x, y, f(x, y)) for y in ys for x in xs]; w = len(xs); F = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(len(ys) - 1) for i in range(w - 1)]; me = bpy.data.meshes.new('t'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); return obj('t', me, m)
def far(x, y):
    d = math.hypot(x, y); n = noise.fractal(Vector((x * .00042 + 5.2, y * .00042 + 1.7, .3)), 1, 2, 6); w = noise.fractal(Vector((x * .004, y * .004, 9)), 1, 2, 5) * .05; t = n + w; z = -42
    for a, h in ((.02, 60), (.16, 78), (.30, 70)): z += h * sm(a, a + .022, t) + 26 * sm(a - .10, a, t)
    return z + 8 * w * 10 - 30 * (1 - sm(180, 900, d))
def scatter(n, names, xr, yr, hr, keep=None, seed=1, z=land):
    r = random.Random(seed)
    for _ in range(n):
        x, y = r.uniform(*xr), r.uniform(*yr)
        if keep and not keep(x, y): continue
        a = r.choice(names); put(a, (x, y, z(x, y) - .04), r.uniform(*hr) * (1 + max(0, y - 20) * .004), r.uniform(0, 6.3), one=r.randrange(50))
free = lambda x, y: all(max(abs((x - px) * math.cos(math.radians(t)) + (y - py) * math.sin(math.radians(t))) - a, abs(-(x - px) * math.sin(math.radians(t)) + (y - py) * math.cos(math.radians(t))) - b) > .5 for px, py, a, b, t, h in PADS)
SHRUB = ['shrub_01', 'shrub_02', 'shrub_03', 'shrub_04']; ROCK = ['boulder_01', 'namaqualand_boulder_02', 'namaqualand_boulder_04', 'namaqualand_boulder_05']
# ---------------------------------------------------------------- houses
def frame(x0, x1, y, z0, z1, n, M, t=.05):   # a glazed front with slim steel posts
    box(x0, x1, y - .008, y + .008, z0, z1, GLASS, M, 0)
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; box(x - t / 2, x + t / 2, y - .05, y + .05, z0, z1, STEEL, M, .004)
    box(x0, x1, y - .05, y + .05, z0, z0 + .06, STEEL, M, .004); box(x0, x1, y - .05, y + .05, z1 - .08, z1, STEEL, M, .004)
def frameY(y0, y1, x, z0, z1, n, M): frame(y0, y1, 0, z0, z1, n, M @ Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
def one(M):   # single storey, 23 m long: front is local -y, right end is +x
    H = 3.05; box(-12.6, 12.6, -7.2, 4.8, -.35, 0, STONE, M, .03); box(-11.5, 11.5, -4, 4.4, 0, .02, FLOOR, M, 0)
    box(-12, -11.5, -4.4, 4.6, 0, H, EARTH, M); box(-12, 11, 4.1, 4.6, 0, H, EARTH, M)                                   # end and back walls
    box(-11.5, -9.6, -4.4, -3.9, 0, H, EARTH, M); box(-9.1, -7.3, -4.4, -3.9, 0, H, EARTH, M); box(-6.8, -5.0, -4.4, -3.9, 0, H, EARTH, M)   # solid front with two slits
    for x in (-9.6, -7.3): box(x, x + .5, -4.2, -4.18, 0, H, GLASS, M, 0)
    box(-5.0, -4.45, -5.4, 4.2, 0, H + 1.25, EARTH, M); box(3.6, 4.15, -5.0, 4.2, 0, H, EARTH, M)                              # two deep walls run through the house
    frame(-4.45, 3.6, -3.9, 0, H, 5, M); frame(4.15, 10.6, -3.6, 0, H, 4, M); frameY(-3.6, 1.2, 10.6, 0, H, 3, M); box(10.3, 10.85, 1.2, 4.6, 0, H, EARTH, M)
    box(-12.35, 13.4, -6.3, 5.0, H, H + .10, WOOD, M, .004); box(-12.4, 13.45, -6.35, 5.05, H + .10, H + .42, STEEL, M, .01)     # the roof reaches out over the terrace and past the end
    box(-2.6, -1.5, 2.2, 3.4, H, H + 1.5, EARTH, M); box(12.7, 12.8, -5.9, -5.8, 0, H, STEEL, M, .004)
    box(-11.5, 10.3, 4.0, 4.1, 0, H, PLAS, M, 0); box(-11.5, 10.8, -3.8, 4.1, H - .02, H, WOOD, M, 0)
    for x in (-8.2,): lamp((x, -1.5, 2.1), M, 1, 90)
    put('sofa_03', (-1.6, 1.3, .02), .82, math.pi, M); put('modern_coffee_table_01', (-1.4, -.6, .02), .38, 0, M); put('modern_arm_chair_01', (.9, -1.1, .02), .85, -2.2, M); put('dining_table', (2.1, 2.3, .02), .76, 1.57, M)
    box(-4.4, -4.2, 1.5, 3.6, .02, 2.0, WOOD, M); put('ceramic_pot', (3.1, -2.7, .02), .62, 0, M); put('ceramic_pot', (-3.9, -2.6, .02), .8, 1, M)
    lamp((-2.6, -.4, 2.15), M, 2, 95, .16); area((-1, .5, 2.9), M, 2, 4, 3, 60); lamp((2.0, 1.9, 2.0), M, 3, 95, .16); area((2, -1, 2.9), M, 3, 2, 3, 40)
    box(5.2, 8.6, .3, 3.0, .02, .5, PLAS, M, .05); box(5.2, 8.6, 2.9, 3.05, .02, 1.25, WOOD, M); box(5.3, 8.5, .35, 2.6, .5, .66, plain('linen', (.62, .52, .43), .9), M, .05); lamp((9.2, 2.6, 1.15), M, 4, 60, .14); lamp((4.7, 2.6, 1.15), M, 4, 50, .14); area((7.4, -.6, 2.9), M, 4, 4, 3, 45)
    for x in (-10.6, -3.6, 2.2, 8.0): lamp((x, -6.7, .18), M, 5, 7, .06)
    put('ceramic_pot', (9.6, -4.4, 0), .5, 2, M); put('modern_arm_chair_01', (6.4, -5.2, 0), .82, .5, M)
def two(M):   # two levels, the upper one set back and turned out over the slope
    H = 2.95; box(-9, 9.5, -6.6, 5, -.4, 0, STONE, M, .03); box(-8.5, -8, -4, 4.6, 0, H, EARTH, M); box(-8.5, 8, 4.1, 4.6, 0, H * 2 + .3, EARTH, M); box(-8, -4.6, -4, -3.5, 0, H, EARTH, M); box(-4.6, -4.1, -5.2, 4.2, 0, H * 2 + 1.1, EARTH, M); box(3.2, 3.7, -4.4, 4.2, 0, H, EARTH, M)
    frame(-4.1, 3.2, -3.4, 0, H, 5, M); frame(3.7, 7.6, -3.1, 0, H, 3, M); frameY(-3.1, 2, 7.6, 0, H, 3, M); box(7.4, 7.95, 2, 4.6, 0, H, EARTH, M); box(-8.8, 9.4, -5.6, 5, H, H + .38, STEEL, M, .01); box(-8.75, 9.35, -5.55, 4.95, H - .06, H, WOOD, M, .004)
    z = H + .38; frame(-4.1, 5.6, -1.4, z, z + H - .15, 6, M); frameY(-1.4, 4.1, 5.6, z, z + H - .15, 3, M); box(-6.0, 7.6, -4.3, 5, z + H - .15, z + H + .2, STEEL, M, .01); box(-5.95, 7.55, -4.25, 4.95, z + H - .2, z + H - .15, WOOD, M, .004); box(-8.0, 9.2, -5.45, -5.42, z, z + 1.0, GLASS, M, 0); box(-8.0, 9.2, -5.46, -5.41, z + 1.0, z + 1.04, STEEL, M, .004)
    box(-8.2, 7.4, 4.0, 4.1, 0, z + H, PLAS, M, 0); box(-4.1, 5.6, -1.3, 4.1, z, z + .02, FLOOR, M, 0); box(-8, 7.6, -3.4, 4.1, 0, .02, FLOOR, M, 0); box(-7.2, -6.7, -4.1, -4.02, .3, 2.7, GLASS, M, 0)
    put('sofa_03', (-.8, 1.2, .02), .82, math.pi, M); put('modern_arm_chair_01', (1.8, -1, .02), .85, -2.2, M); put('dining_table', (1.2, 1.9, z + .02), .76, 0, M); put('ceramic_pot', (4.9, -2, .02), .8, 0, M)
    lamp((-2.2, -.2, 2.1), M, 1, 95, .16); area((-1, 0, 2.8), M, 1, 5, 3, 55); lamp((5.5, 1.2, 2.0), M, 2, 75, .15); area((5.6, -.5, 2.8), M, 2, 3, 3, 35); lamp((-1.8, 1.2, z + 2), M, 3, 85, .16); lamp((3.2, 1.4, z + 2.0), M, 4, 85, .16); area((.6, 1, z + 2.7), M, 4, 6, 3, 35)
    for x in (-7.4, -1.5, 4.5): lamp((x, -6.2, .18), M, 5, 8, .06)
T = lambda x, y, z, a: Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(a), 4, 'Z')
# ---------------------------------------------------------------- light, lens and shots
def sky(f, rot, k, tint=None):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/hdr/{f}.hdr'); c = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (0, 0, math.radians(rot)); L.new(c.outputs['Generated'], m.inputs[0]); L.new(m.outputs[0], e.inputs[0]); b = N['Background']; lp = N.new('ShaderNodeLightPath'); ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = -k * (1 - SEEN); ma.inputs[2].default_value = k; L.new(lp.outputs[0], ma.inputs[0]); L.new(ma.outputs[0], b.inputs[1]); L.new(mix(N, L, e.outputs[0], tint, 1, 'MULTIPLY') if tint else e.outputs[0], b.inputs[0])
def sun(az, el, k, c, ang=2.5): l = bpy.data.lights.new('s', 'SUN'); l.energy = k; l.color = c; l.angle = math.radians(ang); o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = (math.radians(90 - el), 0, math.radians(az))   # az: where the light comes from, 0 = behind the camera
def cam(p, to, mm, w, h, sx=0, sy=0, level=True):
    c = bpy.data.cameras.new('c'); c.lens = mm; c.shift_x = sx; c.shift_y = sy; c.clip_end = 20000; o = bpy.data.objects.new('c', c); COL.objects.link(o); d = Vector(to) - Vector(p); d.z = 0 if level else d.z; o.location = p; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); S.camera = o; S.render.resolution_x = w; S.render.resolution_y = h; return c
DUSK = lambda k=1: (sky('qwantani_dusk_2_puresky', SKYROT, .30 * k, (.92, .74, 1.0)), sun(62, 8, 1.7 * k, (1, .52, .30)))
DARK = lambda k=1: (sky('qwantani_night_puresky', NROT, .10 * k, (.50, .58, 1.0)), sun(-140, 34, .045 * k, (.55, .66, 1), 1))
SKYROT, NROT, SEEN = 200, 60, (.42 if NIGHT else .27)
def desert(near=True, n=1.0):
    terrain(-60, 75, -6, 170, .42, land, ground()); terrain(-7000, 7000, 120, 9000, 42, far, strata(), .4)
    if near: scatter(int(330 * n), SHRUB, (-30, 40), (5, 62), (.35, .95), free, 3); scatter(int(60 * n), SHRUB, (-9, 13), (4.5, 16), (.25, .6), free, 13); scatter(int(90 * n), ROCK, (-30, 40), (6, 62), (.25, 1.15), free, 5); scatter(int(26 * n), ROCK, (-8, 12), (5, 16), (.12, .5), free, 15); scatter(int(900 * n), ['namaqualand_rocks_01', 'sand_rocks_small_01'], (-14, 18), (1.8, 24), (.03, .12), free, 8)
HM = T(-11.4, 27, 1.55, -32); BM = T(-3, 21, 1.6, -24)
def hero_set(house=one):
    desert(); house(HM if house is one else BM)
    for p, h, s in (((4.6, 14.5), 1.0, 1), ((6.4, 18.5), 1.2, 2), ((-6.5, 9.5), .8, 3), ((12.5, 21), 1.2, 4), ((8.4, 13), .9, 9)): yucca((*p, land(*p) - .03), h, s != 3, s)
    put('quiver_tree_01', (14.5, 30, land(14.5, 30) - .1), 5.2, 1); put('quiver_tree_02', (-25, 34, land(-25, 34) - .1), 6.0, 2)
def build():
    global SKYROT, PADS, free
    if SHOT in ('hero', 'hero_off'): hero_set(); DUSK(); cam((0, 0, 1.75), (0, 10, 0), 33, 2400, 1500, 0, .125); S.render.film_transparent = True
    elif SHOT == 'sky': terrain(-7000, 7000, 120, 9000, 42, far, strata(), .4); DUSK(); cam((0, 0, 14), (0, 10, 0), 33, 2400, 1500, 0, .125)
    elif SHOT == 'nightsky': terrain(-7000, 7000, 120, 9000, 42, far, strata(), .4); DARK(3.4); cam((0, 0, 14), (0, 10, 0), 33, 2400, 1500, 0, .125)
    elif SHOT == 'intro': hero_set(); DUSK(); cam((9.5, 11, 3.0), (-8, 27, 0), 28, 1300, 1260, .02, .08)
    elif SHOT == 'f1':
        PADS = [(-3.5, 34, 11, 7, -20, .8)]; keep = free; free = lambda x, y: keep(x, y) and (y > 28 or abs(x - (1.6 * math.sin(y * .13) + .6 - y * .05)) > 2.3); desert(n=1.4); one(T(-5, 35, .8, -20)); DUSK(.62); gr = pbr('road', 'sandy_gravel_02', .35, (1., .78, .66), .8)
        P = [(1.6 * math.sin(y * .13) + .6 - y * .05, y) for y in np.arange(-2, 27, .5)]; V = []; [V.extend([(x + s * 1.5, y, land(x + s * 1.5, y) + .05) for s in (-1, -.5, 0, .5, 1)]) for x, y in P]; me = bpy.data.meshes.new('r'); me.from_pydata(V, [], [(j * 5 + i, j * 5 + i + 1, j * 5 + i + 6, j * 5 + i + 5) for j in range(len(P) - 1) for i in range(4)]); obj('r', me, gr)
        for i, (x, y) in enumerate(P[6::7]): s = 1 if i % 2 else -1; q = (x + s * 1.75, y, land(x + s * 1.75, y)); box(-.05, .05, -.05, .05, 0, .55, STEEL, Matrix.Translation(q)); lamp((0, 0, .46), Matrix.Translation((q[0] - s * .10, q[1], q[2])), 5, 9, .05)
        cam((.4, -1.5, 1.9), (-1.0, 12, 0), 32, 800, 1067, 0, .06)
    elif SHOT == 'f2':
        PADS = []; desert(n=1.5); DUSK(); r = random.Random(4)
        for i in range(26): x, y = r.uniform(-14, 14), 4.5 + 34 * r.random() ** 1.4; yucca((x, y, land(x, y) - .03), r.uniform(.8, 1.5), r.random() < .75, i)
        yucca((-.9, 4.6, land(-.9, 4.6)), 1.25, True, 77); put('quiver_tree_01', (4.4, 17, land(4.4, 17) - .1), 5.0, 1); cam((0, 0, 1.35), (0, 10, 0), 38, 800, 1067, 0, .12)
    elif SHOT == 'f3':
        PADS = [(0, 8, 14, 14, 0, 0)]; desert(n=.6); M = Matrix(); box(-7, 7, -1, 17, -.3, 0, STONE, M, .02); box(-4.2, -3.7, -1, 15, 0, 3.4, EARTH, M); box(-4.2, 6, 15, 15.5, 0, 2.5, EARTH, M); box(3.6, 4.1, 5.5, 15, 0, 3.2, EARTH, M); box(3.4, 7, 5.2, 15.4, 3.2, 3.55, STEEL, M); frameY(0, 5.5, 3.8, 0, 3.0, 4, M); box(3.4, 7, -1, 5.6, 3.0, 3.4, STEEL, M); box(6.8, 7, -1, 6, 0, 3, PLAS, M)
        box(-.75, .75, 2.2, 13, 0, .42, EARTH, M, .02); box(-.60, .60, 2.35, 12.85, .40, .425, STEEL, M, 0); wt = plain('water', (.010, .014, .018), .03); box(-.60, .60, 2.35, 12.85, .426, .43, wt, M, 0); put('quiver_tree_02', (-1.9, 12.6, 0), 4.6, 2); put('ceramic_pot', (2.7, 6.3, 0), .85, 0); put('ceramic_pot', (2.6, 7.5, 0), .55, 1); yucca((-2.7, 6.2, 0), .9, True, 3); yucca((-2.9, 8.4, 0), .75, False, 5)
        lamp((5.4, 2.6, 2.2), M, 2, 80, .15); lamp((3.2, 9, .2), M, 5, 9, .05); lamp((-3.4, 4.5, .2), M, 5, 9, .05); lamp((-3.4, 10.5, .2), M, 5, 9, .05); DUSK(.7); cam((.35, -2.6, 1.65), (-.1, 10, 0), 27, 800, 1067, 0, .07)
    elif SHOT == 'f4':
        PADS = []; cl = pbr('cliff', 'rock_face_03', .09, (1., .50, .36), 1.0)
        def edge(x, y): e = 3.2 + 2.2 * noise.noise(Vector((y * .10, 2, 1))) + .8 * noise.noise(Vector((y * .5, 5, 1))) + y * .05; d = x - e; st = sum(sm(a, a + .35, d) * h for a, h in ((0, 7), (1.6, 9), (3.4, 14), (6, 20))); return land(x * .5, y) * .5 - st - 40 * sm(8, 60, d) * .5
        terrain(-40, 90, -4, 190, .34, edge, cl); terrain(-7000, 7000, -20, 9000, 42, far, strata(), .4); scatter(60, SHRUB, (-14, 3), (3, 45), (.35, .9), lambda x, y: edge(x, y) > -1.2, 3, edge); scatter(24, ROCK, (-12, 5), (4, 40), (.3, 1.2), lambda x, y: edge(x, y) > -1.2, 5, edge); DUSK(); cam((-1.2, 0, 3.1), (1.6, 10, 0), 28, 800, 1067, 0, -.02)
    elif SHOT == 'a1': PADS = [(-3, 21, 12.5, 8, -24, 1.6)]; hero_set(two); DUSK(.8); cam((3.5, 1, 1.9), (-1.8, 21, 0), 33, 1200, 1300, 0, .13)
    elif SHOT == 'a2':
        M = Matrix(); PADS = []; box(-3.5, 3.5, -2.5, 5, -.1, 0, FLOOR, M, 0); box(-3.5, 3.5, 5, 5.4, 0, 3.2, EARTH, M); box(-3.8, -3.5, -2.5, 5, 0, 3.2, PLAS, M); box(-3.5, 3.5, -2.5, 5, 3.2, 3.3, WOOD, M, 0); frameY(-2.5, 5, 3.5, 0, 3.2, 4, M); terrain(3.8, 70, -20, 60, .6, lambda x, y: land(x + 20, y) - .4, ground()); terrain(200, 9000, -4000, 6000, 60, lambda x, y: far(y, x), strata(), .3)
        box(-3.5, .9, 4.1, 5, 0, .46, PLAS, M, .05); box(-1.0, .8, 4.93, 5.02, .75, 1.75, plain('soot', (.02, .015, .012), .95), M, .02); box(-1.12, .92, 4.3, 5.01, .62, .75, STONE, M); box(-1.12, -1.0, 4.3, 5.01, .75, 1.87, PLAS, M); box(.8, .92, 4.3, 5.01, .75, 1.87, PLAS, M); box(-1.12, .92, 4.3, 5.01, 1.75, 3.2, PLAS, M, .04)
        fire = plain('fire', (0, 0, 0), 1, 0, (1, .33, .06), 26); r = random.Random(2)
        for i in range(16): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=8, radius1=.05, radius2=.004, depth=r.uniform(.16, .44)); me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); obj('f', me, fire, Matrix.Translation((-.1 + r.uniform(-.34, .34), 4.68 + r.uniform(-.08, .1), .95 + r.uniform(0, .1))))
        for i in range(4): bpy.ops.mesh.primitive_cylinder_add(radius=.055, depth=.85, location=(-.1, 4.66 + i % 2 * .12, .80 + i // 2 * .09), rotation=(0, 1.57, .2 * (i - 1.5))); bpy.context.object.data.materials.append(plain('log', (.05, .025, .015), .9))
        lamp((-.1, 4.55, 1.05), M, 1, 60, .12, (1, .42, .14)); lamp((-3.0, 4.55, .95), M, 1, 28, .13); put('modern_arm_chair_01', (1.6, 2.6, 0), .86, -.7); put('modern_coffee_table_01', (0, 2.5, 0), .36, .2); put('ceramic_pot', (-3.05, 3.4, 0), .7, 0); box(-2.9, -1.4, 4.2, 4.85, .46, .56, plain('cushion', (.45, .26, .18), .95), M, .04); area((0, .5, 3.1), M, 1, 5, 4, 26); DUSK(1.5); cam((-.6, -2.2, 1.35), (.25, 5, 0), 27, 760, 900, 0, -.05)
    elif SHOT == 'a3':
        PADS = [(0, 8, 9, 8, 0, 3.0)]; desert(n=.5); M = Matrix.Translation((0, 0, 3.2)); box(-6, 6, -2, 9, -.2, 0, WOOD, M); box(-6, 6, 8.6, 9, 0, .95, EARTH, M); box(-6, -5.5, -2, 9, 0, .95, EARTH, M); tb = plain('tube', (.62, .56, .48), .35, .2); X = M @ Matrix.Translation((-.5, 4.9, 1.42)) @ Euler((math.radians(-38), 0, math.radians(-28))).to_matrix().to_4x4()
        for r0, a, b, mm in ((.085, -.65, .75, tb), (.10, .55, .85, STEEL), (.045, -.95, -.6, STEEL)): bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=r0, radius2=r0, depth=b - a, matrix=Matrix.Translation((0, (a + b) / 2, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); obj('t', me, mm, X)
        for a in (.3, 2.4, 4.5): p, q = Vector((-.5, 4.9, 1.36)), Vector((-.5 + .55 * math.cos(a), 4.9 + .55 * math.sin(a), 0)); d = q - p; bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=12, radius1=.018, radius2=.024, depth=d.length); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); obj('l', me, WOOD, M @ Matrix.Translation((p + q) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        put('modern_arm_chair_01', (1.9, 5.6, 0), .84, .5, M); put('ceramic_pot', (4.2, 7.6, 0), .8, 0, M); lamp((3.0, 5.0, .16), M, 1, 12, .09); lamp((-5.1, 7.6, .16), M, 1, 10, .06); put('brass_diya_lantern', (3.0, 5.0, 0), .3, 0, M); DARK(5); cam((.9, -.6, 4.75), (.4, 9, 0), 30, 900, 700, 0, .06)
    elif SHOT == 'living': PADS = [(9, 46, 14, 8, 24, 1.0)]; desert(n=1.3); one(T(9, 46, 1.0, 24)); put('quiver_tree_01', (-9, 26, land(-9, 26) - .1), 5.6, 1); yucca((-4, 8.5, land(-4, 8.5)), 1.1, True, 5); DARK(3.6); cam((0, 0, 2.6), (3.2, 20, 0), 35, 2100, 1310, 0, .11)
    elif SHOT == 'invest': PADS = [(-3, 21, 12.5, 8, -24, 1.6)]; hero_set(two); DUSK(.75); cam((9, 5, 2.4), (-1.5, 21, 0), 36, 960, 960, 0, .10)
    elif SHOT.startswith('cta'): PADS = [(-3, 21, 12.5, 8, -24, 1.6)]; hero_set(two); DARK(3.4); cam((-.5, -1, 1.9), (-.2, 21, 0), 24.5, 2400, 1500, 0, .155)
    elif SHOT == 'j2':
        PADS = []; desert(n=.8); DUSK(); M = T(.1, 3.2, land(.1, 3.2) - .05, 12); box(-.03, .03, -.018, .018, 0, .95, WOOD, M, .003); box(-.031, .031, -.019, .019, .78, .95, plain('red', (.62, .10, .05), .7), M, .003); box(.03, .30, -.004, .004, .70, .82, plain('flag', (.85, .28, .06), .8), M, .002); M = T(1.2, 6.2, land(1.2, 6.2) - .05, -8); box(-.03, .03, -.018, .018, 0, .95, WOOD, M, .003); cam((0, 0, 1.0), (.05, 10, 0), 45, 420, 420, 0, -.03)
    elif SHOT == 'j3':
        PADS = [(0, 9, 9, 5, 0, .1)]; desert(n=.5); DUSK(); M = T(0, 8, .1, -28); box(-4, 1.2, -.25, .25, 0, 1.9, EARTH, M); box(1.2, 4, -.25, .25, 0, 1.15, EARTH, M)
        for s in (-1, 1): [box(.9, 4.1, s * .30 - .02, s * .30 + .02, z, z + .33, WOOD, M, .004) for z in (.75, 1.10, 1.45, 1.80)]; [box(x - .05, x + .05, s * .37 - .05, s * .37 + .05, .1, 2.4, WOOD, M, .004) for x in (1.1, 2.5, 3.9)]
        for x in (1.1, 2.5, 3.9): box(x - .012, x + .012, -.6, .6, 1.25, 1.274, STEEL, M, 0); box(x - .012, x + .012, -.6, .6, 2.0, 2.024, STEEL, M, 0)
        cam((.6, 0, 1.6), (.3, 9, 0), 40, 420, 420, 0, .03)
    elif SHOT == 'j1':
        im = bpy.data.images.load(f'{A}/sketch.png'); m, N, L, b = mat('paper'); t = N.new('ShaderNodeTexImage'); t.image = im; L.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .9; box(-1.5, 1.5, -1, 1.5, -.05, 0, WOOD, Matrix(), 0); bpy.ops.mesh.primitive_plane_add(size=1, location=(0, .1, .002), rotation=(0, 0, .22)); o = bpy.context.object; o.scale = (.42, .30, 1); o.data.materials.append(m)
        bpy.ops.mesh.primitive_cylinder_add(radius=.0045, depth=.17, vertices=6, location=(.13, .02, .008), rotation=(1.57, 0, .9)); bpy.context.object.data.materials.append(plain('pencil', (.55, .20, .05), .4)); put('ceramic_pot', (-.27, .33, 0), .12, 0); lamp((-.35, .35, .42), Matrix(), 1, 5, .05); DUSK(.5); cam((.10, -.30, .36), (0, .1, 0), 45, 420, 420, level=False)
build()
# ---------------------------------------------------------------- which lamps are on
want = 0 if SHOT.endswith('_off') else int(SHOT[-1]) if SHOT.startswith('cta') and SHOT[-1].isdigit() else None
for room, l, w, e, es in LAMPS:
    on = want is None or room == want; l.energy = w * (1.7 if NIGHT else 2.1) if on else 0
    if e: e.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = es if on else 0
if want: S.world = None; [setattr(o.data, 'energy', 0) for o in S.objects if o.type == 'LIGHT' and o.data.type == 'SUN']
S.render.engine = 'CYCLES'; C = S.cycles; C.samples = SPP; C.use_adaptive_sampling = True; C.adaptive_threshold = .02; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 7; C.diffuse_bounces = 4; C.transparent_max_bounces = 24; C.sample_clamp_indirect = 6; C.caustics_reflective = C.caustics_refractive = False
S.render.resolution_percentage = int(100 * SC); S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = float(os.environ.get('EV', 0)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA' if S.render.film_transparent else 'RGB'; S.render.filepath = os.path.abspath(OUT); S.render.use_persistent_data = False
bpy.ops.render.render(write_still=True)
