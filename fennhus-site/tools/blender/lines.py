import sys; exec(open('/tmp/claude-0/s/394849311271/scratchpad/hs/house.py').read())
import numpy as np
keep=lambda o: o.name.split('.')[0] in ('b','bx','bm','sl','rk','sf','br','l')
C.use_denoising=False; C.use_adaptive_sampling=False; C.filter_width=.6; vl=sc.view_layers[0]; vl.use_pass_normal=vl.use_pass_z=vl.use_pass_diffuse_color=True; C.max_bounces=0; C.transparent_max_bounces=24
R.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(R.image_settings,'media_type') else R.image_settings.media_type
R.image_settings.file_format='OPEN_EXR_MULTILAYER'; R.film_transparent=True; R.resolution_x=2880; R.resolution_y=1800; C.samples=2
for n,t in (('fin',13.7),('frm',6.45)):
    at(t)
    for o in col.objects:
        if o.type=='MESH' and (not keep(o) or o.name.startswith(('gnd','gfar','tile','woodcard','sp','bush','tuft')) or (o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith(('mulch','pave','gravel','wglass','glass','dk','warmw')))): o.hide_render=True
    if n=='fin':
        for o in col.objects:
            if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith(('lum','ply','osb','conc','under','wrap','tape')): o.hide_render=True
            if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('shing'): o.data.materials[0]=blk
    R.filepath=f'{HS}/s/{n}.exr'; bpy.ops.render.render(write_still=True); print('T',n,flush=True)
