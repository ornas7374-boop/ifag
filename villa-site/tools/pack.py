import json,os,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
from grade import grade
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',''); F=json.load(open('frames.json'))
def one(i):
    p=f'seq/{i:03d}.png'; q=f'{O}walk/{i:03d}.webp'
    if os.path.exists(p) and not (os.path.exists(q) and os.path.getmtime(q)>os.path.getmtime(p)) :
        try: grade(Image.open(p),F[i]).save(q,quality=84,method=5)
        except Exception as e: print(i,e)
with P(3) as p: list(p.map(one,range(len(F))))
for n,t,fb in (('nakhl',22,'s1_nakhl.png'),('dhow',80,'s1_dhow.png'),('safa',60,'s1_safa.png'),('qamar',92,'s1_qamar.png'),('horizon',95,None),('garden',None,'day2.png')):
    s=f'S_{n}.png'; s=s if os.path.exists(s) else fb
    if s:
        im=Image.open(s).convert('RGB'); im=grade(im,t) if t else im; im.save(f'{O}img/{n}.webp',quality=80,method=6)
os.system(f'du -sh {O}walk {O}img; ls {O}walk | wc -l')
