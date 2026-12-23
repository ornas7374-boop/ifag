import bpy,math,random,os,sys
from mathutils import Vector,Matrix
random.seed(4); D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
WARM=(1,.66,.27)
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
M={}
def mat(n,c=(.8,.8,.8),r=.5,tex=None,s=1.0,rot=(0,0,0),tint=None,bump=.3,spec=.5,metal=0,emit=None,es=0,trans=0,rmul=1,sheen=0,sat=1,val=1,flat=0,fc=(.5,.5,.5)):
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Transmission Weight'].default_value=trans
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    if tex:
        g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/s,)*3; mp.inputs['Rotation'].default_value=rot; L.new(g.outputs['Position'],mp.inputs[0])
        def T(k,nc):
            p=f'{D}/t/{tex}_{k}.jpg'
            if not os.path.exists(p): return None
            t=N.new('ShaderNodeTexImage'); t.image=img(p,nc); t.projection='BOX'; t.projection_blend=.05; L.new(mp.outputs[0],t.inputs[0]); return t
        d=T('d',False); o=d.outputs[0]; h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; L.new(o,h.inputs['Color']); o=h.outputs[0]
        if flat: x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[0].default_value=flat; L.new(o,x.inputs[6]); x.inputs[7].default_value=(*fc,1); o=x.outputs[2]
        if tint: x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L.new(o,x.inputs[6]); x.inputs[7].default_value=(*tint,1); o=x.outputs[2]
        L.new(o,b.inputs['Base Color']); t=T('r',True)
        if t: q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=rmul; L.new(t.outputs[0],q.inputs[0]); L.new(q.outputs[0],b.inputs['Roughness'])
        if bump: q=N.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bump; q.inputs['Distance'].default_value=.004; L.new(d.outputs[0],q.inputs['Height']); L.new(q.outputs[0],b.inputs['Normal'])
    M[n]=m; return m
P=math.pi
plaster=mat('plaster',tex='beige_wall_001',s=3,tint=(.90,.82,.70),sat=.5,val=1.15,bump=.12); ceil=mat('ceil',(.60,.47,.31),.8); white=mat('white',(.86,.81,.74),.75)
walnut=mat('walnut',tex='oak_veneer_01',s=2.0,rot=(0,P/2,0),bump=.04,rmul=.75,tint=(.46,.33,.225),sat=.7,val=1.05,flat=.45,fc=(.60,.50,.40)); walnutH=mat('walnutH',tex='oak_veneer_01',s=2.0,bump=.04,rmul=.75,tint=(.46,.33,.225),sat=.7,val=1.05,flat=.45,fc=(.60,.50,.40))
oak=mat('oak',tex='oak_veneer_01',s=1.6,tint=(1,.86,.70),bump=.05); floorW=mat('floorW',tex='laminate_floor_02',s=2.4,rot=(0,0,P/2),bump=.08,rmul=.5,tint=(.80,.60,.36),val=1.2)
floorS=mat('floorS',tex='concrete_floor_02',s=5,tint=(.92,.74,.52),sat=.5,val=1.2,bump=.03,rmul=.45,flat=.75,fc=(.55,.47,.37)); deck=mat('deck',tex='granite_tile_03',s=2.4,tint=(1,.90,.80),sat=.3,val=1.7,bump=.05,flat=.65,fc=(.62,.56,.50))
linen=mat('linen',tex='rough_linen',s=.45,sat=.5,val=1.2,tint=(1,.92,.80),bump=.35,sheen=.3); linenD=mat('linenD',tex='rough_linen',s=.45,flat=.6,fc=(.55,.46,.36),sat=.3,tint=(.75,.62,.48),val=1.1,bump=.3); rug=mat('rug',tex='hessian_230',s=.7,sat=.7,val=1.1,tint=(1,.9,.78),bump=.8); duvet=mat('duvet',tex='rough_linen',s=.8,sat=.4,val=1.3,tint=(1,.90,.76),bump=.2)
black=mat('black',(.012,.012,.014),.35); blackS=mat('blackS',(.015,.014,.014),.75,sheen=.2); dark=mat('dark',(.02,.018,.017),.12); oven=mat('oven',(.008,.008,.01),.06); steel=mat('steel',(.6,.6,.6),.25,metal=1); stone=mat('stone',tex='marble_01',s=2,sat=.3,val=1.15,bump=0,rmul=.5)
bronze=mat('bronze',(.30,.17,.09),.3,metal=1); curtain=mat('curtain',(.17,.095,.065),.85,sheen=.3); potM=mat('potM',tex='granular_concrete',s=1,tint=(1,.90,.78),val=1.4,sat=.5)
def emis(n,c,s):
    m=mat(n,(0,0,0),1,emit=c,es=s); m.cycles.emission_sampling='NONE'; return m
led=emis('led',(1,.58,.20),7); bulb=emis('bulb',(1,.55,.2),22); shade=emis('shade',(1,.66,.30),2.6); fire=emis('fire',(1,.32,.06),9)
glass=bpy.data.materials.new('glass'); glass.use_nodes=True; N=glass.node_tree.nodes; L=glass.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); mx=N.new('ShaderNodeMixShader'); t=N.new('ShaderNodeBsdfTransparent'); g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=0.0; f=N.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.5; bk=N.new('ShaderNodeNewGeometry'); mu=N.new('ShaderNodeMath'); mu.operation='SUBTRACT'; mu.inputs[0].default_value=1; ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; L.new(bk.outputs['Backfacing'],mu.inputs[1]); L.new(mu.outputs[0],ml.inputs[0]); L.new(f.outputs[0],ml.inputs[1]); L.new(ml.outputs[0],mx.inputs[0]); L.new(t.outputs[0],mx.inputs[1]); L.new(g.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); t.inputs[0].default_value=(.93,.95,.95,1)
def water(n,deep,bs,sc_):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*deep,1); b.inputs['Roughness'].default_value=.02; b.inputs['IOR'].default_value=1.36
    g=N.new('ShaderNodeNewGeometry'); z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=sc_; z.inputs['Detail'].default_value=3; L.new(g.outputs['Position'],z.inputs['Vector']); q=N.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bs; q.inputs['Distance'].default_value=.05; L.new(z.outputs[0],q.inputs['Height']); L.new(q.outputs[0],b.inputs['Normal']); return m
