import bpy,math
from mathutils import Vector,Matrix
D='/tmp/claude-0/s/394849311271/scratchpad/cars/obj/'
# file: (keep box lo, hi), rotation that puts the nose at -Y, target length
H={'def':('5773ec04',(-9,-13,-4.5),(9,25,16),0,4.75),'lux':('a1fedd42',(-18,-5,-.5),(4,5,7),-90,4.95),'gou':('bf29aca0',(-1.2,-3.1,-.31),(1.2,2.6,1.4),180,4.9),'cab':('b4627fc6',(-1.5,-7,-.8),(5,3.5,4),0,None)}
def hero(k):
    f,lo,hi,rot,L=H[k]; b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=D+f+'.glb'); new=[o for o in bpy.data.objects if o not in b]; keep=[]
    for o in new:
        if o.type!='MESH': continue
        P=[o.matrix_world@Vector(v) for v in o.bound_box]
        if all(lo[i]<=p[i]<=hi[i] for p in P for i in range(3)) and max(max(p[i] for p in P)-min(p[i] for p in P) for i in range(3))>1e-4: keep.append(o)
    for o in keep: m=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(m); o.matrix_world=Matrix()
    for o in new:
        if o not in keep: bpy.data.objects.remove(o)
    import numpy as np
    def ext(o): q=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',q); q=q.reshape(-1,3); return q.min(0),q.max(0)
    E=[ext(o) for o in keep]; a=Vector(np.min([e[0] for e in E],0)); c=Vector(np.max([e[1] for e in E],0))
    if L: s=L/max((c-a).x,(c-a).y); M=Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-Vector(((a.x+c.x)/2,(a.y+c.y)/2,a.z)))
    else: M=Matrix()
    for o in keep: o.data.transform(M)
    return keep
