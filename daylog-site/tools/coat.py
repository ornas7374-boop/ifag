# the coat, piece by piece, from the measured outlines. work in picture pixels (x right, y down, z to the viewer), write in scene units
import numpy as np,cv2,json,struct,sys
from scipy.spatial import Delaunay
import coatcut as cut
K=4.45/846; X0,X1,Y0,Y1=176,692,140,1012
LOW=len(sys.argv)>1 and sys.argv[1]=='low'; q=.62 if LOW else .9
I=np.interp; top=cv2.imread('p_top.png').astype(np.float32).mean(2); near=cv2.imread('p_near.png').astype(np.float32).mean(2)
band=lambda L,a,b:cv2.GaussianBlur(L,(0,0),a)-cv2.GaussianBlur(L,(0,0),b)
def samp(a,x,y): return cv2.remap(a.astype(np.float32),np.float32(x),np.float32(y),1,borderMode=cv2.BORDER_REPLICATE)
RB=np.clip(band(near,3.5,26)*.11,-4.5,3.5); RT=np.clip(band(top,2.5,18)*.10,-3.5,3)
# ---- the body's outline and depth
yy=[222,250,285,305,325,350,400,420,460,500,520,560,590,630,680,740,800,860,920,975,1002]
xl=[340,335,325,312,303,299,299,300,302,306,312,311,300,294,288,280,272,266,261,255,253]; xr=[524,529,535,545,555,560,561,561,560,557,553,553,562,571,578,588,596,601,605,609,611]
L=lambda y:432-I(y,yy,xl); R=lambda y:I(y,yy,xr)-432
DF=lambda y:I(y,[222,250,285,350,420,500,540,590,680,800,1002],[26,46,64,84,90,84,80,90,100,110,122]); DB=lambda y:I(y,[222,250,285,350,420,500,540,590,680,800,1002],[30,50,66,80,80,72,70,84,96,106,118])
ZS=lambda y:I(y,[215,250,285,335,375,400],[20,32,42,36,8,0])        # where the sleeve joins the shoulder the cloth runs on, no valley
def prof(s,n=2.3): return np.power(np.clip(1-np.power(np.abs(s),n),0,1),1/n)
def front(x,y):                                                        # height of the front at a picture point
    d=x-432; w=np.where(d<0,L(y),R(y)); s=np.clip(np.abs(d)/w,0,1); return DF(y)*prof(s)+ZS(y)*s**4
def back(x,y):
    d=x-432; w=np.where(d<0,L(y),R(y)); s=np.clip(np.abs(d)/w,0,1); return -(DB(y)*prof(s)+ZS(y)*s**4)
nodes={}
def put(node,mat,P,U,F):
    P=np.asarray(P,float).reshape(-1,3); W=np.stack([(P[:,0]-432)*K,5.5-(P[:,1]-155)*K,P[:,2]*K],1); nodes.setdefault(node,[]).append((mat,W,np.asarray(U,float).reshape(-1,2),np.asarray(F,int).reshape(-1,3)))
def uv(x,y):
    x,y=np.broadcast_arrays(x,y); return np.stack([(x-X0)/(X1-X0),(y-Y0)/(Y1-Y0)],-1)
def gridn(P):
    a=np.gradient(P,axis=1); b=np.gradient(P,axis=0); n=np.cross(b,a); return n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
def quads(h,w,flip=False):
    i=np.arange(h*w).reshape(h,w); a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]; F=np.stack([a,d,c,a,c,b],-1).reshape(-1,3); return F[:,::-1] if flip else F
def sheet(node,mat,P,UV,out=1,t=5.,lin='lining',inner=True):             # a cloth sheet with a rim and its lining. out: +1 when the outside faces +z
    h,w=P.shape[:2]; n=gridn(P); n=n*np.where((n[...,2:3]*out)<0,-1,1) if abs(out)==1 else n*np.sign(out); 
    F=quads(h,w); a=P.reshape(-1,3)[F]; nn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); ref=n.reshape(-1,3)[F[:,0]]; fl=(nn*ref).sum()<0; F=F[:,::-1] if fl else F
    # picture y runs down, so the winding flips once when written
    put(node,mat,P,UV,F[:,::-1]); Q=P-n*t
    if inner:
        st=2; iy=np.unique(np.r_[np.arange(0,h,st),h-1]); ix=np.unique(np.r_[np.arange(0,w,st),w-1]); G=Q[np.ix_(iy,ix)]; f=quads(len(iy),len(ix)); f=f[:,::-1] if fl else f
        put(node,lin,G,np.stack([G[...,0]/60,G[...,1]/60],-1),f)
    b=np.r_[[(0,i) for i in range(w)],[(i,w-1) for i in range(1,h)],[(h-1,i) for i in range(w-2,-1,-1)],[(i,0) for i in range(h-2,-1,-1)]]; A=P[b[:,0],b[:,1]]; B=Q[b[:,0],b[:,1]]; u=UV[b[:,0],b[:,1]]; m=len(b)
    i=np.arange(m-1); f=np.r_[np.stack([i,i+1,i+1+m],1),np.stack([i,i+1+m,i+m],1)]; put(node,mat,np.r_[A,B],np.r_[u,u],f)
