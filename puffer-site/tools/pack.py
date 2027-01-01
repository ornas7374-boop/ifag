import numpy as np,json,base64,sys
Z=np.load('jacket.npz'); H=[];B=[]; off=0
for k in Z.files:
    n,p,per=k.split('|'); X=Z[k]; a,b,_=X.shape; q=np.round(X/6*32767).clip(-32767,32767).astype('<i2'); H.append([n,int(p),int(per),a,b]); B.append(q.tobytes())
json.dump({'scale':6,'panels':H,'data':base64.b64encode(b''.join(B)).decode()},open(sys.argv[1],'w'),separators=(',',':'))
