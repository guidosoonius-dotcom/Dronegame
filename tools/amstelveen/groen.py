"""Maakt het blad van Amstelveen: takken met losse blaadjes voor de bomen, en riet en gras voor de oevers en bermen.
groen.py BRON [ZIE.jpg]: in BRON staan tak1.png, tak2.png, riet.png en gras.png, op een egaal blauwe achtergrond."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
B, U = sys.argv[1], os.path.join(os.path.dirname(__file__), '../../src/amstelveen/beeld/data'); T = 512
trap = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda k: k ** 2.2
def knip(n):  # blauw is wat blauwer is dan rood en groen; blad en stengels zijn dat nooit. Terug: kleur maal dekking, en dekking
    d = np.asarray(Image.open(f'{B}/{n}.png').convert('RGB')).astype(np.float32) / 255; warm = np.maximum(d[..., 0], d[..., 1]); a = 1 - trap(d[..., 2] - warm, .03, .52); k = d.copy(); k[..., 2] = np.minimum(k[..., 2], warm * .96)
    vol = (a > .97).astype(np.float32); som, w = k * vol[..., None], vol  # aan de rand schijnt het blauw erdoor: neem daar de kleur van het blad ernaast
    for s in (1.5, 4, 12): g = nd.gaussian_filter(som, (s, s, 0)); h = nd.gaussian_filter(w, s); m = (w < .5) & (h > .02); som[m] = (g / np.maximum(h, 1e-4)[..., None])[m]; w = np.where(m, 1, w)
    return Image.fromarray((np.dstack([np.clip(som, 0, 1), a]) * 255 + .5).astype('u1'), 'RGBA')
def leg(cel, bron, voet, hoek, maat, licht=1., spiegel=False, x=T / 2, y=T - 6):  # zet een spray neer met de voet van zijn steel op (x, y); hoek met de klok mee, maat: beeldpunten in het vak per beeldpunt in de foto
    k = 2; g = maat * k; p = np.asarray(bron).astype(np.float32); p[..., :3] *= p[..., 3:] / 255; im = Image.fromarray((p + .5).astype('u1'), 'RGBA').resize((int(bron.width * g), int(bron.height * g)), Image.BOX); vx, vy = voet[0] * g, voet[1] * g
    if spiegel: im = im.transpose(Image.FLIP_LEFT_RIGHT); vx = im.width - vx
    r = np.radians(hoek); c, s = np.cos(r), np.sin(r); x, y = x * k, y * k; d = im.transform((T * k, T * k), Image.AFFINE, (c, s, vx - c * x - s * y, -s, c, vy + s * x - c * y), Image.BILINEAR)
    laag = np.asarray(d.resize((T, T), Image.BOX)).astype(np.float32) / 255; a = laag[..., 3:]; laag[..., :3] = np.minimum(laag[..., :3], a)
    sch = nd.shift(nd.gaussian_filter(a[..., 0], 7), (9, 4), order=1)[..., None]; cel[..., :3] *= 1 - .45 * sch; cel[..., :3] = cel[..., :3] * (1 - a) + laag[..., :3] * licht; cel[..., 3:] = cel[..., 3:] * (1 - a) + a
def af(cel, rand=8):  # kleur los van de dekking, doorgetrokken tot onder de rand
    a = np.clip(cel[..., 3], 0, 1); r = np.minimum(np.minimum(np.arange(T), np.arange(T)[::-1]) / rand, 1); a = a * r[None] * np.minimum(np.arange(T) / rand, 1)[:, None]; w = (a > .5).astype(np.float32); k = cel[..., :3] / np.maximum(cel[..., 3:], .02) * w[..., None]
    for s in (1, 2, 4, 8, 16, 32, 64, 128): g = nd.gaussian_filter(w, s); f = nd.gaussian_filter(k, (s, s, 0)) / np.maximum(g, 1e-5)[..., None]; m = (w < .5) & (g > .004); k[m] = f[m]; w = np.where(m, 1, w)
    return np.clip(k, 0, 1), a
def vel(cellen, naam, q):  # links de kleur, rechts de dekking
    h, b = len(cellen), len(cellen[0]); k = np.zeros((h * T, b * T, 3), np.float32); a = np.zeros((h * T, b * T), np.float32)
    for j in range(h):
        for i in range(b): k[j * T:j * T + T, i * T:i * T + T], a[j * T:j * T + T, i * T:i * T + T] = cellen[j][i]
    Image.fromarray((np.concatenate([k, np.repeat(a[..., None], 3, 2)], 1) * 255 + .5).astype('u1')).save(f'{U}/{naam}.webp', quality=q, method=6); w = a > .5; print(naam, os.path.getsize(f'{U}/{naam}.webp'), 'dekking', [[round(float(c[1].mean()), 3) for c in r] for r in cellen], 'kleur', lin(k[w]).mean(0).round(3)); return k, a
t1, t2 = knip('tak1'), knip('tak2'); V1, V2 = (1012, 1832), (1470, 345)  # waar de stelen beginnen
def kleur(k, doel):  # zelfde gemiddelde als het blad van Gouda, dan kloppen de tinten in de shader; geel en groen door elkaar blijft
    d = np.asarray(k).astype(np.float32) / 255; w = d[..., 3] > .5; m = lin(d[w][:, :3]).mean(0); d[..., :3] = np.clip(d[..., :3] * (np.array(doel) / m) ** (1 / 2.2), 0, 1); return Image.fromarray((d * 255 + .5).astype('u1'), 'RGBA')
oud = np.asarray(Image.open(os.path.join(os.path.dirname(__file__), '../../src/beeld/data/tak_blad.webp')).convert('RGB')).astype(np.float32) / 255; w = oud[:, 1024:, 0] > .5; doel = lin(oud[:, :1024][w]).mean(0); doel = doel * 1.2; print('Gouds blad', doel.round(3), 'dekking', (oud[:, 1024:, 0] > .42).mean().round(3))
t1, t2 = kleur(t1, doel), kleur(t2, doel)
def nieuw(): return np.zeros((T, T, 4), np.float32)
cellen = []
for lagen in ([(t2, V2, 158, .24, .60), (t2, V2, 100, .19, .7), (t1, V1, 0, .284)], [(t1, V1, -10, .285, .58), (t2, V2, 150, .255), (t1, V1, 40, .20, .92), (t1, V1, -48, .20, .92)], [(t2, V2, 176, .24, .62, True), (t2, V2, 118, .26, .62), (t1, V1, 9, .285, 1., True)], [(t1, V1, 12, .28, .58, True), (t2, V2, -146, .25, 1., True), (t1, V1, -40, .21, .92), (t1, V1, 50, .19, .9)]):
    c = nieuw()
    for s in lagen: leg(c, *s)
    cellen.append(af(c))
def pol(n, vak):  # riet en gras vullen hun vak helemaal, met de voet op de onderrand; de shader geeft ze hun eigen breedte en hoogte terug
    p = np.asarray(knip(n).crop(vak)).astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = nieuw(); d = np.asarray(Image.fromarray((p + .5).astype('u1'), 'RGBA').resize((T - 14, T - 8), Image.BOX)).astype(np.float32) / 255; c[8:, 7:T - 7] = d; c[..., :3] = np.minimum(c[..., :3], c[..., 3:]); return af(c)
k2, a2 = vel([[pol('riet', (70, 300, 1990, 1925)), pol('gras', (90, 390, 1990, 1790))]], 'berm', 58)
if os.environ.get('ALLEEN') == 'berm': k, a = k2, a2
else: k, a = vel([cellen[:2], cellen[2:]], 'tak_blad', 60)
if len(sys.argv) > 2:
    g = np.full_like(k, .62); z = g * (1 - a[..., None]) + k * a[..., None]; Image.fromarray((np.concatenate([z, np.repeat(a[..., None], 3, 2)], 1) * 255).astype('u1')).save(sys.argv[2], quality=88)
