"""Maakt van fotorealistische bouwstoffen (gemaakt met Higgsfield) naadloze texturen met reliëf, en van drie panorama's een hemel. Gebruik: stof.py BRONMAP UITMAP [wat,wat,...]
BRONMAP/<naam>/a.png is het origineel. Per stof komt er een kleurbeeld van hooguit 1024 bij 1024 (gemiddeld 0,5 in lineair licht, zodat het pand zijn eigen kleur houdt)
en in hoogte.webp per stof een hoogtekaart van 512 bij 512; de browser rekent daar het reliëf uit. De volgorde staat in VOLGORDE en in src/beeld/stof.ts.
wat: een stof, lucht, tak, platen of hoogte (dat laatste voegt de losse hoogtekaarten samen)."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
B, U = sys.argv[1], sys.argv[2]; TMP = U + '/los'
T, R = 1024, 512
# Wat een foto van een meter breed laat zien is fijner dan je vliegend ooit ziet: die worden kleiner bewaard. De grafische chip tekent ze weer op 1024.
MAAT = {'gras': 768, 'klinker': 768, 'handvorm': 768, 'dakpan': 768, 'schors': 640}
VOLGORDE = ['baksteen', 'handvorm', 'pleister', 'zandsteen', 'lei', 'dakpan', 'klinker', 'gras', 'schors', 'sneeuw', 'blad']
lees = lambda n: np.asarray(Image.open(f'{B}/{n}/a.png').convert('RGB')).astype(np.float32) / 255
lin, srgb = (lambda a: np.power(np.clip(a, 0, 1), 2.2)), (lambda a: np.power(np.clip(a, 0, 1), 1 / 2.2))
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
glad = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')
trap = lambda a, x, y: (lambda t: t * t * (3 - 2 * t))(np.clip((a - x) / (y - x), 0, 1))

def naad(a, uit):
    """Kort de breedte in tot `uit` en last de randen aan elkaar langs de weg met het minste verschil. Zo loopt de naad door de voegen."""
    r = a.shape[1] - uit
    if r < 4: return a[:, :uit]
    p, q = a[:, uit:uit + r], a[:, :r]; e = nd.gaussian_filter(((p - q) ** 2).sum(2), 1.5); c = e.copy()
    for y in range(1, len(c)): c[y] += nd.minimum_filter1d(c[y - 1], 3, mode='nearest')
    s = np.zeros(len(c), int); s[-1] = np.argmin(c[-1, 4:-4]) + 4
    for y in range(len(c) - 2, -1, -1): m = max(0, s[y + 1] - 1); s[y] = m + np.argmin(c[y, m:s[y + 1] + 2])
    w = trap(np.arange(r)[None, :] - s[:, None], -5., 5.)[..., None]; uitb = a[:, :uit].copy(); uitb[:, :r] = p * (1 - w) + q * w; return uitb
def rondom(a, b, h): return np.moveaxis(naad(np.moveaxis(naad(a, b), 0, 1), h), 0, 1)
def maat(a, t): return np.stack([np.asarray(Image.fromarray(a[..., i]).resize((t, t), Image.LANCZOS)) for i in range(a.shape[2])], 2) if a.ndim == 3 else np.asarray(Image.fromarray(a).resize((t, t), Image.LANCZOS))
def vlak(l, sigma, k):  # haalt grote vlekken eruit; die verraden de herhaling
    g = np.stack([glad(l[..., i], sigma) for i in range(3)], 2); return l * (g.mean((0, 1)) / g) ** k
def norm(l, kleur=1., m=.5):
    l = l / l.mean((0, 1)); g = l.mean(2, keepdims=True); return np.clip((g + (l - g) * kleur) * m, 0, 1)
fijn = lambda L, a, b: glad(L, a) - glad(L, b)
def bereik(h, lo=.5, hi=99.5): a, b = np.percentile(h, [lo, hi]); return np.clip((h - a) / (b - a), 0, 1)

def steen(n, b, h, voeg):  # metselwerk: de voeg is licht en grijs en ligt terug
    a = rondom(lees(n), b, h); a = maat(a, T); l = lin(a); L = lum(a); S = (a.max(2) - a.min(2)) / (a.max(2) + 1e-3)
    m = trap(S, voeg[0], voeg[1]) if voeg[0] < voeg[1] else 1 - trap(S, voeg[1], voeg[0]); m = np.maximum(m, trap(glad(L, 1), voeg[3], voeg[2])); m = trap(glad(m, 1.6), .35, .75)
    ho = glad(m, 1.3) * .8 + fijn(L, .8, 5) * .9 + glad(np.where(m > .5, fijn(L, 6, 40), 0), 3) * .3
    return norm(vlak(l, 150, .55), .9), bereik(ho)
def zand():
    a = maat(rondom(lees('zandsteen'), 2048, 2048), T); L = lum(a); y, x = np.mgrid[0:T, 0:T]; rij = T / 10; blok = T / 6
    d = fijn(L, .9, 9); r = np.abs((y / rij + .5) % 1 - .5) * rij; ho = trap(r, .5, 6) * .55 + d * 1.8 + trap(L - glad(L, 14), -.12, .02) * .5
    return norm(vlak(lin(a), 170, .5), .9), bereik(glad(ho, .7))
def dak(n, kol, rij, vlakker):  # dakbedekking: elke rij ligt over de volgende heen
    a = lees(n)[:1024, :1024]; L = lum(a); kb, rh = 1024 / kol, 1024 / rij; ys, xs = np.mgrid[0:int(rh), 0:int(kb)]
    M = np.mean([nd.map_coordinates(L, [ys + j * rh, xs + i * kb], order=1, mode='wrap') for i in range(kol) for j in range(rij)], 0); M = nd.gaussian_filter(M, 1.5, mode='wrap')
    Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32); Mg = nd.map_coordinates(M, [Y % rh, X % kb], order=1, mode='wrap')
    l = lin(a); l = l * ((M.mean() / Mg) ** (2.2 * vlakker))[..., None]; return a, l, L, M, Y, X, kb, rh
def pan():
    a, l, L, M, Y, X, kb, rh = dak('dakpan', 5, 4, .62)
    p = M[int(rh * .25):int(rh * .75)].mean(0); p = p - p.mean(); golf = np.cumsum(p); golf -= np.linspace(0, golf[-1], len(golf)); golf = nd.gaussian_filter1d(golf, 5, mode='wrap'); golf = (golf - golf.min()) / np.ptp(golf)
    rand = np.array([np.argmin(nd.gaussian_filter1d(M[:, x], 2, mode='wrap')) for x in range(M.shape[1])]); rand = nd.median_filter(rand, 21, mode='wrap')
    e = rand[np.minimum((X % kb).astype(int), len(rand) - 1)]; zaag = ((Y - e) / rh) % 1
    h = golf[np.minimum((X % kb).astype(int), len(golf) - 1)] * .75 + zaag * .45 + fijn(L / np.maximum(lum(srgb(l) * 0 + a), .05), 1, 6) * .0 + fijn(L, 1, 6) * .25
    return norm(vlak(l, 200, .4), .92), bereik(glad(h, 1.2), .2, 99.8)
def lei():
    a, l, L, M, Y, X, kb, rh = dak('lei', 6, 10, .25); r = nd.gaussian_filter1d(L.mean(1).reshape(1024), 2, mode='wrap'); rij = np.array([r[(np.arange(int(rh)) + int(j * rh)) % 1024] for j in range(10)]).mean(0); e = int(np.argmin(rij))
    zaag = ((Y - e) / rh) % 1; h = zaag * .55 + fijn(L, .8, 7) * 1.6 + trap(L - glad(L, 10), -.10, .0) * .35
    return norm(vlak(l, 200, .4), .9), bereik(glad(h, .8), .3, 99.7)
def klink():
    a = lees('klinker')[:1024, :1024]; L = lum(a); S = (a.max(2) - a.min(2)) / (a.max(2) + 1e-3); Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32); c = 1024 / 12
    best, waar = 1e9, (0, 0)  # zoek waar het raster van de stenen begint: daar is het donker
    vg = trap(glad(L, 1.5), .16, .30); lijn = 1 - vg
    for dy in range(0, int(c), 3):
        for dx in range(0, int(c), 3):
            i, j = np.floor((X - dx) / c), np.floor((Y - dy) / c); fx, fy = (X - dx) / c - i, (Y - dy) / c - j; k = (i - j) % 6; h = k < 3
            lang = np.where(h, k + fx, (5 - k) + fy if False else (k - 3) + 0 * fy + fy); d = np.where(h, np.minimum(np.minimum(fy, 1 - fy), np.where(k == 0, fx, np.where(k == 2, 1 - fx, 1))), np.minimum(np.minimum(fx, 1 - fx), 1)); s = (lijn * (d > .22)).mean()
            if s < best: best, waar = s, (dx, dy)
    print('klinker raster', waar, round(float(best), 4), 'steek', round(c, 2)); h = glad(vg, 2.2) * .8 + glad(vg, 9) * .35 + fijn(L, 1, 6) * .5
    return norm(vlak(lin(a), 200, .35), .95), bereik(h, .3, 99.7)
def grond(n, b=2048, kleur=1., s=170, k=.6, korrel=(.8, 9)):
    a = maat(rondom(lees(n), b, b), T); L = lum(a); return norm(vlak(lin(a), s, k), kleur), bereik(glad(fijn(L, *korrel), .6))
def schors():
    a = maat(rondom(lees('schors'), 896, 896), T); L = lum(a); return norm(vlak(lin(a), 120, .6), .95), bereik(glad(L - glad(L, 40), 1.2) + fijn(L, 1, 6) * .5)
def sneeuw():
    a = maat(rondom(lees('sneeuw'), 1856, 1856), T); L = lum(a); l = lin(a); l = l / l.mean((0, 1)); g = l.mean(2, keepdims=True); g = 1 + (g / glad(g[..., 0], 160)[..., None] - 1) * 1.1
    return np.clip((g + (l - l.mean(2, keepdims=True)) * .6) * .62, 0, 1), bereik(glad(L, 1.4) - glad(L, 90) + fijn(L, 1.4, 10) * .8, .3, 99.7)
def rgba(im, t):  # verkleinen met de dekking als gewicht, zodat de achtergrond niet door de rand schemert; daarna loopt de kleur door onder de rand
    d = np.asarray(im.convert('RGBA')).astype(np.float32) / 255; a = d[..., 3]; v = np.stack([maat(d[..., i] * a, t) for i in range(3)] + [maat(a, t)], 2); a = np.clip(v[..., 3], 0, 1)
    k = np.where(a[..., None] > .02, v[..., :3] / np.maximum(a, .02)[..., None], 0); w = (a > .5).astype(np.float32); uit, som = k * w[..., None], w.copy(); basis = uit.copy()
    for s in (1, 2, 4, 8, 16, 32, 64, 128): g = nd.gaussian_filter(w, s, mode='nearest'); f = np.stack([nd.gaussian_filter(basis[..., i], s, mode='nearest') for i in range(3)], 2) / np.maximum(g, 1e-5)[..., None]; m = (som < .5) & (g > .003); uit[m] = f[m]; som[m] = 1
    return np.clip(uit, 0, 1), a
def blad():  # gevallen blad: de hoogtekaart is hier de dekking
    k, a = rgba(Image.open(f'{B}/blad/a.png'), T); return lin(k), a

def lucht():
    Image.MAX_IMAGE_PIXELS = None; tekst = []
    for n, z in (('goud', .4893), ('schemer', .4893), ('winter', .5088)):
        a = lees('lucht_' + n); H, W = a.shape[:2]; d = nd.gaussian_filter1d(a[:, 0] - a[:, -1], 6, axis=0); r = 500; w = np.linspace(.5, 0, r) ** 1.5 * .5 / .5 ** 1.5
        a[:, :r] -= d[:, None] * w[None, :, None]; a[:, -r:] += d[:, None] * w[::-1][None, :, None]; a = np.clip(a, 0, 1); a = np.roll(a, int(round((.5 - z) * W)), 1)  # de zon komt precies in het midden
        im = Image.fromarray((a * 255 + .5).astype('u1')).resize((4096, 1024), Image.LANCZOS); im.save(f'{U}/lucht_{n}.webp', quality=82, method=6)
        l = lin(np.asarray(im.resize((256, 64), Image.BOX)).astype(np.float32) / 255); m = l.max(2, keepdims=True); l = l * (1 + 3 * m ** 4); el = (1 - (np.arange(64) + .5) / 64) * np.pi / 2; az = ((np.arange(256) + .5) / 256 - .5) * 2 * np.pi; E, A = np.meshgrid(el, az, indexing='ij')
        D = {'boven': np.sin(E), 'zon': np.cos(E) * np.cos(A), 'weg': -np.cos(E) * np.cos(A), 'zij': np.abs(np.cos(E) * np.sin(A))}  # licht uit de hemel per kijkrichting, voor de schaduwkanten
        for r_, c in D.items(): g = np.maximum(c, 0) * np.cos(E); v = (l * g[..., None]).sum((0, 1)) / (np.cos(E) * np.maximum(c, 0)).sum(); tekst.append(f'{n:8s} {r_:6s} {v.round(3).tolist()}')
        print(n, os.path.getsize(f'{U}/lucht_{n}.webp'))
    print('\n'.join(tekst))
def knip(naam):  # haalt een foto los van zijn knalroze achtergrond; ook de schaduw daarop verdwijnt, want die is net zo roze
    d = np.asarray(Image.open(f'{B}/{naam}/a.png').convert('RGB')).astype(np.float32) / 255; r, g, b = d[..., 0], d[..., 1], d[..., 2]; roze = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), .04); a = 1 - trap(roze, .10, .62)
    k = np.stack([np.minimum(r, g * (1.06 + .5 * trap(1 - b / np.maximum(g, .02), .08, .35))), g, np.minimum(b, g * 1.02)], 2); return Image.fromarray((np.dstack([k, a]) * 255 + .5).astype('u1'), 'RGBA')
def takken():  # vier volle takken per beeld, elk uit een waaier van losse twijgen; de steel staat steeds midden onder. Wat achter ligt krijgt schaduw van wat ervoor hangt
    rnd = np.random.default_rng(5)
    for n, uit, waaier in [x for x in (('tak_blad', 'tak_blad', [(-46, .62, .80), (44, .60, .80), (-20, .74, .84), (24, .72, .84), (2, .80, .92), (-32, .46, .9), (33, .46, .92), (4, .52, 1.)]), ('tak_winter', 'tak_kaal', [(-34, .74, .8), (31, .72, .85), (-3, .94, 1.)])) if x[1] in os.environ.get('TAK', x[1])]:
        im = Image.open(f'{B}/{n}/a.png').convert('RGBA'); h = im.width // 2; twijg = []
        for i in range(4):  # knip de twijg los met de voet van de steel midden onder in een vierkant
            q = im.crop((i % 2 * h, i // 2 * h, (i % 2 + 1) * h, (i // 2 + 1) * h)); a = np.asarray(q)[..., 3] > 40; lab, k = nd.label(nd.binary_dilation(a, iterations=6)); gr = np.bincount(lab.ravel()); gr[0] = 0; a &= lab == gr.argmax(); ys, xs = np.nonzero(a); steel = xs[ys > ys.max() - 14].mean()
            v = Image.new('RGBA', (2 * h, 2 * h)); v.paste(q, (int(h - steel), int(h - ys.max()))); twijg.append((v, h / (ys.max() - ys.min())))  # de voet ligt nu precies in het midden van het vel
        vel = Image.new('RGBA', (2 * T, 2 * T))
        if uit == 'tak_kaal':  # de onderste twee vakken zijn voor de kerstboom: een sparrentak met een beetje sneeuw en een met veel
            for i, (naam, maat_) in enumerate((('spar1', 1.), ('spar2', 1.03))): im = knip(naam); g = int((T - 36) * maat_); vel.paste(im.resize((g, g), Image.LANCZOS).crop((max(0, g // 2 - T // 2 + 18), g - T + 22 if g > T - 22 else 0, min(g, g // 2 + T // 2 - 18), g)), (i * T + max(18, T // 2 - g // 2), T + max(22, T - g)))
        for i in range(2 if uit == 'tak_kaal' else 4):
            cel = np.zeros((T, T, 4), np.float32); schaal = 1.
            for nr, (hoek, maat_, licht) in enumerate(waaier):
                tw, f = twijg[(i + nr) % 4]; hoek += rnd.uniform(-7, 7); z = maat_ * (T - (110 if n == 'tak_blad' else 50)) / h * f; g = int(2 * h * z); r = tw.resize((g, g), Image.LANCZOS)
                if rnd.random() < .5: r = r.transpose(Image.FLIP_LEFT_RIGHT)
                r = r.rotate(hoek, Image.BICUBIC); c = Image.new('RGBA', (T, T)); voet = T - (66 if n == 'tak_blad' else 14) - (0 if maat_ > .6 else int(T * .30)); c.paste(r, (T // 2 - g // 2 + (0 if maat_ > .6 else int(np.sin(-np.radians(hoek)) * 150)), voet - g // 2)); d = np.asarray(c).astype(np.float32) / 255; al = d[..., 3:]
                sch = nd.shift(nd.gaussian_filter(al[..., 0], 9), (14, 6), order=1)[..., None]; cel[..., :3] *= 1 - .42 * sch * (n == 'tak_blad'); cel[..., :3] = cel[..., :3] * (1 - al) + d[..., :3] * licht * al; cel[..., 3:] = cel[..., 3:] * (1 - al) + al
            k = np.where(cel[..., 3:] > .01, cel[..., :3] / np.maximum(cel[..., 3:], .01), 0); rand = np.ones((T, T), np.float32); rand[:10] = rand[:, :10] = rand[:, -10:] = 0
            vel.paste(Image.fromarray((np.clip(np.concatenate([k, cel[..., 3:] * rand[..., None]], 2), 0, 1) * 255 + .5).astype('u1')), (i % 2 * T, i // 2 * T))
        k, a = rgba(vel, T); w = a > .5; k[k.sum(2) < .02] = k[w].mean(0); b = np.concatenate([k, np.repeat(a[..., None], 3, 2)], 1); Image.fromarray((b * 255 + .5).astype('u1')).save(f'{U}/{uit}.webp', quality=66, method=6); print(uit, os.path.getsize(f'{U}/{uit}.webp'), 'dekking', a.mean().round(3), 'kleur', lin(k[w]).mean(0).round(3))
def bewaar(k, n, q):
    m = MAAT.get(n, T); rand = 32; im = Image.fromarray(np.pad((srgb(k) * 255 + .5).astype('u1'), ((rand, rand), (rand, rand), (0, 0)), mode='wrap')); v = rand * m // T  # de randen sluiten ook na het verkleinen op elkaar aan
    im.resize((m + 2 * v, m + 2 * v), Image.LANCZOS).crop((v, v, v + m, v + m)).save(f'{U}/stof_{n}.webp', quality=q, method=6)
def platen():  # 4 bij 4 tegels van 512: kamers, kroos, etalages en glas in lood; tegel 15 is de dekking van tegel 14
    oud = Image.open(sys.argv[4]).convert('RGB'); uit = Image.new('RGB', (2048, 2048)); leg = lambda i, im: uit.paste(im.resize((512, 512), Image.LANCZOS), (i % 4 * 512, i // 4 * 512)); k = Image.open(f'{B}/kamers/a.png').convert('RGB'); h = k.width // 2
    for i in range(4): leg(i, k.crop((i % 2 * h + 6, i // 2 * h + 6, (i % 2 + 1) * h - 6, (i // 2 + 1) * h - 6)))
    for i, n in enumerate(['kaas', 'brood', 'boek', 'cafe', 'bloem', 'kleding']): leg(5 + i, Image.open(f'{B}/w_{n}/a.png').convert('RGB'))
    for i in (4, 12, 13, 14, 15): uit.paste(oud.crop((i % 4 * 512, i // 4 * 512, i % 4 * 512 + 512, i // 4 * 512 + 512)), (i % 4 * 512, i // 4 * 512))
    uit.save(f'{U}/platen.webp', quality=68, method=6); print('platen', os.path.getsize(f'{U}/platen.webp'))
def hoogte():
    uit = Image.new('L', (4 * R, 3 * R), 128)
    for i, n in enumerate(VOLGORDE): uit.paste(Image.open(f'{TMP}/{n}.png'), (i % 4 * R, i // 4 * R))
    uit.save(f'{U}/hoogte.webp', quality=72, method=6); print('hoogte', os.path.getsize(f'{U}/hoogte.webp'))

if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); los = {'lucht': lucht, 'tak': takken, 'platen': platen, 'hoogte': hoogte}
    maak = {'baksteen': lambda: steen('baksteen2', 1944, 1952, (.20, .30, .50, .66)), 'handvorm': lambda: steen('baksteen', 1024, 1024, (.22, .34, .62, .74)), 'pleister': lambda: grond('pleister', 2048, .8, 120, .75, (1, 14)), 'zandsteen': zand, 'lei': lei, 'dakpan': pan, 'klinker': klink, 'gras': lambda: grond('gras', 1900, 1., 120, .7), 'schors': schors, 'sneeuw': sneeuw, 'blad': blad}
    for n in sys.argv[3].split(',') if len(sys.argv) > 3 else VOLGORDE:
        if n in los: los[n](); continue
        k, h = maak[n](); bewaar(k, n, {'gras': 56, 'blad': 58, 'sneeuw': 66}.get(n, 62)); Image.fromarray((h * 255 + .5).astype('u1')).resize((R, R), Image.BOX).save(f'{TMP}/{n}.png'); print(n, os.path.getsize(f'{U}/stof_{n}.webp'), 'gemiddeld', k.mean((0, 1)).round(3))
