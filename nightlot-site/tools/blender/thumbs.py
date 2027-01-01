import sys; which=sys.argv[1].split(','); sys.argv=['x','th','2,4,6,8','1,1,1,1']; exec(open('/tmp/claude-0/s/394849311271/scratchpad/nl/film.py').read().split("if __name__=='__main__'")[0])
TH0=1
HERO={'harrat':'def','sarab':'lux','nafud':'gou'}; FL={'marfa':('silver-crossover-suv',1),'dirah':('champagne-luxury-sedan',0),'sahil':('four-door-fastback-sedan',0),'qimmah':('black-suv',0),'rimal':('luxury-station-wagon',0),'ghadir':('blue-crossover-suv',0)}
os.makedirs(HERE+'th',exist_ok=True); allo=[o for o in bpy.data.objects if o.type in('MESH','FONT','CURVE')]
for id in which:
    if id in HERO: e,mine=R[HERO[id]][0],set(R[HERO[id]][0].children)
    else: n,w_=FL[id]; e=bpy.data.objects.new('t',(light if w_ else fleet)(n)); col.objects.link(e); mine={e}
    for k,(q,_) in R.items():
        for x in q.children: x.hide_render=x not in mine
    e.location=(HX,HY,0); BG.default_value=1.15
    for kind in ('car','side'):
        f=HERE+f'th/{kind}-{id}.png'
        if os.path.exists(f): continue
        if kind=='car': e.rotation_euler=(0,0,math.radians(-38)); p=Vector((HX+.5,HY-6.1,1.1)); aim(p,(HX+.1,HY,.92),34); cam.dof.use_dof=True; cam.dof.focus_distance=5.6; cam.dof.aperture_fstop=1.8; put(top,(HX,HY,5.2),(HX,HY,0),220); put(key,p+Vector((-3.2,0,2.4)),(HX,HY,.7),520); sc.render.film_transparent=False; render(f,800,600,18,TH0)
        else:
            e.rotation_euler=(0,0,math.radians(90)); aim((HX,HY-14,1.1),(HX,HY,1.02),88); cam.dof.use_dof=False; put(top,(HX,HY-1,5),(HX,HY,0),170); put(key,(HX+2,HY-6,3.5),(HX,HY,.6),260)
            H_=[(o,o.hide_render) for o in allo if o not in mine]; [setattr(o,'hide_render',True) for o,_ in H_]; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; render(f,720,330,18,TH0); [setattr(o,'hide_render',v) for o,v in H_]; sc.render.image_settings.color_mode='RGB'
        print('DONE',f[-16:],flush=True)
    if id in FL: bpy.data.objects.remove(e)
