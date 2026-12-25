# De mensen van Gouda: negentien figuren, wat ze doen en wat ze in hun handen hebben. De figuren zijn omgezet met tools/amstelveen/mensen.py; de handen zijn hier uitgerekend (houding.py).
# Gebruik: volk.py RIGMAP TUSSENMAP  legt alles in src/beeld/later (komt pas binnen als het menu er al staat).
import os, sys
import numpy as np
from scipy import ndimage as nd

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER, os.path.join(HIER, '../amstelveen')]
import bewegingen as bw
from houding import Ding, Figuur, Houding, LINKS, RECHTS, Rx, Ry, Rz, X, Y, Z, assen, draai, een, naar_quat, I

WAAR = os.path.join(HIER, '../../src/beeld/later')
NAMEN = ['blazer', 'rugzak', 'jas', 'grijs', 'hijab', 'puffer', 'vest', 'trui', 'jongen', 'meisje', 'kaasboer', 'dracht', 'ober', 'oma', 'muts', 'piloot', 'parka', 'wol', 'kerstman'] # zelfde volgorde als WIE in src/stad/volk.ts
KLIPS = ['wandel', 'slenter', 'loop', 'app', 'ren', 'praat', 'klets', 'bel', 'kijk', 'zwaai', 'dans', 'zit', 'fiets', 'wacht', 'juich', 'huppel', 'drink', 'slok', 'draag', 'rol', 'zender', 'duw', 'trek', 'blad', 'tas', 'ballon', 'foto', 'schilder', 'veeg', 'zeem', 'trekzak', 'vis', 'lees', 'zitzwaai', 'schaats', 'slee', 'vaar', 'proost', 'vaarzwaai', 'stuurt'] # zelfde volgorde als KLIP in src/stad/mens.ts
sin, cos, pi = np.sin, np.cos, np.pi
SLOK = [*np.linspace(60, 96, 8), *np.linspace(96, 60, 8)[1:], *np.linspace(62, 112, 12), *np.linspace(118, 214, 12), *np.linspace(220, 231, 5)] # iets te drinken voor zich, een slok, en weer neer
ERBIJ = dict(juich=('jongen', 13, (1, 56), 0), huppel=('meisje', 20, (18, 62), 1), draag=('kaasboer', 14, (6, 72), 1), drink=('ober', 7, SLOK, 0), slok=('muts', 7, (1, 266), 0))
G = np.radians


