# De mensen van 1670: acht figuren, wat ze doen en wat ze in hun handen hebben. Kleding naar schilderijen en reliefs van 1658 tot 1672 (Bronnenboek 1670). De bewegingen van 1450 blijven; er komt werk van 1670 bij.
# Gebruik: volk.py vorm GLBMAP TUSSENMAP naam…   geeft een figuur zijn geraamte en drie lichte vormen
#          volk.py klaar RIGMAP TUSSENMAP        legt alles in src/gouda1670/beeld/later (komt pas binnen als het menu er al staat)
import importlib.util, os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER, os.path.join(HIER, '../gouda1450'), os.path.join(HIER, '../stad'), os.path.join(HIER, '../amstelveen')]
_s = importlib.util.spec_from_file_location('volk1450', os.path.join(HIER, '../gouda1450/volk.py')); oud = importlib.util.module_from_spec(_s); _s.loader.exec_module(oud)
import mensen as m
import vee
from houding import Ding, Figuur, Houding, Rx, Ry, X, Y, Z, een, I

WAAR = os.path.join(HIER, '../../src/gouda1670/beeld/later'); gewoon, hand = oud.gewoon, oud.hand; sin, cos, pi = np.sin, np.cos, np.pi
NAMEN = ['knecht', 'werkman', 'heer', 'vrouw', 'boerin', 'boer', 'schipper', 'grijs'] # zelfde volgorde als WIE in src/gouda1670/stad/wie.ts
NIEUW = ['rol', 'draag', 'schep', 'kniel', 'rook', 'hijs', 'schrijf', 'sjouw', 'buk', 'hoepel'] # zelfde volgorde als het tweede stuk van KLIP in src/gouda1670/stad/mens.ts
KLIPS = oud.KLIPS + NIEUW
LIJF = dict(knecht=.985, werkman=.968, heer=.965, vrouw=.982, boerin=.98, boer=.97, schipper=.972, grijs=.923) # welk deel van de hele lengte het lijf is: een hoed telt niet mee voor de gewrichten
ZOOM = dict(knecht=.50, werkman=.50, heer=.50, vrouw=.10, boerin=.13, boer=.49, schipper=.49, grijs=.52) # tot hoe laag broek, jas of rok komt, in meters
oud.KLEUR |= dict(kaas=(192, 148, 80), klei=(214, 206, 190), emmer=(40, 46, 58), zand=(186, 160, 112), papier=(226, 214, 184), koper=(178, 104, 58), doek=(196, 184, 156), leer=(66, 44, 30), touw=(150, 126, 90), deken=(84, 40, 32), wol=(96, 84, 66), streng=(86, 68, 48)); gewoon.KLEUR = oud.KLEUR; NR = oud.NR = gewoon.NR = {k: i for i, k in enumerate(oud.KLEUR)}


# ---- de kleur van de kleren ----
# Per mens: waar op zijn borst het kledingstuk zit dat een andere kleur mag krijgen (meters opzij, deel van zijn lengte), hoeveel de kleurtoon mag afwijken, en van welke tot welke hoogte het loopt.
STUK = dict(knecht=(.09, .70, .055, .565, .845), werkman=(.10, .70, .10, .52, .845), heer=(.10, .65, .09, .185, .85), vrouw=(.165, .71, .075, .565, .82), boerin=(.075, .68, .10, .50, .84), boer=(.10, .68, .07, .49, .845), schipper=(.11, .68, .06, .562, .845), grijs=(.11, .65, .05, .245, .85))
_LICHT, _KLAAR = {}, {}


def punten(w, t, j):
    """Van elk beeldpunt van vorm `j`: waar het op het lijf zit, welke kant het op wijst, en hoe zwaar elk bot meetelt."""
    from wagens import plek_per_punt
    from scipy.spatial import cKDTree
    vm, ix, uv = [np.array(q) for q in (w['uv512'] + w['uv256'])[j]]; P, N, b, x = [np.array(q) for q in w['lod'][j]]; pl, nn = plek_per_punt(t, uv, ix, P[vm], N[vm]); hier = ~np.isnan(pl[..., 0]); i = cKDTree(P).query(pl[hier])[1]; n = nn[hier]; n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
    return hier, pl[hier], n, lambda namen: (np.isin(b, [m.BOT.index(q) for q in namen]) * x).sum(1)[i] / 255.


