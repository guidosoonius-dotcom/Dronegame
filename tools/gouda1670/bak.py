"""Bakt Gouda in 1670: water, erven, tuinen, straten, kaden, huizen en bomen. Gebruik: bak.py WERKMAP UITMAP
Leest bron.json (muur, water, percelen en huisplaatsen, nagemeten op de open kaarten van Gouda Tijdmachine; de tuinen komen uit de stadskaart van Blaeu, 1649) en schrijft grond.webp, kade.txt, huizen.txt en bomen.txt.
Alles in meters ten opzichte van de Markt, net als Gouda van nu: x oost, y noord. Het licht komt daarna uit hoogte.mjs en licht.py."""
import base64, json, math, os, sys, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S, O = sys.argv[1:3]; HIER = os.path.dirname(os.path.abspath(__file__)); B = json.load(open(HIER + '/bron.json')); os.makedirs(S, exist_ok=True); os.makedirs(O, exist_ok=True); sys.path.insert(0, HIER + '/../gouda1450')
from contourlijn import contouren
X0, Y0, SIZE, N, Q, K = -640., -560., 1020., 2560, 40, 3; PX = N / SIZE # KAART in src/gouda1670/kaart.ts
m = lambda R: [(a / 10, b / 10) for a, b in R]; rnd = np.random.default_rng(1670)
def pak(naam, data): z = zlib.compressobj(9, zlib.DEFLATED, -15); t = base64.b64encode(z.compress(data) + z.flush()); open(f'{O}/{naam}.txt', 'wb').write(t); print(naam, len(data), '->', len(t))
P = lambda R: [((x - X0) * PX * K, (y - Y0) * PX * K) for x, y in R]
def laag(vlakken=(), lijnen=(), gaten=()): # vlakken en brede lijnen, drie keer fijner getekend
    im = Image.new('L', (N * K, N * K), 0); d = ImageDraw.Draw(im)
    for v in vlakken: d.polygon(P(v), fill=255)
    for v in gaten: d.polygon(P(v), fill=0)
    for L, b in lijnen:
        q = P(L); w = b * PX * K; d.line(q, fill=255, width=int(w)); [d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255) for x, y in q]
    return np.asarray(im.resize((N, N), Image.BOX)).astype(np.float32) / 255
