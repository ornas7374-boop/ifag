import cv2,numpy as np,json,os,sys
S='/tmp/claude-0/s/394849311271/scratchpad/hs/'; OUT='/home/user/ifag/fennhus-site/'
yy=np.linspace(0,1,900)[:,None,None].astype(np.float32); xx=np.linspace(-1,1,1440)[None,:,None].astype(np.float32)
def ss(a,b,x): k=np.clip((x-a)/(b-a),0,1); return k*k*(3-2*k)
def grade(im,t):
    m=im.astype(np.float32)/255; g=ss(11.0,14.6,t); near=ss(15.2,16.6,t)
    L=m.mean(2,keepdims=True)
    m=np.clip(m,0,1); m=m+ (m*m*(3-2*m)-m)*.55                       # contrast
    L=m.mean(2,keepdims=True); q=m.max(2,keepdims=True)-m.min(2,keepdims=True); warm=np.clip((m[...,2:]-m[...,:1])*1.6,0,1); m=L+(m-L)*(1.20-.42*warm*ss(.2,.7,q)-.30*g*(1-ss(.10,.26,q))*ss(.45,.7,L))   # colour: greens up, timber held, white siding kept white
    m*=1.05
    # sky: blue-grey at the top, pale at the trees, turning cream late in the day (only bright, neutral pixels)
    sat=m.max(2,keepdims=True)-m.min(2,keepdims=True); sky=ss(.66,.82,L)*(1-ss(.10,.22,sat))*(1-ss(.42,.60,yy))*(1-near)*ss(.62,.25,yy)
    sky=cv2.GaussianBlur(sky[...,0],(0,0),1.2)[...,None]
    top=(1-g)*np.array([.80,.66,.55])+g*np.array([.66,.68,.70]); low=(1-g)*np.array([1.0,.97,.93])+g*np.array([.80,.94,1.0]); c=top+(low-top)*ss(0,.34,yy); m=m*(1-sky*.9)+(c*np.clip(L*1.08,0,1.02))*sky*.9
    m*=np.array([.965,1.0,1.02])*(1-g)+np.array([.93,.995,1.045])*g
    return (np.clip(m,0,1)*255).astype(np.uint8)
if __name__=='__main__':
    T=json.load(open(S+'times.json')); os.makedirs(OUT+'film',exist_ok=True)
    for i,t in enumerate(T):
        p=f'{S}seq/{i:03d}.png'; o=f'{OUT}film/{i:03d}.webp'
        if os.path.exists(p) and (not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(p) or 'all' in sys.argv):
            m=cv2.imread(p)
            if m is not None: cv2.imwrite(o,grade(m,t),[cv2.IMWRITE_WEBP_QUALITY,78])
    open(OUT+'js/frames.js','w').write('// Film time, in seconds, of every rendered frame.\nexport const FRAMES = '+json.dumps(T)+';\n')
    print(len(os.listdir(OUT+'film')))