def daglicht(w, kleur, vormen):
    """De modellen zijn geschilderd met licht van voren: wie je van achteren ziet, loopt dan in zijn eigen schaduw. Meet per mens hoe de helderheid meedraait met de huid, bij gelijke kleur op gelijke hoogte, en haal het meeste daarvan eruit."""
    sleutel = (w['naam'], tuple(vormen))
    if sleutel in _KLAAR: return _KLAAR[sleutel]
    t = kleur.shape[0]; uit = np.array(kleur, np.float32)
    for j in vormen:
        hier, p, n, _ = punten(w, t, j); c = np.asarray(kleur[hier], float); lab = m.oklab(c); L = np.maximum(lab[:, 0], .05)
        if w['naam'] not in _LICHT:
            from scipy.cluster.vq import kmeans2
            k = lab[:, 1:] / np.maximum(lab[:, :1], .12); r = np.random.default_rng(2); i = r.choice(len(L), min(len(L), 40000), False); groep = kmeans2(k[i], 7, seed=4, minit='++')[1] * 12 + np.clip(p[i, 1] / w['hoog'] * 12, 0, 11).astype(int); y, X, a, g = np.log(L[i]), n[i], np.zeros(3), np.zeros(84)
            for _ in range(25):
                rest = y - X @ a; g = np.array([np.median(rest[groep == q]) if (groep == q).sum() > 20 else 0 for q in range(84)]); e = y - g[groep]; ww = 1 / np.maximum(np.abs(e - X @ a), .04); a = np.linalg.solve((X * ww[:, None]).T @ X + np.eye(3) * 5, (X * ww[:, None]).T @ e)
            _LICHT[w['naam']] = a; print('  licht in de verf', w['naam'], a.round(2))
        f = np.clip(np.exp(-3 * .78 * (n @ _LICHT[w['naam']])), .45, 3.2); uit[hier] = m.srgb(np.clip(m.lin(c) * f[:, None], 0, 1))
    leeg = np.ones((t, t), bool)
    for j in vormen: leeg &= ~punten(w, t, j)[0]
    from scipy import ndimage as nd
    uit = uit[tuple(nd.distance_transform_edt(leeg, return_distances=False, return_indices=True))]; _KLAAR[sleutel] = uit; return uit


def kleding(w, kleur, vormen):
    """Welke beeldpunten bij het kledingstuk horen (0 tot 1), en welke kleur dat heeft."""
    from scipy import ndimage as nd
    X, Y, ver, laag, hoog = STUK[w['naam']]; kleur = daglicht(w, kleur, vormen); t = kleur.shape[0]; som, overal, keus = np.zeros((t, t), np.float32), np.zeros((t, t), bool), []
    for j in vormen:
        hier, p, n, bot = punten(w, t, j); c = kleur[hier]; lab = m.oklab(c); k = lab[:, 1:] / np.maximum(lab[:, :1], .12); y = p[:, 1] / w['hoog']; bij = (np.abs(np.abs(p[:, 0]) - X) < .035) & (np.abs(y - Y) < .025) & (n[:, 2] > .2); mid, L = np.median(k[bij], 0), np.median(lab[bij, 0]); arm = bot(['LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm']) > .6
        mee = (np.linalg.norm(k - mid, axis=1) < ver) & (lab[:, 0] > .3 * L) & (lab[:, 0] < 1.9 * L) & ((y > laag) | (arm & (y > .4))) & (y < hoog) & (bot(['LeftHand', 'RightHand']) < .5); g = np.zeros((t, t), np.float32); g[hier] = mee; vol = hier.astype(np.float32); g = np.where(nd.uniform_filter(g, 7) > .5 * nd.uniform_filter(vol, 7), 1, 0) * vol; som = np.where(hier, g, som); overal |= hier; keus.append(c[g[hier] > .5])
    vol = overal.astype(np.float32); zacht = nd.gaussian_filter(som, .7) / np.maximum(nd.gaussian_filter(vol, .7), 1e-3); return np.clip(zacht, 0, 1)[tuple(nd.distance_transform_edt(~overal, return_distances=False, return_indices=True))].astype(np.float32), [round(float(z), 4) for z in m.lin(np.median(np.concatenate(keus), 0))]


