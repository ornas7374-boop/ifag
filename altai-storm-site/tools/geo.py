# the house of the picture, measured: x along the glass side, +z out of it, y up. Every face is a quad with its own light-map rectangle
import numpy as np
TIMBER,METAL,SOFFIT,STONE,PLASTER,CONC,OAK,CREAM,FRAME,WHITE,DARK,GLOW,FIRE,PAVE,CEIL,SHEATH,STUD,CLOTH=range(18)
STATIC,ROOF,SLAB,UWALL,BOARD,UFRAME,LWALL,LFURN,RAIL,DOORT,DOORR,LFRAME=range(12)
Q=[]   # (4 points, normal, mat, part, seed, density)
def quad(p,n,mat,part=0,seed=0.,den=30):
    if np.dot(np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0])),n)<0: p=[p[0],p[3],p[2],p[1]]
    Q.append((np.array(p,float),np.array(n,float),mat,part,seed,den))
F={'-x':((0,0,1),(0,0,0),(0,1,0),(0,1,1)), '+x':((1,0,0),(1,0,1),(1,1,1),(1,1,0)),'-y':((0,0,0),(0,0,1),(1,0,1),(1,0,0)),'+y':((0,1,1),(0,1,0),(1,1,0),(1,1,1)),'-z':((1,0,0),(0,0,0),(0,1,0),(1,1,0)),'+z':((0,0,1),(1,0,1),(1,1,1),(0,1,1))}
N={'-x':(-1,0,0),'+x':(1,0,0),'-y':(0,-1,0),'+y':(0,1,0),'-z':(0,0,-1),'+z':(0,0,1)}
def box(x0,x1,y0,y1,z0,z1,mat,part=0,seed=0.,den=30,skip='',mats={},bev=0):
    lo=np.array([x0,y0,z0]);d=np.array([x1,y1,z1])-lo
    f={}
    for k,c in F.items():
        if k in skip.split(): continue
        n=np.array(N[k],float); P=[lo+np.array(v)*d for v in c]
        if bev:
            ctr=sum(P)/4; P=[p+np.where(n==0,np.sign(ctr-p)*bev,0) for p in P]
        f[k]=P; quad(P,n,mats.get(k,mat),part,seed,den)
    if bev:
        ks=list(f)
        for i,a in enumerate(ks):
            for b in ks[i+1:]:
                if a[1]==b[1]: continue
                A=[p for p in f[a]]; B=[p for p in f[b]]; pr=[]
                for p in A:
                    for q in B:
                        if np.linalg.norm(p-q)<bev*1.5: pr.append((p,q))
                if len(pr)==2:
                    n=np.array(N[a],float)+np.array(N[b],float); n/=np.linalg.norm(n); q4=[pr[0][0],pr[1][0],pr[1][1],pr[0][1]]
                    if np.dot(np.cross(q4[1]-q4[0],q4[2]-q4[0]),n)<0: q4=q4[::-1]
                    quad(q4,n,mats.get(a,mat),part,seed,4)
        for sx in(0,1):
            for sy in(0,1):
                for sz in(0,1):
                    c=np.where([sx,sy,sz],lo+d,lo); t=[]
                    for k in ks:
                        n=np.array(N[k],float)
                        if (n@ (np.array([sx,sy,sz])*2-1))<.5: continue
                        t.append(min(f[k],key=lambda p:np.linalg.norm(p-c)))
                    if len(t)==3:
                        n=(np.array([sx,sy,sz])*2-1)/np.sqrt(3.); quad([t[0],t[1],t[2],t[2]],n,mats.get('+y',mat),part,seed,4)
