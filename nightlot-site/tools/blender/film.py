"""The whole film as one function of time: at(t) places cars, cabin, lights and camera. Seconds of the clip."""
import sys, numpy as np
exec(open('/tmp/claude-0/s/394849311271/scratchpad/nl/world.py').read()); exec(open(S+'cars/obj/hero.py').read().replace('import bpy,math',''))
T0=[float(a) for a in sys.argv[2].split(',')] if len(sys.argv)>2 else []
def bs(m): return next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
def paint(m,c,metal=.35,r=.28,coat=1):
    b=bs(m); [m.node_tree.links.remove(l) for i in ('Base Color','Metallic','Roughness','Alpha','Emission Color','Normal') for l in list(b.inputs[i].links)]
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.02; b.inputs['Emission Strength'].default_value=0; b.inputs['Alpha'].default_value=1; b.inputs['Transmission Weight'].default_value=0
def glow(m,c,s): paint(m,c,0,.3,0); b=bs(m); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s
def glassy(m,a=.5): paint(m,(.006,.008,.01),0,.02,1); bs(m).inputs['Alpha'].default_value=a
def group(k):
    o=hero(k); e=bpy.data.objects.new(k,None); col.objects.link(e); M={}
    for x in o: x.parent=e; [M.setdefault(m.name.split('.')[0]+('.'+m.name.split('.')[1] if '.' in m.name else ''),m) for m in x.data.materials if m]
    return e,o,M
def drop(e,o,f): 
    k=[x for x in o if not f(x)]; [bpy.data.objects.remove(x) for x in o if x not in k]; return k
def bb(x): import numpy as np; q=np.empty(len(x.data.vertices)*3); x.data.vertices.foreach_get('co',q); q=q.reshape(-1,3); return q.min(0),q.max(0)
def plate(e,x,y,z,face,w=.50,s='NL 2027'):
    b=box(-w/2,w/2,-.006,.006,-.056,.056,mat('plw',(.75,.76,.78),.4)); t=text(s,0,-.009,-.028,.062,mat('plt',(.01,.03,.12),.5),800,'CENTER'); t.data.extrude=.001
    for q in (b,t): q.parent=e; q.matrix_parent_inverse=Matrix(); r=Matrix.Rotation(math.pi if face>0 else 0,4,'Z'); q.matrix_basis=Matrix.Translation((x,y,z))@r@q.matrix_basis
def wipe(x):   # takes the maker's lettering and badge off the boot and bonnet
    import bmesh; b=bmesh.new(); b.from_mesh(x.data); seen=set(); kill=[]
    for f in b.faces:
        if f in seen: continue
        S_=[f]; seen.add(f); I=[]
        while S_:
            g=S_.pop(); I.append(g)
            for ed_ in g.edges:
                for h in ed_.link_faces:
                    if h not in seen: seen.add(h); S_.append(h)
        P=[v.co for g in I for v in g.verts]; d=[max(p[i] for p in P)-min(p[i] for p in P) for i in range(3)]; c=[(max(p[i] for p in P)+min(p[i] for p in P))/2 for i in range(3)]
        if max(d)<.24 and abs(c[0])<.55 and abs(c[1])>1.7 and c[2]>.72: kill+=I
    bmesh.ops.delete(b,geom=kill,context='FACES'); b.to_mesh(x.data); b.free(); print('WIPED',len(kill),flush=True)
