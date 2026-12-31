"""Turns the extracted shoes (geo.json + textures) into the site's files: repaints them, removes marks and lettering,
packs geometry as gzip in base64 text (artifacts refuse .bin). Usage: bake.py <extract dir> <site dir>"""
import json, base64, gzip, sys, os
import numpy as np
from PIL import Image, ImageFilter
X, OUT = sys.argv[1], sys.argv[2]
b = lambda s, t: np.frombuffer(base64.b64decode(s), t)
A = lambda p: np.asarray(Image.open(f'{X}/{p}').convert('RGB')).astype(np.float32) / 255
H = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
def save(a, name, size=1024, q=88):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); w, h = im.size
    if max(w, h) > size: im = im.resize((w * size // max(w, h), h * size // max(w, h)), Image.LANCZOS)
    im.save(f'{OUT}/assets/{name}.webp', quality=q, method=6); return name
def tint(a, hexc, mid, k=1.0):  # recolour by brightness around `mid`
    return H(hexc)[None, None] * (1 + (lum(a)[..., None] / mid - 1) * k)
sm = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1)[..., None]
MAN = {}

def islands(P, I):  # connected panels, numbered in the order numpy finds them
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _, w = np.unique(np.round(P * 4000), axis=0, return_inverse=True); w = w.ravel(); I = I.reshape(-1, 3)
    e = w[np.r_[I[:, [0, 1]], I[:, [1, 2]]]]; return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P), len(P))))[1][w]