def wall(ax,at,th,u0,u1,v0,v1,holes,mo,mi,part=0,den=30,den2=44,rev=CREAM):
    """a wall across axis ax ('x' or 'z') from `at` inward by th (signed), with holes (u0,u1,v0,v1); mo outside, mi inside"""
    us=sorted({u0,u1,*[h[0] for h in holes],*[h[1] for h in holes]}); vs=sorted({v0,v1,*[h[2] for h in holes],*[h[3] for h in holes]})
    P=lambda a,u,v:(a,v,u) if ax=='x' else (u,v,a); s=-np.sign(th); no=(s,0,0) if ax=='x' else (0,0,s); ni=tuple(-c for c in no)
    def put(a,ua,ub,va,vb,n,m,d):
        q=[P(a,ua,va),P(a,ub,va),P(a,ub,vb),P(a,ua,vb)]
        if np.dot(np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0])),n)<0:q=q[::-1]
        quad(q,n,m,part,0,d)
    # merge cells in each row
    for j in range(len(vs)-1):
        run=None
        for i in range(len(us)-1):
            hole=any(h[0]<=us[i]+1e-6 and h[1]>=us[i+1]-1e-6 and h[2]<=vs[j]+1e-6 and h[3]>=vs[j+1]-1e-6 for h in holes)
            if not hole: run=(us[i] if run is None else run[0],us[i+1]) 
            if (hole or i==len(us)-2) and run: put(at,*run,vs[j],vs[j+1],no,mo,den); put(at+th,*run,vs[j],vs[j+1],ni,mi,den2); run=None
    for h in holes:
        for (a,b,c,d,n) in ((h[0],h[1],h[2],h[2],(0,1,0)),(h[0],h[1],h[3],h[3],(0,-1,0))):
            q=[P(at,a,c),P(at,b,c),P(at+th,b,c),P(at+th,a,c)]
            if np.dot(np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0])),n)<0:q=q[::-1]
            quad(q,n,rev,part,0,40)
        for a,sg in((h[0],1),(h[1],-1)):
            n=(0,0,sg) if ax=='x' else (sg,0,0); q=[P(at,a,h[2]),P(at+th,a,h[2]),P(at+th,a,h[3]),P(at,a,h[3])]
            if np.dot(np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0])),n)<0:q=q[::-1]
            quad(q,n,rev,part,0,40)
rng=np.random.default_rng(7)
Y0,Y1,Y2=2.9,3.3,6.2
# ---- roof, chimney, ceiling
box(-9.5,9.5,Y2,6.7,-6.5,6.5,METAL,ROOF,den=26,mats={'-y':SOFFIT},bev=.03)
box(.15,.85,6.7,9.15,.65,1.35,DARK,ROOF,den=30,skip='-y',bev=.02)
for x in(.2,.7):
    for z in(.7,1.2): box(x,x+.1,9.15,9.31,z,z+.1,DARK,ROOF,den=12)
box(.05,.95,9.31,9.4,.55,1.45,DARK,ROOF,den=20)
quad([(-8.75,6.16,4.05),(-8.75,6.16,-2.6),(7.42,6.16,-2.6),(7.42,6.16,4.05)],(0,-1,0),CEIL,ROOF,0,40)
# ---- slab, upper floor
box(-9.5,9.5,Y0,Y1,-6.5,6.5,METAL,SLAB,den=26,mats={'+y':CONC,'-y':SOFFIT},bev=.02)
quad([(-8.75,Y1+.012,4.05),(7.42,Y1+.012,4.05),(7.42,Y1+.012,-2.6),(-8.75,Y1+.012,-2.6)],(0,1,0),OAK,SLAB,0,44)
# ---- upper walls (sheath outside, plaster inside)
WF=[(-5.2,-3.2,4.05,6.0),(3.15,3.45,3.36,5.96)]; BA=6.16
wall('z',4.24,-.22,-9,7.5,Y1,Y2,WF,SHEATH,CREAM,UWALL)
wall('x',-8.94,.22,-2.8,4.3,Y1,Y2,[],SHEATH,CREAM,UWALL)
wall('z',-2.74,.2,-9,-2,Y1,Y2,[(-6.6,-4.6,4.3,5.9)],SHEATH,CREAM,UWALL)
wall('x',-3.0,-.15,-2.55,4.0,Y1,BA,[(-2.3,-1.3,Y1+.012,5.5)],CREAM,CREAM,UWALL)
wall('x',2.0,-.15,-2.55,4.0,Y1,BA,[(-2.3,-1.1,Y1+.012,5.5)],CREAM,CREAM,UWALL)
# ---- cladding: boards .14 wide
def board(ax,a,b,holes,sd,at,sgn):
    segs=[(Y1+.0,Y2)];m=(a+b)/2
    for h in holes:
        if h[0]-.02<m<h[1]+.02: segs=[q for p,t in segs for q in((p,min(t,h[2])),(max(p,h[3]),t)) if q[1]-q[0]>.03]
    dp=rng.uniform(0,.02)
    for p,q in segs:
        lo,hi=(at-.05,at+.01+dp) if sgn>0 else (at-.01-dp,at+.05)
        if ax=='z': box(a+.005,b-.005,p,q,lo,hi,TIMBER,BOARD,sd,26,skip='-z' if sgn>0 else '+z')
        else: box(lo,hi,p,q,a+.005,b-.005,TIMBER,BOARD,sd,26,skip='+x' if sgn<0 else '-x')
