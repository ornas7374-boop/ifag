
import bpy,numpy as np,math,sys
from mathutils import Vector
from random import Random
R=Random(4); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=40; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2; S.render.film_transparent=True
S.render.resolution_x=1200; S.render.resolution_y=800; S.view_settings.view_transform='Standard'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.30,1); W.node_tree.nodes['Background'].inputs[1].default_value=.5
def area(loc,sz,col,pw,tgt=(0,0,0)):
    L=bpy.data.lights.new('a','AREA'); L.shape='RECTANGLE'; L.size,L.size_y=sz; L.color=col; L.energy=pw; o=bpy.data.objects.new('a',L); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
area((-4,2,3),(1.6,4),(.25,.5,1),260); area((3,3,3.5),(3,2),(.85,.7,1),240); area((0,-5,3),(3,1.4),(.7,.75,1),110); area((4,-2,2),(1,3),(1,.5,.9),90)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=3.15; o=bpy.data.objects.new('c',c); d=Vector((0,-1,.62)).normalized()*9; o.location=d; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); S.camera=o
def sheet(n,X,uvscale=1):
    a,b,_=X.shape; I=np.arange(a*b).reshape(a,b); F=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)
    m=bpy.data.meshes.new(n); m.from_pydata(X.reshape(-1,3).tolist(),[],F.tolist()); m.polygons.foreach_set('use_smooth',[True]*len(F)); o=bpy.data.objects.new(n,m); S.collection.objects.link(o); o.rotation_euler[2]=math.radians(45); return o
def mat(n,c,r,m=0,noise=None):
    M=bpy.data.materials.new(n); M.use_nodes=True; T=M.node_tree; b=T.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; return M,T,b
def ramp(T,b,cols,axis=0):
    g=T.nodes.new('ShaderNodeNewGeometry'); s=T.nodes.new('ShaderNodeSeparateXYZ'); mr=T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1.3; mr.inputs[2].default_value=1.3; r=T.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color=(*cols[0],1); r.color_ramp.elements[1].color=(*cols[1],1); T.links.new(g.outputs['Position'],s.inputs[0]); T.links.new(s.outputs[axis],mr.inputs[0]); T.links.new(mr.outputs[0],r.inputs[0]); T.links.new(r.outputs[0],b.inputs['Base Color']); return r
g=np.meshgrid(np.linspace(-1,1,160),np.linspace(-1,1,160),indexing='ij'); x,y=g
O=[]
# 1 outer shell: wet, waving sheet with beads of water, a pale band and a label
f=lambda x,y:.13*np.sin((x-y)*1.9+.5)+.05*np.sin((x+y)*2.6)
M,T,b=mat('shell',(.01,.02,.07),.34,.5); top=[sheet('shell',np.stack([x,y,f(x,y)],-1))]; top[0].data.materials.append(M); ramp(T,b,((.002,.02,.07),(.03,.04,.20)))
n2=T.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1.5; n2.inputs['Detail'].default_value=5; r2=T.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.48; r2.color_ramp.elements[0].color=(0,0,0,1); r2.color_ramp.elements[1].position=.72; r2.color_ramp.elements[1].color=(.02,.42,.9,1); T.links.new(n2.outputs[0],r2.inputs[0]); T.links.new(r2.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.8
N=T.nodes.new('ShaderNodeTexNoise'); N.inputs['Scale'].default_value=170; B=T.nodes.new('ShaderNodeBump'); B.inputs['Strength'].default_value=.12; T.links.new(N.outputs[0],B.inputs['Height']); T.links.new(B.outputs[0],b.inputs['Normal'])
def strip(x0,x1,y0,y1,c,r,m=0,e=0):
    u=np.linspace(x0,x1,60); v=np.linspace(y0,y1,60); a,c2=np.meshgrid(u,v,indexing='ij'); o=sheet('st',np.stack([a,c2,f(a,c2)+.006],-1)); M,T,b=mat('st',c,r,m); o.data.materials.append(M); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e; top.append(o)
strip(-.62,-.50,-1,1,(.45,.75,1),.25,0,.25); strip(.55,.92,-.80,-.50,(.62,.45,.95),.4,0,.12)
for k in range(7): strip(.60+k*.04,.615+k*.04+.01*(k%3),-.74,-.56,(.05,.03,.12),.5)
M,T,b=mat('water',(.55,.75,1),.03); b.inputs['Transmission Weight'].default_value=.92; b.inputs['IOR'].default_value=1.33; b.inputs['Specular IOR Level'].default_value=1
pts=[]
for _ in range(1500):
    p=(R.uniform(-.97,.97),R.uniform(-.97,.97)); r=.006+.034*R.random()**4
    if all((p[0]-q[0])**2+(p[1]-q[1])**2>(r+q[2]+.006)**2 for q in pts): pts.append((*p,r))
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10); base=bpy.context.object; base.data.polygons.foreach_set('use_smooth',[True]*len(base.data.polygons)); base.data.materials.append(M); base.hide_render=True
em=bpy.data.objects.new('em',None); em.rotation_euler[2]=math.radians(45); S.collection.objects.link(em)
for (px,py,r) in pts:
    o=bpy.data.objects.new('d',base.data); o.location=(px,py,float(f(px,py))+.002); o.scale=(r*R.uniform(.9,1.3),r,r*.34); o.parent=em; S.collection.objects.link(o); top.append(o)
O.append(top)
# 2 ripstop: matte, grainy
M,T,b=mat('rip',(.3,.15,.6),.62,.2); o=sheet('rip',np.stack([x,y,.035*np.sin(x*2+1)+.02*np.sin(y*3)],-1)); o.data.materials.append(M); ramp(T,b,((.10,.05,.32),(.62,.26,.72)))
N=T.nodes.new('ShaderNodeTexVoronoi'); N.inputs['Scale'].default_value=75; B=T.nodes.new('ShaderNodeBump'); B.inputs['Strength'].default_value=.9; B.inputs['Distance'].default_value=.02; T.links.new(N.outputs[0],B.inputs['Height']); T.links.new(B.outputs[0],b.inputs['Normal']); O.append([o])
# 3 insulation
M,T,b=mat('pad',(.12,.05,.55),.26,.35); L=[]
for n in 'tb':
    o=sheet('pad'+n,np.load(f'pad_{n}.npy')); o.data.materials.append(M); L.append(o)
O.append(L)
# 4 lining
M,T,b=mat('lin',(.4,.38,.8),.42,.15); o=sheet('lin',np.stack([x,y,.02*np.sin(x*2.2)],-1)); o.data.materials.append(M); ramp(T,b,((.20,.19,.62),(.62,.58,.92))); O.append([o])
al=[o for l in O for o in l]
for k,l in enumerate(O[:1]):
    s=set(l)
    for o in al: o.hide_render=o not in s
    S.render.filepath=f'/tmp/claude-0/s/394849311271/scratchpad/jk/layer_{k}.png'; bpy.ops.render.render(write_still=True)
