exec(open('/tmp/claude-0/s/394849311271/scratchpad/re/lib.py').read())
from shapely.geometry import Polygon,box as sbox,MultiPolygon,LineString
from shapely.ops import unary_union
from mathutils.geometry import tessellate_polygon
HS='/tmp/claude-0/s/394849311271/scratchpad/hs'
ANIM=[]; WIPES={}
def S(o,t0,dur=.35,vec=(0,0,0),end=None):
    for q in (o if isinstance(o,(list,tuple)) else [o]):
        if q: ANIM.append((q,t0,dur,Vector(vec),end,q.location.copy()))
    return o
def boxes(L,m,n='bx'):
    v=[];f=[]
    for x0,x1,y0,y1,z0,z1 in L:
        k=len(v); v+=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; f+=[tuple(k+i for i in q) for q in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
    return mesh(n,v,f,m) if v else None
def beams(L,m,w=.045,d=.14,n='bm'):
    v=[];f=[]
    for p,q in L:
        p=Vector(p);q=Vector(q); a=(q-p).normalized(); s=a.cross(Vector((0,1,0)) if abs(a.y)<.6 else Vector((1,0,0))).normalized(); r=a.cross(s)
        # s = in-plane depth, r = thickness
        k=len(v)
        for e in (p,q): v+=[e+s*i*d/2+r*j*w/2 for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
        f+=[tuple(k+i for i in g) for g in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))]
    return mesh(n,[tuple(x) for x in v],f,m) if v else None
class Face:
    """a plane: origin o, unit axes u (right), v (up); n points out"""
    def __init__(s,o,u,v): s.o=Vector(o); s.u=Vector(u).normalized(); s.v=Vector(v).normalized(); s.n=s.u.cross(s.v)
    def p(s,a,b,off=0): return s.o+s.u*a+s.v*b+s.n*off
def slab(F,poly,m,off=0,th=.012,n='sl'):
    """extruded 2D shape on a face, uv in metres"""
    if poly.is_empty: return None
    P_=[g for g in (poly.geoms if hasattr(poly,'geoms') else [poly]) if g.geom_type=='Polygon' and g.area>1e-4]
    V=[];Fc=[];UV=[]
    for g in P_:
        R_=[list(g.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in g.interiors]; flat=[c for r in R_ for c in r]
        tr=tessellate_polygon([[Vector((a,b,0)) for a,b in r] for r in R_]); k=len(V); N=len(flat)
        V+=[F.p(a,b,off+th) for a,b in flat]+[F.p(a,b,off) for a,b in flat]; UV+=flat+flat
        for t in tr:
            a,b,c=[Vector(flat[i]) for i in t]; t=t if (b-a).cross(c-a)>0 else t[::-1]; Fc.append(tuple(k+i for i in t)); Fc.append(tuple(k+N+i for i in t[::-1]))
        s=k
        for r in R_:
            for i in range(len(r)): j=(i+1)%len(r); Fc.append((s+i,s+N+i,s+N+j,s+j))
            s+=len(r)
    o=mesh(n,[tuple(x) for x in V],Fc,m); uv=o.data.uv_layers.new(name='uv')
    for l in o.data.loops: uv.data[l.index].uv=UV[l.vertex_index]
    return o
R_=lambda a,b,c,d:sbox(a,c,b,d)   # x0,x1,z0,z1
def uvtex(m,scale=1.):
    """switch a mat() material from world box projection to face uv"""
    N=m.node_tree.nodes; L=m.node_tree.links; u=N.new('ShaderNodeUVMap')
    for x in N:
        if x.type=='MAPPING': L.new(u.outputs[0],x.inputs[0])
        if x.type=='TEX_IMAGE': x.projection='FLAT'
    return m
def wipe(m,axis,name,noise_=.0):
    """hide the material where dot(P,axis) > value"""
    N=m.node_tree.nodes; L=m.node_tree.links; out=next(x for x in N if x.type=='OUTPUT_MATERIAL'); src=out.inputs[0].links[0].from_socket
    g=N.new('ShaderNodeNewGeometry'); d=N.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; d.inputs[1].default_value=axis; L.new(g.outputs['Position'],d.inputs[0]); s=d.outputs['Value']
    if noise_:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.9; L.new(g.outputs['Position'],t.inputs['Vector']); ma=N.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=noise_; L.new(t.outputs[0],ma.inputs[0]); L.new(s,ma.inputs[2]); s=ma.outputs[0]
    v=N.new('ShaderNodeValue'); v.name='WIPE'; c=N.new('ShaderNodeMath'); c.operation='GREATER_THAN'; L.new(s,c.inputs[0]); L.new(v.outputs[0],c.inputs[1])
    mx=N.new('ShaderNodeMixShader'); tr=N.new('ShaderNodeBsdfTransparent'); L.new(c.outputs[0],mx.inputs[0]); L.new(src,mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs[0]); WIPES.setdefault(name,[]).append(v); return m
rnd=random.Random(7)
def tone(n,tex,target,s,r=.7,sat=1,**k):
    """a texture pulled to a target colour (linear), so the picture's own exposure does not matter"""
    i=img(find('t',tex+'_d.jpg')); import numpy as np; q=i.copy(); q.scale(16,16); a=np.array(q.pixels[:]).reshape(-1,4)[:,:3]; a=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4).mean(0); g=a.mean(); a=g+(a-g)*sat
    return mat(n,tex=tex,s=s,r=r,sat=sat,tint=tuple(float(t/max(x,.004)) for t,x in zip(target,a)),**k)
