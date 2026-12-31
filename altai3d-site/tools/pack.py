# cuts the picture into the layers of the 3D scene; needs the masks, depth map and enlarged plates
# made by ../altai-site/tools in work/, and cal.json
# layers of the picture for the 3D scene. photo frame = hero_t (1133x635), camera K=718 px, cx=567, horizon y=361.2
import sys,cv2,numpy as np,json
A='work/';sys.path.insert(0,'tools');sys.argv=['x']
import os;os.chdir(A)
from lama import lama
c=json.load(open('../ah/cal.json'));O,u,v=map(np.array,(c['O'],c['u'],c['v']));camh=c['camh'];K=1148/1.6;cx=910/1.6-2;hy=c['hy']/1.6-3
def P(a,b,z): q=O+u*a+v*b; return cx+K*q[0]/q[1],hy-K*(z+camh)/q[1]
im=cv2.imread('w/hero_t.png');h,w=im.shape[:2];d=cv2.imread('w/hero_t_d.png',-1).astype(float)/65535;let=cv2.imread('w/hero_let.png',0)>0;fr=cv2.imread('w/hero_front.png',0)/255.;back=cv2.imread('w/hero_back.png')
def poly(L): m=np.zeros((h*4,w*4),np.uint8);cv2.fillPoly(m,[np.round(np.array(L)*4).astype(np.int32)],255);return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)/255.
q=lambda x,y:((x/3.5+38)-2,(y/3.5+236)-3)   # house.jpg px -> photo frame
hull=lambda L:cv2.convexHull(np.array(L,np.float32))[:,0]
roof=poly(hull([P(a,b,z) for a in(0,13.4) for b in(0,20.1) for z in(2.98,3.6)][:0]+[P(0,0,3.6),P(13.4,0,3.6),P(13.4,0,2.98),P(0,0,2.98),P(0,20.1,3.6),P(0,20.1,2.98),P(9.95,2.37,2.9),P(9.95,3,2.98)]))
B1=2.371;z0,z1=0.03,2.86
up=poly([P(0,17,2.98),P(0,B1,2.98),P(9.95,B1,2.98),P(9.95,B1,0),P(0,B1,0),P(0,17,0)]);slab=poly(hull([P(0,0,0.02),P(13.4,0,0.02),P(13.4,0,-.57),P(0,0,-.57),P(0,17,.02),P(0,17,-.57)]))
low=poly([P(3.38,12,-.57),P(3.38,B1,-.57),P(9.95,B1,-.57),P(9.95,B1,-3.38),P(3.38,B1,-3.24),P(3.38,12,-3.24)]);chim=poly([q(936,-32),q(1010,-32),q(1010,62),q(936,72)])
house=np.maximum.reduce([roof,up,slab,low,chim])
# what stands in front of it: retaining walls, steps, slope
f0=np.zeros((h,w)); 
front=poly([q(-20,197),q(172,205),q(172,350),q(235,354),q(471,356),q(471,482),q(568,484),q(600,512),q(632,517),q(640,534),q(715,556),q(722,500),q(785,495),q(790,580),q(940,604),q(1010,640),q(1100,655),q(1112,690),q(1190,725),q(1300,745),q(1300,900),q(-60,900)])
house=house*(1-front); cv2.imwrite('../ah/w_house.png',(house*255).astype(np.uint8))
# depth in metres: disparity = al/f + be, tied on the house
S=[];
for a,b,z in [(0,1,3.3),(0,5,3.3),(0,10,3.3),(0,15,3.3),(4,0,3.3),(9,0,3.3),(12.5,0,3.3),(0,6,1.5),(0,14,1.5),(3.38,4,-2),(3.38,6,-1.5),(5,0,-.3),(12,0,-.3)]:
    x,y=P(a,b,z);f=(O+u*a+v*b)[1];S.append((1/f,d[int(y),int(x)]));