def vorm(glb, tussen, namen):
    """Het model van Higgsfield is een meter hoog en staat met zijn midden op nul. Hier krijgt het zijn lengte, en het geraamte van tools/gouda1450/geraamte.py."""
    import geraamte as g, modelleer
    licht = modelleer.lichter
    def heel(V, F, doel, midden=False):
        """De schoenen van de vrouw zijn een los stuk dat niet kleiner wil; dan raakt de rest zijn hoofd kwijt. In dat geval alleen het grootste stuk, met de zoom tot op de grond."""
        P, D = licht(V, F, doel, midden); q = P[np.unique(D)]
        if (np.abs(np.r_[q.min(0) - V.min(0), q.max(0) - V.max(0)]) < .12).all(): return P, D
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        n = len(V); _, l = connected_components(coo_matrix((np.ones(2 * len(F)), (F[:, :2].T.ravel(), F[:, 1:].T.ravel())), shape=(n, n)), False); deel = l[F[:, 0]]; G = F[deel == np.bincount(deel).argmax()]; U = V.copy(); laag = U[np.unique(G)][:, 1].min(); y = U[:, 1]; U[:, 1] = np.where(y < laag + .15, laag + .15 - (laag + .15 - y) * (1 + laag / .15), y); print('  zoom tot de grond', doel, round(float(laag), 2)); return licht(*modelleer.schoon(U, G), doel, midden)
    modelleer.lichter = heel; basis, lees, LANG = g.gewrichten, g.Glb, 1.70; g.ZOOM.update(ZOOM); m.Geraamte = g.Passend; g.gewrichten = lambda V: basis(np.c_[V[:, 0], np.minimum(V[:, 1], LANG), V[:, 2]])
    for n in namen:
        class Groot(lees):
            def __init__(self, pad): super().__init__(pad); self.j['meshes'][0]['primitives'][0]['attributes'] |= dict(JOINTS_0='botten', WEIGHTS_0='gewichten') # die zitten er niet in: geraamte.py vult ze
            def lees(self, i, _n=n): v = super().lees(i); return (v - [0, v[:, 1].min(), 0]) * (LANG / LIJF[_n] / np.ptp(v[:, 1])) if i == self.j['meshes'][0]['primitives'][0]['attributes']['POSITION'] else v
        g.Glb = Groot; m.zet_om(glb, tussen, n)


def mond(fig):
    """Waar iemands mond zit. Net als in tools/stad/volk.py onder het puntje van zijn neus, maar de rand van een hoed telt niet mee."""
    i = I('Head'); v = fig.V[(fig.b[:, 0] == i) & (abs(fig.V[:, 0]) < .03)] - fig.r[i]; v = v[v[:, 1] < .165]; n = v[v[:, 2].argmax()]; return np.array([0, min(n[1], .145) - .045, n[2] - .022])
gewoon.mond = mond


