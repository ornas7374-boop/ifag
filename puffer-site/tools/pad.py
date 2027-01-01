
import numpy as np; from jacket import solve,grid
# quilted insulation: 3 x 3 sewn pillows sharing edges, top and bottom
for sgn,nm in ((1,'t'),(-1,'b')):
    u,v=grid(181,181); P=np.stack([u*2-1,v*2-1,0*u],-1); out=np.zeros_like(P)
    for i in range(3):
        for j in range(3):
            a=P[i*60:i*60+61,j*60:j*60+61]; X=solve(a if sgn>0 else a,eu=.16,ev=.16,press=.00045,seed=i*3+j,gather=.010); out[i*60:i*60+61,j*60:j*60+61]=X
    out[...,2]*=sgn; np.save(f'pad_{nm}.npy',out)
