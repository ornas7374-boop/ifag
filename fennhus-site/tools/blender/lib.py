import bpy,math,random,os,sys,time
from mathutils import Vector,Matrix,noise
import bmesh
HERE='/tmp/claude-0/s/394849311271/scratchpad/re'; BL='/tmp/claude-0/s/394849311271/scratchpad/bl'
random.seed(4); P=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
WARM=(1,.72,.42)
def find(sub,name):
    for d in (HERE,BL):
        p=f'{d}/{sub}/{name}'
        if os.path.exists(p): return p
    return None
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
M={}
def mat(n,c=(.8,.8,.8),r=.5,tex=None,s=1.0,rot=(0,0,0),tint=None,bump=.3,spec=.5,metal=0,emit=None,es=0,trans=0,rmul=1,sheen=0,sat=1,val=1,flat=0,fc=(.5,.5,.5),coat=0,alpha=1,var=0,obj=False):
    """var: per-object random brightness; obj: texture in object space"""
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat; b.inputs['Alpha'].default_value=alpha
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    o=None
    if tex:
        g=N.new('ShaderNodeTexCoord' if obj else 'ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/s,)*3; mp.inputs['Rotation'].default_value=rot; L.new(g.outputs['Object' if obj else 'Position'],mp.inputs[0])
        def T(k,nc):
            p=find('t',f'{tex}_{k}.jpg')
            if not p: return None
            t=N.new('ShaderNodeTexImage'); t.image=img(p,nc); t.projection='BOX'; t.projection_blend=.05; L.new(mp.outputs[0],t.inputs[0]); return t
        d=T('d',False); o=d.outputs[0]; h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; L.new(o,h.inputs['Color']); o=h.outputs[0]
        if flat: x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[0].default_value=flat; L.new(o,x.inputs[6]); x.inputs[7].default_value=(*fc,1); o=x.outputs[2]
        if tint: x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L.new(o,x.inputs[6]); x.inputs[7].default_value=(*tint,1); o=x.outputs[2]
        t=T('r',True)
        if t: q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=rmul; L.new(t.outputs[0],q.inputs[0]); L.new(q.outputs[0],b.inputs['Roughness'])
        if bump: q=N.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bump; q.inputs['Distance'].default_value=.004; L.new(d.outputs[0],q.inputs['Height']); L.new(q.outputs[0],b.inputs['Normal'])
    if var:
        i=N.new('ShaderNodeObjectInfo'); h=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; L.new(i.outputs['Random'],mr.inputs[0]); L.new(mr.outputs[0],h.inputs['Value'])
        if o is None: h.inputs['Color'].default_value=(*c,1)
        else: L.new(o,h.inputs['Color'])
        o=h.outputs[0]
    if o is not None: L.new(o,b.inputs['Base Color'])
    M[n]=m; return m
def emis(n,c,s):
    m=mat(n,(0,0,0),1,emit=c,es=s); m.cycles.emission_sampling='NONE'; return m
def glassmat(n='glass',tr=(.93,.95,.95),ior=1.5,rough=0,both=False):
    if n in M: return M[n]
    g_=bpy.data.materials.new(n); g_.use_nodes=True; N=g_.node_tree.nodes; L=g_.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); mx=N.new('ShaderNodeMixShader'); t=N.new('ShaderNodeBsdfTransparent'); g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=rough; f=N.new('ShaderNodeFresnel'); f.inputs[0].default_value=ior
    if both: L.new(f.outputs[0],mx.inputs[0])
    else: bk=N.new('ShaderNodeNewGeometry'); mu=N.new('ShaderNodeMath'); mu.operation='SUBTRACT'; mu.inputs[0].default_value=1; ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; L.new(bk.outputs['Backfacing'],mu.inputs[1]); L.new(mu.outputs[0],ml.inputs[0]); L.new(f.outputs[0],ml.inputs[1]); L.new(ml.outputs[0],mx.inputs[0])
    L.new(t.outputs[0],mx.inputs[1]); L.new(g.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); t.inputs[0].default_value=(*tr,1); M[n]=g_; return g_
glass=glassmat()
black=mat('black',(.012,.012,.014),.35)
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
        b4=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=find('m',f'{name}/{name}.gltf')); new=[o for o in bpy.data.objects if o not in b4]; bpy.context.view_layer.update()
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

