"""Maakt van het blokkenwerk uit hoogte.mjs een hoogtekaart met schaduw, en laat tools/stad/licht.py daar het ochtendlicht op bakken. Gebruik: licht.py WERKMAP UITMAP [stralen]"""
import os, subprocess, sys
import numpy as np
from pathlib import Path
from scipy import ndimage as nd
W, O = Path(sys.argv[1]), sys.argv[2]; X0, Y0, MAAT, N = -640., -560., 1020., 2048; PX = N / MAAT; AZ, EL = 114, 44 # het midden van de vlucht, zie src/gouda1670/beeld/sfeer.ts
T = np.fromfile(W / 'stad.f32', '<f4').reshape(-1, 3, 3).astype(np.float64); T = np.stack([T[..., 0], -T[..., 2], T[..., 1]], -1)
# onder een open dak door valt gewoon licht: de boog in de muur, de visbanken, de sluis onder de straat en de Waag
m = T[..., :2].mean(1); onder = np.zeros(len(T), bool)
for x, y, r in ((-420, 41, 7), (-45, -201, 26), (42, -151, 13), (69, 93, 10)): onder |= np.hypot(m[:, 0] - x, m[:, 1] - y) < r
T = T[~(onder & (T[..., 2].min(1) > 1.6) & (T[..., 2].max(1) < 7))]; H = np.zeros((N, N), np.float32)
for t in T:
    p = (t[:, :2] - [X0, Y0]) * PX - .5; a, b, c = p; dd = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if abs(dd) < 1e-6: continue
    lo = np.maximum(np.floor(p.min(0)).astype(int), 0); hi = np.minimum(np.ceil(p.max(0)).astype(int) + 1, N)
    if (hi <= lo).any(): continue
    y, x = np.mgrid[lo[1]:hi[1], lo[0]:hi[0]]; u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / dd; v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / dd
    m = (u >= -.02) & (v >= -.02) & (u + v <= 1.02); z = t[0, 2] + u * (t[1, 2] - t[0, 2]) + v * (t[2, 2] - t[0, 2]); s = H[lo[1]:hi[1], lo[0]:hi[0]]; s[m] = np.maximum(s[m], z[m])
H = nd.grey_opening(H, 2) # masten en palen zijn geen muren
d = np.array([np.sin(np.radians(AZ)), np.cos(np.radians(AZ))]); t = np.tan(np.radians(EL)); Z = H.copy(); s = .5
while s < N and s * t / PX < 60: Z = np.maximum(Z, nd.shift(Z, (-d[1] * s, -d[0] * s), order=1, cval=0) - s / PX * t); s *= 2
(W / 'city').mkdir(exist_ok=True); np.savez(W / 'city/bake.npz', H=H, Z=Z); print('hoogtekaart', H.max().round(1), 'm, bebouwd', (H > 1).mean().round(3), flush=True)
hier = Path(__file__).resolve().parent.parent; subprocess.run([sys.executable, hier / 'stad/licht.py', W, O, sys.argv[3] if len(sys.argv) > 3 else '96', str(X0), str(Y0), str(MAAT), '510', str(AZ), str(EL)], check=True, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})
