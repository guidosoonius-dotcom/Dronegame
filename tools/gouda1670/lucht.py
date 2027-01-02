"""Maakt van een panorama van 8192 bij 2048 (gemaakt met Higgsfield) de hemel van 1670: een ochtend met stapelwolken. Gebruik: lucht.py BRON.png
De randen sluiten daarna op elkaar aan en de zon staat precies in het midden. Hoe hoog hij staat komt op het scherm; dat getal gaat in src/gouda1670/beeld/sfeer.ts."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None; U = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/gouda1670/beeld/data')
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255; H, W = a.shape[:2]
l = nd.gaussian_filter(a.min(2)[::4, ::4], 24); m = l[: int(l.shape[0] * .7), l.shape[1] // 4: -l.shape[1] // 4]; y, x = np.unravel_index(m.argmax(), m.shape); x = (x + l.shape[1] // 4) * 4; y *= 4
d = nd.gaussian_filter1d(a[:, 0] - a[:, -1], 6, axis=0); r = 700; w = np.linspace(.5, 0, r) ** 1.5 * .5 / .5 ** 1.5
a[:, :r] -= d[:, None] * w[None, :, None]; a[:, -r:] += d[:, None] * w[::-1][None, :, None]; a = np.roll(np.clip(a, 0, 1), W // 2 - x, 1)
Image.fromarray((a * 255 + .5).astype('u1')).resize((4096, 1024), Image.LANCZOS).save(f'{U}/lucht_dag.webp', quality=80, method=6); Image.new('RGB', (16, 4), (120, 140, 170)).save(f'{U}/leeg.webp', quality=50)
print('zon op kolom', x, 'van', W, 'hoogte in graden', round((1 - y / H) * 90, 1), 'bytes', os.path.getsize(f'{U}/lucht_dag.webp'))