def pack(sid, mats, vcol=None):
    g = json.load(open(f'{X}/{sid}/geo.json')); blob = b''; parts = []
    for i, o in enumerate(g['out']):
        m = mats(i, o)
        if m is None: continue
        p, n, u, ix = b(o['p'], '<u2').reshape(-1, 3), b(o['nn'], 'i1').reshape(-1, 3), b(o['u'], '<f4').reshape(-1, 2), b(o['i'], '<u4')
        lo, hi = u.min(0), u.max(0); uq = np.round((u - lo) / np.maximum(hi - lo, 1e-6) * 65535).astype('<u2')
        big = len(p) > 65535; ix = ix.astype('<u4' if big else '<u2')
        c = b''
        if vcol:
            P = p / 65535 * 1.2 - .6; v = vcol(i, P, lambda: islands(P, b(o['i'], '<u4')))
            if v is not None: c = (np.clip(v, 0, 1) * 255).astype(np.uint8).tobytes(); m['vc'] = 1
        off = len(blob); blob += p.tobytes() + uq.tobytes() + ix.tobytes(); blob += b'\0' * (-len(blob) % 4); blob += n.tobytes() + c; blob += b'\0' * (-len(blob) % 4)
        parts.append(dict(m, off=off, n=len(p), t=len(ix), big=int(big), uv=[*map(float, lo), *map(float, hi)]))
    open(f'{OUT}/assets/{sid}.txt', 'w').write(base64.b64encode(gzip.compress(blob, 9, mtime=0)).decode())
    MAN[sid] = dict(size=[round(v, 4) for v in g['size']], parts=parts); print(sid, len(blob) // 1024, 'KB raw', os.path.getsize(f'{OUT}/assets/{sid}.txt') // 1024, 'KB')

# 1 runner: black knit, white sole and side bands
m = A('runner/var2.png'); red = np.clip((m[..., 0] - m[..., 1] * 1.25) * 6, 0, 1)[..., None]; h, w = m.shape[:2]
box = np.zeros((h, w, 1), np.float32); box[int(.27 * h):int(.4 * h), int(.24 * w):int(.38 * w)] = 1
m = m * (1 - red) + red * (box * .06 + (1 - box) * .92); save(m, 'runner-c', 2048, 86); save(A('runner/0_nor.png'), 'runner-n', 1024, 90); save(A('runner/0_orm.png'), 'runner-r')
pack('runner', lambda i, o: dict(map='runner-c', nor='runner-n', rough=.9, orm='runner-r', ns=1.1))

# 2 tower: black leather, red panels
g0 = A('tower/0_map.png'); gm = sm(g0[..., 1] - g0[..., 2], .2, .45); save(gm * H('#1c1c20') + (1 - gm) * tint(g0, '#c21a14', .62), 'tower-c0')
for i in (0, 1, 5, 6, 7, 8, 9): save(A(f'tower/{i}_nor.png'), f'tower-n{i}', 512 if i != 1 else 1024, 88)
C = {1: ('#212126', .42), 2: ('#c21a14', .7), 3: ('#26262a', .8), 4: ('#0f0f11', .4), 5: ('#26262b', .55), 6: ('#121214', .7), 7: ('#c21a14', .62), 8: ('#d8d4cf', .8), 9: ('#101012', .8)}
pack('tower', lambda i, o: dict(map='tower-c0', nor='tower-n0', rough=.5) if i == 0 else dict(color=C[i][0], rough=C[i][1], **({'nor': f'tower-n{i}'} if i not in (2, 3, 4) else {})))

# 3 canvas: deep red quarters, black tongue, heel stay and laces, cream rubber
def cloth(name):
    a = A(name); h, w = a.shape[:2]; L = lum(a); y, x = np.mgrid[0:h, 0:w] / h
    tag = ((x > .78) & (y > .86)); a[tag] = H('#efe6d6')
    dark = sm(-L, -.5, -.3) * ((y > .4) & ~tag)[..., None]
    return a * (1 - dark) * H('#fff6e6') + dark * np.clip(.62 + L[..., None] * 2.6, 0, 1)
save(cloth('canvas/0_map.png'), 'canvas-c0'); q3 = A('canvas/3_map.png'); save(q3 / max(lum(q3).mean(), .2) * .5, 'canvas-c3')
save(np.clip(A('canvas/1_map.png') * 1.12, 0, 1) * H('#fff3df'), 'canvas-c1'); save(A('canvas/4_map.png') * .13, 'canvas-c4', 512)
def quarters(i, P, isl):
    if i != 0: return None
    l = isl(); C = {3: '#a81209', 4: '#a81209', 2: '#141110', 5: '#141110'}; return np.stack([H(C.get(k, '#ffffff')) for k in l])
pack('canvas', lambda i, o: [dict(map='canvas-c0', rough=.9), dict(map='canvas-c1', color='#fff3df', rough=.8), dict(color='#d9d4cc', rough=.35, metal=.9), dict(color='#1b1714', rough=.95), dict(map='canvas-c4', rough=.9)][i], quarters)

# 4 light: white toe fading to pink heel, marks and lettering painted out
n = A('light/1_nor.png'); N1 = n.shape[0]; n[int(.38 * N1):int(.49 * N1), int(.60 * N1):int(.75 * N1)] = (.5, .5, 1); save(n, 'light-n', 1024, 92); r = A('light/1_orm.png'); r[..., 2] = 0; save(r, 'light-r')
def fade(i, P, isl):
    x, y = P[:, 0], P[:, 1]; t = np.clip((x + .28 + y * .35) / .62, 0, 1); t = t * t * (3 - 2 * t)
    c = H('#fbf4f4') * (1 - t[:, None]) + H('#d81f63') * t[:, None]
    sole = np.clip((-.115 - y + np.clip(x - .05, 0, 1) * .05) / .012, 0, 1)[:, None]; return c * (1 - sole) + H('#fdf8f6') * sole
pack('light', lambda i, o: dict(nor='light-n', orm='light-r', rough=.9, ns=1.4), fade)

# 5 court: black leather, royal panels, white sole
cm = A('court/2_map.png'); L = lum(cm)[..., None]; save(np.repeat(np.clip(.93 + (L - np.asarray(Image.fromarray((L[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)))[..., None] / 255.) * 1.1, 0, 1), 3, 2), 'court-c2')
def panels(i, P, isl):
    if i != 2: return None
    l = isl(); C = {3: '#131419', 0: '#1a6fe0', 1: '#1a6fe0', 2: '#1a6fe0'}; return np.stack([H(C.get(k, '#131419')) for k in l])
save(A('court/2_nor.png'), 'court-n2', 1024, 90); save(A('court/1_map.png') * H('#ffffff') * 1.12, 'court-c1'); save(A('court/1_nor.png'), 'court-n1')
save(A('court/0_map.png') * .2, 'court-c0', 512); save(A('court/0_nor.png'), 'court-n0', 512); save(tint(A('court/3_map.png'), '#1767d2', .5, .6), 'court-c3', 512)
pack('court', lambda i, o: [dict(map='court-c0', nor='court-n0', rough=.85), dict(map='court-c1', nor='court-n1', rough=.8, ns=.3), dict(map='court-c2', nor='court-n2', rough=.45), dict(map='court-c3', rough=.85)][i], panels)

# 6 hike: gunmetal with olive windows
def hike(a):
    a = a ** .8; L = lum(a)[..., None]; grn = np.clip((a[..., 1:2] - np.maximum(a[..., 0:1], a[..., 2:3])) * 9, 0, 1); brn = np.clip((a[..., 0:1] - a[..., 2:3]) * 5 - .3, 0, 1)
    return L * 1.55 * (H('#c9ccc6') * (1 - grn) * (1 - brn) + grn * H('#aab04a') * 1.15 + (1 - grn) * brn * H('#6d6c5e'))
save(hike(A('hike/0_map.png')), 'hike-c', 1024, 90)
pack('hike', lambda i, o: dict(map='hike-c', rough=.42, metal=.35))
open(f'{OUT}/js/models.js', 'w').write('export default ' + json.dumps(MAN, separators=(',', ':')) + ';\n')
