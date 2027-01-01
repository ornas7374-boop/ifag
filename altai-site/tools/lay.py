# masks (SlimSAM) for the layers and a depth map (Depth Anything V2 small) for every photo
import onnxruntime as ort,cv2,numpy as np,sys,os
o=ort.SessionOptions(); o.intra_op_num_threads=2
E=ort.InferenceSession('m/sam_enc.onnx',o); D=ort.InferenceSession('m/sam_dec.onnx',o); Z=ort.InferenceSession('m/depth.onnx',o)
M,SD=np.array([.485,.456,.406]),np.array([.229,.224,.225])
def emb(im):
    h,w=im.shape[:2]; k=1024/max(h,w); r=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_CUBIC)[:,:,::-1]/255.; x=np.zeros((1024,1024,3)); x[:r.shape[0],:r.shape[1]]=(r-M)/SD
    e=E.run(None,{E.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)}); return dict(zip([i.name for i in E.get_outputs()],e)),k,(h,w)
def seg(e,pts,lab):
    f,k,(h,w)=e; g=dict(f); g['input_points']=(np.array(pts,np.float32)*k)[None,None]; g['input_labels']=np.array(lab,np.int64)[None,None]; r=dict(zip([i.name for i in D.get_outputs()],D.run(None,{i.name:g[i.name] for i in D.get_inputs()})))
    i=r['iou_scores'][0,0].argmax(); m=r['pred_masks'][0,0,i]; m=cv2.resize(m,(1024,1024),interpolation=cv2.INTER_CUBIC)[:round(h*k),:round(w*k)]; print(r['iou_scores'][0,0].round(2)); return cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC)
def depth(im):
    h,w=im.shape[:2]; H=round(518/14)*14; W=round(H*w/h/14)*14; x=((cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC)[:,:,::-1]/255.-M)/SD).transpose(2,0,1)[None].astype(np.float32)
    d=Z.run(None,{Z.get_inputs()[0].name:x})[0].squeeze(); d=(d-d.min())/(d.max()-d.min()); return cv2.resize(d,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
if __name__=='__main__':
    src=cv2.imread('src.png')
    for n,(a,b,c,d) in {'h2':(318,782,575,988),'t1':(625,917,751,1061),'t2':(759,917,885,1061),'t3':(893,859,1019,1003),'t4':(1027,917,1153,1061),'c1':(47,1288,173,1382),'c2':(181,1195,374,1382),'c3':(449,1195,575,1289),'pk':(903,1122,1020,1295),'v2':(227,938,305,988),'r1':(246,1508,309,1571),'r2':(313,1580,376,1643),'r3':(246,1650,309,1713),'o8':(217,1863,405,2051)}.items(): cv2.imwrite(f'w/{n}.png',src[b:d,a:c])
    for n in 'hero_t s5 s7 s9 h2 t1 t2 t3 t4 c1 c2 c3 pk o8'.split(): cv2.imwrite(f'w/{n}_d.png',(depth(cv2.imread(f'w/{n}.png'))*65535).astype(np.uint16))
    im=cv2.imread('w/hero_t.png'); e=emb(im); H={'house':([(250,300),(480,290),(150,300),(470,430)],[1,1,1,1]),'hill':([(200,520),(520,560),(700,480),(30,380),(1000,600),(1000,200),(1000,340)],[1,1,1,1,1,0,0]),'ridge':([(1050,330),(950,300),(1100,400),(700,60),(950,560)],[1,1,1,0,0])}
    for n,(p,l) in H.items(): cv2.imwrite(f'w/m_{n}.png',(1/(1+np.exp(-seg(e,p,l)*2))*255).astype(np.uint8))
    im=cv2.imread('w/s5.png'); e=emb(im); cv2.imwrite('w/m_cliff.png',(1/(1+np.exp(-seg(e,[(90,60),(110,200),(30,200),(300,60),(450,100)],[1,1,1,0,0])*2))*255).astype(np.uint8))
    im=cv2.imread('w/s9.png'); e=emb(im); cv2.imwrite('w/m_s9.png',(1/(1+np.exp(-seg(e,[(80,80),(120,160),(200,250),(330,215),(250,100),(420,60),(450,200)],[1,1,1,1,1,0,0])*2))*255).astype(np.uint8))
