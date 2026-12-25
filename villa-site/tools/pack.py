import json,os,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
from grade import grade
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',''); F=json.load(open('frames.json'))
def sunny(im):
    import numpy as np
    a=np.asarray(im).astype(np.float32)/255; y=np.linspace(0,1,a.shape[0],dtype=np.float32)[:,None,None]; w=np.clip((y-.34)/.2,0,1)
    a=a*(1+(np.array([1.07,.985,.85],np.float32)-1)*w); m=a.mean(-1,keepdims=True); a=m+(a-m)*1.3; a=a+.75*(a-.45)*a*(1-a)
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def one(i):
    p=f'seq/{i:03d}.png'; q=f'{O}walk/{i:03d}.webp'
    if os.path.exists(p) and not (os.path.exists(q) and os.path.getmtime(q)>os.path.getmtime(p)) :
        try: grade(Image.open(p),F[i]).save(q,quality=84,method=5)
        except Exception as e: print(i,e)
open(O+'js/frames.js','w').write('// Clip time (tenths of a second) of every rendered frame. Frames are evenly spaced along the walk.\nexport const FRAMES = '+json.dumps(F)+';\n')
with P(3) as p: list(p.map(one,range(len(F))))
for n,t,fb in (('nakhl',22,'s1_nakhl.png'),('dhow',80,'s1_dhow.png'),('safa',60,'s1_safa.png'),('qamar',89,'s1_qamar.png'),('horizon',95,None),('garden',None,'day2.png')):
    s=f'S_{n}.png'; s=s if os.path.exists(s) else fb
    if s:
        im=Image.open(s).convert('RGB'); im=grade(im,t) if t else sunny(im); im.save(f'{O}img/{n}.webp',quality=80,method=6)
os.system(f'du -sh {O}walk {O}img; ls {O}walk | wc -l')
