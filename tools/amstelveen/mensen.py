# Van mensen met een geraamte (Higgsfield: 13.000 vlakken en een plaatje van 2048) naar drie lichte vormen met één plaatje van 512, elk punt aan drie botten.
# Gebruik: mensen.py RIGMAP TUSSENMAP naam…  zet om;  mensen.py RIGMAP TUSSENMAP inpakken  legt alles in src/amstelveen/beeld/data. De bewegingen staan los en zijn voor iedereen: hetzelfde geraamte.
import io, json, os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from skelet import Geraamte, naar_quat

NAMEN = ['pak', 'blazer', 'rugzak', 'jas', 'grijs', 'hijab', 'puffer', 'jogger', 'wegwerker', 'zorg', 'vest', 'trui', 'maker'] # zelfde volgorde als WIE in src/amstelveen/stad/volk.ts; de maker komt uit maker.py
VLAK = (2300, 680, 190); HOOFD = (2.8, 2.0, 1.6); T, K = 512, 256
# Van wie het bovenstuk een andere kleur mag krijgen: hoe ver de tint, hoe donker en hoe licht het mag afwijken, en tussen welke hoogtes (deel van de lengte).
VERFT = {'blazer': (.045, .5, 1.15, .3, .85), 'rugzak': (.07, .5, 1.3, .3, .86), 'jas': (.1, .5, 1.5, .25, .88), 'puffer': (.07, .4, 1.6, .4, .855), 'jogger': (.1, .5, 1.4, .4, .87), 'trui': (.09, .55, 1.3, .4, .88), 'pak': (.07, .4, 2.2, .0, .88), 'grijs': (.07, .4, 2.2, .37, .88),
         'jongen': (.1, .45, 1.5, .4, .86), 'meisje': (.1, .5, 1.3, .3, .87), 'oma': (.07, .55, 1.4, .3, .86), 'muts': (.08, .45, 1.5, .325, .84), 'parka': (.07, .45, 1.6, .36, .845), 'wol': (.07, .5, 1.3, .29, .83)} # deze zes wonen in Gouda (tools/stad/volk.py)
BOT = ['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']
OUDER = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20]
BOVEN = [BOT.index(b) for b in ('Spine02', 'Spine01', 'Spine', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'RightShoulder', 'RightArm', 'RightForeArm')]
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)


def met_groot_hoofd(V, kin, keer, terug=False):
    """Blaast het hoofd op voor het vereenvoudigen, en daarna weer terug: zo houdt een gezicht meer vlakken dan een broekspijp."""
    y = np.linspace(kin, kin + .6, 400); s = 1 + (keer - 1) * np.clip((y - kin) / .05, 0, 1); Y = kin + np.concatenate([[0], np.cumsum((s[1:] + s[:-1]) / 2 * np.diff(y))]); U = V.copy(); b = V[:, 1] > kin
    if terug: U[b, 1] = np.interp(V[b, 1], Y, y)
    f = 1 + (keer - 1) * np.clip(((U if terug else V)[b, 1] - kin) / .05, 0, 1); f = 1 / f if terug else f; U[b, 0] *= f; U[b, 2] *= f
    if not terug: U[b, 1] = np.interp(V[b, 1], y, Y)
    return U


