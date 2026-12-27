# the drawing standing on a blueprint sheet, on a desk at night
exec(open('/tmp/claude-0/s/394849311271/scratchpad/re/lib.py').read()); HS='/tmp/claude-0/s/394849311271/scratchpad/hs'
import sys,numpy as np
wood=mat('wood',tex='wood_table_worn',s=1.6,tint=(1,.86,.72),val=1.0,sat=.6,r=.45)
pap=mat('pap',(.02,.05,.13),.75); N=pap.node_tree.nodes;L=pap.node_tree.links;b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); t=N.new('ShaderNodeTexImage'); t.image=img(HS+'/sheet.png'); u=N.new('ShaderNodeUVMap'); L.new(u.outputs[0],t.inputs[0]); L.new(t.outputs[0],b.inputs['Base Color'])
box(-4,4,-2,5,-.08,0,wood,.01)
def paper(w,h,m,x,y,rz,z,curl=.12):
    v=[];f=[];uv=[];n=60
    for i in range(n+1):
        for j in range(2):
            a=i/n; k=max(0,abs(a-.5)*2-.82)/.18; v.append(((a-.5)*w*(1-.02*k),(j-.5)*h,z+curl*k*k)); uv.append((a,j))
    for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    o=mesh('p',v,f,m,True); q=o.data.uv_layers.new(name='uv')
    for l in o.data.loops: q.data[l.index].uv=uv[l.vertex_index]
    o.location=(x,y,0); o.rotation_euler.z=rz; return o
paper(2.9,1.75,pap,.05,-.12,.02,.006,.07); 0 and paper(2.6,1.7,mat('pap2',(.02,.045,.11),.8),-.45,.35,.12,.003,.05)
# standing drawing
g=bpy.data.materials.new('ink'); g.use_nodes=True; N=g.node_tree.nodes;L=g.node_tree.links;N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); tr=N.new('ShaderNodeBsdfTransparent'); a=N.new('ShaderNodeAddShader'); t=N.new('ShaderNodeTexImage'); t.image=img(HS+'/inkglow.png'); L.new(t.outputs[0],e.inputs[0]); e.inputs[1].default_value=2.6; L.new(e.outputs[0],a.inputs[0]); L.new(tr.outputs[0],a.inputs[1]); L.new(a.outputs[0],o.inputs[0])
w_=2.75; h_=w_*5/8; o=mesh('stand',[(-w_/2,0,-.31),(w_/2,0,-.31),(w_/2,0,h_-.31),(-w_/2,0,h_-.31)],[(0,1,2,3)],g); q=o.data.uv_layers.new(name='uv')
for l,c in zip(o.data.loops,((0,0),(1,0),(1,1),(0,1))): q.data[l.index].uv=c
# mug, pencil, steel rule
cer=mat('cer',(.025,.028,.035),.35); lathe([(0,0),(.085,0),(.095,.01),(.1,.2),(.092,.2),(.086,.02),(0,.02)],cer,(1.02,1.0,0.01),48); lathe([(0,.172),(.09,.172)],mat('cof',(.02,.008,.003),.1),(1.02,1.0,.01),48)
bpy.ops.mesh.primitive_torus_add(major_radius=.055,minor_radius=.013,location=(1.16,1.0,.11),rotation=(P/2,0,0)); bpy.context.object.data.materials.append(cer)
p=box(-.24,.24,-.006,.006,0,.012,mat('pen',(.75,.42,.03),.4),.003); p.location=(1.45,.15,.012); p.rotation_euler.z=.5
p=box(-.4,.4,-.018,.018,0,.004,mat('rule',(.55,.55,.55),.25,metal=1),0); p.location=(-1.35,.95,.012); p.rotation_euler.z=-.12
area(.1,1.3,2.2,.35,.35,170,(1,.72,.46),(math.radians(6),0,0),spread=1.7); area(0,-.6,1.4,1.6,.6,9,(.45,.6,1),(0,0,0))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.006,.012,1)
cam=bpy.data.cameras.new('c'); bpy.data.objects.remove(o); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.lens=34; co.location=(.05,-2.3,1.12); d=Vector((0,.35,.12))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=True; cam.dof.focus_distance=2.8; cam.dof.aperture_fstop=5
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.use_denoising=True; C.samples=int(sys.argv[2]); R.resolution_x=int(sys.argv[1]); R.resolution_y=R.resolution_x*5//8; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.3; R.filepath=HS+'/s/desk.png'; C.max_bounces=5
bpy.ops.render.render(write_still=True); print('T desk')
