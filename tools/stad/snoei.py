"""Houdt de vlieglijnen vrij van boomkruinen: schuift zo'n boom een stukje opzij, maakt hem anders kleiner, en haalt hem pas weg als dat niet helpt.

    python3 -I tools/stad/snoei.py WERKMAP DATAMAP SPOOR.json X0 Y0 SIZE

WERKMAP/city/bake.npz komt uit tools/<stad>/bak.py; SPOOR.json is een lijst [{naam, p: [[x, y, h], ...]}] met een punt per twee meter. Past DATAMAP/bomen.txt aan.
De vorm van een kruin is die van `boomMaat` in src/beeld/shaders/groen.ts.
"""
import base64, json, sys, zlib
from pathlib import Path
import numpy as np

S, D, SP = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]); X0, Y0, SIZE = map(float, sys.argv[4:7])
b = np.load(S / 'city/bake.npz'); N = b['wat'].shape[0]; PX = N / SIZE; wat = b['wat']
if 'huisv' in b: huisv, weg = b['huisv'], b['weg']
else: # Gouda: alleen de hoogtes liggen vast; de afstand tot een muur volgt daaruit en de rijbaan staat in de grondkaart
    from PIL import Image
    from scipy import ndimage as nd
    huisv, weg = nd.distance_transform_edt(b['H'] <= 1.2) / PX, np.asarray(Image.open(D / 'grond.webp').convert('RGB'))[..., 2]
rauw = np.frombuffer(zlib.decompress(base64.b64decode((D / 'bomen.txt').read_text()), -15), '<i2').reshape(-1, 3).astype(int)
lijn = []
for r in json.loads(SP.read_text()):
    p = np.array(r['p'], float); d = np.r_[p[1:], p[:1]]; lijn += [p + (d - p) * k for k in (0, .25, .5, .75)]
L = np.concatenate(lijn)

def kruin(r, soort, z):
    rr = r * 1.12; hoog = rr * (1.08 + z * .3) * {20: 1.35, 18: .58, 28: .63, 30: .63, 32: .72, 31: 1.8}.get(soort, 1)
    return rr, hoog, (6.3 + z * .7 if soort == 22 else 1.65 if soort == 31 else 5.4 if soort == 32 else 7.3 if soort == 28 else 1.9 + z * .3 if soort == 30 else 4.6 if soort > 23 else 6.7 + z * 1.3 if soort == 9 else 1.5 if soort in (10, 20) else .8 if soort == 12 else 2.5 + z * 1.3 if soort == 0 or soort % 2 else .12) + hoog * .78 # 9: de hoge kruin uit kruinen.py, 10 en hoger: de extra soorten van Waddinxveen
def krap(x, y, r, soort, Q, marge=.35):
    """Kleiner dan 1: de lijn gaat door de kruin. Hoe hoog een boom precies is loot de videokaart, dus laag, midden en hoog moeten alle drie kunnen."""
    if not len(Q): return 9.
    ver, uit = np.hypot(Q[:, 0] - x, Q[:, 1] - y), 9.
    for z in (0, .5, 1): rr, hoog, c = kruin(r, soort, z); uit = min(uit, float(np.sqrt((ver / (rr + marge)) ** 2 + ((Q[:, 2] - c) / (hoog + marge)) ** 2).min()))
    return uit
def kan(x, y, r):
    i, j = int((x - X0) * PX), int((y - Y0) * PX)
    return 0 <= i < N and 0 <= j < N and huisv[j, i] > min(1.6, r * .6) and wat[j, i] < 60 and weg[j, i] < 90

uit, sch, kl, weg_ = [], 0, 0, 0; XY = rauw[:, :2] / 40
for i, (a, c, v) in enumerate(rauw):
    x, y, soort, r = a / 40, c / 40, v // 1000, (v % 1000) / 40; Q = L[(np.abs(L[:, 0] - x) < r * 1.2 + 4) & (np.abs(L[:, 1] - y) < r * 1.2 + 4)]
    if krap(x, y, r, soort, Q, 0) >= .99: uit.append((a, c, v)); continue
    best = None; anders = np.delete(XY, i, 0)
    for maat in (1, .85, .7, .58):
        for ver in np.arange(0, 3.4, .4):
            for h in np.arange(0, 6.283, .3927 if ver else 7):
                X, Y = x + ver * np.cos(h), y + ver * np.sin(h); X, Y = round(X * 40) / 40, round(Y * 40) / 40
                if ver and (not kan(X, Y, r * maat) or np.hypot(anders[:, 0] - X, anders[:, 1] - Y).min() < 1.6): continue
                if krap(X, Y, r * maat, soort, Q) >= 1: best = (X, Y, maat, ver); break
            if best: break
        if best: break
    if not best: weg_ += 1; continue
    X, Y, maat, ver = best; sch += ver > 0; kl += maat < 1; uit.append((round(X * 40), round(Y * 40), soort * 1000 + max(24, round(r * maat * 40))))
c = zlib.compressobj(9, zlib.DEFLATED, -15); (D / 'bomen.txt').write_text(base64.b64encode(c.compress(np.array(uit, '<i2').tobytes()) + c.flush()).decode())
print(len(rauw), 'bomen; opzij', sch, 'kleiner', kl, 'weg', weg_)
