import cv2,numpy as np
O='/home/user/ifag/fennhus-site/img/'; m=np.load('s/ink.npy'); m=cv2.resize(m,(1440,900),interpolation=cv2.INTER_AREA); st=np.clip(m*1.4,0,1); st=np.where(m>.55,st,st*.62)
bl=cv2.GaussianBlur(st,(0,0),4)*.75+cv2.GaussianBlur(st,(0,0),18)*.65; h=cv2.erode(cv2.dilate((m>.2).astype(np.float32),np.ones((25,25))),np.ones((25,25))); h=cv2.GaussianBlur(h,(0,0),6); y=np.linspace(0,1,900)[:,None]; pool=np.exp(-((y-.80)/.06)**2)*np.exp(-((np.linspace(0,1,1440)[None]-.5)/.42)**6)
rgb=np.clip(st[...,None]*np.array([1.,.93,.80])+bl[...,None]*np.array([.85,.38,.13])+h[...,None]*np.array([.24,.115,.04])*(.4+.8*y[...,None])+pool[...,None]*np.array([.30,.12,.04]),0,1); cv2.imwrite(O+'ink.webp',(rgb*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
