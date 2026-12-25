# Wat alleen de maker van het spel doet, en wat daar in handen bij hoort: een lens lappen, op een flamingo drijven, een drone besturen, in een strandstoel liggen en een luchtballon laten stijgen. Voor precies dit figuur uitgerekend, met tools/stad/houding.py.
import os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER, os.path.join(HIER, '../stad')]
from bewegingen import alle
from houding import Ding, Figuur, Houding, LINKS, RECHTS, Rx, Ry, Rz, X, Y, Z, een, I
from volk import been, hand, NR, staal, trekker, zender

sin, cos, pi = np.sin, np.cos, np.pi
KLIPS = ['zeem', 'drijf', 'zender', 'strand', 'stijg', 'groet'] # na de veertien van iedereen, in de volgorde van DOET in src/amstelveen/stad/maker.ts
EIGEN = dict(zalm=(236, 196, 170), kerst=(186, 26, 34), bont=(246, 244, 240)); VAK = {k: 40 + i for i, k in enumerate(EIGEN)}
zij = lambda s, v: np.array([s * v[0], v[1], v[2]], float); glad = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - a) / (b - a), 0, 1))
def pose(p, q, w):
    """Tussen twee standen van een arm: (pols, elleboog, (vingers, handpalm))."""
    m = lambda a, b: np.asarray(a, float) * (1 - w) + np.asarray(b, float) * w; return m(p[0], q[0]), m(p[1], q[1]), (m(p[2][0], q[2][0]), m(p[2][1], q[2][1]))


def leeg(fig, n, duur): return Houding(fig, np.tile([0, 0, 0, 1.], (n, 22, 1)), np.zeros((n, 3)), duur, 0., None, 'geen')
def rug(h, f, hoeken, om=np.eye(3)):
    """Hoe ver de rug, de nek en het hoofd naar voren (+) of naar achteren (-) hellen, van het bekken omhoog; de armen gaan mee met de borst."""
    for b, a in zip(('Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head'), hoeken): h.R[f, I(b)] = om @ Rx(a)
    for b in (6, 7, 8, 9, 10, 11, 12, 13): h.R[f, b] = h.R[f, I('Spine')]


