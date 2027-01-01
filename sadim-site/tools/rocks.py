# floating stones and foreground piles, lit like the slate world (cold rim from behind, dim front), on transparency
import bpy,sys,math,glob,random
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; kind,out=A[0],A[1]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def load(n):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/claude-0/s/394849311271/scratchpad/sdm/mod/{n}/{n}.gltf'); return [o for o in bpy.data.objects if o not in b and o.type=='MESH']
def norm(o,size=1,sc=(1,1,1)):
    import numpy as np
    bpy.context.view_layer.update(); me=o.data; n=len(me.vertices); v=np.empty(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); M=np.array(o.matrix_world); v=v@M[:3,:3].T+M[:3,3]; v-=(v.max(0)+v.min(0))/2; v/=(v.max(0)-v.min(0)).max(); v*=np.array(sc); v*=size/(v.max(0)-v.min(0)).max(); me.vertices.foreach_set('co',v.ravel()); me.update(); o.parent=None; o.matrix_world=((1,0,0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1)); o.scale=(1,1,1); o.rotation_mode='XYZ'
def grey(o,sat,val,gam=1.15):
    for s in o.material_slots:
        n=s.material.node_tree; b=next((x for x in n.nodes if x.type=='BSDF_PRINCIPLED'),None)
        if not b: continue
        l=b.inputs['Base Color'].links
        if l: src=l[0].from_socket; h=n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; g=n.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value=gam; n.links.new(src,h.inputs['Color']); n.links.new(h.outputs[0],g.inputs[0]); n.links.new(g.outputs[0],b.inputs['Base Color'])
        r=b.inputs['Roughness']; [n.links.remove(x) for x in list(r.links)]; r.default_value=.42
def area(loc,power,size,col=(1,1,1),to=(0,0,0)):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.size=size; d.color=col; o=bpy.data.objects.new('a',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; c.type='ORTHO'; co.rotation_euler=(math.radians(90),0,0); co.location=(0,-10,0)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.75,1); w.node_tree.nodes['Background'].inputs[1].default_value=.10
if kind=='float':
    L=[('moon_rock_01',(0,0,0),(1,1,1)),('moon_rock_03',(.6,.2,1),(1,1,.60)),('namaqualand_boulder_02',(.3,1.2,.4),(1,.6,.36)),('moon_rock_05',(1,0,.5),(1,1,1)),('namaqualand_boulder_05',(1.9,.4,.2),(1,1,.36)),('moon_rock_07',(.2,.9,0),(1,1,1)),('namaqualand_boulder_03',(.9,.1,2),(.9,1,.9)),('moon_rock_02',(0,1.5,.3),(1,1,.38))]
    n=4
    for i,(m,rot,sc) in enumerate(L):
        os_=load(m); o=max(os_,key=lambda x:len(x.data.vertices)); [bpy.data.objects.remove(x) for x in os_ if x is not o]; norm(o,.80,sc); o.rotation_euler=rot; o.location=(i%4-1.5,0,.5-i//4); grey(o,.05,1.0)
    c.ortho_scale=4; S.render.resolution_x=2048; S.render.resolution_y=1024
    area((-6,6,7),1900,3,(.88,.94,1)); area((7,5,3),1100,3,(.85,.92,1)); area((-6,-7,7),1500,4,(.92,.96,1)); area((3,-8,-4),260,5,(.8,.88,1))
else:
    random.seed(int(A[2])); names=['namaqualand_boulder_02','namaqualand_boulder_03','namaqualand_boulder_05','moon_rock_04','moon_rock_06']; protos=[]
    for m in names:
        os_=load(m); o=max(os_,key=lambda x:len(x.data.vertices)); [bpy.data.objects.remove(x) for x in os_ if x is not o]; norm(o,1); grey(o,.05,1.05); o.location=(0,0,-50); protos.append(o)
    side=1 if A[3]=='r' else -1; H=[(-.2,.05,2.1),(1.15,-.1,1.7),(-1.35,-.05,1.75),(2.1,-.4,1.3),(-2.25,-.35,1.5),(.5,-.45,1.3),(-.75,-.5,1.35),(1.55,-.65,1.15),(-1.6,-.7,1.25),(0,-.85,1.3),(.95,-.95,1.1),(-1.0,-.98,1.1),(2.35,-.9,1.0),(-2.4,-.9,1.1),(.3,-1.05,.9),(1.7,-1.05,.9),(-1.7,-1.05,.9)]
    for i,(x,z,s) in enumerate(H):
        p=random.choice(protos); o=p.copy(); S.collection.objects.link(o); o.scale=[s,s,s]; o.rotation_euler=(random.uniform(-.4,.4),random.uniform(-.3,.3),random.random()*6.28); o.location=(x*side+random.uniform(-.1,.1),-i*.45,z-.02)
    c.ortho_scale=5; S.render.resolution_x=1600; S.render.resolution_y=640; co.location=(0,-10,-.1)
    area((-5,8,6),2100,4,(.88,.94,1)); area((6,7,4),1200,4,(.85,.92,1)); area((-5,-7,8),2300,5,(.93,.96,1)); area((3,-9,-3),260,6,(.8,.88,1))
S.render.engine='CYCLES'; S.cycles.samples=int(sys.argv[-1]) if sys.argv[-1].isdigit() and len(A)>4 or kind=='float' and len(A)>2 else 48; S.render.resolution_percentage=100 if S.cycles.samples>20 else 40; S.cycles.use_denoising=True; S.render.film_transparent=True; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
