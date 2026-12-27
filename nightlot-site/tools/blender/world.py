"""The lot at dusk: road, verge, asphalt, building, wood, lamps and parked cars. Metres; x right, y away from the road."""
import bpy, math, random, os
from mathutils import Vector, noise
S='/tmp/claude-0/s/394849311271/scratchpad/'; HERE=S+'nl/'; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
def img(p,non=False):
    i=bpy.data.images.load(p,check_existing=True)
    if non: i.colorspace_settings.name='Non-Color'
    return i
def mat(n,c=(.5,.5,.5),r=.5,metal=0,coat=0,emit=None,es=1):
    m=bpy.data.materials.get(n)
    if m: return m
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m
def mesh(n,v,f,m,smooth=False,uv=None):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m)
    if uv: l=me.uv_layers.new(); [setattr(l.data[i],'uv',uv[me.loops[i].vertex_index]) for i in range(len(me.loops))]
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(n,me); col.objects.link(o); return o
def box(x0,x1,y0,y1,z0,z1,m,n='box'): 
    v=[(x,y,z) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)]; return mesh(n,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
def cyl(p,q,r,m,k=10):
    p,q=Vector(p),Vector(q); d=(q-p).normalized(); a=d.orthogonal().normalized(); b=d.cross(a); v=[tuple(c+(a*math.cos(t)+b*math.sin(t))*r) for c in (p,q) for t in [i*2*math.pi/k for i in range(k)]]; return mesh('cyl',v,[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]+[tuple(range(k,2*k))],m,True)
def text(s,x,y,z,h,m,w=800,align='LEFT',rot=(math.pi/2,0,0)):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=bpy.data.fonts.load(HERE+f'mont{w}.ttf',check_existing=True); c.size=h/.7; c.extrude=.05; c.align_x=align; c.space_character=.96; c.materials.append(m); o=bpy.data.objects.new('t',c); o.location=(x,y,z); o.rotation_euler=rot; col.objects.link(o); bpy.context.view_layer.update(); return o
# ---- ground
def tiled(name,tex,scale,tint=(1,1,1),wet=0,strength=1.):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,)*3; L.new(g.outputs['Position'],mp.inputs[0]); T=lambda k,non: (lambda t:(setattr(t,'image',img(HERE+f'tex/{tex}_{k}_2k.jpg',non)),L.new(mp.outputs[0],t.inputs[0]),t)[2])(N.new('ShaderNodeTexImage'))
    d,ro,no=T('diff',0),T('rough',1),T('nor_gl',1); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); L.new(d.outputs[0],x.inputs[6])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.16; nz.inputs['Detail'].default_value=7; L.new(g.outputs['Position'],nz.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.44; r.inputs[2].default_value=.64; L.new(nz.outputs[0],r.inputs[0])
    h=N.new('ShaderNodeHueSaturation'); L.new(x.outputs[2],h.inputs['Color']); v=N.new('ShaderNodeMapRange'); v.inputs[3].default_value=.62 if wet else .8; v.inputs[4].default_value=1.2; L.new(nz.outputs[0],v.inputs[0]); L.new(v.outputs[0],h.inputs['Value']); L.new(h.outputs[0],b.inputs['Base Color'])
    q=N.new('ShaderNodeMix'); L.new(r.outputs[0],q.inputs[0]); q.inputs[2].default_value=.16-.04+.55*(1-wet); L.new(ro.outputs[0],q.inputs[3]); L.new(q.outputs[0],b.inputs['Roughness']); nm=N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=strength; L.new(no.outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs['Normal']); return m
asph=tiled('asph','asphalt_02',3.2,(.50,.48,.47),1.,.8); road=tiled('road','asphalt_02',4.1,(.34,.35,.38),.6,.5); grass=tiled('grass','leafy_grass',3.4,(.66,1.25,.40),0,1)
mesh('lot',[(-120,-14,0),(140,-14,0),(140,90,0),(-120,90,0)],[(0,1,2,3)],asph)
mesh('road',[(-160,-60,-.12),(160,-60,-.12),(160,-14,-.12),(-160,-14,-.12)],[(0,1,2,3)],road)
def patch(pts,m,z=.05): return mesh('patch',[(x,y,z) for x,y in pts]+[(x,y,-.12) for x,y in pts],[tuple(range(len(pts)))]+[(i,i+len(pts),(i+1)%len(pts)+len(pts),(i+1)%len(pts)) for i in range(len(pts))],m)
verge=[(-120,-16.5),(16,-16.5),(19.5,-15.6),(21.2,-13.2),(20.5,-10.4),(17,-8.4),(8,-7.2),(-6,-6.4),(-20,-7.4),(-120,-8)]
patch(verge,grass); kerb=mat('kerb',(.36,.35,.33),.8)
for i in range(1,6): a,b=verge[i],verge[i+1]; d=Vector((b[0]-a[0],b[1]-a[1],0)).normalized(); n=Vector((d.y,-d.x,0))*.2; mesh('k',[(a[0],a[1],.09),(b[0],b[1],.09),(b[0]+n.x,b[1]+n.y,.09),(a[0]+n.x,a[1]+n.y,.09),(b[0]+n.x,b[1]+n.y,-.12),(a[0]+n.x,a[1]+n.y,-.12)],[(0,1,2,3),(3,2,4,5)],kerb)
line=mat('line',(.75,.74,.68),.6); yel=mat('yel',(.62,.40,.06),.6)
for x in range(-120,130,9): 
    for y in (-21.2,-33.2): box(x,x+3,y,y+.13,-.12,-.112,line)
for y in (-26.9,-27.3): box(-160,160,y,y+.12,-.12,-.112,yel)
box(-160,160,-17.6,-17.45,-.12,-.112,line)
# passing traffic, drawn as light
rng=random.Random(8)
for i in range(26):
    red=i%5<3; y=rng.uniform(-25.8,-18.6) if red else rng.uniform(-38,-28.5); x=rng.uniform(-90,30); l=rng.uniform(14,60); z=rng.uniform(.5,.95); c=(1,.05,.03) if red else (1,.86,.62); box(x,x+l,y,y+.035,z,z+.03,mat('tr%d%d'%(red,i%3),c,1,emit=c,es=(1.6,3,5)[i%3]),'trail')
# ---- building
wall=mat('wall',(.72,.71,.68),.85); dark=mat('dark',(.012,.014,.018),.35); trim=mat('trim',(.05,.055,.065),.5); glass=mat('gl',(.02,.025,.03),.05); room=mat('room',(.9,.6,.3),1,emit=(1,.42,.10),es=.9); white=mat('signw',(1,1,1),1,emit=(1,.97,.92),es=4.5); blue=mat('signb',(.05,.2,1),1,emit=(.05,.22,1),es=5.5); panel=mat('panel',(.012,.03,.09),.4)
def block(x0,x1,y0,y1,h,doors=(),wins=(),door=None):
    box(x0,x1,y0,y1,0,h,wall); box(x0-.12,x1+.12,y0-.14,y1,h,h+.28,trim); box(x0,x1,y0-.03,y0,0,.5,mat('base',(.3,.3,.3),.8))
    for a,b in doors: box(a,b,y0-.05,y0+.02,0,3.4,dark); box(a-.12,a,y0-.09,y0,0,3.55,trim); box(b,b+.12,y0-.09,y0,0,3.55,trim); box(a-.12,b+.12,y0-.09,y0,3.4,3.55,trim)
    for a,b,lit in wins: box(a,b,y0-.05,y0+.02,1.0,2.5,room if lit else glass); box(a-.07,b+.07,y0-.08,y0-.04,2.5,2.58,trim); box(a-.07,b+.07,y0-.1,y0-.04,.92,1.0,trim); m=(a+b)/2; box(m-.03,m+.03,y0-.08,y0-.04,1,2.5,trim)
    if door: a,b=door; box(a,b,y0-.05,y0+.02,.05,2.4,room); box(a-.08,a,y0-.1,y0,0,2.5,trim); box(b,b+.08,y0-.1,y0,0,2.5,trim); box((a+b)/2-.04,(a+b)/2+.04,y0-.1,y0,0,2.4,trim); box(a-.08,b+.08,y0-.1,y0,2.4,2.5,trim); box(a-.6,b+.6,y0-1.1,y0,2.75,2.87,trim)
block(-24,-7,27,38,5.2,doors=((-13.8,-10.2),(-18.4,-14.8)),wins=((-23,-20.6,1),(-9.4,-7.7,0)))
block(-6.4,9,24.5,38,5.4,wins=((-5,-2.6,1),(5.8,8.2,1)),door=(.2,2.6)); block(9.2,17.5,26,36,3.9,wins=((10.2,12.4,1),(14.4,16.6,0)))
def sign(x,y,z,h,board=False):
    a=text('NIGHT',x,y,z,h,white); w=a.dimensions.x; b=text('LOT',x+w+h*.16,y,z,h,blue,500)
    if board: box(x-h*.45,x+w+b.dimensions.x+h*.7,y+.06,y+.2,z-h*.45,z+h*1.45,panel)
sign(-21.6,26.8,4.02,.95); sign(-3.6,24.25,3.75,1.05,True)
for x,y in ((-22,26.9),(-16,26.9),(-9,26.9),(-5.6,24.4),(8.2,24.4),(13,25.9)): l=bpy.data.lights.new('w','SPOT'); l.energy=2600; l.color=(1,.66,.32); l.spot_size=2.2; l.spot_blend=1; l.shadow_soft_size=.3; o=bpy.data.objects.new('w',l); o.location=(x,y-1.1,4.9); o.rotation_euler=(-.35,0,0); col.objects.link(o)
# ---- lamps, poles and wires
head=mat('head',(1,.8,.5),1,emit=(1,.44,.09),es=11)
def lamp(x,y,h=9.5,two=True,e=8200):
    cyl((x,y,0),(x,y,h),.09,trim); cyl((x,y,0),(x,y,.7),.24,kerb)
    for s in ((-1,1) if two else (1,)): box(min(x,x+s*1.5),max(x,x+s*1.5),y-.05,y+.05,h-.06,h,trim); box(x+s*1.3-.38,x+s*1.3+.38,y-.17,y+.17,h-.05,h+.1,trim); box(x+s*1.3-.32,x+s*1.3+.32,y-.13,y+.13,h-.09,h-.052,head)
    l=bpy.data.lights.new('l','SPOT'); l.energy=e; l.color=(1,.66,.32); l.spot_size=2.5; l.spot_blend=.8; l.shadow_soft_size=.5; o=bpy.data.objects.new('l',l); o.location=(x,y,h-.2); col.objects.link(o)
for a in ((-15,-4.6,7.6),(-30,9,7.2),(25,6,7.6),(33,24,7.6),(-15.4,18,7.2,True,6800),(13,-4,7.2,True,3800),(14,15,7.2,True,3000)): lamp(*a)
def pole(x,y,h=12.5): cyl((x,y,0),(x,y,h),.15,mat('pole',(.09,.065,.045),.9)); [box(x-1.3,x+1.3,y-.06,y+.06,z,z+.12,mat('pole')) for z in (h-.7,h-1.9)]
P=[(-60,40.5),(-30,41.5),(4,41),(38,42),(74,41)]
for p in P: pole(*p)
wire=mat('wire',(.01,.01,.012),.6)
for (x0,y0),(x1,y1) in zip(P,P[1:]):
    for dx in (-1.2,0,1.2):
        for z in (11.95,10.75):
            q=None
            for i in range(13): k=i/12; r=(x0+(x1-x0)*k+dx,y0+(y1-y0)*k,z-1.1*4*k*(1-k)); (q and cyl(q,r,.018,wire,4)); q=r
# ---- neighbours on the left, as in a real street
box(-64,-40,30,46,0,5.5,mat('shop',(.34,.10,.07),.8)); box(-64.3,-39.7,29.6,46,5.5,6.5,mat('teal',(.05,.24,.19),.5)); [box(x,x+4,29.9,30.02,.6,3.4,room) for x in (-62,-56,-50,-45)]
box(-38,-31,20,20.3,3.2,6.6,mat('bill',(.8,.3,.08),1,emit=(1,.25,.03),es=.55)); cyl((-36.8,20.4,0),(-36.8,20.4,4),.13,trim); cyl((-32.2,20.4,0),(-32.2,20.4,4),.13,trim); text('FRESH',-37.2,19.95,5.2,.8,mat('bt',(1,.9,.7),1,emit=(1,.8,.5),es=1.1)); text('PIZZA',-37.2,19.95,3.8,.95,mat('bt'))
# ---- the wood: rows of cut-out trees from a CC0 panorama, darker with distance
def wood(cx,cy,R,a0,a1,h,z,val,flip=False,warm=0):
    m=bpy.data.materials.new('wood'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); t=N.new('ShaderNodeBsdfTransparent'); x=N.new('ShaderNodeMixShader'); i=N.new('ShaderNodeTexImage'); i.image=img(S+'hs/trees.png'); i.extension='EXTEND'; c=N.new('ShaderNodeMix'); c.data_type='RGBA'; c.blend_type='MULTIPLY'; c.inputs[0].default_value=1; c.inputs[7].default_value=(val*.92,val*.95,val*1.25,1); L.new(i.outputs[0],c.inputs[6]); L.new(c.outputs[2],e.inputs[0]); L.new(i.outputs[1],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(e.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0])
    v=[];f=[];uv=[];n=70
    for k in range(n+1): q=k/n; a=math.radians(a0+(a1-a0)*q); p=(cx+R*math.sin(a),cy+R*math.cos(a)); u=1-q if flip else q; c=min(1,q*2.6+.30,(1-q)*3+.35); v+=[(*p,z),(*p,z+h*c)]; uv+=[(u,0),(u,1)]
    f=[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)]; w=mesh('wood',v,f,m,uv=uv); w.visible_shadow=False; w.visible_diffuse=False; return w