def shell(x,y,rz,k=1,mt=None,leg=None):
    n,mm=16,12; v=[]; f=[]; prof=[(-.24,.44),(-.20,.455),(-.05,.44),(.10,.435),(.19,.47),(.235,.56),(.265,.68),(.285,.80)]
    def at_(t):
        q=t*(len(prof)-1); i=min(int(q),len(prof)-2); u=q-i; return prof[i][0]*(1-u)+prof[i+1][0]*u,prof[i][1]*(1-u)+prof[i+1][1]*u
    for i in range(n+1):
        t=i/n; yy,zz=at_(t); w=.25-.05*abs(t-.55)*2
        for j in range(mm+1):
            u=2*j/mm-1; v.append((u*w,yy-(.09*abs(u)**2.5 if t>.55 else 0),zz+.16*abs(u)**3*math.sin(P*min(1,t*1.05))**.6))
    for i in range(n):
        for j in range(mm): q=i*(mm+1)+j; f.append((q,q+1,q+mm+2,q+mm+1))
    o=mesh('sh',v,f,mt or linen,True); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.022; o.location=(x,y,0); o.rotation_euler=(0,0,rz); o.scale=(k,)*3
    for a in (-1,1):
        for b in (-1,1):
            c=Vector((a*.155,b*.175,0)); c.rotate(Matrix.Rotation(rz,3,'Z')); lathe([(0,0),(.013,0),(.018,.455*k),(0,.455*k)],leg or oak,(x+c.x*k,y+c.y*k,0),10)

def cyl(x,y,z0,z1,r,m,seg=24): return lathe([(0,z0),(r,z0),(r,z1),(0,z1)],m,(x,y,0),seg)
def move(obs,T):
    for o in obs: o.matrix_world=T@o.matrix_world
class group:
    """collect the objects made inside, then place them"""
    def __enter__(s): s.n=len(col.objects); return s
    def __exit__(s,*a): bpy.context.view_layer.update(); s.o=list(col.objects)[s.n:]
    def at(s,x=0,y=0,z=0,rz=0,k=1): move(s.o,Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(k,4)); return s
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.device='CPU'; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; C.diffuse_bounces=3; C.glossy_bounces=2; C.transparent_max_bounces=12; C.transmission_bounces=4; C.sample_clamp_indirect=4; C.caustics_reflective=C.caustics_refractive=False; C.use_adaptive_sampling=True; C.adaptive_threshold=.05
R.use_persistent_data=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=0
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); col.objects.link(cam); sc.camera=cam; cd.sensor_width=36; cd.clip_end=12000; cd.clip_start=.05
def aim(loc,yaw=0,pitch=0,roll=0,hfov=None,lens=None,sx=0,sy=0):
    """yaw clockwise from +y, pitch down positive, degrees"""
    cam.rotation_mode='XYZ'; cam.location=loc; cam.rotation_euler=(P/2-math.radians(pitch),math.radians(roll),-math.radians(yaw))
    if hfov: cd.lens=18/math.tan(math.radians(hfov)/2)
    if lens: cd.lens=lens
    cd.shift_x=sx; cd.shift_y=sy
def look(loc,to,**k):
    d=Vector(to)-Vector(loc); aim(loc,math.degrees(math.atan2(d.x,d.y)),-math.degrees(math.atan2(d.z,math.hypot(d.x,d.y))),**k)
def shot(path,w,h,spp):
    R.resolution_x=w; R.resolution_y=h; C.samples=spp; R.filepath=path; a=time.time(); bpy.ops.render.render(write_still=True); print('T',os.path.basename(path),round(time.time()-a,1),flush=True)
def world(stops,strength=1):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; L.new(tc.outputs['Generated'],sx.inputs[0]); L.new(sx.outputs[2],mr.inputs[0]); L.new(mr.outputs[0],r.inputs[0]); L.new(r.outputs[0],bg.inputs[0]); e=r.color_ramp.elements
    st=[((z+1)/2,c) for z,c in stops]; e[0].position,e[0].color=st[0][0],(*st[0][1],1); e[1].position,e[1].color=st[-1][0],(*st[-1][1],1)
    for p,c in st[1:-1]: q=e.new(p); q.color=(*c,1)
    bg.inputs[1].default_value=strength; return bg
