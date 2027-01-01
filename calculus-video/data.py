"""part1.txt + part2.txt -> data.js: the lesson text and a sampled drawing for every question. Run: python3 data.py"""
import json, re, math
from mathtex import *
mp.mp.dps = 16
S = []; s = q = None
for l in open('part1.txt').read().split('\n') + open('part2.txt').read().split('\n'):
    r = l[2:]
    if l[:2] == 'S ': a = [x.strip() for x in r.split('|')]; s = dict(n=a[0], en=a[1], ar=a[2], C=[], T=[], R=[], K=[], M=[], Q=[]); S.append(s)
    elif l[:2] in ('C ', 'R ', 'K ', 'M '): s[l[0]].append(r)
    elif l[:2] == 'T ': s['T'] = [[y.strip() for y in x.split('=')] for x in r.split('|')]
    elif l[:1] == '@':
        n, rest = l[1:].split(' ', 1); tag, body = rest.split('|', 1); body = body.strip(); q = dict(n=int(n), tag=tag.strip(), L=[])
        if body[0] == '?': f, _, c = body[1:].partition(';;'); q.update(f=f.strip(), c=c.strip(), ar='أوجد مشتقة الدالة')
        else: en, ar = body.split('||'); q.update(en=en.strip(), ar=ar.strip())
        s['Q'].append(q)
    elif l[:2] == '- ': a, _, m = r.partition(' :: '); q['L'].append([a, m])
    elif l[:2] == '* ': q['I'] = r
    elif l[:2] == '~ ': q['P'] = r
    elif l[:2] == '= ': q['A'] = r
    elif l[:2] == '! ': q['W'] = r

def num(g, x):
    try: v = g(mp.mpf(x))
    except Exception: return None
    if abs(mp.im(v)) > 1e-9: return None
    v = float(mp.re(v)); return v if math.isfinite(v) and abs(v) < 1e6 else None
def jumps(g, a, b, p, v):  # does the step from p to v survive halving the interval?
    d = abs(v - p)
    if d < .25: return False
    for _ in range(14):
        m = (a + b) / 2; w = num(g, m)
        if w is None: return True
        if abs(w - p) > abs(v - w): b, v = m, w
        else: a, p = m, w
    return abs(v - p) > .4 * d
def curve(g, a, b, n=260):  # list of segments [[x,y],..], broken at gaps and jumps
    out = [[]]; p = None
    for i in range(n + 1):
        x = a + (b - a) * (i + .137) / (n + .3); v = num(g, x)
        if v is None or (p is not None and jumps(g, x0, x, p, v)): out.append([])
        if v is not None: out[-1].append([round(x, 4), round(max(-1e5, min(1e5, v)), 4)])
        p = v; x0 = x
    return [k for k in out if len(k) > 1]
def tex(t): return lambda x: ev(t, {'x': x})
def window(g, tag=''):
    ok = [x / 20 for x in range(-80, 81) if num(g, x / 20 + .003) is not None]; lo, hi = min(ok), max(ok); full = lo <= -3 and hi >= 3
    if full:
        for w in (3, 2, 1.5, 1.2, 1): 
            m = sorted(abs(num(g, w * k / 20 + .003) or 0) for k in range(-20, 21))
            if m[36] < 9: break
        return -w, w
    if lo > -3 and hi < 3: p = .12 * (hi - lo) + .05; return lo - p, hi + p
    if lo > -3: return min(lo - .5, 0 if lo > .9 else lo - .5), min(4, lo + 4.2)
    return -3, 3
def yr(cs, main):  # vertical range: the function fully, the derivative as far as it helps
    v = sorted(y for c in cs[:1] for sg in c for _, y in sg); w = sorted(y for c in cs[1:] for sg in c for _, y in sg)
    a, b = v[int(.06 * len(v))], v[int(.94 * len(v)) - 1]
    if w: a = min(a, w[int(.2 * len(w))]); b = max(b, w[int(.8 * len(w)) - 1])
    a, b = min(a, 0), max(b, 0); d = max(b - a, 1.2); return round(a - .16 * d, 3), round(b + .2 * d, 3)
def plot(g, win=None, dg=True, labels=("f", "f′"), y=None, **k):
    a, b = win or window(g); cs = [curve(g, a, b)]
    if dg: cs.append(curve(lambda x: mp.diff(g, x), a, b))
    return dict(v='plot', x=[a, b], y=y or yr(cs, 0), c=cs, l=list(labels), **k)
def poly(pts, win, y, **k): return dict(v='curve', x=win, y=y, c=[[[round(float(a), 4), round(float(b), 4)] for a, b in p] for p in pts], **k)

