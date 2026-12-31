"""De bouwstoffen van 1450: planken, leem, riet, platte tegels en modder. De andere stoffen (handvormsteen, natuursteen, leien, gras, schors, blad) zijn die van Gouda van nu.
Gebruik: stof.py BRONMAP UITMAP, met BRONMAP/<naam>/a.png. De plaatsen in de stapel blijven dezelfde als in src/beeld/stof.ts:
0 riet (was baksteen), 2 leem (was pleister), 5 platte tegel (was golfpan), 6 aarde (was klinkers), 9 planken (was sneeuw)."""
import os, sys
import numpy as np
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__)); GOUDA = os.path.join(HIER, '../../src/beeld/data')
bron, uit = sys.argv[1:3]; sys.path.insert(0, os.path.join(HIER, '../stad')); sys.dont_write_bytecode = True
import stof as s
s.B, s.U = bron, uit; s.MAAT.update(tegel=768, aarde=1024, riet=768, planken=1024, leem=768); Y, X = np.mgrid[0:s.T, 0:s.T].astype(np.float32)

def tegel():  # acht rijen van tien; elke rij ligt over de volgende heen, dus onderaan steekt hij het verst uit
    a = s.maat(s.lees('dakpan'), s.T); L = s.lum(a); rij = s.T / 8; zaag = (Y / rij) % 1; h = zaag * .55 + s.trap(L, .10, .26) * .5 + s.fijn(L, 1, 7) * .7
    return s.norm(s.vlak(s.lin(a), 200, .3), .8), s.bereik(s.glad(h, .8), .3, 99.7)
def planken():
    a = s.maat(s.lees('planken'), s.T); L = s.lum(a); h = s.trap(L, .10, .28) * .6 + s.fijn(L, .8, 9) * 1.5; return s.norm(s.vlak(s.lin(a), 160, .5), .9), s.bereik(s.glad(h, .7), .3, 99.7)
def riet():
    a = s.maat(s.lees('riet')[:1024, :1024], s.T); L = s.lum(a); return s.norm(s.vlak(s.lin(a), 150, .4), .9), s.bereik(s.glad(L, 1.2) - s.glad(L, 30) + s.fijn(L, 1, 7) * .6)

os.makedirs(uit, exist_ok=True); oud = Image.open(f'{GOUDA}/hoogte.webp').convert('L'); vel = oud.copy()
for nr, naam, maak in ((0, 'riet', riet), (2, 'leem', lambda: s.grond('leem', 2048, .85, 130, .7, (1, 14))), (5, 'tegel', tegel), (6, 'aarde', lambda: s.grond('aarde', 2048, .95, 110, .75, (1.2, 16))), (9, 'planken', planken)):
    k, h = maak(); s.bewaar(k, naam, 60); vel.paste(Image.fromarray((h * 255 + .5).astype('u1')).resize((s.R, s.R), Image.BOX), (nr % 4 * s.R, nr // 4 * s.R)); print(naam, os.path.getsize(f'{uit}/stof_{naam}.webp'), k.mean((0, 1)).round(3))
vel.save(f'{uit}/hoogte.webp', quality=72, method=6); print('hoogte', os.path.getsize(f'{uit}/hoogte.webp'))
