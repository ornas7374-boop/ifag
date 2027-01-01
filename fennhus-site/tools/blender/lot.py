# ground, planting, light, camera, time
def gnd_mat():
    m=mat('ground',(.3,.2,.12),.95); N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); g=N.new('ShaderNodeNewGeometry')
    def tx(p,s,tint,val,rot=0):
        mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/s,)*3; mp.inputs['Rotation'].default_value=(0,0,rot); L.new(g.outputs['Position'],mp.inputs[0]); t=N.new('ShaderNodeTexImage'); t.image=img(find('t',p)); L.new(mp.outputs[0],t.inputs[0]); h=N.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value=val; L.new(t.outputs[0],h.inputs['Color']); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L.new(h.outputs[0],x.inputs[6]); x.inputs[7].default_value=(*tint,1); return x.outputs[2]
    def mix(f,a,c): x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(f,x.inputs[0]); L.new(a,x.inputs[6]); L.new(c,x.inputs[7]); return x.outputs[2]
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.22; nz.inputs['Detail'].default_value=6; L.new(g.outputs['Position'],nz.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.42; r.inputs[2].default_value=.6; L.new(nz.outputs[0],r.inputs[0])
    d=mix(r.outputs[0],tx('brown_mud_dry_d.jpg',4.3,(1.02,.70,.45),.95),tx('park_dirt_d.jpg',3.1,(.80,.52,.33),.75,.7))
    # tyre tracks
    gr=tx('leafy_grass_d.jpg',3.0,(.60,.95,.26),1.0); gr2=tx('leafy_grass_d.jpg',11,(.60,.95,.26),1.0,.5); gg=mix(r.outputs[0],gr,gr2)
    # lot ellipse mask
    e=N.new('ShaderNodeVectorMath'); e.operation='SUBTRACT'; e.inputs[1].default_value=(12.5,-3.5,0); L.new(g.outputs['Position'],e.inputs[0]); s=N.new('ShaderNodeVectorMath'); s.operation='DIVIDE'; s.inputs[1].default_value=(19.5,17,1e6); L.new(e.outputs[0],s.inputs[0]); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(s.outputs[0],ln.inputs[0]); a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.35; L.new(nz.outputs[0],a.inputs[0]); L.new(ln.outputs['Value'],a.inputs[2])
    k=N.new('ShaderNodeMapRange'); k.inputs[1].default_value=1.12; k.inputs[2].default_value=1.22; L.new(a.outputs[0],k.inputs[0])
    sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sp.inputs[0]); v=N.new('ShaderNodeValue'); v.name='WIPE'; WIPES['lawn']=[v]; c=N.new('ShaderNodeMath'); c.operation='LESS_THAN'; L.new(sp.outputs[0],c.inputs[0]); L.new(v.outputs[0],c.inputs[1]); mx=N.new('ShaderNodeMath'); mx.operation='MAXIMUM'; L.new(k.outputs[0],mx.inputs[0]); L.new(c.outputs[0],mx.inputs[1])
    o=mix(mx.outputs[0],d,gg); L.new(o,b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.03; L.new(o,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
gm=gnd_mat()
# gently rough ground, finer near the camera
n=300; V=[];Fq=[]
for j in range(n+1):
    for i in range(n+1):
        x=-23+70*i/n; y=-24+46*j/n; h=noise.fractal(Vector((x*.35,y*.35,3)),1,2,5)*.075+noise.noise(Vector((x*1.7,y*1.7,9)))*.03
        if -1<x<27 and -3<y<9: h=min(h,0)-.03
        # wheel ruts running across the front
        for yy in (-7.2,-9.0,-13.1,-15.0): d_=abs(y-yy-.5*math.sin(x*.16+yy)); h-=(.085+.03*math.sin(x*9))*math.exp(-(d_/.2)**2); h+=.055*math.exp(-((d_-.40)/.15)**2)
        V.append((x,y,h-.02))
for j in range(n):
    for i in range(n): a=j*(n+1)+i; Fq.append((a,a+1,a+n+2,a+n+1))
GND=mesh('gnd',V,Fq,gm,True)
mesh('gfar',[(-60,-60,-.12),(90,-60,-.12),(90,30,-.12),(-60,30,-.12)],[(0,1,2,3)],gm)
# clods, stones and offcuts
_v=[];_f=[]
for i in range(3400):
    x,y=random.uniform(-9,34),-3.2-abs(random.gauss(0,1))*6.5; r_=random.uniform(.012,.05)*(1.6 if random.random()<.06 else 1); k=len(_v); c=Vector((x,y,-.0))
    for d in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,.7),(0,0,-.7)): _v.append(tuple(c+Vector(d)*r_*random.uniform(.6,1.2)))
    _f+=[(k+a,k+b,k+e) for a,b,e in ((0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5))]