wood(0,-10,58,-52,95,25,-2,.19); wood(0,0,44,72,128,17,-1,.10,True); wood(8,-20,82,-32,110,40,-2,.075,True); wood(-30,-10,96,-88,20,19,-3,.05,True); wood(0,0,120,95,268,26,-3,.045)
# ---- sky
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; g=N.new('ShaderNodeTexCoord'); X=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'],X.inputs[0]); el=N.new('ShaderNodeValToRGB'); L.new(X.outputs[2],el.inputs[0]); R=el.color_ramp
def ramp(R,s):
    while len(R.elements)>len(s): R.elements.remove(R.elements[-1])
    while len(R.elements)<len(s): R.elements.new(.5)
    for e,(p,c) in zip(R.elements,s): e.position=p; e.color=(*c,1)
ramp(R,[(0,(.42,.33,.36)),(.035,(.22,.25,.40)),(.09,(.075,.17,.40)),(.28,(.022,.085,.29)),(1,(.006,.026,.12))])
wr=N.new('ShaderNodeValToRGB'); L.new(X.outputs[2],wr.inputs[0]); ramp(wr.color_ramp,[(0,(1.0,.27,.04)),(.045,(.98,.36,.12)),(.105,(.52,.30,.31)),(.19,(.07,.15,.36))])
dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; dt.inputs[1].default_value=Vector((-.86,.5,0)).normalized(); L.new(g.outputs['Generated'],dt.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=.0; mr.inputs[2].default_value=.95; L.new(dt.outputs['Value'],mr.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(mr.outputs[0],mx.inputs[0]); L.new(el.outputs[0],mx.inputs[6]); L.new(wr.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],N['Background'].inputs[0]); N['Background'].inputs[1].default_value=.9
# ---- parked cars (CC0 models, made glossy)
FLEET={}
def fleet(n):
    if n in FLEET: return FLEET[n]
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=S+f'cars/raw/{n}.glb'); new=[o for o in bpy.data.objects if o not in b]; o=next(o for o in new if o.type=='MESH'); me=o.data; me.transform(o.matrix_world); 
    for q in new: bpy.data.objects.remove(q)
    lo=[min(v.co[i] for v in me.vertices) for i in range(3)]; hi=[max(v.co[i] for v in me.vertices) for i in range(3)]; k=2.58
    for v in me.vertices: v.co=((v.co.x-(lo[0]+hi[0])/2)*k,(v.co.y-(lo[1]+hi[1])/2)*k,(v.co.z-lo[2])*k)
    for m in me.materials: b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.05; b.inputs['Coat IOR'].default_value=1.6
    FLEET[n]=me; return me
