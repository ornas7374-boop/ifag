"""parts.py <framedir>: one MP4 per section for site/ (page files must stay under 32 MB), posters and site/data.js."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
W = sys.argv[1]; d = json.load(open(W + '/cues.json')); L = json.loads(open('data.js').read()[14:-2])
start = {str(m[0]): m[1] for m in d['marks']}; S = [0 if i == 0 else round(start[s['n']] * 30) for i, s in enumerate(L)] + [int(d['dur'] * 30)]
out = []
def cut(i):
    s = L[i]; f = 's' + s['n'].replace('.', '-'); a, b = S[i], S[i + 1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(a), '-i', W + '/%05d.jpg', '-ss', str(a / 30), '-t', str((b - a) / 30), '-i', W + '/a.wav', '-frames:v', str(b - a), '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '23', '-g', '240', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', f'site/media/{f}.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/{a + 105:05d}.jpg', '-vf', 'scale=540:-2', f'site/media/{f}.jpg'], check=True)
if '--data' not in sys.argv:
  with ThreadPoolExecutor(4) as x: list(x.map(cut, range(len(L))))
P = [dict(n=s['n'], en=s['en'], ar=s['ar'], f='s' + s['n'].replace('.', '-'), d=round((S[i + 1] - S[i]) / 30, 1), b=os.path.getsize(f"site/media/s{s['n'].replace('.', '-')}.mp4"), q=[[q['n'], round(start[str(q['n'])] - S[i] / 30, 2)] for q in s['Q']]) for i, s in enumerate(L)]
open('site/data.js', 'w').write('window.PARTS=' + json.dumps(P, ensure_ascii=False) + ';\n')