# ---- houdingen ----
def houdingen(rig, F):
    """Elke uitgerekende beweging: (naam, Houding). De naam staat ook in KLIP (src/stad/mens.ts)."""
    bw.KLIPS.update(ERBIJ); B = {k: v for k, *v in bw.alle(rig)}
    def H(wie, klip, voet='elk', n=None, duur=None):
        q, h, d, gang, heup = B[klip]
        if n: k = (np.arange(n) / n * len(q)).astype(int); q, h = q[k], h[k]
        return Houding(F[wie], q, h, duur or d, gang, heup, voet)
    uit = {}; bind = lambda s, v: np.array([s * v[0], v[1], v[2]], float)

    # een piloot met zijn zender: duimen op de knuppels, ellebogen in de zij
    h = H('piloot', 'kijk', n=16, duur=5.3).kalm(.9).gewrichten(Head=Rx(.10)); w = lambda u, k: np.array([.004 * sin(2 * pi * (2 * u + k)), .005 * sin(2 * pi * (u + k)), .004 * cos(2 * pi * (3 * u + k))])
    uit['zender'] = h.armen(lambda f, u: [(bind(s, (.152, 1.075, .20)) + w(u, k), bind(s, (.55, -1, -.25)), (bind(s, (-.24, .12, .96)), bind(s, (-1, .1, -.2)))) for s, k in ((1, 0), (-1, .3))])
    # achter een kinderwagen, en met een touw van de slee achter zich aan
    uit['duw'] = H('trui', 'wandel').gewrichten(Spine02=Rx(.07)).armen(lambda f, u: [(bind(s, (.17, 1.01, .23)), bind(s, (.5, -1, -.5)), (bind(s, (-.1, -.25, .96)), (0, -1, -.2))) for s in (1, -1)])
    uit['trek'] = H('jas', 'wandel').gewrichten(Spine02=Rx(.05)).armen(lambda f, u: [((.25, .80, -.10), (.5, -.4, -1), ((.02, -.72, -.69), (-1, 0, 0))), None])
    # een ober met een blad vol glazen op zijn hand, een tas aan een arm, een ballon aan een touwtje
    uit['blad'] = H('ober', 'wandel').armen(lambda f, u: [((.275, 1.36, .12), (.75, -1, .1), ((.10, .16, .98), (0, 1, 0))), None])
    uit['tas'] = H('trui', 'loop').armen(lambda f, u: [((.285, .83, .02 + .035 * sin(2 * pi * u)), (.35, -.2, -1), ((.03, -1, .06), (-1, 0, 0))), None])
    uit['ballon'] = H('jongen', 'wandel').armen(lambda f, u: [None, ((-.185, .82, .19), (-.5, -1, -.4), ((.1, .45, .89), (1, 0, 0)))])
    # met een telefoon omhoog om een foto te maken
    uit['foto'] = H('rugzak', 'kijk', n=18, duur=6).kalm(.8).gewrichten(Spine=Rx(-.05), Head=Rx(-.12)).armen(lambda f, u: [(bind(s, (.115, 1.50 + .02 * sin(2 * pi * u), .25)), bind(s, (.8, -1, .1)), (bind(s, (-.30, .72, .62)), bind(s, (-.6, -.45, .55)))) for s in (1, -1)])
    # een schilder: palet op de linkerhand, het penseel in de rechter
    def verf(f, u): t = 2 * pi * u; return [((.20, 1.02, .19), (.6, -1, -.2), ((-.42, .10, .90), (.05, 1, 0))), ((-.17 + .055 * sin(t) + .03 * sin(3 * t), 1.19 + .06 * cos(t) + .02 * sin(4 * t), .33 + .015 * sin(3 * t)), (-.7, -1, .1), ((.22, .18, .96), (.9, -.35, -.1)))]
    uit['schilder'] = H('hijab', 'kijk', n=28, duur=7).kalm(.82).gewrichten(Head=Rx(.06)).armen(verf)
    # vegen: de bezem gaat heen en weer en het lijf draait mee
    def steel(u): t = 2 * pi * u; a = .42 * sin(t); top = np.array([.10 - .05 * sin(t), 1.38, .24]); voet = np.array([-.02 + .62 * sin(a), .10 + .05 * max(0, cos(t)) ** 2, .80 * cos(a)]); return top, voet
    def veeg(f, u):
        top, voet = steel(u); d = een(voet - top); kant = een(np.cross(d, X)) # om de steel: duimen naar de bovenkant
        return [(top + d * .52 + [.045, .0, -.075], (.7, -.8, -.5), (een([-.35, -.15, .9]), (-.75, .1, -.6))), (top + d * .13 + [-.055, .0, -.07], (-.8, -.6, -.3), (een([.35, -.1, .93]), (.75, 0, -.6)))]
    h = H('vest', 'kijk', n=18, duur=2.5).kalm(.95); [h.R.__setitem__((f, slice(1, 14)), Ry(.20 * sin(2 * pi * f / h.n)) @ Rx(.10) @ h.R[f, 1:14]) for f in range(h.n)]; uit['veeg'] = h.armen(veeg)
    # ramen lappen op een ladder
    def zeem(f, u): t = 2 * pi * u; return [((.19, 1.33, .30), (.7, -1, -.2), ((-.25, .25, .93), (-.9, 0, .3))), ((-.02 + .24 * sin(t), 1.66 + .07 * sin(2 * t), .31), (-.8, -.7, .1), ((.0, .80, .60), (0, -.55, .83)))]
    uit['zeem'] = H('puffer', 'kijk', n=20, duur=3).kalm(.95).gewrichten(Head=Rx(-.12)).armen(zeem)
    # accordeon: de balg gaat open en dicht
    def trekzak(f, u): t = 2 * pi * u; o = .5 + .5 * sin(t); return [((.235 + .10 * o, 1.10 + .03 * o, .19), (.8, -1, -.3), ((-.10, .05, .99), (-1, 0, -.05))), ((-.235 - .04 * o, 1.12, .19), (-.8, -1, -.3), ((.10, -.25, .96), (1, 0, -.05)))]
    h = H('vest', 'kijk', n=20, duur=2.8).kalm(.9); [h.R.__setitem__((f, slice(1, 14)), Rz(.045 * sin(2 * pi * f / h.n)) @ h.R[f, 1:14]) for f in range(h.n)]; uit['trekzak'] = h.armen(trekzak)
    # zittend: vissen, de krant lezen, en zwaaien
    uit['vis'] = H('grijs', 'zit', 'gemiddeld', n=20, duur=9).kalm(.7).gewrichten(Spine02=Rx(-.10)).armen(lambda f, u: [((.075, .865 + .008 * sin(2 * pi * u), .40), (.8, -1, -.1), ((-.42, .05, .90), (-.3, .95, 0))), ((-.115, .80 + .005 * sin(2 * pi * u), .14), (-.8, -.7, -.6), ((.28, .14, .95), (.9, .3, -.2)))])
    uit['lees'] = H('grijs', 'zit', 'gemiddeld', n=20, duur=9).kalm(.75).gewrichten(Spine02=Rx(-.24), Head=Rx(.22)).armen(lambda f, u: [(bind(s, (.235, .84 + .006 * sin(2 * pi * u + s), .29)), bind(s, (.8, -1, -.2)), (bind(s, (-.12, .42, .90)), bind(s, (-.9, .1, -.3)))) for s in (1, -1)])
    def wuif(f, u): t = 2 * pi * u; return [None, ((-.40 - .13 * sin(2 * t), 1.36 + .03 * cos(4 * t), .10), (-1, -.8, -.4), ((-.25 - .45 * sin(2 * t), 1, .12), (0, -.05, 1)))]
    uit['zitzwaai'] = H('trui', 'zit', 'gemiddeld', n=20, duur=1.7).kalm(.92).gewrichten(Spine02=Rx(-.16), Head=Rx(-.10)).armen(wuif)
    # de kaasdrager: zijn eigen loop, met de handen vast onder de plank
    h = H('kaasboer', 'draag'); P = h.plekken(); s = I('Spine'); vast = {k: ((P[:, I(k + 'Hand')] - P[:, s])[:, None] @ h.R[:, s])[:, 0].mean(0) for k in ('Left', 'Right')}; gem = (vast['Left'] * [-1, 1, 1] + vast['Right']) / 2 + [0, -.15, .02]; h.plank = gem
    uit['draag'] = h.armen(lambda f, u: [(P[f, s] + h.R[f, s] @ (gem * [-k, 1, 1]), bind(k, (.6, -1, -.2)), (h.R[f, s] @ [k * .05, .05, 1.], h.R[f, s] @ [0, 1., 0])) for k in (1, -1)])
    # achter een rollator: de handen blijven op de handvatten
    benen = [s + k for s in ('Left', 'Right') for k in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]; h = H('oma', 'wandel', duur=1.35).kalm(.55, benen); h.H[:, [0, 2]] *= .5; h = h.gewrichten(Spine02=Rx(.13), neck=Rx(-.07)).op_de_grond().meet_gang(); uit['rol'] = h.armen(lambda f, u: [(bind(s, (.265, .845, .115)), bind(s, (.6, -.6, -1)), (bind(s, (-.12, -.12, .98)), bind(s, (-.45, -.9, 0)))) for s in (1, -1)])
    # drinken: aan een tafeltje, en staand uit een beker
    uit['drink'] = slok(F['ober'], H('ober', 'drink', 'gemiddeld'), 'Right', .91, 1.15, .08, .036, .805); uit['slok'] = slok(F['muts'], H('muts', 'slok'), 'Left', 1.2, 1.5, .055, .042)
    # in een sloep zit je laag: de voeten vooruit op de vloer, en een hand die niets te doen heeft op het been
    def sloep(wie, h, rechts=None): h, zak = laag(F[wie], h); P = h.plekken()[:, 0]; rust = lambda f, s: (P[f] + bind(s, (.165, .115, .225)), bind(s, (.8, -.6, -1)), (bind(s, (-.30, -.22, .93)), bind(s, (-.1, -.97, -.2)))); return h.armen(lambda f, u: [rust(f, 1), rechts(f, u, zak) if rechts else rust(f, -1)])
    uit['vaar'] = sloep('grijs', H('grijs', 'zit', 'gemiddeld', n=20, duur=9).kalm(.82).gewrichten(Spine02=Rx(-.16), Head=Rx(.08))); uit['proost'] = sloep('ober', uit['drink'].kopie(), lambda f, u, zak: None)
    uit['stuurt'] = sloep('grijs', H('grijs', 'zit', 'gemiddeld', n=20, duur=7).kalm(.86).gewrichten(Spine02=Rx(-.20), Head=Rx(.10)), lambda f, u, zak: ((-.27 + .015 * sin(2 * pi * u), .81, .355), (-.8, -1, -.3), ((-.62, -.30, .72), (-.15, -.95, -.28)))) # schuin naast de helmstok, met een hand erop
    uit['vaarzwaai'] = sloep('trui', H('trui', 'zit', 'gemiddeld', n=20, duur=1.7).kalm(.92).gewrichten(Spine02=Rx(-.16), Head=Rx(-.10)), lambda f, u, zak: (lambda p, *meer: (np.array(p) - [0, zak, 0], *meer))(*wuif(f, u)[1]))
    uit['schaats'] = schaats(F['puffer']); uit['slee'] = slee(F['jongen'], H('jongen', 'zit', 'geen', n=16, duur=5)); return [(k, *v, dict(juich='laagst', huppel='laagst').get(k)) for k, v in B.items()], uit