LIGHT={}
def light(n):   # the same model again in white
    if n in LIGHT: return LIGHT[n]
    me=fleet(n).copy()
    for i,m in enumerate(list(me.materials)):
        m=m.copy(); me.materials[i]=m; T=m.node_tree; b=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED'); l=b.inputs['Base Color'].links
        if l: h=T.nodes.new('ShaderNodeRGBCurve'); src=l[0].from_socket; c=h.mapping.curves[3]; c.points.new(.10,.05); c.points.new(.26,.62); h.mapping.update(); g=T.nodes.new('ShaderNodeHueSaturation'); g.inputs['Saturation'].default_value=.35; T.links.new(src,h.inputs[1]); T.links.new(h.outputs[0],g.inputs['Color']); T.links.new(g.outputs[0],b.inputs['Base Color'])
    LIGHT[n]=me; return me
def park(n,x,y,deg,z=0): o=bpy.data.objects.new('car',light(n) if n in('silver-crossover-suv','gray-crossover-suv','gray-station-wagon') and r2.random()<.8 else fleet(n)); o.location=(x,y,z); o.rotation_euler=(0,0,math.radians(deg)); col.objects.link(o); return o
KIND=['silver-crossover-suv','gray-crossover-suv','silver-crossover-suv','gray-station-wagon','white-suv' if os.path.exists(S+'cars/raw/white-suv.glb') else 'silver-crossover-suv','black-suv','silver-crossover-suv','black-sedan-car','champagne-luxury-sedan','navy-blue-luxury-sedan','four-door-fastback-sedan','gray-crossover-suv','black-coupe-suv','luxury-station-wagon','compact-suv','gray-station-wagon','gold-suv','red-crossover-suv','blue-crossover-suv','black-electric-suv']
r2=random.Random(12)
def row(x0,y0,x1,y1,step,deg,z=0,skip=()):
    d=Vector((x1-x0,y1-y0)); n=int(d.length/step)
    for i in range(n+1):
        if i in skip: continue
        p=Vector((x0,y0))+d*(i/n); park(r2.choice(KIND),p.x+r2.uniform(-.1,.1),p.y+r2.uniform(-.2,.2),deg+r2.uniform(-2,2),z)