poolM=water('pool',(.012,.075,.095),.05,1.2); seaM=bpy.data.materials.new('sea'); seaM.use_nodes=True; N=seaM.node_tree.nodes; L=seaM.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); g=N.new('ShaderNodeNewGeometry'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sx.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=100; mr.inputs[2].default_value=1500; q=N.new('ShaderNodeMath'); q.operation='POWER'; q.inputs[1].default_value=.42; L.new(sx.outputs[1],mr.inputs[0]); L.new(mr.outputs[0],q.inputs[0]); r_=N.new('ShaderNodeValToRGB'); L.new(q.outputs[0],r_.inputs[0]); e=r_.color_ramp.elements; e[0].color=(.060,.074,.110,1); e[1].color=(.19,.19,.245,1); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.012,.05,1); L.new(g.outputs['Position'],mp.inputs[0]); z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; z.inputs['Detail'].default_value=7; L.new(mp.outputs[0],z.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='SOFT_LIGHT'; mx.inputs[0].default_value=.55; L.new(r_.outputs[0],mx.inputs[6]); L.new(z.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],em.inputs[0]); em.inputs[1].default_value=1.25; L.new(em.outputs[0],o.inputs[0]); seaM.cycles.emission_sampling='NONE'

ZO=0
def mesh(n,v,f,m,smooth=False):
    if ZO: v=[(a,b,c+ZO) for a,b,c in v]
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m); ob=bpy.data.objects.new(n,me); col.objects.link(ob)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return ob
def box(x0,x1,y0,y1,z0,z1,m,bev=.004,n='b'):
    v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; ob=mesh(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if bev: b=ob.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return ob
def cushion(cx,cy,cz,w,d,h,m,rot=(0,0,0),r=.07,puff=.0):
    bpy.ops.mesh.primitive_cube_add(size=1); ob=bpy.context.object; ob.data.materials.append(m); me=ob.data
    import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.subdivide_edges(b,edges=b.edges,cuts=9,use_grid_fill=True)
    sd=random.random()*50
    from mathutils import noise
    for v in b.verts:
        x,y,z=v.co*2; e=(1-x*x)*(1-y*y) if puff else 1
        q=Vector((x*w/2,y*d/2,z*h/2))
        # rounded box
        c=Vector([max(-a+r,min(a-r,k)) for a,k in zip((w/2,d/2,h/2),q)]) if min(w,d,h)>2*r else q
        dl=q-c
        if dl.length>1e-6: q=c+dl.normalized()*min(r,dl.length)
        if puff: q.z=z*h/2*(.18+.82*max(0,e)**.42)*(1.0); k=1-.10*(1-abs(x)**2)*abs(y)**6; k2=1-.10*(1-abs(y)**2)*abs(x)**6; q.x*=k2; q.y*=k
        else: q.z+=.014*(1-x*x)*(1-y*y)*(1 if z>0 else 0)
        nn=noise.noise(Vector((q.x*5+sd,q.y*5,q.z*5)))*.010; q+=Vector((nn,nn*.6,nn)); v.co=q
    b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); s=ob.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1; ob.location=(cx,cy,cz); ob.rotation_euler=rot; return ob
def lathe(prof,m,loc,seg=48):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*P*i/seg; v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof]
    for i in range(seg):
        for j in range(n-1): a=i*n+j; b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1))
    ob=mesh('l',v,f,m,True); ob.location=loc; return ob
def area(x,y,z,sx,sy,p,c=WARM,rot=(0,0,0),spread=P):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=p; l.color=c; l.spread=spread; ob=bpy.data.objects.new('a',l); ob.location=(x,y,z); ob.rotation_euler=rot; col.objects.link(ob); ob.visible_camera=False; ob.visible_glossy=False; return ob
def slot(x,y,lx,ly,p=26,z=2.75):
    box(x-lx/2,x+lx/2,y-ly/2,y+ly/2,z-.006,z+.01,black,0); n=3
    for i in range(n):
        k=(i+.5)/n-.5; b=box(x+k*lx*.9-.018,x+k*lx*.9+.018,y+k*ly*.9-.018,y+k*ly*.9+.018,z-.009,z-.005,emis('spot',(1,.72,.42),5),0)
    area(x,y,z-.03,max(lx,.12),max(ly,.12),p,spread=1.75)
def ledline(x0,x1,y0,y1,z0,z1): box(x0,x1,y0,y1,z0,z1,led,0,'led')
LIB={}
def put(name,x,y,z=0,rz=0,h=None,s=1,only=None):
    if name not in LIB:
        b4=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}/m/{name}/{name}.gltf'); new=[o for o in bpy.data.objects if o not in b4]; bpy.context.view_layer.update()
        ms=[o for o in new if o.type=='MESH']; pts=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box]; lo=Vector([min(p[i] for p in pts) for i in range(3)]); hi=Vector([max(p[i] for p in pts) for i in range(3)])
        LIB[name]=([(o.data,o.matrix_world.copy(),o.name) for o in ms],lo,hi)
        for o in new: bpy.data.objects.remove(o)
    ms,lo,hi=LIB[name]
    if only:
        ms=[q for q in ms if any(x in q[2] for x in only.split(','))]; assert ms,only; pts=[mw@v.co for d,mw,n in ms for v in list(d.vertices)[::7]]; lo=Vector([min(p[i] for p in pts) for i in range(3)]); hi=Vector([max(p[i] for p in pts) for i in range(3)])
    k=(h/(hi.z-lo.z) if h else 1)*s; c=(lo+hi)/2; T=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-c.x,-c.y,-lo.z))
    for d,mw,n in ms:
        o=bpy.data.objects.new(name,d); o.matrix_world=T@mw; col.objects.link(o)
def frame(x0,x1,y,z1=2.7,t=.06,g=True):
    box(x0,x0+t,y-.04,y+.04,0,z1,black); box(x1-t,x1,y-.04,y+.04,0,z1,black); box(x0,x1,y-.04,y+.04,z1-t,z1,black); box(x0,x1,y-.04,y+.04,0,.05,black)
    if g: box(x0+t,x1-t,y-.004,y+.004,.05,z1-t,glass,0)
def frameY(x,y0,y1,z1=2.7,t=.06,g=True):
    box(x-.04,x+.04,y0,y0+t,0,z1,black); box(x-.04,x+.04,y1-t,y1,0,z1,black); box(x-.04,x+.04,y0,y1,z1-t,z1,black); box(x-.04,x+.04,y0,y1,0,.05,black)
    if g: box(x-.004,x+.004,y0+t,y1-t,.05,z1-t,glass,0)
