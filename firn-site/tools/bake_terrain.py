"""Bake the hill and the mountain range: height maps plus pre-lit luminance.
Usage: python3 bake_terrain.py <folder with Poly Haven CC0 height maps> <assets out>"""
import sys, numpy as np, cv2
SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3] if len(sys.argv) > 3 else ''
N = 2048
rng = np.random.default_rng(7)

def noise(x, y, seed):
    """Value-gradient noise with analytic-free smooth interpolation."""
    g = np.random.default_rng(seed).uniform(0, 2*np.pi, (256, 256))
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = x-xi, y-yi
    u, v = xf**3*(xf*(xf*6-15)+10), yf**3*(yf*(yf*6-15)+10)
    def d(i, j):
        a = g[(yi+j) & 255, (xi+i) & 255]
        return np.cos(a)*(xf-i)+np.sin(a)*(yf-j)
    return (d(0,0)*(1-u)+d(1,0)*u)*(1-v)+(d(0,1)*(1-u)+d(1,1)*u)*v

def fbm(x, y, o, seed, gain=.5):
    s, a = 0, 1
    for i in range(o):
        s = s+a*noise(x, y, seed+i); a *= gain; x, y = 1.6*x+1.2*y+3.1, -1.2*x+1.6*y+7.7
    return s

def eroded(x, y, o, seed, step):
    """Ridged fbm damped by accumulated slope: valleys fill, ridges stay sharp."""
    s, a, gx, gy = 0, 1, 0, 0
    f = 1.0
    for i in range(o):
        n = 1-np.abs(noise(x, y, seed+i))*2.1
        dx = np.gradient(n, axis=1)/step/f*.35; dy = np.gradient(n, axis=0)/step/f*.35
        gx, gy = gx+dx*a, gy+dy*a
        s = s+a*n*n/(1+.55*(gx**2+gy**2)); a *= .47; f *= 2
        x, y = 1.6*x+1.2*y+5.3, -1.2*x+1.6*y+1.9
    return s

def tex(name, rep):
    t = cv2.imread(f'{SRC}/{name}', 0).astype(np.float32)/255
    k = N//rep
    t = cv2.resize(t, (k, k), interpolation=cv2.INTER_AREA)
    t = np.tile(t, (rep+1, rep+1))[:N, :N]
    return (t-t.mean())/t.std()

def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

