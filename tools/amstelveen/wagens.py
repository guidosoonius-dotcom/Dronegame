# Maakt van de zware voertuigen (GLB, uit Higgsfield) de lichte die het spel gebruikt.
# python3 tools/amstelveen/wagens.py MAP_MET_GLB TUSSENMAP suv sedan ...   een paar per keer, dat mag tegelijk
# python3 tools/amstelveen/wagens.py MAP_MET_GLB TUSSENMAP pak             legt alles in data/wagens.txt en data/wagens.webp
import json, os, sys
import numpy as np
from PIL import Image

# Per voertuig: lengte, de assen (y van het hart, straal), welke kant de lampen zitten (x van-tot, z van-tot) en de kentekens (x, z, half breed, half hoog).
# half: de linkerhelft wordt gespiegeld, dan is het plaatje twee keer zo scherp. gordel: vanaf hier zijn donkere vlakken glas. vlakken: hoeveel driehoeken dichtbij en verderop.
W = dict(
    suv=dict(L=4.95, assen=[(-1.49, .37), (1.414, .37)], half=1, gordel=1.12, voor=[(.5, .95, .95, 1.06)], achter=[(0, .93, 1.02, 1.15)], ruit=[(1.22, 1.68, .82, .62), (1.27, 1.66, .74, .6)], plaat=[(0, .58, .25, .062), (0, .888, .235, .062)]),
    sedan=dict(L=4.8, assen=[(-1.497, .36), (1.395, .36)], half=1, gordel=1.02, voor=[(0, .95, .77, .89)], achter=[(0, .88, .885, 1.08)], ruit=[(1.11, 1.52, .77, .6), (1.23, 1.51, .7, .53)], plaat=[(0, .537, .265, .062), (0, .562, .275, .058)]),
    station=dict(L=4.9, assen=[(-1.51, .365), (1.408, .365)], half=1, gordel=1.05, voor=[(.68, .93, .68, .95)], achter=[(0, .92, .98, 1.12)], ruit=[(1.16, 1.56, .8, .62), (1.21, 1.53, .74, .62)], plaat=[(0, .59, .25, .064), (0, .838, .275, .064)]),
    stad=dict(L=3.75, assen=[(-1.153, .295), (1.257, .295)], half=1, gordel=1.05, voor=[(.52, .79, .74, 1.02)], achter=[(.55, .86, .92, 1.12), (0, .2, 1.47, 1.54)], ruit=[(1.14, 1.52, .67, .54), (1.21, 1.46, .55, .5)], plaat=[(0, .565, .26, .064), (0, .938, .275, .058)]),
    hatch=dict(L=4.25, assen=[(-1.312, .325), (1.342, .325)], half=1, gordel=1.0, voor=[(.42, .86, .76, .92)], achter=[(0, .84, .95, 1.08), (.4, .8, .5, .57)], ruit=[(1.09, 1.48, .73, .6), (1.16, 1.42, .62, .54)], plaat=[(0, .568, .255, .06), (0, .592, .24, .056)]),
    bus1=dict(L=5.95, assen=[(-1.897, .37), (1.66, .37)], half=1, gordel=1.42, voor=[(.64, 1.0, .94, 1.21)], achter=[(.86, 1.06, .78, 1.27), (0, .3, 2.52, 2.58)], ruit=[(1.52, 2.1, .93, .85)], plaat=[(0, .59, .28, .066), (.43, .675, .275, .058)], naad=.03),
    ambulance=dict(L=5.95, assen=[(-1.933, .367), (1.674, .367)], half=0, gordel=1.45, voor=[(.6, 1.04, .93, 1.22)], achter=[(.88, 1.06, .83, 1.29)], ruit=[(1.58, 2.22, .93, .84), (1.52, 2.23, .9, .86)], plaat=[(0, .62, .28, .066), (.43, .705, .31, .06)], blauw=1),
    trekker=dict(L=5.9, assen=[(-1.572, .475), (2.155, .475)], half=1, gordel=2.05, voor=[(.68, 1.09, .78, 1.02), (.75, 1.0, 1.82, 1.98)], achter=[(.7, 1.12, .62, .78)], ruit=[(2.12, 2.94, 1.07, .98)], plaat=[(0, .45, .28, .07), None], vlak=(3000, 800, 170)),
    lijnbus=dict(L=10.7, assen=[(-3.09, .52), (2.765, .52)], half=0, gordel=1.18, voor=[(.7, 1.2, .72, 1.0)], achter=[(.62, 1.17, .78, 1.54), (0, .22, 3.03, 3.12)], ruit=[(1.22, 2.92, 1.14, 1.1)], plaat=[(0, .5, .26, .068), (0, .59, .27, .062)], vlak=(3200, 800, 170)),
    oplegger=dict(L=12.3, maat=(2.72, 4.0), assen=[(1.336, .47), (2.524, .47), (3.85, .47)], ruim=1.2, half=1, gordel=9, voor=[], achter=[(.55, 1.5, .6, .86)], ruit=[], plaat=[None, None], vlak=(2200, 560, 110)),
)
T, K = 512, 256 # het plaatje voor dichtbij en dat voor verderop


