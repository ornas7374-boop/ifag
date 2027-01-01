import bpy,numpy as np,sys,math
from mathutils import Vector
res=640; sam=14
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=sam; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2
S.render.resolution_x=res; S.render.resolution_y=int(res*.8); S.view_settings.view_transform='Standard'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.55,.57,.62,1)
def mat(n,c,r,coat=0,m=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r if n!='shadow' else .16; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08; return M
MS=[mat('shell',(.01,.01,.016),.13,1),mat('rib',(.02,.02,.03),.4),mat('lining',(.006,.006,.012),.3,.5),mat('strap',(.01,.01,.014),.5)]
root=bpy.data.objects.new('root',None); S.collection.objects.link(root)
Z=np.load('jacket.npz')
for k in Z.files:
    n,p,per=k.split('|'); X=Z[k]; a,b,_=X.shape; per=int(per); I=np.arange(a*b).reshape(a,b); I2=np.vstack([I,I[:1]]) if per else I
    F=np.stack([I2[:-1,:-1],I2[1:,:-1],I2[1:,1:],I2[:-1,1:]],-1).reshape(-1,4)
    m=bpy.data.meshes.new(n); m.from_pydata(X.reshape(-1,3).tolist(),[],F.tolist()); m.polygons.foreach_set('use_smooth',[True]*len(F)); m.materials.append(MS[int(p)]); o=bpy.data.objects.new(n,m); o.parent=root; S.collection.objects.link(o)

S.render.film_transparent=True
W.node_tree.nodes['Background'].inputs[1].default_value=.55
def area(loc,sz,col,pw,tgt=(0,0,2)):
    L=bpy.data.lights.new('a','AREA'); L.shape='RECTANGLE'; L.size,L.size_y=sz; L.color=col; L.energy=pw; o=bpy.data.objects.new('a',L); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
area((-6,-9,7),(3,5),(1,1,1),1500); area((8,-4,4),(2,6),(1,1,1),700); area((0,6,9),(9,2),(1,1,1),900)
cam=bpy.data.cameras.new('c'); cam.lens=62; o=bpy.data.objects.new('c',cam); o.location=(0,-17,3.2); o.rotation_euler=(math.radians(86.6),0,0); S.collection.objects.link(o); S.camera=o
C=dict(bone=((.80,.74,.62),(.30,.24,.16),(.72,.66,.54),(.02,.02,.02)),violet=((.26,.07,.80),(.06,.01,.2),(.2,.05,.62),(.2,.05,.62)),moss=((.10,.17,.05),(.02,.035,.01),(.08,.13,.04),(.8,.35,.02)),acid=((.62,.95,.01),(.22,.36,.0),(.62,.95,.01),(.62,.95,.01)),pink=((.95,.30,.55),(.75,.02,.16),(.9,.12,.36),(.02,.02,.02)),flare=((.95,.10,.006),(.42,.02,.0),(.95,.10,.006),(.95,.08,.006)),shadow=((.012,.012,.02),(.006,.006,.012),(.02,.02,.03),(.02,.02,.03)),cobalt=((.03,.17,.62),(.004,.012,.05),(.02,.10,.42),(.02,.02,.025)))
for n in sys.argv[1].split(','):
    sh,li,ri,st=C[n]
    for M,c,r in zip(MS,(sh,ri,li,st),(.30,.6,.6,.6)):
        b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=0; b.inputs['Coat Weight'].default_value=float(n=='shadow'); b.inputs['Roughness'].default_value=r if n!='shadow' else .16; b.inputs['Specular IOR Level'].default_value=.55
    for k,y in enumerate((26,-62,180)):
        root.rotation_euler[2]=math.radians(y); S.render.filepath=f'/tmp/claude-0/s/394849311271/scratchpad/jk/card_{n}_{k}.png'; bpy.ops.render.render(write_still=True)