def drape(x0,x1,y,z1,m,amp=.05,fr=11,axis='x',z0=.02):
    n=int(abs(x1-x0)*60); v=[]; f=[]
    for i in range(n+1):
        a=x0+(x1-x0)*i/n; q=y+amp*math.sin(a*fr*2)+amp*.4*math.sin(a*fr*5.1+1)
        for z in (z0,z1): v.append((a,q+(.015*math.sin(a*9) if z==z0 else 0),z) if axis=='x' else (q,a,z))
    for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    return mesh('d',v,f,m,True)

def shell(x,y,rz,k=1):
    n,mm=16,12; v=[]; f=[]; prof=[(-.24,.44),(-.20,.455),(-.05,.44),(.10,.435),(.19,.47),(.235,.56),(.265,.68),(.285,.80)]
    def at_(t):
        q=t*(len(prof)-1); i=min(int(q),len(prof)-2); u=q-i; return prof[i][0]*(1-u)+prof[i+1][0]*u,prof[i][1]*(1-u)+prof[i+1][1]*u
    for i in range(n+1):
        t=i/n; yy,zz=at_(t); w=.25-.05*abs(t-.55)*2
        for j in range(mm+1):
            u=2*j/mm-1; v.append((u*w,yy-(.09*abs(u)**2.5 if t>.55 else 0),zz+.16*abs(u)**3*math.sin(P*min(1,t*1.05))**.6))
    for i in range(n):
        for j in range(mm): q=i*(mm+1)+j; f.append((q,q+1,q+mm+2,q+mm+1))
    o=mesh('sh',v,f,linen,True); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.022; o.location=(x,y,0); o.rotation_euler=(0,0,rz); o.scale=(k,)*3
    for a in (-1,1):
        for b in (-1,1):
            c=Vector((a*.2,b*.19,0)); c.rotate(Matrix.Rotation(rz,3,'Z')); lathe([(0,0),(.013,0),(.018,.43*k),(0,.43*k)],oak,(x+c.x*k,y+c.y*k,0),10)
def yucca(x,y,z,n=46,L=.62):
    m=mat('yucca',(.028,.045,.022),.5); v=[]; f=[]
    for i in range(n):
        a=i*2.4; e=1.35-1.15*(i/n); l=L*random.uniform(.8,1.1); d=Vector((math.cos(a),math.sin(a),0)); q=Vector((-math.sin(a),math.cos(a),0)); b=len(v)
        for k in range(5):
            t=k/4; p=Vector((x,y,z))+d*l*t*math.cos(e*(1-.35*t))+Vector((0,0,l*(t*math.sin(e)-.30*t*t))); w=.024*(1-t)**.6+.001; v+=[p-q*w,p+q*w]
        f+=[(b+2*k,b+2*k+1,b+2*k+3,b+2*k+2) for k in range(4)]
    mesh('yu',v,f,m)
# ---------- outside, front
box(-14,2.75,-20,-2.0,-1.6,-.10,mat('tile',(.05,.16,.17),.3),0); w=box(-14,2.75,-20,-2.0,-.2,-.06,poolM,0)
box(-16,12,-2.0,0,-.3,0,deck,.01); box(2.75,14,-20,-2.0,-.3,0,deck,.01)
for i in range(5): box(-1.2,.9,-9.6+i*.42,-9.35+i*.42,-.5-i*.1,-.42-i*.1,deck,0)
for x,y,r in ((3.7,-1.75,-.15),(5.2,-3.2,-.15)):
    box(x-.0,x+1.9,y-.4,y+.4,.05,.18,white); cushion(x+.62,y,.27,1.2,.78,.16,linen); cushion(x+1.5,y,.44,.85,.78,.15,linen,(0,-.55,0))
lathe([(0,.0),(.16,0),(.25,.2),(.27,.42),(.25,.44),(.22,.40),(0,.38)],potM,(6.1,-1.6,0))
for i in range(16): put('shrub_02',4.6+i*.36,-.45+.3*math.sin(i*2),0,i*1.3,h=.75+.2*math.sin(i*3),only='02_'+'abcd'[i%4])
def pot(x,y,r,h): lathe([(0,0),(r*.72,0),(r*.98,h*.35),(r,h*.65),(r*.86,h),(r*.78,h),(r*.80,h*.88),(0,h*.86)],potM,(x,y,0))
pot(-4.4,-.65,.42,.80); pot(-3.75,-1.0,.27,.46); pot(-3.05,-.6,.42,.76); put('pachira_aquatica_01',-3.05,-.6,.6,0,h=1.7,only='bark_c,leaves_c'); put('potted_plant_02',-4.4,-.65,.62,1,h=.7,only='leaves'); put('calathea_orbifolia_01',-3.75,-1.0,.3,0,h=.45,only='_01_b')
# facade ground
box(-5.2,-1.75,-.02,.35,0,2.86,plaster); [frame(-9.0+i*1.27,-9.0+(i+1)*1.27,.1,2.86) for i in range(3)]; box(-9.2,-5.2,2.6,2.7,0,2.86,curtain,0); drape(-9,-5.3,.9,2.8,mat('sheer',(.5,.42,.34),.9),.06,8)
[frame(3.35+i*1.42,3.35+(i+1)*1.42,.1,2.86) for i in range(2)]; box(6.2,6.4,-.1,.3,0,2.86,plaster); box(3.4,6.4,5.4,5.5,0,2.86,walnut,0); area(5,2.6,2.7,1.5,1.5,16)
# slab, upper floor, roof
box(-16,6.6,-1.25,.42,2.86,3.62,plaster,.01); box(-16,6.6,.42,66,3.08,3.62,plaster,.01); box(-16,6.6,.6,16,6.7,7.1,plaster,.01); box(-16,7.3,-1.0,16,7.0,7.5,plaster,.01)
ZO=3.62
for i in range(8): frame(-13.78+i*2.03,-13.78+(i+1)*2.03,-.6,6.75-3.62,.07)
ZO=0
sheer=mat('sheer2',(.30,.24,.20),.9); 
def up(o): o.location.z+=3.62; return o
up(drape(-13,-7.2,.1,3.05,sheer,.05,6)); up(drape(-7.2,-1.9,.1,3.05,mat('sheerL',(.32,.22,.15),.9,emit=(1,.5,.16),es=.05),.05,6)); up(drape(.9,2.9,.2,3.05,sheer,.04,6)); up(box(-13,3.1,3.2,3.3,0,3.1,walnut,0)); area(-2.6,2.0,6.6,4.2,1.2,95,(1,.60,.25)); area(1,1.6,6.6,2.3,1.5,120,(1,.60,.25))
up(box(2.47,2.62,-.6,4,0,3.1,black)); [up(frame(3.2+i*1.2,3.2+(i+1)*1.2,1.6,3.05) or box(0,.001,0,.001,0,.001,black,0)) for i in range(0)]
for i in range(4):
    ZO=3.62; frame(2.62+i*.94,2.62+(i+1)*.94,1.2,3.05); ZO=0