# ---- front panels
def inner_edge(y,left): return I(y,[222,270,300,330,350,400,460,484,520,1002],[378,384,393,408,424,444,468,481,484,482]) if left else I(y,[222,270,300,325,350,380,420,480,1002],[484,478,470,460,450,438,420,408,406])
def panel(node,left):
    h,w=int(92*q),int(40*q); v=np.linspace(0,1,h); y0=222+v*(1001-222); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
    for j,yv in enumerate(y0):
        W=L(yv) if left else R(yv); e=(inner_edge(yv,left)-432)/W; a0,a1=(-np.pi/2,np.arcsin(np.clip(e,-1,1))) if left else (np.arcsin(np.clip(e,-1,1)),np.pi/2); th=np.linspace(a0,a1,w); s=np.sin(th)
        x=432+s*W; y=yv-25*v[j]**6*np.abs(s)**2.4; z=DF(yv)*np.cos(th)**(2/2.3)*0+front(x,yv); z=z+samp(RB,x[None],y[None])[0]*np.cos(th)
        # soft folds fall from the belt to the hem
        r=np.clip((yv-560)/440,0,1); z=z+np.cos(th)*r*3.2*np.sin(th*7+(.6 if left else 2.1)); 
        if not left: z=z-5*np.exp(-np.clip(x-482,0,None)/30)-1
        P[j]=np.stack([x,y,z],1); U[j]=uv(432+s*W*(1-.10*np.abs(s)**7),np.minimum(y,996+0*y))
    sheet(node,'body',P,U)
panel('front_left',True); panel('front_right',False)
# ---- back, its folds are modelled
h,w=int(92*q),int(66*q); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
for j,v in enumerate(np.linspace(0,1,h)):
    yv=222+v*(1001-222); th=np.linspace(-np.pi/2,np.pi/2,w); s=np.sin(th); x=432+np.where(s<0,L(yv),R(yv))*s; y=yv-25*v**6*np.abs(s)**2.4; z=-back(x,yv)
    g=np.exp(-((yv-540)/90)**2); r=np.clip((yv-550)/450,0,1)
    z=z+np.cos(th)*(g*2.6*np.sin(th*17+.5+np.sin(yv/40)*.5)+r*10.*np.sin(th*8.3+.4)+r*3.4*np.sin(th*15+1.9)+2.2*np.sin(th*5+yv/85)*np.exp(-((yv-420)/90)**2)); 
    if yv>700: z=z+np.where(s>0.005,-3.2,0)*min(1,(yv-700)/30)
    P[j]=np.stack([x,y,-z],1); U[j]=uv(x,y)
sheet('back','back',P,U,out=-1)
# the loose yoke over the shoulders
h,w=int(26*q),int(46*q); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
for j,v in enumerate(np.linspace(0,1,h)):
    th=np.linspace(-1.47,1.47,w); s=np.sin(th); ye=442-30*np.abs(s)**2.2; y=226+v*(ye-226); W=np.array([L(a) if k<0 else R(a) for a,k in zip(y,s)]); x=432+W*s; P[j]=np.stack([x,y,back(x,y)-5-8*v**2-2.5*np.sin(th*9)*v],1); U[j]=uv(x,np.clip(y,182,448)+560)
