"""Second pass: every equality A=B in every step, wherever both sides can be evaluated, incl. (expr)'=... ; prints what it could not read."""
from mathtex import *
import re, sys
XS=[mp.mpf(k) for k in('0.31','0.17','0.62','1.37','2.2')]; cur=None; ok=bad=0; skip=[]
SKIPV={'a','n','A','k','a^'}
def val(t,x,F,defs):
    m=re.fullmatch(r"\((.*)\)'",t.strip())
    env={'x':x}
    if F: env['y']=F(x); env["y'"]=mp.diff(F,x)
    for k,d in defs.items(): env[k]=ev(d,{'x':x}); env[k+"'"]=mp.diff(lambda z:ev(d,{'x':z}),x)
    if m: return mp.diff(lambda z:ev(m[1],{'x':z}),x)
    return ev(t,env)
for l in (open('part1.txt').read()+'\n'+open('part2.txt').read()).split('\n'):
    if l[:1]=='@':
        n=int(l[1:].split(' ',1)[0]); b=l.split('|',1)[1].strip(); defs={}; F=None; prev=None
        if b[0]=='?': t=parts(b[1:].split(';;')[0])[1]; F=lambda z,t=t: ev(t,{'x':z})
    elif l[:2]=='- ' and '::' in l or l[:2]=='= ':
        m=l.split('::',1)[1].strip() if '::' in l else l[2:]
        for seg in re.split(r',\\ |,\\quad|,\\qquad|\\ \\Rightarrow\\ |\\Rightarrow',m):
            ps=[p.strip().rstrip(',') for p in parts(seg.strip().rstrip(','))]; h=ps[0].replace(' ','')
            if len(ps)<2: skip.append((n,seg)); continue
            if h in 'uvgN' and len(h)==1: defs[h]=ps[1]
            good=0
            for x in XS:
                vs=[]
                for p in ps:
                    try: vs.append((p,val(p,x,F,defs)))
                    except Exception: pass
                if len(vs)>1:
                    good+=1
                    for p,v in vs[1:]:
                        if not (mp.isnan(v) or mp.isnan(vs[0][1]) or mp.isinf(v)) and abs(v-vs[0][1])>1e-8*(1+abs(v)): bad+=1; print('BAD',n,'|',vs[0][0],'|',p,mp.nstr(vs[0][1],6),mp.nstr(v,6)); break
            ok+=good>0
            if not good: skip.append((n,seg))
print('equalities ok',ok,'bad',bad,'not machine-read',len(skip))
if '-v' in sys.argv:
    for s in skip: print(*s)
