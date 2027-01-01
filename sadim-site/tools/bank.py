import cv2,numpy as np
from PIL import Image; from scipy import ndimage as nd
rng=np.random.default_rng(11); W,H=1500,560; C=Image.new('RGBA',(W,H),(0,0,0,0)); F=[Image.fromarray(cv2.cvtColor(cv2.imread(f'fl{i}.png',-1),cv2.COLOR_BGRA2RGBA)) for i in range(8)]; P=[.04,.08,.24,.10,.20,.22,.05,.07]
top=lambda x:210-150*np.exp(-((x-430)/330)**2)-95*np.exp(-((x-1050)/280)**2)+30*np.sin(x*.012)
L=[]
for row in range(5):
    for x in np.arange(-40,W+60,150-row*4): xx=x+rng.uniform(-45,45); L.append((top(np.clip(xx,0,W))+row*78+rng.uniform(-18,18)+70,xx,row))
L.sort()
for y,x,row in L:
    edge=min(x,W-x); f=F[rng.choice(8,p=P)]; s=rng.uniform(185,315)*(.84+.05*row)*(.6 if edge<110 else 1); m=f.rotate(rng.uniform(0,360),3,expand=True); k=s/max(m.size); m=m.resize((max(4,int(m.width*k)),max(4,int(m.height*k*rng.uniform(.72,1)))),3); a=np.asarray(m).astype(float); a[...,:3]=a[...,:3]*(.80+.045*row)*np.array([1.02,.93,.95]); 
    sh=Image.fromarray(np.dstack([np.full(a.shape[:2],110),np.full(a.shape[:2],22),np.full(a.shape[:2],52),nd.gaussian_filter(a[...,3],9)*.42]).clip(0,255).astype('uint8')); C.alpha_composite(sh,(max(0,int(x-m.width/2)),max(0,int(y-m.height/2)+10))) if x-m.width/2>=0 and x+m.width/2<W and y+m.height/2+10<H else None
    t=Image.new('RGBA',(W,H),(0,0,0,0)); t.paste(Image.fromarray(a.clip(0,255).astype('uint8')),(int(x-m.width/2),int(y-m.height/2))); C.alpha_composite(t)
a=np.asarray(C).astype(float); yy,xx=np.mgrid[0:H,0:W]; a[...,3]*=np.clip(np.minimum(xx,W-1-xx)/150,0,1)**.8; k=np.clip((yy-330)/230,0,1)[...,None]*.55; a[...,:3]=a[...,:3]*(1-k)+np.array([250,165,170])*k; Image.fromarray(a.clip(0,255).astype('uint8')).save('cut_bed.png')
# moss spire on its mound
s=cv2.imread('../sd/out/spire.png'); h,w=s.shape[:2]; m=np.full((h,w),cv2.GC_BGD,'uint8'); outer=np.array([(392,104),(440,190),(492,420),(520,640),(600,800),(690,850),(768,850),(768,1024),(0,1024),(0,900),(60,880),(180,880),(260,640),(290,480),(335,280),(370,150)]); inner=np.array([(392,150),(420,220),(462,430),(480,640),(545,820),(620,900),(700,920),(700,1023),(60,1023),(60,960),(230,900),(300,640),(330,480),(360,290)])
cv2.fillPoly(m,[outer],cv2.GC_PR_BGD); cv2.fillPoly(m,[inner],cv2.GC_FGD); cv2.grabCut(s,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); g=((m==1)|(m==3)).astype('uint8'); n,l,st,_=cv2.connectedComponentsWithStats(g); g=(l==1+np.argmax(st[1:,4])).astype(float); g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((7,7))); g=cv2.GaussianBlur(cv2.erode(g,np.ones((3,3))),(0,0),1.1); xx=np.arange(w); g*=np.clip(np.minimum(xx,w-1-xx)/90,0,1)[None]**.8
v=np.clip(s.astype(float)*np.array([.75,1.16,1.12])+6,0,255); cv2.imwrite('cut_spire.png',np.dstack([v,g*255]).astype('uint8'))
b=np.dstack([v,g*255])[806:].copy(); yy=np.mgrid[0:b.shape[0],0:w][0]; b=np.concatenate([b[:,40:-40],b[:,40:-40][:,::-1]],1); xx=np.arange(b.shape[1]); m2=cv2.imread('../sd/out/spire.png'); 
# keep only the ground, not the stem
gx=np.r_[np.arange(40,w-40),np.arange(40,w-40)[::-1]]; xi=np.arange(b.shape[1]); prof=112+14*np.sin(xi*.011)+7*np.sin(xi*.031+1)+3*np.sin(xi*.09); e=np.clip((np.arange(b.shape[0])[:,None]-prof[None])/9,0,1); b[...,3]=255*e*np.clip(np.minimum(xx,b.shape[1]-1-xx)/160,0,1)[None]**.8; cv2.imwrite('cut_mossbed.png',b.astype('uint8'))
def on(p,bg): a=Image.open(p).convert('RGBA'); c=Image.new('RGBA',a.size,bg); c.alpha_composite(a); return c.convert('RGB')
A=[on('cut_bed.png',(170,70,90,255)),on('cut_spire.png',(225,230,232,255)),on('cut_mossbed.png',(225,230,232,255))]; o=Image.new('RGB',(1500,960),'#444'); o.paste(A[0].resize((900,336)),(0,0)); o.paste(A[1].resize((576,768)),(910,0)); o.paste(A[2].resize((900,int(900*A[2].height/A[2].width))),(0,360)); o.save('o.jpg',quality=88)
