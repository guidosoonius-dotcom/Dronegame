"""Bakt Gouda in 1450: water, erven, straten met karrensporen, oevers, huizen en bomen. Gebruik: bak.py WERKMAP UITMAP
Leest bron.json (muur, water, percelen en huisplaatsen, nagemeten op de open kaarten van Gouda Tijdmachine en het Streekarchief, CC0) en schrijft grond.webp, kade.txt, huizen.txt en bomen.txt.
Alles in meters ten opzichte van de Markt, net als Gouda van nu: x oost, y noord. Het licht komt daarna uit hoogte.mjs en licht.py."""
import json, math, struct, sys, zlib, base64, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S, O = sys.argv[1:3]; HIER = os.path.dirname(os.path.abspath(__file__)); B = json.load(open(HIER + '/bron.json')); os.makedirs(S, exist_ok=True); os.makedirs(O, exist_ok=True)
X0, Y0, SIZE, N, Q, K = -420., -720., 1020., 2560, 40, 3; PX = N / SIZE # KAART in src/gouda1450/kaart.ts
m = lambda R: [(a / 10, b / 10) for a, b in R]; rnd = np.random.default_rng(1450)
def pak(naam, data): z = zlib.compressobj(9, zlib.DEFLATED, -15); t = base64.b64encode(z.compress(data) + z.flush()); open(f'{O}/{naam}.txt', 'wb').write(t); print(naam, len(data), '->', len(t))
P = lambda R: [((x - X0) * PX * K, (y - Y0) * PX * K) for x, y in R]
def laag(vlakken=(), lijnen=(), gaten=()): # vlakken en brede lijnen, vier keer fijner getekend
    im = Image.new('L', (N * K, N * K), 0); d = ImageDraw.Draw(im)
    for v in vlakken: d.polygon(P(v), fill=255)
    for v in gaten: d.polygon(P(v), fill=0)
    for L, b in lijnen:
        q = P(L); w = b * PX * K; d.line(q, fill=255, width=int(w)); [d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255) for x, y in q]
    return np.asarray(im.resize((N, N), Image.BOX)).astype(np.float32) / 255
stad, rond, muur, gracht = (m(B[k]) for k in ('stad', 'rond', 'muur', 'kasteelgracht')); erven = [m(r) for r in B['erven']]

# ---- water. De IJssel is hier ruim honderd meter breed; de overkant is getekend, niet gemeten
NOORD = [(560, -470), (520, -472), (455, -483), (433, -481), (411, -483), (396, -488), (372, -479), (352, -470), (343, -452), (330, -474), (300, -479), (270, -484), (262, -486)]
KADE = [(239, -476), (240, -486), (250, -500), (241, -511.5), (220, -524.5), (194, -535.5), (165, -546.5), (140, -552.5), (100, -560.5)] # houten kade aan het Veerstal
WEST = [(60, -575), (-20, -600), (-100, -628), (-200, -668), (-320, -716), (-420, -756)]; ZUID = [(-420, -905), (-200, -800), (-60, -745), (100, -688), (240, -648), (380, -618), (520, -600), (600, -594)]
ijssel = [(600, -468), *NOORD, (262, -500), *KADE[2:], *WEST, *ZUID]
gouwe = [(16, -140), (-20, -168), (-60, -196), (-110, -215), (-170, -190), (-215, -110), (-235, -20), (-240, 90), (-235, 200)]
haven = [(238, -460), (244, -474), (240, -486), (250, -500), (262, -506), (268, -486), (262, -482), (256, -468), (250, -458)] # de havenmond
eiland = [(424, -396), (424, -419), (413, -444), (397, -462), (375, -475), (359, -480), (353, -468), (364, -449), (382, -424), (400, -404)]
bolwerk = [(425, -385), (450, -434), (441, -453), (421, -471), (396, -489), (372, -479), (357, -484), (343, -452), (362, -430), (395, -395)]
buiten = np.maximum(laag([ijssel, bolwerk]), laag(lijnen=[([(118, -500), *rond, (362, -430), (352, -442)], 84)])); buiten = np.minimum(buiten, 1 - laag([eiland]))
VEER = [(240, -486), (250, -500), (241, -511.5), (220, -524.5), (194, -535.5), (165, -546.5), (140, -552.5), (100, -560.5), (60, -575), (40, -560), (110, -515), (122, -506), (151, -507), (186, -504), (215, -497), (239, -489)] # het Veerstal: de strook buiten de muur
binnen = laag([stad]); veer = laag([VEER]); wat = np.minimum(np.minimum(buiten, 1 - binnen), 1 - veer)
KERKHOF = [(30, -58), (60, -52), (120, -52), (140, -80), (132, -112), (60, -120), (36, -112)]
wat = np.maximum(wat, laag([m(w[0]) for w in B['water']], gaten=[m(r) for w in B['water'] for r in w[1:]]) * (1 - laag([KERKHOF]))); wat = np.maximum(wat, laag([haven, gracht], [(gouwe, 15)]))
DAM = [(118, -500), (74, -512), (40, -522)] # de weg uit de Dijkspoort over de gracht, op een brug: daar loopt het water onderdoor

