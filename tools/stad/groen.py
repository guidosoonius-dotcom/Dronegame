"""Legt gras waar de kaart alleen verharding kent, met de paden erdoorheen. Mag vaker draaien: het resultaat blijft hetzelfde. Gebruik: groen.py DATAMAP X0 Y0 MAAT

De museumtuin achter de Sint-Jan is op de basiskaart een wit vlak; op de luchtfoto is het een dichte tuin. Draai dit na grond.py."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1]; X0, Y0, M = map(float, sys.argv[2:5]); P = D + '/grond.webp'
a = np.asarray(Image.open(P).convert('RGB')).astype(np.float32) / 255; N = a.shape[0]; F = 4
GRAS = [
    [(72.6, -118.6), (80.2, -115), (91.2, -115.2), (91.2, -122.1), (96.4, -122.1), (96.4, -115.4), (103.2, -115.6), (103.6, -125), (101.6, -126.6), (101.6, -128.8), (100, -130), (99.6, -132.2), (101.4, -138.4), (96, -140.6), (91.5, -142.2), (90, -138), (87.5, -133), (86.6, -126), (84, -125.4), (77.6, -129.6), (73.8, -128.6), (67.3, -122.8)], # de museumtuin
    [(118.6, -130.4), (120, -127.9), (122.8, -127.3), (125.2, -128.9), (125.9, -131.8), (124.6, -134.4), (121.8, -135.2), (119.4, -133.6)], # rond de kastanje op de binnenplaats
]
PAD = [(1.6, [(108, -127.7), (102, -127.6), (97, -127.2), (92.7, -125.5), (89, -123), (84, -122.4), (77.5, -123.6), (66, -123.4)]), (1.2, [(95.2, -126.4), (93.4, -130.2), (92.8, -134.2), (95.4, -139), (96.2, -141)])]
px = lambda p: ((p[0] - X0) / M * N * F, (p[1] - Y0) / M * N * F) # de grondkaart begint in het zuiden, net als de andere kaarten
m = Image.new('L', (N * F, N * F), 0); t = ImageDraw.Draw(m)
for g in GRAS: t.polygon([px(p) for p in g], fill=255)
for b, l in PAD: t.line([px(p) for p in l], fill=0, width=round(b / M * N * F), joint='curve')
v = nd.gaussian_filter(np.asarray(m.resize((N, N), Image.BOX)).astype(np.float32) / 255, 1.1); v = np.round(np.clip((v - .5) * 1.5 + .5, 0, 1) * 20) / 20
v *= np.clip(1 - 2 * a[..., 0], 0, 1); a[..., 1] = np.maximum(a[..., 1], v); a[..., 2] = np.minimum(a[..., 2], 1 - v)
Image.fromarray(np.round(a * 255).astype(np.uint8)).save(P, lossless=True, quality=100, method=6); print('gras gelegd:', int((v > .5).sum() * (M / N) ** 2), 'm2,', os.path.getsize(P), 'bytes')
