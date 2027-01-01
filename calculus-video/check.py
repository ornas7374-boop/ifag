"""Checks every derivative line of part1.txt and part2.txt numerically."""
from mathtex import *
XS=[mp.mpf(k) for k in('0.31','0.17','0.62','1.37','2.2','3.3','0.55','-0.45')]
import sys
E={};cur=None
for l in open('part1.txt').read().split('\n')+open('part2.txt').read().split('\n'):
    if l[:1]=='@': n,r=l[1:].split(' ',1); cur=E[int(n)]={'q':r.split('|',1)[1].strip(),'L':[]}
    elif l[:2]=='- ' and '::' in l: cur['L'].append(l.split('::',1)[1].strip())
    elif l[:2]=='= ': cur['L'].append(l[2:])
print('questions',len(E),'missing',set(range(1,153))-set(E)); bad=tot=done=0
for n,e in E.items():
    if e['q'][0]!='?': continue
    pq=parts(e['q'][1:].split(';;')[0]); F=lambda x,t=pq[1]: ev(t,{'x':x})
    ck=0; defs={}
    for l in e['L']:
        for seg in re.split(r',\\ |,\\quad|,\\qquad|\\ \\Rightarrow\\ ',l):
            ps=parts(seg.strip().rstrip(',')); h=ps[0].replace(' ','').replace('f(x)','y').replace("f'(x)","y'")
            if len(ps)<2 or h not in("y","y'",'\\lny',"\\frac{y'}{y}",'u','v','g','N',"u'","v'","g'","N'",'u^{2}'): continue
            if h in 'uvgN': defs[h]=ps[1]
            ok=0
            for x in XS:
                try:
                    f=F(x)
                    if abs(mp.im(f))>1e-15: continue
                    d=mp.diff(F,x)
                    env={'x':x,'y':f,"y'":d}
                    for k,t in defs.items(): env[k]=ev(t,{'x':x}); env[k+"'"]=mp.diff(lambda z:ev(t,{'x':z}),x)
                    T={'y':f,"y'":d,'\\lny':mp.log(f) if f else 0,"\\frac{y'}{y}":d/f,'u^{2}':env.get('u',0)**2}
                    T.update({k:v for k,v in env.items() if k!='x'})
                    if abs(mp.im(d))>1e-10 or mp.isnan(d) or mp.isinf(d): continue
                    vs=[ev(p,env) for p in ps[1:]]
                except (ZeroDivisionError,ValueError): continue
                ok+=1
                for p,v in zip(ps[1:],vs):
                    if abs(v-T[h])>1e-9*(1+abs(T[h])): bad+=1; print('BAD',n,h,p,mp.nstr(v,8),mp.nstr(T[h],8)); 
            tot+=1; ck+=1
            if ok<2: print('few points',n,h,ok)
    if not ck: print('unchecked',n)
    done+=1
print('checked',done,'lines',tot,'bad',bad)