def run(ax,u0,u1,holes,at,sgn,s0,s1):
    ed=sorted({u0,u1,*[h[0] for h in holes],*[h[1] for h in holes]})
    for a,b in zip(ed[:-1],ed[1:]):
        n=max(1,round((b-a)/.14)); E=np.linspace(a,b,n+1)
        for p,q in zip(E[:-1],E[1:]): board(ax,p,q,holes,s0+(s1-s0)*(p-u0)/(u1-u0),at,sgn)
run('z',-9,7.5,WF,4.3,1,.15,1.);run('x',-2.8,4.3,[],-9,-1,0,.3);run('z',-9,-2,[(-6.6,-4.6,4.3,5.9)],-2.8,-1,.1,.6)
for i in range(16):
    x=5.1+i*(2.4-.06)/15; box(x,x+.06,Y1,Y2,4.32,4.44,SHEATH if i%3==1 else TIMBER,BOARD,.8+.2*i/15,24,skip='-z')
# window frames
def fr(ax,at,u0,u1,v0,v1,part,w=.07,d=.1,post=(),rail=()):
    def b(a,c,e,f):
        if ax=='z': box(a,c,e,f,at-d/2,at+d/2,FRAME,part,0,24)
        else: box(at-d/2,at+d/2,e,f,a,c,FRAME,part,0,24)
    b(u0,u1,v0,v0+w);b(u0,u1,v1-w,v1);b(u0,u0+w,v0+w,v1-w);b(u1-w,u1,v0+w,v1-w)
    for p in post:b(p-w/2,p+w/2,v0+w,v1-w)
    for r in rail:b(u0+w,u1-w,r-w/2,r+w/2)
fr('z',4.22,-5.2,-3.2,4.05,6.0,UFRAME,post=(-4.3,));fr('z',4.2,3.15,3.45,3.36,5.96,UFRAME,w=.03);fr('z',-2.72,-6.6,-4.6,4.3,5.9,UFRAME)
UE=[-2.8,-1.3,.3,1.9,4.3]; fr('x',7.45,-2.8,4.24,Y1,Y2,UFRAME,w=.09,post=(-1.3,.3,1.9))
fr('z',-2.75,-2,7.45,Y1,Y2,UFRAME,w=.08,post=(-.1,1.8,3.7,5.6))
# ---- lower floor
T=.25
wall('z',2.4,-T,-1,4.4,0,Y0,[],PLASTER,CREAM,LWALL);wall('z',2.4,-T,4.4,6.8,0,Y0,[],STONE,CREAM,LWALL)
wall('x',-1,T,-3.2,2.4,0,Y0,[],PLASTER,CREAM,LWALL)
wall('z',-3.2,T,-1,6.8,0,Y0,[(1.6,4.0,0,2.5)],STONE,CREAM,LWALL,rev=STONE)
quad([(-.75,2.885,-2.95),(6.75,2.885,-2.95),(6.75,2.885,2.15),(-.75,2.885,2.15)],(0,-1,0),CEIL,SLAB,0,40)
fr('x',6.76,-3.2,2.4,0,Y0,LFRAME,w=.09,post=(-1.25,1.25));box(6.71,6.81,2.5,2.58,-1.25,1.25,FRAME,LFRAME,0,24)
fr('z',-3.1,1.55,4.05,0,2.56,LFRAME,w=.06)
fr('x',6.70,-1.2,1.2,.03,2.5,DOORT,w=.06,d=.06);fr('z',-3.03,1.62,3.98,.03,2.5,DOORR,w=.06,d=.06)
quad([(-.75,.012,2.15),(6.75,.012,2.15),(6.75,.012,-2.95),(-.75,.012,-2.95)],(0,1,0),OAK,0,0,48)
box(-1,6.8,-.15,0,-3.2,2.4,CONC,0,0,24,skip='-y');box(6.8,11.8,-.15,0,-6,4,PAVE,0,0,30,skip='-y -x',bev=.015);box(1,4.6,-.15,-.001,-8,-3.2,PAVE,0,0,30,skip='-y',bev=.015)
# lower furniture
def soft(x0,x1,y0,y1,z0,z1,m,p): box(x0,x1,y0,y1,z0,z1,m,p,.5,40,skip='-y',bev=min(.05,(y1-y0)/3))
G0=len(Q);box(3.45,5.75,.12,.5,1.25,2.1,CLOTH,LFURN);box(3.45,5.75,.5,.85,1.85,2.1,CLOTH,LFURN);GHOST=set(range(G0,len(Q)))
box(0,1.8,.7,.75,-1.9,-.9,OAK,LFURN,.5,40,bev=.01)
for x in(.08,1.66):
    for z in(-1.84,-1.02): box(x,x+.06,.012,.7,z,z+.06,DARK,LFURN,.5,12)
