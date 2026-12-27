import cv2,numpy as np
L=cv2.imread('lilienstein.jpg').astype(np.float32)/255; H,W_=L.shape[:2]; ppd=W_/360; hz=H//2
L=np.roll(L,2000,axis=1); u=lambda x:int(2000+x/1876*.40*W_)
top=hz-int(43*ppd); bot=hz+int(1.0*ppd); b=L[top:bot]
B,G,R=b[...,0],b[...,1],b[...,2]; s=B+np.clip(B-G,-.2,.2)*1.2; a=1-np.clip((s-.50)/(.68-.50),0,1); a[-int(7*ppd):]=1
w=(a>.95).astype(np.float32); num=cv2.GaussianBlur(b*w[...,None],(0,0),4); den=cv2.GaussianBlur(w,(0,0),4)[...,None]+1e-3; b=b*a[...,None]+(num/den)*(1-a[...,None])
b=np.clip(b,0,1)**.80*1.22*np.array([.70,1.03,.98]); im=np.dstack([b*a[...,None],a]).astype(np.float32)
A=im[...,3]; 
def top_(x): c=u(x); col=A[:,c-9:c+9].max(1); y=np.argmax(col>.5); return (im.shape[0]-y)/ppd
span=1265; f0,f1=-.25,1.25; h={x:top_(x) for x in range(150,1500,4)}; best=None
w=lambda x:max(h[x+k] for k in (-8,-4,0,4,8))-min(h[x+k] for k in (-8,-4,0,4,8))
X=lambda p,q:[x for x in h if p<=x<q]
for a_ in X(480,660):
  for d_ in X(390,600):
    L_=int(.80*span-(a_-181)-(750-d_))
    if L_<120: continue
    for b_ in X(840,1480-L_):
        c_=min(h,key=lambda x:abs(x-(b_+L_))); cost=abs(h[a_]-h[b_])+abs(h[c_]-h[d_])+.05*(h[a_]+h[c_])+.3*(w(a_)+w(b_)+w(c_)+w(d_))
        if best is None or cost<best[0]: best=(cost,a_,b_,c_,d_)
print(best,[round(h[x],1) for x in best[1:]]); _,a_,b_,c_,d_=best
P_=[(u(181+f0*span),u(a_)),(u(b_),u(c_)),(u(d_),u(d_)+int((f1*span-(a_-181)-(c_-b_))/1876*.4*W_))]
o=36; out=None
for q0,q1 in P_:
    c=im[:,q0-(o//2 if out is not None else 0):q1+o//2]
    if out is None: out=c
    else: k=np.linspace(0,1,o)[None,:,None]; k=k*k*(3-2*k); out=np.hstack([out[:,:-o],out[:,-o:]*(1-k)+c[:,:o]*k,c[:,o:]])
im=out; al=im[...,3:]; rgb=np.clip(im[...,:3]/np.maximum(al,1e-3),0,1); cv2.imwrite('trees.png',(np.dstack([rgb,al])*255).astype(np.uint8)); print(im.shape,'deg wide',im.shape[1]/ppd*.7)
sky=np.linspace(.75,.95,im.shape[0])[:,None,None]*np.array([1,.92,.84]); cv2.imwrite('trees_v.jpg',((rgb*al+sky*(1-al))*255).astype(np.uint8))