S(mesh('clod',_v,_f,mat('clod',(.17,.085,.045),1)),0,end=13.5)
S(boxes([(x,x+l,y,y+.09,-.01,.03) for x,y,l in ((3,-4.2,.9),(9.4,-4.7,.6),(16,-4.0,1.2),(17.1,-4.3,.5),(1.2,-3.8,.5),(12.6,-3.7,.8))],lum2),4.2,end=12.9)
def flat(poly,m,z,t0,end=None,th=.03):
    F=Face((0,0,0),(1,0,0),(0,1,0)); return S(slab(F,poly,m,z-th,th),t0,.01,end=end)
def blob(pts,n=8):
    P_=[Vector(p) for p in pts]; o=[]
    for i in range(len(P_)):
        a,b,c,d=P_[i-1],P_[i],P_[(i+1)%len(P_)],P_[(i+2)%len(P_)]
        for k in range(n): t=k/n; q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); o.append((q.x,q.y))
    return Polygon(o).buffer(0)
drv=blob([(21.2,.9),(26.4,.9),(29,-3),(36,-8),(36,-12),(26,-7.5),(21.4,-4)])
walk=blob([(5.6,-3.2),(7.7,-3.2),(8.1,-4.3),(12,-5.2),(18,-5.4),(23,-4.9),(23,-6.2),(17,-6.7),(11,-6.5),(6.6,-5.9),(5.5,-4.6)])
bed=blob([(-.8,-2.4),(5.3,-2.4),(5.4,-4.6),(6.4,-6.0),(9,-6.6),(9.5,-8.3),(6.5,-9.1),(3.2,-8.2),(1.5,-6.2),(-.9,-5.0),(-1.6,-3.6)]).union(blob([(7.95,-2.4),(13.2,-2.4),(13.2,-2.7),(20.9,-2.8),(21.1,-4.2),(17,-5.2),(12.4,-5.1),(8.4,-4.2)]))
S(boxes([],gravel) or box(0,.01,0,.01,-2,-1.9,gravel,0),99)
gravp=wm(gravel,(-1,0,0),'gravel',noise_=1.2); slab(Face((0,0,0),(1,0,0),(0,1,0)),drv.union(blob([(6.5,-4.2),(10,-3.6),(13.2,-4.4),(17,-3.7),(21.5,-3.6),(24,-5),(21,-6.4),(16.5,-5.9),(13,-7.0),(9.5,-6.2),(7.2,-6.0)])),gravp,-.02,.04); GR=col.objects[-1]
flat(drv,pave,.045,13.55); flat(bed.difference(walk),mulch,.06,13.6,th=.08); flat(walk.difference(bed.buffer(-9)),pave,.075,14.05)
# grass blades: 4 tiles instanced
bl=mat('blade',(.060,.19,.012),.6,var=.22); nt=next(x for x in bl.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); nt.inputs['Transmission Weight'].default_value=0
TILE=[]
for k in range(3):
    v=[];f=[]
    for i in range(3600):
        x,y=random.random()*1.5,random.random()*1.5; h=random.uniform(.035,.075); a=random.random()*6.283; w=.0045; dx,dy=math.cos(a)*w,math.sin(a)*w; lx,ly=random.gauss(0,.022),random.gauss(0,.022); q=len(v); v+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x+lx+dx*.6,y+ly+dy*.6,h*.65),(x+lx-dx*.6,y+ly-dy*.6,h*.65),(x+lx*2.1,y+ly*2.1,h)]; f+=[(q,q+1,q+2,q+3),(q+3,q+2,q+4)]
    me=bpy.data.meshes.new('tile'); me.from_pydata(v,[],f); me.materials.append(bl); TILE.append(me)