def houdingen(rig, F):
    """De bewegingen van 1450 op de lijven van nu, plus het werk van 1670."""
    vast, uit = oud.houdingen(rig, dict(drager=F['knecht'], metselaar=F['werkman'], burger=F['heer'], vrouw=F['vrouw'], boerin=F['boerin'], broeder=F['heer'], nar=F['knecht'], schipper=F['schipper'])); B = {k: v for k, *v in oud.bw.alle(rig)}
    def H(wie, klip, n=None, duur=None, voet='elk'):
        q, h, d, gang, heup = B[klip]
        if n: k = (np.arange(n) / n * len(q)).astype(int); q, h = q[k], h[k]
        return Houding(F[wie], q, h, duur or d, gang, heup, voet)
    sp = lambda s, v: np.array([s * v[0], v[1], v[2]], float); golf = lambda u, f=0.: .5 - .5 * cos(2 * pi * (u + f)); S = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - a) / (b - a), 0, 1))
    # aan een tafel: met twee vlakke handen een rolletje klei uitrollen
    uit['rol'] = H('werkman', 'kijk', 18, 1.3).kalm(.95).gewrichten(Spine=Rx(.20), Head=Rx(.20)).armen(lambda f, u: [(sp(k, (.10, .965, .36 + .085 * sin(2 * pi * u))), sp(k, (1, -.6, -.3)), (sp(k, (-.15, -.12, .98)), (0, -1, -.1))) for k in (1, -1)])
    # lopen met iets zwaars op beide armen
    uit['draag'] = H('knecht', 'wandel').gewrichten(Spine02=Rx(-.06)).armen(lambda f, u: [(sp(k, (.20, 1.0, .25)), sp(k, (.8, -1, -.5)), (sp(k, (-.55, .05, .83)), sp(k, (-.25, .95, .1)))) for k in (1, -1)])
    # scheppen: steken, optillen, opzij gooien
    def steel(u): t = S(.18, .48, u) - S(.72, 1, u); w = S(.34, .60, u) - S(.76, 1, u); top = np.array([-.16 - .06 * w, 1.06 - .10 * t, .16 + .10 * t]); voet = np.array([.10 + .52 * w, .10 + .58 * t, .98 - .14 * w]); return top, een(voet - top)
    def schep(f, u): top, d = steel(u); n = een(np.cross(d, X)); return [(top + d * .56 + [.05, .02, -.06], (.9, -.9, -.2), (een([-.8, .1, .5]), een(np.cross(d, [-.8, .1, .5])))), (top + [-.055, .02, -.06], (-1, -.5, -.5), (een([.75, .0, .6]), -n))]
    uit['schep'] = H('werkman', 'kijk', 26, 2.9).kalm(.93).gewrichten(Spine02=Rx(.16), Spine=Rx(.20), Head=Rx(.06)).armen(schep)
    # op de knieën: klinkers leggen of de was boenen
    def knieen():
        h = H('werkman', 'kijk', 20, 1.7, 'geen').kalm(.9); h.gewrichten(LeftUpLeg=Rx(-.30), RightUpLeg=Rx(-.24)).gewrichten(LeftLeg=Rx(1.80), RightLeg=Rx(1.76)).gewrichten(LeftFoot=Rx(.55), RightFoot=Rx(.55)); P = h.plekken(); h.H[:, 1] -= np.minimum(P[:, I('LeftLeg'), 1], P[:, I('RightLeg'), 1]).min() - .065; return h.gewrichten(Spine02=Rx(.34), Spine01=Rx(.18), Spine=Rx(.20), Head=Rx(-.16))
    uit['kniel'] = knieen().armen(lambda f, u: [((.13, .15, .55), (.8, .2, -.5), ((-.25, -.55, .8), (-.3, -.8, -.5))), ((-.16, .20 + .17 * golf(u) ** 2, .52 - .05 * golf(u)), (-1, .1, -.6), ((.35, -.25 + .7 * golf(u) ** 2, .9), (.9, -.1, -.3)))])
    # een pijp roken: af en toe naar de mond, daarna weer omlaag
    def rook(f, u): t = S(.10, .22, u) - S(.52, .64, u); return [((.13 - .05 * t, 1.10 + .30 * t, .25 - .03 * t), (.8, -1, -.1), ((-.55, .45 + .1 * t, .6), (-.8, .1, -.55))), None]
    uit['rook'] = H('boer', 'kijk', 46, 8).kalm(.75).armen(rook)
    # hand over hand aan een touw, met het hoofd omhoog
    def hijs(f, u): return [((k * .05, 1.02 + .62 * (1 - golf(u, o)), .34), sp(k, (1, -.8, -.3)), (sp(k, (-.5, .85, .1)), sp(k, (-.85, -.3, -.4)))) for k, o in ((1, 0.), (-1, .5))]
    uit['hijs'] = H('schipper', 'kijk', 26, 2.3).kalm(.93).gewrichten(Spine=Rx(-.05), Head=Rx(-.34)).armen(hijs)
    # schrijven op een bord dat op de linkerarm rust
    uit['schrijf'] = H('heer', 'kijk', 24, 2.6).kalm(.92).gewrichten(Head=Rx(.30)).armen(lambda f, u: [((.06, 1.07, .27), (.9, -1, -.1), ((-.92, .10, .30), (0, .95, -.25))), ((-.03 - .09 * u + .008 * sin(18 * pi * u), 1.145 + .006 * sin(26 * pi * u), .30), (-.9, -1, -.1), ((.55, -.35, .72), (.55, -.75, -.2)))])
    # een draagbaar met z'n tweeën: armen recht omlaag
    uit['sjouw'] = H('knecht', 'wandel').gewrichten(Spine02=Rx(.04)).armen(lambda f, u: [(sp(k, (.29, .755, .03)), sp(k, (.5, -.2, -1)), (sp(k, (-.05, -1, .12)), sp(k, (-1, -.05, 0)))) for k in (1, -1)])
    # gebukt: iets uit een mand pakken of spullen uitzoeken
    def buk(f, u): return [((k * .15 + .05 * sin(2 * pi * u + o), .50 + .10 * golf(u, o / 6.3), .47), sp(k, (1, .2, -.4)), (sp(k, (-.2, -.85, .5)), sp(k, (-.8, -.2, -.5)))) for k, o in ((1, 0.), (-1, 2.2))]
    uit['buk'] = H('boerin', 'kijk', 28, 3.4).kalm(.92).gewrichten(Spine02=Rx(.48), Spine01=Rx(.20), Spine=Rx(.24), Head=Rx(-.10)).armen(buk)
    # een kind met een hoepel en een stok
    uit['hoepel'] = H('knecht', 'ren').armen(lambda f, u: [None, ((-.24, .98 + .05 * sin(4 * pi * u), .40), (-1, -.8, -.5), ((.1, -.55, .83), (.9, -.2, 0)))])
    return vast, uit


