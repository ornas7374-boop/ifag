import json,urllib.request as u,os,sys
from concurrent.futures import ThreadPoolExecutor as P
def j(x): return json.load(u.urlopen(u.Request('https://api.polyhaven.com/'+x,headers={'User-Agent':'asset-fetch'}),timeout=40))
def dl(url,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(u.urlopen(u.Request(url,headers={'User-Agent':'asset-fetch'}),timeout=90).read())
M=sys.argv[1].split(',') if sys.argv[1]!='-' else []; T=sys.argv[2].split(',') if len(sys.argv)>2 else []
jobs=[]
def model(m):
    f=j('files/'+m)['gltf']; r=f.get('1k') or f[sorted(f)[0]]; g=r['gltf']; o=[(g['url'],f'm/{m}/{m}.gltf')]+[(v['url'],f'm/{m}/{k}') for k,v in g['include'].items()]
    return m,sum([g['size']]+[v['size'] for v in g['include'].values()])/1e6,o
def tex(t):
    f=j('files/'+t); o=[];
    for k,n in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
        if k in f: o.append((f[k]['2k']['jpg']['url'],f't/{t}_{n}.jpg'))
    return t,0,o
def safe(a):
    try: return a[0](a[1])
    except Exception as e: return a[1],str(e)[:60],[]
with P(8) as p:
    for n,s,o in p.map(safe,[(model,m) for m in M]+[(tex,t) for t in T]):
        print(n,round(s,1) if not isinstance(s,str) else s,end=' | ')
        if isinstance(s,str) or s<60: jobs+=o
    list(p.map(lambda a:dl(*a),jobs))
print('\nfiles',len(jobs))