def cars():
    row(-62,-11.5,-2,-11.6,3.05,-28,.05); row(-58,-3.5,-19,-3.2,3.0,-28)          # along the road
    for a in (('silver-crossover-suv',3.2,-12.4,-20),('four-door-fastback-sedan',7.0,-12.8,-8),('luxury-station-wagon',10.6,-12.9,14),('black-sedan-car',14.0,-12.3,30),('black-suv',16.8,-9.9,58),('champagne-luxury-sedan',2.4,-8.8,200)): park(*a,z=.05)
    row(19.5,20.5,50,20.5,2.95,4); row(22,30.5,52,30.5,2.95,4); row(-40,21,-24,21,2.95,0); row(-24.5,19.5,-13.2,19.5,2.75,14); row(-.8,17.5,12,17.5,2.75,-12); row(-25,2,-25,15,2.8,62); row(9.5,1.5,10.5,13,2.8,-70)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.sensor_width=36
def aim(p,t,lens): co.location=p; co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.lens=lens
def render(path,w=1440,h=900,spp=48,threads=4):
    sc.render.engine='CYCLES'; c=sc.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=4; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.caustics_reflective=c.caustics_refractive=False; sc.render.use_persistent_data=True
    sc.render.resolution_x,sc.render.resolution_y=w,h; sc.render.threads_mode='FIXED'; sc.render.threads=threads; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=EXPO; sc.render.image_settings.file_format='PNG'; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
EXPO=1.15
