"""Thickens the simulated cloth, adds collars, fur and buttons, and packs everything the page loads.
python pack.py WORK ASSETS"""
import sys, json, math, base64
import numpy as np
from PIL import Image
W, A = sys.argv[1:3]; SZ = json.load(open(W+'/size.json')); ID = list(SZ); blob = b''; meta = {}
NK = dict(tee=(.085,.085,.022), knit=(.085,.07,.02), denim=(.085,.075,.02), thobe=(.085,.06,.018), farwa=(.085,.09,.02), bisht=(.10,.10,.02)); GAP = .012
SEC = dict(rib=[(0,-.005),(.0035,.004),(.001,.014),(-.004,.019),(-.009,.017),(-.007,.006),(-.004,-.006)],
  stand=[(.001,-.005),(.003,.014),(.0015,.031),(-.0015,.034),(-.005,.031),(-.004,.012),(-.003,-.005)],
  fold=[(-.004,-.006),(-.003,.020),(.002,.031),(.012,.030),(.030,.006),(.047,-.026),(.044,-.030),(.026,.0),(.010,.022),(.003,.008)])
def smooth(P, k, closed=False):
    P = P.copy()
    for _ in range(k):
        Q = P.copy(); Q[1:-1] = P[1:-1]*.5+(P[:-2]+P[2:])*.25
        if closed: Q[0] = P[0]*.5+(P[-1]+P[1])*.25; Q[-1] = P[-1]*.5+(P[-2]+P[0])*.25
        P = Q
    return P
def resample(P, step):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(6, int(d[-1]/step)); t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, P[:,i]) for i in range(3)], 1)
def vnorm(P, F):
    n = np.zeros_like(P); a, b, c = P[F[:,0]], P[F[:,1]], P[F[:,2]]; k = np.cross(b-a, c-a)
    for j in range(3): np.add.at(n, F[:,j], k)
    return n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-9)
def grid(P, closed_u, closed_v):
    """P[u][v] -> verts, faces"""
    U, V = P.shape[:2]; F = []
    for u in range(U if closed_u else U-1):
        for v in range(V if closed_v else V-1):
            a, b, c, d = u*V+v, ((u+1)%U)*V+v, ((u+1)%U)*V+(v+1)%V, u*V+(v+1)%V; F += [(a, b, c), (a, c, d)]
    return P.reshape(-1, 3), np.array(F)
def orient(P, F, c):
    """faces point away from the tube's own centre line c (same length as P)"""
    n = vnorm(P, F); return F if ((P-c)*n).sum() > 0 else F[:, ::-1]
def emit(name, parts, extra):
    global blob
    P, N, UV, AO, K, F = [], [], [], [], [], []; b = 0
    for p, n, uv, ao, k, f in parts: P.append(p); N.append(n); UV.append(uv); AO.append(ao); K.append(np.full(len(p), k)); F.append(f+b); b += len(p)
    P = np.concatenate(P); N = np.concatenate(N); UV = np.concatenate(UV); AO = np.concatenate(AO); K = np.concatenate(K); F = np.concatenate(F); assert len(P) < 65536, (name, len(P))
    swap = lambda v: np.stack([v[:,0], v[:,2], -v[:,1]], 1)   # y up, front towards the camera
    P = swap(P); N = swap(N); off = len(blob)
    blob += np.round(P/1.6*32767).astype('<i2').tobytes(); blob += b'\0'*(-len(blob) % 4); o1 = len(blob)
    blob += np.concatenate([np.round(N*127), K[:,None]*20], 1).astype('i1').tobytes(); o2 = len(blob)
    blob += np.round(np.clip(UV, 0, 1)*65535).astype('<u2').tobytes(); o3 = len(blob)
    blob += np.round(np.clip(AO, 0, 1)*255).astype('u1').tobytes(); blob += b'\0'*(-len(blob) % 4); o4 = len(blob)
    blob += F.astype('<u2').tobytes(); blob += b'\0'*(-len(blob) % 4)
    meta[name] = dict(v=len(P), i=F.size, o=[off, o1, o2, o3, o4], low=float(P[:,1].min()), **extra); print(name, len(P), len(F))