from shapely.geometry import Point
from shapely.prepared import prep
hard=unary_union([bed,walk,drv,R_(-.1,W+.1,-2.6,D+.2),R_(WX0-.1,WX1+.1,WY-.1,D+.2),R_(WX1,GX1+.1,GY-.5,GD+.2),R_(5.2,8.1,-3.5,-2.3)]); hp=prep(hard.buffer(.25))
def lot(x,y): return math.hypot((x-12.5)/19.5,(y+3.5)/17)
i=0; x=-16.
while x<40:
    y=-17.5
    while y<9:
        c=(x+.75,y+.75); inh=hp.intersects(sbox(x,y,x+1.5,y+1.5))
        if inh and not hard.contains(sbox(x,y,x+1.5,y+1.5)):  # partial tile: trimmed copy
            hq=prep(hard); src=TILE[i%3]; vs=src.vertices; keep=[p for p in src.polygons if not hq.contains(Point(vs[p.vertices[0]].co.x+x,vs[p.vertices[0]].co.y+y))]
            ix={};v=[];f=[]
            for p in keep:
                q=[]
                for vi in p.vertices:
                    if vi not in ix: ix[vi]=len(v); v.append(tuple(vs[vi].co))
                    q.append(ix[vi])
                f.append(q)
            me=bpy.data.meshes.new('tp'); me.from_pydata(v,[],f); me.materials.append(bl)
        elif not inh: me=TILE[i%3]
        else: me=None
        if me:
            o=bpy.data.objects.new('tile',me); o.location=(x,y,-.03); col.objects.link(o)
            if lot(*c)<1.02: S(o,13.35+.35*max(0,min(1,(x+10)/45)),.01)
        i+=1; y+=1.5
    x+=1.5
# shrubs
def bush(x,y,r,h,t0,c=(.045,.12,.022),leaf=.05,nl=None):
    """clipped evergreen: many small leaves over an egg"""
    m=mat('bush%d'%int(c[0]*1000),c,.55,var=.0); v=[];f=[]; n=nl or int(2600*(r/.35)**1.5)
    for i in range(n):
        u=random.uniform(-.55,1);a=random.random()*6.283; s=math.sqrt(max(0,1-u*u)); rr=random.uniform(.80,1.06)*(1+.10*noise.noise(Vector((math.cos(a)*s*2.2+x,math.sin(a)*s*2.2+y,u*2.2)))*2); p=Vector((math.cos(a)*s*r*rr,math.sin(a)*s*r*rr,h*(.42+.55*u*rr))); d=(p-Vector((0,0,h*.35))).normalized(); d=(d+Vector((random.gauss(0,.5),random.gauss(0,.5),random.gauss(.25,.5)))).normalized(); q=d.cross(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))).normalized(); l=leaf*random.uniform(.6,1.2); w=l*.36; k=len(v); v+=[tuple(p),tuple(p+d*l*.5+q*w),tuple(p+d*l),tuple(p+d*l*.5-q*w)]; f.append((k,k+1,k+2,k+3))
    o=mesh('bush',v,f,m); o.location=(x,y,.03); lathe([(0,h*.06),(r*.6,h*.2),(r*.72,h*.45),(r*.5,h*.75),(0,h*.86)],mat('bushin',(.012,.03,.008),1),(x,y,.03),14); S([o,col.objects[-1]],t0,.25,(0,0,-h*.6)); return o