# ---- wat ze vasthouden ----
def emmer(h, D):
    """De hoge smalle marktemmer, zwart met banden, aan de arm."""
    o = hand(h, 0, 'Left', -.10, .0)[0] + [.05, -.10, .02]; D.vast('LeftForeArm').verf(NR['emmer']).buis(o + [0, -.36, 0], o + [0, -.04, 0], .115, .135, 11).schijf(o + [0, -.36, 0], -Y, .115, 9).verf(NR['koper']).buis(o + [0, -.30, 0], o + [0, -.275, 0], .121, .122, 11).buis(o + [0, -.10, 0], o + [0, -.075, 0], .135, .136, 11); b = [o + [cos(t) * .13, -.04 + .15 * sin(t), 0] for t in np.linspace(0, pi, 7)]; [D.buis(p, q, .008, n=4) for p, q in zip(b, b[1:])]
def zakkap(h, D):
    """De zakkendrager van het zilver uit 1670: een zak als kap over het hoofd, en de vracht op de nek."""
    oud.zak(h, D); p = h.plekken()[0]; k = p[I('Head')]; D.vast('Head').verf(NR['zakgoed']); oud.bobbel(D, k + [0, .135, -.035], (.125, .125, .135)); oud.bobbel(D, k + [0, -.02, -.10], (.115, .16, .07))
def kazen(h, D, n=3):
    c = (hand(h, 0, 'Left', .06, .0)[0] + hand(h, 0, 'Right', .06, .0)[0]) / 2; D.vast('Spine')
    for i in range(n): a = c + [.012 * (-1) ** i, .035 + .088 * i, .01 * (i % 2)]; D.verf(NR['kaas']).buis(a, a + Y * .02, .128, .145, 13).buis(a + Y * .02, a + Y * .064, .145, .145, 13).buis(a + Y * .064, a + Y * .085, .145, .126, 13).schijf(a + Y * .085, Y, .126, 12)