def sun(energy,color,elev,azim,angle=.5):
    """azim: compass direction the light comes from, clockwise from +y"""
    l=bpy.data.lights.new('s','SUN'); l.energy=energy; l.color=color; l.angle=math.radians(angle); o=bpy.data.objects.new('s',l); d=Vector((math.sin(math.radians(azim))*math.cos(math.radians(elev)),math.cos(math.radians(azim))*math.cos(math.radians(elev)),math.sin(math.radians(elev)))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); col.objects.link(o); return o
class Batch:
    """many boxes and quads in one mesh, each with its own colour (attribute c) and glow (attribute e)"""
    def __init__(s,name='batch'): s.v=[]; s.f=[]; s.c=[]; s.e=[]; s.uv=[]; s.n=name
    def quad(s,p,c=(1,1,1),e=0,uv=((0,0),(1,0),(1,1),(0,1))):
        i=len(s.v); s.v+=p; s.f.append(tuple(range(i,i+len(p)))); s.c.append(c); s.e.append(e); s.uv+=list(uv)[:len(p)] if len(p)<=4 else [(0,0)]*len(p)
    def box(s,x0,x1,y0,y1,z0,z1,c=(1,1,1),e=0,skip=''):
        P_=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        for k,q in (('f',(0,1,5,4)),('r',(1,2,6,5)),('b',(2,3,7,6)),('l',(3,0,4,7)),('t',(4,5,6,7)),('d',(3,2,1,0))):
            if k not in skip: s.quad([P_[i] for i in q],c,e)
    def obj(s,m,T=None):
        me=bpy.data.meshes.new(s.n); me.from_pydata(s.v,[],s.f); 
        import numpy as np
        cnt=np.array([len(f) for f in s.f]); ca=me.color_attributes.new('c','FLOAT_COLOR','CORNER'); C_=np.ones((cnt.sum(),4),np.float32); C_[:,:3]=np.repeat(np.array(s.c,np.float32),cnt,0); ca.data.foreach_set('color',C_.ravel())
        ea=me.attributes.new('e','FLOAT','FACE'); ea.data.foreach_set('value',np.array(s.e,np.float32)); u=me.uv_layers.new(name='uv'); u.data.foreach_set('uv',np.array(s.uv,np.float32).ravel())
        me.materials.append(m); me.update(); o=bpy.data.objects.new(s.n,me); col.objects.link(o)
        if T is not None: o.matrix_world=T
        return o
def attrmat(n,r=.6,spec=.5,metal=0,glow=1.0,coat=0,noise=0,ns=1.0,trans=0):
    """colour from attribute c, emission = c * e * glow"""
    if n in M: return M[n]
    m=mat(n,(.8,.8,.8),r,spec=spec,metal=metal,coat=coat,trans=trans); N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); a=N.new('ShaderNodeAttribute'); a.attribute_name='c'; e=N.new('ShaderNodeAttribute'); e.attribute_name='e'; o=a.outputs['Color']
    if noise:
        g=N.new('ShaderNodeNewGeometry'); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=ns; t.inputs['Detail'].default_value=5; L.new(g.outputs['Position'],t.inputs['Vector']); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=1-noise; mr.inputs[4].default_value=1+noise; L.new(t.outputs[0],mr.inputs[0]); h=N.new('ShaderNodeHueSaturation'); L.new(o,h.inputs['Color']); L.new(mr.outputs[0],h.inputs['Value']); o=h.outputs[0]
    mr_=N.new('ShaderNodeMapRange'); mr_.inputs[1].default_value=0; mr_.inputs[2].default_value=.7; mr_.inputs[3].default_value=1; mr_.inputs[4].default_value=.06; L.new(e.outputs['Fac'],mr_.inputs[0]); vm=N.new('ShaderNodeVectorMath'); vm.operation='SCALE'; L.new(o,vm.inputs[0]); L.new(mr_.outputs[0],vm.inputs['Scale']); L.new(vm.outputs[0],b.inputs['Base Color']); L.new(a.outputs['Color'],b.inputs['Emission Color']); q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=glow; L.new(e.outputs['Fac'],q.inputs[0]); L.new(q.outputs[0],b.inputs['Emission Strength']); m.cycles.emission_sampling='NONE'; return m
