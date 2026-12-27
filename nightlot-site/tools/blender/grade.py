import numpy as np
from PIL import Image,ImageFilter
def grade(im,sat=1.22,bloom=.38):
    a=np.asarray(im.convert('RGB')).astype('f')/255; k=im.width/1440
    hot=np.clip(a-.72,0,1)*2.2*np.clip(a.max(2,keepdims=True)*1.0,0,1); h=Image.fromarray((np.clip(hot,0,1)*255).astype('u1')); b=sum(np.asarray(h.filter(ImageFilter.GaussianBlur(r*k))).astype('f')/255*w for r,w in((7,.5),(26,.7),(80,.8)))
    a=1-(1-a)*(1-np.clip(b*bloom,0,1)); l=a@np.array([.3,.59,.11],'f'); a=l[...,None]+(a-l[...,None])*sat; a=np.clip(a,0,1); a=a*(1-.22)+.22*(a*a*(3-2*a))
    y,x=np.mgrid[-1:1:a.shape[0]*1j,-1:1:a.shape[1]*1j]; a*=(1-.20*np.clip(x*x*.5+y*y*.6-.25,0,1))[...,None]; return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
if __name__=='__main__':
    import sys; [grade(Image.open(f)).save(f.replace('.png','.g.png')) for f in sys.argv[1:]]
