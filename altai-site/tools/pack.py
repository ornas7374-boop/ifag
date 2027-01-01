# up/*.png -> site images: colour webp, depth webp, one mask webp (R house and grass, G ridge, B window light), lettering
import cv2,numpy as np,os
O='/home/user/ifag/altai-site/img/'; os.makedirs(O,exist_ok=True)
def save(n,im,w,q=86):
    h=round(im.shape[0]*w/im.shape[1]); im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA if im.shape[1]>w else cv2.INTER_CUBIC); cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,w,h,os.path.getsize(O+n+'.webp')//1024); return im
U=lambda n:cv2.imread(f'up/{n}.png')
def dep(n,w=512):
    d=cv2.imread(f'w/{n}_d.png',-1).astype(np.float32)/65535; d=cv2.GaussianBlur(d,(0,0),1); save(n.replace('hero_t','hero')+'-d',(cv2.cvtColor(d,cv2.COLOR_GRAY2BGR)*255).astype(np.uint8),min(w,d.shape[1]),92)
W=2400; back=save('hero-back',U('hero_back'),W); front=save('hero-front',U('hero_fc'),W); flat=save('hero',U('hero_t'),1920,84); H=back.shape[0]
fr=cv2.resize(cv2.imread('w/hero_front.png',0),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; fr=((cv2.GaussianBlur(fr,(0,0),1.1)-.32)/.36).clip(0,1)
# ridge that covers the end of the lettering: the picture's own silhouette, softened by its mist
k=W/1820; P=np.array([[1405,470],[1440,436],[1500,404],[1545,372],[1592,338],[1700,300],[1820,330],[1820,1024],[1405,1024]],np.float32); P[:,1]*=H/1024/k*1; P=(P*k).astype(np.int32); P[:,1]=(np.array([470,436,404,372,338,300,330,1024,1024])*H/1024).astype(int)
r=np.zeros((H,W),np.uint8); cv2.fillPoly(r,[P],255); r=cv2.GaussianBlur(r,(0,0),7).astype(np.float32)/255
B=front.astype(np.float32); warm=((B[...,2]-B[...,0]-38)/50).clip(0,1)*((B.max(2)-90)/60).clip(0,1)*fr; yy=np.arange(H)[:,None]/H; xx=np.arange(W)[None]/W; warm*=(yy>.4)&(yy<.72)&(xx<.48); glow=cv2.GaussianBlur(warm,(0,0),2)
save('hero-m',(np.dstack([fr,r,glow])*255).astype(np.uint8),1600,92)
# lettering, cut from the picture; the foot of the E, hidden by the ridge, is finished from its own top arm
t=U('hero_t'); K=t.shape[1]/1133; L=cv2.resize(cv2.imread('w/hero_let.png',0),(t.shape[1],t.shape[0]),interpolation=cv2.INTER_CUBIC); g=t.max(2).astype(np.float32); a=((52-g)/22).clip(0,1); near=cv2.dilate((L>100).astype(np.uint8),np.ones((5,5),np.uint8)); a=a*near; core=cv2.erode((L>128).astype(np.uint8),np.ones((9,9),np.uint8)); a=np.maximum(a,core); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.3); a=((a-.3)/.4).clip(0,1)
x0,y0,x1,y1=[int(v*K) for v in (342,30,988,279)]; a=a[y0:y1,x0:x1]
ey=int((160-30)*K); ex0,ex1=int((912-342)*K),int((985-342)*K); th=int(15.2*K); foot=int((276-30)*K)
stem=a[ey+int(30*K):ey+int(31*K),ex0-4:ex0+int(17*K)].mean(0); a[ey+int(40*K):foot,ex0-4:ex0+int(17*K)]=stem; arm=a[ey-6:ey+th+8,ex0-4:ex1+4].copy(); a[foot-th-2:foot+12,ex0+int(6*K):]=0; hh=arm.shape[0]; a[foot-th-1-6:foot-th-1-6+hh,ex0-4:ex1+4]=np.maximum(a[foot-th-1-6:foot-th-1-6+hh,ex0-4:ex1+4],arm)
A=cv2.resize(a,(1600,round(a.shape[0]*1600/a.shape[1])),interpolation=cv2.INTER_AREA); cv2.imwrite(O+'letters.webp',np.dstack([np.full_like(A,33),np.full_like(A,31),np.full_like(A,29),A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95]); print('letters',A.shape,[round(v,5) for v in (342/1133,30/635,646/1133,249/635)])
dep('hero_t')
for n,w in dict(s5=1920,s7=1600,s9=1920,h2=1028,t1=504,t2=504,t3=504,t4=504,c1=504,c2=772,c3=504,pk=468,o8=752,v2=312,r1=252,r2=252,r3=252).items():
    im=U(n)
    if n in('s5','s7','s9'): im=im[8:-8,8:-8]
    save(n,im,w,86)
    if n not in('v2','r1','r2','r3','s7'): dep(n)
b=save('_s9',U('s9')[8:-8,8:-8],1200).astype(np.float32); os.remove(O+'_s9.webp'); warm=((b[...,2]-b[...,0]-25)/50).clip(0,1)*((b.max(2)-80)/60).clip(0,1); save('s9-m',(cv2.cvtColor(cv2.GaussianBlur(warm,(0,0),1.5),cv2.COLOR_GRAY2BGR)*255).astype(np.uint8),900,90)
s=cv2.imread('src.png'); save('qr',cv2.resize(s[2021:2060,1117:1155],None,fx=8,fy=8,interpolation=cv2.INTER_CUBIC),288,95)
save('frame',cv2.GaussianBlur(cv2.resize(s[60:760],(240,140),interpolation=cv2.INTER_AREA),(0,0),9),240,80)
