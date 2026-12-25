"""Numbered overview of every template, in the order of templates.json. Claude reads it to pick the best match for a visitor's picture. Run after adding templates."""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageOps
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
T = json.load(open('tools/templates.json')); C, W, H = 10, 156, 190
s = Image.new('RGB', (C * W, -(-len(T) // C) * H), '#777'); d = ImageDraw.Draw(s); f = ImageFont.load_default(26)
for i, t in enumerate(T):
    x, y = i % C * W, i // C * H
    s.paste(ImageOps.fit(Image.open(t['src']).convert('RGB'), (W - 6, H - 6), Image.LANCZOS, centering=(.5, 0)), (x + 3, y + 3))
    d.rectangle((x + 3, y + 3, x + 47, y + 37), fill='#fff'); d.text((x + 25, y + 20), str(i + 1), fill='#000', font=f, anchor='mm')
s.save('media/templates/sheet.webp', quality=84, method=6); print(len(T), s.size)
