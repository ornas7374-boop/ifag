"""Builds the sound track from cues.json (written by render.js) with the synthesized SFX library."""
import json, sys
import numpy as np
sys.path.insert(0, sys.argv[3])
from sfx_lib import *

data = json.load(open(sys.argv[1]))
tr = new_track(data['dur'] + 1)

def fire():  # soft burner roar
    t = T(1.6); y = bp(R.standard_normal(len(t)), 150, 1400) * np.minimum(t / .25, 1) * np.exp(-np.maximum(t - 1.0, 0) / .25)
    return norm(y)
def slide():  # piston slide: low airy glide
    t = T(1.1); y = bp(R.standard_normal(len(t)), 200, 1800) * np.sin(np.pi * t / 1.1) ** 1.5
    f = 90 + 40 * t; y += np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * t / 1.1) * .4
    return norm(y)
def thud():
    t = T(.35); f = 70 + 60 * np.exp(-t / .03); return norm(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / .09))

S = {'key': key, 'click': click, 'pop': pop, 'whoosh': whoosh, 'swipe': swipe, 'impact': impact, 'sparkle': sparkle,
     'ticks': lambda: ticks(1.6, 22), 'ding': ding, 'fire': fire, 'slide': slide, 'thud': thud,
     'plink0': lambda: plink(523.25), 'plink1': lambda: plink(659.25), 'plink2': lambda: plink(783.99)}
for c in data['cues']:
    y = S[c['type']]()
    lead = 0.29 if c['type'] == 'whoosh' else 0.0  # whoosh peak lands on the cut
    add(tr, y, c['t'] - lead, c['db'], R.uniform(-.15, .15))
# low ambient bed so silence never feels dead
t = T(data['dur']); bed = bp(R.standard_normal(len(t)), 60, 300) * (.6 + .4 * np.sin(2 * np.pi * t / 9))
bed[:sr] *= np.linspace(0, 1, sr); bed[-sr:] *= np.linspace(1, 0, sr)
add(tr, norm(bed), 0, -38)
save(tr, sys.argv[2], data['dur'])
print('cues', len(data['cues']))