need=lambda a,b: (not T0) or any(a<=t<=b for t in T0)
R={}
if need(.5,3.8):
    e,o,M=group('def'); o=drop(e,o,lambda x: bb(x)[0][2]>2.12 or (x.data.materials[0].name.startswith('black_chrome') and (bb(x)[1][2]>1.55 or bb(x)[1][1]<-1.9)))
    blue=(.004,.030,.42); [paint(M[k],blue,.45,.22) for k in ('Material.005',) if k in M]; paint(M['Material'],blue,.45,.22)
    glassy(M['glass'],.62); glow(M['Material.006'],(1,.88,.68),14); paint(M['black_chrome'],(.012,.012,.014),.6,.25,.4); paint(M['chrome'],(.03,.03,.034),.7,.35,.2); paint(M['matteblack'],(.012,.012,.013),0,.55,0)
    for k in ('Material.007','Material.009'): glow(M[k],(1,.20,.015),.5)
    for x in o:   # lamps that face backwards are tail lights
        if x.data.materials[0]==M['Material.006'] and bb(x)[0][1]>1.5: x.data.materials[0]=mat('tail',(.5,0,0),.3,emit=(1,.006,.004),es=1.1)
    rim=mat('rim',(.02,.02,.022),.22,.8,1)
    for x in o:
        if x.data.materials[0]==M['Material'] and bb(x)[1][2]<1.2: x.data.materials[0]=rim
    bar=mat('bar',(.55,.56,.58),.18,1); blk=mat('blk',(.006,.006,.007),.5)
    for q in [box(-.44,.44,-2.285,-2.25,.80,1.22,blk)]+[box(x-.012,x+.012,-2.315,-2.28,.82,1.20,bar) for x in [-.40+i*.8/13 for i in range(14)]]+[box(-.46,.46,-2.32,-2.25,a,a+.025,bar) for a in (.785,1.2)]: q.parent=e
    lo=min(bb(x)[0][1] for x in o); hi=max(bb(x)[1][1] for x in o if x.data.materials[0]==M['Material.005']); print('NOSE',lo,hi,flush=True); plate(e,0,lo-.01,.62,-1)
    def disc(y0,y1,r,m,b=.03,k=64):   # spare wheel in its cover on the back door
        P=[(y0,r*.96),(y0+b,r),(y1-b,r),(y1-b*.3,r*.985),(y1,r*.93)]; v=[(p*math.cos(a)+.12,y,p*math.sin(a)+1.13) for y,p in P for a in [i*2*math.pi/k for i in range(k)]]; f=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(len(P)-1) for i in range(k)]+[tuple(range((len(P)-1)*k,len(P)*k))]; x=mesh('spare',v,f,m)
        for q in x.data.polygons: q.use_smooth=len(q.vertices)==4
        x.parent=e
    disc(hi-.02,hi+.20,.385,M['Material.005']); disc(hi+.19,hi+.206,.30,M['Material.005'],.004); disc(hi+.2,hi+.212,.075,rim,.003); plate(e,-.58,hi+.02,.72,1,.36); R['def']=e,o
if need(5.0,6.95):
    e,o,M=group('lux'); [paint(M[k],(.74,.76,.79),.05,.25) for k in ('Material.019',) if k in M]
    for k in ('Material.033','Material.054','Material.056','Material.041','Material.036','Material.047'): k in M and paint(M[k],(.02,.021,.024),.5,.3,.5)
    k='Material.005'; k in M and paint(M[k],(.02,.02,.022),.4,.3,.5); glow(M['Material.042'],(1,.004,.003),1.0); glow(M['Material.045'],(1,.004,.003),1.0); glow(M['Material.055'],(1,.90,.74),4); e.scale=(1.02,1,1.12); glassy(M['Material.016'],.85); hi=max(bb(x)[1][1] for x in o); R['lux']=e,o; plate(e,0,hi-.03,.52,1)
if need(7.2,8.6):
    e,o,M=group('gou'); paint(M['Paint'],(.003,.016,.33),.45,.22); glassy(M['Glass'],.8); glow(M['RearLED'],(1,.006,.004),1.6); glow(M['material'],(1,.88,.68),6); PB={x.data.materials[0].name[:12]:bb(x) for x in o}; wipe(next(x for x in o if x.data.materials[0].name.startswith('Chrome'))); o=drop(e,o,lambda x: x.data.materials[0].name.startswith(('Logo','NumberPlate'))); R['gou']=e,o; lo=min(bb(x)[0][1] for x in o); hi=max(bb(x)[1][1] for x in o); f,b=PB['NumberPlateF'],PB['NumberPlateR']; plate(e,0,f[0][1]-.004,(f[0][2]+f[1][2])/2,-1); plate(e,0,b[1][1]+.012,(b[0][2]+b[1][2])/2,1)
if need(3.65,5.2) or need(6.85,7.35) or need(8.5,9.6):
    e,o,M=group('cab'); CM=M; e.scale=(.43,)*3; R['cab']=e,o
    m=M['White_Leather']; N=m.node_tree.nodes; L=m.node_tree.links; v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=90; g=N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'],v.inputs['Vector']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.10; b.inputs['Distance'].default_value=.004; L.new(v.outputs[0],b.inputs['Height']); L.new(b.outputs[0],bs(m).inputs['Normal'])
    glassy(M['21_-_glass'],.06); SCR={}
    def panel_(f,x0,x1,z0,z1,yb,yt):
        x=mesh(f,[(x0,yb,z0),(x1,yb,z0),(x1,yt,z1),(x0,yt,z1)],[(0,1,2,3)],mat('ui'+f,(.004,.004,.005),.08,emit=(1,1,1),es=1.25),uv=[(0,0),(1,0),(1,1),(0,1)]); x.parent=e; m=x.data.materials[0]; g=m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.links.new(g.outputs[0],bs(m).inputs['Emission Color']); SCR[f]=g; return x
    panel_('scr',1.525,2.255,1.275,1.65,-.245,-.055)
    q=[x for x in o if x.name.split('.')[-1] in('012','013') and x.name.startswith('Solid1_01 - D')]; dm=mat('uidial',(.004,.004,.005),.08,emit=(1,1,1),es=1.4); N=dm.node_tree.nodes; L=dm.node_tree.links; g=N.new('ShaderNodeTexImage'); t=N.new('ShaderNodeTexCoord'); p=N.new('ShaderNodeSeparateXYZ'); c=N.new('ShaderNodeCombineXYZ'); L.new(t.outputs['Object'],p.inputs[0])
    for ax,lo,hi,i in (('X',.3,1.7,'X'),('Z',1.765,1.955,'Y')): r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; L.new(p.outputs[ax],r.inputs[0]); L.new(r.outputs[0],c.inputs[i])
    L.new(c.outputs[0],g.inputs[0]); L.new(g.outputs[0],bs(dm).inputs['Emission Color']); SCR['dial']=g
    for x in q: x.data.materials[0]=dm