for x in(.15,1.05):
    for z,s in((-2.42,1),(-.82,-1)):
        box(x,x+.46,.44,.48,z,z+.44,OAK,LFURN,.5,24);zz=z if s>0 else z+.4; box(x,x+.46,.48,.86,zz,zz+.04,OAK,LFURN,.5,24)
        for a in(.02,.4):
            for b in(.02,.38): box(x+a,x+a+.04,.012,.44,z+b,z+b+.04,DARK,LFURN,.5,8)
# hearth column with a deep opening toward +x
wall('x',.9,-.45,.6,1.4,0,Y0,[(.72,1.28,.35,.95)],DARK,DARK,LFURN,den=40,rev=DARK)
quad([(.45,.35,1.28),(.45,.35,.72),(.45,.95,.72),(.45,.95,1.28)],(1,0,0),DARK,LFURN,0,30)
box(.1,.89,0,Y0,.6,1.4,DARK,LFURN,0,40,skip='+x -y +y');box(.55,.72,.37,.46,.8,1.2,FIRE,LFURN,0,10)
box(.88,.92,1.96,2.88,-1.42,-1.38,DARK,LFURN,0,8);box(.62,1.18,1.82,1.98,-1.5,-1.3,GLOW,LFURN,0,10)
soft(1.9,5.4,.012,.03,-.9,1.1,WHITE,LFURN);soft(3.0,4.4,.3,.36,-.45+.75,.4+.55,OAK,LFURN) if 0 else None
box(2.3,3.1,.03,.36,.95,1.5,OAK,LFURN,.5,36,bev=.01)
box(-.74,-.44,.012,2.2,-2.6,.3,OAK,LFURN,.5,34,skip='-x')
# upper furniture (stands on the slab part)
F0=Y1+.012
soft(-8.3,-6.3,F0,F0+.34,-1.9,.3,DARK,SLAB);soft(-8.28,-6.32,F0+.34,F0+.58,-1.85,.28,CREAM,SLAB);soft(-8.7,-8.5,F0,F0+1.1,-2.1,.5,OAK,SLAB);soft(-8.2,-7.7,F0+.58,F0+.72,-1.7,-.9,WHITE,SLAB);soft(-8.2,-7.7,F0+.58,F0+.72,-.7,.1,WHITE,SLAB)
soft(-8.7,-8.2,F0,F0+.5,.6,1.1,OAK,SLAB);box(-5.4,-3.1,F0,F0+2.3,3.2,3.9,OAK,SLAB,.5,30,skip='-y') if 0 else None
soft(-2.5,-.7,F0,F0+.56,2.6,3.5,WHITE,SLAB);box(-2.7,-2.2,F0,F0+.85,-.6,1.6,OAK,SLAB,.5,34);box(-2.72,-2.16,F0+.85,F0+.9,-.65,1.65,WHITE,SLAB,.5,40);box(.4,1.8,F0,F0+2.1,3.4,3.95,OAK,SLAB,.5,30)
G0=len(Q);box(3.05,5.35,F0+.1,F0+.5,2.65,3.5,CLOTH,SLAB);box(3.05,5.35,F0+.5,F0+.85,3.25,3.5,CLOTH,SLAB);GHOST|=set(range(G0,len(Q)))
soft(3.5,4.8,F0,F0+.32,1.2,1.9,OAK,SLAB);soft(2.6,5.9,F0,F0+.014,.6,3.7,WHITE,SLAB)
box(5.1,6.9,F0+.0,F0+.86,-2.0,-1.35,WHITE,SLAB,.5,40,bev=.01);box(5.05,6.95,F0+.86,F0+.92,-2.05,-1.3,WHITE,SLAB,.5,44,bev=.008)
box(2.02,2.5,F0,F0+2.5,-.6,2.4,OAK,SLAB,.5,34,skip='-x')
for x,y,z in((4.15,5.35,1.55),(6.0,5.25,-1.67),(-7.2,5.4,-.8)): box(x-.01,x+.01,y+.18,6.15,z-.01,z+.01,DARK,UWALL,0,6);box(x-.24,x+.24,y,y+.18,z-.09,z+.09,GLOW,UWALL,0,10)
# curtains
def curtain(a0,a1,y0,y1,at,ax,part):
    n=max(6,int((a1-a0)/.045)); X=np.linspace(a0,a1,n+1); D=.045*np.sin(np.arange(n+1)*1.9)
    P=lambda i,y:(X[i],y,at+D[i]) if ax=='z' else (at+D[i],y,X[i])
    for i in range(n):
        q=[P(i,y0),P(i+1,y0),P(i+1,y1),P(i,y1)];nn=np.cross(np.subtract(q[1],q[0]),np.subtract(q[3],q[0]));nn=nn/np.linalg.norm(nn);quad(q,nn,CLOTH,part,1,14);quad(q[::-1],-nn,CLOTH,part,1,14)