def ruis(f, s): r = nd.gaussian_filter(rnd.standard_normal((N // f, N // f)).astype(np.float32), s); r = np.asarray(Image.fromarray(r).resize((N, N), Image.BICUBIC)); return np.clip(.5 + r / r.std() * .22, 0, 1)
stad, rond, muur = (m(B[k]) for k in ('stad', 'rond', 'muur')); erven = [m(r) for r in B['erven']]; binnen = laag([stad])
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); xx = X0 + (xx + .5) / PX; yy = Y0 + (yy + .5) / PX

# ---- water
gewoon = [m(w[0]) for w in B['water'] if len(w) == 1]; wat = laag(gewoon)
for w in B['water']:
    if len(w) > 1: wat = np.maximum(wat, laag([m(w[0])], gaten=[m(r) for r in w[1:]]))
# de hoek bij de Potterspoort: de haven en de bruggen van nu eruit, het Bolwerk van toen erin (verdedigingswerken, Gouda Tijdmachine)
GOUWE = [(-660, -126), (-640, -115), (-628, -107), (-617, -97), (-601, -77), (-580, -41), (-553, 3), (-545, 14), (-531, 27), (-515, 39), (-495, 50), (-474, 60), (-463, 65), (-452, 72), (-446, 79), (-430, 98), (-408, 121), (-378, 96), (-418, 44), (-438, 19), (-454, -31), (-459, -92), (-488, -92), (-488, -78), (-492, -52), (-497, -44), (-506, -43), (-517, -25), (-521, -20), (-527, -17), (-533, -20), (-542, -28), (-550, -38), (-567, -63), (-588, -90), (-612, -115), (-627, -126), (-640, -132), (-660, -142)]
BOLWERK = [(-464, 38), (-465, 42), (-468.5, 42), (-487, 29), (-496, 20), (-498, 10), (-485, -29), (-490, -37), (-485, -45), (-480, -41), (-457, 21), (-459, 29)]
hoek = (xx < -443) & (yy > -92) & (yy < 80) & (xx < -378); wat = np.where(hoek & (binnen < .5), laag([GOUWE]), wat); bolwerk = laag([BOLWERK]); wat = np.minimum(wat, 1 - bolwerk)
# de muur staat recht in het water; alleen bij de Dijkspoort ligt er een groene strook voor
ring = laag([rond + muur]); voet = laag(lijnen=[(rond[3:], 15)]) * (1 - ring); poorten = laag(lijnen=[([(-28, 423), (-4, 421)], 14), ([(333, 100), (345, 86)], 14)]); wat = np.maximum(wat, voet * (1 - poorten) * (yy < 430))
wat = np.where((ring > .5) & (((laag(lijnen=[(rond, 20)]) > .5) & (binnen < .5)) | (laag(lijnen=[(rond, 5)]) > .5)), 0, wat); binnen = np.maximum(binnen, ring) # binnen de muur loopt de grond door tot aan de stenen
BOOG = [(-424, 44), (-412, 34)]; wat = np.maximum(wat, laag(lijnen=[([(-430, 49), (-418, 39), (-408, 33)], 5.6)])) # de boog voor de schepen door de muur, naast de poort
# water dat nu onder een weg verdwijnt, liep toen onder een brug door: Turfmarkt, Nonnenwater, Nieuwehaven en de sloot achter de Vismarkt
wat = np.maximum(wat, laag(lijnen=[([(-366, 35), (-386, 15)], 8), ([(-334, -56), (-315, -37)], 10), ([(-268, -53), (-287, -70)], 8), ([(-34, -170), (-19, -181)], 4.5)]))
# de Donkere Sluis: een gewelf van 4,66 meter breed onder de straat door. De straat zelf ligt er als brug overheen (src/gouda1670/stad/sluis.ts)
SLUISVAK = [(46, -134), (25.6, -156.2), (38, -168), (58.4, -145.8)]; wat = np.where(laag([SLUISVAK]) > .5, 0, wat); wat = np.maximum(wat, laag(lijnen=[([(27, -137), (57, -164.9)], 5.3)]))
# de zuidelijke vishal staat op een stuk kade dat vooruitsteekt in de Gouwe: de perceelkaart geeft de plek, Blaeu de lengte van dertig meter
VISKADE = [(-61.7, -202.9), (-36.6, -182.4), (-30.6, -189.6), (-55.8, -210.1)]; NOORDKADE = [(-64, -196.5), (-37.5, -175.1), (-41.1, -170.6), (-67.6, -192)]; wat = np.where(laag([VISKADE, NOORDKADE]) > .5, 0, wat)
smal = nd.distance_transform_edt(wat > .5) / PX; breed = nd.maximum_filter(smal, int(9 * PX)) # halve breedte van het water waar je bij staat

# ---- tuinen en erven
MARKT = [(4, 4), (8, 60), (0, 95), (40, 98), (60, 84), (80, 50), (72, 24), (66, -2), (46, -16), (40, -20), (20, -32), (8, -32)]
erf = laag(erven) * (1 - laag([MARKT])) * binnen; tuin = laag([m(t) for t in B['tuinen']]); VLEK = ruis(8, 3)
groen = np.where(binnen > .5, erf * np.where(tuin > .5, .94, np.where(VLEK > .60, .62, np.where(VLEK > .42, .42, .22))), np.where(tuin > .5, .95, .84)); groen = np.where(bolwerk > .5, .30 + .5 * (VLEK > .5), groen)
KERKHOF = [(46, -58), (48, -74), (60, -66), (110, -70), (166, -62), (168, -72), (166, -108), (150, -114), (110, -108), (60, -108), (48, -98), (44, -84)]; kerkhof = laag([KERKHOF]); groen = np.maximum(groen, kerkhof * (.55 + .4 * (VLEK > .45)))
KAAL = [[(-236, -274), (-230, -279), (-229, -303), (-236, -311), (-247, -308), (-256, -296), (-256, -284), (-246, -277)]]; kaal = np.maximum(laag(KAAL), laag(lijnen=[([(-440, 24), (-424, 27), (-411, 24), (-396, 18)], 7), ([(-471, 31), (-456, 26.5)], 6), ([(-236, -309), (-226, -317), (-212, -319), (-199, -310)], 3)])); groen *= 1 - .9 * nd.gaussian_filter(kaal, 2) # het erf van de pottenbakker en de straat door de Potterspoort zijn platgelopen
wal = laag(lijnen=[(rond, 24)]) * binnen * (1 - erf); groen = np.maximum(groen, nd.gaussian_filter(wal, 2) * .78) # de aarden wal achter de muur

# ---- straat: b is een spoor voor karren. In het hart 1, naar de rand toe .2; de shader legt de twee groeven waar b rond de .55 is
straat = (binnen > .5) & (erf < .5) & (wat < .5) & (wal < .5); d = nd.distance_transform_edt(straat) / PX; kam = d >= nd.maximum_filter(d, 5) - .02 # de kam van de afstandskaart is het midden van de straat
kam &= (d > .9) & (d < 7); hart = nd.binary_closing(kam, iterations=3); af = nd.distance_transform_edt(~hart) / PX; t = np.clip(1 - af / 1.9, 0, 1); spoor = np.where(straat & (t > 0), .2 + .8 * t, 0)
# wegen buiten de muur: het jaagpad langs de Gouwe en de singels liggen vlak langs het water, daarachter tuinen en weiland
buitenwater = (wat > .5) & (binnen < .5) & (breed > 5); db = nd.distance_transform_edt(~buitenwater) / PX; weg = (binnen < .5) & (bolwerk < .5) & (wat < .5) & (db < 7.2) & (yy > -470); b_ = np.clip(1 - np.abs(db - 4) / 1.9, 0, 1); spoor = np.where(weg & (b_ > 0), .2 + .8 * b_, spoor); groen = np.where(weg, np.clip((np.abs(db - 4) - 1.5) * .6, .05, .8), groen)
LIJNEN = [([(-490, -60), (-520, -66), (-560, -84), (-600, -120)], 4.4), ([(-466, 52), (-470, 70), (-500, 92), (-560, 130), (-640, 170)], 4), ([(-470, 32), (-452, 25), (-437, 25)], 4), ([(-474, 30), (-487, 12), (-483, -30)], 4), ([(-16, 410), (-16, 470)], 5)]
for L, b in LIJNEN:
    im = Image.new('L', (N, N), 255); ImageDraw.Draw(im).line([((x - X0) * PX, (y - Y0) * PX) for x, y in L], fill=0, width=1); q = np.clip(1 - nd.distance_transform_edt(np.asarray(im) > 0) / PX / (b / 2), 0, 1); spoor = np.maximum(spoor, np.where(q > 0, .2 + .8 * q, 0))
# waar al stenen liggen: rond de Markt, langs de Haven en rond de Hoornbrug; op de andere kaden een pad van klinkers in het midden voor de paarden
HAVEN = [(10, -128), (42, -151), (57, -165), (93.8, -201), (113, -225), (133.7, -261), (159, -309), (216.5, -417), (247, -465), (258, -488)]; BINNENGOUWE = [(-412, 37), (-350, 0), (-293, -62), (-262, -98), (-211, -152), (-160, -205), (-117, -222), (-78, -212), (-34, -176), (14, -138)]
bij = lambda L, r: laag(lijnen=[(L, 2 * r)]) > .5
steen = straat & (bij(HAVEN, 18) | bij([(10, -128), (24, -112), (28, -88), (26, -60), (18, -34)], 7) | bij([(4, 0), (-4, -60), (-2, -110)], 6) | bij([(80, 60), (84, 96), (96, 131)], 9) | bij([(-10, 100), (-4, 150), (-10, 240), (-16, 400)], 5) | bij([(100, 48), (180, 62), (337, 94)], 5))
pad_ = straat & (bij(BINNENGOUWE, 17) | bij([(-10, 100), (-136, 233)], 4)) & (af < 1.15) & (VLEK > .3)
nieuw = laag([[(38, 97), (36, 78), (52, 66), (78, 66), (86, 78), (88, 112), (80, 118), (60, 116)]]) > .5 # rond de Waag liggen net nieuwe klinkers
steen |= straat & nieuw; steen |= pad_; steen &= ~((VLEK > .74) & ~nieuw)
steen |= straat & (bij([(-66, -218), (-26, -187)], 6.5) | bij([(-78, -205), (-34, -172)], 6.5) | (laag([SLUISVAK]) > .5)) # onder en rond de vishallen, en de straat over de Donkere Sluis
wat2 = np.where(steen & (wat < .2), .22, wat); spoor = np.where(nieuw, 0, spoor); groen = np.where(spoor > .1, groen * .25, groen) * (1 - np.clip(wat * 1.2, 0, 1)); groen = np.where(steen, 0, groen)

# ---- vloeiende oevers, zoals tools/stad/grond.py
g = np.dstack([nd.gaussian_filter(wat2, 1.0), nd.gaussian_filter(groen, 1.8), nd.gaussian_filter(spoor, .8)]).astype(np.float32); g[..., 0] = np.where(wat2 > .3, np.clip((g[..., 0] - .5) * 1.5 + .5, 0, 1), np.clip(g[..., 0], 0, 1)); g = np.round(np.clip(g, 0, 1) * 24) / 24
Image.fromarray(np.round(g * 255).astype(np.uint8)).save(O + '/grond.webp', lossless=True, quality=100, method=6); print('grond', os.path.getsize(O + '/grond.webp'))
Image.fromarray(np.round(g[::-1] * 255).astype(np.uint8)).save(S + '/grond.png')

# ---- kaden: langs elk water een stukje wand, water rechts. 0 bakstenen kade, 1 zachte oever, 2 voet van de muur, 3 houten beschoeiing, 4 kade aan de Haven (daar zakt het water met de eb)
def ver(p, L): # afstand tot een lijn
    b = 1e9
    for (ax, ay), (bx, by) in zip(L, L[1:]): vx, vy = bx - ax, by - ay; t = max(0, min(1, ((p[0] - ax) * vx + (p[1] - ay) * vy) / (vx * vx + vy * vy))); b = min(b, math.hypot(p[0] - ax - t * vx, p[1] - ay - t * vy))
    return b
VERLAAT = [(-297, -70), (-262, -98)]; HAVENLIJN = [(45, -153), *HAVEN[2:]]; BOLW = [(-485, -45), (-480, -41), (-457, 21), (-459, 29), (-465, 42), (-468.5, 42)]; VEER = [(85, -540), (150, -533), (205, -510), (262, -484), (300, -492), (380, -478)]; seg = []
dicht = lambda A, c: A[min(N - 1, max(0, int((c[1] - Y0) * PX))), min(N - 1, max(0, int((c[0] - X0) * PX)))]
ij = nd.distance_transform_edt(binnen < .5) / PX
for R in contouren(g[..., 0], .5003): # net naast een rekenstap, anders loopt de lijn door hoekpunten en valt hij in stukjes
    R = [(X0 + (x + .5) / PX, Y0 + (y + .5) / PX) for x, y in R]
    for a, b in zip(R, R[1:]):
        c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); l = math.dist(a, b)
        if l < .05 or min(a[0], b[0]) < X0 + 1 and max(a[0], b[0]) < X0 + 1 or max(a[1], b[1]) < Y0 + 1 or min(a[0], b[0]) > X0 + SIZE - 1 or min(a[1], b[1]) > Y0 + SIZE - 1: continue
        in_ = dicht(binnen, c) > .5
        if ver(c, BOLW) < 3: s = 3
        elif ver(c, [*rond[2:]]) < 4.5: s = 2
        elif ver(c, VEER) < 14: s = 3
        elif ver(c, HAVENLIJN) < 14 and in_: s = 4
        elif ver(c, VERLAAT) < 12: s = 3
        elif not in_: s = 1
        else: s = 0 if dicht(breed, c) > 2.2 else 3
        seg.append((a, b, s))
pak('kade', np.array([[round(v * Q) for v in (*a, *b)] + [s] for a, b, s in seg], '<i2').tobytes()); print('oever', len(seg), 'stukken;', [round(sum(math.dist(a, b) for a, b, s in seg if s == k)) for k in range(5)], 'meter')

# ---- huizen: plek van de voorgevel, richting naar achter, breedte en diepte
W = lambda x, y: wat[int(np.clip((y - Y0) * PX, 0, N - 1)), int(np.clip((x - X0) * PX, 0, N - 1))]
H = [(x / 10, y / 10, ux / 1000, uy / 1000, b / 10, l / 10, e / 10) for x, y, ux, uy, b, l, h, e in B['huizen']]; 
def inl(p, R): # punt in veelhoek
    d = False
    for (ax, ay), (bx, by) in zip(R, R[1:] + R[:1]):
        if (ay > p[1]) != (by > p[1]) and p[0] < (bx - ax) * (p[1] - ay) / (by - ay) + ax: d = not d
    return d
# plekken die een eigen bouwer hebben: stadhuis, Waag, kerk, visbanken, de gang naar het pottenbakkerserf met zijn uitgang, en het hoekhuis bij de Nonnenbrug
VAK = [[(38, 12), (36, 44), (70, 44), (70, 12)], [(56, 82), (56, 106), (82, 106), (80, 80)], [(44, -56), (64, -46), (136, -44), (170, -60), (170, -106), (60, -110), (44, -104)], [(-78, -198), (-36, -167), (-22, -188), (-62, -220)], [(-336, -36), (-322, -40), (-326, -50), (-340, -46)], [(20, -160), (36, -150), (50, -140), (30, -128), (18, -136)]]
GANG = [((-226, -266), (-238.5, -282.5), 4.4), ((-212, -317), (-176, -296), 3.8)] # as en halve breedte die vrij blijft
def raakt(h, a, b, r): # blijft er langs deze lijn genoeg ruimte over?
    x, y, ux, uy, B, l, _ = h
    return any(ver((x + ux * t - uy * s, y + uy * t + ux * s), [a, b]) < r for t in np.linspace(0, l, 8) for s in np.linspace(-B / 2, B / 2, 5))
H = [h for h in H if not any(inl((h[0] + h[2] * t, h[1] + h[3] * t), v) for v in VAK for t in (.5, min(h[5] * .5, 6))) and not any(raakt(h, *g) for g in GANG)]
# straten waar je laag doorheen vliegt: een huis dat te ver naar voren staat schuift een stukje naar achter
STRAAT = [([(-136, -315.5), (-130.6, -309.6), (-123, -303.1), (-116, -296.6), (-108, -289.2), (-102.3, -283.6), (-99.3, -279.2), (-99.9, -274.4), (-104.2, -267.3), (-108.6, -257.6), (-112.2, -250), (-114.6, -243), (-116, -236)], 2.15)]
def schuif(h):
    for lijn, r in STRAAT:
        if min(math.dist(h[:2], p) for p in lijn) > 22: continue
        for d in np.arange(0, 3.3, .15):
            k = (h[0] + h[2] * d, h[1] + h[3] * d, *h[2:5], max(5, h[5] - d * .5), h[6])
            if not any(raakt(k, a, b, r) for a, b in zip(lijn, lijn[1:])): break
        else: return None
        h = k
    return h
H = [h for h in map(schuif, H) if h]
# buiten de Potterspoort: herbergen, tuinhuisjes langs het jaagpad en de huizen van de Wachtelstraat (Blaeu, 1649; de precieze plekken zijn een eigen keuze)
JAAG = [(-601, -77), (-580, -41), (-553, 3), (-531, 27), (-495, 50), (-463, 65), (-430, 98), (-395, 134), (-340, 186), (-280, 240)]; ZUID = [(-550, -38), (-567, -63), (-588, -90), (-612, -115)]; r = np.random.default_rng(3)
def langs(L, kant, stap, af_, kans, b0, b1, diep):
    for a, b in zip(L, L[1:]):
        l = math.dist(a, b); vx, vy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = -vy * kant, vx * kant
        for k in range(int(l // stap)):
            if r.random() > kans: continue
            s = (k + .5) * stap + (r.random() - .5) * stap * .3; H.append((a[0] + vx * s + nx * af_, a[1] + vy * s + ny * af_, nx, ny, b0 + r.random() * (b1 - b0), diep, diep + 20))
langs(JAAG, 1, 23, 9.5, .62, 4, 6, 7); langs(ZUID, 1, 6.2, 9, .9, 5, 6.2, 11); langs([(-492, -58), (-489, -88), (-490, -150)], -1, 6.3, 9, .85, 5, 6.2, 10); H += [(-538, -36, .25, -.97, 9, 8, 20), (-529, -33.6, .25, -.97, 8.4, 8, 20)]
droog = lambda h: all(W(h[0] + h[2] * t - h[3] * s, h[1] + h[3] * t + h[2] * s) < .5 for t in (.8, min(h[5], 6)) for s in (-h[4] * .4, h[4] * .4)); H0 = H; H = [h for h in H if droog(h)]
# erbij, achteraan de lijst zodat elk ander huis zijn eigen gevel houdt: rijen die Blaeu (1649) tekent maar die op de perceelkaart van 1832 al weg zijn, en huizen waarvan de voorgevel net in het water viel
NIEUW = [(-62.1, -216.9, .67, -.75, 5.1, 10), (-58.3, -214.4, .68, -.74, 4.8, 14), (-48.2, -206.5, .67, -.74, 7.8, 14), (-43.3, -202.3, .71, -.71, 5.6, 11), (-37.2, -197.1, .71, -.7, 4.2, 13), (-31.1, -190.8, .7, -.71, 5.4, 9), (-66.3, -219.5, .66, -.75, 5.2, 12), (-53.6, -210.7, .67, -.745, 6.1, 13), (-34.4, -194, .71, -.705, 3.9, 11)] # de rij achter de zuidelijke vishal; de brede is branderij Het Compas
mol = lambda t, b, l: NIEUW.append((142.2 + .735 * t, -155.7 + .678 * t, -.678, .735, b, l)); [mol(*q) for q in ((3, 5.2, 6), (8.4, 5.3, 8.5), (13.9, 5.4, 10), (19.5, 5.5, 10), (25.1, 5.4, 10), (30.6, 5.2, 9))] # de noordkant van de Molenwerf
NIEUW += [(134.8, -129.2, 1, -.04, 5.2, 8.5), (134.2, -134.5, 1, -.04, 5.2, 8.5), (134.1, -139.8, 1, -.04, 5.2, 8)] # langs het water achter de kerk
NIEUW += [(P_[0] + 9.2 * .562, P_[1] - 9.2 * .827, -.562, .827, b, 9) for P_, b in (((141.2, -118.1), 5), ((145.5, -115.2), 5), ((150, -112.1), 5.4), ((154.6, -109), 5.2))] # met hun achterkant in het water
NIEUW += [(116.2, -176.7, -.66, .75, 5.2, 8), (120.2, -173.2, -.66, .75, 5.2, 8), (124.2, -169.7, -.66, .75, 5.3, 8), (128.3, -166.1, -.66, .75, 5.2, 6.5)] # tussen de Haven en het water
NIEUW += [(58.8, 126.6, .17, .985, 6.4, 14.5), (65, 128.4, .2, .98, 4.8, 11.5), (93.4, 115.3, .49, .87, 5, 11), (97.8, 112.8, .49, .87, 5, 11), (117.9, 92.2, .83, .56, 6, 9.6), (122, 85.8, .86, .5, 5.4, 9.6)] # achter de Waag
def over(p, q): # hoe ver twee huizen in elkaar steken
    hoek = lambda h: np.array([(h[0] - h[3] * s + h[2] * t, h[1] + h[2] * s + h[3] * t) for s, t in ((-h[4] / 2, 0), (h[4] / 2, 0), (h[4] / 2, h[5]), (-h[4] / 2, h[5]))]); A, B_ = hoek(p), hoek(q); m = 9
    for ux, uy in (p[2:4], q[2:4]):
        for n in ((ux, uy), (-uy, ux)): a, b = A @ n, B_ @ n; m = min(m, a.max() - b.min(), b.max() - a.min())
    return m
for h in H0:
    if droog(h) or any(math.dist(h[:2], p) < 1 for p in ((-438.2, 20.8), (61.5, 143.6), (66.5, 142.9))): continue
    for d in np.arange(.2, 3.2, .2):
        k = (h[0] + h[2] * d, h[1] + h[3] * d, *h[2:5], max(5, h[5] - d), h[6])
        if droog(k):
            if all(over(k, n) < .35 for n in [*H, *NIEUW] if math.dist(k[:2], n[:2]) < 32): NIEUW.append(k[:6])
            break
H += [(x, y, ux / math.hypot(ux, uy), uy / math.hypot(ux, uy), b, l, l + 4) for x, y, ux, uy, b, l in NIEUW]
pak('huizen', np.array([[round(x * Q), round(y * Q), round(math.atan2(uy, ux) * 10000), round(b * Q), round(l * Q), round(e * Q)] for x, y, ux, uy, b, l, e in H], '<i2').tobytes()); print('huizen', len(H))

# ---- bomen: fruitbomen in de tuinen, jonge bomen langs de singels, wilgen in het land en een paar jonge lindes aan de Haven
T = []; vol = np.maximum(np.maximum(wat, np.where(steen, 1, 0)), (spoor > .25) * 1.)
bezet = Image.new('L', (N, N), 0); db2 = ImageDraw.Draw(bezet)
for x, y, ux, uy, b, l, e in H: w = b / 2 + 1.2; db2.polygon([((x + ux * t - uy * s - X0) * PX, (y + uy * t + ux * s - Y0) * PX) for t, s in ((-3, -w), (l + 1.5, -w), (l + 1.5, w), (-3, w))], fill=255)
bezet = np.asarray(bezet) > 0
def plant(x, y, r_, soort, ruimte, tussen=4.6):
    i, j = int((x - X0) * PX), int((y - Y0) * PX); k = int(ruimte * PX)
    if not (k < i < N - k and k < j < N - k) or bezet[j - k:j + k + 1, i - k:i + k + 1].any() or (vol[j - k:j + k + 1, i - k:i + k + 1] > .4).any() or any(abs(x - a) < tussen and abs(y - b) < tussen for a, b, *_ in T): return
    T.append((x, y, r_, soort))
for _ in range(5200):
    x, y = X0 + rnd.random() * SIZE, Y0 + rnd.random() * SIZE; i, j = int((x - X0) * PX), int((y - Y0) * PX)
    if tuin[j, i] > .5 and binnen[j, i] > .5: plant(x, y, 1.5 + rnd.random() * 1.2, int(rnd.choice([1, 2, 3])), 1.6)
    elif erf[j, i] > .5 and rnd.random() < .16: plant(x, y, 1.4 + rnd.random(), int(rnd.choice([1, 2, 3, 6])), 2)
    elif binnen[j, i] < .5 and bolwerk[j, i] < .5 and rnd.random() < (.30 if tuin[j, i] > .5 else .07): plant(x, y, 1.9 + rnd.random() * 1.4, int(rnd.choice([1, 3, 4, 4, 6])), 2.4, 6)
def rij(L, stap, af_, r_, soort, kans=.9):
    for a, b in zip(L, L[1:]):
        l = math.dist(a, b); vx, vy = (b[0] - a[0]) / l, (b[1] - a[1]) / l
        for k in range(int(l // stap)):
            if rnd.random() < kans: s = (k + .5) * stap; plant(a[0] + vx * s - vy * af_, a[1] + vy * s + vx * af_, r_ + rnd.random() * .5, soort, .5)
rij(JAAG, 7.5, 6.9, 1.5, 6, .8); rij([(-500, 92), (-395, 170), (-280, 276)], 8, 0, 1.6, 6); rij([(64, -195), (100, -252), (146, -322), (196, -424)], 21, 0, 1.3, 6, .7); rij([(92, -180), (128, -240), (168, -302), (226, -418)], 24, 0, 1.3, 6, .7)
for a in range(16): plant(-545 + rnd.random() * 30, -62 + rnd.random() * 24, 2 + rnd.random(), 6, 1.6) # de boomgaard tegenover het Bolwerk
for a in range(9): plant(60 + a * 12.5 + rnd.random() * 4, -104.5 - rnd.random() * 2.5, 2.3 + rnd.random() * .8, 6, 1.5) # lindes op het kerkhof
pak('bomen', np.array([[round(x * Q), round(y * Q), round(r_ * 40) + 1000 * s] for x, y, r_, s in T], '<i2').tobytes()); print('bomen', len(T))