def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def plek_per_punt(maat, UV, F, V, N):
    """Voor elk beeldpunt: waar op het voertuig, en welke kant het daar op wijst."""
    P = np.full((maat, maat, 3), np.nan, np.float32); R = np.zeros((maat, maat, 3), np.float32); p = UV * maat
    for f in F:
        a, b, c = p[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c) - .5).astype(int).clip(0); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c) + .5).astype(int).clip(0, maat)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9: continue
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w = 1 - u - v; m = (u > -.02) & (v > -.02) & (w > -.02)
        if not m.any(): continue
        k = np.stack([u[m], v[m], w[m]], 1); P[y0:y1, x0:x1][m] = k @ V[f]; R[y0:y1, x0:x1][m] = k @ N[f]
    return P, R


def glans(w, kleur, ruw, P, R):
    """Wat elk beeldpunt is: 0 dof, 0.5 lak, 1 glas of lamp. Terug: de code en de bijgewerkte kleur."""
    from scipy import ndimage as nd
    vol = ~np.isnan(P[..., 0]); x, y, z = abs(np.nan_to_num(P[..., 0])), np.nan_to_num(P[..., 1]), np.nan_to_num(P[..., 2]); ny, nz = R[..., 1], R[..., 2]; h = kleur.max(-1); s = h - kleur.min(-1); L = w['L']; r, g, b = kleur[..., 0], kleur[..., 1], kleur[..., 2]
    glas = vol & (h < .42) & (z > w['gordel']) & (nz < .8) & (s < .2)
    for i, q in enumerate(w['ruit']): # de voor- en achterruit helemaal, ook waar het model er stoelen achter tekende
        z0, z1, b0, b1 = q; kant = -1 if i == 0 else 1; glas |= vol & (z > z0) & (z < z1) & (x < b0 + (b1 - b0) * (z - z0) / (z1 - z0)) & (ny * kant > .12) & (y * kant > L * (.5 if False else .1))
    glas = nd.binary_fill_holes(nd.binary_closing(glas, iterations=2) & vol) & vol
    lamp = np.zeros_like(glas); plek = []; wit = vol & (h > .45) & (s < .16); nr, _ = nd.label(wit)
    for i, l in enumerate((w['voor'], w['achter'])):
        for x0, x1, z0, z1 in l:
            hier = vol & (x >= x0) & (x <= x1) & (z >= z0) & (z <= z1) & (y * (-1 if i == 0 else 1) > L * .5 - (1.1 if i else .95)); aan = hier & ((h > .55) if i == 0 else ((r > .32) & (r > g * 1.7) & (r > b * 1.5)))
            if i == 0: tel = np.bincount(nr[hier & wit], minlength=nr.max() + 1); alle = np.bincount(nr[wit], minlength=nr.max() + 1); aan &= ~((alle > tel * 1.35) & (alle > 60))[nr] | ~wit; glas |= hier & (h < .34) # wit dat buiten de lamp gewoon doorloopt is lak
            lamp |= aan
            if (aan & (x > .3)).sum() > 20 and len(plek) == i: q = aan & (x > .3); plek.append([round(float(np.percentile(x[q], 60)), 3), round(float(np.median(z[q])), 3), round(float(-np.median(y[q])), 3)])
        if len(plek) == i: plek.append(None)
    if w.get('blauw'): lamp |= vol & (z > 2.45) & (b > .3) & (b > r * 1.35)
    dof = vol & ~glas & ~lamp & ((h < .4) | ((s > .45) & (r > .7) & (b < .25) & (z < .9) & (abs(ny) > .5)))
    if w.get('blauw'): dof &= h < .3
    k = np.where(glas | lamp, 1., np.where(dof, 0., .5)); k[~vol] = 0; uit = lin(kleur)
    lak = vol & (k == .5) & (s < .15) & (nz > -.2); m = np.median(uit[lak].mean(-1)) if lak.sum() > 200 else .6; uit = np.where((k == .5)[..., None], uit * (.62 / m), uit)
    uit = np.where((glas & ~lamp)[..., None], np.minimum(uit * .22, .05), uit)
    return k, srgb(uit), float(m), plek


def vul_rand(a, vol):
    """Trekt de kleur over de rand van elk eiland door, dan lekt er niets naar binnen. Het buitenste randje zelf telt niet mee: daar kijkt het net langs de vorm."""
    from scipy import ndimage as nd
    dun = nd.binary_erosion(vol, iterations=2); vol = dun | (vol & ~nd.binary_dilation(dun, iterations=4)); i = nd.distance_transform_edt(~vol, return_distances=False, return_indices=True); return a[tuple(i)]