sq = lambda x: x * x; inv = lambda x: 1 / x; rt = mp.sqrt; L2 = float(mp.log(2)); PI = math.pi
sec = lambda g, a, win, y, h, lab: dict(v='secant', x=win, y=y, c=[curve(g, *win)], a=a, h=h, fa=float(g(mp.mpf(a))), h0=[[t / 60 * h, float(g(mp.mpf(a) + mp.mpf(t) / 60 * h))] for t in range(1, 61)], s=float(mp.diff(g, a)), l=[lab])
pt = lambda g, x, win, y, lab: dict(v='plot', x=win, y=y, c=[curve(g, *win)], l=[lab], dot=[x, float(mp.re(g(mp.mpf(x))))])
fol = [(6 * t / (1 + t**3), 6 * t * t / (1 + t**3)) for t in [math.tan(a) for a in [k / 200 * (PI / 2) for k in range(1, 200)]]]
circ = [(5 * math.cos(a), 5 * math.sin(a)) for a in [PI - .004 - k / 120 * (PI - .008) for k in range(121)]]; circ2 = [(x, -y) for x, y in circ]
ell = [(3 * math.cos(a), 2 * math.sin(a)) for a in [PI - .004 - k / 120 * (PI - .008) for k in range(121)]]
rng = lambda a, b, n=120: [a + (b - a) * k / n for k in range(n + 1)]
SP = {
 1: sec(sq, 2, [-1, 4.4], [-2, 14], 1.7, 'x²'), 2: sec(inv, 1, [0.05, 4], [-.5, 3.4], 2, '1/x'), 3: sec(rt, 4, [-.4, 9], [-.5, 3.6], 4, '√x'), 4: sec(sq, -1, [-3, 3], [-2, 7], 2.6, 'x²'),
 8: sec(sq, 1, [-3, 3], [-2, 7], 1.5, 'x²'), 9: sec(inv, .8, [0.05, 4], [-.5, 3.4], 2, '1/x'), 10: sec(rt, 1.5, [-.4, 6], [-.5, 3], 3, '√x'),
 5: dict(v='corner', x=[-3, 3], y=[-.8, 3.2], at=0), 7: dict(v='corner', x=[-2, 4], y=[-.8, 3.2], at=1), 6: dict(v='jump', x=[-3, 3], y=[-2.6, 6]),
 11: dict(v='multi', x=[-2, 2], y=[-7, 8.5], c=[curve(g, -2, 2) for g in (lambda x: x**3, lambda x: 3 * x * x, lambda x: 6 * x, lambda x: mp.mpf(6))], l=["f", "f′", "f″", "f‴"]),
 12: dict(v='multi', x=[-2, 3.4], y=[-20, 40], c=[curve(g, -2, 3.4) for g in (lambda x: x**4, lambda x: 4 * x**3, lambda x: 12 * x * x, lambda x: 24 * x, lambda x: mp.mpf(24))], l=["f", "f′", "f″", "f‴", "f⁽⁴⁾"]),
 13: dict(v='multi', x=[-1.7, 1.7], y=[-22, 26], c=[curve(g, -1.7, 1.7) for g in (lambda x: x**5, lambda x: 5 * x**4, lambda x: 20 * x**3, lambda x: 60 * x * x)], l=["f", "f′", "f″", "f‴"]),
 105: dict(v='multi', x=[-2, 2], y=[-2.6, 3.6], c=[curve(g, -2, 2) for g in (mp.sinh, mp.cosh, mp.tanh)], l=['sinh', 'cosh', 'tanh']),
 108: dict(v='multi', x=[-2, 2], y=[-3.4, 4], c=[curve(g, -2, 2) for g in (mp.sinh, mp.cosh)], l=['sinh', 'cosh']),
 110: dict(v='multi', x=[-2, 2], y=[-1, 9], c=[curve(g, -2, 2) for g in (lambda x: mp.cosh(x)**2, lambda x: mp.sinh(x)**2, lambda x: mp.mpf(1))], l=['cosh²', 'sinh²', '= 1']),
 111: dict(v='multi', x=[-3, 3], y=[-.3, 1.4], c=[curve(g, -3, 3) for g in (lambda x: mp.tanh(x)**2, lambda x: mp.sech(x)**2)], l=['tanh²', 'sech²']),
 112: dict(v='multi', x=[-3, 3], y=[-.6, 6], c=[curve(g, -3, 3) for g in (lambda x: mp.coth(x)**2, lambda x: mp.csch(x)**2, lambda x: mp.mpf(1))], l=['coth²', 'csch²', '= 1']),
 113: plot(mp.sech, (-3, 3), False, ('sech',)),
 106: pt(mp.sinh, L2, [-2, 2], [-3, 3.4], 'sinh'), 107: pt(mp.cosh, L2, [-2, 2], [-.6, 4], 'cosh'), 109: pt(mp.tanh, L2, [-3, 3], [-1.4, 1.5], 'tanh'), 114: pt(mp.csch, L2, [-3, 3], [-4, 4.6], 'csch'),
 132: pt(mp.asinh, 0, [-3, 3], [-2.2, 2.4], 'arsinh'), 133: pt(mp.acosh, 1, [-.5, 5], [-.6, 2.8], 'arcosh'), 134: pt(mp.atanh, .5, [-1.2, 1.2], [-2, 2.2], 'artanh'), 135: pt(mp.acoth, 2, [-4, 4], [-2.4, 2.6], 'arcoth'), 136: pt(mp.acsch, 1, [-3, 3], [-3, 3.2], 'arcsch'),
 143: poly([circ, circ2], [-13.6, 13.6], [-6, 6], tang=0), 148: poly([circ, circ2], [-13.6, 13.6], [-6, 6], tang=0),
 144: poly([fol, [(t, -t - 2) for t in ()]][:1], [-4, 7.8], [-1, 4.2], tang=0, half=1), 151: poly([fol], [-4, 7.8], [-1, 4.2], at=[3, 3, -1]),
 145: poly([[(x, math.sqrt(x**3 / (x + 1))) for x in rng(.02, 4)], [(x, -math.sqrt(x**3 / (x + 1))) for x in rng(.02, 4)]], [-2, 5], [-4, 4.4], tang=0),
 146: poly([[(x, (-x * x + math.sqrt(x**4 + 24 * x)) / (2 * x)) for x in rng(.25, 6)]], [-1, 6.5], [-.8, 5], tang=0),
 147: poly([[(x, x / (x - 1)) for x in rng(1.12, 6)], [(x, x / (x - 1)) for x in rng(-4, .8)]], [-4, 6], [-4, 6.4], tang=0),
 149: poly([ell, [(x, -y) for x, y in ell]], [-6.2, 6.2], [-2.6, 2.8], at=[3 / 2**.5, 2**.5, -2 / 3]),
 150: poly([[(x, math.sqrt(x**3 + x)) for x in [k * k / 100 * 2.4 / 100 for k in range(101)]], [(x, -math.sqrt(x**3 + x)) for x in [k * k / 100 * 2.4 / 100 for k in range(101)]]], [-1.6, 3.4], [-3.6, 4], at=[1, 2**.5, 2**.5]),
}
YR = {14: (-6, 6), 17: (-14, 10), 24: (-8, 40), 28: (-20, 24), 30: (-6, 6), 34: (-22, 22), 35: (-14, 14), 36: (-12, 20), 42: (-14, 20), 79: (-6, 8), 81: (-1, 9), 85: (-1.2, 1.6), 93: (-120, 260), 94: (-.2, .7), 95: (-800, 1300), 98: (-1, 9), 101: (-3, 12), 103: (-3, 12), 104: (-5, 14)}
TR = {**{k: (-5, 5) for k in range(37, 53)}, 65: (-5, 5), 63: (-3, 3), 64: (-.7, 2.2), 68: (-4, 4), 53: None, 78: (-4, 4), 92: (0, PI), 102: (0, PI), 97: (.02, 6), 46: (-1.6, 1.6), 48: (-2.6, 2.6), 49: (-2.6, 2.6), 50: (-1, 1), 34: (-1.6, 3.6), 21: (-4, 6), 67: (-6, 6), 96: (0, 2.2), 99: (0, 1.7), 82: (-.4, 5), 83: (-.4, 5), 85: (0, 6), 84: (-.3, 4), 14: (-3, 3), 24: (-1.05, .4), 28: (-.4, 1.4), 30: (-1.02, 1.5), 34: (-1.8, 3.9), 35: (-3.5, 2.2), 36: (.02, 1.5), 42: (-1.5, 1.5), 79: (-3, 3), 81: (-1.5, 1.2), 93: (-1, 1), 94: (-1, 4), 95: (-1, 1), 98: (-.98, 2), 101: (-1.2, 1), 103: (-2, 1.2), 104: (-.98, 1.5), 139: (-.98, .98)}
for s in S:
    for q in s['Q']:
        n = q['n']
        if n in SP: q['viz'] = SP[n]; continue
        g = tex(parts(q['f'])[1]); q['viz'] = plot(g, TR.get(n), y=YR.get(n))
iv = {'3.1': SP[1], '3.2': plot(sq, (-3, 3)), '3.3': SP[11], '3.4': plot(lambda x: x**4, (-2, 2)), '3.5': dict(v='onion'), '3.6': plot(mp.sin, (-5, 5), labels=('sin x', 'cos x')), '3.7': plot(mp.atan, (-5, 5), labels=('arctan x', "f′")),
      '3.8': plot(mp.exp, (-3, 2), labels=('eˣ', '')), '3.9': plot(mp.log, (-.4, 5), labels=('ln x', '1/x')), '3.10': plot(lambda x: x**x, (0, 2.2), labels=('xˣ', "f′")), '3.11': SP[108], '3.12': dict(v='multi', x=[-3, 3], y=[-3, 3.2], c=[curve(g, -3, 3) for g in (mp.sinh, mp.asinh, lambda x: x)], l=['sinh', 'arsinh', 'y = x']), '3.13': SP[143]}
for s in S: s['viz'] = iv[s['n']]
open('data.js', 'w').write('window.LESSON=' + json.dumps(S, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(sum(len(s['Q']) for s in S), 'questions')