up(box(2.6,6.4,5,5.1,0,3.1,walnut,0)); area(4.5,3.2,6.55,3.4,1.5,90,(1,.60,.25)); a=box(2.6,6.4,-1.05,-1.03,3.62,4.62,glass,0); ledline(3.4,5.6,3.0,3.05,6.62,6.66)
lathe([(.0,.32),(.22,.0),(.20,.0),(0,.30)],bronze,(.2,1.4,5.0)); area(.2,1.4,4.95,.3,.3,12)

# ---------- floors and ceilings
H=3.05
box(-16,8,0,8.6,-.3,0,floorS,0); box(-9,8,8.6,29.0,-.3,0,floorW,0); box(-9,8,29.0,64.4,-.3,0,floorS,0)
box(-9,8,.42,64.4,H,H+.02,ceil,0); box(-9,8,0,.42,2.84,2.86,ceil,0)
for x,y in ((-1.2,-.55),(1.6,-.55),(-1.0,1.6),(1.3,1.6),(-.95,3.5),(1.35,3.5),(-.9,5.6),(1.3,5.6)): slot(x,y,1.2,.10,36,H if y>0 else 2.86)
box(-6,-2.9,.36,8.9,0,H,plaster,0); box(-2.9,-2.88,4.8,8.3,.30,1.05,black); ledline(-2.9,-2.87,.5,8.9,.005,.02); area(-2.3,4.4,2.95,.6,7,70,(1,.62,.22)); area(-2.8,4.6,.12,.12,7.5,50,(1,.62,.24),(0,-P/2,0))
for a,b in ((.35,2.2),(3.5,8.35)):
    for i in range(int((b-a)/.2)): box(3.18,3.32,a+i*.2,a+.12+i*.2,0,H,walnut,.006)
    box(3.3,3.4,a,b,0,H,mat('dw',(.10,.05,.03),.6),0)
frameY(3.36,2.2,3.5,H); box(1.5,8,8.55,8.7,0,H,plaster); drape(1.55,3.3,8.42,H,mat('dw2',(.075,.035,.022),.8),.05,14); ledline(3.02,3.05,.4,8.3,0.005,.02)
def sofa():
    box(-1.8,2.4,1.6,3.4,.05,.21,linen); box(-1.8,-.85,.85,1.65,.05,.21,linen); box(1.45,2.4,.85,1.65,.05,.21,linen)
    for a in ((-1.33,1.95,1.12,2.35),(-.24,2.5,1.04,1.9),(.84,2.5,1.04,1.9),(1.93,1.95,1.12,2.35)): cushion(a[0],a[1]-(.0),.33,a[2],a[3],.26,linen,r=.09)
    for i,x in enumerate((-1.45,-.55,.32,1.2,2.05)): cushion(x,3.32,.60,.82,.24,.46,linen,(-.12,0,0),r=.09)
    for x,y,r,s,m in ((-1.35,3.0,.25,.56,linen),(-1.0,2.95,-.35,.50,linenD),(.05,2.98,.25,.60,linen),(.42,2.92,-.45,.56,linen),(.75,3.0,.15,.5,linen),(1.6,2.98,.2,.58,linenD),(2.1,2.9,-.4,.56,linen),(-1.6,2.6,.9,.52,linen)): cushion(x,y,.72,s,s,.19,m,(1.22,r*.6,r),puff=1)
n2=len(col.objects); sofa(); cushion(1.45,1.35,.47,.55,.9,.025,duvet,(0,0,.15),r=.01); cushion(1.40,.80,.25,.5,.02,.46,duvet,(.12,0,.15),r=.009)
for o in list(col.objects)[n2:]: o.location.y+=2.6
for x,y,r,h in ((.18,2.5,.40,.46),):
    lathe([(0,h),(r,h),(r+.01,h-.03),(r,h-.07),(0,h-.07)],oak,(x,y,0)); [lathe([(0,0),(.075,0),(.08,h-.06),(0,h-.06)],oak,(x+r*.68*math.cos(k),y+r*.68*math.sin(k),0),16) for k in (.5,2.6,4.7)]
lathe([(0,0),(.22,0),(.26,.3),(.33,.70),(.31,.72),(.29,.66),(0,.64)],mat('potW',(.78,.70,.58),.5),(1.95,7.6,0)); yucca(1.95,7.6,.68,60,.6); lathe([(0,0),(.20,0),(.25,.12),(.26,.40),(.24,.42),(.22,.38),(0,.36)],potM,(1.12,9.55,0)); lathe([(0,0),(.035,0),(.03,.3),(0,.3)],mat('trunk2',(.12,.08,.05),.9),(1.12,9.55,.36),10); yucca(1.12,9.55,.66,54,.62)
for i in range(120):
    k=i/120; a=k*2*P*8; r=.36*(1-k)+.015; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.008,location=(1.95+r*math.cos(a),7.6+r*math.sin(a),1.0+k*1.45)); bpy.context.object.data.materials.append(bulb)
for a in range(9): v=box(0,.006,0,.006,0,1.42,bronze,0); v.location=(1.95+.38*math.cos(a*.7),7.6+.38*math.sin(a*.7),.98); v.rotation_euler=(.26*math.sin(a*.7),-.26*math.cos(a*.7),0)
area(1.95,7.3,1.6,.5,.5,10,(1,.5,.2),(P/2,0,0))
# hall
def swivel(x,y,rz):
    n,k=40,14; v=[]; f=[]
    for i in range(n+1):
        a=P*(-.12+1.24*i/n); hh=.30+.34*math.sin(max(0,min(P,a)))**.7
        for j in range(k+1):
            t=j/k; rr=.24+.28*t**.55; v.append((rr*1.06*math.cos(a),rr*math.sin(a),.30+hh*t**1.7))
    for i in range(n):
        for j in range(k): q=i*(k+1)+j; f.append((q,q+k+1,q+k+2,q+1))
    ob=mesh('sw',v,f,linen,True); m=ob.modifiers.new('t','SOLIDIFY'); m.thickness=.07; m.offset=0; m=ob.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=1; ob.location=(x,y,0); ob.rotation_euler=(0,0,rz)
    lathe([(0,.0),(.0,.24),(.40,.26),(.47,.32),(.47,.38),(.42,.43),(0,.45)],linen,(x,y,0)); lathe([(0,0),(.30,0),(.30,.015),(.03,.03),(.03,.26),(0,.26)],black,(x,y,0)); c=cushion(x-.16*math.cos(rz+P/2)*-1,y+.16*math.sin(rz+P/2),.60,.46,.40,.15,linenD,(1.1,0,rz),puff=1)