def mond(fig):
    """Waar iemands mond zit, vanaf het gewricht van zijn hoofd: net onder en achter het puntje van zijn neus."""
    i = I('Head'); v = fig.V[(fig.b[:, 0] == i) & (abs(fig.V[:, 0]) < .03)] - fig.r[i]; n = v[v[:, 2].argmax()]; return np.array([0, n[1] - .045, n[2] - .022])


def slok(fig, h, s, van, tot, rand, uit, laagst=0, kantel=.75, zwenk=.95):
    """Drinken: het glas blijft rechtop, en eenmaal hoog kantelt het met de rand aan de lippen. `van`, `tot`: tussen welke hoogtes van de pols dat gebeurt; `rand`: hoe ver de rand boven het midden van de hand zit; `uit`: hoe ver het glas van de handpalm af zit (zie `hand`). Het spel doet hetzelfde voor ieders eigen mond (src/beeld/volk.ts)."""
    k = 1 if s == 'Left' else -1; P = h.plekken(); p = P[:, I(s + 'Hand')]; w = np.clip((p[:, 1] - van) / (tot - van), 0, 1); w = np.round(w * w * (3 - 2 * w), 2); hoofd = h.R[:, I('Head')].copy(); p[:, 1] = np.maximum(p[:, 1], laagst)
    rust = assen((-k * .25, .05, .97), (-k * .95, 0, -.25)); op = Rx(-kantel) @ Ry(-k * zwenk) @ rust; bij = np.array([0, .034 * sin(kantel) - rand * cos(kantel), .034 * cos(kantel) + rand * sin(kantel)]) - .085 * op[:, 0] - uit * op[:, 1]; h.extra = dict(mond=dict(arm=I(s + 'Arm'), bij=[round(float(q), 3) for q in bij], mee=[float(q) for q in w]))
    def arm(f): a, b = naar_quat(rust), naar_quat(hoofd[f] @ op); b = b if a @ b >= 0 else -b; M = draai(een(a * (1 - w[f]) + b * w[f])); return p[f] * (1 - w[f]) + (P[f, I('Head')] + hoofd[f] @ (mond(fig) + bij)) * w[f], (k * .7, -1, .1), (M[:, 0], M[:, 1])
    return h.armen(lambda f, u: [arm(f) if k == 1 else None, arm(f) if k == -1 else None])


