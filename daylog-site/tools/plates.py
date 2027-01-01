import numpy as np,cv2,coatcut as cut
im=cv2.imread('src/trench.jpg').astype(np.float32); H,W=im.shape[:2]; X0,X1,Y0,Y1=176,692,140,1012
src=open('coatcut.py').read()
BODY=[(325,287),(312,305),(303,325),(299,350),(299,420),(302,460),(306,500),(312,520),(311,560),(300,590),(294,630),(288,680),(280,740),(272,800),(266,860),(261,920),(255,970),(262,982),(290,992),(340,998),(400,1001),(481,1002),(530,998),(570,993),(600,984),(609,975),(609,960),(605,920),(601,860),(596,800),(590,750),(584,700),(578,660),(570,620),(562,590),(553,560),(553,515),(557,480),(560,440),(561,400),(560,345),(555,320),(545,300),(535,284),(520,200),(480,160),(390,160),(345,200)]
poly=lambda m,p:cv2.fillPoly(m,[np.array(p,np.int32)],255)
body=poly(np.zeros((H,W),np.uint8),BODY)
el=lambda n:cv2.getStructuringElement(2,(2*n+1,)*2)
def smooth(a,known):                             # colour carried over the holes, near first, far last
    k=known.astype(np.float32); out=np.broadcast_to(a[known].mean(0),a.shape).astype(np.float32)
    for s in(70,35,17,8,4):
        g=cv2.GaussianBlur(a*k[...,None],(0,0),s); w=cv2.GaussianBlur(k,(0,0),s); v=g/np.maximum(w,1e-4)[...,None]; t=np.clip(w*4-.15,0,1)[...,None]; out=out*(1-t)+v*t
    return out
# grain: the cloth of a clean piece of skirt, without its shading, mirrored into a large sheet
p=im[815:965,345:465]; g=p-cv2.GaussianBlur(p,(0,0),5); 
w=np.outer(np.hanning(g.shape[0]),np.hanning(g.shape[1])); nz=np.random.default_rng(5).normal(0,1,(H,W)); F=np.fft.fft2(nz); G=np.stack([np.fft.ifft2(F*np.fft.fft2(g[...,c]*w,(H,W))).real for c in range(3)],-1); G=(G/G.std()*g.std()).astype(np.float32)
rng=np.random.default_rng(2)
def fill(mask,keep,er=3):
    k=(cv2.erode(keep,el(er))>0)&(mask==0); s=smooth(im,k); t=cv2.GaussianBlur((~k).astype(np.float32),(0,0),1.6)[...,None]; return im*(1-t)+(s+G)*t
def disc(m,L,r):
    for x,y in L: cv2.circle(m,(int(x),int(y)),r,255,-1)
    return m
top=['collarL','collarR','lapelL','lapelR','stand']
m=cut.mask(top+['flap','epL','epR'],grow=15); poly(m,[(388,200),(476,200),(470,290),(436,360),(400,290)]); poly(m,[(515,320),(552,350),(545,395),(480,425),(455,430)]); poly(m,[(296,400),(400,400),(410,452),(296,452)]); m|=cut.mask(['beltL','beltR','knot'],grow=15); poly(m,[(428,540),(480,540),(492,700),(462,840),(376,840),(366,790),(396,600)]); poly(m,[(464,560),(510,570),(540,690),(546,785),(486,785)]); m=disc(m,cut.BTN,17)
b=fill(m,body); 
# the strip just right of the closing edge is in shadow: the under panel gets its own clean colour there
# the back: plain cloth, its light comes from the modelled folds
y,x=np.mgrid[0:H,0:W].astype(np.float32); base=np.array([cv2.GaussianBlur(im,(0,0),6)[y0,x0] for y0,x0 in((880,300),(760,320),(450,420),(930,430),(700,340))]).mean(0)
n=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),26); n/=n.std(); back=base*(1+.022*n[...,None])+G
def stitch(a,pts,d=.80):
    o=np.zeros((H*4,W*4),np.uint8); q=np.array(pts,np.float32)*4; 
    for u,v in zip(q,q[1:]):
        L=np.hypot(*(v-u)); 
        for t in np.arange(0,L,13): cv2.line(o,tuple(np.int32(u+(v-u)*t/L)),tuple(np.int32(u+(v-u)*min(1,(t+8)/L))),255,3,cv2.LINE_AA)
    return a*(1-(1-d)*cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)[...,None]/255.)
def seam(a,pts,d=.62,w=2.2):
    o=np.zeros((H*4,W*4),np.uint8); cv2.polylines(o,[np.int32(np.array(pts)*4)],False,255,int(w*4),cv2.LINE_AA); o=cv2.GaussianBlur(o,(0,0),3); return a*(1-(1-d)*cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)[...,None]/255.)
