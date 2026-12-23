import sys,time; __file__=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(sys.argv[0])),'house.py')
src=open(__file__).read(); exec(src.split("# ---------- outside, front")[0]); 
a=src.index("def armchair("); exec(src[a:src.index("armchair(-1.35")]); a=src.index("def table("); exec(src[a:src.index("table(2.35")])
SUN=(1,.80,.56)
redw=mat('redw',tex='oak_veneer_01',s=1.8,tint=(.86,.55,.33),sat=.9,val=1.0,bump=.05); stoneP=mat('stoneP',tex='granite_tile_03',s=3,tint=(1,.94,.86),sat=.3,val=1.7,bump=.05,flat=.6,fc=(.66,.61,.55))
wall=mat('wallD',tex='beige_wall_001',s=3,tint=(1,.94,.86),sat=.4,val=1.35,bump=.12)
box(-40,40,-30,60,-.9,-.5,mat('earth',(.10,.13,.04),1),0); box(-14,14,-1.6,8,-.3,0,stoneP,0)
mesh('path',[(-14,-1.6,0),(3.2,-1.6,0),(4.6,-14,0),(-16,-14,0),(-14,-1.6,-.6),(3.2,-1.6,-.6),(4.6,-14,-.6),(-16,-14,-.6)],[(0,3,2,1),(1,2,6,5),(0,4,7,3)],stoneP)
# pool, lower right
px=[(3.1,-5.2),(12,-5.2),(12,-14),(5.0,-14)]
mesh('pl',[(x,y,.014) for x,y in [(2.7,-4.85),(12.4,-4.85),(12.4,-14),(4.6,-14)]]+[(x,y,.014) for x,y in px],[(1,5,4,0),(4,7,3,0)],stoneP)
mesh('pw',[(x,y,-.10) for x,y in px],[(3,2,1,0)],water('poolD',(.02,.16,.24),.10,1.6)); mesh('ps',[(3.1,-5.2,0),(5,-14,0),(5,-14,-.4),(3.1,-5.2,-.4),(12,-5.2,0),(12,-5.2,-.4)],[(0,1,2,3),(0,3,5,4)],mat('tileD',(.12,.35,.38),.3))
# house
box(-13.5,13.5,-1.3,8,2.95,3.45,wall,.01); box(-13.3,13.3,-1.1,7.8,2.80,2.95,redw,0); box(-13.5,13.5,7.6,7.8,0,2.8,wall,0)
for x in (-13.2,-7.25,-3.0,1.35,5.3,8.7,12.9): box(x-.16,x+.16,-.35,.12,0,2.8,redw,.006)
box(-3.0,1.35,-.05,.2,0,2.8,wall); 
for a,b in ((-13,-10.3),(-10.3,-7.4),(-7.1,-5),(-5,-3.1),(1.5,3.3),(3.3,5.15),(5.45,7),(7,8.55),(8.85,10.8),(10.8,12.8)): frame(a,b,0,2.8,.05)
box(-7.2,-7.0,.2,7.6,0,2.8,redw,0); box(-7,-3,5.6,5.7,0,2.8,redw,0); box(1.3,1.5,.2,7.6,0,2.8,wall,0); box(-3,-2.8,.2,7.6,0,2.8,wall,0); box(-13.3,13.3,.2,7.6,2.72,2.8,ceil,0)
for x in (2.2,4.4,6.6,8.8,11): box(x-.04,x+.04,7.55,7.85,0,2.8,black)
table(-5,3.0,2.6,1.0,oak); chairs(-5,3.0,2.6,1.0,4)
for x in (3.2,7.2,10.8): cushion(x,3.4,.30,2.4,.95,.30,linen,r=.09); cushion(x,3.85,.58,2.4,.26,.55,linen,r=.09); [cushion(x+k,3.55,.66,.5,.5,.18,linenD,(1.2,0,.1),puff=1) for k in (-.8,.8)]
for x in (3.2,7.2,10.8): lathe([(.02,.28),(.24,.14),(.27,0),(.26,0),(.02,.25)],shade,(x,3,2.1)); box(x-.003,x+.003,2.997,3.003,2.3,2.8,black,0)
drape(-12.9,-10.6,.6,2.75,mat('grn',(.05,.07,.04),.9),.06,8); drape(10.9,12.7,.6,2.75,linen,.05,8)
for x in (-10,-5,3.2,7.2,10.8): area(x,3.2,2.7,2.6,1.6,150,(1,.70,.40))
pot=lambda x,y,r,h:lathe([(0,0),(r*.72,0),(r*.98,h*.35),(r,h*.65),(r*.86,h),(r*.78,h),(0,h*.86)],potM,(x,y,0))
pot(-1.0,-.6,.30,.34); put('potted_plant_02',-1.0,-.6,.28,0,h=.42,only='leaves')
# lawn blades: one tuft, many copies
v=[];f=[]
for i in range(70):
    a=random.random()*6.28; q=random.random()**.5*.16; x,y=q*math.cos(a),q*math.sin(a); h=random.uniform(.045,.085); b=random.random()*6.28; w=.004; d=random.uniform(.0,.035); n=len(v)
    v+=[(x-w*math.cos(b),y-w*math.sin(b),0),(x+w*math.cos(b),y+w*math.sin(b),0),(x+d*math.sin(b),y+d*math.cos(b),h)]; f.append((n,n+1,n+2))