def been(h, f, a, enkel, heen, voet):
    """Zet in beeld f de enkel op zijn plek, met de knie naar `heen`. `a`: de naam van de kant."""
    r, R, P = h.fig.r, h.R[f], h.plekken()[f]; a, b, c, d = (I(a + q) for q in ('UpLeg', 'Leg', 'Foot', 'ToeBase')); l1, l2 = np.linalg.norm(r[b] - r[a]), np.linalg.norm(r[c] - r[b]); knie, e = bw.knik(P[a], np.asarray(enkel, float), l1, l2, np.asarray(heen, float)); R[a] = bw.as_(knie - P[a], X) @ bw.as_(r[b] - r[a], X).T; R[b] = bw.as_(e - knie, X) @ bw.as_(r[c] - r[b], X).T; R[c] = R[d] = voet


def laag(fig, h, zitting=.365):
    """Op een laag bankje: de knieën iets omhoog en de voeten een stuk naar voren, plat op de vloer. Terug: ook hoeveel lager iemand nu zit."""
    zak = h.plekken()[:, 0, 1].mean() - zitting - .1 * fig.hoog / 1.75; h.H[:, 1] -= zak; P = h.plekken()
    for f in range(h.n): [been(h, f, s, [k * .125, fig.r[I(s + 'Foot')][1], P[f, 0, 2] + .49 + .035 * k], (k * .2, 1, .35), Ry(k * .16)) for s, k in (LINKS, RECHTS)]
    return h, zak


def slee(fig, h):
    """Een kind op een slee of in een bakfiets: de benen vooruit, de handen langs de zij. Hoogte 0 is waar het op zit."""
    h.kalm(.8).gewrichten(Spine02=Rx(-.20)); h.H[:, 1] = .105 - fig.r[0][1]
    for f in range(h.n): [been(h, f, s, (k * .10, .085, .56 + .02 * k), (k * .2, 1., .1), Ry(k * .15) @ Rx(-.95)) for s, k in (LINKS, RECHTS)]
    return h.armen(lambda f, u: [(np.array([k * .225, .13, .10]), (k * .5, -.1, -1), ((k * .05, -.45, .9), (-k, 0, 0))) for k in (1, -1)])


def schaats(fig, n=24):
    """Rustig schaatsen: diep zitten, om en om zijwaarts afzetten, de armen zwaaien mee."""
    h = Houding(fig, np.tile([0, 0, 0, 1.], (n, 22, 1)), np.zeros((n, 3)), 1.7, 5.2, None, 'geen'); r = fig.r; zacht = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - a) / (b - a), 0, 1))
    for f in range(n):
        u = f / n; t = 2 * pi * u; R = h.R[f]; h.H[f] = [.075 * sin(t), -.115 - .02 * cos(2 * t), 0]; R[0] = Rx(.20) @ Rz(-.05 * sin(t))
        for i, a in ((1, .34), (2, .42), (3, .46), (4, .30), (5, .06), (6, .46), (10, .46)): R[i] = Ry(-.16 * sin(t)) @ Rz(-.06 * sin(t)) @ Rx(a)
        for s, k, fase in (('Left', 1, 0.), ('Right', -1, .5)):
            v = (u + fase + .02) % 1; af = zacht(.46, .72, v) * (1 - zacht(.72, .98, v)); til = sin(pi * np.clip((v - .72) / .26, 0, 1)); enkel = (k * (.055 + .40 * af), r[I(s + 'Foot')][1] + .13 * til, .06 - .16 * zacht(0, .46, v) - .24 * af + .10 * zacht(.72, 1., v)); been(h, f, s, enkel, (k * .25, .2, 1.), Ry(k * .62 * af) @ Rz(k * .30 * af) @ Rx(.30 * til))
    def armen(f, u): t = 2 * pi * u; S = h.plekken_f[f]; return [(S[I(s + 'Arm')] + [k * (.09 - .07 * sin(t) * k), -.44 + .07 * abs(sin(t)), .04 - k * .36 * sin(t)], (k * .35, -.3, -1), None) for s, k in (('Left', 1), ('Right', -1))]
    h.plekken_f = h.plekken(); return h.armen(armen)


