# back plates: what is behind the lettering, the house, the cliff; and the masks, all at 1x
import sys,cv2,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/394849311271/scratchpad/ax'); a=sys.argv[1:]; sys.argv=['x']
from lama import lama
def guided(g,p,r=6,e=1e-3):
    g=g.astype(np.float32)/255; b=lambda x:cv2.blur(x,(2*r+1,)*2); mg,mp=b(g),b(p); A=(b(g*p)-mg*mp)/(b(g*g)-mg*mg+e); B=mp-A*mg; return (b(A)*g+b(B)).clip(0,1)
def bleed(im,m):   # front colours pushed outwards, so that a soft edge carries no sky
    core=(cv2.erode((m>.9).astype(np.uint8),np.ones((3,3),np.uint8))>0); f=im.astype(np.float32); w=core.astype(np.float32); o=f*w[...,None]; 
    acc,ww=o.copy(),w.copy()
    for k in (3,5,9,17,33):
        n=cv2.GaussianBlur(acc,(k,k),0); d=cv2.GaussianBlur(ww,(k,k),0); hole=(ww<.01)&(d>1e-3); acc[hole]=(n/np.maximum(d,1e-6)[...,None])[hole]; ww[hole]=1
    return np.where((w>0)[...,None],f,np.where((ww>0)[...,None],acc,f)).clip(0,255).astype(np.uint8)
D=lambda n:cv2.imread(f'w/{n}_d.png',-1).astype(np.float32)/65535
M=lambda n:cv2.imread(f'w/m_{n}.png',0).astype(np.float32)/255
if 'hero' in a:
    im=cv2.imread('w/hero_t.png'); h,w=im.shape[:2]; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); L=im.max(2)
    # lettering: near black inside its own box, big pieces only
    t=np.zeros((h,w),np.uint8); q=lambda x,y:(int(x/1820*1138-2),int(y/1024*640-3)); (x0,y0),(x1,y1)=q(545,48),q(1590,455); t[y0:y1,x0:x1]=(L[y0:y1,x0:x1]<46)
    n,lab,st,_=cv2.connectedComponentsWithStats(t,8); keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>900 and st[i,2]<150]); let=keep.astype(np.uint8); print('letters',[(st[i,0],st[i,1],st[i,2],st[i,3],st[i,4]) for i in range(1,n) if st[i,4]>900])
    d=D('hero_t'); front=np.maximum(M('house'),((d>.085)).astype(np.float32)); far=np.zeros((h,w),np.uint8); lz=cv2.dilate(let,np.ones((9,9),np.uint8))>0; front[lz&(M('house')<.5)]=0
    # keep only what hangs together with the ground
    n,lab,st,_=cv2.connectedComponentsWithStats((front>.5).astype(np.uint8),8); front=np.where(lab==lab[h-20,w//3],front,0); fr=guided(g,front,5,2e-4); fr=((fr-.15)/.7).clip(0,1); fr[int(h*.8):]=np.maximum(fr[int(h*.8):],front[int(h*.8):])
    cv2.imwrite('w/hero_front.png',(fr*255).astype(np.uint8)); cv2.imwrite('w/hero_fc.png',bleed(im,fr)); cv2.imwrite('w/hero_let.png',let*255)
    hole=cv2.dilate(let,np.ones((7,7),np.uint8))|cv2.dilate((fr>.05).astype(np.uint8),np.ones((7,7),np.uint8)); 
    m=cv2.dilate(let,np.ones((7,7),np.uint8)); sm=lama(cv2.resize(im,(w//4*2//2,h//2),interpolation=cv2.INTER_AREA),cv2.resize(cv2.dilate(m,np.ones((5,5),np.uint8))*255,(w//4*2//2,h//2),interpolation=cv2.INTER_NEAREST))
    sm=cv2.resize(sm,(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)+cv2.GaussianBlur(np.random.default_rng(2).normal(0,2.2,(h,w)),(0,0),.7)[...,None]; a_=cv2.GaussianBlur(m.astype(np.float32),(5,5),0)[...,None]; a_=np.maximum(a_,let[...,None]); b=(im*(1-a_)+sm*a_).clip(0,255).astype(np.uint8)
    f2=q2=None; (gx0,gy0),(gx1,gy1)=q(800,533),q(922,602); fr[gy0:gy1,gx0:gx1]=1; cv2.imwrite('w/hero_front.png',(fr*255).astype(np.uint8)); cv2.imwrite('w/hero_fc.png',bleed(im,fr))
    b=lama(b,cv2.dilate((fr>.05).astype(np.uint8),np.ones((7,7),np.uint8))*255); cv2.imwrite('w/hero_back.png',b)
for n,m in (('s5','cliff'),('s9','s9')):
    if n not in a: continue
    im=cv2.imread(f'w/{n}.png'); h,w=im.shape[:2]; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); d=D(n)
    f=(d>.52).astype(np.float32) if n=='s5' else np.maximum(M(m),(d>.36).astype(np.float32)); k,lab,st,_=cv2.connectedComponentsWithStats((f>.5).astype(np.uint8),8); f=np.where(lab==1+st[1:,4].argmax(),f,0)
    f=guided(g,f,4,4e-4); f=((f-.15)/.7).clip(0,1); cv2.imwrite(f'w/{n}_front.png',(f*255).astype(np.uint8)); cv2.imwrite(f'w/{n}_fc.png',bleed(im,f)); cv2.imwrite(f'w/{n}_back.png',lama(im,cv2.dilate((f>.05).astype(np.uint8),np.ones((5,5),np.uint8))*255))