import numpy as np
def trim_(v):
    for f,g in SCR.items(): g.image=img(HERE+f'{f}_{v}.png')
    A={'wine':((.046,.0035,.009),(.020,.002,.004),(1,.62,.30),2.0),'red':((.013,.013,.015),(.007,.007,.008),(1,.01,.01),9),'ice':((.62,.63,.65),(.010,.011,.014),(.04,.20,1),9)}[v]
    for n,m in CM.items():
        b=bs(m)
        if not b: continue
        if n=='White_Leather': b.inputs['Base Color'].default_value=(*A[0],1); b.inputs['Roughness'].default_value=.42
        elif n in('Blue_Leather','Wheel','Alcantara','Carpet') or n.startswith('Material_2') and b.inputs['Base Color'].default_value[0]<.2: b.inputs['Base Color'].default_value=(*A[1],1); b.inputs['Roughness'].default_value=.5
        elif n in('Mood_lighting','Material_69'): b.inputs['Emission Color'].default_value=(*A[2],1); b.inputs['Emission Strength'].default_value=A[3]; b.inputs['Base Color'].default_value=(*A[2],1)
        elif n in('Blank_Screens','01_-_Default'): b.inputs['Base Color'].default_value=(.008,.009,.012,1); b.inputs['Emission Strength'].default_value=0; b.inputs['Roughness'].default_value=.2
        elif n=='Material_3042': b.inputs['Base Color'].default_value=(.01,.012,.016,1); b.inputs['Emission Color'].default_value=(*A[2],1); b.inputs['Emission Strength'].default_value=.10
        elif n=='Material_59' and v=='wine': b.inputs['Base Color'].default_value=(.075,.024,.009,1); b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.32; b.inputs['Coat Weight'].default_value=1
        elif n in('Satin_Metal','02_-_Default','Material_59','Material_1063'): c=(.46,.38,.29) if v=='wine' else (.32,.33,.35); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.28
def area(n,sz,c):
    l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size,l.size_y=sz; l.color=c; o=bpy.data.objects.new(n,l); col.objects.link(o); return o
top=area('top',(9,5),(.72,.84,1)); key=area('key',(3,1.6),(1,.66,.34)); cabl=area('cabl',(.7,.5),(1,.86,.7))
def put(o,p,t,e): o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.data.energy=e; o.hide_render=e<=0
ss=lambda t,a,b: (lambda k:k*k*(3-2*k))(max(0,min(1,(t-a)/(b-a))))
mix=lambda a,b,k:[x+(y-x)*k for x,y in zip(a,b)]
def keys(t,K):
    if t<=K[0][0]: return K[0][1]
    for (a,p),(b,q) in zip(K,K[1:]):
        if t<=b: return mix(p,q,ss(t,a,b))
    return K[-1][1]