# ---- wat ze vasthouden ----
KLEUR = dict(zwart=(26, 27, 30), grijs=(74, 78, 84), wit=(240, 238, 232), chroom=(186, 190, 196), hout=(176, 128, 82), eiken=(118, 80, 50), kaas=(246, 188, 58), oranje=(224, 138, 44), rood=(178, 42, 40), wijn=(104, 22, 34), blauw=(38, 70, 122), groen=(52, 98, 70), krant=(214, 210, 200), glas=(196, 212, 216), bier=(216, 146, 38), koffie=(92, 58, 38), leer=(112, 70, 42), linnen=(206, 188, 154), prei=(104, 142, 70), brood=(196, 136, 74), balg=(150, 32, 40), ivoor=(238, 232, 214), ballonrood=(214, 44, 46), ballongeel=(246, 192, 44), ballonblauw=(52, 124, 178), room=(250, 244, 230), staal=(150, 156, 164), stro=(192, 152, 84), scherm=(70, 118, 164), fluo=(238, 112, 30), touw=(200, 190, 170), melk=(226, 200, 168))
NR = {k: i for i, k in enumerate(KLEUR)}
def staal():
    """Het plaatje met alle kleuren: vakjes van 32, met een beetje licht en donker, houtnerf, krantenletters en de streep van een balg."""
    rnd = np.random.default_rng(4); blad = np.zeros((256, 256, 3), np.float32); v, u = np.mgrid[0:32, 0:32] / 31.
    for k, i in NR.items():
        a = np.array(KLEUR[k]) / 255.; m = 1.06 - .16 * v + .05 * nd.gaussian_filter(rnd.normal(size=(32, 32)), 1.2)
        if k in ('hout', 'eiken'): m = m * (1 + .5 * nd.gaussian_filter(rnd.normal(size=(32, 32)), (.6, 7)))
        if k == 'krant': m = m * np.where((v * 32 % 4 < 2) & (rnd.random((32, 32)) < .75) & (np.abs(u - .5) > .04) & (u > .1) & (u < .9), .55, 1.) * np.where((v > .06) & (v < .16) & (u > .15) & (u < .8), .35, 1)
        if k == 'linnen': m = m * (1 + .10 * sin(u * 100) * sin(v * 100))
        if k == 'kaas': m = m * (1 + .5 * nd.gaussian_filter(rnd.normal(size=(32, 32)), 2.5)) * np.where(np.abs(v - .5) > .42, .86, 1)
        if k == 'stro': m = m * (1 + .5 * nd.gaussian_filter(rnd.normal(size=(32, 32)), (6, .5)))
        if k.startswith('ballon'): m = m + 1.1 * np.exp(-((u - .32) ** 2 + (v - .28) ** 2) / .006)
        if k == 'scherm': m = np.where((v > .55) & (np.abs(u - .5) < .3 + .2 * v), .8, 1.3) * m
        y, x = divmod(i, 8); blad[y * 32:y * 32 + 32, x * 32:x * 32 + 32] = np.clip(a * m[..., None], 0, 1)
    return blad


def hand(h, f, s, ver=.085, uit=.03): p, v, n, d, _ = h.greep(f, s); return p + v * ver + n * uit, v, n, d
def zender(h, D):
    m = np.array([0, 1.105, .335]); M = Rx(-.25); D.vast('LeftHand').verf(NR['grijs']).blok(m, (.185, .052, .105), M).verf(NR['zwart']).blok(m + M @ [0, .028, -.028], (.12, .006, .04), M)
    for s in (1, -1): D.verf(NR['zwart']).buis(m + [s * .055, .024, .01], m + [s * .055, .062, .004], .006, .009, 5, 1).verf(NR['staal']).buis(m + [s * .06, .02, .045], m + [s * .10, .16, .10], .004, n=4)
    D.verf(NR['fluo']).blok(m + M @ [0, .0285, .03], (.05, .004, .018), M)
def beker(h, D, s='Left', kleur='rood'): c, v, n, d = hand(h, 0, s, .085, .042); D.vast(s + 'Hand').verf(NR[kleur]).buis(c - Y * .055, c + Y * .045, .036, .040, 9).schijf(c - Y * .055, -Y, .036, 8).verf(NR['room']).bol(c + Y * .048, (.037, .022, .037), 8, 4)
def glas(h, D, s='Right', wat='bier'): c, v, n, d = hand(h, 0, s, .085, .036); D.vast(s + 'Hand').verf(NR[wat]).buis(c - Y * .06, c + Y * .055, .026, .033, 9).schijf(c - Y * .06, -Y, .026, 8); D.verf(NR['room' if wat == 'bier' else 'glas']).buis(c + Y * .055, c + Y * .08, .033, .034, 9, 1)
def blad(h, D):
    c, v, n, d = hand(h, 0, 'Left', .10, .022); D.vast('LeftHand').verf(NR['chroom']).buis(c, c + Y * .008, .10, .19, 14).schijf(c + Y * .007, Y, .186, 12).schijf(c, -Y, .11, 10).verf(NR['staal']).buis(c + Y * .008, c + Y * .022, .19, .195, 14)
    for i, (a, r, wat) in enumerate(((.3, .10, 'bier'), (1.7, .11, 'koffie'), (3.0, .10, 'bier'), (4.4, .11, 'wijn'), (5.4, .02, 'bier'))): p = c + [cos(a) * r, .008, sin(a) * r]; D.verf(NR['wit' if wat == 'koffie' else wat]).buis(p, p + Y * (.06 if wat == 'koffie' else .11), .025, .034 if wat == 'koffie' else .031, 7, 1); wat == 'bier' and D.verf(NR['room']).buis(p + Y * .11, p + Y * .13, .031, .031, 7, 1)
def plank(h, D):
    s = I('Spine'); P, R = h.plekken()[0], h.R[0, s]; m = P[s] + R @ (h.plank * [0, 1, 1] + [0, .045, .13]); D.vast('Spine').verf(NR['hout']).blok(m, (1.62, .03, .30), R)
    for i in range(5): c = m + R @ [(i - 2) * .315, .017, .0]; D.verf(NR['kaas' if i % 4 != 2 else 'oranje']).buis(c, c + R @ [0, .03, 0], .125, .145, 12).buis(c + R @ [0, .03, 0], c + R @ [0, .09, 0], .145, .145, 12).buis(c + R @ [0, .09, 0], c + R @ [0, .115, 0], .145, .125, 12).schijf(c + R @ [0, .115, 0], R @ Y, .126, 12)
