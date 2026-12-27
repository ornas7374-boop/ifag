import OpenEXR,cv2,numpy as np
def load(n):
    f=OpenEXR.File(f's/{n}.exr'); ch={}
    for p in f.parts:
        for k,v in p.channels.items(): ch[(p.name() or '')+'|'+k]=v.pixels
    return ch
def edges(n,col=1.,nr=1.):
    c=load(n); g=lambda s:next(np.nan_to_num(v.astype(np.float32)) for k,v in c.items() if s in k)
    print(n,[ (k,v.shape) for k,v in c.items()][:8])
    N=np.dstack([g('Normal.X'),g('Normal.Y'),g('Normal.Z')]); D=g('Depth'); K=g('Diffuse Color'); Z=np.clip(D if D.ndim==2 else D[...,0],0,80); E=np.zeros(Z.shape,np.float32)
    df=lambda a,ax:np.abs(a-np.roll(a,1,ax))
    for ax in (0,1):
        d1=Z-np.roll(Z,1,ax); d2=np.abs(d1-np.roll(d1,1,ax)); E=np.maximum(E,np.clip((d2-.05)/.15,0,1)); E=np.maximum(E,np.clip((df(N[...,:3],ax).sum(2)-.35)/.5,0,1)*nr); kk=cv2.GaussianBlur(K[...,:3].mean(2),(0,0),1.6); E=np.maximum(E,np.clip((df(kk,ax)-.022)/.07,0,1)*col)
    return E
a=edges('fin',.75); b=edges('frm',.0)
a=np.maximum(a,cv2.dilate(np.where(a>.8,a,0),np.ones((3,3)))*.8); m=np.maximum(a,b*.22); np.save('s/ink.npy',m)
cv2.imwrite('ink_v.jpg',cv2.resize((m*255).astype(np.uint8),(1440,900),interpolation=cv2.INTER_AREA))
