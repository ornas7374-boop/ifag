import sys,time,os; __file__=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(sys.argv[0])),'house.py')
exec(open(__file__).read().split("if __name__=='__main__'")[0])
import json
# frames evenly spaced along the walk, with a slow start outside
N=240; T=[22+73*i/4000 for i in range(4001)]; d=[0]
for a,b in zip(T,T[1:]): d.append(d[-1]+abs(at(b,1)-at(a,1))+ (b-a)*.10)
fr=[]; k=0
for i in range(N):
    q=d[-1]*i/(N-1)
    while k<4000 and d[k]<q: k+=1
    fr.append(round(T[k],3))
json.dump(fr,open(D+'/frames.json','w'))
if len(sys.argv)>1: order=[int(x) for x in sys.argv[1].split(',')]
else: order=list(range(0,N,8))+list(range(4,N,8))+list(range(2,N,4))+list(range(1,N,2))
os.makedirs(D+'/seq',exist_ok=True)
for i in order:
    p=f'{D}/seq/{i:03d}.png'
    if os.path.exists(p): continue
    pose(fr[i]); a=time.time(); shot(p,1200,750,7); print('T',i,fr[i],round(time.time()-a,1),flush=True)
