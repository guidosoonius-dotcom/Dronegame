"""Trekt aan de lage kant van het Gouweplein het gras door tot aan de keermuur: op de kaart loopt de bestrating van het plein daar nog een meter door, maar die ligt drieënhalve meter hoger. En legt de twee rode rijstroken voor de garage onder de daktuin recht.
Draai na perceel.py: python3 -I tools/waddinxveen/kuilgras.py src/waddinxveen/stad/data    Schrijft grond.webp opnieuw (zonder verlies); een tweede keer verandert er niets meer."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
D = Path(sys.argv[1]); a = np.asarray(Image.open(D/'grond.webp').convert('RGB')).copy(); N = len(a); K = 4; M = N * K / 1600 # rij 0 is het zuiden
PERK = [[(-363.6, -219.4), (-363.6, -216.4), (-350, -215.7), (-338, -215.2), (-324.9, -214.7), (-324.9, -219.4)], [(-316.6, -219), (-317.2, -214.5), (-308.3, -214.6), (-308.3, -219)],
        [(-391, -247), (-394.2, -247), (-394, -245), (-392.9, -242), (-391.9, -238.4), (-391, -234.8), (-390, -233.2), (-376.7, -233.2), (-376.7, -239), (-387, -240)], [(-388.4, -255.6), (-389, -256.2), (-394.4, -247.2), (-390.6, -246.6), (-387.6, -252)]]
STOEP = [[(-450, -258.2), (-440.4, -258.6), (-440.1, -271.3), (-450.6, -271)]]
STROOK = [[(-448, -258.2), (-445.1, -258.4), (-445.6, -266.1), (-448.4, -265.9)], [(-444.2, -258.4), (-441.3, -258.6), (-441.8, -266.4), (-444.7, -266.2)]]
def deel(vlakken):
    im = Image.new('L', (N * K, N * K)); d = ImageDraw.Draw(im)
    for p in vlakken: d.polygon([((x + 800) * M, (y + 800) * M) for x, y in p], fill=255)
    return (np.asarray(im.resize((N, N), Image.BOX)) >= 128)[..., None]
nieuw = a
for vlakken, kleur in [(PERK, (0, 255, 0)), (STOEP, (0, 0, 0)), (STROOK, (0, 0, 178))]: nieuw = np.where(deel(vlakken), np.uint8(kleur), nieuw)
anders = int((nieuw != a).any(-1).sum())
if anders: Image.fromarray(nieuw).save(D/'grond.webp', lossless=True, quality=100, method=6)
print('bijgewerkt:', anders, 'vakjes; grond.webp', (D/'grond.webp').stat().st_size)