def inst(src,x,y,z=0,rz=0,k=1,kz=None):
    o=bpy.data.objects.new(src.name,src.data); col.objects.link(o); o.location=(x,y,z); o.rotation_euler=(0,0,rz); o.scale=(k,k,kz or k); return o
def leaftree(name,seed=1,h=8.0,r=2.6,n=2600,leaf=.30,c=((.05,.10,.03),(.09,.15,.04)),trunk=(.16,.11,.08),shape='round',tr=.18,low=.32):
    """trunk, a few limbs and thousands of leaf quads"""
    g=random.Random(seed); b=Batch(name); t0=h*low; 
    def limb(p,q,r0,r1,k=5):
        d=(Vector(q)-Vector(p)); a=d.orthogonal().normalized(); e=d.normalized().cross(a); P0=[]; P1=[]
        for i in range(k): w=2*P*i/k; u=a*math.cos(w)+e*math.sin(w); P0.append(tuple(Vector(p)+u*r0)); P1.append(tuple(Vector(q)+u*r1))
        for i in range(k): j=(i+1)%k; b.quad([P0[i],P0[j],P1[j],P1[i]],trunk)
    limb((0,0,-.3),(0,0,h*.72),tr,tr*.35)
    bl=[]
    for i in range(9 if shape!='cone' else 0):
        a=g.random()*2*P; z=t0+(h-t0)*g.uniform(.12,.70); rr=r*g.uniform(.35,.72); q=(math.cos(a)*rr,math.sin(a)*rr,z+rr*.55); limb((0,0,z-rr*.3),q,tr*.4,tr*.12,4); bl.append((q,r*g.uniform(.38,.60)))
    bl.append(((0,0,h-r*.45),r*.62)); bl.append(((0,0,(t0+h)/2),r*.72))
    for i in range(n):
        if shape=='cone':
            f=g.random()**.62; z=t0+(h-t0)*(1-f); R_=r*f*g.uniform(.75,1.0)*(0.86+.14*math.sin(z*7)); a=g.random()*2*P; p=Vector((math.cos(a)*R_,math.sin(a)*R_,z-.25*R_)); nn=Vector((math.cos(a),math.sin(a),.7))
        elif shape=='column':
            z=t0+(h-t0)*g.random(); f=(z-t0)/(h-t0); R_=r*math.sin(P*(.10+.88*f))**.7*g.uniform(.75,1); a=g.random()*2*P; p=Vector((math.cos(a)*R_,math.sin(a)*R_,z)); nn=Vector((math.cos(a),math.sin(a),.4))
        else:
            c0,rr=g.choice(bl); d=Vector((g.gauss(0,1),g.gauss(0,1),g.gauss(0,1))).normalized(); p=Vector(c0)+d*rr*g.uniform(.72,1.05)*Vector((1,1,.78)).length/1.6; p=Vector(c0)+Vector((d.x,d.y,d.z*.8))*rr*g.uniform(.7,1.05); nn=d
        nn=(nn+Vector((g.gauss(0,.5),g.gauss(0,.5),g.gauss(0,.5)+.25))).normalized(); u=nn.orthogonal().normalized(); w=nn.cross(u); a=g.random()*P; u,w=u*math.cos(a)+w*math.sin(a),w*math.cos(a)-u*math.sin(a); s=leaf*g.uniform(.6,1.25); k=g.random()**1.3; cc=tuple(c[0][j]+(c[1][j]-c[0][j])*k for j in range(3))
        b.quad([tuple(p-u*s*.5),tuple(p+w*s*.32),tuple(p+u*s*.5),tuple(p-w*s*.32)],cc)
    return b
