"""Tiny LaTeX evaluator (mpmath) for the formulas in part1.txt and part2.txt."""
import re, mpmath as mp
mp.mp.dps=30
FN={'sin':mp.sin,'cos':mp.cos,'tan':mp.tan,'sec':mp.sec,'csc':mp.csc,'cot':mp.cot,'arcsin':mp.asin,'arccos':mp.acos,'arctan':mp.atan,'arcsec':mp.asec,'ln':mp.log,
'sinh':mp.sinh,'cosh':mp.cosh,'tanh':mp.tanh,'sech':mp.sech,'csch':mp.csch,'coth':mp.coth,'arsinh':mp.asinh,'arcosh':mp.acosh,'artanh':mp.atanh,'arcoth':mp.acoth,'arsech':mp.asech,'arcsch':mp.acsch}
def tok(s):
    s=re.sub(r'\\operatorname\{(\w+)\}',r'\\\1 ',s); s=re.sub(r'\\left|\\right|\\[,;! ]|\\q?quad','',s).replace('\\big','')
    return re.findall(r"\\[a-zA-Z]+|\d+|[A-Za-z]'*|[-+*/^_(){}\[\]]",s)
class P:
    def __init__(s,t,env): s.t=tok(t); s.i=0; s.e=env
    def pk(s): return s.t[s.i] if s.i<len(s.t) else None
    def nx(s): s.i+=1; return s.t[s.i-1]
    def ex(s,c): x=s.nx(); assert x==c,(x,c,s.t)
    def sum(s):
        neg=1
        if s.pk() in('-','+'): neg=-1 if s.nx()=='-' else 1
        v=neg*s.prod()
        while s.pk() in('+','-'):
            o=s.nx(); w=s.prod(); v=v+w if o=='+' else v-w
        return v
    def prod(s,arg=False):
        v=None
        while True:
            c=s.pk()
            if c is None or c in ('+','-',')','}',']','\\rvert'): break
            if c=='\\cdot':
                if arg: break
                s.nx(); 
                continue
            if c=='/': s.nx(); v=v/s.pw(); continue
            if arg and c[0]=='\\' and (c[1:] in FN or c=='\\log'): break
            w=s.pw(); v=w if v is None else v*w
            if arg and s.pk() in('(','['): break
        assert v is not None,(s.t,s.i); return v
    def grp(s):
        if s.pk()=='{': s.nx(); v=s.sum(); s.ex('}'); return v
        c=s.t[s.i]
        if c.isdigit() and len(c)>1: s.t[s.i]=c[1:]; return mp.mpf(c[0])
        return s.atom()
    def pw(s):
        b=s.atom()
        if s.pk()=='^': s.nx(); b=mp.power(b,s.grp())
        return b
    def atom(s):
        c=s.nx()
        if c.isdigit(): return mp.mpf(c)
        if c in '([': v=s.sum(); s.nx(); return v
        if c=='\\lvert': v=s.sum(); s.ex('\\rvert'); return abs(v)
        if c=='\\frac': a=s.grp(); return a/s.grp()
        if c=='\\sqrt': return mp.sqrt(s.grp())
        if c=='\\pi': return mp.pi
        if c=='\\log': s.ex('_'); b=s.grp(); return mp.log(s.arg())/mp.log(b)
        if c[0]=='\\':
            f=FN[c[1:]]; n=1
            if s.pk()=='^': s.nx(); n=s.grp()
            return f(s.arg())**n
        if c=='e': return mp.e
        return s.e[c]
    def arg(s):
        if s.pk() in('(',): return s.atom()
        return s.prod(True)
def ev(t,env):
    p=P(t,env); v=p.sum(); assert p.i==len(p.t),(t,p.t[p.i:]); return v
def parts(l):
    d=0;o=[''];
    for ch in l:
        d+=ch in '{(['; d-=ch in '})]'
        if ch=='=' and d==0:o.append('')
        else:o[-1]+=ch
    return [x.strip() for x in o]