for g in ID:
    d = np.load(f'{W}/{g}.npz'); p, n, uv, f, side, ao, aoi, bd, th = (d[k] for k in ('p','n','uv','f','side','ao','aoi','border','th')); hw, L = SZ[g][0]/1000, SZ[g][1]/1000; sh = g == 'shemagh'
    fs = np.zeros(len(p)); fs[np.unique(f[side < 0])] = -1; bk = np.zeros(len(p), bool); bk[np.unique(f[side > 0])] = True
    if not sh:   # relax the side seams, where the solver leaves a saw edge
        nbs = [set() for _ in p]
        for a, b, c in f: nbs[a] |= {b, c}; nbs[b] |= {a, c}; nbs[c] |= {a, b}
        sm = {i for i in np.where((fs < 0) & bk)[0] if uv[i,1] < -.07}; bs_ = {i for e in bd for i in e}; r1 = {j for i in sm for j in nbs[i]}-sm; r2 = {j for i in r1 for j in nbs[i]}-sm-r1
        for it in range(26):
            q_ = p.copy()
            for i in sm:
                if i in bs_: continue
                m_ = [j for j in nbs[i] if j in sm]
                if len(m_) == 2: q_[i] = p[i]*.4+p[m_].mean(0)*.6
            if it % 3 == 0:
                for i in r1 | r2:
                    if i not in bs_: q_[i] = p[i]*.5+p[list(nbs[i])].mean(0)*.5
            p = q_
        n = vnorm(p, f)
    # seams belong to both panels: give the back its own copy so each side reads its half of the art
    both = np.where((fs < 0) & bk)[0]; mp = np.arange(len(p)); mp[both] = len(p)+np.arange(len(both)); src = np.r_[np.arange(len(p)), both]; f2 = f.copy(); f2[side > 0] = mp[f2[side > 0]]
    isb = np.r_[fs == 0, np.ones(len(both), bool)]
    def art(uv, b):
        if sh: return np.stack([(uv[:,0]+.3)/(2*hw)+.02, (L-uv[:,1])/(2*L)], 1)
        return np.stack([(uv[:,0]+hw)/(4*hw)+np.where(b, .5, 0), (.02-uv[:,1])/(L+.02)], 1)
    P, N, U = p[src], n[src], art(uv[src], isb); parts = [(P, N, U, ao[src]**.9, 0, f2), (P-N*th, -N, U, aoi[src], 1, f2[:, ::-1])]
    # rim between the two faces
    q = []; qn = []; qu = []; qa = []; ff = []
    es = {}
    for t in f: 
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): es[(a, b)] = 1
    for a, b in bd:
        if (a, b) not in es: a, b = b, a
        o = np.cross(p[b]-p[a], n[a]); o /= np.linalg.norm(o)+1e-9; k = len(q); u = art(uv[[a, b]], np.array([fs[a] == 0, fs[b] == 0]))
        q += [p[a], p[b], p[b]-n[b]*th, p[a]-n[a]*th]; qn += [o]*4; qu += [u[0], u[1], u[1], u[0]]; qa += [ao[a]]*4; ff += [(k, k+2, k+1), (k, k+3, k+2)]
    parts.append((np.array(q), np.array(qn), np.array(qu), np.array(qa), 0, np.array(ff)))
    extra = {}
    if g in NK:
        nk, nf, nb = NK[g]; op = g in ('denim','farwa','bisht'); bs = np.unique(bd); at = lambda dep: np.array([i for i in bs if abs(uv[i,0]) < nk+1e-4 and abs(uv[i,1]+dep*math.sqrt(max(0, 1-(uv[i,0]/nk)**2))) < 2e-3], int)
        fr = [i for i in at(nf) if fs[i] < 0]; ba = [i for i in at(nb) if fs[i] == 0 or abs(abs(uv[i,0])-nk) < 1e-4]
        fr = sorted(set(fr), key=lambda i: uv[i,0]); ba = sorted(set(ba)-set(fr), key=lambda i: -uv[i,0])
        R = [i for i in fr if uv[i,0] > 0]; Lf = [i for i in fr if uv[i,0] < 0]; path = p[R+ba+Lf]; path = resample(smooth(path if op else np.r_[path, path[:1]], 4), .008)
        if not op: path = path[:-1]
        cen = path.mean(0)
        def band(sec, k):
            c = smooth(path, 6, not op); out = c-cen; out[:,2] = 0; out /= np.linalg.norm(out, axis=1, keepdims=True); s = np.array(SEC[sec]); G = c[:,None]+out[:,None]*s[None,:,:1]+np.array([0,0,1.])*s[None,:,1:]
            V, F = grid(G, not op, True); C = np.repeat(G.mean(1), len(s), 0); F = orient(V, F, C); hh = np.tile(np.linspace(0, 1, len(s)), len(c)); arc = np.repeat(np.arange(len(c))*.008, len(s))
            parts.append((V, vnorm(V, F), np.stack([arc % 1, hh*.05], 1), np.full(len(V), .92), k, F))
        if g in ('tee','knit'): band('rib', 2)
        if g == 'thobe': band('stand', 2)
        if g == 'denim': band('fold', 2)
        if g == 'farwa':
            ed = lambda s: sorted([i for i in bs if abs(uv[i,0]-s*GAP) < 1e-4 and uv[i,1] < -nf-.004], key=lambda i: uv[i,1])
            r = p[ed(1)]; l = p[ed(-1)][::-1]; c = np.r_[r, path, l]; c = smooth(resample(smooth(c, 8), .016), 3); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); ref = np.array([0,1.,0])
            X = np.cross(T, ref); X /= np.linalg.norm(X, axis=1, keepdims=True)+1e-9; Y = np.cross(X, T); z = c[:,2]; rad = .021+.016*np.clip(1-(-z)/.30, 0, 1); a = np.linspace(0, 2*math.pi, 11)[:-1]
            G = c[:,None]+X[:,None]*(np.cos(a)[None,:,None]*rad[:,None,None])+Y[:,None]*(np.sin(a)[None,:,None]*rad[:,None,None]); V, F = grid(G, False, True); F = orient(V, F, np.repeat(c, 10, 0))
            arc = np.repeat(np.arange(len(c))*.016, 10)/3.4; emit('fur', [(V, vnorm(V, F), np.stack([arc, np.tile(np.arange(10)/10, len(c))], 1), np.full(len(V), 1.), 0, F)], {})
    def button(x, z, r, k):
        i = min((j for j in range(len(p)) if fs[j] < 0), key=lambda j: (uv[j,0]-x)**2+(uv[j,1]-z)**2); m = n[i]; X = np.cross(m, [0,0,1.]); X /= np.linalg.norm(X); Y = np.cross(X, m); prof = [(1,0),(1.02,.28),(.8,.42),(.62,.30),(0.001,.34)]; a = np.linspace(0, 2*math.pi, 15)[:-1]
        G = np.stack([p[i]+m*(.001+h*r)+(X*np.cos(a)[:,None]+Y*np.sin(a)[:,None])*r*q for q, h in prof]); V, F = grid(G, False, True); F = orient(V, F, np.tile(p[i]-m*r*2, (len(V), 1))); parts.append((V, vnorm(V, F), np.zeros((len(V), 2)), np.ones(len(V)), k, F))
    if g == 'denim':
        for z in (-.115, -.20, -.285, -.37, -.455, -.54, -.606): button(.030, z, .0085, 3)
        for s in (-1, 1): button(s*.134, -.200, .007, 3)
    if g == 'pants': button(0, -.022, .009, 3)
    if g == 'thobe':
        for z in (-.09, -.17, -.25): button(0, z, .0055, 4)
    emit(g, parts, extra)