def maak(glb, tussen, naam):
    import modelleer as m
    w = W[naam]; o = m.lees(f'{glb}/{naam}.glb'); m.naar_maat(o, w['L'], 1, *w.get('maat', ())); V, F = m.los(o); C = V[F].mean(1); vlak = w.get('vlak', (2600, 640, 150)); breed = float(np.percentile(abs(V[V[:, 2] < 1.0, 0]), 99.5))
    wiel = np.zeros(len(F), bool)
    for y, r in w['assen']: wiel |= (np.hypot(C[:, 1] - y, C[:, 2] - r) < r * w.get('ruim', 1.05)) & (abs(C[:, 0]) > breed * .5)
    velg = [m.van_opzij(o, 1, (y, r), r * 1.02, 256) for y, r in w['assen']]; spoor = [float(np.percentile(abs(C[(np.hypot(C[:, 1] - y, C[:, 2] - r) < r * .95) & (abs(C[:, 0]) > breed * .5), 0]), 97)) for y, r in w['assen']]
    F = F[~wiel]; zie = m.zichtbaar(V, F, laagste=-.12); A = m.normaal(V, F)[1]; A /= np.maximum(np.linalg.norm(A, axis=1, keepdims=True), 1e-12); zie &= ~((A[:, 2] < -.75) & (V[F].mean(1)[:, 2] < .8)); HV, HF = m.schoon(V, F[zie]); HN, _ = m.normaal(HV, HF)
    plek, tint = m.kleur_per_plek(o); B, G = m.halveer(HV, HF) if w['half'] else (HV, HF); deel = 2 if w['half'] else 1; lod = []
    for k, q in enumerate(vlak):
        P, D = m.lichter(B, G, q // deel, midden=bool(w['half'])); lod.append((P, D, m.gladde_normaal(P, D, HV, HN, straal=.05 if k == 0 else .09)))
    uit = dict(naam=naam, L=w['L'], half=w['half'], assen=[[y, r, s] for (y, r), s in zip(w['assen'], spoor)], plaat=w['plaat'], breed=breed, hoog=float(HV[:, 2].max())); beeld = {}
    for t, hele, bak in ((T, lod[:1], T * 2), (K, lod[1:], K * 2)):
        delen = []
        for v, f, n in hele: d = m.donker(v, f, plek, tint); delen += [(v, f[~d], n, 1.), (v, f[d], n, .42)] # donkere bakken en randen mogen klein
        kaart, info = m.klap_uit(delen, bak, 6 if t == T else 5); print(naam, t, info, [len(d[1]) for d in delen], flush=True); som_k = np.zeros((bak, bak, 3), np.float32); som_r = np.zeros((bak, bak), np.float32); P = np.full((bak, bak, 3), np.nan, np.float32); R = np.zeros((bak, bak, 3), np.float32)
        for (v, f, n, _), (vm, ix, uv) in zip(delen, kaart):
            k = m.trek_over(o, v[vm], ix, uv, bak, 'kleur', rand=0); r = m.trek_over(o, v[vm], ix, uv, bak, 'ruw', rand=0); p, nn = plek_per_punt(bak, uv, ix, v[vm], n[vm]); hier = ~np.isnan(p[..., 0]); P[hier] = p[hier]; R[hier] = nn[hier]
            som_k[hier] = k[hier][:, :3]; som_r[hier] = r[hier][:, 0]
        g, kl, mid, lamp = glans(w, som_k, som_r, P, R); uit['lamp'] = lamp if t == T else uit['lamp']; vol = ~np.isnan(P[..., 0]); kl = vul_rand(kl, vol); g = vul_rand(g, vol)
        beeld[t] = (kl.reshape(t, 2, t, 2, 3).mean((1, 3)), g.reshape(t, 2, t, 2).mean((1, 3))); samen = [(np.concatenate([a[0], b[0]]), np.concatenate([a[1], b[1] + len(a[0])]), np.concatenate([a[2], b[2]])) for a, b in zip(kaart[::2], kaart[1::2])]; uit[f'uv{t}'] = [(vm.tolist(), ix.tolist(), uv.round(6).tolist()) for vm, ix, uv in samen]
    uit['lod'] = [(p.round(5).tolist(), n.round(4).tolist()) for p, _, n in lod]; json.dump(uit, open(f'{tussen}/{naam}.json', 'w')); np.savez_compressed(f'{tussen}/{naam}.npz', k0=beeld[T][0], g0=beeld[T][1], k1=beeld[K][0], g1=beeld[K][1], velg=np.array(velg)); print(naam, 'klaar: lak was', round(mid, 3), 'spoor', [round(s, 2) for s in spoor], 'breed', round(breed, 2), flush=True)


if __name__ == '__main__':
    glb, tussen, *namen = sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.makedirs(tussen, exist_ok=True)
    if namen == ['pak']: import inpakken; inpakken.wagens(tussen)
    else: [maak(glb, tussen, n) for n in namen]