def holte(V, F, W, n=40, ver=.16):
    """Hoe open elk punt ligt: donkerder in een oksel, onder een kin en in een plooi. De armen tellen niet mee voor de romp, want die bewegen."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    import modelleer as m
    N, _ = m.normaal(V, F); arm = W[:, [BOT.index(b) for b in ('LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand')]].sum(1) > .6; armvlak = arm[F].sum(1) >= 2; P = [Vector(v) for v in V]; bomen = [BVHTree.FromPolygons(P, [tuple(map(int, f)) for f in F[w]]) for w in (~armvlak, armvlak)]
    k = np.arange(n) + .5; z = np.sqrt(k / n); a = k * 2.399963; r = np.sqrt(1 - z * z); D = np.stack([r * np.cos(a), r * np.sin(a), z], 1); uit = np.ones(len(V))
    for i in range(len(V)): # stralen rond de normaal, met de meeste recht vooruit
        nn = N[i]; t = np.cross(nn, [0, 1, 0] if abs(nn[1]) < .9 else [1, 0, 0]); t /= np.linalg.norm(t) + 1e-9; B = np.stack([t, np.cross(nn, t), nn]); o = Vector(V[i] + nn * .004); b = bomen[int(arm[i])]; uit[i] = np.mean([1. if (h := b.ray_cast(o, Vector(d), ver))[0] is None else (h[3] / ver) ** .5 for d in D @ B])
    return uit


def afkijken(V, F, UV, huid, hol, P):
    """De kleur van het zware model op de plek het dichtst bij elk punt, met het donker uit de holtes erin."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    b = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(map(int, f)) for f in F]); r = [b.find_nearest(Vector(p)) for p in P]; q = np.array([x[0] for x in r]); f = F[[x[2] for x in r]]; A, B, C = V[f[:, 0]], V[f[:, 1]], V[f[:, 2]]; n = np.cross(B - A, C - A); d = np.maximum((n * n).sum(1), 1e-18)
    u = (np.cross(C - B, q - B) * n).sum(1) / d; v = (np.cross(A - C, q - C) * n).sum(1) / d; w = np.clip(np.stack([u, v, 1 - u - v], 1), 0, 1); w /= w.sum(1, keepdims=True); uv = (UV[f] * w[..., None]).sum(1) % 1.; h, l = huid.shape[:2]; x, y = uv[:, 0] * l - .5, uv[:, 1] * h - .5; x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]; g = lambda i, j: huid[(y0 + j) % h, (x0 + i) % l]
    k = (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy; return k * (.3 + .7 * np.clip((hol[f] * w).sum(1), 0, 1))[:, None]


def oklab(c):
    r = lin(np.asarray(c)); l = np.cbrt(r @ [.4122214708, .5363325363, .0514459929]); m = np.cbrt(r @ [.2119034982, .6806995451, .1073969566]); s = np.cbrt(r @ [.0883024619, .2817188376, .6299787005]); return np.stack([.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s], -1)


def kleding(w, kleur, vormen):
    """Welke beeldpunten bij het bovenstuk horen (0 tot 1) en welke kleur dat heeft: vanaf de romp uitgroeien over wat dezelfde kleur heeft, zodat ook de panden van een jas meedoen, en haar, handen en overhemd niet."""
    from scipy import ndimage as nd
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    from scipy.spatial import cKDTree
    from wagens import plek_per_punt
    t = kleur.shape[0]; som = np.zeros((t, t), np.float32); overal = np.zeros((t, t), bool); keus = []
    if w['naam'] not in VERFT: return som, None
    ver, donker, licht, laag, hoog = VERFT[w['naam']]; hand = [BOT.index('LeftHand'), BOT.index('RightHand')] if w['naam'] == 'blazer' else [] # beige lijkt op huid
    for j in vormen:
        vm, ix, uv = [np.array(q) for q in (w['uv512'] + w['uv256'])[j]]; P, N, b, x = [np.array(q) for q in w['lod'][j]]; pl, _ = plek_per_punt(t, uv, ix, P[vm], N[vm]); hier = ~np.isnan(pl[..., 0]); p = pl[hier]; lab = oklab(kleur[hier]); k = lab[:, 1:] / np.maximum(lab[:, :1], .12); bij = cKDTree(P).query(p)[1]; romp = (np.isin(b, BOVEN) * x).sum(1)[bij] > 150; y = p[:, 1] / w['hoog']; los = (np.isin(b, hand) * x).sum(1)[bij] > 120
        q = np.concatenate([lab[:, :1], k], 1)[romp & (y > .5)]; q = q[np.random.default_rng(1).choice(len(q), min(len(q), 12000), False)]; lo, hi = q.min(0), q.max(0) + 1e-6; vak = [24, 14, 14]; hist, _ = np.histogramdd(q, bins=vak, range=list(zip(lo, hi))); hist = nd.gaussian_filter(hist, 1); top = np.array(np.unravel_index(hist.argmax(), vak)); mid = lo + (top + .5) / vak * (hi - lo); mid = np.median(q[(np.abs(q - mid) < (hi - lo) / 8).all(1)], 0)
        i = np.nonzero((np.linalg.norm(k - mid[1:], axis=1) < ver) & (lab[:, 0] > mid[0] * donker ** (1 / 1.5)) & (lab[:, 0] < mid[0] * licht ** (1 / 1.5)) & (y > laag) & (y < hoog) & ~los)[0]; paar = cKDTree(p[i]).query_pairs((.014, .022, .03)[j], output_type='ndarray'); _, eiland = connected_components(coo_matrix((np.ones(len(paar)), (paar[:, 0], paar[:, 1])), shape=(len(i), len(i))), False); telt = np.bincount(eiland, romp[i].astype(float)); mee = telt[eiland] > .03 * romp.sum()
        r, c = np.nonzero(hier); g = np.zeros((t, t), np.float32); g[r[i[mee]], c[i[mee]]] = 1; vol = hier.astype(np.float32); g = np.where(nd.uniform_filter(g, 5) > .5 * nd.uniform_filter(vol, 5), 1, 0) * vol; som = np.where(hier, g, som); overal |= hier; keus.append(kleur[hier][(g[hier] > .5) & (np.abs(lab[:, 0] - mid[0]) < .06)])
    vol = overal.astype(np.float32); zacht = nd.gaussian_filter(som, .7) / np.maximum(nd.gaussian_filter(vol, .7), 1e-3); return np.clip(zacht, 0, 1)[tuple(nd.distance_transform_edt(~overal, return_distances=False, return_indices=True))].astype(np.float32), [round(float(z), 4) for z in lin(np.median(np.concatenate(keus), 0))]


def zet_om(rig, tussen, naam):
    import bpy, modelleer as m
    from PIL import Image
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    from wagens import plek_per_punt, vul_rand
    bpy.ops.wm.read_factory_settings(use_empty=True); s = Geraamte(f'{rig}/{naam}.glb'); g = s.g; p = g.j['meshes'][0]['primitives'][0]; a = p['attributes']; V = g.lees(a['POSITION']) * s.schaal; UV = g.lees(a['TEXCOORD_0']); F = g.lees(p['indices']).reshape(-1, 3).astype(int); wie = [s.namen.index(b) for b in BOT]
    W = np.zeros((len(V), len(s.namen))); J = g.lees(a['JOINTS_0']).astype(int); w = g.lees(a['WEIGHTS_0']); [np.add.at(W, (np.arange(len(V)), J[:, k]), w[:, k]) for k in range(4)]; hoofd = s.namen.index('Head'); W[:, hoofd] += W[:, s.namen.index('head_end')] + W[:, s.namen.index('headfront')]; W = W[:, wie]; W /= np.maximum(W.sum(1, keepdims=True), 1e-6); rust = s.rust[wie] * s.schaal
    zwaar = m.ding('zwaar', V, F); i = g.j['textures'][g.j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]; bron = i.get('source', next(iter(i.get('extensions', {'x': {'source': 0}}).values())).get('source')); huid = lin(np.asarray(Image.open(io.BytesIO(g.plaat(bron))).convert('RGB'), np.float32) / 255)
    HV, HF = m.los(zwaar); HV, HF = m.schoon(HV, HF); HN, _ = m.normaal(HV, HF); HW = W[cKDTree(V).query(HV)[1]]; zie = m.zichtbaar(HV, HF, laagste=-1, n=120); ZV, ZF = m.schoon(HV, HF[zie]); ZN, _ = m.normaal(ZV, ZF); ZW = HW[cKDTree(HV).query(ZV)[1]]
    kin = rust[BOT.index('neck')][1] + .035; lod = []; boom = cKDTree(ZV)
    for j, d in enumerate(VLAK):
        P, D = m.lichter(met_groot_hoofd(ZV, kin, HOOFD[j]), ZF, d); P = met_groot_hoofd(P, kin, HOOFD[j], True); N = m.gladde_normaal(P, D, ZV, ZN, straal=(.02, .035, .07)[j], eis=.3); Q = np.zeros((len(P), len(BOT)))
        for k, l in enumerate(boom.query_ball_point(P, .022)): # de botten van de huid vlakbij die dezelfde kant op kijkt: zo plakt een hand niet aan een been
            l = np.array(l or [boom.query(P[k])[1]]); wg = np.exp(-(np.linalg.norm(ZV[l] - P[k], axis=1) / .012) ** 2) * np.maximum(ZN[l] @ N[k], 0) ** 2 + 1e-9; Q[k] = (ZW[l] * wg[:, None]).sum(0) / wg.sum()
        b = np.argsort(-Q, 1)[:, :3]; x = np.take_along_axis(Q, b, 1); x /= x.sum(1, keepdims=True); x = np.round(x * 255).astype(int); x[:, 0] += 255 - x.sum(1); lod.append((P, D, N, b, x))
    uit = dict(naam=naam, hoog=float(V[:, 1].max()), rust=rust.round(4).tolist()); beeld = {}; hv = cKDTree(V); hol = holte(V, F, W)
    for t, hele in ((T, lod[:1]), (K, lod[1:])):
        bak = t * 2; delen = []
        for P, D, N, _, _ in hele: kop = P[D][:, :, 1].mean(1) > kin; delen += [(P, D[~kop], N, 1.), (P, D[kop], N, 1.8 if t == T else 1.4)]
        kaart, info = m.klap_uit(delen, bak, 6 if t == T else 5); print(naam, t, info, [len(d[1]) for d in delen], flush=True); som = np.zeros((bak, bak, 3), np.float32); pl = np.full((bak, bak, 3), np.nan, np.float32)
        for (v, f_, nn, _), (vm, ix, uv) in zip(delen, kaart):
            q, _ = plek_per_punt(bak, uv, ix, v[vm], nn[vm]); hier = ~np.isnan(q[..., 0]); pl[hier] = q[hier]; som[hier] = afkijken(V, F, UV, huid, hol, q[hier])
        vol = ~np.isnan(pl[..., 0])
        kl = vul_rand(srgb(som), vol); beeld[t] = kl.reshape(t, 2, t, 2, 3).mean((1, 3)); samen = [(np.concatenate([x[0], y[0]]), np.concatenate([x[1], y[1] + len(x[0])]), np.concatenate([x[2], y[2]])) for x, y in zip(kaart[::2], kaart[1::2])]; uit[f'uv{t}'] = [(vm.tolist(), ix.tolist(), uv.round(6).tolist()) for vm, ix, uv in samen]
    uit['lod'] = [[P.round(5).tolist(), N.round(4).tolist(), b.tolist(), x.tolist()] for P, _, N, b, x in lod]; json.dump(uit, open(f'{tussen}/{naam}.json', 'w')); np.savez_compressed(f'{tussen}/{naam}.npz', k0=beeld[T], k1=beeld[K]); print(naam, 'klaar', round(uit['hoog'], 2), flush=True)


if __name__ == '__main__':
    rig, tussen, *wat = sys.argv[1:]
    if wat == ['inpakken']: from houdingen import alles; from inpakken import mensen; klips, los, *_ = alles(rig, tussen); mensen(rig, tussen, NAMEN, klips, los)
    else: [zet_om(rig, tussen, n) for n in wat]