def leafmat(n='leafm',tl=.35,r=.55):
    """leaves: diffuse, some light through the blade"""
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); a=N.new('ShaderNodeAttribute'); a.attribute_name='c'; i=N.new('ShaderNodeObjectInfo'); h=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.78; mr.inputs[4].default_value=1.22; L.new(i.outputs['Random'],mr.inputs[0]); L.new(mr.outputs[0],h.inputs['Value']); mh=N.new('ShaderNodeMapRange'); mh.inputs[3].default_value=.485; mh.inputs[4].default_value=.515; L.new(i.outputs['Random'],mh.inputs[0]); L.new(mh.outputs[0],h.inputs['Hue']); L.new(a.outputs['Color'],h.inputs['Color'])
    d=N.new('ShaderNodeBsdfDiffuse'); t=N.new('ShaderNodeBsdfTranslucent'); x=N.new('ShaderNodeMixShader'); x.inputs[0].default_value=tl; L.new(h.outputs[0],d.inputs[0]); L.new(h.outputs[0],t.inputs[0]); L.new(d.outputs[0],x.inputs[1]); L.new(t.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); M[n]=m; return m
def palmtree(name,seed=1,h=9.0,L_=3.2,n=17,c=((.05,.10,.035),(.10,.16,.05)),trunk=(.20,.15,.11),lw=.055,ln=26):
    g=random.Random(seed); b=Batch(name); lean=g.uniform(-.03,.03); K=8; pr=[]
    for i in range(13): z=h*i/12; r=.20*(1.25-.45*i/12)*(1.0+.05*(i%2)); pr.append([(lean*z*z/h*6+r*math.cos(2*P*j/K),r*math.sin(2*P*j/K),z-.2) for j in range(K)])
    for i in range(12):
        for j in range(K): b.quad([pr[i][j],pr[i][(j+1)%K],pr[i+1][(j+1)%K],pr[i+1][j]],trunk)
    top=Vector((lean*h*6,0,h-.1))
    for q in range(n):
        a=q*2.39996+g.uniform(-.15,.15); up=g.uniform(-.55,1.35); l=L_*g.uniform(.85,1.1); d=Vector((math.cos(a),math.sin(a),0)); sd=Vector((-math.sin(a),math.cos(a),0)); pts=[]
        for i in range(ln+1): t=i/ln; pts.append(top+d*l*t*(1-.12*t)+Vector((0,0,1))*l*(up*.70*t-(.34+.40*max(up,0))*t*t))
        cc=tuple(c[0][j]+(c[1][j]-c[0][j])*g.random() for j in range(3))
        for i in range(ln):
            p0,p1=pts[i],pts[i+1]; b.quad([tuple(p0-sd*.018),tuple(p0+sd*.018),tuple(p1+sd*.012),tuple(p1-sd*.012)],trunk); t=i/ln
            if i<2: continue
            ll=l*.30*math.sin(P*min(1,.18+.86*t))**.7
            for s in (-1,1): dr=(sd*s*.86+d*.42+Vector((0,0,-.42-.35*t))).normalized(); w=(p1-p0).normalized()*lw; e=p0+dr*ll; b.quad([tuple(p0-w*.5),tuple(p0+w*.5),tuple(e)],cc,uv=((0,0),(1,0),(1,1)))
    return b
def many(src,P_,name='many'):
    """instances of src (object or list) at rows x,y,z,rz,scale: one parent mesh with a face per instance"""
    import numpy as np
    srcs=src if isinstance(src,(list,tuple)) else [src]; P_=np.asarray(P_,np.float64); out=[]
    pick=np.random.default_rng(len(P_)).integers(0,len(srcs),len(P_)) if P_.shape[1]<6 else P_[:,5].astype(int)%len(srcs)
    for i,s in enumerate(srcs):
        A=P_[pick==i]
        if not len(A): continue
        c,n=np.cos(A[:,3]),np.sin(A[:,3]); h=A[:,4]/2; v=np.zeros((len(A),4,3))
        for k,(a,b) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))): v[:,k,0]=A[:,0]+(a*c-b*n)*h; v[:,k,1]=A[:,1]+(a*n+b*c)*h; v[:,k,2]=A[:,2]
        me=bpy.data.meshes.new(name); me.from_pydata(v.reshape(-1,3).tolist(),[],np.arange(len(A)*4).reshape(-1,4).tolist()); me.update(); o=bpy.data.objects.new(name,me); col.objects.link(o); o.instance_type='FACES'; o.use_instance_faces_scale=True; o.show_instancer_for_render=False; o.show_instancer_for_viewport=False
        q=bpy.data.objects.new(s.name+'_i',s.data); col.objects.link(q); q.parent=o; out.append(o)
    return out