sheet('back','sheet',P,U,out=-1,t=3)
# ---- sleeves: an open tube, hung from the shoulder
SL=dict(y=[222,232,246,262,280,310,350,400,450,510,560,630,672,702],o=[339,312,291,277,269,261,250,240,230,220,211,200,194,189],i=[352,350,347,343,331,309,299,299,301,300,291,278,271,265.5])
SR=dict(y=[222,232,246,262,280,310,350,400,450,510,560,630,672,703],o=[524,552,574,590,596,603,613,625,634,645,654,664,670,675],i=[512,515,519,524,531,550,561,563,561,560,573,588,595,598])
DS=lambda y:I(y,[222,246,262,310,360,420,560,700],[16,34,44,54,50,45,42,40])
def sleevez(x,y,c): o,i=I(y,c['y'],c['o']),I(y,c['y'],c['i']); m=(o+i)/2; w=(i-o)/2; s=np.clip((x-m)/w,-1,1); return DS(y)*prof(s,2.1)+ZS(y)*np.clip((s+1)/2,0,1)**3
def sleeve(node,c,dy):
    h,w=int(62*q),int(44*q); w+=w%2; P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
    for j,v in enumerate(np.linspace(0,1,h)):
        yv=222+v*(c['y'][-1]-222); o,i=I(yv,c['y'],c['o']),I(yv,c['y'],c['i']); m,hw=(o+i)/2,(i-o)/2
        th=np.linspace(0,2*np.pi,w); s=np.cos(th)                       # starts at the seam, goes round the outside and back
        x=m+hw*s; sg=np.where(th<=np.pi,1,-1); y=yv+v**5*dy*(s+1)/2; z=sg*(DS(yv)*np.abs(np.sin(th))**.95+ZS(yv)*((s+1)/2)**3)
        z=z+np.where(sg>0,samp(RB*0+np.clip(band(top,3,22)*.09,-3.5,3),x[None],np.clip(y,0,1000)[None])[0],1.5*np.sin(yv/13+x/17))*np.abs(np.sin(th))
        P[j]=np.stack([x,y,z],1); U[j]=uv(m+hw*s*(1-.17*np.abs(s)**6),y)
    n=gridn(P); ctr=P.mean(1,keepdims=True); sgn=np.sign(((P-ctr)*n).sum()); sheet_raw(node,'sheet',P,U,n*sgn)
def sheet_raw(node,mat,P,UV,n,t=4.):
    h,w=P.shape[:2]; F=quads(h,w); a=P.reshape(-1,3)[F]; nn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); fl=(nn*n.reshape(-1,3)[F[:,0]]).sum()<0; F=F[:,::-1] if fl else F
    put(node,mat,P,UV,F[:,::-1]); Q=P-n*t; G=Q[::2,::2] if (w-1)%2==0 else Q[::2]; f=quads(*G.shape[:2]); f=f[:,::-1] if fl else f; put(node,'lining',G,np.stack([G[...,0]/60,G[...,1]/60],-1),f)
    for r in(0,h-1):
        A,B=P[r],Q[r]; m=w; i=np.arange(m-1); put(node,mat,np.r_[A,B],np.r_[UV[r],UV[r]],np.r_[np.stack([i,i+1,i+1+m],1),np.stack([i,i+1+m,i+m],1)])
sleeve('sleeve_left',SL,13); sleeve('sleeve_right',SR,11)
# ---- pieces cut from the picture's outlines and laid over the coat
def chaikin(p,n=2):
    p=np.array(p,float)
    for _ in range(n):
        o=[]
        for a,b,c in zip(np.roll(p,1,0),p,np.roll(p,-1,0)):
            u,v=b-a,c-b; co=(u@v)/max(1e-6,np.linalg.norm(u)*np.linalg.norm(v))
            o+= [b] if co<.72 else [b-u*.25,b+v*.25]
        p=np.array(o)
    return p
