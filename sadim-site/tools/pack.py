# joins every cut-out into one sheet and writes js/props.js with where each one sits
from PIL import Image; import numpy as np, json, sys
S='/tmp/claude-0/s/394849311271/scratchpad/'; D='/home/user/ifag/sadim-site/'
def trim(m,pad=4):
    a=np.asarray(m)[...,3]>10; ys,xs=np.where(a.any(1))[0],np.where(a.any(0))[0]; return m.crop((max(0,xs[0]-pad),max(0,ys[0]-pad),min(m.width,xs[-1]+pad+1),min(m.height,ys[-1]+pad+1)))
fl=Image.open(S+'sdm/float.png').convert('RGBA'); c=fl.width//4; C={f's{i}':trim(fl.crop((i%4*c,i//4*c,i%4*c+c,i//4*c+c))) for i in range(8)}
for n in ('pile1','pile2'): C[n]=trim(Image.open(S+f'sdm/{n}.png').convert('RGBA'))
def shade(m,lo,g,side):
    a=np.asarray(m).astype(float); c=a[...,:3]/255; h,w=c.shape[:2]; c=np.clip(c,0,1)**g*lo
    if side: y=np.linspace(0,1,h)[:,None,None]; k=np.clip((y-.45)/.55,0,1)*.42; c=c*(1-k)+np.array([.60,.62,.66])*k; x=np.arange(w); a[...,3]*=np.clip(np.minimum(x,w-1-x)/150,0,1)[None]**.8
    a[...,:3]=c*255; return Image.fromarray(a.clip(0,255).astype('uint8'))
for n in list(C): C[n]=shade(C[n],*((1.12,2.1) if n[0]=='s' and n[1].isdigit() or n[0]=='p' else (1.03,1.12)),n.startswith('pile'))
for n in ('bed','rose','spire','mossbed'):
    try: C[n]=trim(Image.open(S+f'sdm/cut_{n}.png').convert('RGBA'))
    except FileNotFoundError: print('missing',n)
MAX=dict(pile1=1150,pile2=1150,bed=1150,mossbed=1150,rose=420,spire=520); W=2048; X=Y=RH=0; R={}; C['rose']=Image.fromarray(np.dstack([np.clip(np.asarray(C['rose'])[...,:3].astype(float).mean(2,keepdims=True)*np.array([1.16,.80,.86])*.78+np.asarray(C['rose'])[...,:3]*np.array([.32,.20,.28]),0,255),np.asarray(C['rose'])[...,3:]]).astype('uint8')); sheet=Image.new('RGBA',(W,4096)); order=sorted(C,key=lambda n:-min(C[n].height,1e9)*min(1,MAX.get(n,430)/max(C[n].size)))
for n in order:
    m=C[n]; k=min(1,MAX.get(n,430)/max(m.size)); m=m.resize((round(m.width*k),round(m.height*k)),3)
    a=np.asarray(m).astype(float); 
    if X+m.width+6>W: X=0; Y+=RH+6; RH=0
    sheet.paste(m,(X,Y)); R[n]=(X,Y,*m.size); X+=m.width+6; RH=max(RH,m.height)
H=Y+RH; H=-(-H//4)*4; sheet=sheet.crop((0,0,W,H)); 
a=np.asarray(sheet).copy(); 
from scipy import ndimage as nd
op=a[...,3]>8; idx=nd.distance_transform_edt(~op,return_distances=False,return_indices=True); near=nd.distance_transform_edt(~op)<8; a[near&~op,:3]=a[idx[0],idx[1]][near&~op,:3]; Image.fromarray(a).save(D+'img/props.webp',quality=84,alpha_quality=88,exact=True,method=6)
# name, world, x, y, size, and extras: z = nearness, base = sits on the bottom edge, rot, b = where it is in the finishes
L=[('s1','slate',.13,.215,.185,dict(z=.9,rot=.2,b=[.278,.19])),('s2','slate',.365,.105,.10,dict(z=.5,rot=-.1,b=[.505,.145])),('s4','slate',.676,.115,.095,dict(z=.5,b=[.845,.125])),('s3','slate',.905,.135,.215,dict(z=1,b=[1.02,.10])),('s0','slate',.752,.295,.285,dict(z=.8,rot=.45,b=[.93,.255])),('s7','slate',.245,.385,.225,dict(z=.9,rot=-.75,b=[.39,.43],front=1)),('s6','slate',.905,.56,.17,dict(z=1.1,rot=.3,b=[.95,.62],front=1)),('s5','slate',.270,.715,.09,dict(z=.7,b=[.462,.745],front=1)),
 ('pile1','slate',.33,1.0,.92,dict(z=1.2,base=.225,front=1,b=[.52,1.0])),('pile2','slate',.985,1.0,.93,dict(z=1.3,base=.262,front=1,b=[1.06,1.0])),
 ('rose','petal',.278,.19,.14,dict(z=.9)),('rose','petal',.395,.345,.10,dict(z=.7,rot=1.4)),('rose','petal',.86,.13,.075,dict(z=.5,rot=2.6)),('rose','petal',.955,.30,.12,dict(z=.9,rot=.7,front=1)),
 ('bed','petal',.50,1.0,1.22,dict(z=1.2,base=.27,front=1)),('bed','petal',1.10,1.0,1.1,dict(z=1.3,base=.25,front=1,flip=1)),
 ('spire','fern',.10,1.0,.46,dict(z=1.2,base=.40,front=1)),('mossbed','fern',.62,1.0,1.25,dict(z=1.1,base=.108,front=1)),('mossbed','fern',1.08,1.0,1.5,dict(z=1.3,base=.128,front=1,flip=1))]
w={'slate':[1,0,0],'petal':[0,1,0],'fern':[0,0,1]}; O=[]; rng=np.random.default_rng(4)
for n,wd,x,y,s,e in L:
    if n not in R: continue
    X,Y,a_,b_=R[n]; r=[X/W,1-(Y+b_)/H,a_/W,b_/H]
    if e.pop('flip',0): r=[r[0]+r[2],r[1],-r[2],r[3]]
    k=max(a_,b_); O.append(dict(n=n,w=w[wd],x=x,y=y,s=round(s*a_/k if not e.get('base') else s,4),h=round(b_/a_,4),a=round(float(rng.random()),3),r=[round(v,5) for v in r],**e))
open(D+'js/props.js','w').write('/* cut-out pictures in img/props.webp and where they sit: x, y on the screen, s = width; written by tools/pack.py */\nexport const SPRITES = '+json.dumps(O,separators=(',',':')).replace('},{','},\n  {')+';\n'); print(W,H,len(O),R)