def tas(h, D, kleur='linnen'):
    c, v, n, d = hand(h, 0, 'Left', .10, .0); D.vast('LeftHand'); o = c - Y * .36
    for z in (-.055, .055): D.verf(NR['leer']).buis(c + [0, .01, 0], o + [0, .19, z * 1.6], .007, n=4)
    D.verf(NR[kleur]).blok(o, (.13, .34, .36)).verf(NR['brood']).buis(o + [.01, .05, .10], o + [.03, .32, .15], .028, .024, 6, 1).verf(NR['prei']).buis(o + [-.02, .10, -.08], o + [-.05, .36, -.16], .016, .045, 5).buis(o + [.03, .10, -.04], o + [.05, .33, -.05], .014, .040, 5).verf(NR['oranje']).bol(o + [0, .175, .02], .04, 6, 4)
def ballon(h, D, kleur='ballonrood'):
    c, v, n, d = hand(h, 0, 'Right', .07, .02); D.vast('RightHand'); t = c + [-.05, .80, .02]; k = [c, c + [-.03, .28, .0], c + [-.055, .56, .01], t]; D.verf(NR['touw'])
    for a, b in zip(k, k[1:]): D.buis(a, b, .0028, n=3)
    D.verf(NR[kleur]).bol(t + Y * .155, (.125, .155, .125), 12, 8).buis(t - Y * .006, t + Y * .02, .018, .004, 6)
def toestel(h, D):
    m = (hand(h, 0, 'Left', .135, .03)[0] + hand(h, 0, 'Right', .135, .03)[0]) / 2; M = Rx(-.32); D.vast('LeftHand').verf(NR['zwart']).blok(m, (.155, .078, .010), M).verf(NR['scherm']).blok(m + M @ [0, 0, -.0062], (.142, .068, .001), M).verf(NR['grijs']).buis(m + M @ [.055, .018, .005], m + M @ [.055, .018, .009], .009, n=6, dop=1)
def telefoon(h, D, s): c, v, n, d = hand(h, 0, s, .095, .022); M = np.stack([d, v, n], 1); M[:, 2] *= np.sign(np.linalg.det(M)); D.vast(s + 'Hand').verf(NR['zwart']).blok(c, (.074, .15, .010), M).verf(NR['scherm']).blok(c + n * .006, (.066, .138, .001), M)
def penseel(h, D):
    c, v, n, d = hand(h, 0, 'Left', .115, .022); k = np.arange(14) / 14 * 2 * pi; e = een(v - Y * v[1]); z = np.cross(Y, e); r = lambda a: .155 + .02 * cos(2 * a) - .045 * np.exp(-((a - 4.2) / .5) ** 2); P = [c + e * cos(a) * r(a) * 1.1 + z * sin(a) * r(a) for a in k]; D.vast('LeftHand').verf(NR['hout']).vlak(*[p + Y * .006 for p in P[::-1]]).vlak(*[p - Y * .004 for p in P])
    for i, kl in enumerate(('rood', 'kaas', 'blauw', 'wit', 'groen', 'oranje', 'koffie')): a = .3 + i * .55; D.verf(NR[kl]).bol(c + e * cos(a) * .10 + z * sin(a) * .10 + Y * .006, (.017, .006, .015), 6, 3)
    c, v, n, d = hand(h, 0, 'Right', .10, .026); u = een([.08, .22, 1]); D.vast('RightHand').verf(NR['eiken']).buis(c - u * .13, c + u * .11, .003, .006, 5).verf(NR['chroom']).buis(c + u * .11, c + u * .14, .007, .007, 5).verf(NR['rood']).buis(c + u * .14, c + u * .175, .009, .002, 5)
def steel(h, D, f=0): a, b = hand(h, f, 'Right', .06, .03)[0], hand(h, f, 'Left', .06, .03)[0]; return a, een(b - a)
def bezem(h, D):
    a, d = steel(h, D); top = a - d * .20; voet = top + d * ((top[1] - .13) / -d[1]); D.vast('LeftHand').verf(NR['hout']).buis(top, voet, .013, n=6, dop=2); x = een(np.cross(d, Y)); M = np.stack([x, d, np.cross(x, d)], 1); D.verf(NR['eiken']).blok(voet, (.34, .05, .06), M).verf(NR['stro']).blok(voet + d * .065, (.35, .085, .075), M)
def schep(h, D):
    a, d = steel(h, D); top = a - d * .16; voet = top + d * ((top[1] - .30) / -d[1]); D.vast('LeftHand').verf(NR['hout']).buis(top, voet, .015, n=6, dop=2); x = een(np.cross(d, Y)); y = np.cross(x, d); D.verf(NR['zwart']).buis(top - x * .06, top + x * .06, .014, n=6, dop=2); e = een(d * .8 + np.array([0, 0, .55])); g = np.cross(x, e); D.verf(NR['rood'])
    for k, (p, q) in enumerate(((-.21, -.10), (-.10, .10), (.10, .21))): L = lambda s, t: voet + x * s + e * t + g * (.05 * (abs(s) > .15)); D.vlak(L(p, 0), L(q, 0), L(q, .40), L(p, .40))
