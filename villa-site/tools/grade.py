import numpy as np
from PIL import Image
G=[(22,0),(30,.25),(34,.7),(38,1),(74,1),(82,.8),(88,.35),(92,.1),(95,0)]
def warm(t): return float(np.interp(t,[g[0] for g in G],[g[1] for g in G]))
def grade(im,t):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; w=warm(t); l=(a@np.array([.3,.59,.11],np.float32))[...,None]
    a=a*(1-.0)+0; e=1-.10*(1-w)                       # exterior a touch darker
    
    a=a*e; a=a*np.array([1.02,1-.035*w-.01,1-.19*w-.05*(t<40)],np.float32)
    c=a-.5*0; a=a+ (.30-.06*w)*(a-.42)*a*(1-a)*2.2      # contrast in the mids
    m=(a@np.array([.3,.59,.11],np.float32))[...,None]; a=m+(a-m)*(1.38-.30*w)
    h,wd=a.shape[:2]; y,x=np.mgrid[0:h,0:wd]; v=1-.16*(((x/wd-.5)*1.25)**2+((y/h-.5)*1.1)**2)*2; a=a*v[...,None]
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