def potje(h, D): # een aarden kookpot op beide armen
    c = (hand(h, 0, 'Left', .06, .0)[0] + hand(h, 0, 'Right', .06, .0)[0]) / 2; D.vast('Spine').verf(NR['aarde']).buis(c + Y * .0, c + Y * .07, .10, .165, 12).buis(c + Y * .07, c + Y * .19, .165, .15, 12).buis(c + Y * .19, c + Y * .25, .15, .125, 12).schijf(c, -Y, .10, 10).verf(NR['zwart']).schijf(c + Y * .245, Y, .12, 10)
def schop(h, D):
    a = hand(h, 0, 'Right', .07, .025)[0]; b = hand(h, 0, 'Left', .07, .025)[0]; d = een(b - a); x = een(np.cross(d, Y)); g = np.cross(x, d); voet = a + d * 1.12; D.vast('RightHand').verf(NR['hout']).buis(a - d * .07, voet, .016, n=6, dop=2).buis(a - d * .07 - x * .06, a - d * .07 + x * .06, .014, n=6, dop=2).verf(NR['eiken'])
    L = lambda s, t: voet + x * s + d * t + g * (.03 * (abs(s) > .09)); [D.vlak(L(p, 0), L(q, 0), L(q, .27), L(p, .27)).vlak(L(p, .27), L(q, .27), L(q, 0), L(p, 0)) for p, q in ((-.12, 0), (0, .12))]; D.verf(NR['ijzer']).vlak(L(-.12, .27), L(.12, .27), L(.10, .32), L(-.10, .32)).vlak(L(-.10, .32), L(.10, .32), L(.12, .27), L(-.12, .27)).verf(NR['zand']); oud.bobbel(D, voet + d * .14 + g * .03, (.085, .05, .085), n=7, k=4)
def pijp(h, D):
    """Een Goudse pijp van toen: kort en dik, met een kleine kop. Hij zit vast aan de hand zoals die aan de mond is."""
    f = int(h.plekken()[:, I('LeftHand'), 1].argmax()); c = hand(h, f, 'Left', .10, .02)[0]; P = h.plekken()[f]; m = P[I('Head')] + h.R[f, I('Head')] @ (mond(h.fig) + [.012, .004, .012]); u = een(c - m); k = m + u * .21; D.vast('LeftHand').verf(NR['klei']).buis(k, m, .0085, .006, 6, 2).buis(k - Y * .008, k + Y * .046 + u * .012, .013, .017, 8, 1).verf(NR['kool']).schijf(k + Y * .047 + u * .012, Y + u * .2, .012, 6); return f
def kruiwagen(h, D, wat):
    """Zoals op de prenten van toen: gebogen bomen, één breed wiel, een bed van latten en geen zijkanten, alleen een schot tegen het wiel."""
    P = [hand(h, 0, s, .07, .02)[0] for s in ('Left', 'Right')]; D.vast('Hips')
    for p, k in zip(P, (1, -1)):
        b = [p - Z * .10, np.array([k * .27, .655, .52]), np.array([k * .24, .545, .98]), np.array([k * .19, .385, 1.42]), np.array([k * .15, .25, 1.72])]; D.verf(NR['hout']); [D.buis(q, r, .026, .026, 5, 2) for q, r in zip(b, b[1:])]; D.buis([k * .26, .62, .60], [k * .25, .02, .54], .024, n=4)
    for z in np.linspace(.56, 1.34, 7): y = np.interp(z, [.52, .98, 1.42], [.69, .58, .42]); D.verf(NR['eiken' if int(z * 10) % 2 else 'hout']).blok((0, y, z), (.58, .022, .09), Rx(.27))
    D.verf(NR['hout']).blok((0, .60, 1.40), (.50, .34, .028), Rx(.35)).verf(NR['eiken']).buis([-.055, .24, 1.72], [.055, .24, 1.72], .24, n=13, dop=2).verf(NR['ijzer']).buis([-.17, .24, 1.72], [.17, .24, 1.72], .018, n=5); m = lambda y, z: np.array([0, np.interp(z, [.52, .98, 1.42], [.69, .58, .42]) + y, z])
    if wat == 'steen': rnd = np.random.default_rng(3); D.verf(NR['steen']); [D.blok(m(.05 + .05 * j, .66 + .12 * i) + [(k - 1) * .17, 0, 0], (.16, .045, .10), Ry(.12 * (rnd.random() - .5)) @ Rx(.27)) for j in range(4) for i in range(5) for k in (0, 1, 2) if rnd.random() < 1.15 - .24 * j]
    elif wat == 'kaas': D.verf(NR['kaas']); [D.buis(m(.02 + .09 * j, z), m(.02 + .09 * j, z) + [0, .085, .02], .14, .14, 12, 1) for z in (.68, .98, 1.26) for j in range(3 if z < 1.2 else 2)]
    else: D.verf(NR['zakgoed']); oud.bobbel(D, m(.14, .88), (.25, .16, .36)); oud.bobbel(D, m(.33, .92), (.20, .13, .31), Ry(.3))
