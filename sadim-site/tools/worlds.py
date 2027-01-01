from PIL import Image; import numpy as np,json
from scipy import ndimage as nd
a=np.asarray(Image.open('out/slate2.png').convert('L')).astype(float)/255; H,W=a.shape; y,x=np.mgrid[0:H,0:W]; y=y/H; x=x/W
def noise(s,seed,o=4):
    r=np.random.default_rng(seed); t=np.zeros((H,W)); amp=1; tot=0
    for k in range(o): n=r.random((max(2,int(s*2**k*H/W)),max(2,int(s*2**k)))); t+=amp*np.asarray(Image.fromarray((n*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)/255; tot+=amp; amp*=.55
    return t/tot
# sky = dark connected region touching the top middle
lab,_=nd.label(nd.gaussian_filter(a,1.5)<.075); sky=lab==lab[20,W//2]; sky=nd.binary_fill_holes(sky); 
skyS=nd.gaussian_filter(sky.astype(float),1.2); yc=np.clip((y-.40)/.22,0,1); skyS=np.maximum(skyS,(np.abs(x-.52)<.05)*(1-yc)*(a<.3))
tx_=nd.gaussian_filter(np.hypot(nd.sobel(a,0),nd.sobel(a,1)),5); flat=np.clip((.075-tx_)/.035,0,1)*np.clip((.22-np.abs(x-.50))/.05,0,1)*np.clip((a<.42)*1.,0,1); skyS=np.maximum(skyS,nd.gaussian_filter(flat,3)); sky=skyS>.5; dist=nd.distance_transform_edt(~sky)
fog=np.clip((y-.50+(noise(5,2)-.5)*.25)/.30,0,1)**1.2
C=lambda c:np.array(c)[None,None]; g=a[...,None]
def comp(sk0,sk1,rock,fogc): 
    s=C(sk0)*(1-y[...,None])+C(sk1)*y[...,None]; return s,rock,fogc
def save(s,c,fc,n):
    im=c*(1-skyS[...,None])+s*skyS[...,None]; f=fog[...,None]; im=im*(1-f)+C(fc)*(.80+.4*g)*f; Image.fromarray((im.clip(0,1)*255).astype('uint8')).save(n)
sky2=lambda c0,c1:C(c0)*np.clip(1-y*1.5,0,1)[...,None]+C(c1)*np.clip(y*1.5,0,1)[...,None]
# rose
c=C((1.02,.56,.50))*np.clip(g*1.25,0,1)**.95; n=noise(70,5,3); big=noise(9,11,3); m=np.clip((big-.50)*9+np.exp(-dist/26)*1.5,0,1)*np.clip((n-.40)*7,0,1)*(y<.74); c=c*(1-m[...,None])+C((1.0,.66,.70))*(.55+.75*n[...,None])*m[...,None]; s=sky2((.33,.07,.21),(.95,.42,.46)); 
# boughs of blossom reaching over the sky
for cx,cy,rx,ry in ((.24,.33,.11,.075),(.33,.45,.09,.055),(.19,.16,.08,.05),(.79,.33,.10,.065),(.71,.47,.09,.05)):
    q=((x-cx)/rx)**2+((y-cy)/ry)**2; b=np.clip((1.1-q)*1.5,0,1)*np.clip((n-.45)*8,0,1); b=b[...,None]; c=c*(1-b)+C((1.0,.64,.69))*(.5+.8*n[...,None])*b; s=s*(1-b)+C((1.0,.64,.69))*(.5+.8*n[...,None])*b
save(s,c,(1.0,.60,.62),'i3_petal.png')
c=C((.93,.94,.90))*np.clip(g*1.7+.10,0,1)**.85; up=np.clip(-(nd.sobel(nd.gaussian_filter(a,2.5),0))*-3.5,0,1); m=np.clip((big-.52)*6+np.exp(-dist/20)*1.2+up*.8,0,1)*np.clip((noise(40,6,3)-.36)*6,0,1); m=m[...,None]; c=c*(1-m)+C((.62,.80,.06))*(.35+1.1*g**.7)*m
save(sky2((.84,.87,.89),(.93,.95,.96)),c,(.96,.98,.98),'i3_fern.png')
s=Image.new('RGB',(1830,580)); [s.paste(Image.open(f'i3_{n}.png').resize((912,576)),(i*916,0)) for i,n in enumerate(('petal','fern'))]; s.save('w.jpg',quality=88)
q=", photographic detail, sharp focus, 8k"
json.dump([dict(name='petal3',init='i3_petal.png',seed=7,start=2,w=1216,h=768,prompt="rose stone cliffs on both sides rising out of pink fog, thick blooming cherry blossom branches growing over the cliffs, dark twisted boughs, dusky magenta sky, rose mist, soft light"+q),
 dict(name='fern3',init='i3_fern.png',seed=7,start=2,w=1216,h=768,prompt="pale limestone cliffs on both sides rising out of white fog, ledges and tops covered with vivid lime green moss, craggy vertical rock, pale white sky, rolling white mist, bright daylight"+q),
 dict(name='bed',seed=4,w=1216,h=640,prompt="low bank of big hibiscus and cosmos flowers, white and blush pink with a few magenta, many large open blossoms seen from the front, bottom of frame, isolated on plain solid black background, studio photo, soft light"+q),
 dict(name='rose',seed=2,w=768,h=768,prompt="one single blush pink garden rose flower head, no stem, no leaves, floating, centered, isolated on plain solid black background, studio photo, soft light"+q),
 dict(name='spire',seed=5,w=768,h=1024,prompt="one tall pointed rock spire covered in bright lime green moss, whole rock visible, centered, isolated on plain solid white background, daylight photo"+q),
 dict(name='mossbed',seed=6,w=1216,h=640,prompt="row of rounded boulders covered in bright lime green moss with small grass, seen from the front, bottom of frame, isolated on plain solid white background, daylight photo"+q)],open('j3.json','w'))
