"""Rock normal map with height in blue, tileable. Usage: python3 bake_rock.py <folder with Poly Haven CC0 displacement maps> <out folder>"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
from scipy.spatial import cKDTree
src, out = sys.argv[1:]; N = 1024; rng = np.random.default_rng(4)
L = lambda n: np.asarray(Image.open(f'{src}/{n}.jpg').convert('L').resize((N, N)), np.float32)/255
nm = lambda a: (a-np.percentile(a, .5))/(np.percentile(a, 99.5)-np.percentile(a, .5))
def fbm(f, ax=1, o=6):
    a, w = np.zeros((N, N)), 1.
    for i in range(o):
        n = np.fft.fft2(rng.normal(size=(N, N))); u = np.fft.fftfreq(N)*N; X, Y = np.meshgrid(u, u); r = np.hypot(X*ax**.5, Y/ax**.5); k = f*2**i
        b = np.fft.ifft2(n*np.exp(-((r-k)/(k*.45))**2)).real; a += w*b/b.std(); w *= .52
    return a/a.std()
def pits(n, ax=1.):
    p = rng.random((n, 2)); q = np.concatenate([p+np.array((i, j)) for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[:N, :N]/N
    s = np.array((1, 1/ax)); wx, wy = fbm(5)*.010, fbm(5)*.010
    d, _ = cKDTree(q*s).query(np.stack([y+wy, x+wx], -1).reshape(-1, 2)*s, workers=-1); return (d.reshape(N, N)*np.sqrt(n/ax**-1 if ax < 1 else n/ax))
def save(name, h, k):
    h = np.interp(h, np.percentile(h, [0, 2, 98, 100]), [0, .07, .93, 1]); gy, gx = [(np.roll(h, -1, a)-np.roll(h, 1, a))*N/2 for a in (0, 1)]
    n = np.stack([-gx*k, gy*k, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); ao = np.clip(.5+(h-gaussian_filter(h, 14, mode='wrap'))*4, 0, 1)
    Image.fromarray(np.uint8(np.dstack([n[..., 0]*.5+.5, n[..., 1]*.5+.5, h])*255)).save(f'{out}/{name}.webp', quality=93, method=6)
    return h, n
bowl = lambda d, r: -np.exp(-(d/r)**3)
h = fbm(2.2)*.30+bowl(pits(70), .52)*.62+bowl(pits(420), .50)*.34+bowl(pits(2200), .5)*.10+(L('rock_boulder_dry')-.5)*.5+(L('worn_rock_natural_01')-.5)*.5+fbm(24, 1, 5)*.055
save('pit', h, .10)
