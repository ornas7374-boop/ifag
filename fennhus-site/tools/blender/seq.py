import sys; exec(open('/tmp/claude-0/s/394849311271/scratchpad/hs/house.py').read()); import numpy as np
os.makedirs(HS+'/seq',exist_ok=True)
T=[3.0]+[3.3+i/12 for i in range(74)]+[9.5+i/10 for i in range(56)]+[15.08+i/14 for i in range(25)]
import json; json.dump([round(t,3) for t in T],open(HS+'/times.json','w'))
od=sorted(range(len(T)),key=lambda i:int(f'{i:08b}'[::-1],2))
for i in od:
    p=f'{HS}/seq/{i:03d}.png'
    if os.path.exists(p): continue
    at(T[i]); shot(p,1440,900,20)
