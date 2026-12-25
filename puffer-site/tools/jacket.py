"""Original puffer jacket: every panel is a cloth patch, inflated and wrinkled by a small position-based solver."""
import numpy as np, sys, time
from concurrent.futures import ProcessPoolExecutor
pi=np.pi
from numba import njit
@njit(cache=True,fastmath=True)
def relax(X,w,I,J,I2,J2,L,K,it):
    for _ in range(it):
        for c in range(len(I)):
            a,b,p,q=I[c],J[c],I2[c],J2[c]; w1,w2=w[a,b],w[p,q]
            if w1+w2==0: continue
            dx=X[p,q,0]-X[a,b,0]; dy=X[p,q,1]-X[a,b,1]; dz=X[p,q,2]-X[a,b,2]
            l=(dx*dx+dy*dy+dz*dz)**.5+1e-9; e=(l-L[c])/l
            if e<0: e*=.55
            e*=K[c]/(w1+w2)
            X[a,b,0]+=dx*e*w1; X[a,b,1]+=dy*e*w1; X[a,b,2]+=dz*e*w1
            X[p,q,0]-=dx*e*w2; X[p,q,1]-=dy*e*w2; X[p,q,2]-=dz*e*w2
def lerp(z,Z,V): return np.interp(z,Z,V)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---- base body: rings of a rounded box, front is -y, 1 unit = 10 cm
ZK=[-.1,.0,.45,1.2,2.2,2.9,3.3,3.62,3.86,4.02]; WK=[1.36,1.40,1.55,1.62,1.66,1.58,1.32,1.04,.86,.79]; DK=[.86,.88,1.0,1.05,1.05,1.0,.92,.82,.74,.68]
from scipy.interpolate import PchipInterpolator as PI
Wz,Dz=PI(ZK,WK),PI(ZK,DK)
def body(a,z,o=0.):          # a: -pi..pi, 0 = front centre, + = wearer's left (screen right)
    w,d=Wz(z)+o,Dz(z)+o; n=2.35; s,c=np.sin(a),np.cos(a)
    r=(np.abs(s)**n+np.abs(c)**n)**(-1/n); x=w*r*s; y=-d*r*c
    y=y-.10*sm(2.2,3.9,z)*0+.12*sm(3.2,4.0,z)      # shoulders sit a bit back
    return np.stack([x,y,z],-1)
def gap(z): return np.interp(z,[0,.5,2.2,3.4,4.1],[.30,.29,.26,.27,.36])   # half-opening of the zip, as an angle
def ang(z): return np.arcsin(np.clip(gap(z)/Wz(z),0,1))
# ---- collar
def collar(a,t,o=0.):        # t 0..1 bottom to top
    a=(a+pi)%(2*pi)-pi
    w=.76+.13*t+.02*np.sin(t*pi); d=.68+.08*t; h=.98*(.58+.42*sm(.25,1.7,np.abs(a))); z=3.98+h*t-.10*np.cos(a)*(1-t)*0
    s,c=np.sin(a),np.cos(a); n=2.2; r=(np.abs(s)**n+np.abs(c)**n)**(-1/n)
    return np.stack([(w+o)*r*s,-(d+o)*r*c+.12-.10*t*(c>0)*c,z-.16*np.clip(c,0,1)*(1-.35*t)+.06*np.clip(-c,0,1)],-1)
# ---- sleeve
def sleeve_axis(t,side):
    p=np.array([[.92,.03,2.86],[1.95,.06,2.50],[2.66,-.06,1.55],[3.62,-.42,-.12]]); t=np.asarray(t)[...,None]
    q=(1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]; d=3*(1-t)**2*(p[1]-p[0])+6*(1-t)*t*(p[2]-p[1])+3*t*t*(p[3]-p[2]); d/=np.linalg.norm(d,axis=-1,keepdims=True)
    q=q*np.array([side,1,1]); d=d*np.array([side,1,1]); return q,d
RS=PI([0,.12,.35,.6,.8,.93,1.0,1.1],[.86,.86,.76,.67,.62,.54,.34,.27])
def sleeve(th,t,side,o=0.):
    q,d=sleeve_axis(np.minimum(t,1.12),side); f=np.array([0,-1.,0]); e1=f-(d@f)[...,None]*d; e1/=np.linalg.norm(e1,axis=-1,keepdims=True); e2=np.cross(d,e1)*side
    r=(RS(np.minimum(t,1.1))+o)[...,None]; return q+r*(e1*np.cos(th)[...,None]+e2*np.sin(th)[...,None]*1.06)
