"""Draws the copper picture of the circuit board and lists what sits on it. Run before models.py.
img/board.png: red = copper, green = bare metal and print, blue = the order in which it is drawn"""
import json, math, random
from PIL import Image, ImageDraw, ImageFilter
random.seed(4); X0, X1, Y0, Y1 = -1.0, 1.0, .14, 2.20; CY = (Y0 + Y1) / 2 + .02; S = 1600; K = S / 2; H = int((Y1 - Y0) * K); C = .43  # half the chip
cu, me, od = (Image.new('L', (S, H), 0) for _ in range(3)); dc, dm, do = map(ImageDraw.Draw, (cu, me, od))
P = lambda x, y: ((x - X0) * K, (Y1 - y) * K); bits = []
def dist(x, y): return max(0, min(1, (max(abs(x), abs(y - CY)) - C) / .58))
def trace(pts, w=9):
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(2, int(math.hypot(c - a, d - b) * 60))
        for i in range(n):
            t0, t1 = i / n, (i + 1.2) / n; p, q = P(a + (c - a) * t0, b + (d - b) * t0), P(a + (c - a) * t1, b + (d - b) * t1); dc.line([p, q], 255, w); do.line([p, q], int(20 + 225 * dist(a + (c - a) * t1, b + (d - b) * t1)), w + 8)
def via(x, y, r=.017):
    p = P(x, y); dc.ellipse([p[0] - r * K, p[1] - r * K, p[0] + r * K, p[1] + r * K], fill=255); dm.ellipse([p[0] - r * K * .45, p[1] - r * K * .45, p[0] + r * K * .45, p[1] + r * K * .45], fill=70); do.ellipse([p[0] - r * K * 1.3, p[1] - r * K * 1.3, p[0] + r * K * 1.3, p[1] + r * K * 1.3], fill=int(20 + 225 * dist(x, y)))
def rect(x, y, w, h, v=255, d=dm): a, b = P(x - w / 2, y + h / 2), P(x + w / 2, y - h / 2); d.rounded_rectangle([a, b], 4, fill=v); do.rectangle([a, b], fill=int(20 + 225 * dist(x, y)))
N = 15; keep = [(-.98, 2.03, .40), (.98, 2.03, .40), (-.98, .30, .36)]
for side in range(4):
    ca, sa = [(1, 0), (0, 1), (-1, 0), (0, -1)][side]; T = lambda u, v: (u * ca - v * sa, CY + u * sa + v * ca)
    for i in range(N):
        v = (i - (N - 1) / 2) * .052; m = v / .37; far = .98 if side % 2 == 0 else (.99 if side == 1 else 1.02); a = C + .07 + (1 - abs(m)) * .11 + .02 * (i % 2); out = abs(m) * (.30 if side % 2 == 0 else .34) * (.75 + .5 * random.random()); b = a + out; v2 = v + math.copysign(out, v); end = min(far - .05, b + random.uniform(.03, .20))
        rect(*T(C + .035, v), *((.055, .022) if side % 2 == 0 else (.022, .055)))
        L = [T(C + .05, v), T(a, v), T(b, v2), T(end, v2)]
        if any(math.hypot(L[-1][0] - x, L[-1][1] - y) < r * .55 for x, y, r in keep): L = L[:3]
        trace(L, 9 if i % 4 else 14); via(*L[-1])
for _ in range(46):  # short runs between the small parts
    x, y = random.uniform(-.92, .92), random.uniform(Y0 + .07, Y1 - .07)
    if max(abs(x), abs(y - CY)) < .60: continue
    q = random.uniform(.05, .16); s = random.choice((-1, 1)); h = random.random() < .5; L = [(x, y), (x + q * s, y) if h else (x, y + q * s), (x + q * s * 1.5, y + q * .5 * s)]
    if all(X0 + .04 < a < X1 - .04 and Y0 + .04 < b < Y1 - .04 for a, b in L): trace(L, 7); via(*L[0], .013); via(*L[-1], .013)
o = [P(X0 + .035, Y1 - .035), P(X1 - .035, Y0 + .035)]; dc.rounded_rectangle(o, 40, outline=150, width=5); do.rounded_rectangle(o, 40, outline=250, width=14)
def chip(x, y, w, h, n, d):  # a small package with legs left and right
    bits.append([x, y, w, h, .07, 'ic', d])
    for i in range(n):
        for s in (-1, 1): rect(x - w / 2 + (i + .5) * w / n, y + s * (h / 2 + .03), .024, .045)
chip(-.72, 1.96, .34, .20, 6, .30); chip(.70, 1.93, .36, .24, 7, .42); chip(-.74, .44, .30, .22, 6, .55)
def cap(x, y, r, d, w=.085, h=.05, kind='cap'):
    bits.append([x, y, *((h, w) if r else (w, h)), .042, kind, d])
    for s in (-1, 1): rect(x + (0 if r else s * (w / 2 + .008)), y + (s * (w / 2 + .008) if r else 0), *((h * 1.15, .022) if r else (.022, h * 1.15)))
for k, (x, y, r) in enumerate([(-.28, 1.96, 0), (-.14, 1.93, 0), (-.02, 1.93, 0), (.10, 1.90, 0), (.24, 1.98, 1), (.33, 1.98, 1), (.42, 1.85, 0), (-.70, 1.52, 1), (-.78, 1.30, 1), (-.88, 1.02, 1), (-.80, .98, 1), (-.72, .84, 0), (.80, 1.62, 0), (.86, 1.50, 0), (.74, 1.02, 0), (.86, .94, 0), (.76, .84, 0), (-.34, .52, 0), (-.22, .50, 0), (.14, .54, 1), (.30, .50, 0), (.42, .42, 1), (-.48, .30, 0), (.50, .26, 0)]): cap(x, y, r, .15 + .7 * ((k * 7) % 24) / 24, kind='cap' if k % 5 else 'res')
bits += [[.80, 1.26, .20, .09, .075, 'can', .62], [.74, .42, .24, .24, .08, 'key', .70]]
plug = (.02, .30); bits.append([*plug, .46, .17, .13, 'plug', .5])
for i in range(5): rect(plug[0] - .16 + i * .08, plug[1] + .12, .03, .06)
for x, y in ((-.90, 2.10), (.90, 2.10), (-.90, .24), (.90, .24)): bits.append([x, y, .15, .15, .09, 'post', .8 + .1 * random.random()]); p = P(x, y); dm.ellipse([p[0] - 72, p[1] - 72, p[0] + 72, p[1] + 72], fill=255); do.ellipse([p[0] - 90, p[1] - 90, p[0] + 90, p[1] + 90], fill=230)
bits.append([-.76, 1.68, .22, .22, .06, 'mic', .35])
for _ in range(60):
    x, y = random.uniform(-.93, .93), random.uniform(Y0 + .06, Y1 - .06)
    if max(abs(x), abs(y - CY)) > .52: w = random.uniform(.015, .05); rect(x, y, w, .008, 120)
od = od.filter(ImageFilter.MaxFilter(9)); Image.merge('RGB', (cu.filter(ImageFilter.GaussianBlur(.7)), me.filter(ImageFilter.GaussianBlur(.7)), od)).save('img/board.png')
json.dump(dict(bits=[[round(v, 4) if not isinstance(v, str) else v for v in b] for b in bits], plug=plug, chip=[0, round(CY, 4), 2 * C, 2 * C, .085]), open('tools/board.json', 'w')); print(len(bits), 'parts', S, H)