def piece(node,mat,poly,zf,t=4.,step=7.,uvf=None,lin=None,out=1):
    p=chaikin(poly); d=np.r_[p,p[:1]]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(d,axis=0),axis=1))]; n=int(l[-1]/step); u=np.linspace(0,l[-1],n,endpoint=False); B=np.stack([I(u,l,d[:,0]),I(u,l,d[:,1])],1)
    c=B.astype(np.float32).reshape(-1,1,2); gx,gy=np.meshgrid(np.arange(B[:,0].min(),B[:,0].max(),step),np.arange(B[:,1].min(),B[:,1].max(),step)); G=np.stack([gx+((np.arange(gx.shape[0])%2)*step/2)[:,None],gy],-1).reshape(-1,2)
    D=np.array([cv2.pointPolygonTest(c,(float(a),float(b)),True) for a,b in G]); S=np.r_[B,G[D>step*.55]]; T=Delaunay(S).simplices; m=S[T].mean(1); T=T[[cv2.pointPolygonTest(c,(float(a),float(b)),False)>0 for a,b in m]]
    e=np.array([max(0,cv2.pointPolygonTest(c,(float(a),float(b)),True)) for a,b in S]); z=zf(S[:,0],S[:,1],e); P=np.c_[S,z]; U=uv(*(uvf(S[:,0],S[:,1]) if uvf else (S[:,0],S[:,1])))
    a=P[T]; nz=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])[:,2]; T=np.where((nz*out>0)[:,None],T,T[:,::-1]); put(node,mat,P,U,T[:,::-1]); Q=P-[0,0,t*out]; put(node,lin or mat,Q,U,T); i=np.arange(n); k=(i+1)%n; put(node,mat,np.r_[P[:n],Q[:n]],np.r_[U[:n],U[:n]],np.r_[np.stack([i,k,k+n],1),np.stack([i,k+n,i+n],1)])
    return S,z
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); rt=lambda x,y:samp(RT,x[None],y[None])[0]; puff=lambda e,r:np.sqrt(np.clip(1-(1-np.clip(e/r,0,1))**2,0,1))
fr=lambda x,y:front(np.clip(x,308,548),y)
piece('front_left','sheet',cut.P['flap'],lambda x,y,e:fr(x,y)+7+6*sm(360,420,y)+1.5*np.sin(x/11)*sm(380,420,y),t=3,uvf=lambda x,y:(x+60,y))
piece('front_left','top',cut.P['welL'],lambda x,y,e:fr(x,y)+2+3*puff(e,5)+rt(x,y),t=3); piece('front_right','top',cut.P['welR'],lambda x,y,e:fr(x,y)+2+3*puff(e,5)+rt(x,y),t=3)
piece('collar','top',cut.P['lapelR'],lambda x,y,e:np.maximum(fr(x,y),DF(y)*.93)+6+7*puff(e,12)+rt(x,y),step=6)
piece('collar','top',cut.P['lapelL'],lambda x,y,e:np.maximum(fr(x,y),DF(y)*.93)+14+7*puff(e,12)+rt(x,y),step=6)
def colz(side):
    def f(x,y,e):
        t=sm(168,284,y); z=-8+(np.maximum(fr(x,y),40)+20+8)*t; ou=(x-I(y,[168,195,218,250,286],[384,352,343,334,326])) if side<0 else (I(y,[168,195,218,250,286],[478,508,518,527,537])-x); return z-(1-puff(ou,24))*(7*(1-t)+5)+6*puff(e,10)+rt(x,y)
    return f
piece('collar','top',cut.P['collarL'],colz(-1),step=6); piece('collar','top',cut.P['collarR'],colz(1),step=6)
piece('collar','top',[(432+(x-432)*1.05,y) for x,y in cut.P['stand']],lambda x,y,e:-5-(I(y,[154,165,200,258],[36,46,56,68])-7)*np.sqrt(np.clip(1-((x-432)/I(y,[155,172,222],[40,54,52]))**2,0,1))+rt(x,y)*.5,step=6,uvf=lambda x,y:(434+(x-432)*.62,np.maximum(y,157)+2))
h,w=int(16*q)+2,int(44*q); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))                # the collar's outside, round the neck
for j,v in enumerate(np.linspace(0,1,h)):
    y=154+v*104; X=I(y,[154,160,168,182,195,218,258],[46,48,52,63,76,85,96]); Dp=I(y,[154,165,200,258],[36,46,56,68]); th=np.linspace(-np.pi/2,np.pi/2,w); s=np.sin(th); P[j]=np.stack([432+X*s,y-10*(1-np.abs(s)**2)*v**3+(1-v)*15*np.abs(s)**2.6,-6-Dp*np.cos(th)**.9-2.4*np.sin(th*7)*v],1); U[j]=uv(495+X*s*.5,y+330)
sheet('collar','back',P,U,out=-1,t=4,lin='back')
# ---- belt: two fronts, a back, the knot, two hanging ends
piece('belt','top',cut.P['beltL'],lambda x,y,e:front(np.maximum(x,313),y)+8+3*puff(e,6)+10*sm(400,434,x)+rt(x,y),step=6); piece('belt','top',cut.P['beltR'],lambda x,y,e:front(np.minimum(x,552),y)+8+3*puff(e,6)+10*(1-sm(466,500,x))+rt(x,y),step=6)
piece('belt','top',cut.P['knot'],lambda x,y,e:DF(y)+16+13*puff(e,15)+rt(x,y),step=5)
h,w=7,int(48*q); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
for j,v in enumerate(np.linspace(0,1,h)):
    th=np.linspace(-np.pi/2,np.pi/2,w); s=np.sin(th); y=520+v*37+5*np.cos(th)*0; x=432+np.where(s<0,122,124)*s; P[j]=np.stack([x,y+0*x,-(DB(y)+9)*prof(s)],1); U[j]=uv(510+(x-432)*.5,y+0*x+220)
