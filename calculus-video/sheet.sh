#!/bin/bash
# sheet.sh <dir> <out.jpg> <cols> t1 t2 ...  : stills in parallel, then one contact sheet
D=$1; O=$2; K=$3; shift 3; A=("$@"); H=$(( (${#A[@]}+1)/2 ))
node render.js $D at "${A[@]:0:$H}" & node render.js $D at "${A[@]:$H}"; wait
python3 - "$D" "$O" "$K" "$@" <<'PY'
import sys
from PIL import Image
d,o,k,ts=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4:]
W,H=360,640;s=Image.new('RGB',(W*k,H*-(-len(ts)//k)))
for i,t in enumerate(ts): s.paste(Image.open(f'{d}/s_{t}.jpg').resize((W,H)),(i%k*W,i//k*H))
s.save(o,quality=88)
PY
