"""Waddinxveen: haalt de ronde plantgaten uit de bestrating waar geen boom meer staat, omdat snoei.py hem uit de vlieglijn heeft gehaald of verzet.
Draai na snoei.py: python3 -I tools/waddinxveen/boomspiegels.py src/waddinxveen/stad/data    Schrijft grond.webp opnieuw (zonder verlies); een tweede keer verandert er niets meer."""
import base64, sys, zlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = Path(sys.argv[1]); a = np.asarray(Image.open(D/'grond.webp').convert('RGB')).copy(); N = len(a); M = 1600 / N # rij 0 is het zuiden
b = np.frombuffer(zlib.decompress(base64.b64decode((D/'bomen.txt').read_text()), -15), np.int16).reshape(-1, 3) / 40
groen = (a[..., 1] >= 115) & (a[..., 0] < 200); L, n = nd.label(groen); vak = nd.find_objects(L); weg = 0
for i, (sy, sx) in enumerate(vak, 1):
    hier = L[sy, sx] == i; opp = hier.sum() * M * M
    if opp > 3.6 or max(hier.shape) * M > 2.7: continue # een plantgat is hooguit twee meter breed
    y, x = np.argwhere(hier).mean(0) + [sy.start, sx.start]; X, Y = (x + .5) * M - 800, (y + .5) * M - 800
    if np.hypot(b[:, 0] - X, b[:, 1] - Y).min() < 2.2: continue
    ruim = (slice(max(0, sy.start - 4), sy.stop + 4), slice(max(0, sx.start - 4), sx.stop + 4)); dit = L[ruim] == i; ring = nd.binary_dilation(dit, iterations=4) & ~nd.binary_dilation(dit, iterations=1)
    om = a[ruim][ring].astype(int); steen = (om[:, 1] < 60) & (om[:, 0] < 60)
    if steen.mean() < .97: continue # alleen midden in de bestrating
    vul = nd.binary_dilation(dit, iterations=1); a[ruim][vul] = np.median(om[steen], 0); weg += 1
if weg: Image.fromarray(a).save(D/'grond.webp', lossless=True, quality=100, method=6)
print('lege plantgaten dichtgestraat:', weg, 'grond.webp', (D/'grond.webp').stat().st_size)
