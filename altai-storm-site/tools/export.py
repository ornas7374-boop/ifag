import numpy as np,json,base64,os,geo,cv2,shutil
S='/home/user/ifag/altai-storm-site/';D=S+'img/3d/';os.makedirs(D,exist_ok=True)
b=lambda a:base64.b64encode(a.tobytes()).decode()
K=[i for i in range(len(geo.Q)) if i not in geo.GHOST];geo.Q=[geo.Q[i] for i in K];RC=[geo.L[i] for i in K];geo.UV=[geo.UV[i] for i in K]
P=np.array([p for q in geo.Q for p in q[0]]);N=np.repeat([q[1]/np.linalg.norm(q[1]) for q in geo.Q],4,0);L=np.array([u for uv in geo.UV for u in uv])
I=np.repeat([[q[2],q[3],0] for q in geo.Q],4,0).astype(float)
for k,q in enumerate(geo.Q):
    s=q[4]
    if q[3]==geo.LWALL: c=q[0].mean(0);s=np.clip((6.8-c[0])/7.8,0,1)
    I[k*4:k*4+4,2]=np.clip(s,0,1)*255
LM=float(os.environ.get('LM','6'))
ro=json.load(open('rocks.json'));so=json.load(open('sofa.json'))
json.dump({'p':b(np.round(P*1000).astype('<i2')),'n':b(np.round(N*127).astype('i1')),'l':b(np.round(L*65535).astype('<u2')),'i':b(I.astype('u1')),'panes':[[int(a=='x'),c,round(float(u),3),round(float(v),3),round(float(x),3),round(float(y),3),p] for a,c,u,v,x,y,p in geo.PANES],'rocks':ro,'lamp':LM},open(S+'js/house.json','w'),separators=(',',':'))
def lm(n,pre):
    R=np.load(pre+'sky.npy');G=np.load(pre+'lamp.npy') if os.path.exists(pre+'lamp.npy') else R*0;B=np.load(pre+'sun.npy') if os.path.exists(pre+'sun.npy') else R*0;print(n,[np.percentile(x,[50,99,99.9]).round(2) for x in(R,G,B)])
    e=lambda x,m:np.sqrt(np.clip(x/m,0,1));o=np.stack([e(B,1.2),e(G,LM),e(R,2.)],-1)
    o=(o*255).astype(np.uint8)
    if not pre:
        o=o.astype(np.float32)
        for (x,y,w,h,t) in RC:
            a=o[y:y+h,x:x+w]; z=min(w,h)
            if z<7: continue
            g=cv2.medianBlur(a,3) if z>9 else a; sg=min(3.,z/12); g=cv2.GaussianBlur(g,(0,0),sg,borderType=cv2.BORDER_REFLECT); k=1.; o[y:y+h,x:x+w]=g
            o[y-1,x:x+w]=g[0];o[y+h,x:x+w]=g[-1];o[y:y+h,x-1]=g[:,0];o[y:y+h,x+w]=g[:,-1]
        o=o.astype(np.uint8)
    elif 0: o=cv2.fastNlMeansDenoisingColored(o,None,2.2,2.2,3,9) if os.environ.get('DN') else cv2.bilateralFilter(o,5,10,2)
    else: o=cv2.GaussianBlur(o,(0,0),1.1)
    cv2.imwrite(D+n+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,92])
lm('light-house','');lm('light-ground','g')
for a,c in(('sky.webp','sky'),('mask.webp','mask'),('tex-c.webp','tex-c'),('tex-n.webp','tex-n'),('flora.webp','flora')): shutil.copy(a,D+c+'.webp')
for a,c in(('far','land'),('letters','letters')): shutil.copy('/home/user/ifag/altai3d-site/img/'+a+'.webp',D+c+'.webp')
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'KB',os.path.getsize(S+'js/house.json')//1024)
