"""Pakt de gemaakte texturen in tot één vel van 4 bij 4 tegels. Gebruik: platen.py BRONMAP UITBESTAND [kwaliteit]
Volgorde (zie PLAAT in src/beeld/platen.ts): baksteen, pleister, natuursteen, lei, kroos, zes etalages, vier kamers, twee kerkramen, planten, en de dekking van die planten.
Dit maakt het eerste vel. `stof.py ... platen OUDVEL` zet daar de scherpere foto's van de etalages en kamers overheen; dat is het vel dat het spel gebruikt."""
import sys, numpy as np
from PIL import Image
B, U, K = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 74
T = 512; vel = Image.new('RGB', (T * 4, T * 4)); lees = lambda n: Image.open(f'{B}/{n}.png')
lin = lambda a: (a / 255.) ** 2.2
def naadloos(a, r=70):  # laat de randen in elkaar overlopen
    for as_ in (0, 1):
        a = np.moveaxis(a, as_, 0); n = len(a); w = (.5 * np.linspace(1, 0, r) ** 1.5)[:, None, None]; kop, staart = a[:r].copy(), a[n - r:][::-1].copy(); a[:r] = kop * (1 - w) + staart * w; a[n - r:] = (staart * (1 - w) + kop * w)[::-1]; a = np.moveaxis(a, 0, as_)
    return a
def zet(i, im): vel.paste(im.convert('RGB').resize((T, T), Image.LANCZOS), (i % 4 * T, i // 4 * T))
for i in range(4):  # muren en daken: gemiddelde wordt 0,5, zodat de kleur van het pand zelf blijft
    a = np.asarray(lees(i).convert('RGB').resize((T, T), Image.LANCZOS)).astype(float)
    if i == 3: a = naadloos(a, 40)
    l = lin(a); m = l.mean((0, 1)); l = l / m; g = l.mean(2, keepdims=True); l = g + (l - g) * (.62 if i == 0 else .8)
    l = 1 + (l - 1) * (.85 if i == 0 else 1.); laag = np.asarray(Image.fromarray((np.clip(l.mean(2), 0, 4) * 60).astype('u1')).resize((8, 8), Image.BOX).resize((T, T), Image.BICUBIC)).astype(float)[..., None] / 60; l = l / (laag * .7 + .3)  # grote vlekken eruit, die verraden de herhaling
    zet(i, Image.fromarray((np.clip(l * .5, 0, 1) ** (1 / 2.2) * 255).round().astype('u1')))
zet(4, Image.fromarray(naadloos(np.asarray(lees(4).convert('RGB').resize((T, T), Image.LANCZOS)).astype(float)).clip(0, 255).astype('u1')))
for i in range(5, 12): zet(i, lees(i))
zet(12, lees(20)); zet(13, lees(21))
plant, dek = Image.new('RGB', (T, T)), Image.new('L', (T, T)); h = T // 2
for j, n in enumerate((23, 24, 25)):  # bloembak, oeverplanten, klimop: kleur loopt door onder de rand, anders krijgt blad een donkere zoom
    im = lees(n).convert('RGBA'); a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > 40); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).resize((h - 8, h - 8), Image.LANCZOS)
    d = np.asarray(im).astype(float); k, w = d[..., :3] * (d[..., 3:] > 128), (d[..., 3:] > 128) * 1.
    for _ in range(60):
        s = sum(np.roll(k, v, (0, 1)) for v in ((1, 0), (-1, 0), (0, 1), (0, -1))); q = sum(np.roll(w, v, (0, 1)) for v in ((1, 0), (-1, 0), (0, 1), (0, -1))); nieuw = (w == 0) & (q > 0); k = np.where(nieuw, s / np.maximum(q, 1), k); w = np.where(nieuw, 1, w)
    p = (j % 2 * h + 4, j // 2 * h + 4); plant.paste(Image.fromarray(k.clip(0, 255).astype('u1')), p); dek.paste(im.getchannel('A'), p)
zet(14, plant); zet(15, dek)
vel.save(U, quality=K, method=6); import os; print(vel.size, os.path.getsize(U))