def tuft(x,y,h,t0,c=(.30,.34,.05)):
    v=[];f=[]; m=mat('tuft%d'%int(c[0]*1000),c,.6)
    for i in range(170):
        a=random.random()*6.283; b=random.uniform(.3,1.15); l=h*random.uniform(.7,1.15); w=.006; d=Vector((math.cos(a),math.sin(a),0)); q=Vector((-d.y,d.x,0))*w; P0=Vector((random.gauss(0,.03),random.gauss(0,.03),0)); k=len(v)
        for s in (0,.35,.7,1): p=P0+d*l*b*.75*s**1.6+Vector((0,0,l*(s-.42*b*s*s*1.1))); v+=[tuple(p-q*(1-s*.85)),tuple(p+q*(1-s*.85))]
        f+=[(k+j,k+j+1,k+j+3,k+j+2) for j in (0,2,4)]
    o=mesh('tuft',v,f,m); o.location=(x,y,.04); S(o,t0,.2,(0,0,-h*.5))
for x,y,r,h in ((4.75,-3.0,.36,.95),(8.75,-3.0,.36,.95),(1.4,-3.2,.33,.5),(2.6,-3.3,.33,.5),(3.7,-3.2,.3,.46),(10.0,-3.2,.33,.52),(11.2,-3.2,.33,.52),(12.4,-3.3,.33,.52)): bush(x,y,r,h,13.75+x*.01)
for x,y,r,h in ((.2,-3.1,.32,.5),(14.6,-3.6,.34,.5),(16.0,-3.7,.34,.5),(17.6,-3.7,.34,.5),(18.9,-3.6,.34,.5),(4.6,-7.6,.36,.5),(6.4,-7.9,.36,.5),(7.9,-7.7,.36,.5),(3.4,-6.7,.34,.5)): bush(x,y,r,h,14.15+x*.01)
for x in (13.7,20.4): bush(x,-3.3,.17,1.5,14.2,(.05,.13,.03),nl=1500)
for x,y in ((2.4,-5.4),(3.2,-7.6),(4.0,-8.0),(5.4,-8.2),(5.2,-7.2),(6.9,-8.5),(7.2,-7.1),(8.6,-7.9),(8.4,-7.1),(4.3,-6.4),(1.0,-4.5),(2.1,-4.2),(3.6,-4.3),(9.3,-3.9),(10.6,-4.1),(12.0,-4.3),(13.6,-4.3),(15.3,-4.5),(16.8,-4.6),(18.3,-4.5),(19.8,-4.2),(.2,-4.2)): tuft(x,y,random.uniform(.34,.46),14.2+x*.012)
for x in (24.5,26.6,28.4): tuft(x,-5.6-(x-24.5)*.5,.4,14.3)
# small spruces at the left edge, as in the clip
def spruce(x,y,h,r):
    m=mat('spruce',(.030,.065,.022),.7); v=[];f=[]
    for i in range(int(16000*h/2)):
        k=random.random()**.7; z=h*(1-k); a=random.random()*6.283; rr=r*k*(.55+.45*abs(math.sin(z*7+a*.5)))*random.uniform(.5,1); p=Vector((math.cos(a)*rr,math.sin(a)*rr,z)); d=Vector((math.cos(a),math.sin(a),random.uniform(-.3,.35))).normalized(); l=random.uniform(.05,.12); q=d.cross(Vector((0,0,1)))*l*.16; j=len(v); v+=[tuple(p-q),tuple(p+d*l),tuple(p+q)]; f.append((j,j+1,j+2))
    o=mesh('sp',v,f,m); o.location=(x,y,0)
