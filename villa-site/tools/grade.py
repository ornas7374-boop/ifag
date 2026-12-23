import numpy as np
from PIL import Image
G=[(22,0),(30,.25),(34,.7),(38,1),(74,1),(82,.8),(88,.35),(92,.1),(95,0)]
def warm(t): return float(np.interp(t,[g[0] for g in G],[g[1] for g in G]))
def grade(im,t):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; src=a; w=warm(t); l=(a@np.array([.3,.59,.11],np.float32))[...,None]
    a=a*(1-.0)+0; e=1-.10*(1-w)                       # exterior a touch darker
    
    a=a*e; a=a*np.array([1.02,1-.055*w-.01,1-.16*w-.05*(t<40)],np.float32)
    c=a-.5*0; a=a+ (.30-.06*w)*(a-.42)*a*(1-a)*2.2      # contrast in the mids
    # cooler top of the sky and near water at the horizon, as in the clip
    k=np.interp(t,[84,91],[0,1]); H=a.shape[0]; yy=(np.arange(H,dtype=np.float32)/H)[:,None,None]; cool=np.clip(1-yy/.34,0,1)+np.clip((yy-.70)/.26,0,1); qq=np.clip((src[...,2:3]-.50*src[...,0:1])/.2,0,1); a=a*(1+(np.array([.74,.91,1.07],np.float32)-1)*cool*qq*k); mid=np.exp(-((yy-.36)/.16)**2); a=a*(1+(np.array([1.02,.985,.92],np.float32)-1)*mid*qq*k)
    m=(a@np.array([.3,.59,.11],np.float32))[...,None]; a=m+(a-m)*(1.38-.40*w)
    # view through the glass: blown out from inside, back to a normal sunset on the terrace
    o=np.interp(t,[47,60,86,90,94],[0,.7,.85,.4,0]); q=np.clip((src[...,2:3]-.70*src[...,0:1])/.16,0,1)*np.clip((src.mean(-1,keepdims=True)-.26)/.22,0,1); a=a+(np.array([.985,.98,.97],np.float32)*np.clip(a*1.15+.30,0,1)-a)*q*o
    h,wd=a.shape[:2]; y,x=np.mgrid[0:h,0:wd]; v=1-.16*(((x/wd-.5)*1.25)**2+((y/h-.5)*1.1)**2)*2; a=a*v[...,None]
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