# ---- solver
def solve(P0,eu,ev,press,per=False,pin='ufvf',steps=260,it=7,bend=.05,floor=True,seed=0,gu=0.,sag=0.,gather=0.):
    """P0: (nu,nv,3) base patch. eu/ev: spare fabric along u/v. Border stays sewn to the base."""
    rng=np.random.default_rng(seed); nu,nv,_=P0.shape; X=P0.copy()
    du=np.roll(P0,-1,0)-P0; dv=np.roll(P0,-1,1)-P0; N=np.cross(du,dv); N[-1]=N[-2]; N[:,-1]=N[:,-2]; N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9; N0=N
    w=np.ones((nu,nv,1)); 
    if 'v' in pin: w[:,0]=0; w[:,-1]=0
    if 'u' in pin and not per: w[0]=0; w[-1]=0
    from scipy.ndimage import gaussian_filter as G
    noise=G(rng.normal(size=(nu,nv)),2.2,mode='wrap' if per else 'nearest'); noise/=noise.std(); X+=N0*(noise[...,None]*.012+.02)*w
    # constraint sets: (di,dj,rest scale, stiffness)
    C=[]
    for di,dj,k in ((1,0,1),(0,1,1),(1,1,.45),(1,-1,.45),(2,0,bend),(0,2,bend),(4,0,bend*.25),(0,4,bend*.25)):
        i0=np.arange(nu if per else nu-di); j0=np.arange(max(0,-dj),nv-max(0,dj)); I,J=np.meshgrid(i0,j0,indexing='ij'); I2=(I+di)%nu; J2=J+dj
        s=np.array([1+eu,1+ev]); L=np.linalg.norm(P0[I2,J2]-P0[I,J],axis=-1); 
        k_u=abs(di)/(abs(di)+abs(dj)); L=L*(1+eu*k_u+ev*(1-k_u))
        col=((I//max(di,1))%2 if di else (J//abs(dj))%2) if not(di and dj) else I%2
        for c in (0,1):
            m=col==c
            if m.any(): C.append((I[m],J[m],I2[m],J2[m],L[m][:,None],k))
    V=np.zeros_like(X)
    cat=lambda k:np.concatenate([c[k].ravel() for c in C]).astype(np.int64)
    CI,CJ,CI2,CJ2=cat(0),cat(1),cat(2),cat(3); CL=np.concatenate([c[4].ravel() for c in C]); CK=np.concatenate([np.full(c[4].size,float(c[5])) for c in C])
    for s in range(steps):
        f=min(1,s/60); du=np.gradient(X,axis=0); dv=np.gradient(X,axis=1)
        if per: du=(np.roll(X,-1,0)-np.roll(X,1,0))/2
        n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
        V=V*.90+(n*press*f+np.array([0,0,-sag]))*w; Y=X; X=X+V
        relax(X,w[...,0],CI,CJ,CI2,CJ2,CL,CK,it)
        if floor:
            h=((X-P0)*N0).sum(-1,keepdims=True); X=X+N0*np.maximum(0,.004-h)*w
        V=(X-Y)
    if gather:
        rng=np.random.default_rng(seed+5); du=np.gradient(X,axis=0); dv=np.gradient(X,axis=1); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
        from scipy.ndimage import map_coordinates as mc
        lu=np.linalg.norm(du,axis=-1).mean(1).cumsum(); lv=np.linalg.norm(dv,axis=-1).mean(0).cumsum()
        def ridge(size,sig): q=G(rng.normal(size=size),sig,mode='wrap'); q/=q.std(); return np.exp(-(q/.55)**2)-.42
        su,sv=.045/(lu[-1]/nu),.045/(lv[-1]/nv); far=lambda d,k:np.exp(-(d/k)**1.3)
        a=ridge((nu,nv),(su,sv*7)); b=ridge((nu,nv),(su*7,sv)); 
        dv0=np.minimum(lv,lv[-1]-lv)[None,:]; du0=np.minimum(lu,lu[-1]-lu)[:,None]
        k=G(rng.normal(size=(nu,nv)),(su*6,sv*6),mode='wrap'); k=np.clip(1+.7*k/k.std(),.15,2.4)
        e=np.minimum(1,dv0/.05)*(1 if per else np.minimum(1,du0/.05))
        X=X+n*(gather*e*k*(a*far(dv0,.50)+(0 if per else .8*b*far(du0,.26))))[...,None]
        f1=G(rng.normal(size=(nu,nv)),(su*.55,su*1.6),mode='wrap'); f2=G(rng.normal(size=(nu,nv)),(su*2.2,sv*.6),mode='wrap'); fine=np.minimum(f1/f1.std(),f2/f2.std()); fine=np.exp(-(fine/.5)**2)
        X=X+n*(gather*.20*e*(fine-.4)*k*(.04+far(dv0,.40)+(0 if per else far(du0,.35))))[...,None]
    return X
def grid(nu,nv): return np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij')
def jobs():
    J=[]
    def add(name,part,P,**k): J.append((name,part,P,k))
    yoke=lambda a:2.18-.16*sm(.5,1.5,np.abs(a))+.0       # chest seam dips to the sides
    A0=lambda z:ang(z)
    for s in (-1,1):
        n='LR'[s>0]
        # chest, front
        u,v=grid(110,110); z1=yoke(1.0); zz=lambda a:yoke(a)
        a=u; al=None
        z=2.18+(3.98-2.18)*v; a0=A0(z); a1=1.55; aa=a0+(a1-a0)*u; z=zz(aa)+(3.98-zz(aa))*v
        add('chest'+n,0,body(s*aa,z),eu=.12,ev=.12,press=.00065,fl=s)
        # lower front
        u,v=grid(100,100); z=.45+(2.18-.45)*v; aa=A0(z)+(1.62-A0(z))*u; z=.45+(zz(aa)-.45)*v
        add('front'+n,0,body(s*aa,z),eu=.13,ev=.13,press=.0006,fl=s)
        # patch pocket: main bag and flap
        u,v=grid(90,110); z=.50+(1.86-.50)*v; aa=.44+(1.16-.44)*u+.02*(1-v); add('pocket'+n,0,body(s*aa,z,.24),eu=.13,ev=.13,press=.0014,fl=s)
        u,v=grid(90,34); z=1.80+.30*v-.05*np.sin(u*pi)*(1-v); aa=.425+(1.18-.425)*u; add('flap'+n,0,body(s*aa,z,.36),eu=.10,ev=.18,press=.0016,fl=s)
        # storm placket beside the zip
        u,v=grid(22,240); z=.02+(3.98-.02)*v; g=A0(z); aa=g-.02+.15*u; add('placket'+n,0,body(s*aa,z,.05),eu=.30,ev=.05,press=.0016,fl=s,bend=.2)
        # sleeves: shoulder, upper arm, forearm, cuff
        for i,(t0,t1,nt,ev,pr) in enumerate(((.0,.30,70,.13,.0011),(.30,.62,80,.15,.0016),(.62,.955,84,.13,.0017))):
            u,v=grid(150,nt); th=u*2*pi*(149/150); add(f'slv{i}'+n,0,sleeve(th,t0+(t1-t0)*v,s),eu=.10,ev=ev,press=pr*.42,per=True,fl=s,sd=i)
        u,v=grid(120,40); th=u*2*pi*(119/120); add('cuff'+n,1,sleeve(th,.955+.125*v,s,.02),eu=.22,ev=.04,press=.0006,per=True,fl=s,bend=.02)
    # back
    u,v=grid(180,100); aa=1.55+(2*pi-3.1)*u; add('backU',0,body(aa,yoke(1.55)+(3.98-yoke(1.55))*v),eu=.14,ev=.16,press=.0011,fl=1)
    u,v=grid(180,90); aa=1.62+(2*pi-3.24)*u; add('backD',0,body(aa,.45+(yoke(1.55)-.45)*v),eu=.14,ev=.16,press=.0011,fl=1)
    # elastic hem
    u,v=grid(330,34); z=.0+.47*v; g=A0(.2)+.03; aa=g+(2*pi-2*g)*u; add('hem',0,body(aa,z,.03),eu=.34,ev=.20,press=.0010,fl=1,bend=.03)
    # collar: one panel over the rim, outside to inside
    u,v=grid(230,110); g=.36; aa=g+(2*pi-2*g)*u; t=v*2.0; out=collar(aa,np.minimum(t,1),.06); inn=collar(aa,np.clip(2-t,0,1),-.07); k=sm(.93,1.07,t)[...,None]; P=out*(1-k)+inn*k; P[...,2]+=.05*np.exp(-((t-1)/.09)**2)
    add('collar',0,P,eu=.10,ev=.03,press=.00028,fl=1)
    return J
GA=dict(chest=.034,front=.034,pocket=.030,flap=.016,slv=.040,back=.036,collar=.018)
def run(j):
    n,part,P,k=j; k=dict(k); k['gather']=next((v for q,v in GA.items() if n.startswith(q)),0.); fl=k.pop('fl'); sd=k.pop('sd',0)
    if fl<0: P=P[::-1].copy()
    t=time.time(); X=solve(P,seed=(sum(map(ord,n))+sd)%9999,**k); return n,part,X.astype(np.float32),k.get('per',False),round(time.time()-t,1)
if __name__=='__main__':
    q=1.0; J=jobs(); print(len(J),'panels',sum(p[2].shape[0]*p[2].shape[1] for p in J),'points'); t=time.time()
    with ProcessPoolExecutor(4) as e: R=list(e.map(run,J))
    # lining (seen through the open front) and straps
    u,v=grid(150,90); g=.30; aa=g+(2*pi-2*g)*u; rng=np.random.default_rng(3)
    from scipy.ndimage import gaussian_filter as G
    w=G(rng.normal(size=(150,90)),(2.2,7)); w/=w.std(); L=body(aa,.06+3.95*v,-.10); L[...,:2]*=(1+.012*w)[...,None]; R.append(('lining',2,L[::-1].astype(np.float32),False,0))
    for s in (-1,1):
        for yy,xx in ((-.30,1.28),):
            u,v=grid(5,40); x=s*xx+(u-.5)*.13+.05*np.sin(v*3)*s; R.append((f'strap{s}',3,np.stack([x,yy-.25+.06*np.sin(v*5+s),.12-1.05*v],-1).astype(np.float32),False,0))
    np.savez('jacket.npz',**{f'{n}|{p}|{int(per)}':X for n,p,X,per,_ in R}); print('done',round(time.time()-t,1),max(r[4] for r in R))