VOORSTAD = [(74, -512), (44, -520), (4, -530), (-50, -546), (-110, -566)] # de dijk met de huizen van de schippers

# ---- groen: buiten de stad weiland, op de erven gras en moestuin
MARKT = [(4, 4), (8, 60), (0, 95), (40, 95), (60, 80), (80, 50), (72, 24), (66, -2), (46, -16), (40, -20), (20, -32), (8, -32)]
erf = laag(erven) * (1 - laag([MARKT])); kerkhof = laag([KERKHOF]); groen = np.maximum((1 - binnen) * (1 - veer), kerkhof * .9)
GEEL = nd.gaussian_filter(rnd.standard_normal((N // 8, N // 8)).astype(np.float32), 3); GEEL = np.asarray(Image.fromarray(GEEL).resize((N, N), Image.BICUBIC)); GEEL = np.clip(.5 + GEEL / GEEL.std() * .22, 0, 1)
leeg = laag([[(-470, -190), (-440, 60), (-330, 160), (-250, 150), (-300, 40), (-330, -110), (-300, -170), (-230, -250), (-150, -370), (-260, -400)]]) * binnen * (1 - erf); groen = np.maximum(groen, nd.gaussian_filter(leeg, 3) * .7) # in de westhoek is nog weinig bebouwd
groen = np.maximum(groen, erf * np.where(GEEL > .55, .85, np.where(GEEL > .38, .55, .3)))
kasteel = laag([[(262, -482), (268, -456), (296, -449), (324, -444), (332, -470), (300, -478)]]); groen *= 1 - kasteel # de binnenplaats is aarde
dijk = nd.gaussian_filter(laag(lijnen=[(VOORSTAD, 13.5)]), 3); groen *= 1 - .96 * np.clip(dijk * 1.15 + (GEEL - .5) * .5 * (dijk > .02), 0, 1) # tussen de huizen van de voorstad is het gras kapotgereden

# ---- straat: b is een spoor voor karren. In het midden 1, naar de rand toe .2; de shader legt de twee groeven waar b rond de .55 is
SPOREN = [ # (lijn, breedte)
 ([(-150, -577), (-110, -566), (-50, -546), (4, -530), (44, -520), (74, -512), (118, -500), (112, -484), (104, -470)], 4), # dijk, brug, poort
 ([(122, -512), (140, -528), (165, -533), (194, -523), (220, -512), (233, -502)], 5), ([(130, -545), (165, -537), (200, -524), (236, -506)], 4), # Veerstal
 ([(232, -478), (214, -446), (203, -424), (176, -372), (146, -312), (130, -280), (104, -240), (78, -198), (52, -170), (30, -150)], 4.2), # west van de haven
 ([(248, -452), (230, -418), (202, -364), (174, -308), (160, -280), (132, -238), (106, -196), (76, -156), (50, -132)], 4.2), # oost van de haven
 ([(50, -132), (34, -118), (24, -92), (20, -60), (26, -34)], 4.2), ([(30, -150), (14, -126), (0, -96), (-4, -60), (2, -30)], 4), # naar de Markt
 ([(26, -34), (48, -12), (66, 6), (78, 34), (66, 60), (46, 82), (22, 100), (-4, 150), (-10, 240), (-14, 330), (-16, 422)], 4.2), # Markt en Kleiweg
 ([(2, -30), (6, 10), (8, 44), (4, 74), (22, 100)], 4), ([(78, 34), (120, 48), (180, 62), (260, 78), (337, 94)], 4), ([(6, 10), (-60, 6), (-130, 10), (-220, 18), (-330, 24), (-437, 25)], 4)]
spoor = np.zeros((N, N), np.float32); jj, ii = np.mgrid[0:N, 0:N]
for L, b in SPOREN:
    lijn = Image.new('L', (N, N), 255); q = [((x - X0) * PX, (y - Y0) * PX) for x, y in L]; ImageDraw.Draw(lijn).line(q, fill=0, width=1); d = nd.distance_transform_edt(np.asarray(lijn) > 0) / PX
    t = np.clip(1 - d / (b / 2), 0, 1); spoor = np.maximum(spoor, np.where(t > 0, .2 + .8 * t, 0))
vast = laag([MARKT]) ; spoor *= (1 - wat); erfweg = (erf < .5) | (vast > .5); spoor = np.where(erfweg | (veer > .5) | (binnen < .5), spoor, 0)
steen = laag([[(8, -6), (26, -6), (28, 6), (6, 6)]], [([(217 + 14 * math.cos(.49), -420 + 14 * math.sin(.49)), (217 + 20 * math.cos(.49), -420 + 20 * math.sin(.49))], 5)]) # voor de oude hal lag bestrating (1437)
wat = np.where(steen > .5, np.maximum(wat, .22), wat); groen = np.where(spoor > .1, groen * .25, groen) * (1 - wat)

# ---- vloeiende oevers, zoals tools/stad/grond.py
g = np.dstack([wat, groen, spoor]); g = np.dstack([nd.gaussian_filter(g[..., 0], 1.5), nd.gaussian_filter(g[..., 1], 2.2), nd.gaussian_filter(g[..., 2], .8)]); g[..., 0] = np.clip((g[..., 0] - .5) * 1.5 + .5, 0, 1); g = np.round(np.clip(g, 0, 1) * 24) / 24
Image.fromarray(np.round(g * 255).astype(np.uint8)).save(O + '/grond.webp', lossless=True, quality=100, method=6); print('grond', os.path.getsize(O + '/grond.webp'))
Image.fromarray(np.round(g[::-1] * 255).astype(np.uint8)).resize((1280, 1280)).save(S + '/grond.png')

# ---- oevers: langs elk water een stukje wand, water rechts. Soort 0 is een houten kade, 1 een zachte oever, 2 de voet van een muur
from contourlijn import contouren
def ver(p, L): # afstand tot een lijn
    b = 1e9
    for (ax, ay), (bx, by) in zip(L, L[1:]): vx, vy = bx - ax, by - ay; t = max(0, min(1, ((p[0] - ax) * vx + (p[1] - ay) * vy) / (vx * vx + vy * vy))); b = min(b, math.hypot(p[0] - ax - t * vx, p[1] - ay - t * vy))
    return b
HAVEN = [(244, -474), (217, -420), (161, -309), (146, -283), (92, -197), (36, -141), (16, -140)]; seg = []
for R in contouren(g[..., 0], .5):
    R = [(X0 + (x + .5) / PX, Y0 + (y + .5) / PX) for x, y in R]
    for a, b in zip(R, R[1:]):
        c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); l = math.dist(a, b)
        if l < .05 or min(a[0], b[0]) < X0 + 1 and max(a[0], b[0]) < X0 + 1 or max(a[1], b[1]) < Y0 + 1: continue
        hout = ver(c, KADE) < 3 or ver(c, HAVEN) < 14 and ver(c, [(256, -468), (262, -482), (268, -486)]) > 6 or (ver(c, gouwe) < 10 and c[1] < 120)
        i, j = int((c[0] - X0) * PX), int((c[1] - Y0) * PX); s = 0 if hout else 1
        if s == 1 and binnen[min(N - 1, max(0, j)), min(N - 1, max(0, i))] > .5 and ver(c, [(118, -500), *rond]) > 4 and ver(c, m(B['kasteelgracht'])) > 4: s = 0 if rnd.random() < .6 else 1
        seg.append((a, b, s))
pak('kade', np.array([[round(v * Q) for v in (*a, *b)] + [s] for a, b, s in seg], '<i2').tobytes()); print('oever', len(seg), 'stukken;', [round(sum(math.dist(a, b) for a, b, s in seg if s == k)) for k in range(3)], 'meter')

# ---- huizen: plek van de voorgevel, richting naar achter, breedte en diepte
W = lambda x, y: wat[int(np.clip((y - Y0) * PX, 0, N - 1)), int(np.clip((x - X0) * PX, 0, N - 1))]
H = []
for x, y, ux, uy, b, l in B['huizen']:
    x, y, ux, uy, b, l = x / 10, y / 10, ux / 1000, uy / 1000, b / 10, l / 10
    if math.hypot(x - 44, y - 18) < 24 or (8 < x < 25 and -30 < y < 4): continue
    H.append((x, y, ux, uy, b, l))
r = random = np.random.default_rng(7)
for i, (a, b) in enumerate(zip(VOORSTAD, VOORSTAD[1:])): # de voorstad van de schippers buiten de Dijkspoort: plekken zijn een eigen keuze
    n = int(math.dist(a, b) // 8.5); vx, vy = (b[0] - a[0]) / math.dist(a, b), (b[1] - a[1]) / math.dist(a, b)
    for k in range(n):
        for z in (1, -1):
            if r.random() < .22: continue
            s = (k + .5) * 8.5; H.append((a[0] + vx * s - vy * z * (6.5 + r.random()), a[1] + vy * s + vx * z * (6.5 + r.random()), -vy * z, vx * z, 5 + r.random() * 1.6, 13))
H = [h for h in H if all(W(h[0] + h[2] * t - h[3] * s, h[1] + h[3] * t + h[2] * s) < .5 for t in (.8, min(h[5], 9)) for s in (-h[4] * .4, h[4] * .4))]
pak('huizen', np.array([[round(x * Q), round(y * Q), round(math.atan2(uy, ux) * 10000), round(b * Q), round(l * Q)] for x, y, ux, uy, b, l in H], '<i2').tobytes()); print('huizen', len(H))

# ---- bomen: fruitbomen op de erven, wilgen, elzen en een enkele populier buiten de muur (bijna geen bomen in de straat)
T = []; vrij = np.maximum(np.maximum(wat, spoor * 2), 0)
bezet = Image.new('L', (N, N), 0); db = ImageDraw.Draw(bezet)
for x, y, ux, uy, b, l in H: d = min(l, 14) + 2; w = b / 2 + 1.4; db.polygon([((x + ux * t - uy * s - X0) * PX, (y + uy * t + ux * s - Y0) * PX) for t, s in ((-3, -w), (d, -w), (d, w), (-3, w))], fill=255)
bezet = np.asarray(bezet) > 0
def plant(x, y, r_, soort, ruimte):
    i, j = int((x - X0) * PX), int((y - Y0) * PX); k = int(ruimte * PX)
    if not (k < i < N - k and k < j < N - k) or bezet[j - k:j + k + 1, i - k:i + k + 1].any() or (vrij[j - k:j + k + 1, i - k:i + k + 1] > .4).any() or any(abs(x - a) < 5 and abs(y - b) < 5 for a, b, *_ in T): return
    T.append((x, y, r_, soort))
for x, y, ux, uy, b, l in H:
    for _ in range(2):
        if l > 28 and rnd.random() < .5: q = 18 + rnd.random() * (l - 20); plant(x + ux * q + (rnd.random() - .5) * 2, y + uy * q, 1.7 + rnd.random() * 1.1, int(rnd.choice([1, 2, 3])), 2)
for _ in range(900):
    x, y = X0 + rnd.random() * SIZE, Y0 + rnd.random() * SIZE; i, j = int((x - X0) * PX), int((y - Y0) * PX)
    if binnen[j, i] > .1 or veer[j, i] > .1 or groen[j, i] < .6: continue
    dicht = nd.maximum(wat[max(0, j - 26):j + 26, max(0, i - 26):i + 26]) > .5 # langs een sloot staan ze eerder
    if rnd.random() < (.55 if dicht else .16): plant(x, y, 1.9 + rnd.random() * 1.4, 4 if rnd.random() < .7 else 5, 2.5)
for a in range(7): plant(52 + a * 13 + rnd.random() * 4, -55 - rnd.random() * 3, 2.6 + rnd.random(), 6, 2) # lindes en iepen op het kerkhof
pak('bomen', np.array([[round(x * Q), round(y * Q), round(r_ * 40) + 1000 * s] for x, y, r_, s in T], '<i2').tobytes()); print('bomen', len(T))
