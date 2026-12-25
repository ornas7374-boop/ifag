import cv2,numpy as np,sys
OUT='/home/user/ifag/rome-site/img/'
col=cv2.imread('up/col.png').astype(np.float32)/255
def sky(w,h,flip,hz):
    s=col[30:760,650:1690]; s=s[:, ::-1] if flip else s; H=int(h*hz)
    s=cv2.GaussianBlur(cv2.resize(s,(w,H),interpolation=cv2.INTER_CUBIC),(0,0),1.2); o=np.concatenate([s,np.repeat(s[-1:],h-H,0)]); o[H-40:]=cv2.GaussianBlur(o,(0,0),14)[H-40:]
    y=np.clip(np.linspace(0,1,h)/hz,0,1)[:,None,None]; g=o.mean(2,keepdims=True)
    lo=np.array([.34,.60,1.06]); hi=np.array([.46,.37,.46]); tint=hi*(1-y)+lo*y; return np.clip(o*.62+ (g/.62)*tint*.42,0,1)*(.80+.16*y)
def mask(a,k):
    b,g,r=[a[...,i] for i in range(3)]; v=a.max(2); s=(v-a.min(2))/(v+1e-3); h,w=a.shape[:2]; yy=np.linspace(0,1,h)[:,None]
    m={'peter':(b>r+.17)&(b>.55)&(yy<.62),'pantheon':(v>.90)&(s<.08)&(yy<.62),'steps':(b>r+.035)&(v>.30)&(yy<.52),'trevi':(v>.55)&(yy<.25)&(s<.42),'angelo':(b>r*1.35)&(b>g*1.5)&(yy<.52)}[k].astype(np.uint8)
    if k=='steps':
        P=np.array([(222,200),(296,186),(299,138),(311,119),(324,138),(327,166),(332,160),(335,112),(338,160),(345,166),(348,138),(360,117),(373,138),(376,206),(394,196),(410,206),(408,160),(422,148),(436,160),(436,262),(222,262)],np.float32)*(a.shape[1]/640); q=np.zeros_like(m); cv2.fillPoly(q,[P.astype(np.int32)],1); m[q>0]=0; m[int(h*.42):]=0
    if k=='peter':
        P=np.array([(232,62),(240,22),(262,22),(268,62),(276,84),(306,102),(332,138),(336,200),(172,200),(178,138),(200,104),(230,84)],np.float32)*(a.shape[1]/640); q=np.zeros_like(m); cv2.fillPoly(q,[P.astype(np.int32)],1); m[(q>0)&~((b>r+.22)&(b>.66))]=0; m[int(h*.27):int(h*.40),int(w*.28):int(w*.52)]=0
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    m[0:3]=1 if k in('peter','steps','angelo') else m[0:3]
    n,l,st,_=cv2.connectedComponentsWithStats(m); keep=np.zeros_like(m)
    for i in range(1,n):
        if st[i,1]<=3 and st[i,4]>3000: keep[l==i]=1
        elif st[i,4]>250 and k in('steps','angelo') and st[i,1]<h*.34: keep[l==i]=1
    keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)) if k!='steps' else keep
    if k in('peter','angelo'):
        n,l,st,_=cv2.connectedComponentsWithStats(1-keep)
        for i in range(1,n):
            if st[i,1]+st[i,3]<h*.36 and st[i,4]<9000: keep[l==i]=1
    I=a.mean(2); r_,e=10,1e-3; M=keep.astype(np.float32); bx=lambda x:cv2.blur(x,(2*r_+1,)*2)   # guided edge
    mI,mM=bx(I),bx(M); A=(bx(I*M)-mI*mM)/(bx(I*I)-mI*mI+e); B=mM-A*mI; q=np.clip(bx(A)*I+bx(B),0,1); return np.clip((q-.12)/.72,0,1)
G={ # exposure, warm tint (b,g,r), up-light strength, base of the building (0-1), flip, horizon
 'steps':(.84,(.86,.92,1.06),.35,.62,0,.42),'angelo':(.78,(.78,.90,1.04),.10,.62,1,.46),'trevi':(.80,(1.75,1.04,.90),.0,.70,0,.30),'pantheon':(.60,(.80,.88,1.03),.95,.96,1,.42),'peter':(.60,(.62,.82,1.05),.80,.98,0,.44),'navona':(.80,(.74,.90,1.07),.0,.7,0,0),'col':(1,(1,1,1),0,1,0,0)}