curtain(3.0,3.95,Y1+.03,6.14,7.2,'x',UWALL);curtain(-2.5,-1.9,Y1+.03,6.14,7.2,'x',UWALL);curtain(1.45,2.1,.03,2.87,6.5,'x',LFURN);curtain(-4.95,-4.55,Y1+.5,6.14,3.9,'z',UWALL)
# ---- rails
box(9.36,9.44,4.3,4.34,-6.44,6.0,METAL,RAIL,0,10);box(7.6,9.44,4.3,4.34,-6.44,-6.36,METAL,RAIL,0,10);box(-9.4,7.6,4.3,4.34,-6.44,-6.36,METAL,RAIL,0,8)
for z in np.arange(-6.4,6.1,1.24): box(9.388,9.412,Y1,4.3,z-.012,z+.012,METAL,RAIL,0,6,skip='-y')
for x in np.arange(-9.4,9.4,1.25): box(x-.012,x+.012,Y1,4.3,-6.412,-6.388,METAL,RAIL,0,6,skip='-y')
# ---- steps and dry walls along the timber front
def ground(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float)
    h=np.where(x<-9,np.minimum(24,3.3+.35*(-9-x)),np.where(x<2,3.3*(2-x)/11,np.where(x<12,0,-.15*(x-12))))
    h=h-.05*np.maximum(0,z-10)-.08*np.maximum(0,-10-z)
    nz=lambda f,a,b:np.sin(x*f+a+1.3*np.sin(z*f*.7+b))*np.cos(z*f*.9+b+1.1*np.sin(x*f*.8+a))
    r=np.hypot(x,z);far=np.clip((r-40)/40,0,1)
    h=h+.13*nz(.23,1.,2.)+.07*nz(.6,4.,1.)+.03*nz(1.7,2.,5.)+2.2*nz(.045,3.,0.)*far
    left=np.clip((-x-9)/14,0,1); k=np.clip((r-58)/120,0,1);k=k*k*(3-2*k); h=h-(1-left)*k*58
    # cut for the lower floor, terrace and path
    dx=np.maximum(np.maximum(-1.25-x,x-12.0),0);dz=np.maximum(np.maximum(-8.1-z,z-4.2),0);d=np.hypot(dx*3.2,dz*1.1);q=np.clip(d/1.6,0,1);q=q*q*(3-2*q)
    return np.where(d<1.6,-.17*(1-q)+np.maximum(h,-.17)*q if False else -.17*(1-q)+h*q,h)
