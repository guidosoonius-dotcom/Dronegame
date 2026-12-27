"""Maakt het zicht vrij waar een vlieglijn door een boomkruin gaat: schuift de boom iets op, geeft hem anders een hoge kruin (soort 9: je vliegt eronderdoor), en maakt hem pas als dat ook niet kan wat kleiner. Haalt niets weg.

    python3 -I tools/stad/kruinen.py WERKMAP DATAMAP SPOOR.json X0 Y0 SIZE

WERKMAP/city/bake.npz komt uit tools/stad/bak.py; SPOOR.json is een lijst [{naam, p: [[x, y, h], ...], los}] met een punt per meter: per route de ronde langs de lichtjes, en met `los` de lijn waar die omheen slingert (daar vlieg je maar ongeveer, dus die mag dichter langs een boom). Leest DATAMAP/{plekken,dingen,leven}.txt en oost.json, zodat een stam niet in een bankje, een auto of op een looppad komt, en past DATAMAP/bomen.txt aan.
De vorm van een kruin is die van `boomMaat` in src/beeld/shaders/groen.ts. Hoe hoog hij precies is loot de videokaart, dus tellen hier de laagste en de hoogste.
"""
import base64, json, sys, zlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

S, D, SP = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]); X0, Y0, SIZE = map(float, sys.argv[4:7]); HOGER = 4.2
b = np.load(S / 'city/bake.npz'); wat = b['wat']; N = wat.shape[0]; PX = N / SIZE; huisv = nd.distance_transform_edt(b['H'] <= 1.2) / PX; g = Image.open(D / 'grond.webp').convert('RGB'); weg = np.asarray(g if g.size[0] == N else g.resize((N, N)))[..., 2]
lees = lambda naam, k: np.frombuffer(zlib.decompress(base64.b64decode((D / f'{naam}.txt').read_text()), -15), '<i2').reshape(-1, k).astype(int)
rauw = lees('bomen', 3); rond = lambda p: np.concatenate([p, *(p[-1:] + (p[:1] - p[-1:]) * k for k in np.arange(.1, 1, .1))]); route = [(r['naam'], np.c_[q := rond(np.array(r['p'], float)[:, :3]), np.full(len(q), 0 if r.get('los') else 1)]) for r in json.loads(SP.read_text())]; L = np.concatenate([p for _, p in route]); bij = [(n, i) for n, p in route for i in range(len(p))]

def kruin(r, hoog, z):
    rr = r * 1.12; return rr, rr * (1.08 + z * .3), 2.5 + z * 1.3 + (HOGER if hoog else 0)
def krap(x, y, r, hoog, Q):
    """Kleiner dan 1: de lijn gaat door de kruin."""
    if not len(Q): return 9.
    return min(float(np.sqrt((np.hypot(Q[:, 0] - x, Q[:, 1] - y) / (rr + .35 * Q[:, 3])) ** 2 + ((Q[:, 2] - stam - h * .78) / (h + .35 * Q[:, 3])) ** 2).min()) for rr, h, stam in (kruin(r, hoog, z) for z in (0, .5, 1)))
def stamvrij(x, y, r, hoog, Q):
    """Hoe ver de lijn van de stam blijft, waar die lager vliegt dan de kruin."""
    _, h, stam = kruin(r, hoog, 1); q = Q[Q[:, 2] < stam + h]; return float((np.hypot(q[:, 0] - x, q[:, 1] - y) + .75 * (1 - q[:, 3])).min()) if len(q) else 9.

spul, pad = [], {} # alles waar geen stam in mag staan: x, y en hoeveel ruimte het nodig heeft
for q in lees('plekken', 5): spul.append((q[1] / 40, q[2] / 40, {1: .4, 2: 1.6, 4: 2}.get(int(q[0]), .8)))
for q in lees('dingen', 7):
    if q[0] in (3, 7): spul.append((q[1] / 40, q[2] / 40, 1))
for q in lees('leven', 7):
    x, y = q[1] / 40, q[2] / 40
    if q[0] == 60: pad.setdefault(int(q[5]), []).append((x, y))
    elif q[0] in (0, 1, 4): a, l = q[4] / 400, q[5] / 40; n = max(1, int(l)); spul += [(x + np.cos(a) * l * i / n, y + np.sin(a) * l * i / n, .45) for i in range(n + 1)]
    elif q[0] not in (10, 11, 12, 15, 16): spul.append((x, y, {19: 2.5, 31: 1.6, 30: .9, 2: 1.4}.get(int(q[0]), .6)))