def trekker(h, D): c, v, n, d = hand(h, 0, 'Right', .09, .025); u = een(v * .5 + Y); D.vast('RightHand').verf(NR['oranje']).buis(c - u * .09, c + u * .10, .013, n=6, dop=2).verf(NR['chroom']).blok(c + u * .11, (.32, .022, .022)).verf(NR['zwart']).blok(c + u * .127, (.33, .02, .008))
def trekzak(h, D):
    L, R = h.greep(0, 'Left')[0], h.greep(0, 'Right')[0]; y, z = (L[1] + R[1]) / 2 + .02, .285; xl, xr = L[0] - .025, R[0] + .025; D.vast('LeftHand').verf(NR['wijn']).blok((xl - .055, y, z), (.10, .32, .19)).verf(NR['ivoor']).blok((xl - .03, y, z + .097), (.03, .26, .004)); D.vast('RightHand').verf(NR['wijn']).blok((xr + .055, y, z), (.10, .34, .19)).verf(NR['ivoor']).blok((xr + .004, y - .01, z + .10), (.045, .34, .03))
    for i in range(9): D.verf(NR['zwart']).blok((xr + .004 + .008, y - .155 + i * .036, z + .117), (.028, .012, .012))
    D.verf(NR['chroom']).blok((xr + .075, y + .02, z + .097), (.05, .22, .004)); a, b = xl - .105, xr + .105; mee = lambda p: ('LeftHand', 'RightHand', float(np.clip((p[0] - b) / (a - b), 0, 1))); D.vast(mee); m = 10; S = [(b + (a - b) * i / m, 1. if i % 2 else .86) for i in range(m + 1)]
    for i in range(m): # de balg: om en om een rug en een vouw
        (x0, s0), (x1, s1) = S[i], S[i + 1]; q = lambda x, s, u, v: (x, y + u * .155 * s, z + v * .088 * s); D.verf(NR['balg' if i % 2 else 'zwart'])
        for (u0, v0), (u1, v1) in (((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): D.vlak(q(x0, s0, u0, v0), q(x0, s0, u1, v1), q(x1, s1, u1, v1), q(x1, s1, u0, v0))
def rollator(h, D):
    L, R = hand(h, 0, 'Left', .07, .025)[0], hand(h, 0, 'Right', .07, .025)[0]; D.vast('LeftHand')
    for p, k in ((L, 1), (R, -1)):
        x = p[0]; D.verf(NR['zwart']).buis(p - [0, 0, .07], p + [0, 0, .06], .016, n=6, dop=2).verf(NR['wijn']).buis(p + [0, 0, .06], [x, .58, p[2] + .10], .013, n=5).buis([x, .58, p[2] + .10], [x + k * .01, .11, p[2] + .46], .013, n=5).buis([x, .60, p[2] + .13], [x + k * .01, .11, p[2] - .06], .013, n=5)
        for z in (.46, -.06): D.verf(NR['zwart']).buis([x + k * .01 - .014, .10, p[2] + z], [x + k * .01 + .014, .10, p[2] + z], .10, n=12, dop=2).verf(NR['grijs']).buis([x + k * .01 - .016, .10, p[2] + z], [x + k * .01 + .016, .10, p[2] + z], .062, n=8, dop=2)
    D.verf(NR['zwart']).blok(((L[0] + R[0]) / 2, .575, L[2] + .14), (L[0] - R[0], .035, .20)).verf(NR['blauw']).blok(((L[0] + R[0]) / 2, .46, L[2] + .20), (.34, .20, .20)).verf(NR['prei']).buis([R[0] + .16, .50, L[2] + .20], [R[0] + .20, .76, L[2] + .24], .015, .04, 5)
def zitje(h, D):
    p = h.plekken()[0, 0]; q = lambda x, y, z: p + [x, y, z]; D.vast('Hips').verf(NR['zwart']).blok(q(0, -.115, .0), (.27, .05, .26)).blok(q(0, .06, -.145), (.27, .36, .035), Rx(-.10)).verf(NR['grijs'])
    for s in (-1, 1): D.blok(q(s * .145, -.03, .01), (.03, .16, .24)).buis(q(s * .13, -.13, .06), q(s * .17, -.36, .22), .016, n=4).blok(q(s * .165, -.365, .235), (.085, .02, .12))
def krant(h, D):
    L, R = hand(h, 0, 'Left', .08, .02)[0], hand(h, 0, 'Right', .08, .02)[0]; o = (L + R) / 2; rug = o + [0, .02, .10]; u = een([0, 1, .42]); D.vast('LeftHand').verf(NR['krant'])
    for p, k in ((L, 1), (R, -1)): b = p + [k * .035, 0, 0]; D.vlak(*[(rug if i else b) + u * j + [0, 0, .004 * k] for i, j in ((1, -.19), (0, -.19), (0, .23), (1, .23))][::k]); D.vlak(*[(rug if i else b) + u * j + [0, 0, .012] for i, j in ((1, -.19), (0, -.19), (0, .23), (1, .23))][::-k])
def schaatsen(h, D):
    for s in ('Left', 'Right'): # in beeld 0 staan ze allebei op het ijs
        f = 0; r = h.fig.r; p = h.plekken()[f, I(s + 'Foot')]; R = h.R[f, I(s + 'Foot')]; q = lambda x, y, z: p + R @ np.array([x, y - r[I(s + 'Foot')][1], z]); D.vast(s + 'Foot').verf(NR['leer']).blok(q(0, -.008, .045), (.055, .022, .25), R).verf(NR['staal']).blok(q(0, -.036, .055), (.006, .036, .33), R).buis(q(0, -.03, .215), q(0, .015, .25), .005, n=4)


# wie heeft wat: naam in het spel, wie, welke beweging, hoe het gemaakt wordt, en tot hoeveel meter je het ziet
WINTER = ('jas', 'grijs', 'hijab', 'puffer', 'oma', 'muts', 'parka', 'wol')
DINGEN = [*[('zitje', w, 'zit', zitje, 60) for w in ('jongen', 'meisje')], ('zender', 'piloot', 'zender', zender, 45), ('blad', 'ober', 'blad', blad, 80), ('plank', 'kaasboer', 'draag', plank, 140), ('rollator', 'oma', 'rol', rollator, 90), ('penseel', 'hijab', 'schilder', penseel, 45), *[('trekker', w, 'zeem', trekker, 60) for w in ('puffer', 'rugzak', 'parka')],
          *[('beker', w, 'slok', beker, 35) for w in WINTER], *[('glas', w, 'drink', lambda h, D, i=i: glas(h, D, 'Right', ('bier', 'wijn', 'melk')[i % 3]), 35) for i, w in enumerate(('blazer', 'rugzak', 'vest', 'trui', *WINTER))],
          *[('tas', w, 'tas', lambda h, D, i=i: tas(h, D, ('linnen', 'blauw', 'groen')[i % 3]), 70) for i, w in enumerate(('trui', 'blazer', 'jas', 'grijs', 'hijab', 'wol'))], ('ballon', 'jongen', 'ballon', ballon, 120), ('ballon', 'meisje', 'ballon', lambda h, D: ballon(h, D, 'ballonblauw'), 120),
          *[('toestel', w, 'foto', toestel, 35) for w in ('rugzak', 'blazer', 'puffer', 'muts', 'parka')], *[('telefoon', w, 'bel', lambda h, D: telefoon(h, D, h.oor), 30) for w in ('blazer', 'vest', 'hijab', 'jas', 'puffer', 'muts', 'trui', 'grijs', 'parka', 'wol')], ('telefoon', 'rugzak', 'app', lambda h, D: telefoon(h, D, h.voor), 30),
          ('bezem', 'vest', 'veeg', bezem, 70), *[('bezem', w, 'veeg', schep, 70) for w in ('puffer', 'parka')], *[('trekzak', w, 'trekzak', trekzak, 70) for w in ('vest', 'muts')], *[('krant', w, 'lees', krant, 50) for w in ('grijs', 'vest', 'blazer', 'jas', 'oma', 'parka', 'wol')], *[('schaatsen', w, 'schaats', schaatsen, 40) for w in ('jas', 'grijs', 'hijab', 'puffer', 'muts', 'jongen', 'meisje', 'oma', 'parka', 'wol')]]


def alles(rig, tussen, namen=NAMEN):
    F = {n: Figuur(tussen, n) for n in namen}; vast, uit = houdingen(rig, F); per = {k[0]: (*k, {}) for k in vast} | {k: (k, *h.klaar()) for k, h in uit.items()}; assert set(KLIPS) == set(per), set(KLIPS) ^ set(per); klips = [per[k] for k in KLIPS]; bron = {k: (q, h, d, g, hp, v) for k, q, h, d, g, hp, v, _ in klips}
    def houd(wie, klip):
        q, k, d, g, hp, v = bron[klip]; h = Houding(F[wie], q, k, d, g, hp, v or ('gemiddeld' if klip == 'zit' else 'elk')); h.plank = getattr(uit['draag'], 'plank', None); P = h.plekken(); hoofd = P[:, I('Head')]; ver = {s: np.linalg.norm(P[:, I(s + 'Hand')] - hoofd, axis=1).mean() for s in ('Left', 'Right')}; h.oor = min(ver, key=ver.get); h.voor = max(('Left', 'Right'), key=lambda s: P[:, I(s + 'Hand')][:, 1].mean()); return h
    los = []
    for naam, wie, klip, fn, ver in DINGEN:
        if wie not in F: continue
        h = houd(wie, klip); D = Ding(); fn(h, D); los.append((naam, namen.index(wie), ver, D.klaar(h, 0)))
    return F, klips, los, houd


if __name__ == '__main__':
    from gezicht import ogen
    from inpakken import mensen
    rig, tussen = sys.argv[1:3]; os.makedirs(WAAR, exist_ok=True); F, klips, los, houd = alles(rig, tussen); [print(f'{k[0]:9} beelden {len(k[1]):3} duur {k[3]:5.2f} gang {k[4]:5.2f}') for k in klips]; print('dingen', len(los), 'vlakken', [len(d[3][1]) for d in los])
    hoogte = lambda n, klip: round(float(houd(n, klip).plekken()[:, 0, 1].mean() - .1 * F[n].hoog / 1.75), 3); zit = {n: dict(zit=hoogte(n, 'zit'), laag=hoogte(n, 'vaar'), mond=[round(float(q), 3) for q in mond(F[n])[1:]]) for n in NAMEN}; print('zithoogte', zit); mensen(rig, tussen, NAMEN, klips, (staal(), los), WAAR, 82, zit, ogen)
