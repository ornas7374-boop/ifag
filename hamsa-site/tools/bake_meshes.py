"""Sculpt the earbud and the charging case as signed distance fields and mesh them.
Usage: python3 bake_meshes.py <out.js>"""
import sys, base64, json, numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates

def grid(lo, hi, s):
    ax = [np.arange(a, b+s, s, dtype=np.float32) for a, b in zip(lo, hi)]
    return np.stack(np.meshgrid(*ax, indexing='ij'), -1)
ln = lambda v: np.sqrt((v*v).sum(-1))
def ell(P, c, r):
    q = P-np.float32(c); r = np.float32(r); a, b = ln(q/r), ln(q/(r*r)); return a*(a-1)/np.maximum(b, 1e-6)
def cap(P, a, b, r1, r2=None, flat=1):
    a, b = np.float32(a), np.float32(b); r2 = r1 if r2 is None else r2; ba = b-a
    t = np.clip(((P-a)@ba)/(ba@ba), 0, 1); q = P-a-t[..., None]*ba; q = q*np.float32((1, 1, flat)); return ln(q)-(r1+(r2-r1)*t)
def su(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
ss = lambda a, b, k: -su(-a, b, k)
def pill(P, w, d, y0, y1, r):                     # stadium plan, rounded edges
    x = np.maximum(np.abs(P[..., 0])-(w-d), 0); q = np.hypot(x, P[..., 2])-d+r
    v = np.abs(P[..., 1]-(y0+y1)/2)-(y1-y0)/2+r
    return np.hypot(np.maximum(q, 0), np.maximum(v, 0))+np.minimum(np.maximum(q, v), 0)-r

NOZ = np.float32((-.90, -.24, .36)); NOZ /= np.linalg.norm(NOZ)
def bud():
    lo, s = (-.85, -1.75, -.7), .0175; P = grid(lo, (.85, .75, .7), s)
    d = ell(P, (-.02, .0, 0), (.50, .50, .43))
    d = su(d, ell(P, (.14, .13, 0), (.36, .34, .33)), .12)
    d = su(d, cap(P, (.30, .06, 0), (.405, -1.38, 0), .200, .190, 1.06), .13)
    d = su(d, cap(P, NOZ*.25, NOZ*.50, .36, .295), .10)
    cut = (P@NOZ)-.55; d = ss(d, -cut, .02)
    slot = cap(P, (.02, .30, .40), (.16, .22, .40), .022); d = ss(d, slot, .008)
    mic = cap(P, (.405, -1.60, -.05), (.405, -1.60, .05), .035); d = ss(d, mic, .01)
    return d, lo, s

def base():
    lo, s = (-1.08, -.98, -.62), .018; P = grid(lo, (1.08, .08, .62), s)
    d = pill(P, 1.0, .50, -.92, .50, .36); d = np.maximum(d, P[..., 1]); d = np.where(P[..., 1] > -.03, np.maximum(d, pill(P, .99, .49, -.92, .50, .36)), d)
    for m in (-1, 1):
        d = ss(d, ell(P, (.43*m, .06, .05), (.33, .30, .335)), .02)
        d = ss(d, cap(P, (.43*m, .02, -.20), (.43*m, -.80, -.20), .135), .03)
    d = ss(d, -P[..., 1], .025)
    return d, lo, s

def lid():
    lo, s = (-1.08, -.06, -.62), .018; P = grid(lo, (1.08, .80, .62), s)
    d = pill(P, 1.0, .50, -.60, .66, .43); i = pill(P, .93, .43, -.60, .59, .37)
    d = ss(ss(d, i, .02), P[..., 1], .025)
    return d, lo, s

b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = {}
for f in (bud, base, lid):
    D, lo, s = f(); V, F, _, _ = marching_cubes(D, 0)
    G = np.stack(np.gradient(D), 0); N = np.stack([map_coordinates(g, V.T, order=1) for g in G], -1); N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9
    W = V*s+np.float32(lo); fn = np.cross(W[F[:, 1]]-W[F[:, 0]], W[F[:, 2]]-W[F[:, 0]])
    if (fn*N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    k = float(np.abs(W).max()); print(f.__name__, len(V), len(F), W.min(0), W.max(0))
    out[f.__name__] = dict(k=k, p=b64((W/k*32767).astype('<i2')), n=b64((N*127).round().astype('i1')), i=b64(F.astype('<u4')))
open(sys.argv[1], 'w').write('export default '+json.dumps(out, separators=(',', ':'))+';\n')