for a in ((-6.6,6.5,2.3,.85),(-4.6,8.5,2.6,.9),(-8.6,9,3.0,1.0),(29.5,8,2.2,.8)): spruce(*a)
# ---------------------------------------------------------------- light
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(find('hp','kloofendal_28d_misty_puresky.hdr')); mp=N.new('ShaderNodeMapping'); tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0]); hs=N.new('ShaderNodeHueSaturation'); L.new(e.outputs[0],hs.inputs['Color']); wt=N.new('ShaderNodeMix'); wt.data_type='RGBA'; wt.blend_type='MULTIPLY'; wt.inputs[0].default_value=1; wt.inputs[7].default_value=(1,1,1,1); L.new(hs.outputs[0],wt.inputs[6]); L.new(wt.outputs[2],bg.inputs[0])
HROT=float(os.environ.get('HROT','-108')); mp.inputs['Rotation'].default_value=(0,0,math.radians(HROT))
# the wood behind the lot: a curved picture 36 m from the camera
tm=bpy.data.materials.new('wood'); tm.use_nodes=True; tn=tm.node_tree.nodes; tl=tm.node_tree.links; tn.clear(); to=tn.new('ShaderNodeOutputMaterial'); te=tn.new('ShaderNodeEmission'); tt=tn.new('ShaderNodeBsdfTransparent'); tx_=tn.new('ShaderNodeMixShader'); ti=tn.new('ShaderNodeTexImage'); ti.image=img(HS+'/trees.png'); ti.extension='EXTEND'; tw=tn.new('ShaderNodeMix'); tw.data_type='RGBA'; tw.blend_type='MULTIPLY'; tw.inputs[0].default_value=1; tl.new(ti.outputs[0],tw.inputs[6]); tl.new(tw.outputs[2],te.inputs[0]); te.inputs[1].default_value=float(os.environ.get('TREE','1.1')); tl.new(ti.outputs[1],tx_.inputs[0]); tl.new(tt.outputs[0],tx_.inputs[1]); tl.new(te.outputs[0],tx_.inputs[2]); tl.new(tx_.outputs[0],to.inputs[0])
RD=36.; Hh_=RD*math.tan(math.radians(31.0)); v=[];f=[];uv=[]
for i in range(81):
    k=i/80; a=math.radians(3.4+(k-.5)*102); 
    for z,q in ((-.05,0),(Hh_,1)): v.append((9.4+RD*math.sin(a),-23.4+RD*math.cos(a),z)); uv.append((k,q))