def bord(h, D):
    c = hand(h, 0, 'Left', .05, .0)[0] + [-.03, .035, .06]; M = Rx(.28); D.vast('LeftForeArm').verf(NR['eiken']).blok(c, (.27, .014, .20), M).verf(NR['papier']).blok(c + M @ [0, .010, 0], (.21, .006, .155), M); c, v, n, d = hand(h, 0, 'Right', .10, .012); D.vast('RightHand').verf(NR['linnen']).buis(c - Y * .035, c + een(np.array([-.25, 1, -.35])) * .17, .003, .008, 4)
def baar(h, D):
    """Een draagbaar met een grote pot vol pijpen in klei: 120 pond, daar zijn er twee voor nodig. De achterste draagt hem in beeld, de voorste loopt ervoor."""
    P = h.plekken()[0]; a = [hand(h, 0, s, .075, .02)[0] for s in ('Left', 'Right')]; y = np.mean([q[1] for q in a]); D.vast('Hips').verf(NR['hout'])
    for k in (1, -1): D.buis([k * .31, y, -.16], [k * .31, y, 2.06], .022, n=5, dop=2)
    for z in (.58, .80, 1.02, 1.24): D.blok((0, y + .025, z), (.64, .022, .13))
    c = np.array([0, y + .04, .92]); D.verf(NR['aarde']).buis(c, c + Y * .12, .17, .25, 12).buis(c + Y * .12, c + Y * .36, .25, .24, 12).buis(c + Y * .36, c + Y * .44, .24, .205, 12).verf(NR['klei']).schijf(c + Y * .42, Y, .205, 11); oud.bobbel(D, c + Y * .42, (.19, .05, .19), n=9, k=4); del P
def hoep(h, D):
    a = hand(h, 0, 'Right', .07, .025)[0]; r = .40; m_ = np.array([-.10, r + .02, .98]); t = np.linspace(0, 2 * pi, 15); D.vast('Hips').verf(NR['hout']); [D.buis(m_ + [0, r * sin(p), r * cos(p)], m_ + [0, r * sin(q), r * cos(q)], .014, n=4) for p, q in zip(t, t[1:])]; D.vast('RightHand').verf(NR['vers']).buis(a - een(np.array([0, -.5, .8])) * .05, a + een(np.array([.12, -.55, .8])) * .34, .010, n=5, dop=2)


