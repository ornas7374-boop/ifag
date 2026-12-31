"""Turns the renders into the site's pictures: python assets.py <folder with the renders>"""
import sys, os, numpy as np; from PIL import Image, ImageFilter
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img'); L = lambda n, m='RGB': Image.open(f'{D}/{n}.png').convert(m)
def save(im, n, w=None, q=84, small=False):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    for s, k in ((im, ''),) + (((im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS), '-s'),) if small else ()):
        s.save(f'{OUT}/{n}{k}.webp', quality=q, method=5); s.save(f'{OUT}/{n}{k}.avif', quality=q - 16, speed=6)
on, off = L('hero', 'RGBA'), L('hero_off', 'RGBA').resize(L('hero').size); save(on, 'hero-on', small=True); save(off, 'hero-off', small=True); save(L('sky'), 'sky', small=True)
f = lambda im: np.asarray(im.convert('RGB'), float) / 255
al = np.asarray(on.split()[3], float)[..., None] / 255; g = np.clip(f(on) * al - f(off) * al, 0, 1); im = Image.fromarray((g * 255).astype('uint8')).resize((1200, 750), Image.LANCZOS); a = np.asarray(im.filter(ImageFilter.GaussianBlur(20)), float) * .5; k = a.max(2, keepdims=True); save(Image.fromarray(np.concatenate([a / np.maximum(k, 1) * 255, k], 2).clip(0, 255).astype('uint8'), 'RGBA'), 'hero-glow', q=80)
w, h = 600, 375; m = np.asarray(on.split()[3].resize((w, h)), float); x = np.linspace(0, 1, w); m = m * np.clip((.66 - x) / .08, 0, 1)[None]; sh = Image.new('L', (w, h)); sh.paste(Image.fromarray(m.astype('uint8')), (0, 11)); sh = sh.filter(ImageFilter.GaussianBlur(17)).point(lambda v: int(v * .45)); s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); s.putalpha(sh); save(s, 'shade')
# the last house: five layers that, screened over the dark picture, give back exactly the lit one
A, B = f(L('cta_off').resize((1600, 1000), Image.LANCZOS)), f(L('cta').resize((1600, 1000), Image.LANCZOS)); T = np.clip(1 - (1 - B) / np.maximum(1 - A, .02), 0, .995) ** .85
P = [f(L(f'cta{k}').resize((1600, 1000), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))).sum(2) ** 2.2 + 1e-6 for k in range(1, 6)]; tot = sum(P); order = [1, 2, 3, 4, 5]
for i, p in enumerate(P): save(Image.fromarray(((1 - (1 - T) ** (p / tot)[..., None]) * 255).astype('uint8')), f'cta-{order[i]}', q=86)
save(L('cta_off'), 'cta-off', small=True); save(L('living'), 'living', small=True)
for n, wd in (('intro', 1300), ('a1', 1200), ('a2', 760), ('a3', 900), ('f1', 800), ('f2', 800), ('f3', 800), ('f4', 800), ('invest', 960), ('j1', 420), ('j2', 420), ('j3', 420)): save(L(n), n, wd)
c = L('cta'); W, H = c.size; save(c.crop((int(.30 * W), int(.30 * H), int(.30 * W) + int(.50 * H), int(.80 * H))), 'j4', 420)