import time; print('CARS',time.process_time(),flush=True); cars(); print('READY',time.process_time(),flush=True)
TR=[(x,x.location.x) for x in bpy.data.objects if x.name.startswith('trail')]
A0,A1=(16,-41,12.6),(1.2,8,3.7)
HX,HY=-6.5,7.5
BG=w.node_tree.nodes['Background'].inputs[1]
def at(t):
    for k,(e,o) in R.items():
        on={'def':t<3.7,'lux':5.12<=t<6.88,'gou':7.32<=t<8.55,'cab':3.7<=t<5.13 or 6.88<=t<7.32 or t>=8.55}[k]
        for x in e.children: x.hide_render=not on
    cam.dof.use_dof=t>1.45; put(cabl,(0,0,1),(0,0,0),0); put(key,(0,0,1),(0,0,0),0); put(top,(0,0,9),(0,0,0),0)
    def ride(k,c,nose,K,h=.78):
        """K: time -> camera azimuth, distance, height, lens, look height, sideways look"""
        e=R[k][0]; e.location=(*c,0); e.rotation_euler=(0,0,math.radians(nose)); az,d,z,l,lz,sx=keys(t,K); a=math.radians(az); r=Vector((math.cos(a),math.sin(a),0)); p=Vector((c[0]+d*math.sin(a),c[1]-d*math.cos(a),z)); q=Vector((*c,lz))+r*sx; aim(p,q,l); cam.dof.focus_distance=(q-p).length*.86; cam.dof.aperture_fstop=1.6
        put(top,(c[0],c[1],5.2),(c[0],c[1],0),200); put(key,p+Vector((0,0,2.4))-r*3.4,(*c,.7),520)
    if t<1.5:
        for i,(x,l) in enumerate(TR): x.location.x=l+(t-.3)*(16 if i%2 else -13)
        c=(HX,HY); BG.default_value=1.9; e=R['def'][0] if 'def' in R else None; k=ss(t,.75,1.55); aim(mix(A0,(HX+3,-4.5,2.4),k),mix(A1,(HX,HY+2,1.2),ss(t,.6,1.3)),30+2*k)
        if e: n=math.radians(-40); g=9*(1-ss(t,.7,1.6)); e.location=(c[0]-g*math.sin(n),c[1]+g*math.cos(n),0); e.rotation_euler=(0,0,n)
        put(top,(HX,HY,5.2),(HX,HY,0),200*k)
    elif t<3.7: (setattr(BG,'default_value',1.2),ride('def',(HX,HY),-40,[(1.5,(2,6.7,.95,33,1.32,-.45)),(2.35,(-3,6.2,.85,33,1.30,-.45)),(2.95,(52,6.5,1.0,33,1.22,0)),(3.25,(92,6.6,1.05,33,1.25,-.25)),(3.7,(98,6.2,1.05,33,1.25,-.3))]))
    elif t<5.13 or 6.88<=t<7.32 or t>=8.55:
        e=R['cab'][0]; o=Vector((HX,HY,.42)); BG.default_value=.8; e.location=o; n=math.radians(38 if t<3.93 else 20 if t<8 else 52); e.rotation_euler=(0,0,n); W=lambda p: o+Matrix.Rotation(n,3,'Z')@(Vector(p)*.43)
        if t<3.93: trim_('wine'); k=ss(t,3.7,3.95); p,q,l=mix((.42,-1.75,2.42),(.5,-1.5,2.38),k),(1.75,.5,1.42),17
        elif t<5.13: trim_('wine'); k=(t-3.93)/1.2; p,q,l=mix((2.8,-2.1,2.52),(2.5,-2.3,2.38),k),mix((.95,-3.5,1.3),(.9,-3.6,1.32),k),17
        elif t<7.4: trim_('red'); k=(t-6.88)/.44; p,q,l=mix((1.55,-1.35,2.35),(1.42,-1.2,2.3),k),(1.28,.3,1.5),19
        else: trim_('ice'); k=ss(t,8.55,9.6); p,q,l=mix((1.85,-1.5,2.45),(1.16,-1.0,2.2),k),mix((1.5,.4,1.45),(1.08,.3,1.55),k),20
        aim(W(p),W(q),l); cam.dof.use_dof=not 3.93<=t<5.13; cam.dof.focus_distance=(W((1,0,1.75))-W(p)).length; cam.dof.aperture_fstop=2.4; put(cabl,W((1.8,-1.4,2.75)),W((1.8,-1.6,.5)),22 if t<5.2 else 9 if t<7.4 else 14)
    elif t<6.88: (setattr(BG,'default_value',.6),ride('lux',(HX+1,HY-1),40,[(5.13,(4,6.0,1.05,33,.95,.1)),(5.35,(-20,5.2,1.0,33,.92,.1)),(5.75,(-88,5.2,1.15,33,.92,0)),(6.1,(-104,4.9,1.2,33,.92,-.35)),(6.88,(-110,4.6,1.15,33,.92,-.35))]))
    else: (setattr(BG,'default_value',.5),ride('gou',(HX,HY-3),42,[(7.32,(12,5.8,1.15,33,.85,.1)),(7.5,(4,5.5,1.15,33,.82,.1)),(7.85,(-84,5.6,1.2,33,.85,0)),(8.1,(-100,5.4,1.35,33,.82,-.2)),(8.55,(-106,5.1,1.35,33,.82,-.2))]))
if __name__=='__main__' and T0:
    W_,H_,SP,TH=[int(v) for v in sys.argv[3].split(',')]; out=sys.argv[1]; os.makedirs(HERE+out,exist_ok=True)
    for t in T0:
        f=HERE+f'{out}/{round(t*1000):05d}.png'
        if os.path.exists(f): continue
        at(t); bpy.context.view_layer.update(); render(f,W_,H_,SP,TH); print('DONE',t,flush=True)
