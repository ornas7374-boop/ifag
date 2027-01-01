"""Sculpt the character and the ice blocks as signed distance fields, mesh them,
bake occlusion and thickness per vertex. Usage: python3 bake_meshes.py <out.js>"""
import sys, base64, json, numpy as np
from scipy.ndimage import zoom, map_coordinates
from skimage.measure import marching_cubes

def grid(b, s):
    ax = [np.arange(-v, v+s, s, dtype=np.float32) for v in b]
    return np.stack(np.meshgrid(*ax, indexing='ij'), -1)
def ns(P, f, seed, o=4):
    out, a = 0, 1.
    for i in range(o):
        g = np.random.default_rng(seed+i).uniform(-1, 1, (48, 48, 48)).astype(np.float32)
        q = (P*f*2**i+17.3).reshape(-1, 3).T % 48
        out = out+a*map_coordinates(g, q, order=1, mode='grid-wrap').reshape(P.shape[:-1]); a *= .5
    return out
ln = lambda v: np.sqrt((v*v).sum(-1))
def ell(P, c, r, rot=0):
    q = P-np.float32(c)
    if rot:
        k, s = np.cos(rot), np.sin(rot); q = np.stack([q[..., 0]*k+q[..., 1]*s, -q[..., 0]*s+q[..., 1]*k, q[..., 2]], -1)
    r = np.float32(r); k0, k1 = ln(q/r), ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1, 1e-6)
def cap(P, a, b, r1, r2=None):
    a, b = np.float32(a), np.float32(b); r2 = r1 if r2 is None else r2
    ba = b-a; t = np.clip(((P-a)@ba)/(ba@ba), 0, 1); return ln(P-a-t[..., None]*ba)-(r1+(r2-r1)*t)
def box(P, b, r):
    q = np.abs(P)-np.float32(b)+r; return ln(np.maximum(q, 0))+np.minimum(q.max(-1), 0)-r
def su(a, b, k):
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
ss = lambda a, b, k: -su(-a, b, k)

def fox():
    s = .0165; b = (.95, 1.28, .95); P = grid(b, s); x, y, z = P[..., 0], P[..., 1], P[..., 2]
    d = ell(P, (0, -.42, 0), (.42, .50, .39))
    for m in (-1, 1):
        d = su(d, cap(P, (.19*m, -.72, .02), (.20*m, -.98, .04), .15, .13), .10)
        d = su(d, ell(P, (.21*m, -1.05, .12), (.155, .095, .22)), .05)
    head = ell(P, (0, .42, .02), (.45, .39, .40))
    for m in (-1, 1): head = su(head, ell(P, (.24*m, .30, .15), (.19, .16, .19)), .12)
    head = su(head, ell(P, (0, .31, .40), (.155, .10, .17)), .09)
    for m in (-1, 1):
        ear = ell(P, (.255*m, .86, -.01), (.145, .25, .085), -.30*m)
        ear = ss(ear, ell(P, (.262*m, .87, .085), (.075, .165, .06), -.30*m), .03)
        head = su(head, ear, .05)
    head = su(head, ell(P, (0, .375, .565), (.052, .038, .036)), .012)
    for m in (-1, 1):                                                     # closed eyes: thin arcs
        c = np.float32((.175*m, .455, 0)); q = P-c; rr = np.hypot(q[..., 0]/1.15, q[..., 1])
        arc = np.hypot(rr-.062, np.maximum(q[..., 1]-.012, 0)*1.0)-.014
        head = np.where(z > .2, ss(head, np.maximum(arc, .3-z), .012), head)
    mouth = np.minimum(cap(P, (0, .275, .55), (.05, .245, .53), .009), cap(P, (0, .275, .55), (-.05, .245, .53), .009))
    head = ss(head, mouth, .012)
    d = su(d, head, .05)
    fur = ns(P, 6, 3, 4); d = d+fur*.010*(1-np.exp(-((z-.5)**2+(y-.38)**2)/.03))
    d = su(d, cap(P, (0, -.70, -.28), (.42, -.62, -.52), .12, .21), .10)      # tail
    d = su(d, cap(P, (.42, -.62, -.52), (.62, -.20, -.50), .21, .07), .10)+0
    for m in (-1, 1): d = su(d, cap(P, (.35*m, -.12, .04), (.63*m, -.36, .13), .105, .080), .05)
    # ear muffs with a band across the head
    for m in (-1, 1):
        muff = ell(P, (.475*m, .40, .0), (.135, .215, .215))+ns(P, 9, 21, 3)*.022
        d = np.minimum(d, muff)
    R = np.hypot(x, (y-.40)*.93); d = np.minimum(d, np.maximum(np.hypot(np.maximum(np.abs(R-.485)-.012, 0), np.maximum(np.abs(z)-.045, 0))-.012, .40-y))
    # scarf
    q = np.hypot(x, z*1.06); fold = .012*np.sin(np.arctan2(z, x)*9+y*34)
    sc = np.hypot((q-.315), (y-.045-.03*z)*1.0)-.098+fold; d = np.minimum(d, sc)
    d = np.minimum(d, ell(P, (.09, -.02, .405), (.085, .075, .06)))
    for a, e in (((.07, -.05, .42), (-.03, -.33, .445)), ((.12, -.05, .41), (.21, -.28, .42))):
        d = np.minimum(d, cap(P, a, e, .038, .062)+.006*np.sin(y*70))
    return d, b, s

