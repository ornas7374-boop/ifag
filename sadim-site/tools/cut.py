import onnxruntime as ort,cv2,numpy as np
O='../sd/out/'; s=ort.InferenceSession('../ax/m/isnet.onnx')
def matte(im):
    h,w=im.shape[:2]; q=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_CUBIC)[:,:,::-1].astype(np.float32)/255-.5; o=s.run(None,{s.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0]; o=(o-o.min())/(o.max()-o.min()); return np.clip((cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)-.12)/.76,0,1)
def one(m):  # keep the biggest piece
    n,l,st,_=cv2.connectedComponentsWithStats((m>.4).astype('uint8')); k=1+np.argmax(st[1:,4]); g=cv2.dilate((l==k).astype('uint8'),np.ones((5,5))); return m*g
def save(im,m,n): cv2.imwrite(f'cut_{n}.png',np.dstack([im,(m*255).astype('uint8')]))
r=cv2.imread(O+'rose.png'); save(r,one(matte(r)),'rose')
sp=cv2.imread(O+'spire.png'); m=matte(sp); cv2.imwrite('m.png',(m*255).astype('uint8')); save(sp,one(m),'spire')
b=cv2.imread(O+'bed.png'); F=[]
for i,(x,y,rr) in enumerate([(139,322,150),(486,223,222),(869,203,198),(1137,284,100),(266,507,104),(590,512,155),(892,481,146),(184,88,82)]):
    x0,y0,x1,y1=max(0,x-rr),max(0,y-rr),min(1216,x+rr),min(640,y+rr); c=b[y0:y1,x0:x1]; m=matte(c); yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; d=np.hypot(xx-(x-x0),yy-(y-y0)); m=one(m*np.clip((rr*1.0-d)/6,0,1)); lum=c.max(2)/255.; m=m*np.clip((lum-.16)*6,0,1); F.append(np.dstack([c,(m*255).astype('uint8')])); cv2.imwrite(f'fl{i}.png',F[-1])
s_=np.zeros((230,230*10,4),'uint8')
for i,f in enumerate(F+[cv2.imread('cut_rose.png',-1),cv2.imread('cut_spire.png',-1)]): k=226/max(f.shape[:2]); g=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); s_[:g.shape[0],i*230:i*230+g.shape[1]]=g
a=s_[...,3:]/255.; cv2.imwrite('o.jpg',(s_[...,:3]*a+np.array([110,90,90])*(1-a)).astype('uint8'))
