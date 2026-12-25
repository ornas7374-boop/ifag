"""Sculpt one vertebra from smooth-blended primitives and write it as a small JS module."""
import base64, sys, numpy as np
from skimage.measure import marching_cubes
s = .044; ax = [np.arange(a, b, s) for a, b in ((-1.35, 1.36), (-.85, .86), (-1.6, .75))]
X, Y, Z = np.meshgrid(*ax, indexing='ij'); X0 = X; X = np.abs(X)
def cap(a, b, ra, rb, sq=(1, 1, 1)):
    a, b = np.array(a, float), np.array(b, float); d = b - a; q = np.clip(((X-a[0])*d[0] + (Y-a[1])*d[1] + (Z-a[2])*d[2]) / (d @ d), 0, 1)
    return np.sqrt(((X-a[0]-q*d[0])*sq[0])**2 + ((Y-a[1]-q*d[1])*sq[1])**2 + ((Z-a[2]-q*d[2])*sq[2])**2) - (ra + (rb-ra)*q)
def sm(a, b, k): h = np.clip(.5 + .5*(b-a)/k, 0, 1); return b + (a-b)*h - k*h*(1-h)
r = np.sqrt((X/1.18)**2 + ((Z-.12)/.92)**2); waist = .47 - .085*np.cos(np.clip(Y/.33, -1, 1)*np.pi/2)
body = np.maximum(r - waist, np.abs(Y) - .31); body = sm(body, np.maximum(np.abs(r-.42)-.05, np.abs(np.abs(Y)-.30)-.035), .05)
d = body
for a, b, ra, rb, k in [((.30, .10, -.25), (.38, .10, -.62), .13, .12, .10), ((.38, .10, -.6), (.0, .02, -.86), .12, .13, .10), ((.36, .08, -.55), (.98, .20, -.78), .13, .075, .10), ((.98, .20, -.78), (1.16, .30, -.86), .10, .055, .06), ((.33, .1, -.56), (.36, .58, -.62), .11, .075, .08), ((.30, .0, -.66), (.30, -.50, -.74), .11, .08, .08)]: d = sm(d, cap(a, b, ra, rb), k)
d = sm(d, cap((0, 0, -.84), (0, -.42, -1.38), .13, .085, (1.7, 1, 1)), .1)
d += .012*np.sin(X0*9+Y*5)*np.sin(Y*11+1)*np.sin(Z*8)
v, f, n, _ = marching_cubes(d, 0, spacing=(s,)*3); v += [a[0] for a in ax]; n = -n if ((n*(v-[0, 0, -.1])).sum(1).mean() < 0) else n
if np.einsum('ij,ij->i', np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]), n[f[:, 0]]).mean() < 0: f = f[:, ::-1]
b = lambda a: base64.b64encode(a.tobytes()).decode()
open(sys.argv[1], 'w').write("const d=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};\nexport const position=d('%s',Int16Array),normal=d('%s',Int8Array),index=d('%s',Uint16Array);\n" % (b(np.round(v/1.7*32767).astype('<i2')), b(np.round(n*127).astype('i1')), b(f.astype('<u2'))))
print(len(v), len(f))