for i in range(12):
    x=-4+8*i/11+ -.0; y=1.8*(1-i/11); y=max(y,float(ground(x,5.5))+.08); box(x-.42,x+.42,y-.7,y,4.8,6.2,STONE,0,i/12,26,skip='-y',bev=.03)
for k in range(4):
    x0=-12+k*1.75; y=float(ground(x0+.9,6)); box(x0,x0+1.78,y-.8,y+.95-.06*(k%2),5.6+.1*(k%2),6.4,STONE,0,.3+k*.1,26,skip='-y',bev=.06)
box(-1.5,-1.0,-.3,2.0,2.4,4.6,STONE,0,.2,24,skip='-y',bev=.06);box(-1.5,-1.02,-.3,2.2,-8.2,-3.2,STONE,0,.2,24,skip='-y',bev=.06)
# panes: centre axis, at, u0,u1,v0,v1, part
PANES=[('z',4.22,-5.13,-3.27,4.12,5.93,UFRAME),('z',4.2,3.18,3.42,3.39,5.93,UFRAME),('z',-2.72,-6.53,-4.67,4.37,5.83,UFRAME)]+[('x',7.45,a+.05,b-.05,Y1+.09,Y2-.09,UFRAME) for a,b in zip(UE[:-1],UE[1:])]+[('z',-2.75,a+.05,b-.05,Y1+.08,Y2-.08,UFRAME) for a,b in zip([-2,-.1,1.8,3.7,5.6],[-.1,1.8,3.7,5.6,7.45])]
PANES+=[('x',6.76,-3.1,-1.3,.09,Y0-.09,LFRAME),('x',6.76,1.3,2.3,.09,Y0-.09,LFRAME),('x',6.70,-1.14,1.14,.09,2.44,DOORT),('z',-3.03,1.68,3.92,.09,2.44,DOORR)]
PANES+=[('x',9.4,z+.03,min(z+1.21,5.95),Y1+.05,4.28,RAIL) for z in np.arange(-6.4,5.9,1.24)]+[('z',-6.4,x+.03,min(x+1.22,9.37),Y1+.05,4.28,RAIL) for x in np.arange(-9.4,9.3,1.25)]
LAMPS=[(4.15,5.28,1.55,2.5,2.5,95),(6.0,5.18,-1.67,1.5,1,38),(-7.2,5.33,-.8,2,2,60),(-.5,6.1,.8,1.5,2.5,42),(-4,6.1,2.6,1.2,1.2,26),(.9,1.78,-1.4,.6,.3,42),(3.6,2.86,0,5,3.4,60)]
def pack(W_=2048):
    R=[]
    for i,(p,n,m,pt,sd,d) in enumerate(Q):
        w=np.linalg.norm(p[1]-p[0]);h=np.linalg.norm(p[3]-p[0]);R.append((i,max(2,int(np.ceil(w*d*SC))),max(2,int(np.ceil(h*d*SC)))))
    R=[(i,h,w,1) if h>w else (i,w,h,0) for i,w,h in R]; R.sort(key=lambda r:(-r[2],-r[1])); x=y=1;row=0;out=[None]*len(Q)
    for i,w,h,t in R:
        w=min(w,W_-4)
        if x+w+2>W_: x=1;y+=row+2;row=0
        out[i]=(x,y,w,h,t);x+=w+2;row=max(row,h)
    return out,y+row+2
SC=1.
for k in range(40):
    L,H=pack()
    if H<=2048: break
    SC*=.97
UV=[]
for (x,y,w,h,t) in L:
    a,b,c,d=(x+.5)/2048,(y+.5)/2048,(x+w-.5)/2048,(y+h-.5)/2048
    UV.append([(a,b),(a,d),(c,d),(c,b)] if t else [(a,b),(c,b),(c,d),(a,d)])
print('quads',len(Q),'scale',round(SC,2),'height',H)
