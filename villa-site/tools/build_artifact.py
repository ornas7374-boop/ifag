"""Copy the site to a folder with the walk packed into a few JSON files (python3 tools/build_artifact.py OUT)."""
import base64, json, os, re, shutil, sys
src, out, K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'), sys.argv[1], 12
os.makedirs(out + '/walk', exist_ok=True)
for d in ('js', 'fonts', 'vendor', 'img'): shutil.copytree(f'{src}/{d}', f'{out}/{d}', dirs_exist_ok=True)
shutil.copy(f'{src}/styles.css', out); shutil.copy(f'{src}/walk/000.webp', out + '/walk/')
page = open(f'{src}/index.html').read().replace('<link rel="stylesheet"', f'<meta name="walk-packs" content="{K}">\n<link rel="stylesheet"', 1)
open(out + '/index.html', 'w').write(page)
N = len([f for f in os.listdir(f'{src}/walk') if f.endswith('.webp')])
order = [0, N - 1]                          # same order as js/main.js
for step in (16, 8, 4, 2, 1): order += [i for i in range(0, N, step) if i not in order]
size = -(-N // K)
for k in range(K):
    json.dump({i: base64.b64encode(open(f'{src}/walk/{i:03d}.webp', 'rb').read()).decode() for i in order[k * size:(k + 1) * size]}, open(f'{out}/walk/pack-{k:02d}.json', 'w'))
