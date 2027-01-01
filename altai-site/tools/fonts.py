"""Headline face: Comfortaa Light (OFL) with thinner strokes and upright te / pe, to match the picture. Text face: URW Gothic, subset.
   python fonts.py <folder with the @fontsource/comfortaa package> <URWGothic-Book.otf> <out folder>"""
import sys, pyclipper
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.merge import Merger
from fontTools import subset
P, U, O = sys.argv[1:4]; U0 = U
CH = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя' + ''.join(map(chr, range(32, 127))) + '«»–—·…№²©•'
import glob, os
parts = []
for k in ('cyrillic', 'latin'):
    f = TTFont(f'{P}/comfortaa-{k}-300-normal.woff2'); f.flavor = None
    for t in ('GSUB', 'GPOS', 'GDEF', 'DSIG'):
        if t in f: del f[t]
    f.save(f'/tmp/_{k}.ttf'); parts.append(f'/tmp/_{k}.ttf')
f = Merger().merge(parts); gs = f.getGlyphSet(); cm = f.getBestCmap(); K = 1000 / f['head'].unitsPerEm; THIN = 7 / K; S = 100
def flat(g):
    pen = DecomposingRecordingPen(gs); gs[g].draw(pen); C = []; c = []
    for op, a in pen.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'qCurveTo':
            p0 = c[-1]; q = list(a)
            if q[-1] is None:
                q = q[:-1]; s = ((q[-1][0] + q[0][0]) / 2, (q[-1][1] + q[0][1]) / 2); c = [s]; p0 = s; q.append(s)
            for i in range(len(q) - 1):
                c1 = q[i]; e = q[i + 1] if i == len(q) - 2 else ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2)
                for t in range(1, 9): t /= 8; c.append(tuple((1 - t) ** 2 * p0[j] + 2 * t * (1 - t) * c1[j] + t * t * e[j] for j in (0, 1)))
                p0 = e
        elif op in ('closePath', 'endPath'): C.append(c); c = []
    return C
def put(g, C, w):
    pen = TTGlyphPen(None)
    for c in C:
        c = [(round(x), round(y)) for x, y in c]; pen.moveTo(c[0]); [pen.lineTo(p) for p in c[1:]]; pen.closePath()
    f['glyf'][g] = pen.glyph(); f['hmtx'][g] = (w, f['glyf'][g].xMin if hasattr(f['glyf'][g], 'xMin') else 0)
NARROW, WIDE = .9, 1.1
new = {}
for g in f.getGlyphOrder():
    C = [c for c in flat(g) if len(c) > 2]
    if not C: continue
    o = pyclipper.PyclipperOffset(2, 25); u = pyclipper.SimplifyPolygons([[(int(x * S), int(y * S)) for x, y in c] for c in C], pyclipper.PFT_NONZERO); o.AddPaths(u, pyclipper.JT_ROUND, pyclipper.ET_CLOSEDPOLYGON); r = o.Execute(-THIN * S)
    r = pyclipper.CleanPolygons(r, 60); r = [c for c in r if len(c) > 2]
    # the pen got thinner on every side: move the ends back out so that heights stay the same
    if r: new[g] = [[(x / S, y / S) for x, y in c] for c in r]
xh = max(y for c in new[cm[ord('х')]] for x, y in c); st = min(x for c in new[cm[ord('н')]] for x, y in c); stem = sorted({round(x) for c in new[cm[ord('н')]] for x, y in c if xh * .7 < y < xh * .8})
w0 = f['hmtx'][cm[ord('н')]][0]; print('x-height', xh, 'stem', stem[:3], 'upm', 1 / K * 1000)
sw = (max(y for c in new[cm[ord('-')]] for x, y in c) - min(y for c in new[cm[ord('-')]] for x, y in c)); bar = lambda x0, y0, x1, y1: [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]; b0 = min(y for c in new[cm[ord('н')]] for x, y in c)
new['TE'] = None
def upright(ch, C, w): put(cm[ord(ch)], C, w)
for g, C in new.items(): C and put(g, C, f['hmtx'][g][0])
W = round(w0 * .86); upright('т', [bar(W * .04, xh - sw, W * .96, xh), bar(W / 2 - sw / 2, b0, W / 2 + sw / 2, xh - sw)], W)
L, R = st, w0 - st; upright('п', [bar(L, xh - sw, R, xh), bar(L, b0, L + sw, xh - sw), bar(R - sw, b0, R, xh - sw)], w0)
for n in f['name'].names:
    if n.nameID in (1, 3, 4, 6, 16): n.string = 'AltaiHead' if n.nameID == 6 else 'Altai Head'
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
for g in f.getGlyphOrder():
    q = f['glyf'][g]; w, l = f['hmtx'][g]
    if q.numberOfContours > 0: q.coordinates = GlyphCoordinates([(round(x * NARROW), y) for x, y in q.coordinates]); q.recalcBounds(f['glyf'])
    f['hmtx'][g] = (round(w * NARROW), getattr(q, 'xMin', 0) or 0)
f.save('/tmp/_head.ttf')
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
t = TTFont(U); ts = t.getGlyphSet(); cf = t['CFF '].cff; top = cf.topDictIndex[0]; done = {}
for g in t.getGlyphOrder():
    w, l = t['hmtx'][g]; p = T2CharStringPen(round(w * WIDE), ts); ts[g].draw(TransformPen(p, (WIDE, 0, 0, 1, 0, 0))); done[g] = (p.getCharString(top.Private, cf.GlobalSubrs), round(w * WIDE), round(l * WIDE))
for g, (c, w, l) in done.items(): top.CharStrings[g] = c; t['hmtx'][g] = (w, l)
for k in ('GPOS', 'GSUB', 'kern'):
    if k in t: del t[k]
t.save('/tmp/_text.otf'); U = '/tmp/_text.otf'
def cut(src, out, feats=('kern',)):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = list(feats); o.name_IDs = ['*']; o.notdef_outline = True; x = subset.load_font(src, o); s = subset.Subsetter(o); s.populate(text=CH); s.subset(x); subset.save_font(x, out, o); print(out, os.path.getsize(out))
cut('/tmp/_head.ttf', f'{O}/altai-head.woff2'); cut(U, f'{O}/urw-gothic-book.woff2')

D = U0.replace('Book', 'Demi'); CH = 'ALTIRDGEДОКУМЕНТАЦИЯ '; cut(D, f'{O}/urw-gothic-demi.woff2', ())
