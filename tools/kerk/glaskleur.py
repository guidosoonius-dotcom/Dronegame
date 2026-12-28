# Maakt van later/glazen.webp een klein bestand met alleen de kleuren: 14 lagen van 64 bij 128 punten, in echt licht. Gebruik: python -I glaskleur.py glazen.webp UIT.f32
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); a = (np.asarray(im).astype(np.float32) / 255) ** 2.2; W, H = im.width // 7, im.height // 2; uit = []
for i in range(14):
    v = a[(i // 7) * H:(i // 7 + 1) * H, (i % 7) * W:(i % 7 + 1) * W]; k = v.reshape(128, H // 128, 64, W // 64, 3).mean((1, 3)); g = k.mean(2, keepdims=True); uit.append(np.clip(g + (k - g) * 1.35, 0, 1))
np.stack(uit).astype(np.float32).tofile(sys.argv[2])