for i in range(80): f.append((2*i,2*i+2,2*i+3,2*i+1))
wo=mesh('woodcard',v,f,tm); ul=wo.data.uv_layers.new(name='uv')
for l in wo.data.loops: ul.data[l.index].uv=uv[l.vertex_index]
wo.visible_shadow=False
sl=bpy.data.lights.new('sun','SUN'); sun=bpy.data.objects.new('sun',sl); col.objects.link(sun); sl.angle=math.radians(1.2); sl.energy=2.6; sl.color=(1,.90,.76); sun.rotation_euler=(math.radians(52),0,math.radians(38))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.sensor_width=36; cam.clip_end=3000
CAMK=(9.4,-23.4,6.25,.06,-.032,740.)
def setcam(x,y,z,yaw,pit,f): co.location=(x,y,z); co.rotation_euler=(P/2+pit,0,-yaw); cam.lens=f/994*36
setcam(*CAMK)
SKY=float(os.environ.get('SKY','1.3'))
def ss(a,b,x): k=max(0,min(1,(x-a)/(b-a))); return k*k*(3-2*k)
def lin(a,b,x): return max(0,min(1,(x-a)/(b-a)))
WT={}
def zwipe(name,t0,t1,lo,hi): WT[name]=(t0,t1,lo,hi)
for n,t0,t1,lo,hi in (('low',8.3,8.65,0,4),('w',8.35,8.9,0,9.2),('sw',8.4,8.9,0,4.5),('bl',8.65,9.1,4,10.8),('mid',8.7,9.0,4.3,7.8),('br',8.95,9.45,4,10.8),('sb',8.7,9.0,4.3,7.8),('sr',8.95,9.3,4.3,7.8),('g',8.6,9.0,0,4)): zwipe('wrap_'+n,t0,t1,lo,hi)
def rng(F,p): a=[F.p(x,y).dot(F.v) for x,y in ((0,p.bounds[1]),(0,p.bounds[3]))]; return a[0]-.02,a[1]+.06
RT={'porch':(9.55,9.85),'main':(9.65,10.25),'mainb':(9.65,10.25),'bll':(9.7,10.2),'blr':(9.7,10.2),'brl':(9.75,10.25),'brr':(9.75,10.25),'side':(9.8,10.3),'sideb':(9.8,10.3),'wl':(9.75,10.3),'wr':(9.75,10.3),'gar':(9.85,10.25),'garb':(9.85,10.25)}
for n,F,p,t in ROOFS: lo,hi=rng(F,p); zwipe('shing_'+n,*RT[n],lo,hi); zwipe('ice_'+n,8.2,8.35,lo,hi)
for n,t0,t1,lo,hi in (('side_up',10.7,11.15,-10.9,-4),('side_w',10.75,11.15,-9.1,-4.2),('side_mid',10.8,11.1,-7.8,-4.2),('side_low',12.35,12.85,-4.5,0.3),('stone',13.25,13.6,-.2,22),('gravel',12.6,13.0,-36,-5),('lawn',13.35,13.7,-30,48)): zwipe(n,t0,t1,lo,hi)
def at(t):
    for o,t0,dur,vec,end,base in ANIM:
        on=t>=t0 and (end is None or t<end)
        o.hide_render=not on; 
        if on: k=min(1,(t-t0)/max(dur,1e-3)); k=1-(1-k)**3; o.location=base+vec*(1-k)
    for n,vs in WIPES.items():
        t0,t1,lo,hi=WT[n]
        for v in vs: v.outputs[0].default_value=lo-1 if t<t0 else hi+1 if t>=t1 else lo+(hi-lo)*(t-t0)/(t1-t0)
    for o,n in ROLL: t0,t1,lo,hi=WT[n]; o.hide_render=not(t0-.25<t<t1); o.location.z=max(lo+(.7 if lo==0 else .35),lo+(hi-lo)*(t-t0)/(t1-t0))
    GR.hide_render=t<12.55 or t>13.5
    on=ss(14.35,14.9,t); g=ss(11.2,15,t)
    for m,e_ in ((warmw,1.3),(bulb,38)): next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=e_*on
    for q in LAN: q.data.energy=(75 if q.data.type=='POINT' else 85)*on
    # late light: cooler first, honey at the end
    sl.energy=4.2-1.0*g; sl.color=(1,.90-.14*g,.76-.26*g); sun.rotation_euler=(math.radians(52+10*g),0,math.radians(38+6*g)); wt.inputs[7].default_value=(1+.10*g,1-.03*g,1-.24*g,1); bg.inputs[1].default_value=SKY*(1.0-.1*g); tw.inputs[7].default_value=(1+.12*g,1-.02*g,1-.22*g,1)
    # push in to the porch
    k=ss(15.1,16.75,t); A=Vector(CAMK[:3]); B=Vector((6.62,-6.6,2.05)); setcam(*(A.lerp(B,k)),CAMK[3]*(1-k),CAMK[4]*(1-k)-.078*k,740-20*k)
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.device='CPU'; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.diffuse_bounces=3; C.glossy_bounces=3; C.transparent_max_bounces=24; C.caustics_reflective=C.caustics_refractive=False; C.sample_clamp_indirect=4; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; R.use_persistent_data=True; R.threads_mode='FIXED'; R.threads=4
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=float(os.environ.get('EXP','.45'))
R.image_settings.file_format='PNG'
def shot(p,w_,h_,spp): R.resolution_x=w_; R.resolution_y=h_; C.samples=spp; R.filepath=p; t_=time.time(); bpy.ops.render.render(write_still=True); print('T',p.split('/')[-1],round(time.time()-t_,1),flush=True)