def relit(k):
    a=cv2.imread(f'up/{k}.png'); h=1200; a=cv2.resize(a,(int(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if k=='col': return a
    e,t,up,base,fl,dy=G[k]; h,w=a.shape[:2]; y=np.linspace(0,1,h)[:,None]; l=a.mean(2,keepdims=True); d=l+(a-l)*.86
    d=np.clip(d,0,1)**1.22*e*np.array(t); 
    if up:
        g=np.exp(-((y-base)/.34)**2)*np.exp(-((np.linspace(0,1,w)[None]-.5)/.55)**4); d*= (1+up*g[...,None]*np.array([.30,.66,1.10])); d+=.05*up*g[...,None]*np.array([.12,.5,1])*(1-l)
    if k!='navona':
        m=mask(a,k)[...,None]; s=sky(w,h,fl,dy); s=s[:]; 
        # sky light bleeds round the outline so the cut-out does not look pasted
        bl=cv2.GaussianBlur(m[...,0],(0,0),26)[...,None]; d=d*(1-.30*bl)+s*.24*bl
        S=s if k!='angelo' else s*.86
        d=d*(1-m)+S*m
    d=d/(1+.18*d)*1.12; return np.clip(d,0,1)
def card(k,p,cx,z,ty,tail):
    # 130% of a 420 x 585 card at 2x; the photo fills the top, then melts into dark glass
    W,H=1092,1170; ph=int(H*.70); h,w=p.shape[:2]; ch=h/z; cw=ch*W/ph
    if cw>w: cw=w; ch=cw*ph/W
    x0=np.clip(cx*w-cw/2,0,w-cw); y0=np.clip(ty*h,0,h-ch); c=cv2.resize(p[int(y0):int(y0+ch),int(x0):int(x0+cw)],(W,ph),interpolation=cv2.INTER_AREA)
    o=np.zeros((H,W,3),np.float32); o[:ph]=c; o[ph:]=c[::-1][:H-ph]
    b=cv2.GaussianBlur(cv2.resize(o,(W//4,H//4)),(0,0),9); b=cv2.resize(b,(W,H)); b=(b*.45+b.mean(2,keepdims=True)*.55)*.34+np.array([.056,.060,.070])
    y=np.linspace(0,1,H)[:,None]
    if k!='col': o*=(1-(.34 if k=='navona' else .10)*np.clip(1-y/.3,0,1))[...,None]
    t=np.clip((y-(tail-.055))/.085,0,1); t=(t*t*(3-2*t))[...,None]; o=o*(1-t)+b*t
    dn=np.clip((y-.74)/.3,0,1)[...,None]; return np.clip(o*(1-.18*dn),0,1)
C={'steps':(.53,1.50,.02,.665),'angelo':(.50,1.0,0,.665),'trevi':(.50,1.0,0,.665),'pantheon':(.50,1.0,0,.60),'peter':(.51,1.0,0,.665),'navona':(.60,1.18,.02,.665)}
sh=[]
for k in (sys.argv[1:] or ['col',*C]):
    p=relit(k)
    if k=='col':
        h,w=p.shape[:2]; pad=int(w*.17); q=cv2.copyMakeBorder(p,0,0,pad,pad,cv2.BORDER_REFLECT_101); c=card(k,q,.5,1,0,.665)
    elif k=='trevi':
        h,w=p.shape[:2]; pad=int((h*1092/819-w)/2)+1; q=cv2.copyMakeBorder(p,0,0,pad,pad,cv2.BORDER_REFLECT_101); c=card(k,q,*C[k])
    else: c=card(k,p,*C[k])
    n={'col':'colosseum'}.get(k,k); cv2.imwrite(f'{OUT}{n}-card.webp',c*255,[cv2.IMWRITE_WEBP_QUALITY,84]); cv2.imwrite(f'{OUT}{n}.webp',p*255,[cv2.IMWRITE_WEBP_QUALITY,80]); sh.append(cv2.resize(c[:,126:966],(300,418)))
cv2.imwrite('t.jpg',np.hstack(sh)*255)