for p in pad.values():
    for i, a in enumerate(p): c = p[(i + 1) % len(p)]; n = max(1, int(np.hypot(c[0] - a[0], c[1] - a[1]))); spul += [(a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n, .7) for k in range(n)]
for soort, plekken in json.loads((D / 'oost.json').read_text()).items() if (D / 'oost.json').exists() else (): spul += [(*p[:2], {'abri': 2, 'container': 1.2, 'rek': 1.4, 'bank': 1}.get(soort, .4)) for p in plekken]
spul = np.array(spul); vrij = lambda x, y: float((np.hypot(spul[:, 0] - x, spul[:, 1] - y) - spul[:, 2]).min())
def kan(x, y, rijbaan):
    i, j = int((x - X0) * PX), int((y - Y0) * PX); return huisv[j, i] > 1.6 and weg[j, i] < rijbaan and wat[max(0, j - 1):j + 2, max(0, i - 1):i + 2].max() < 60

uit, XY, tel = [], rauw[:, :2] / 40, {'opzij': 0, 'hoog': 0, 'rand': 0, 'klein': 0, 'blijft': 0} # rand: een hoge kruin met de stam op de rand van de rijbaan
WIJZE = [('opzij', 0, (1,), np.arange(.4, 2.9, .4)), ('hoog', 1, (1, .9), np.arange(0, 2.9, .4)), ('rand', 1, (1, .85, .7), np.arange(0, 2.7, .2)), ('klein', 0, (.85, .7), np.arange(0, 2.9, .4)), ('opzij', 0, (1, .85), np.arange(3.2, 5, .4)), ('rand', 1, (.6, .5), np.arange(0, 2.7, .2))]
def zoek(i, x, y, r, Q):
    anders, v0 = np.delete(XY, i, 0), vrij(x, y)
    for wijze, hoog, maten, vers in WIJZE:
        for m in maten:
            for ver in vers:
                kand = []
                for h in np.arange(0, 6.283, .2618 if ver else 7):
                    X, Y = round((x + ver * np.cos(h)) * 40) / 40, round((y + ver * np.sin(h)) * 40) / 40
                    if ver and (not kan(X, Y, 225 if wijze == 'rand' else 90) or np.hypot(anders[:, 0] - X, anders[:, 1] - Y).min() < 2.2 or vrij(X, Y) < min(.25, v0)): continue
                    if krap(X, Y, r * m, hoog, Q) >= 1 and stamvrij(X, Y, r * m, hoog, Q) >= (1.35 if wijze == 'rand' else 1.7): kand.append((-vrij(X, Y), X, Y))
                if kand: return wijze, hoog, m, min(kand)
for i, (a, c, v) in enumerate(rauw):
    x, y, r = a / 40, c / 40, (v % 1000) / 40; bijna = np.flatnonzero((np.abs(L[:, 0] - x) < r * 1.2 + 5) & (np.abs(L[:, 1] - y) < r * 1.2 + 5)); Q = L[bijna]
    if v >= 1000 or krap(x, y, r, 0, Q) >= 1: uit.append((a, c, v)); continue
    w = bij[bijna[int(np.hypot(Q[:, 0] - x, Q[:, 1] - y).argmin())]]; best = zoek(i, x, y, r, Q)
    if not best: tel['blijft'] += 1; uit.append((a, c, v)); print('blijft', x, y, w); continue
    wijze, hoog, m, (_, X, Y) = best; tel[wijze] += 1; XY[i] = X, Y; uit.append((round(X * 40), round(Y * 40), hoog * 9000 + round(r * m * 40))); print(f'{wijze} ({x:.1f},{y:.1f}) -> ({X:.1f},{Y:.1f}) maat {m} bij {w[0]} {w[1]}')
z = zlib.compressobj(9, zlib.DEFLATED, -15); (D / 'bomen.txt').write_text(base64.b64encode(z.compress(np.array(uit, '<i2').tobytes()) + z.flush()).decode()); print(len(rauw), 'bomen', tel)