def artmat():
    m=bpy.data.materials.new('art'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,.5,1.6); z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.7; z.inputs['Detail'].default_value=9; z.inputs['Distortion'].default_value=1.4; r=N.new('ShaderNodeValToRGB'); L.new(g.outputs['Position'],mp.inputs[0]); L.new(mp.outputs[0],z.inputs['Vector']); L.new(z.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); e=r.color_ramp.elements; e[0].position=.32; e[0].color=(.03,.02,.02,1); e[1].position=.80; e[1].color=(.45,.22,.06,1)
    for p,c in ((.45,(.16,.05,.02)),(.60,(.26,.075,.015))): q=e.new(p); q.color=(*c,1)
    return m
box(-5,-1.3,9.6,14.0,0.05,H,walnut); box(-4.9,-1.36,9.66,13.94,0,.05,black,0); ledline(-1.335,-1.32,9.6,14.0,.012,.034); ledline(-5,-1.3,9.56,9.575,.012,.034); area(-1.2,11.8,.10,.10,4.4,42,(1,.62,.22),(0,-P/2,0)); area(-3,9.4,.10,3.4,.1,16,(1,.62,.22),(P/2,0,0))
box(1.5,1.8,8.6,15.8,0,H,plaster); box(1.36,1.52,10.2,15.0,1.06,1.13,stone); box(1.42,1.52,10.5,12.6,.22,.98,black); ledline(1.47,1.49,8.8,15.8,.005,.02); area(1.38,12.4,.08,.08,6,16,(1,.62,.24),(0,P/2,0))
art=artmat(); box(1.44,1.5,10.7,13.6,1.36,2.40,art)
for i in range(16): lathe([(0,0),(.03,.03),(.018,.10),(0,.16+.05*math.sin(i*3))],fire,(1.44,10.7+i*.115,.26),10)
swivel(1.02,14.15,-.70); frameY(1.62,15.8,17.2,3.0); box(2.4,2.5,15.8,17.2,0,H,dark,0)
box(1.15,3.6,17.2,23.4,0,H,walnut); box(1.13,1.15,21.9,22.05,1.36,1.44,black)
for y in (19.2,21.3): box(1.146,1.152,y,y+.006,0,H,black,0)
box(-3.5,-1.12,16.7,17.75,.04,.13,black); cushion(-2.3,17.2,.40,2.4,1.1,.50,linen,r=.09); cushion(-2.6,17.5,.72,1.5,.3,.34,linen,r=.08)
box(-5.0,-1.5,18.6,26.4,0,.014,rug,0); lathe([(0,.40),(1.05,.40),(1.10,.37),(1.05,.33),(0,.31)],white,(-2.95,22.4,0)); lathe([(0,0),(.75,0),(.75,.32),(0,.32)],black,(-2.95,22.4,0)); put('ceramic_vase_03',-2.5,22.3,.41,0,h=.26)
def armchair(x,y,rz):
    q=[box(x-.5,x+.5,y-.45,y+.45,.06,.14,black)]; q+=[cushion(x,y,.30,1.0,.95,.30,blackS,r=.1),cushion(x-.45,y,.45,.20,.95,.52,blackS,r=.09),cushion(x+.45,y,.45,.20,.95,.52,blackS,r=.09),cushion(x,y+.40,.58,1.0,.24,.62,blackS,r=.1),cushion(x,y+.18,.66,.5,.5,.18,linenD,(1.2,0,.1),puff=1)]
n3=len(col.objects); armchair(0,0,0)
for o in list(col.objects)[n3:]: o.matrix_world=Matrix.Translation((-1.55,26.7,0))@Matrix.Rotation(P*.62,4,'Z')@Matrix.Scale(1.05,4)@o.matrix_world

def table(x,y,w,d,m,h=.74):
    box(x-w/2,x+w/2,y-d/2,y+d/2,h-.045,h,m,.012); [box(x+a*(w/2-.12)-.04,x+a*(w/2-.12)+.04,y+b*(d/2-.12)-.04,y+b*(d/2-.12)+.04,0,h-.04,m) for a in (-1,1) for b in (-1,1)]
def chairs(x,y,w,d,n):
    for i in range(n):
        k=x-w/2+w*(i+.5)/n
        for s in (-1,1): shell(k,y+s*(d/2+.10),0 if s>0 else P,1.02)
