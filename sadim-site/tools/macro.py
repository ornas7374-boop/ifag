# four close views for the round windows: python macro.py -- seam|foot|board|top out.png [size] [samples]
import bpy,sys,math,pickle,json,numpy as np
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; kind,out=A[:2]; size=int(A[2]) if len(A)>2 else 900; spp=int(A[3]) if len(A)>3 else 200
D='/home/user/ifag/sadim-site/'; P=pickle.load(open('/tmp/claude-0/s/394849311271/scratchpad/sdm/parts.pkl','rb')); META=json.load(open(D+'assets/parts.json'))
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(name,col,rough=.3,metal=0,trans=0,ior=1.45,emit=0,coat=0,alpha=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; i=b.inputs; i['Base Color'].default_value=(*col,1); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal; i['Transmission Weight'].default_value=trans; i['IOR'].default_value=ior; i['Emission Color'].default_value=(*col,1); i['Emission Strength'].default_value=emit; i['Coat Weight'].default_value=coat; i['Coat Roughness'].default_value=.05; return m
M=[mat('alu',(.012,.012,.014),.20,.6,coat=1),mat('glass',(1,1,1),0,trans=1,ior=1.47),mat('liq',(1.,.30,.035),0,trans=1,ior=1.36),mat('light',(1,.72,.46),.4,emit=2.4),mat('rub',(.55,.8,.02),.5),mat('steel',(.75,.77,.8),.12,1),mat('dark',(.02,.021,.024),.35,.3),mat('cell',(.03,.032,.04),.3,.3,coat=.6),mat('pcb',(.012,.014,.018),.35,coat=.4),mat('cer',(.8,.78,.72),.4),mat('wire',(.6,.01,.015),.35)]
if kind=='board':
    n=M[8].node_tree; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'img/board.png'); t.image.colorspace_settings.name='Non-Color'; g=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,-.14/2.06,0); mp.inputs['Scale'].default_value=(.5,1/2.06,1); s=n.nodes.new('ShaderNodeSeparateColor'); mx=n.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.012,.014,.018,1); mx.inputs[7].default_value=(.75,.34,.09,1); m2=n.nodes.new('ShaderNodeMath'); m2.operation='MAXIMUM'; b=n.nodes['Principled BSDF']; L=n.links; L.new(g.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs[0]); L.new(t.outputs[0],s.inputs[0]); L.new(s.outputs[0],m2.inputs[0]); L.new(s.outputs[1],m2.inputs[1]); L.new(m2.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color']); L.new(m2.outputs[0],b.inputs['Metallic'])
root=bpy.data.objects.new('r',None); S.collection.objects.link(root)
want={'board':['battery','frame','board','wires']}.get(kind,['base','shell','vial','inner','funnel','liquid','light','seal','nozzle'])
for n in want:
    v,nn,t,m=P[n]; v=np.asarray(v,float); 
    if n=='liquid': v=v*np.array([1.012,1,1.02]); v[:,1]-=.004
    me=bpy.data.meshes.new(n); me.from_pydata(v.tolist(),[],np.asarray(t).reshape(-1,3).tolist()); mats=np.asarray(m).astype(int); used=sorted(set(mats.tolist())); [me.materials.append(M[k]) for k in used]; me.polygons.foreach_set('material_index',[used.index(k) for k in mats.tolist()][:len(me.polygons)]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.asarray(nn).tolist()); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); o.parent=root
    if n in('shell','base'):  # big flat faces keep their own direction, only the bevels turn
        import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); w_=o.modifiers.new('w','WEIGHTED_NORMAL'); w_.weight=100; w_.mode='FACE_AREA'