def houdingen(rig, fig):
    B = {k: v for k, *v in alle(rig)}; uit = {}
    def H(klip, n, duur): q, h, _, gang, heup = B[klip]; k = (np.arange(n) / n * len(q)).astype(int); return Houding(fig, q[k], h[k], duur, gang, heup, 'elk')
    # lappen op een schaarlift: de linkerhand op de reling, de trekker in de rechter. De rondjes gaan naast het hoofd, zodat het gezicht vrij blijft
    def zeem(f, u): t = 2 * pi * u; return [((.27, 1.12, .20), (.8, -.6, -.6), ((-.10, -.35, .93), (-.15, -.93, -.35))), ((-.48 + .15 * sin(t), 1.57 + .14 * cos(t), .33), (-.8, -.7, .1), ((.0, .80, .60), (0, -.55, .83)))]
    uit['zeem'] = H('kijk', 20, 3.2).kalm(.95).gewrichten(Head=Rx(-.12)).armen(zeem)
    # op de rug van een opblaasflamingo: benen aan weerszijden in het water, de linkerhand aan de hals van de vogel, het gezicht naar links. Hoogte 0 is het water, het zitvlak is op .34
    n = 54; h = leeg(fig, n, 9.)
    for f in range(n):
        t = 2 * pi * f / n; h.H[f] = [.012 * sin(t), .452 - fig.r[0][1], -.02]; rug(h, f, (-.10, -.08, -.03, .0, .0, .02 + .05 * sin(t + 1)), Rz(.035 * sin(t)) @ Ry(.05 * sin(2 * t)))
        h.R[f, I('neck')] = Ry(.16) @ h.R[f, I('neck')]; h.R[f, I('Head')] = Ry(.44) @ h.R[f, I('Head')]
        for s, k in (LINKS, RECHTS): been(h, f, s, (k * .47, -.02, .13 + .05 * sin(2 * t + k)), (k * 1., .45, .9), Ry(k * .5) @ Rx(.35))
    hals = lambda u: ((.115, .86, .375), (.8, -.8, -.1), ((-.25, .30, .92), (-.92, -.10, -.35))); knie = ((-.27, .50, .20), (-.8, -.4, -.8), ((-.15, -.30, .94), (.05, -.95, -.30)))
    def groet(u, w, y=1.27): t = 2 * pi * u; return ((-.40 - .13 * sin(w * t), y + .03 * cos(2 * w * t), .08), (-1, -.8, -.4), ((-.25 - .45 * sin(w * t), 1, .12), (0, -.05, 1)))
    wuif = lambda u, a, b: glad(a, a + .07, u) * (1 - glad(b - .07, b, u)); uit['drijf'] = h.armen(lambda f, u: [hals(u), pose(knie, groet(u, 7), wuif(u, .06, .70))])
    # een drone besturen: duimen op de knuppels, ellebogen in de zij
    w = lambda u, k: np.array([.004 * sin(2 * pi * (2 * u + k)), .005 * sin(2 * pi * (u + k)), .004 * cos(2 * pi * (3 * u + k))])
    uit['zender'] = H('kijk', 16, 5.3).kalm(.9).gewrichten(Spine02=Rx(-.10), Head=Rx(-.12)).armen(lambda f, u: [(zij(s, (.152, 1.105, .20)) + w(u, k), zij(s, (.55, -1, -.25)), (zij(s, (-.24, .12, .96)), zij(s, (-1, .1, -.2)))) for s, k in ((1, 0), (-1, .3))])
    # onderuit in een strandstoel met de krant, en af en toe een hand omhoog. Hoogte 0 is de grond
    n = 60; h = leeg(fig, n, 11.)
    for f in range(n):
        u = f / n; t = 2 * pi * u; op = wuif(u, .52, .97); h.H[f] = [0, .352 - fig.r[0][1], -.06 - fig.r[0][2]]; adem = .012 * sin(3 * t); rug(h, f, (-.74, -.72, -.66 + adem, -.60 + adem, -.36, -.02 - .10 * op), Ry(.05 * op)); h.R[f, I('Head')] = Ry(-.10 * op + .09 * sin(2 * t) * (1 - op)) @ h.R[f, I('Head')]
        been(h, f, 'Left', (.035, .125, .735), (.10, 1, .4), Ry(.20) @ Rx(-.75)); been(h, f, 'Right', (.045, .225, .715), (-.25, 1, .4), Ry(.05) @ Rx(-.70 + .10 * sin(4 * t)))
    lees = lambda s, u: (zij(s, (.215, .70 + .006 * sin(2 * pi * u + s), .02)), zij(s, (.9, -.8, -.3)), (zij(s, (-.10, .35, .93)), zij(s, (-.9, .1, -.3)))); zak = ((.225, .62, .06), (.9, -.8, -.3), ((-.05, .20, .97), (-.9, .1, -.3)))
    def strand(f, u): op = wuif(u, .52, .97); x, y, z = groet(u, 9)[0]; return [pose(lees(1, u), zak, op), pose(lees(-1, u), ((x - .02, y - .13, z - .20), *groet(u, 9)[1:]), op)]
    uit['strand'] = h.armen(strand)
    # in het mandje van een luchtballon: de linkerhand om een touw, de rechter zwaait. Dat touw loopt van (.58, 1.08, .25) naar (.36, 2.05, .15)
    uit['stijg'] = H('kijk', 48, 7.).kalm(.85).gewrichten(Spine02=Rx(-.08), Head=Rx(-.02)).armen(lambda f, u: [((.485, 1.36, .19), (.6, -1, -.5), ((.05, .55, .84), (-.35, .30, -.88))), groet(u, 8, 1.70)])
    # rechtop zwaaien; wat hij in de linkerhand heeft, zakt mee naar beneden
    uit['groet'] = H('kijk', 24, 2.6).kalm(.9).gewrichten(Spine02=Rx(-.09), Head=Rx(-.12)).armen(lambda f, u: [None, groet(u, 3, 1.68)]); return [(k, *v, None) for k, v in B.items()], uit