lading = lambda wat: lambda h, D: kruiwagen(h, D, wat)
DINGEN = [('zak', 'knecht', 'zak', zakkap, 120), ('zak', 'schipper', 'zak', oud.zak, 120), ('juk', 'boerin', 'juk', oud.juk, 110), ('juk', 'boer', 'juk', oud.juk, 110), ('mand', 'vrouw', 'mand', emmer, 70), ('mand', 'boerin', 'mand', oud.mand, 70), ('hamer', 'werkman', 'hak', oud.hamer, 55), ('troffel', 'werkman', 'metsel', oud.troffel, 55), ('kruiwagen', 'knecht', 'duw', lading('zak'), 120), ('kruiwagen', 'werkman', 'duw', lading('steen'), 120), ('kruiwagen', 'boer', 'duw', lading('kaas'), 120),
          ('bezem', 'vrouw', 'veeg', oud.bezem, 70), ('bezem', 'boerin', 'veeg', oud.bezem, 70), ('stok', 'schipper', 'stok', lambda h, D: oud.stok(h, D, 3.6), 120), ('wandelstok', 'heer', 'stok', oud.wandelstok, 60), ('wandelstok', 'grijs', 'stok', oud.wandelstok, 60), ('schop', 'werkman', 'schep', schop, 90), ('schop', 'knecht', 'schep', schop, 90), *[('pijp', w, 'rook', pijp, 40) for w in ('werkman', 'heer', 'boer', 'schipper', 'grijs')],
          ('kaas', 'knecht', 'draag', kazen, 80), ('kaas', 'boer', 'draag', kazen, 80), ('kaas', 'boerin', 'draag', lambda h, D: kazen(h, D, 2), 80), ('kaas', 'werkman', 'draag', potje, 80), ('bord', 'heer', 'schrijf', bord, 50), ('baar', 'knecht', 'sjouw', baar, 120), ('baar', 'werkman', 'sjouw', baar, 120), ('hoepel', 'knecht', 'hoepel', hoep, 90), ('kroes', 'schipper', 'slok', oud.kroes, 40), ('kroes', 'werkman', 'slok', oud.kroes, 40)]


def alles(rig, tussen):
    F = {n: Figuur(tussen, n) for n in NAMEN}; vast, uit = houdingen(rig, F); per = {k[0]: (*k, {}) for k in vast} | {k: (k, *h.klaar()) for k, h in uit.items()}; assert set(KLIPS) == set(per), set(KLIPS) ^ set(per); klips = [per[k] for k in KLIPS]; bron = {k: (q, h, d, g, hp, v) for k, q, h, d, g, hp, v, _ in klips}
    def houd(wie, klip): q, k, d, g, hp, v = bron[klip]; return Houding(F[wie], q, k, d, g, hp, v or ('gemiddeld' if klip == 'zit' else 'elk'))
    los = []
    for naam, wie, klip, fn, ver in DINGEN: h = houd(wie, klip); D = Ding(); f = fn(h, D) or 0; los.append((naam, NAMEN.index(wie), ver, D.klaar(h, f)))
    return F, klips, los, houd


if __name__ == '__main__':
    wat, rig, tussen, *namen = sys.argv[1:]
    if wat == 'vorm': vorm(rig, tussen, namen or NAMEN); sys.exit()
    from inpakken import mensen
    os.makedirs(WAAR, exist_ok=True); F, klips, los, houd = alles(rig, tussen); print('dingen', [(d[0], NAMEN[d[1]], len(d[3][1])) for d in los])
    zit = {n: dict(zit=round(float(houd(n, 'zit').plekken()[:, 0, 1].mean() - .1 * F[n].hoog / 1.75), 3), mond=[round(float(q), 3) for q in gewoon.mond(F[n])[1:]]) for n in NAMEN}; print('zithoogte', zit)
    # het paard en de koe gaan als laatste twee figuren mee, met hun eigen bewegingen en tuig
    D = {n: vee.Dier(tussen, n) for n in vee.NAMEN}; stap = vee.bewegingen(D); m.kleding = lambda w, kleur, vormen: (vee.vacht if w['naam'] in vee.NAMEN else kleding)(w, kleur, vormen); klips += [(k, *stap[k].klaar()) for k in vee.KLIPS]; iedereen = NAMEN + vee.NAMEN; los += [(n, iedereen.index(w), ver, v) for n, w, ver, v in vee.spullen(D, Ding, NR)]; print('dieren', [(d[0], len(d[3][1])) for d in los[-len(vee.SPULLEN):]]); mensen(rig, tussen, iedereen, klips, (gewoon.staal(), los), WAAR, 82, zit | {n: dict(ouder=vee.OUDER) for n in vee.NAMEN}, verf=lambda w, kleur, vormen: vee.haar(w, kleur) if w['naam'] in vee.NAMEN else daglicht(w, kleur, vormen))