open(A+'/clothes.txt', 'wb').write(base64.b64encode(blob)); meta['size'] = SZ; json.dump(meta, open(A+'/clothes.json', 'w'), separators=(',', ':'))
for g in ID:
    Image.open(f'{W}/{g}-a.png').convert('RGB').save(f'{A}/{g}.webp', quality=86); Image.open(f'{W}/{g}-m.png').convert('L').save(f'{A}/{g}-m.webp', quality=80)
# fabric grain as tiling normal maps
n = 256; y, x = np.mgrid[0:n, 0:n]/n; rng = np.random.default_rng(3)
def noise(sx, sy):
    k = rng.normal(size=(n, n)); fx = np.fft.fftfreq(n)[None]*n; fy = np.fft.fftfreq(n)[:,None]*n; r = np.fft.ifft2(np.fft.fft2(k)*np.exp(-((fx/sx)**2+(fy/sy)**2))).real; return r/r.std()
def knit(c, r):
    u = x*c % 1; v = (y*r+.55*np.abs(u-.5)*2) % 1; leg = np.exp(-((np.abs(u-.5)-.23)/.15)**2); return leg*(.55+.45*np.sin(v*2*math.pi))*1.0
T = dict(jersey=knit(32, 40)*.6+noise(40, 40)*.05, knit=knit(12, 16)*1.5+noise(60, 60)*.08,
  twill=(.5+.5*np.sin(2*math.pi*(x*40+y*40)))*(.7+.3*np.sin(2*math.pi*y*80))*.7+noise(6, 60)*.12, weave=(np.sin(2*math.pi*x*48)*np.sin(2*math.pi*y*48))*.35+noise(50, 4)*.12+noise(4, 50)*.12, wool=noise(34, 34)*.30+noise(14, 40)*.25)
for k, h in T.items():
    dx = (np.roll(h, -1, 1)-np.roll(h, 1, 1)); dy = (np.roll(h, -1, 0)-np.roll(h, 1, 0)); nn = np.stack([-dx, dy, np.full_like(h, 1.)], 2); nn /= np.linalg.norm(nn, axis=2, keepdims=True); Image.fromarray(((nn*.5+.5)*255).round().astype('u1')).save(f'{A}/n-{k}.webp', quality=88)
print('KB', len(blob)//1024)