if kind=='board':
    z=META['z']; dk=mat('ic',(.012,.013,.016),.32,coat=.3); gr=mat('gr',(.42,.44,.47),.2,1); br=mat('br',(.36,.24,.16),.4); wh=mat('wh',(.75,.72,.66),.45); go=mat('go',(.8,.55,.25),.25,1)
    def box(x,y,w,h,t,m,cyl=False):
        (bpy.ops.mesh.primitive_cylinder_add(radius=.5,depth=1,vertices=48) if cyl else bpy.ops.mesh.primitive_cube_add(size=1)); o=bpy.context.object; o.scale=(w,h,t); o.location=(x,y,z+t/2); o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=min(w,h,t)*.08; b.segments=2; o.parent=root
    for x,y,w,h,t,k,d in META['bits']:
        if k in('cap','res'): box(x,y,w*.72,h*(.72 if w<=h else 1),t,br if k=='cap' else dk) ; box(x,y,w,h,t*.86,gr)
        elif k=='ic': box(x,y,w,h,t,dk)
        elif k=='can': box(x,y,w,h,t,gr)
        elif k=='key': box(x,y,w,h,t*.7,gr); box(x,y,w*.72,w*.72,t*1.25,dk,True)
        elif k=='plug': box(x,y,w,h,t,wh); [box(x-.16+i*.08,y,.022,h*.7,t*1.03,gr) for i in range(5)]
        elif k in('post','mic'): box(x,y,w,w,t,wh if k=='mic' else go,True); box(x,y,w*.45,w*.45,t*1.2,dk,True)
    cx,cy,cw,ch,ct=META['chip']; box(cx,cy,cw,ch,ct,dk)
    v,nn,t,m=P['let0']; v=np.asarray(v,float)*np.array([.42,.42,.02]); me=bpy.data.meshes.new('mk'); me.from_pydata(v.tolist(),[],np.asarray(t).reshape(-1,3).tolist()); me.materials.append(mat('mk',(.9,.9,.9),.5,emit=.35)); o=bpy.data.objects.new('mk',me); S.collection.objects.link(o); o.location=(cx,cy,z+ct+.004); o.parent=root
def area(loc,to,power,sx,sy,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=power; d.color=col; o=bpy.data.objects.new('a',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.lens=85; cd.sensor_width=36
def look(loc,to,roll=0):
    from mathutils import Matrix
    z=(Vector(loc)-Vector(to)).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x); cam.matrix_world=Matrix.Translation(Vector(loc))@Matrix((x,y,z)).transposed().to_4x4()@Matrix.Rotation(roll,4,'Z')
R=math.radians
if kind=='seam':
    root.rotation_euler=(R(6),R(-24),R(-4)); look((0,2.45,8.3),(.0,2.50,0)); area((-6,5,3),(0,2.6,0),420,.8,7,(1,.95,.9)); area((5.5,4,2),(0,2.6,0),300,.5,7,(1,.9,.8)); area((-2.6,3.4,-5),(-.3,3.2,0),70,1.6,5,(1,.62,.34)); area((3.2,5,-4),(.4,3.2,0),46,.7,5,(1,.7,.45)); area((-1,8,5),(0,3,0),90,2,1); area((-4.4,.5,8),(0,.5,0),330,.30,16); area((6.5,.5,5),(0,.5,0),260,.30,16,(1,.88,.75)); area((0,-5,6),(0,.5,0),46,4,3,(1,.62,.5))
elif kind=='foot':
    root.rotation_euler=(R(-46),R(30),R(24)); bpy.context.view_layer.update(); c=root.matrix_world@Vector((0,-4.5,0)); look((c.x,c.y,c.z+8.4),c,math.pi); area((c.x-5,c.y+3,c.z+4),c,700,.5,7); area((c.x+5,c.y-4,c.z+4),c,520,.5,6); area((c.x-1,c.y-6,c.z+5),c,420,4,1.2); area((c.x+1,c.y+7,c.z+2),c,260,3,.6)
elif kind=='board':
    root.rotation_euler=(R(-6),R(10),R(9)); look((0,1.0,8.2),(-.08,1.05,0)); area((-5,6,5),(0,1,0),420,1.2,5,(1,.93,.85)); area((5,2,3),(0,1,0),200,.6,5,(1,.85,.7)); area((0,-5,6),(0,1,0),60,4,2)
else:
    root.rotation_euler=(R(10),R(-30),R(14)); bpy.context.view_layer.update(); c=root.matrix_world@Vector((0,4.25,0)); look((c.x,c.y+.2,c.z+9.4),c); area((-6,6,3),c,420,.8,7,(1,.95,.9)); area((5.5,5,2),c,320,.5,7,(1,.9,.8)); area((-2.8,4.4,-5),c,70,1.6,5,(1,.62,.34)); area((3.2,6,-4),c,46,.7,5,(1,.7,.45)); area((0,9,4),c,110,2,1)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.004,.005,1)
S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.transmission_bounces=16; S.cycles.max_bounces=20; S.cycles.caustics_refractive=True; S.cycles.sample_clamp_indirect=6; S.render.resolution_x=S.render.resolution_y=size; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - High Contrast'; S.render.image_settings.file_format='PNG'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