table(3.05,26.5,2.5,1.05,oak); chairs(3.05,26.5,2.3,1.05,3); shell(1.62,26.5,P/2,1.02)
lathe([(.02,.32),(.10,.31),(.27,.16),(.31,0),(.30,0),(.26,.15),(.02,.29)],mat('lampO',(.8,.5,.16),.5,emit=(1,.58,.18),es=1.6),(2.9,26.8,1.75)); box(2.897,2.903,26.797,26.803,2.05,H,black,0); area(2.9,26.8,1.75,.5,.5,30)
for x,y in ((.35,11.5),(-.55,12.4),(.35,15.6),(-.5,17.0),(.35,20),(.35,24)): slot(x,y,.09,1.9,50,H)
for x,y in ((-4.2,16),(-4.2,21),(-3.2,26),(3.2,27.6)): slot(x,y,1.9,.10,40,H)
for i in range(10): frameY(-6.4,14.3+i*1.47,14.3+(i+1)*1.47,H)
box(-9,-6.5,29,29.2,0,H,plaster,0)
shB=mat('shB',(.5,.47,.42),.9,emit=(.62,.70,.78),es=.22); [drape(14.6+i*1.47*2,15.5+i*1.47*2,-6.15,H,shB,.05,10,'y') for i in range(5)]
drape(21.0,24.0,-6.1,H,mat('dkc',(.02,.02,.03),.9),.05,9,'y'); box(5.6,5.7,17,29,0,H,plaster,0); area(3.4,22.5,2.9,2,6,90)
frame(1.0,1.5,29.05,3.0); frame(1.5,3.0,29.12,3.0); frame(3.0,4.5,29.05,3.0); box(1.10,1.45,29.2,29.3,0,2.95,plaster); box(-6.4,5.6,28.97,29.13,2.94,H,black); box(-6.4,5.6,28.99,29.11,0,.012,black,0)
# kitchen
n1=len(col.objects)
_slot=slot
def slot(x,y,lx,ly,p=26,z=H): _slot(x,y,lx,ly,p*1.15,z)
def island(x0,x1,y0,y1,front,h=1.05): box(x0+.04,x1-.04,y0+.05,y1-.04,0,h,front); box(x0,x1,y0,y1,h,h+.04,white,.006); box(x0,x0+.05,y0,y1,0,h,white); box(x1-.05,x1,y0,y1,0,h,white)
island(-4.6,-1.42,24.5,25.7,walnutH); island(1.2,4.9,26.2,27.2,walnutH); put('ceramic_vase_01',3.5,26.7,1.09,0,h=.32)
lathe([(0,.74),(1.0,.74),(1.01,.72),(.95,.70),(.06,.68),(.05,.04),(.42,.02),(.42,0),(0,0)],oak,(2.85,23.5,0)); [shell(2.85+1.0*math.cos(a),23.5+1.0*math.sin(a),a-P/2,1.05) for a in (3.35,4.25,2.45,5.3,1.3,.3)]
lathe([(0,0),(.12,0),(.2,.07),(.19,.07),(.1,.01),(0,.01)],white,(2.75,23.5,.75))
box(1.0,7,28.8,31.5,0,3.05,walnut); box(1.0,7,32.6,36.0,0,3.05,walnut); box(1.55,7,31.5,32.6,0,3.05,mat('nicheD',(.03,.02,.018),.4),0)
for z in (1.75,2.22): box(1.04,1.55,31.5,32.6,z,z+.02,walnutH,0); ledline(1.50,1.52,31.52,32.58,z-.02,z-.004); area(1.45,32.05,z-.04,.1,1,3.5,(1,.62,.24))
box(1.45,2.9,28.76,28.81,1.0,1.52,oven,.002); box(1.50,2.8,28.73,28.75,1.40,1.412,steel,0); box(2.15,2.16,28.755,28.8,1.0,1.52,steel,0)
for y in (30.0,33.6,34.8): box(.996,1.004,y,y+.006,0,3.05,black,0); box(.97,1.0,y+.12,y+.30,1.05,1.075,black)
table(-2.7,27.6,2.6,1.0,walnutH); chairs(-2.7,27.6,2.6,1.0,3); box(-4.6,-1.0,30.9,31.6,0,2.5,oven,.004); [box(-4.0+i*.9,-3.99+i*.9,30.88,30.9,0,2.35,black,0) for i in range(4)]
box(-5,-1.0,31.6,35.4,0,3.05,walnut); [box(-1.004,-.996,y,y+.006,0,3.05,black,0) for y in (32.6,34.0)]
for x,y in ((.32,22.9),(.32,26.4),(.32,30.2),(.32,34.0)): slot(x,y,.09,1.9,46)
for x,y in ((-3,22.4),(-3,26.6),(3.4,22.4),(3.6,25.2)): slot(x,y,1.6,.09,34)
for i in range(6): frameY(-6.4,20.2+i*1.45,20.2+(i+1)*1.45,3.02)
box(5.6,5.7,20,27.4,0,3.05,plaster,0)
# bedroom one
box(1.0,6,36.0,36.9,0,3.05,plaster); 
sl=[mat('slat%d'%i,(.24*k,.125*k,.055*k),.55) for i,k in enumerate((1,.88,1.1,.95))]
for i in range(70): box(.75,5.6,42.0,42.28,i*.0436,i*.0436+.042,sl[(i*7+i//3)%4],.001)
box(.745,.752,42.0,42.28,0,3.05,walnut,0); ledline(1.0,5.6,41.985,41.995,.005,.02); box(.78,4.3,39.75,41.97,.0,.56,walnutH,.008); cushion(2.65,40.85,.70,3.1,2.0,.30,duvet,r=.11); cushion(1.9,39.6,.34,1.5,.34,.60,blackS,r=.08)
cushion(3.7,41.2,.95,.5,.7,.2,linen,(0,-.5,0),puff=1); cushion(3.7,40.4,.95,.5,.7,.2,linen,(0,-.5,0),puff=1)
lathe([(0,0),(.09,0),(.02,.02),(.015,.55),(0,.55)],bronze,(2.35,41.80,.82)); lathe([(.27,0),(.27,.46),(.265,.46),(.265,0)],shade,(2.35,41.70,1.34)); area(2.35,41.3,1.5,.5,.4,16)
box(-4.5,-1.5,36.5,40.5,0,.014,rug,0); box(.90,1.06,41.985,42.0,1.40,1.48,black,0)
frameY(-1.2,35.4,37.5,3.0); box(-2.6,-2.5,35.4,37.5,0,3.05,oak,0); area(-1.9,36.4,2.95,.9,1.8,45)
box(-6.5,-1.38,39.7,40.6,0,3.05,walnut); box(-2.2,-1.42,40.6,41.9,0,3.05,oven,0); box(-6.5,-1.38,41.9,43.9,0,3.05,walnut)
for i in range(4): frameY(-1.38,43.9+i*1.5,43.9+(i+1)*1.5,3.02)
box(-3.0,-2.9,43.9,50,0,3.05,oak,0); box(-2.9,-2.3,45,49.4,.0,.75,oak,.01); area(-2.1,47,2.95,1.2,5.4,120); [ledline(-2.88,-2.86,44,49.9,z,z+.015) for z in (1.3,2.1)]
box(-6.4,-6.3,36,41,0,3.05,plaster,0); box(5.5,5.6,36.5,42,0,3.05,walnut,0)
for x,y in ((.32,38.0),(.32,41.6),(.32,45.4),(-1.0,39.2)): slot(x,y,.09,2.0,46)
slot(3.0,38.4,1.4,.09,30); slot(-3,38.6,1.4,.09,30); slot(3.0,47.8,.09,1.2,22)
# bedroom two
box(3.5,3.7,42.3,50,0,1.15,walnutH); box(3.62,3.7,42.3,50,1.15,3.05,mat('mirror',(.018,.022,.04),.06,metal=.2),0); ledline(3.52,3.60,42.4,49.9,3.03,3.045); area(3.40,46.2,2.98,.15,7.2,70,(1,.66,.28),rot=(0,.5,0))
box(-.15,3.5,43.9,48.9,0,.016,rug,0); box(-.15,3.5,46.35,46.5,.012,.0175,oak,0); box(.85,3.5,46.9,49.35,.20,.33,walnutH,.01); box(1.3,3.4,47.2,49.1,0,.2,black,0); cushion(2.25,48.1,.47,2.4,2.1,.30,duvet,r=.10)
for x,y,q in ((3.15,47.55,.1),(3.15,48.65,-.1),(2.88,47.6,.2),(2.88,48.6,0)): cushion(x,y,.83,.52,.78,.2,linen,(0,-1.1,q),puff=1)
cushion(2.62,48.0,.78,.42,.55,.17,blackS,(0,-1.05,.1),puff=1); cushion(2.62,48.5,.76,.4,.5,.16,linenD,(0,-1.05,-.1),puff=1); box(2.5,3.5,44.9,46.9,.40,.54,walnutH)
for y in (46.2,49.6): lathe([(0,.0),(.07,0),(.075,.12),(.07,.12),(0,.10)],shade,(3.2,y,1.35)); box(3.198,3.202,y-.002,y+.002,1.47,3.05,black,0); area(3.2,y,1.33,.15,.15,8)
frame(-1.38,-1.12,50.05,2.98); frame(-1.30,-1.06,50.13,2.98); frame(.32,.62,50.13,2.98); frame(.50,1.62,50.05,2.98); box(2.75,5,49.95,50.2,0,3.05,plaster,0); box(-6,5,49.95,50.2,2.93,3.05,black); drape(1.58,2.8,49.78,3.0,curtain,.05,9)
# covered terrace
box(1.2,1.6,53.0,56.3,0,3.06,plaster,.01); ledline(1.18,1.195,53.0,56.2,.01,.03); area(.95,54.6,.75,.7,3.0,34,(1,.60,.17),(0,-P/2,0)); area(1.4,52.2,.5,.6,.6,60,(1,.66,.22),(-P/2,0,0)); area(-1.6,53,2.95,3,2,60); area(2.6,52.2,2.9,1.6,1.6,40)
tan=mat('tan',tex='rough_linen',s=.45,flat=.5,fc=(.62,.42,.24),tint=(.95,.72,.48),bump=.3); n0=len(col.objects); box(-3.6,-1.35,52.0,53.0,.10,.22,oak); cushion(-2.45,52.5,.36,2.1,.95,.26,tan,r=.09); cushion(-2.45,52.10,.60,2.1,.24,.44,tan,r=.09); [cushion(x,52.35,.66,.5,.5,.18,m,(1.2,0,r),puff=1) for x,r,m in ((-3.1,.2,tan),(-2.6,-.2,linenD),(-1.85,.1,tan))]; cushion(-1.45,52.5,.5,.2,.95,.36,tan,r=.08); box(-2.9,-1.7,53.75,54.5,.05,.2,oak); cushion(-2.3,54.1,.28,1.2,.75,.20,tan,r=.08)
for o in list(col.objects)[n0:]: o.location.y+=1.1; o.location.x+=.5
box(1.75,3.4,51.3,52.0,0,.78,walnutH); put('modern_arm_chair_01',1.5,52.3,0,2.4,h=.78)
# pool and view
box(-9,9,55.4,56.75,-.3,0,deck,.01); box(-9,9,56.6,65.3,-.5,-.05,water('pool2',(.014,.065,.12),.16,1.5),0); box(-9.3,-6.6,56.6,65.2,-.3,.06,deck); box(-9,9,65.3,65.5,-.6,-.058,mat('edge',(.25,.3,.32),.3),0)
box(-4000,4000,75,9000,-30.2,-30,seaM,0); box(-60,60,65.6,82,-6,-3.2,mat('soil',(.06,.05,.03),1),0)
def ridge(x):
    g=0 if x<-6.2 or x>-.8 else math.sin((x+6.2)/5.4*P)
    return .62+.55*math.sin(x*.9+.6)*math.sin(x*.37+1)+.30*math.sin(x*2.3)+(.75 if x>2.5 else .75*max(0,(x+.8)/3.3) if x>-.8 else .35)-1.75*g
n=150; v=[]; f=[]
for i in range(n+1):
    x=-30+60*i/n; h=ridge(x)
    for y,z in ((66.2,-3.4),(66.6,h*.35-1.1),(67.4,h-1.1),(69.5,h-1.0),(72,-3.4)): v.append((x,y,z))
for i in range(n):
    for k in range(4): a=i*5+k; f.append((a,a+5,a+6,a+1))
mesh('bank',v,f,mat('bank',(.022,.026,.012),1),True)
for i in range(1700):
    x=random.uniform(-25,25); q=random.random(); y=66.3+3.6*q; h=ridge(x); z=(h*.35-.9)+(h*.65+.1)*min(1,q*3.2)-.45; k=random.uniform(.62,1.05)
    put('searsia_lucida',x,y,z,random.uniform(0,6),h=k,only='lucida_'+'abcd'[i%4])
frond=mat('frond',(.05,.075,.03),.6)
def palm(x,y,z,n=15,L=2.6):
    lathe([(.16,0),(.12,z),(0,z)],mat('trunk',(.16,.11,.07),.9),(x,y,-3),12).scale=(1,1,(z+3)/z); K=70
    for i in range(n):
        a=i*2.4; e0=.95-1.1*(i/n); v=[]; f=[]; pt=lambda t:Vector((L*t*math.cos(a)*(1-.12*t),L*t*math.sin(a)*(1-.12*t),z+L*(e0*t-.95*t*t))); sd=Vector((-math.sin(a),math.cos(a),0))
        for k in range(K):
            p,q=pt(k/K),pt((k+1)/K); w=.022*(1-k/K)+.004; b=len(v); v+=[p-sd*w,p+sd*w,q+sd*w,q-sd*w]; f.append((b,b+1,b+2,b+3))
            if k<9: continue
            t=k/K; l=L*.30*math.sin(P*min(1,.12+t*.86))**.7; d=(q-p).normalized()
            for u in (-1,1):
                b=len(v); m=p+sd*u*l*.55+d*l*.38+Vector((0,0,-l*.10)); e=p+sd*u*l*.92+d*l*.72+Vector((0,0,-l*random.uniform(.38,.6))); w2=d*.017; v+=[p-w2,p+w2,m+w2,m-w2,e]; f+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]
        mesh('fr',v,f,frond).location=(x,y,0)
area(0,60,3.2,26,1.5,1500,(1,.60,.30),(1.35,0,0)); up(box(6.3,6.5,1.2,5.2,0,3.1,black)); palm(10.0,62.0,5.2,19,5.4); palm(-13,64,5.2)
for o in list(col.objects)[n1:]: o.location.y+=9
# trees by the lounge and side windows
for x,y,h in ((9.2,2,4.2),(11,4,5),(8.8,6,4),(13,1.5,4.6),(15,5,5)): put('searsia_lucida',x,y,0,x,h=h,only='lucida_'+'abc'[int(x)%3])
for i in range(11): put('searsia_burchellii' if i%2 else 'searsia_lucida',-9.8-random.uniform(0,2),5+i*2.4,-.2,i*2.1,h=random.uniform(2.6,4.2),only='_medium' if i%2 else 'lucida_a')
box(-60,-9,0,56,-.4,-.05,mat('lawn',(.07,.10,.03),1),0); box(8,60,-20,60,-.4,-.05,mat('lawn'),0)

area(-3,-10,6,9,5,300,(1,.66,.40),(1.05,0,-.1)); [area(-8.6,y,3.2,3,.8,60,(.85,.85,.75),(0,-.75,0)) for y in (8,12,16,22,26)]
# ---------- sky
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'],sx.inputs[0]); L.new(sx.outputs[2],r.inputs[0]); L.new(r.outputs[0],bg.inputs[0]); e=r.color_ramp.elements
e[0].position=0; e[0].color=(.15,.18,.29,1); e[1].position=1; e[1].color=(.07,.13,.26,1)
for p,c in ((.035,(.27,.25,.32)),(.09,(.72,.42,.25)),(.17,(1.05,.53,.19)),(.27,(.82,.52,.30)),(.42,(.36,.42,.50)),(.6,(.14,.22,.37))): q=e.new(p); q.color=(*c,1)
bg.inputs[1].default_value=1.25
sun=bpy.data.lights.new('s','SUN'); sun.energy=1.1; sun.color=(1,.62,.42); sun.angle=.3; so=bpy.data.objects.new('s',sun); so.rotation_euler=(1.2,0,.45); col.objects.link(so); so.visible_glossy=False

# ---------- camera: clip index -> y, x, horizon shift
KEY=[(22, -10.5, 0, 0.052, 1.45, 0), (26, -9.9, 0, 0.052, 1.45, 0), (28, -9.0, 0, 0.05, 1.45, 0), (30, -7.6, 0, 0.045, 1.42, 0), (32, -5.8, 0, 0.035, 1.4, 0), (34, -4.05, 0, 0.03, 1.35, 0), (36, -2.05, 0, 0.02, 1.2, 0), (38, -0.4, 0, 0.012, 1.12, 0), (40, 2.7, 0.1, 0.012, 1.2, 0), (42, 4.5, 0.03, 0.012, 1.42, 0), (44, 7.7, 0, 0.012, 1.45, 0), (46, 11.0, -0.1, 0.012, 1.45, 0), (48, 14.1, -0.22, 0.012, 1.45, 0.01), (50, 16.7, -0.22, 0.012, 1.45, 0.015), (52, 19.8, -0.2, 0.012, 1.45, 0.015), (54, 22.6, -0.1, 0.012, 1.45, 0.015), (56, 25.6, 0, 0.012, 1.45, 0.015), (58, 28.4, 0, 0.012, 1.45, 0.015), (60, 31.4, 0, 0.012, 1.45, 0.015), (62, 33.2, 0, 0.012, 1.45, 0.015), (64, 34.8, 0, 0.012, 1.45, 0.015), (66, 36.7, 0, 0.012, 1.45, 0.015), (68, 38.8, 0, 0.012, 1.45, 0.015), (70, 40.6, 0, 0.012, 1.45, 0.015), (72, 42.4, 0, 0.012, 1.45, 0.015), (74, 44.6, 0, 0.012, 1.45, 0.015), (76, 46.8, 0, 0.012, 1.45, 0.015), (78, 48.7, 0, 0.012, 1.45, 0.015), (80, 50.7, 0, 0.012, 1.45, 0.015), (82, 52.6, 0, 0.012, 1.45, 0.012), (84, 54.9, 0, 0.012, 1.45, 0.01), (86, 57.4, 0, 0.012, 1.45, 0.005), (88, 59.2, 0.05, 0.012, 1.45, 0), (90, 60.8, 0.1, 0.012, 1.45, 0), (92, 62.6, 0.15, 0.012, 1.45, 0), (94, 64.8, 0.1, 0.012, 1.45, 0), (95, 65.3, 0.1, 0.012, 1.45, 0)]
def at(t,c):
    t=max(22,min(95,t))
    ks=[(k[0],k[c]) for k in KEY]; n=len(ks)
    i=max(0,min(n-2,next((j for j in range(n-1) if t<=ks[j+1][0]),n-2))); (x0,y0),(x1,y1)=ks[i],ks[i+1]
    def m(j):
        if j<=0 or j>=n-1: return 0 if j<=0 else 0
        a=(ks[j][1]-ks[j-1][1])/(ks[j][0]-ks[j-1][0]); b=(ks[j+1][1]-ks[j][1])/(ks[j+1][0]-ks[j][0]); return 0 if a*b<=0 else 2*a*b/(a+b)
    h=x1-x0; u=(t-x0)/h; return (1+2*u)*(1-u)**2*y0+u*(1-u)**2*h*m(i)+u*u*(3-2*u)*y1+u*u*(u-1)*h*m(i+1)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); col.objects.link(cam); sc.camera=cam; cd.sensor_width=36; cd.lens=660/960*36; cd.clip_end=12000; cd.clip_start=.02; cam.rotation_euler=(P/2,0,0)
def expo(t):
    K=[(22,.8),(30,.7),(36,.6),(44,.75),(84,.75),(90,.8),(95,.85)]; import numpy as np; return float(np.interp(t,[k[0] for k in K],[k[1] for k in K]))
def pose(t): cam.location=(at(t,2),at(t,1),at(t,4)); cd.shift_y=at(t,3); cd.shift_x=at(t,5); sc.view_settings.exposure=expo(t)
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.device='CPU'; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; C.diffuse_bounces=3; C.glossy_bounces=2; C.transparent_max_bounces=12; C.transmission_bounces=4; C.sample_clamp_indirect=4; C.caustics_reflective=C.caustics_refractive=False; C.use_adaptive_sampling=True; C.adaptive_threshold=.05
R.use_persistent_data=True; R.image_settings.file_format='PNG'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.75
def shot(path,w,h,spp):
    R.resolution_x=w; R.resolution_y=h; C.samples=spp; R.filepath=path; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    pose(22); bpy.ops.wm.save_as_mainfile(filepath=D+'/house.blend',compress=False)
    import time
    out,sz,spp,T=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; w,h=map(int,sz.split('x'))
    for t in T.split(','):
        pose(float(t)); a=time.time(); shot(f'{out}_{t}.png',w,h,spp); print('T',t,round(time.time()-a,1),flush=True)
