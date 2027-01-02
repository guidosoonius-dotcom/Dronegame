"""Het reliëf van de bouwstoffen van 1670: dat van 1450, met op drie plekken een stof uit het Gouda van nu (pleister, golvende dakpannen en klinkers).
Gebruik: stof.py   (schrijft src/gouda1670/beeld/data/hoogte.webp; de volgorde staat in src/gouda1670/beeld/stoffen.ts)"""
import os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src'); V = 512
toen, nu = (Image.open(f'{R}/{p}/beeld/data/hoogte.webp'.replace('/./', '/')).convert('L') for p in ('gouda1450', '.'))
vak = lambda i: (i % 4 * V, i // 4 * V)
for naar, van in ((2, 2), (5, 5), (11, 6)):
    x, y = vak(van); toen.paste(nu.crop((x, y, x + V, y + V)), vak(naar))
uit = f'{R}/gouda1670/beeld/data/hoogte.webp'; os.makedirs(os.path.dirname(uit), exist_ok=True); toen.save(uit, quality=72, method=6); print(toen.size, os.path.getsize(uit))