# ---- wat hij vasthoudt ----
def krant(h, D):
    """Een roze zakenkrant, opengeslagen op schoot. De krant zit vast aan de linkerhand; de rechter kan zwaaien."""
    L, R = hand(h, 0, 'Left', .08, .02)[0], hand(h, 0, 'Right', .08, .02)[0]; o = (L + R) / 2; rug = o + [0, -.01, .07]; u = een([0, 1, .55]); D.vast('LeftHand').verf(VAK['zalm'])
    for p, k in ((L, 1), (R, -1)): b = p + [k * .03, 0, 0]; D.vlak(*[(rug if i else b) + u * j + [0, 0, .004 * k] for i, j in ((1, -.17), (0, -.17), (0, .21), (1, .21))][::k]); D.vlak(*[(rug if i else b) + u * j + [0, 0, .012] for i, j in ((1, -.17), (0, -.17), (0, .21), (1, .21))][::-k])
def kerstmuts(h, D):
    """Een kerstmuts, om het haar heen: een rand van bont, een rode punt die opzij valt, en een pompon."""
    i = I('Head'); f, P, R = 0, h.plekken()[0, i], h.R[0, i]; v = h.fig.V[h.fig.b[:, 0] == i] - h.fig.r[i]; top = v[:, 1].max(); rand = top - .098; m = v[(v[:, 1] > rand - .02) & (v[:, 1] < rand + .03)]; mx, mz = (m[:, 0].max() + m[:, 0].min()) / 2, (m[:, 2].max() + m[:, 2].min()) / 2; a, b = np.ptp(m[:, 0]) / 2 + .010, np.ptp(m[:, 2]) / 2 + .010
    K = Rx(-.20); q = lambda x, y, z: P + R @ (np.array([mx, rand + .012, mz]) + K @ np.array([x, y, z])); D.vast('Head'); n = 12; w = np.arange(n + 1) / n * 2 * pi
    ring = lambda r, y, dx=0., dz=0.: np.array([q(a * r * cos(t) + dx, y, b * r * sin(t) + dz) for t in w]); U = lambda y: np.stack([w / 6.2832, 0 * w + y], 1)
    def band(r): g = len(r); F = [t for j in range(g - 1) for i in range(n) for t in ([j * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1], [j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1])]; D._bij(np.concatenate(r), F, np.concatenate([U(j / (g - 1)) for j in range(g)]))
    D.verf(VAK['bont']); band([ring(.98, -.024), ring(1.13, -.012), ring(1.15, .014), ring(1.02, .030)]); D.verf(VAK['kerst']); band([ring(1.02, .026), ring(.99, .075, -.006), ring(.78, .125, -.030, -.012), ring(.50, .150, -.082, -.030), ring(.26, .128, -.142, -.045), ring(.10, .080, -.182, -.050)]); D.verf(VAK['bont']).bol(q(-.190, .058, -.050), .028, 7, 5)


def dingen(uit):
    """(naam, figuur, tot hoeveel meter, vorm): alles van de maker, ook nog eens met een kerstmuts erbij."""
    los = []
    for naam, klip, fn in (('trekker', 'zeem', trekker), ('zender', 'zender', zender), ('krant', 'strand', krant), ('', 'stijg', None)):
        for muts in (False, True):
            if not (naam or muts): continue
            D = Ding(); h = uit[klip]; fn and fn(h, D); muts and kerstmuts(h, D); los.append((naam + 'muts' if muts else naam, D.klaar(h, 0)))
    return los


def kleuren():
    blad = staal(); v, u = np.mgrid[0:32, 0:32] / 31.; rnd = np.random.default_rng(7)
    for k, c in EIGEN.items():
        m = 1.05 - .12 * v
        if k == 'zalm': m = m * np.where((v * 32 % 4 < 2) & (rnd.random((32, 32)) < .8) & (np.abs(u - .5) > .04) & (u > .08) & (u < .92), .6, 1.) * np.where((v > .06) & (v < .16) & (u > .12) & (u < .82), .35, 1)
        if k == 'bont': m = m * (1 + .10 * (rnd.random((32, 32)) - .5))
        y, x = divmod(VAK[k], 8); blad[y * 32:y * 32 + 32, x * 32:x * 32 + 32] = np.clip(np.array(c) / 255. * m[..., None], 0, 1)
    return blad


def alles(rig, tussen, wie=12, ver=70):
    fig = Figuur(tussen, 'maker'); vast, uit = houdingen(rig, fig); klips = vast + [(k, *uit[k].klaar()) for k in KLIPS]; return klips, (kleuren(), [(naam, wie, ver, vorm) for naam, vorm in dingen(uit)]), uit, fig