sheet('belt','back',P,U,out=-1,t=3,lin='back')
piece('belt_end_left','top',cut.P['tailL'],lambda x,y,e:DF(y)*.985+12+4*puff(e,7)+8*(1-sm(570,640,y))+rt(x,y),step=7); piece('belt_end_right','top',cut.P['tailR'],lambda x,y,e:front(x,y)+11+4*puff(e,7)+9*(1-sm(566,640,y))+rt(x,y),step=7)
# ---- shoulder tabs and cuff straps
for n,c,ep,st in(('sleeve_left',SL,'epL','strapL'),('sleeve_right',SR,'epR','strapR')):
    for o in(1,-1): piece(n,'top',cut.P[ep],lambda x,y,e,o=o:o*(np.maximum(sleevez(x,y,c),5+.55*DS(y)*puff(e,20))+4+2*puff(e,5)),t=3,step=5,out=o)
    ys=[(635,662),(645,672)] if n=='sleeve_left' else [(637,663),(646,672)]; h,w=6,int(48*q); P=np.zeros((h,w,3)); U=np.zeros((h,w,2))
    for j,v in enumerate(np.linspace(0,1,h)):
        th=np.linspace(0,2*np.pi,w); s=np.cos(th); k=(s+1)/2; y=(ys[0][0]*(1-k)+ys[1][0]*k)+v*27; o,i=I(y,c['y'],c['o']),I(y,c['y'],c['i']); m=(o+i)/2; x=m+(i-o)/2*1.07*s; P[j]=np.stack([x,y,np.sin(th)*(DS(650)+5)],1); U[j]=uv(m+(i-o)/2*.97*s,y)
    N=P-P.mean(1,keepdims=True); N[...,1]=0; N/=np.linalg.norm(N,axis=-1,keepdims=True); sheet_raw(n,'top',P,U,N,t=3)
# ---- buttons: turned discs that carry the picture's own button
def button(node,x,y,z,r,src,tilt=(0,0),off=(0,0)):
    a=np.linspace(0,2*np.pi,21); pr=[(0,1.2),(.50,1.2),(.66,1.9),(.84,2.6),(.97,2.0),(1,0),(1,-2.)]; V=[];U=[]
    for k,hh in pr:
        for t in a: dx,dy=r*k*np.cos(t),r*k*np.sin(t); V.append((x+dx,y+dy,z+hh*r/10+tilt[0]*dx+tilt[1]*dy)); U.append((.5+.5*k*np.cos(t),.5+.5*k*np.sin(t)))
    n=len(a); F=[]
    for i in range(len(pr)-1):
        for j in range(n-1): p=i*n+j; F+=[(p,p+n,p+n+1),(p,p+n+1,p+1)]
    put(node,'horn',V,U,np.array(F))
for i,(x,y) in enumerate(cut.BTN):
    node='front_right' if i in(7,8) else 'front_left'; e=2.; z=front(np.array(x),np.array(y)); gx=float(front(np.array(x+e),np.array(y))-front(np.array(x-e),np.array(y)))/(2*e); gy=float(front(np.array(x),np.array(y+e))-front(np.array(x),np.array(y-e)))/(2*e)
    button('buttons' if i<6 else node,x,y,float(z)+(5 if i<6 else 16 if i==6 else 2),10.2,cut.BTN[0] if i!=6 else cut.BTN[6],(gx,gy))
for (x,y),n,c in zip(cut.EBTN,('sleeve_left','sleeve_right'),(SL,SR)): button(n,x,y,float(sleevez(np.array(x),np.array(y),c))+15,6.5,cut.BTN[0],(0,.5))
# ---- cuff buckles and the label in the neck
def bar(node,mat,a,b,r):
    a,b=np.array(a,float),np.array(b,float); u=b-a; u/=np.linalg.norm(u); s=np.cross(u,[0,0,1.]) if abs(u[2])<.9 else np.cross(u,[1.,0,0]); s/=np.linalg.norm(s); v=np.cross(u,s); V=[];F=[]; n=8
    for p in(a,b):
        for k in range(n): t=2*np.pi*k/n; V.append(p+r*(np.cos(t)*s+np.sin(t)*v))
    for k in range(n): j=(k+1)%n; F+=[(k,j,j+n),(k,j+n,k+n)]
    for o in(0,n):
        for k in range(1,n-1): F.append((o,o+k,o+k+1) if o==0 else (o,o+k+1,o+k))
    put(node,mat,V,np.zeros((len(V),2)),np.array(F))
