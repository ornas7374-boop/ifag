"""Pack the template fonts into one text file (every visitor can load .txt, .bin is a download), so the page stays under the artifact's file limit.
Fonts live in tools/fonts, their family, weight and style in tools/fonts.json. Run from prompts-site/: python3 tools/pack_fonts.py"""
import base64, json, struct
L = json.load(open('tools/fonts.json')); body = b''; index = []
for f in L:
    b = open('tools/fonts/' + f['file'], 'rb').read(); index.append([f['family'], f['weight'], f['style'], len(body), len(b)]); body += b
head = json.dumps(index, separators=(',', ':')).encode()
open('fonts/pack.txt', 'wb').write(base64.b64encode(struct.pack('<I', len(head)) + head + body)); print(len(L), 'fonts', len(body) // 1024, 'KB')