def shade(h, cell, sun, tone):
    """Sun with ray-marched soft shadow, plus horizon occlusion at several radii."""
    gy, gx = np.gradient(h, cell)
    n = np.dstack([-gx, np.ones_like(h), -gy]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    sun = np.array(sun, float); sun /= np.linalg.norm(sun)
    lam = np.clip(n@sun, 0, 1)
    sh = np.ones_like(h); hl = np.hypot(sun[0], sun[2])
    yy, xx = np.mgrid[0:h.shape[0], 0:h.shape[1]].astype(np.float32)
    for i in range(1, 70):
        d = 1.09**i*1.4
        s = cv2.remap(h.astype(np.float32), (xx+sun[0]/hl*d).astype(np.float32), (yy+sun[2]/hl*d).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        sh = np.minimum(sh, np.clip(1-(s-(h+d*cell*sun[1]/hl))/(d*cell*.05+cell*.5), 0, 1))
    ao = np.ones_like(h)
    for r in (2, 5, 12, 28, 70):
        b = cv2.GaussianBlur(h.astype(np.float32), (0, 0), r)
        ao *= np.clip(1-(b-h)/(r*cell)*.75, .28, 1.12)
    return n, lam*sh, ao

def save(name, h, lum, size):
    lo, hi = float(h.min()), float(h.max())
    q = cv2.resize(((h-lo)/(hi-lo)).astype(np.float32), (512, 512), interpolation=cv2.INTER_AREA)
    q16 = np.clip(q*65535, 0, 65535).astype(np.uint16)
    # 16-bit height split over two 8-bit channels, lossless
    cv2.imwrite(f'{OUT}/{name}-h.png', np.dstack([np.zeros_like(q16), q16 & 255, q16 >> 8]).astype(np.uint8))
    cv2.imwrite(f'{OUT}/{name}.webp', np.clip(lum*255, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(name, 'size', size, 'min', round(lo, 3), 'max', round(hi, 3))

def hill():
    L = 22.0; cell = 2*L/N
    c = (np.arange(N)+.5)*cell-L; X, Z = np.meshgrid(c, c)
    w = fbm(X*.12, Z*.12, 4, 40)*2.4
    r = np.hypot(X+w*.5, Z*1.05+w*.4)
    h = -5.6*smooth(3.0, 14.5, r)                                   # the knoll
    h += 3.7*np.exp(-(((X+8.8+w*.5)/3.4)**2+((Z-4.4)/3.8)**2))        # lump, left
    h += 7.2*np.exp(-(((X-13.6+w)/5.2)**2+((Z+8.0)/3.8)**2))          # ridge, right
    h += 1.7*np.exp(-(((X+5.0)/3.0)**2+((Z+9.0)/3.0)**2))
    flat = smooth(2.9, 6.0, r)
    h += (fbm(X*.35, Z*.35, 7, 3)*.85)*flat+fbm(X*.5, Z*.5, 4, 77)*.12
    rock = smooth(-.10, .28, fbm(X*.16+9, Z*.16, 4, 90)+.42*smooth(5, 10, r)-.24+.55*np.exp(-(((X+8.8)/4)**2+((Z-4.4)/4)**2))+.6*np.exp(-(((X-13)/5)**2+((Z+7)/5)**2)))*flat
    h += rock*tex('aerial_rocks_02_disp_2k.jpg', 3)*.085+rock*tex('rock_face_disp_2k.jpg', 2)*.045
    h += (1-rock*.8)*(tex('snow_02_disp_2k.jpg', 5)*.012+tex('snow_field_aerial_height_2k.jpg', 3)*.02)
    n, sun, ao = shade(h, cell, (-.62, .52, -.58), 1)
    snow = smooth(.62, .93, n[..., 1])*(1-rock*.72)
    alb = .30+.36*snow+.10*(1-rock)+.04*fbm(X*3, Z*3, 3, 5)
    soft = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 14).astype(float); n2, sun2, ao2 = shade(soft, cell, (-.62, .52, -.58), 1)
    lum = alb*((sun*.45+sun2*.40)+(ao*.5+ao2*.5)*(.40+.34*n2[..., 1])); lum = .13+.78*lum
    save('hill', h, lum**.92, L)

def mountains():
    L = 150.0; cell = 2*L/N
    c = (np.arange(N)+.5)*cell-L; X, Z = np.meshgrid(c, c)
    wx, wz = fbm(X*.018, Z*.018, 3, 11)*9, fbm(X*.018+40, Z*.018, 3, 15)*9
    r = np.hypot(X, Z)
    def peak(x, z, a, s):
        """A cone cut by gullies that run downhill."""
        dx, dz = X+wx-x, Z+wz-z; d = np.hypot(dx, dz); t = np.maximum(0, 1-d/s); an = np.arctan2(dz, dx)
        g = 1-np.abs(noise(an*3.2+x, np.log(d+4)*1.1+z, 31))*2; g2 = 1-np.abs(noise(an*8+x, np.log(d+4)*2.2, 33))*2
        return a*t**1.25*(1+.20*g*(1-t)+.09*g2*(1-t))
    P = [(-36, -108, 34, 66), (58, -100, 22, 46), (-72, -92, 28, 58), (28, -138, 30, 66), (-34, -62, 11, 34), (80, -54, 15, 40), (-96, 14, 22, 56), (98, 30, 24, 56), (24, -58, 7, 26)]
    h = np.full_like(X, -11.0); acc = 0
    for q in P: acc = np.logaddexp(acc/2.2, peak(*q)/2.2)*2.2 if np.ndim(acc) else peak(*q)
    h = h+acc+fbm((X+wx)*.040, (Z+wz)*.040, 7, 51, .46)*3.8*smooth(12, 40, r)+fbm(X*.35, Z*.35, 5, 71)*.17
    h -= 5*smooth(40, 14, r)
    n, sun, ao = shade(h, cell, (-.62, .52, -.58), 1)
    soft = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 9).astype(float); n2, sun2, ao2 = shade(soft, cell, (-.62, .52, -.58), 1)
    snow = smooth(.70, .95, n2[..., 1]+fbm(X*.1, Z*.1, 5, 81)*.16)
    lum = (.34+.36*snow)*(sun*.40+sun2*.36+(ao*.4+ao2*.6)*(.40+.30*n2[..., 1])); lum = .08+.80*lum
    save('range', h, lum, L)

if ONLY != 'range': hill()
if ONLY != 'hill': mountains()
