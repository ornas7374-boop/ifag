# takes the live text off the slides, so that it can be set as real text
import sys,cv2,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/394849311271/scratchpad/ax'); sys.argv=['x']
import os; os.makedirs('w',exist_ok=True)
from lama import lama
im=cv2.imread('src.png'); L=im.max(2).astype(np.uint8); H0,W0=L.shape
hat=lambda k:cv2.morphologyEx(L,cv2.MORPH_TOPHAT,np.ones((k,k),np.uint8)); bh=lambda k:cv2.morphologyEx(L,cv2.MORPH_BLACKHAT,np.ones((k,k),np.uint8))
def txt(m,x0,y0,x1,y1,k,th,d,dark=False):
    t=((bh if dark else hat)(k)[y0:y1,x0:x1]>th).astype(np.uint8)*255; m[y0:y1,x0:x1]|=cv2.dilate(t,np.ones((d,d),np.uint8))
Z=lambda:np.zeros((H0,W0),np.uint8); R=lambda m,*b:cv2.rectangle(m,b[:2],b[2:],255,-1)
def run(n,box,m,pad=0):
    x0,y0,x1,y1=box; c=im[y0:y1,x0:x1].copy(); mm=m[y0:y1,x0:x1]; 
    sm=np.zeros(mm.shape,np.uint8)
    for b in SOFT: cv2.rectangle(sm,(b[0]-x0,b[1]-y0),(b[2]-x0,b[3]-y0),255,-1)
    SOFT.clear(); f=c.astype(np.float32); hole=(sm>0)|((mm>0)&(cv2.dilate(sm,np.ones((25,25),np.uint8))>0))
    if hole.any():   # smooth sky and fog: let the colour around it flow in, then give it the same grain
        f[hole]=cv2.inpaint(c,hole.astype(np.uint8)*255,5,cv2.INPAINT_TELEA)[hole]
        for _ in range(1500): g=cv2.blur(f,(3,3)); f[hole]=g[hole]
        f[hole]+=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1.6,mm.shape),(0,0),.7)[hole][:,None]
    c=f.clip(0,255).astype(np.uint8); o=lama(c,mm); cv2.imwrite(f'w/{n}.png',o); cv2.imwrite(f'w/{n}_m.png',mm); print(n,o.shape)
SOFT=[]
def soft(*b): SOFT.append(b)
which=os.environ.get('N','hero s5 s7 s9').split()
P=lambda s,x,y:(int(s[0]+x/3.3),int(s[1]+y/3.3)); S5,S7,S9=(610,1095),(610,1428),(610,1760)
def bx(s,x0,y0,x1,y1): a,b=P(s,x0,y0),P(s,x1,y1); return (*a,*b)
if 'hero' in which:
    m=Z(); q=lambda x0,y0,x1,y1:(int(32+x0/1.6),int(104+y0/1.6),int(32+x1/1.6),int(104+y1/1.6))
    for b in [(50,55,190,96),(335,55,475,96),(1195,55,1362,78),(1480,55,1535,78),(1725,55,1766,78)]: soft(*q(*b))
    for b in [(1280,625,1764,742),(1455,762,1766,876)]: txt(m,*q(*b),11,16,5)
    for b in [(50,910,336,972)]: soft(*q(*b))
    R(m,*q(53,716,334,898)); R(m,*q(1460,908,1764,970))
    run('hero_t',(34,107,1167,742),m)
if 's5' in which:
    m=Z(); R(m,*bx(S5,928,48,1804,700)); txt(m,*bx(S5,40,215,520,535),9,10,5); soft(*bx(S5,520,215,765,365)); soft(*bx(S5,520,410,725,540)); R(m,*bx(S5,0,735,1841,1039)); run('s5',(612,1098,1167,1408),m)
if 's7' in which:
    m=Z(); soft(*bx(S7,40,50,600,105))
    for x in (46,640,1232):
        for y in (190,590): txt(m,*bx(S7,x,y-8,x+570,y+265),9,5,5)
    txt(m,*bx(S7,60,430,1810,625),21,4,5); R(m,*bx(S7,640,430,1810,625)); run('s7',(612,1431,1167,1740),m)
if 's9' in which:
    m=Z(); txt(m,*bx(S9,40,85,470,200),9,12,5); soft(*bx(S9,1375,85,1805,178)); soft(*bx(S9,40,54,1810,67)); txt(m,*bx(S9,180,405,940,632),15,28,5); txt(m,*bx(S9,930,405,1120,632),15,28,5); soft(*bx(S9,1120,405,1435,515)); soft(*bx(S9,1112,515,1665,635)); txt(m,*bx(S9,900,710,942,762),11,25,5); txt(m,*bx(S9,40,945,280,995),9,16,5); txt(m,*bx(S9,805,940,1040,995),9,16,5); soft(*bx(S9,1325,945,1650,990)); R(m,*bx(S9,1668,856,1804,990)); run('s9',(612,1763,1167,2072),m)
