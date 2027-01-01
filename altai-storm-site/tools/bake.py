# sky light and lamp light on every face, baked apart; argv: sky|lamp|gsky|glamp samples
import bpy,sys,os,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import geo
mode=sys.argv[1];n=int(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=n;S.render.threads_mode='FIXED';S.render.threads=2
S.cycles.max_bounces=6;S.cycles.diffuse_bounces=5;S.cycles.use_denoising=False;S.cycles.sample_clamp_indirect=6
C={0:(.045,.036,.03),1:(.03,.032,.034),2:(.2,.11,.06),3:(.2,.19,.17),4:(.26,.26,.25),5:(.26,.26,.25),6:(.34,.2,.1),7:(.62,.56,.46),8:(.02,.02,.02),9:(.72,.7,.66),10:(.04,.04,.04),11:(.8,.7,.5),12:(.1,.03,.01),13:(.3,.3,.28),14:(.68,.63,.54),15:(.03,.026,.022),16:(.1,.06,.03),17:(.5,.43,.34)}
mats=[]
for i in range(18):
    m=bpy.data.materials.new(str(i));m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*C[i],1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;mats.append(m)
b2=lambda p:(p[0],-p[2],p[1])
V=[];Fc=[];U=[]
for q,uv in zip(geo.Q,geo.UV):
    k=len(V);V+=[b2(p) for p in q[0]];Fc.append((k,k+1,k+2,k+3));U+=uv
me=bpy.data.meshes.new('h');me.from_pydata(V,[],Fc)
for m in mats: me.materials.append(m)
me.polygons.foreach_set('material_index',[q[2] for q in geo.Q])
l=me.uv_layers.new(name='lm');l.data.foreach_set('uv',np.array(U,float).ravel());me.update();h=bpy.data.objects.new('h',me);S.collection.objects.link(h)
# ground patch
G=221;X=np.linspace(-26,26,G);Z=np.linspace(-26,26,G);gx,gz=np.meshgrid(X,Z);gy=geo.ground(gx,gz)
gv=np.stack([gx,-gz,gy],-1).reshape(-1,3);gf=[(j*G+i,j*G+G+i,j*G+G+i+1,j*G+i+1) for j in range(G-1) for i in range(G-1)]
gm=bpy.data.meshes.new('g');gm.from_pydata(gv.tolist(),[],gf);m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.05,.07,.03,1);gm.materials.append(m)
uv=gm.uv_layers.new(name='lm');li=np.empty(len(gm.loops),int);gm.loops.foreach_get('vertex_index',li);uu=np.stack([(gx.ravel()+26)/52,(gz.ravel()+26)/52],-1)[li];uv.data.foreach_set('uv',uu.ravel());gm.update();g=bpy.data.objects.new('g',gm);S.collection.objects.link(g)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;nt=W.node_tree;bg=nt.nodes['Background']
if 'sky' in mode:
    # overcast: brighter to the valley (+x,-z) and overhead
    tc=nt.nodes.new('ShaderNodeTexCoord');dt=nt.nodes.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';dt.inputs[1].default_value=(.62,.52,.6);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=-.6;mr.inputs['From Max'].default_value=1;mr.inputs['To Min'].default_value=.35;mr.inputs['To Max'].default_value=1.9
    nt.links.new(tc.outputs['Generated'],dt.inputs[0]);nt.links.new(dt.outputs['Value'],mr.inputs['Value']);nt.links.new(mr.outputs['Result'],bg.inputs['Strength']);bg.inputs['Color'].default_value=(1,1,1,1)
elif 'sun' in mode:
    bg.inputs['Strength'].default_value=0;L=bpy.data.lights.new('s','SUN');L.energy=3.14;L.angle=.03;o=bpy.data.objects.new('s',L);import mathutils;o.rotation_euler=mathutils.Vector(b2((40,18,30))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
else:
    bg.inputs['Strength'].default_value=0
    for x,y,z,w,d,e in geo.LAMPS:
        L=bpy.data.lights.new('l','AREA');L.shape='RECTANGLE';L.size=w;L.size_y=d;L.energy=e*2.2;L.color=(1,1,1);o=bpy.data.objects.new('l',L);o.location=b2((x,y,z));S.collection.objects.link(o)
    L=bpy.data.lights.new('f','POINT');L.energy=14;L.shadow_soft_size=.15;o=bpy.data.objects.new('f',L);o.location=b2((1.0,.6,1.0));S.collection.objects.link(o)
ob=g if mode[0]=='g' else h;sz=1024 if mode[0]=='g' else 2048
im=bpy.data.images.new('o',sz,sz,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
for m in ob.data.materials:
    t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
S.render.bake.margin=3
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3)
a=np.array(im.pixels[:],np.float32).reshape(sz,sz,-1)[...,0];np.save(mode+'.npy',a);print(mode,a.mean(),np.percentile(a,[50,90,99]))