def facets(P, hull, n, k, seed):
    r = np.random.default_rng(seed); v = r.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    d = -9
    for u in v.astype(np.float32): d = np.maximum(d, P@u-np.abs(u)@np.float32(hull)*k*r.uniform(.9, 1.04))
    return d
def geode():
    s = .024; b = (.75, 1.35, .7); P = grid(b, s)
    d = np.maximum(ell(P, (0, 0, 0), (.58, 1.15, .52)), facets(P, (.5, 1.05, .45), 34, .78, 4))
    d = ss(d, ell(P, (.05, .03, .56), (.31, .80, .52)), .05)
    return d+ns(P, 4.5, 8, 5)*.045, b, s
def shard():
    s = .022; b = (.85, 1.3, .55); P = grid(b, s); x, y, z = np.moveaxis(P, -1, 0)
    d = np.maximum(box(P, (.60, 1.0, .30), .03), facets(P, (.60, 1.0, .30), 22, .83, 11))
    top = 1/(1+np.exp(-(y-.52-.25*x)*16)); side = 1/(1+np.exp(-(x-.34)*18)); low = 1/(1+np.exp((y+.72)*16))
    col = ns(P*np.float32((1, .10, 1)), 9, 30, 3)
    return d+(np.maximum(top, side*.55)*.8+low*.4)*np.abs(col)*.16+ns(P, 5, 40, 4)*.010+.05*top, b, s
def slab():
    F = 1.42                                                                    # the face fills the plate
    s = .021; b = (1.0, 1.0, .52); P = grid(b, s); x, y, z = np.moveaxis(P, -1, 0)
    d = np.maximum(box(P, (.80, .80, .15), .02), facets(P, (.8, .8, .15), 10, .93, 5))
    Q0 = P; P = (P-np.float32((0, .06, .0)))/np.float32((F, F, 1.12))
    f = ell(P, (0, .02, .02), (.46, .60, .24))                                 # face pushed out of the plate
    f = su(f, cap(P, (0, .26, .23), (0, -.06, .34), .045, .075), .07)
    for m in (-1, 1):
        f = su(f, ell(P, (.055*m, -.075, .29), (.055, .045, .055)), .03)
        f = su(f, cap(P, (.09*m, .29, .22), (.33*m, .25, .12), .050, .045), .07)
        f = ss(f, ell(P, (.19*m, .13, .30), (.12, .065, .10)), .07)
        f = su(f, ell(P, (.185*m, .125, .17), (.095, .050, .055)), .03)
        f = su(f, ell(P, (.22*m, -.08, .14), (.14, .13, .09)), .08)
    f = su(f, cap(P, (-.10, -.235, .235), (.10, -.235, .235), .030), .05); f = su(f, cap(P, (-.07, -.30, .225), (.07, -.30, .225), .034), .04)
    P = Q0; f = f*1.1; f = np.maximum(f, box(P, (.79, .79, .60), .02)); d = su(d, f, .07)
    low = 1/(1+np.exp((y+.42+.18*ns(P, 2, 60, 2))*15))
    return d+low*(np.abs(ns(P, 8, 50, 3))*.17+.01)+ns(P, 5, 70, 4)*.005, b, s

def bake(name, fn, lod=1):
    d, b, s = fn(); d = d.astype(np.float32)
    v, f, n, _ = marching_cubes(d, 0, spacing=(s,)*3, step_size=lod)
    # keep the main body and drop dust
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.vstack([f[:, :2], f[:, 1:]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), e.T), (len(v),)*2))
    ok = np.bincount(lab)[lab] > 60; m = np.cumsum(ok)-1; f = m[f[ok[f].all(1)]]; v, n = v[ok], n[ok]
    samp = lambda p: map_coordinates(d, (p/s).T, order=1, mode='nearest')
    g = np.stack([samp(v+o)-samp(v-o) for o in np.eye(3)*s], 1); n = g/np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6)
    if np.einsum('ij,ij->i', np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]), n[f[:, 0]]).mean() < 0: f = f[:, ::-1]
    ao = 1-sum((h-np.clip(samp(v+n*h), 0, h))/h*w for h, w in ((.04, .30), (.09, .28), (.18, .24), (.34, .18)))*1.25
    th = np.clip(-samp(v-n*.16)/.16, 0, 1)
    v = v-np.float32(b); k = np.abs(v).max()
    assert len(v) < 65536, len(v)
    enc = lambda a: base64.b64encode(a.tobytes()).decode()
    print(name, len(v), len(f))
    return dict(k=float(k), p=enc(np.round(v/k*32767).astype('<i2')), n=enc(np.round(n*127).astype('i1')),
                a=enc(np.dstack([np.clip(ao, 0, 1), th])[0].__mul__(255).astype('u1')), i=enc(f.astype('<u2')))
open(sys.argv[1], 'w').write('// Generated by tools/bake_meshes.py\nexport default '+json.dumps({k: bake(k, f) for k, f in
    dict(fox=fox, geode=geode, shard=shard, slab=slab).items()})+';\n')