back=seam(back,[(433,200),(433,700)],.78); back=stitch(back,[(437,200),(437,700)]); back=stitch(back,[(250,990),(620,990)]); back=seam(back,[(433,700),(433,1005)],.6,2.5); back=stitch(back,[(438,705),(438,1000)])
yoke=[(290,416),(330,430),(380,440),(432,443),(484,440),(534,430),(574,416)]; yk=base*(1+.02*n[::-1,:,None])+np.roll(G,31,1); yk=stitch(yk,[(a,b-5) for a,b in yoke]); yk=seam(yk,[(432,180),(432,450)],.7)
sl=cut.mask(['sleeveL','sleeveR']); ms=cut.mask(['epL','epR','collarL','collarR'],grow=9)|cut.mask(['strapL','strapR'],grow=9)
for a,b0,c,d in((180,625,210,672),(150,625,174,680),(652,625,690,676),(616,625,640,676)): cv2.rectangle(ms,(a,b0),(c,d),255,-1)
s=fill(ms,sl,4); f=fill(disc(cut.mask(['lapelL','collarL'],grow=16),[(375,405)],14)|poly(np.zeros_like(sl),[(380,250),(440,250),(440,402),(396,402),(376,300),(352,283)]),cut.mask(['flap']),2)
allm=cut.mask([k for k in cut.P if k not in('welL','welR')])|body; t=fill(np.zeros_like(sl),allm,2)
# take out part of the lamp light that is baked into the picture, so the scene can light the coat again
def relight(a,k=.45):
    L=cv2.GaussianBlur(a.mean(2),(0,0),22); return np.clip(a*((118/np.maximum(L,30))**k)[...,None],0,255)
for n_,a in(('body',b),('back',back),('sleeve',s),('flap',f),('yoke',yk),('top',t)): cv2.imwrite(f'p_{n_}.png',relight(a,.45).astype(np.uint8))
V=[cv2.imread(f'p_{k}.png')[Y0:Y1,X0:X1] for k in('body','back','sleeve','flap','top')]; cv2.imwrite('plates.jpg',np.concatenate(V,1))

def soft(names,blur,dy,base,g=0): a=cut.mask(names,grow=g).astype(np.float32)/255; a=cv2.warpAffine(a,np.float32([[1,0,3],[0,1,dy]]),(W,H)); return 1-base*cv2.GaussianBlur(a,(0,0),blur)
sh=soft(['lapelL','lapelR','collarL','collarR'],9,7,.55)*soft(['flap'],6,6,.45)*soft(['beltL','beltR','knot'],6,7,.5)*soft(['tailL','tailR'],9,8,.42)*soft(['epL','epR','strapL','strapR'],3,3,.35)
cv2.imwrite('p_shade.png',cv2.resize((np.clip(sh,0,1)*255).astype(np.uint8)[Y0:Y1,X0:X1],(516,872)))
import os; os.makedirs('crop',exist_ok=True); os.makedirs('up',exist_ok=True)
for k in('body','back','sleeve','flap','yoke','top'): cv2.imwrite(f'crop/{k}.png',cv2.imread(f'p_{k}.png')[Y0:Y1,X0:X1])
# the closed coat keeps the picture's own contact shadows: same cloth, only the pieces themselves are taken out
tight=cut.mask(['welL','welR'],grow=4)|disc(cut.mask(top+['flap','epL','epR','beltL','beltR','knot','tailL','tailR'],grow=3),cut.BTN,13); poly(tight,[(388,200),(476,200),(470,290),(436,360),(400,290)]); near=fill(tight,body)
ts=cut.mask(['epL','epR','collarL','collarR','strapL','strapR'],grow=3)
for a,b0,c,d in((180,630,207,668),(154,630,172,674),(656,630,690,670),(620,630,636,670)): cv2.rectangle(ts,(a,b0),(c,d),255,-1)
sn=fill(ts,sl,2); sheet=relight(sn); rf,ry=relight(f),relight(yk)
yc=np.interp(np.arange(W),[250,290,330,380,432,484,534,574,614],[412,416,430,440,443,440,430,416,412]); dd=y-yc[None]; bsh=(1-.5*np.exp(-np.clip(dd,0,None)/11)*(dd>-3))*(1-.5*np.exp(-np.clip(y-556,0,None)/12)*(y>553))*(1-.25*np.exp(-np.clip(520-y,0,None)/10)*(y<523))*(1-.5*np.exp(-np.clip(y-246,0,None)/10)*(y>200))
th=np.arcsin(np.clip((x-432)/np.interp(y,[222,350,540,800,1002],[90,133,122,166,180]),-1,1)); rr=np.clip((y-550)/450,0,1); gg=np.exp(-((y-540)/80)**2); bsh*=1+.10*rr*np.sin(th*8.3+.4)+.045*gg*np.sin(th*17+.5+np.sin(y/40)*.5)-.05*rr
cv2.imwrite('p_back.png',np.clip(relight(back)*bsh[...,None],0,255).astype(np.uint8)); cv2.imwrite('crop/back.png',cv2.imread('p_back.png')[Y0:Y1,X0:X1]); ry=ry*(1-.5*np.exp(-np.clip(y-246,0,None)/10)*(y>200))[...,None]*(1+.05*np.sin(th*9))[...,None]
sheet[255:432,355:500]=rf[255:432,295:440]                # the flap rests between the sleeves, 60 px to the right
sheet[738:1012,280:585]=ry[178:452,280:585]               # the back yoke rests below them, 560 px lower
cv2.imwrite('p_near.png',relight(near).astype(np.uint8)); cv2.imwrite('p_sheet.png',sheet.astype(np.uint8))
for k in('near','sheet'): cv2.imwrite(f'crop/{k}.png',cv2.imread(f'p_{k}.png')[Y0:Y1,X0:X1])