gm=[mat('g%d'%i,c,.6) for i,c in enumerate(((.17,.30,.03),(.24,.36,.04),(.12,.22,.02)))]; T=[]
for m in gm: o=mesh('tuft',v,f,m); T.append(o.data); bpy.data.objects.remove(o)
def lawn(fn,x0,x1,y0,y1,z,n):
    for i in range(n):
        x,y=random.uniform(x0,x1),random.uniform(y0,y1)
        if not fn(x,y): continue
        o=bpy.data.objects.new('t',random.choice(T)); o.location=(x,y,z(x,y)); o.rotation_euler=(0,0,random.random()*6); k=random.uniform(.8,1.25); o.scale=(k,k,k); col.objects.link(o)
edge=lambda y:-4.9+(y+1.7)*.52
box(1.9,16,-4.6,-1.9,-.3,.03,mat('soilD',(.14,.20,.03),1),0); lawn(lambda x,y:True,1.95,14,-4.55,-1.95,lambda x,y:.03,5200)
mound=lambda x,y:max(0,min(1,(edge(y)-x)/4.5))**1.2*1.15*max(0,min(1,(-1.7-y)/1.2))
n=40; v=[];f=[]
for i in range(n+1):
    for j in range(n+1):
        y=-13+11.6*j/n; x=edge(y)-10*i/n; v.append((x,y,mound(x,y)))
for i in range(n):
    for j in range(n): q=i*(n+1)+j; f.append((q,q+1,q+n+2,q+n+1))
mesh('mound',v,f,mat('soilD'),True); lawn(lambda x,y:max(edge(y)-9,-.4-(y+15.5)*.85)<x<edge(y)-.05,-15,-5,-11.5,-1.75,mound,26000)
# plume grass
pl=mat('plume',(.62,.44,.27),.9,sheen=.5)
for i in range(260):
    x=random.uniform(-13.2,-6.0); y=random.uniform(-4.8,-1.9); 
    if x>edge(y)-1.6: continue
    z0=mound(x,y); h=random.uniform(.55,.95); a=random.uniform(-.2,.5); lx=math.sin(a)*h*.55; o=lathe([(0,0),(.004,0),(.004,h*.6),(.035,h*.72),(.045,h*.85),(.02,h*.97),(0,h)],pl,(x,y,z0),7); o.rotation_euler=(random.uniform(-.2,.2),a,0)
    for k in range(5): b=random.random()*6.28; q=random.uniform(.3,.6); mesh('bl',[(0,0,0),(.012,0,0),(q*math.cos(b)*.6,q*math.sin(b)*.6,q)],[(0,1,2)],mat('dry',(.40,.36,.14),.8)).location=(x,y,z0)
# trees behind
for x,y,h in ((-14.6,17,9.6),(-10.2,17.5,8.6),(-19,18,9.4)): put('island_tree_02',x,y,0,x,h=h)
for i in range(16): put('searsia_burchellii',-6+i*1.5,13+random.uniform(0,2),0,i*1.9,h=random.uniform(1.6,2.4),only='_medium')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'],sx.inputs[0]); L.new(sx.outputs[2],r.inputs[0]); L.new(r.outputs[0],bg.inputs[0]); e=r.color_ramp.elements
e[0].position=0; e[0].color=(.80,.72,.62,1); e[1].position=1; e[1].color=(.08,.20,.48,1)
for p,c in ((.12,(.62,.68,.74)),(.28,(.34,.50,.72)),(.5,(.17,.33,.62))): q=e.new(p); q.color=(*c,1)
bg.inputs[1].default_value=.78
sun=bpy.data.lights.new('s','SUN'); sun.energy=8.5; sun.color=SUN; sun.angle=.03; so=bpy.data.objects.new('s',sun); so.rotation_euler=(1.12,0,-.75); col.objects.link(so)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); col.objects.link(cam); sc.camera=cam; cd.lens=24; cam.location=(-.4,-15.2,2.1); cam.rotation_euler=(P/2,0,0); cd.shift_y=.045; cd.clip_end=500
R=sc.render; R.engine='CYCLES'; C=sc.cycles; C.use_denoising=True; C.max_bounces=5; C.sample_clamp_indirect=4; C.transparent_max_bounces=12; C.caustics_reflective=C.caustics_refractive=False; C.use_adaptive_sampling=True; C.adaptive_threshold=.05; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
wd,h,s,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; R.resolution_x=wd; R.resolution_y=h; C.samples=s; R.filepath=out; a=time.time(); bpy.ops.render.render(write_still=True); print('T',time.time()-a)