for n,x,y,s in(('sleeve_left',195,648,-1),('sleeve_right',669,649,1)):
    for z in(-9,15): bar(n,'buckle',(x-s*1-2*s*(z<0),y-16,z),(x-s*1-2*s*(z<0),y+16,z),2.3)
    for yy_ in(-16,16): bar(n,'buckle',(x-s,y+yy_,-9),(x-s,y+yy_,15),2.3)
    bar(n,'buckle',(x,y,-7),(x+s*1.5,y,17),1.2)
V=np.array([(414,236,0),(450,236,0),(450,248,0),(414,248,0)],float); V[:,2]=-(DB(240)*.90-9); put('back','label',V,[(0,0),(1,0),(1,1),(0,1)],[(0,2,1),(0,3,2)])
# ---- gold threads: matching edge points of neighbouring pieces
def pt(x,y,z): return [round(float((x-432)*K),3),round(float(5.5-(y-155)*K),3),round(float(z*K),3)]
T=[]
for y in(420,500,600,700,800,900): T+=[('front_left','back',pt(432-L(y),y,0)),('front_right','back',pt(432+R(y),y,0))]
for y in(300,345,390): T+=[('front_left','sleeve_left',pt(432-L(y),y,ZS(y))),('front_right','sleeve_right',pt(432+R(y),y,ZS(y))),('back','sleeve_left',pt(432-L(y),y,-ZS(y)))]
T+=[('collar','front_left',pt(390,300,70)),('collar','front_right',pt(478,300,70)),('collar','back',pt(432,232,-50))]; T=T[:24]
# ---- write the glb
buf=bytearray(); BV=[];AC=[];ME=[];NO=[];MT=[]
def acc(a,ty,tgt,comp):
    b=a.tobytes(); BV.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b),target=tgt)); buf.extend(b+b'\0'*(-len(b)%4)); d=dict(bufferView=len(BV)-1,componentType=comp,count=len(a),type=ty)
    if ty=='VEC3' : d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    AC.append(d); return len(AC)-1
tri=0
for name,pr in nodes.items():
    by={}
    for m,P,U,F in pr: by.setdefault(m,[]).append((P,U,F))
    prim=[]
    for m,L_ in by.items():
        o=0;PP=[];UU=[];FF=[];NN=[]
        for P,U,F in L_:
            n=np.zeros_like(P); c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); [np.add.at(n,F[:,k],c) for k in range(3)]; NN.append(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)); PP.append(P);UU.append(U);FF.append(F+o);o+=len(P)
        if m not in MT: MT.append(m)
        F=np.concatenate(FF); tri+=len(F); prim.append(dict(attributes=dict(POSITION=acc(np.concatenate(PP).astype('<f4'),'VEC3',34962,5126),NORMAL=acc(np.concatenate(NN).astype('<f4'),'VEC3',34962,5126),TEXCOORD_0=acc(np.concatenate(UU).astype('<f4'),'VEC2',34962,5126)),indices=acc(F.reshape(-1).astype('<u4' if o>65535 else '<u2'),'SCALAR',34963,5125 if o>65535 else 5123),material=MT.index(m)))
    ME.append(dict(name=name,primitives=prim)); NO.append(dict(name=name,mesh=len(ME)-1))
js=dict(asset=dict(version='2.0',generator='daylog coat.py'),scene=0,scenes=[dict(nodes=list(range(len(NO))))],nodes=NO,meshes=ME,materials=[dict(name=m) for m in MT],accessors=AC,bufferViews=BV,buffers=[dict(byteLength=len(buf))]); j=json.dumps(js,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
O='/home/user/ifag/daylog-site/assets/hero'+('-lite' if LOW else '')+'.glb'; open(O,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
json.dump([dict(a=a,b=b,p=p) for a,b,p in T],open('/home/user/ifag/daylog-site/assets/threads.json','w'),separators=(',',':'))
al=np.concatenate([p[1] for v in nodes.values() for p in v]); print('tris',tri,'bytes',len(buf),al.min(0).round(2),al.max(0).round(2),len(T),MT)