S=np.array(S);print(np.c_[1/S[:,0],S[:,1]].round(3));al,be=np.polyfit(S[:,0],S[:,1],1);print('fit',al,be)
# the lawn/patio by its own plane as a check
F=1/np.clip((d-be)/al,1/900,None);
for n,(x,y) in dict(patio=q(1500,715),lawn=(560,470),crest=(400,440),grassbl=(200,560),bottom=(560,630),tree=q(1880,600),leftwood=(100,230)).items(): print(n,round(F[int(y),int(x)],1),'height',round(-(y-hy)/K*F[int(y),int(x)],1))
np.save('../ah/F.npy',F)

OUT='img/';os.makedirs(OUT,exist_ok=True)
T=cv2.imread('up/hero_t.png');Bk=cv2.imread('up/hero_back.png');TW=2832;TH=round(TW*h/w)
T=cv2.resize(T,(TW,TH),interpolation=cv2.INTER_AREA);Bk=cv2.resize(Bk,(TW,TH),interpolation=cv2.INTER_AREA)
up2=lambda m:cv2.resize(m.astype(np.float32),(TW,TH),interpolation=cv2.INTER_CUBIC).clip(0,1)
F=np.where(np.arange(h)[:,None]<258,np.maximum(F,125),F)
flat_=poly([P(9.9,B1,-3.36),q(1180,722),q(1290,800),(430,445),(520,470),(640,470),(690,430),(640,405),(560,392),q(1700,672)]); pl=3.55*K/np.maximum(np.arange(h)[:,None]-hy,20.); fb=cv2.GaussianBlur(flat_.astype(np.float32),(0,0),3); F=1/((1-fb)/F+fb/pl)
# hillside hidden behind the house: only a thin strip ever shows, painted from the picture around it
hid=poly([q(-20,150),q(330,95),q(620,20),q(780,40),q(1250,330),q(1640,480),q(1700,700),q(1000,760),q(0,500)])
openair=poly([P(9.95,B1,2.7),P(13.4,0,2.98),P(13.4,0,0),P(9.95,B1,.1)])   # sky seen past the terrace
land=(fr*(1-let)); land=np.where(house>.02,0,land)*(1-openair); land=np.maximum(land,(front*(fr>.02)))
hm=cv2.dilate((house>.02).astype(np.uint8),np.ones((5,5),np.uint8)); src=np.where(hm[...,None]>0,back,im).astype(np.uint8)
k=.5; s=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); mm=cv2.resize(cv2.dilate(np.maximum(hm,let.astype(np.uint8)),np.ones((5,5),np.uint8)),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_NEAREST)
fill=cv2.resize(lama(s,mm*255),(TW,TH),interpolation=cv2.INTER_CUBIC)
H2=up2(cv2.GaussianBlur(hm.astype(np.float32),(3,3),0))[...,None]; col=(T*(1-H2)+fill*H2)
A=np.maximum(land,hid*(house>.02)*1.0)
bz=cv2.dilate((np.maximum.reduce([roof,slab,up])>.02).astype(np.uint8),np.ones((7,7),np.uint8))>0; op=cv2.morphologyEx((A>.3).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); A=np.where(bz&(op==0),0,A); n_,lb_,st_,_=cv2.connectedComponentsWithStats((A>.02).astype(np.uint8),8); A=np.where(lb_==1+st_[1:,4].argmax(),A,0); A2=up2(A)
rgba=np.dstack([col.clip(0,255).astype(np.uint8),(A2*255).astype(np.uint8)])
W=lambda n,im,qq:cv2.imwrite(OUT+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,qq])
W('land',rgba,82);W('photo',T,84)
# sky/valley keeps the real pixels wherever nothing stood in front of them
kb=up2(cv2.GaussianBlur(cv2.erode(((fr<.02)&~cv2.dilate(let.astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(5,5),0))[...,None]
fa=cv2.resize((T*kb+Bk*(1-kb)).astype(np.uint8),(2400,round(2400*h/w)),interpolation=cv2.INTER_AREA); k_=2400/w; mm=np.zeros(fa.shape[:2],np.uint8); mm[int(40*k_):int(128*k_),:int(40*k_)]=255; mm[int(255*k_):int(275*k_),int(455*k_):int(480*k_)]=255; c_=fa[:900,:1100]; m2=cv2.resize(mm[:900,:1100],(550,450),interpolation=cv2.INTER_NEAREST); z_=cv2.resize(lama(cv2.resize(c_,(550,450),interpolation=cv2.INTER_AREA),m2),(1100,900),interpolation=cv2.INTER_CUBIC); g_=cv2.GaussianBlur(mm[:900,:1100].astype(np.float32)/255,(0,0),6)[...,None]; fa[:900,:1100]=(c_*(1-g_)+z_*g_).astype(np.uint8); cm=np.zeros(fa.shape[:2],np.uint8); b_=int(13*k_); H_,W_=cm.shape
for yy_ in (0,H_-b_):
  for xx_ in (0,W_-b_): cm[yy_:yy_+b_,xx_:xx_+b_]=255
fa=cv2.inpaint(fa,cm,9,cv2.INPAINT_TELEA); W('far',fa,82)
e_=lambda x,y:(x/1.6-2,y/1.6-3)
r=(cv2.imread('w/m_ridge.png',0)>140).astype(np.uint8); n_,lb_,st_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),8); r=(lb_==1+st_[1:,4].argmax()).astype(np.float32)
r=np.maximum(r,poly([e_(1240,545),e_(1330,492),e_(1420,436),e_(1465,414),e_(1500,394),e_(1540,374),e_(1583,350),e_(1640,352),e_(1700,400),e_(1822,470),e_(1822,680),e_(1240,640)])); r=cv2.GaussianBlur(r,(0,0),1.1)
W('ridge',(up2(r)[::3,::3]*255).astype(np.uint8),85)
# rooms with their window bars painted out
x0,y0,x1,y1=[int(t) for t in (q(400,120)+q(1640,740))]; m=np.zeros((h,w),np.uint8)
for a,b,c_,d_ in [(1378,150,1402,425),(1474,190,1528,425),(1574,205,1618,425),(1397,485,1419,725),(1488,485,1525,710),(1570,485,1618,700),(461,165,474,340),(1225,325,1630,346)]: p0,p1=q(a,b),q(c_,d_); m[int(p0[1]):int(p1[1])+1,int(p0[0]):int(np.ceil(p1[0]))]=1
S2=2; cr=cv2.resize(im[y0:y1,x0:x1],None,fx=S2,fy=S2,interpolation=cv2.INTER_CUBIC); mk=cv2.resize(m[y0:y1,x0:x1],(cr.shape[1],cr.shape[0]),interpolation=cv2.INTER_NEAREST); ro=lama(cr,mk*255); X=[round(t*TW/w) for t in(x0,x1)];Y=[round(t*TH/h) for t in(y0,y1)]; big=T[Y[0]:Y[1],X[0]:X[1]].astype(np.float32); ro=cv2.resize(ro,(big.shape[1],big.shape[0]),interpolation=cv2.INTER_CUBIC); g=cv2.GaussianBlur(cv2.resize(mk.astype(np.float32),(big.shape[1],big.shape[0])),(7,7),0)[...,None]; W('rooms',(big*(1-g)+ro*g).clip(0,255).astype(np.uint8),86)
# terrace rail and chairs: only what differs from the valley behind
xa,ya=q(1605,320);xb,yb=q(1895,436);xa,ya,xb,yb=[int(t) for t in(xa,ya,xb,yb)]; U=lambda I:I[int(ya*TH/h):int(yb*TH/h),int(xa*TW/w):int(xb*TW/w)].astype(np.float32); df=np.abs(U(T)-U(Bk)).max(2); al=np.clip((df-14)/40,0,1); W('rail',np.dstack([U(T).astype(np.uint8),(al*235).astype(np.uint8)]),88)
# depth grid, sides mirrored
f2=F.copy(); f2[let]=900; near=land>.4
_,lb=cv2.distanceTransformWithLabels((~near).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yy,xx=np.where(near); tab=np.zeros(lb.max()+1); tab[lb[yy,xx]]=f2[yy,xx]; f2=tab[lb]; bh=(house>.02)&(land<.4); f2=np.where(bh,np.clip(34+ (cx-np.arange(w))[None]*.05,34,60),f2); f2=cv2.medianBlur(f2.astype(np.float32),5)
gx,gy=np.linspace(-.3*w,1.3*w,300),np.linspace(0,h-1,112); m1=lambda x:np.abs(((x/(w-1))+1)%2-1); px=((1-np.abs(1-np.abs(gx/(w-1))))*(w-1)).round().astype(int).clip(0,w-1); G=1/f2[np.ix_(gy.round().astype(int),px)]; q16=(G/.4*65535).clip(0,65535).astype(np.uint16); cv2.imwrite(OUT+'ground.png',np.dstack([np.zeros_like(q16),q16&255,q16>>8]).astype(np.uint8))
json.dump(dict(rooms=[x0/w,y0/h,x1/w,y1/h],rail=[xa/w,ya/h,xb/w,yb/h],w=w,h=h,K=K,cx=cx,hy=hy,O=list(O),u=list(u),v=list(v),camh=camh),open('../ah/meta.json','w'));print(open('../ah/meta.json').read())
import glob;print([(os.path.basename(f),os.path.getsize(f)//1024) for f in glob.glob(OUT+'*')])
c1=np.full((TH,TW,3),(130,0,130),np.uint8);al=A2[...,None];v1=(col*al+c1*(1-al)).astype(np.uint8);v2=cv2.imread(OUT+'far.webp');v3=cv2.imread(OUT+'rooms.webp');o=[cv2.resize(t,(960,538)) for t in(v1,v2,v3)]
cv2.imwrite('../ah/pk.jpg',np.vstack([np.hstack(o[:2]),np.hstack([o[2],cv2.applyColorMap(cv2.resize((np.clip(12/f2,0,1)*255).astype(np.uint8),(960,538)),2)])]))
# ground hidden from the picture's place: heights carried on from the visible ground, grass from the picture
N=64; X0,X1,Z0,Z1=-46,34,3,75; acc=np.zeros((N,N));cnt=np.zeros((N,N)); yy,xx=np.where((land>.6)&(F<74)); f=F[yy,xx]; X_=(xx-cx)/K*f; Y_=-(yy-hy)/K*f; ok=(Y_<1.5+np.maximum(0,-X_-12)*.55); i_=((X_-X0)/(X1-X0)*(N-1)).round().astype(int); j_=((f-Z0)/(Z1-Z0)*(N-1)).round().astype(int); g_=ok&(i_>=0)&(i_<N)&(j_>=0)&(j_<N); np.add.at(acc,(j_[g_],i_[g_]),Y_[g_]); np.add.at(cnt,(j_[g_],i_[g_]),1)
for a in np.arange(3.4,10,.4):
  for b in np.arange(2.4,12,.4): qx=O+u*a+v*b; ii=int(round((qx[0]-X0)/(X1-X0)*(N-1)));jj=int(round((qx[1]-Z0)/(Z1-Z0)*(N-1))); acc[jj,ii]=-3.5*5;cnt[jj,ii]=5
Hh=np.where(cnt>0,acc/np.maximum(cnt,1),0); w_=(cnt>0).astype(float); val=Hh.copy(); s_=val*w_; 
G2=np.zeros((N,N));W2=np.zeros((N,N))
for sg in (1,2,4,8,16,30): a_=cv2.GaussianBlur(s_,(0,0),sg);b_=cv2.GaussianBlur(w_,(0,0),sg); m_=(W2<.05)&(b_>.02); G2[m_]=(a_/np.maximum(b_,1e-9))[m_]; W2[m_]=1
G2=cv2.GaussianBlur(G2,(0,0),1.); print('heights',G2.min(),G2.max()); open(OUT+'../js/slope.js','w').write('export default '+json.dumps([round(float(t),2) for t in G2.ravel()],separators=(',',':'))+';')
gr=T[int(395*TH/h):int(485*TH/h),int(60*TW/w):int(200*TW/w)].astype(np.float32); lo=cv2.GaussianBlur(gr,(0,0),40); gr=(gr-lo+lo.mean((0,1))*1.05).clip(0,255).astype(np.uint8); W('grass',cv2.resize(gr,(512,330)),80); cv2.imwrite('../ah/gr.jpg',gr)
