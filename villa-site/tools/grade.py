import numpy as np, json, os, cv2
from PIL import Image
# colour match measured per room (fit.py), blended along the walk
CV=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'curves.json'))); TT=sorted(int(k) for k in CV); g=np.linspace(0,100,26)
def w0(a): return a.shape[1]/900
def one(I,c,k):
    L=np.interp(I[...,0],g,c['L']).astype(np.float32); o=[I[...,0]*(1-k)+L*k]
    for j,n in ((1,'a'),(2,'b')):
        m0,m1,s=(np.interp(L,g,v) for v in c[n]); o.append(I[...,j]*(1-k)+((I[...,j]-m0)*s+m1)*k)
    return np.stack(o,-1).astype(np.float32)
def grade(im,t,k=.88):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; I=cv2.cvtColor(a,cv2.COLOR_RGB2LAB); t=max(TT[0],min(TT[-1],t)); i=max(0,min(len(TT)-2,int(np.searchsorted(TT,t))-1)); u=(t-TT[i])/(TT[i+1]-TT[i]); u=u*u*(3-2*u)
    a=cv2.cvtColor(one(I,CV[str(TT[i])],k)*np.float32(1-u)+one(I,CV[str(TT[i+1])],k)*np.float32(u),cv2.COLOR_LAB2RGB)
    # view through the windows: blown out from inside, back to a normal sunset on the terrace; softer sea outside
    s=np.asarray(im.convert('RGB')).astype(np.float32)/255; q=np.clip((s[...,2]-.62*s[...,0]-.02)/.12,0,1)*np.clip((s.mean(-1)-.20)/.14,0,1); q=cv2.GaussianBlur(q,(0,0),w0(a))[...,None]*float(np.interp(t,[43,48,84,88,91.5],[0,.95,.95,.55,0])); a=a+(np.array([.985,.98,.97],np.float32)*np.clip(.80+a*.35,0,1)-a)*q
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; a=a*(1.01-.12*(((x/w-.5)*1.25)**2+((y/h-.5)*1.1)**2)*2)[...,None]
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