# ---------------------------------------------------------------- materials
lum=tone('lum','fine_grained_wood',(.74,.37,.075),1.1,var=.10)
lum2=tone('lum2','fine_grained_wood',(.62,.30,.06),1.4,var=.14)
osb=tone('osb','oriented_strand_board',(.62,.30,.075),2.4,var=.06); uvtex(osb)
ply=tone('ply','plywood',(.62,.39,.17),2.4)
conc=tone('conc','smooth_concrete_floor',(.40,.40,.41),2.5,r=.9,sat=.4)
wrap=mat('wrap',(.84,.86,.88),.55); 
def imgtex(m,p,s):
    N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); u=N.new('ShaderNodeUVMap'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/s,)*3; t=N.new('ShaderNodeTexImage'); t.image=img(p); L.new(u.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],t.inputs[0]); L.new(t.outputs[0],b.inputs['Base Color'])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.05; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
imgtex(wrap,HS+'/wrap.png',2.6)
tape=mat('tape',(.62,.05,.06),.4)
def brickm(n,c1,c2,mo,w,h,gap,r,bump,off=.5,sq=1):
    m=mat(n,c1,r); N=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); u=N.new('ShaderNodeUVMap'); k=N.new('ShaderNodeTexBrick'); k.inputs['Color1'].default_value=(*c1,1); k.inputs['Color2'].default_value=(*c2,1); k.inputs['Mortar'].default_value=(*mo,1); k.inputs['Scale'].default_value=1; k.inputs['Brick Width'].default_value=w; k.inputs['Row Height'].default_value=h; k.inputs['Mortar Size'].default_value=gap; k.inputs['Mortar Smooth'].default_value=.2; k.offset=off
    L.new(u.outputs[0],k.inputs[0]); L.new(k.outputs[0],b.inputs['Base Color'])
    # each row steps out towards its lower edge
    sp=N.new('ShaderNodeSeparateXYZ'); L.new(u.outputs[0],sp.inputs[0]); q=N.new('ShaderNodeMath'); q.operation='DIVIDE'; q.inputs[1].default_value=h; L.new(sp.outputs[1],q.inputs[0]); fr=N.new('ShaderNodeMath'); fr.operation='FRACT'; L.new(q.outputs[0],fr.inputs[0]); iv=N.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; L.new(fr.outputs[0],iv.inputs[1])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=bump; L.new(iv.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
shing=brickm('shing',(.050,.055,.068),(.078,.084,.100),(.02,.022,.028),.33,.145,.006,.85,.02)
under=mat('under',(.028,.032,.05),.8)
lap=brickm('lap',(.80,.80,.78),(.80,.80,.78),(.42,.42,.41),30,.18,.006,.5,.03)
white=mat('white',(.82,.82,.80),.5); trim=mat('trim',(.86,.86,.84),.45)
stone=tone('stone','rock_wall_10',(.34,.285,.24),2.3,r=.85,bump=1,sat=1.1)
timb=tone('timb','fine_grained_wood',(.56,.20,.035),2.2,r=.5,bump=.08)
def grain(m,h=.22,v=3.4):
    for x in m.node_tree.nodes:
        if x.type=='MAPPING': x.inputs['Scale'].default_value=(1/h,1/h,1/v)
    return m
grain(timb); lumv=grain(tone('lumv','fine_grained_wood',(.66,.33,.07),1.1),.3,3.)
blk=mat('blk',(.015,.015,.018),.35); gut=mat('gut',(.02,.02,.024),.3,metal=.3)
grayb=mat('grayb',(.42,.44,.46),.9)
flag=brickm('flag',(.30,.27,.24),(.20,.19,.185),(.10,.09,.08),.95,.52,.012,.75,.004,off=.37)
pave=tone('pave','smooth_concrete_floor',(.24,.23,.22),3,r=.85,sat=.4)
mulch=tone('mulch','wood_chip_path',(.050,.026,.016),1.1,r=1,bump=1,sat=.6)
gravel=tone('gravelm','gravel',(.25,.235,.22),1.6,r=1,bump=1,sat=.35)
warmw=emis('warmw',(1,.33,.012),0.0); bulb=emis('bulb',(1,.62,.25),0.0)
wglass=glassmat('wglass',(.80,.84,.84),1.75)
inner=mat('inner',(.50,.38,.26),.8)
# ---------------------------------------------------------------- sizes (from the clip)
W=13.2; D=7.6; ZS=.45; F1=3.35; F2=3.72; E2=7.60; BY=-.75; AP=10.75; RZ=11.4; RY=3.6
WX0,WX1,WY,WZ,WA=13.25,20.70,-2.7,4.35,9.05
GX1,GY,GD,GZ,GR=26.1,1.0,8.4,3.75,6.45
BL=(0.,4.75); BR=(8.45,13.2)
wUL=(1.27,3.40,5.30,7.10); wUR=(9.78,11.88,5.30,7.10); wUM=(5.70,7.48,5.62,7.05); wLL=(1.15,3.30,1.28,3.28); wLR=(9.88,12.0,1.28,3.28); dF=(5.62,7.68,ZS,3.12)
wW1=(14.86,15.84,1.58,3.54); wW2=(18.13,19.09,1.58,3.54); wG=(16.52,17.38,5.72,7.22); dG=(22.55,25.05,0.0,2.62)
fMain=Face((0,0,0),(1,0,0),(0,0,1)); fBump=Face((0,BY,0),(1,0,0),(0,0,1)); fWing=Face((0,WY,0),(1,0,0),(0,0,1)); fGar=Face((0,GY,0),(1,0,0),(0,0,1))
# ---------------------------------------------------------------- foundation
S(box(-.02,W,-2.3,D,-.2,ZS-.26,conc,.01),3.2); S(box(-.02,W,-2.32,D,ZS-.26,ZS-.02,lum,.004),3.2); S(box(-.02,W,-2.32,D,ZS-.02,ZS,ply,0),3.2)
S(box(WX0,WX1,WY,D,-.2,ZS-.26,conc,.01),3.2); S(box(WX0,WX1,WY-.01,D,ZS-.26,ZS-.02,lum,.004),3.2); S(box(WX0,WX1,WY-.01,D,ZS-.02,ZS,ply,0),3.2)
S(box(WX1,GX1,GY,GD,-.2,.04,conc,.01),3.2); S([box(WX1,GX1,GD-.2,GD,0,.5,conc),box(GX1-.2,GX1,GY,GD,0,.5,conc)],3.2)
S(box(5.4,7.9,-2.75,-2.3,0,.22,lum,.01),3.2,end=13.2)
# lumber stack
L=[]
for i in range(5):
    for j in range(7): k=rnd.uniform(-.12,.12); L.append((21.2+k,25.2+k,-1.75+j*.15,-1.62+j*.15,.08+i*.075,.145+i*.075))
S(boxes(L,lum),3.2,end=12.7); S(boxes([(22,22.1,-1.9,-.6,0,.08),(25,25.1,-1.9,-.6,0,.08)],lum),3.2,end=12.7)
# ---------------------------------------------------------------- stud walls
def studs(p,q,z0,z1,op=(),t0=4,dur=.35,vec=(0,0,-1.2),step=.406,seg=2.6,tz=None):
    """framed wall from p to q (xy); op = openings (a,b,z0,z1) along it; tz(a)=top height"""
    p=Vector((*p,0)); q=Vector((*q,0)); ln=(q-p).length; u=(q-p)/ln; tz=tz or (lambda a:z1)
    ns=max(1,round(ln/seg))
    for s in range(ns):
        a0,a1=ln*s/ns,ln*(s+1)/ns; L=[]
        def bx(a,b,za,zb):
            a=max(a,a0);b=min(b,a1)
            if b-a<.02 or zb-za<.02: return
            A=p+u*a;B=p+u*b; n=Vector((-u.y,u.x,0))*.07
            X=[A.x-abs(n.x),B.x+abs(n.x)] if u.x>=0 else [B.x-abs(n.x),A.x+abs(n.x)]; Y=[A.y-abs(n.y),B.y+abs(n.y)] if u.y>=0 else [B.y-abs(n.y),A.y+abs(n.y)]
            L.append((X[0],X[1],Y[0],Y[1],za,zb))
        cuts=[(0,ln)]
        for o in op:
            if o[2]<=z0+.05: cuts=[c for k in cuts for c in ((k[0],min(k[1],o[0])),(max(k[0],o[1]),k[1])) if c[1]-c[0]>.02]
        for c in cuts: bx(c[0],c[1],z0,z0+.045)
        if tz(0)==z1: bx(0,ln,z1-.09,z1-.047); bx(0,ln,z1-.045,z1)
        a=0
        X=[i*step for i in range(int(ln/step)+1)]+[ln-.045]
        for o in op: X+=[o[0]-.05,o[0]-.1,o[1],o[1]+.05]
        for x in X:
            o=next((o for o in op if o[0]-.02<x+.02<o[1]-.001),None); top=tz(x)-(.09 if tz(0)==z1 else .1)
            if o:
                if o[2]>z0+.1: bx(x,x+.042,z0+.045,o[2]-.045)
                bx(x,x+.042,o[3]+.24,top)
            else: bx(x,x+.042,z0+.045,top)
        for o in op:
            if o[2]>z0+.1: bx(o[0],o[1],o[2]-.045,o[2])
            bx(o[0]-.05,o[1]+.05,o[3],min(o[3]+.24,z1-.09))
        d=(p+u*a0).x/W*.45
        S(boxes(L,lum if s%2 else lum2),t0+d,dur,vec)
def G(o): return (o[0],o[1],o[2],o[3])
t=3.95
studs((0,.08),(W,.08),ZS,F1,[wLL,dF,wLR],t); studs((0,0),(0,D),ZS,F1,[(2,3,1.3,3)],t); studs((0,D),(W,D),ZS,F1,[(1.5,3.4,1.2,3),(5.2,8.2,ZS,3),(9.6,11.8,1.2,3)],t+.05)
studs((W,.1),(W,D),ZS,F1,[(3,5,ZS,2.9)],t+.05); studs((4.75,.1),(4.75,D),ZS,F1,[(2.5,4,ZS,2.9)],t); studs((8.45,.1),(8.45,D),ZS,F1,[(1.5,3.4,ZS,2.9)],t); studs((8.5,3.9),(W,3.9),ZS,F1,[(1,2.2,ZS,2.9)],t)
studs((WX0,WY+.08),(WX1,WY+.08),ZS,WZ-.32,[(a-WX0,b-WX0,c,d) for a,b,c,d in (wW1,wW2)],t+.1); studs((WX0+.07,WY),(WX0+.07,0),ZS,WZ-.32,[],t+.1); studs((WX1-.07,WY),(WX1-.07,D),ZS,WZ-.32,[(5,7,1.3,3.3)],t+.15); studs((WX0,D),(WX1,D),ZS,WZ-.32,[(2,4.5,1,3.2)],t+.15); studs((WX0,2.2),(WX1,2.2),ZS,WZ-.32,[(1,2,ZS,2.9),(4.5,5.6,ZS,2.9)],t+.12)
studs((WX1,GY+.08),(GX1,GY+.08),.05,GZ-.2,[(dG[0]-WX1,dG[1]-WX1,.05,dG[3])],t+.2); studs((GX1-.07,GY),(GX1-.07,GD),.05,GZ-.2,[],t+.2); studs((WX1,GD),(GX1,GD),.05,GZ-.2,[],t+.2)
# second floor deck + joists
S(boxes([(x,x+.045,.02,D,F1,F2-.03) for x in [i*.406 for i in range(33)]],lum2),4.5,.25,(0,0,.8)); S(boxes([(0,W,.02,.065,F1,F2-.03),(0,W,D-.05,D,F1,F2-.03)],lum),4.5,.25,(0,0,.8)); S(box(0,W,.02,D,F2-.03,F2,ply,0),4.6,.25,(0,0,.8))
S(boxes([(a,b,BY+.05,.06,F2+.18,F2+.42) for a,b in (BL,BR)],lum),4.6,.2,(0,0,.6))
t=4.75
studs((BL[0],BY+.08),(BL[1],BY+.08),F2,E2,[wUL],t); studs((BR[0],BY+.08),(BR[1],BY+.08),F2,E2,[(wUR[0]-BR[0],wUR[1]-BR[0],*wUR[2:])],t); studs((BL[1],.08),(BR[0],.08),F2,E2,[(wUM[0]-BL[1],wUM[1]-BL[1],*wUM[2:])],t)
studs((0,BY),(0,D),F2,E2,[(3,4.2,5,7)],t); studs((BL[1]-.07,BY),(BL[1]-.07,D),F2,E2,[(3,4,F2,5.9)],t); studs((BR[0]+.07,BY),(BR[0]+.07,D),F2,E2,[(3,4,F2,5.9)],t); studs((W-.07,BY),(W-.07,D),F2,E2,[],t); studs((0,D),(W,D),F2,E2,[(1.3,3.3,5,7),(5.5,7.5,5,7),(9.7,11.8,5,7)],t)
# porch: posts, beam, rafters
PX=(.2,4.62,9.03,12.95); PY=-2.15
S(boxes([(x-.045,x+.045,PY-.045,PY+.045,ZS,3.55) for x in PX],lum),4.7,.25,(0,0,.8),end=11.9); S(boxes([(-.1,W+.1,PY-.09,PY+.09,3.55,3.82)],lum),4.75,.25,(0,0,.8))
S(beams([((x+a,PY-.05,2.4),(x+a*4,PY-.9,.02)) for x,a in ((.2,-.12),(4.62,-.1),(4.62,.1),(9.03,.1))],lum,.04,.09),5.2,.2,(0,-.5,0),end=11.9)
S(boxes([(6.0,6.05,.2,.25,ZS,3.0),(6.9,6.95,1.6,1.65,ZS,3.0)],lum2),4.6,end=10.4)
PZ0,PZ1,PYE=4.02,5.12,-2.78
def prz(y): return PZ0+(PZ1-PZ0)*(y-PYE)/(0-PYE)
S(beams([((x,PYE,prz(PYE)-.09),(x,-.0,prz(0)-.09)) for x in [i*.61-.1 for i in range(23)]],lum,.045,.14),4.95,.3,(0,-.4,1.2)); S(boxes([(-.3,W-.1,PYE-.03,PYE+.015,prz(PYE)-.17,prz(PYE)-.0)],lum),5.1,.25,(0,-.6,.6))
# roof frames
def truss(pts,z_e,m=lum,web=True):
    """pts: left eave, apex, right eave (3D)"""
    a,c,b=[Vector(p) for p in pts]; L=[(a,c),(b,c),(a,b)]
    if web:
        k=.5; mL=a.lerp(c,.5); mR=b.lerp(c,.5); l=a.lerp(b,1/3); r=a.lerp(b,2/3); L+=[(l,mL),(l,c),(r,c),(r,mR)]
    return beams(L,m,.045,.12)
OH=.35
def gz(x,x0,x1,ze,za): c=(x0+x1)/2; h=(x1-x0)/2+OH; return za-(za-ze)*abs(x-c)/h
def gable_tr(x0,x1,y0,y1,ze,za,t0,step=.61,off=.12,vec=(0,0,1.8),web=True):
    c=(x0+x1)/2; h=(x1-x0)/2+OH; n=max(1,int((y1-y0)/step))
    for i in range(n+1):
        y=y0+(y1-y0)*i/n; S(truss(((c-h,y,ze-off),(c,y,za-off),(c+h,y,ze-off)),ze,lum if i%2 else lum2,web),t0+i*.045,.25,vec)
def main_z(y): return RZ-(RZ-E2-.05)*abs(y-RY)/(RY+.45)
def main_tr(x0,x1,ye,yr,yb,ze,zr,t0,step=.61,off=.12):
    n=int((x1-x0)/step)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n; a,c,b=Vector((x,ye,ze-off)),Vector((x,yr,zr-off)),Vector((x,yb,ze-off)); L=[(a,c),(b,c),(a,b),(a.lerp(b,1/3),a.lerp(c,.5)),(a.lerp(b,1/3),c),(a.lerp(b,2/3),c),(a.lerp(b,2/3),b.lerp(c,.5))]
        S(beams(L,lum if i%2 else lum2,.045,.12),t0+i*.022,.25,(0,0,2.0))
EB=E2+.05
main_tr(.05,W-.05,-.45,RY,RY*2+.45,EB,RZ,5.85); S(boxes([(-.3,W+.3,RY-.03,RY+.03,RZ-.16,RZ-.04)],lum),6.05,.2,(0,0,1))
gable_tr(*BL,BY+.1,1.9,E2+.03,AP,5.75); gable_tr(*BR,BY+.1,1.9,E2+.03,AP,5.85)
SR=9.75; SY=3.5; SE=4.45
main_tr(WX0+.1,WX1-.1,.2,SY,6.8,SE,SR,5.55)
gable_tr(WX0,WX1,WY+.1,1.2,WZ,WA,5.3,web=False)
def gab_studs(x0,x1,y,ze,za,op,t0,z0): studs((x0,y+.07),(x1,y+.07),z0,za,op,t0,vec=(0,0,1.5),tz=lambda a:gz(x0+a,x0,x1,ze,za)-.05)
gab_studs(WX0,WX1,WY,WZ,WA,[(wG[0]-WX0,wG[1]-WX0,wG[2],wG[3])],5.4,WZ-.32); gab_studs(*BL,BY,E2,AP,[],5.9,E2); gab_studs(*BR,BY,E2,AP,[],6.0,E2)
gyr=(GY-.4+GD+.3)/2; main_tr(WX1+.1,GX1-.05,GY-.4,gyr,GD+.3,GZ,GR,4.75)
# ---------------------------------------------------------------- wall shapes (u=x, v=z)
def H(*o): return unary_union([R_(*q) for q in o])
def gab(x0,x1,ze,za,zb,out=0): c=(x0+x1)/2; k=(za-ze)/((x1-x0)/2+OH); zz=za-k*(x1-x0)/2; return Polygon([(x0,zb),(x1,zb),(x1,zz),(c,za),(x0,zz)])
pLow=R_(0,W,ZS-.3,3.9).difference(H(wLL,wLR,(dF[0],dF[1],ZS,dF[3])))
pBL=gab(*BL,E2,AP-.05,F2+.4).difference(H(wUL)); pBR=gab(*BR,E2,AP-.05,F2+.4).difference(H(wUR)); pMid=R_(BL[1],BR[0],4.4,E2+.02).difference(H(wUM))
pW=gab(WX0,WX1,WZ,WA-.05,.0).difference(H(wW1,wW2,wG)); pG=R_(WX1,GX1,0,GZ-.05).difference(H((dG[0],dG[1],-1,dG[3])))
sWL=Face((WX0,0,0),(0,-1,0),(0,0,1)); sBL=Face((BL[1],0,0),(0,1,0),(0,0,1)); sBR=Face((BR[0],0,0),(0,-1,0),(0,0,1))
pSW=R_(0,-WY,0,WZ); pSB=R_(BY,0,4.4,E2); pSB2=R_(0,-BY,4.4,E2)
WALLS=[('low',fMain,pLow),('bl',fBump,pBL),('br',fBump,pBR),('mid',fMain,pMid),('w',fWing,pW),('g',fGar,pG),('sw',sWL,pSW),('sb',sBL,pSB),('sr',sBR,pSB2)]
# roof planes: Face with v running up the slope; polygon in (u, along slope)
def roofF(p0,p1,q): p0=Vector(p0);p1=Vector(p1);q=Vector(q); u=(p1-p0).normalized(); v=(q-p0); v=(v-u*v.dot(u)); return Face(p0,u,v),(p1-p0).length,v.length
ROOFS=[]
def roof(n,p0,p1,q,poly=None,t=(7.4,10.0)): F,a,b=roofF(p0,p1,q); ROOFS.append((n,F,poly(a,b) if poly else R_(0,a,0,b),t))
rk=.38 # rake overhang
roof('main',(-rk,-.45,EB),(W+rk,-.45,EB),(-rk,RY,RZ),t=(7.75,9.45)); roof('mainb',(W+rk,RY*2+.45,EB),(-rk,RY*2+.45,EB),(W+rk,RY,RZ),t=(7.7,9.4))
roof('side',(WX0,.2,SE),(WX1+.3,.2,SE),(WX0,SY,SR),t=(7.8,9.6)); roof('sideb',(WX1+.3,6.8,SE),(WX0,6.8,SE),(WX1+.3,SY,SR),t=(7.8,9.6))
def groof(n,x0,x1,yf,yb,ze,za,t):
    c=(x0+x1)/2;h=(x1-x0)/2+OH; roof(n+'l',(c-h,yb,ze),(c-h,yf,ze),(c,yf,za),t=t); roof(n+'r',(c+h,yf,ze),(c+h,yb,ze),(c,yf,za),t=t)
groof('bl',*BL,BY-rk,2.9,E2,AP,(7.5,9.55)); groof('br',*BR,BY-rk,2.9,E2,AP,(7.5,9.6)); groof('w',WX0,WX1,WY-rk,3.0,WZ,WA,(7.45,9.7))
roof('gar',(WX1,GY-.4,GZ),(GX1+.3,GY-.4,GZ),(WX1,gyr,GR),t=(7.9,9.8)); roof('garb',(GX1+.3,GD+.3,GZ),(WX1,GD+.3,GZ),(GX1+.3,gyr,GR),t=(7.9,9.8))
roof('porch',(-.35,PYE,PZ0),(W-.05,PYE,PZ0),(-.35,0,PZ1),t=(8.0,9.5))
# ---------------------------------------------------------------- sheathing: sheets fly in
def sheets(F,poly,m,off,th,t0,span,vec,sw=2.44,sh=1.22,rowstag=True):
    x0,y0,x1,y1=poly.bounds; r=0; y=y0
    while y<y1-.02:
        x=x0-(sw/2 if r%2 and rowstag else 0)
        while x<x1-.02:
            c=poly.intersection(sbox(x+.004,y+.004,x+sw-.004,y+sh-.004))
            if c.area>.02:
                k=rnd.random(); v=Vector(vec(k,(x-x0)/(x1-x0+.01))); S(slab(F,c,m,off,th),t0+span*(.65*(y-y0)/(y1-y0+.01)+.35*k),.42,v)
            x+=sw
        y+=sh; r+=1
fr=lambda sx,sy,sz:(lambda k,u:(sx*(1 if u>.5 else -1)*(4+5*k),sy*(3+3*k),sz*(1+4*k)))
T0={'low':6.6,'w':6.55,'bl':6.9,'br':6.95,'mid':6.9,'g':7.15,'sw':6.7,'sb':7.0,'sr':7.0}
LOWC={'w':.2,'low':.3}
for n,F,p in WALLS: sheets(F,p.intersection(sbox(-99,LOWC.get(n,0),99,99)),osb,.0,.012,T0[n],.45,fr(1,-1,.8),4.45 if n=='low' else 20,20,False)
for n,F,p,t in ROOFS: sheets(F,p,osb,.0,.016,t[0]-.35,.55,lambda k,u:(3*(u-.5),-2,6+4*k),6.9,20,False)
# ---------------------------------------------------------------- wrap, shingles, siding: wipes
Wz={}
def wm(base,axis,name,**k):
    m=base.copy(); m.name=base.name+name; return wipe(m,axis,name,**k)
for n,F,p in WALLS: slab(F,p.intersection(sbox(-99,{'w':.58,'low':ZS+.05}.get(n,0),99,99)),wm(wrap,(0,0,1),'wrap_'+n),.013,.004)
ROLL=[]
for n,x0,x1,y in (('low',0,W,0),('w',WX0,WX1,WY),('bl',*BL,BY),('br',*BR,BY)):
    o=lathe([(0,0),(.11,0),(.11,x1-x0),(0,x1-x0)],white,(x0,y-.13,0),20); o.rotation_euler=(0,P/2,0); ROLL.append((o,'wrap_'+n))
S(slab(fWing,R_(WX0,WX1,WZ-.03,WZ+.02),tape,.018,.002),9.0); S(slab(fBump,H((0,4.75,E2-.03,E2+.02),(8.45,13.2,E2-.03,E2+.02)),tape,.018,.002),8.9)
for n,F,p,t in ROOFS:
    up=F.v; ax=tuple(up); slab(F,p.intersection(sbox(-1,-1,99,.75)),wm(under,ax,'ice_'+n),.017,.003); slab(F,p,wm(shing,ax,'shing_'+n),.021,.012)
def ridgecap(a,b,t0,w=.16): S(beams([(a,b)],shing,w*1.3,.05),t0)
ridgecap((-rk,RY,RZ+.03),(W+rk,RY,RZ+.03),10.35); ridgecap((WX0,SY,SR+.03),(WX1+.3,SY,SR+.03),10.4); ridgecap((WX1,gyr,GR+.03),(GX1+.3,gyr,GR+.03),10.45)
for x0,x1,yf,za in ((*BL,BY,AP),(*BR,BY,AP),(WX0,WX1,WY,WA)): ridgecap(((x0+x1)/2,yf-rk,za+.03),((x0+x1)/2,2.8,za+.03),10.4)
# siding
SB=1.02; SBW=1.5   # stone tops
for n,F,p in WALLS:
    lo=n in ('low','mid','sw','g'); z0={'low':SB,'w':0,'sw':0,'g':.05}.get(n,0)
    if n=='w':
        pu=p.intersection(sbox(0,WZ,99,99)); pl=p.intersection(sbox(0,0,99,WZ)); slab(F,pu,wm(white,(0,0,-1),'side_w'),.02,.012); st=unary_union([R_(x,x+.05,WZ,10) for x in [WX0+.02+i*.405 for i in range(19)]]); slab(F,pu.intersection(st),wm(white,(0,0,-1),'side_w'),.032,.02)
        slab(F,pl,wm(lap,(0,0,-1),'side_low'),.02,.018); continue
    if lo: slab(F,p,wm(lap,(0,0,-1),'side_'+('mid' if n=='mid' else 'low')),.02,.018)
    else:
        slab(F,p,wm(white,(0,0,-1),'side_up'),.02,.012); a,_,b,_=p.bounds; st=unary_union([R_(x,x+.05,0,12) for x in [a+.02+i*.405 for i in range(int((b-a)/.405)+1)]]); slab(F,p.intersection(st),wm(white,(0,0,-1),'side_up'),.032,.02)
S(slab(fWing,R_(WX0-.02,WX1+.02,WZ-.12,WZ+.1),trim,.03,.05),11.0); S(boxes([(BL[0]-.02,BL[1]+.02,BY-.07,BY,E2-.1,E2+.1),(BR[0]-.02,BR[1]+.02,BY-.07,BY,E2-.1,E2+.1)],trim),10.9)
S(boxes([(x-.09,x+.07,y-.06,y+.02,z0,z1) for x,y,z0,z1 in ((BL[0]+.05,BY,4.3,E2),(BL[1]-.04,BY,4.4,E2),(BR[0]+.04,BY,4.4,E2),(BR[1]-.05,BY,4.4,E2),)],trim),10.9); S(boxes([(x-.07,x+.07,y-.06,y+.02,z0,z1) for x,y,z0,z1 in ((.03,0,SB,3.5),(WX0+.05,WY,0,WZ),(WX1-.05,WY,0,WZ),(GX1-.05,GY,0,GZ-.1))],trim),12.5)
# rakes, fascia, soffit
def rakes(x0,x1,y,ze,za,t0,m=trim,d=.26,yy=0):
    c=(x0+x1)/2;h=(x1-x0)/2+OH; y=y-rk-yy; k=(za-ze)/h
    o=[mesh('rk',[(c-h,y,ze-d+0),(c-h,y,ze+.02),(c,y,za+.02),(c+h,y,ze+.02),(c+h,y,ze-d),(c,y,za-d*1.35),(c-h,y-.035,ze-d),(c-h,y-.035,ze+.02),(c,y-.035,za+.02),(c+h,y-.035,ze+.02),(c+h,y-.035,ze-d),(c,y-.035,za-d*1.35)],[(6,7,8,11),(11,8,9,10),(0,5,11,6),(5,4,10,11),(1,2,8,7),(2,3,9,8),(0,1,7,6),(4,3,9,10)],m)]
    # soffit
    o.append(mesh('sf',[(c-h,y,ze-.06),(c,y,za-.06),(c+h,y,ze-.06),(c-h,y+rk+.03,ze-.06),(c,y+rk+.03,za-.06),(c+h,y+rk+.03,ze-.06)],[(0,3,4,1),(1,4,5,2)],m)); 
    # eave returns
    o.append(boxes([(c-h-.025,c-h+OH+.05,y-.041,y+.05,ze-d-.004,ze-.03),(c+h-OH-.05,c+h+.025,y-.041,y+.05,ze-d-.004,ze-.03)],m)); S(o,t0); return o
for a in ((*BL,BY,E2,AP),(*BR,BY,E2,AP),(WX0,WX1,WY,WZ,WA)): S(rakes(*a,7.9,lum2,.2)[0],7.9); rakes(*a,10.85,yy=.012)
def fascia(x0,x1,y,z,t0,m=trim,ys=.45): S(boxes([(x0,x1,y-.03,y,z-.2,z+.0),(x0,x1,y,y+ys,z-.2,z-.17)],m),t0)
fascia(BL[1]+.1,BR[0]-.1,-.46,EB,10.95); fascia(WX1,GX1+.3,GY-.42,GZ,11.6); fascia(-.37,W-.05,PYE-.02,PZ0,11.95,ys=.7); fascia(WX0-.02,WX1+.3,WY-.03,WZ-.0,99)
S(boxes([(-.33,W,PYE+.6,0,3.64,3.66)],trim),11.95)   # porch ceiling
S(boxes([(-.1,W+.05,PY-.12,PY+.12,3.5,3.86)],trim),12.0)
S(boxes([(BL[1]+.1,BR[0]-.1,-.57,-.47,EB-.13,EB+.0),(-.4,W-.03,PYE-.14,PYE-.03,PZ0-.14,PZ0),(WX1,GX1+.33,GY-.54,GY-.44,GZ-.13,GZ),(BL[1]+.05,BL[1]+.13,-.12,-.04,5.0,EB-.1),(BR[0]-.13,BR[0]-.05,-.12,-.04,5.0,EB-.1),(WX1+.02,WX1+.1,GY-.12,GY-.04,.1,GZ-.1)],gut),13.3)
# ---------------------------------------------------------------- windows
def window(F,o,t0,cols=2,rows=2,warm=True,pair=1):
    a,b,c,d=o; f=.055; y=F.o.y; L=[(a,b,y-.05,y+.05,c,c+f),(a,b,y-.05,y+.05,d-f,d),(a,a+f,y-.05,y+.05,c,d),(b-f,b,y-.05,y+.05,c,d)]
    for i in range(1,pair): x=a+(b-a)*i/pair; L.append((x-.05,x+.05,y-.05,y+.05,c,d))
    z=(c+d)/2; L.append((a,b,y-.035,y+.03,z-.03,z+.03))
    for i in range(pair):
        x0=a+(b-a)*i/pair;x1=a+(b-a)*(i+1)/pair; xm=(x0+x1)/2; L.append((xm-.011,xm+.011,y-.025,y,c,d))
    S(boxes(L,blk),t0,.2,(0,-.5,0)); S(box(a,b,y-.004,y+.004,c,d,wglass,0),t0,.2,(0,-.5,0))
    S(boxes([(a-.09,b+.09,y-.075,y-.02,d,d+.12),(a-.09,b+.09,y-.085,y-.02,c-.08,c),(a-.09,a,y-.07,y-.02,c,d),(b,b+.09,y-.07,y-.02,c,d)],trim),max(t0+.2,11.2 if c>4 else 12.4))
    if warm: S(box(a-.3,b+.3,y+.55,y+.56,c-.2,d+.2,warmw,0),13.9)
for F,o,t0,p in ((fBump,wUL,10.55,2),(fBump,wUR,10.6,2),(fMain,wUM,10.65,2),(fMain,wLL,10.75,2),(fMain,wLR,10.8,2),(fWing,wW1,10.85,1),(fWing,wW2,10.9,1),(fWing,wG,10.7,1)): window(F,o,t0,pair=p,warm=o not in (wW1,wW2))
WG_=wG
# dark rooms behind openings once sheathed
S(boxes([(.2,W-.2,4.6,4.62,ZS,3.3),(.2,W-.2,3.0,3.02,F2,E2)],mat('dk',(.05,.035,.025),1)),8.15); S(boxes([(WX0+.2,WX1-.2,.6,.62,ZS,4.2),(WG_[0]-.5,WG_[1]+.5,-.9,-.88,5.4,7.5)],M['dk']),8.15)
# ---------------------------------------------------------------- porch finish
S(boxes([(-.05,W,-2.42,0.02,ZS-.10,ZS+.012),(-.05,W,-2.4,-2.36,.0,ZS-.1)],lum2),11.9,end=13.45)
def post(x,t0):
    o=[box(x-.14,x+.14,PY-.14,PY+.14,ZS,3.5,timb,.012),box(x-.18,x+.18,PY-.18,PY+.18,ZS,ZS+.24,timb,.012),box(x-.18,x+.18,PY-.18,PY+.18,3.28,3.5,timb,.012)]
    for s in (-1,1):
        if (x<1 and s<0) or (x>12 and s>0): continue
        P0=Vector((x+s*.13,PY,2.62));P2=Vector((x+s*.80,PY,3.46));P1=Vector((x+s*.30,PY,3.12)); v=[];f=[]
        for i in range(13):
            k=i/12; c=P0*(1-k)**2+P1*2*k*(1-k)+P2*k*k; tn=((P1-P0)*(1-k)+(P2-P1)*k).normalized(); nn=Vector((-tn.z,0,tn.x))
            for a,b in ((-1,-1),(1,-1),(1,1),(-1,1)): v.append(tuple(c+nn*a*.06+Vector((0,b*.06,0))))
        for i in range(12):
            for j in range(4): q=i*4; f.append((q+j,q+(j+1)%4,q+4+(j+1)%4,q+4+j))
        o.append(mesh('br',v,f,timb))
    S(o,t0,.25,(0,0,-.0))
for i,x in enumerate(PX): post(x,11.85+i*.05)
S(box(dF[0],dF[1],-.05,.03,ZS,dF[3],lumv,.004),11.95,.2,(0,-.6,0),end=13.35); S(boxes([(x,x+.012,-.056,-.05,ZS,dF[3]) for x in (6.14,6.65,7.16)],M['dk']),12.05,end=13.35)
# grey cement board at the base, then stone
base=H((-.02,dF[0]-.14,.0,SB),(dF[1]+.14,W,.0,SB)); S(slab(fMain,base,grayb,.02,.03),11.6,.25,(0,-.5,0),end=13.4); S(slab(fWing,R_(WX0,WX1,0,SBW-.05).difference(H()),grayb,.02,.03),11.7,.25,(0,-.5,0),end=12.5)
ax=(1,0,0); slab(fMain,base,wm(stone,ax,'stone'),.03,.09); slab(fWing,R_(WX0-.05,WX1+.05,-.1,SBW-.02),wm(stone,ax,'stone'),.05,.10); slab(sWL,R_(0,-WY+.05,-.1,SBW-.02),wm(stone,ax,'stone'),.05,.06)
cap=mat('cap',(.55,.53,.50),.8); S(boxes([(-.04,dF[0]-.14,-.17,0,SB,SB+.06),(dF[1]+.14,W,-.17,0,SB,SB+.06),(WX0-.09,WX1+.09,WY-.2,WY,SBW-.02,SBW+.05)],cap),13.45)
slab(Face((0,-2.40,0),(1,0,0),(0,0,1)),R_(-.05,W,-.1,ZS-.07),wm(stone,ax,'stone'),0,.06)
S(boxes([(-.1,W,-2.5,0,ZS-.07,ZS+.01)],cap),13.4); S(slab(Face((0,0,0),(1,0,0),(0,1,0)),R_(-.1,W,-2.5,0),flag,ZS+.01,.012),13.4)
S([box(5.35,7.95,-3.32,-2.4,-.1,.12,stone,.01),box(5.32,7.98,-3.35,-2.4,.12,.17,cap,.012),box(5.35,7.95,-2.9,-2.4,.17,.29,stone,.01),box(5.32,7.98,-2.95,-2.4,.29,.34,cap,.012)],13.5)
# front doors
def doors(t0):
    y=-.02; a,b,c,d=dF; o=[]; c=c+.02
    o.append(boxes([(a-.13,a,y-.09,y+.05,c,d+.13),(b,b+.13,y-.09,y+.05,c,d+.13),(a,b,y-.09,y+.05,d,d+.13)],trim)); m=(a+b)/2
    for x0,x1 in ((a+.02,m-.003),(m+.003,b-.02)):
        s=.13; zb=c+.78; L=[(x0,x0+s,y-.048,y+.02,c,d),(x1-s,x1,y-.048,y+.02,c,d),(x0,x1,y-.045,y+.02,d-s,d),(x0,x1,y-.045,y+.02,c,c+.18),(x0,x1,y-.045,y+.02,zb-.1,zb),(x0,x1,y-.02,y+.02,c,zb),(x0+s+.09,x1-s-.09,y-.04,y+.02,c+.26,zb-.18)]
        xm=(x0+x1)/2; L.append((xm-.012,xm+.012,y-.03,y,zb,d))
        for k in (1,2): z=zb+(d-s-zb)*k/3+0; L.append((x0,x1,y-.03,y,z-.012,z+.012)) if k==1 or 1 else 0
        o.append(boxes(L,blk)); o.append(box(x0+s,x1-s,y-.012,y-.006,zb,d-s,wglass,0))
    for x in (m-.075,m+.075): o.append(box(x-.012,x+.012,y-.10,y-.075,c+.85,c+1.2,gut,.005)); o.append(box(x-.02,x+.02,y-.08,y-.045,c+1.28,c+1.33,gut,.005))
    S(o,t0,.2,(0,-.5,0)); S(box(a-.4,b+.4,1.3,1.31,c,d+.2,warmw,0),13.9)
doors(13.4)
def lantern(x,z,y=-.06,s=1.):
    o=[box(x-.055*s,x+.055*s,y-.02,y+.02,z-.05,z+.22,blk,.004)]; yy=y-.13*s; w=.085*s;h=.17*s
    o.append(boxes([(x+a*w-.008,x+a*w+.008,yy+b*w-.008,yy+b*w+.008,z-h,z+h) for a in (-1,1) for b in (-1,1)]+[(x-w-.01,x+w+.01,yy-w-.01,yy+w+.01,z-h-.02,z-h),(x-w-.01,x+w+.01,yy-w-.01,yy+w+.01,z+h,z+h+.015)],blk)); o.append(lathe([(0,h+.14),(.02,h+.12),(.03,h+.08),(w*1.25,h+.015)],blk,(x,yy,z),4)); o[-1].rotation_euler.z=P/4
    o.append(boxes([(x-.01,x+.01,yy,y,z+h+.09,z+h+.11)],blk)); o.append(lathe([(0,-.07),(.022,-.05),(.026,0),(.014,.05),(0,.07)],bulb,(x,yy,z-.02),12)); S(o,13.45)
    l=bpy.data.lights.new('lan','POINT'); l.energy=0; l.color=(1,.62,.28); l.shadow_soft_size=.04; q=bpy.data.objects.new('lan',l); q.location=(x,yy-.02,z); col.objects.link(q); LAN.append(q)
LAN=[]
lantern(5.12,2.62); lantern(8.18,2.62); lantern(25.55,2.35,GY-.06,.9)
for x in (2.2,6.65,10.9):
    q=area(x,-1.2,3.8,.8,.5,0,(1,.66,.34)); LAN.append(q)
# garage door
gd=[boxes([(dG[0],dG[1],GY-.02,GY+.03,z,z+.62) for z in (.04,.68,1.32,1.96)],white)]; gd.append(boxes([(dG[0]+.1+i*.6,dG[0]+.6+i*.6,GY-.03,GY-.02,z+.07,z+.55) for i in range(4) for z in (.04,.68,1.32)],trim)); gd.append(boxes([(dG[0]+.12+i*.6+k*.12,dG[0]+.22+i*.6+k*.12,GY-.032,GY-.02,2.12+j*.19,2.28+j*.19) for i in range(4) for k in range(4) for j in range(2)],blk))
S(gd,12.15,.35,(0,.3,2.4)); S(boxes([(dG[0]-.12,dG[0],GY-.07,GY,0,dG[3]+.12),(dG[1],dG[1]+.12,GY-.07,GY,0,dG[3]+.12),(dG[0],dG[1],GY-.07,GY,dG[3],dG[3]+.12)],trim),12.4)
S(boxes([(WX1,GX1,GY+4,GY+4.02,0,3.4)],M['dk']),10.6,end=99)
exec(open(HS+'/lot.py').read())
