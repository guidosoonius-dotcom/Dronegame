# De mensen van 1450: acht figuren, wat ze doen en wat ze in hun handen hebben. De figuren krijgen hun geraamte van geraamte.py; de handen zijn hier uitgerekend (tools/stad/houding.py).
# Gebruik: volk.py RIGMAP TUSSENMAP  legt alles in src/gouda1450/beeld/later (komt pas binnen als het menu er al staat).
import os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HIER, '../stad'), os.path.join(HIER, '../amstelveen')]
import bewegingen as bw
import volk as gewoon
from houding import Ding, Figuur, Houding, Rx, Ry, X, Y, Z, een, I
from volk import bezem, hand, mond, slok

WAAR = os.path.join(HIER, '../../src/gouda1450/beeld/later')
NAMEN = ['drager', 'metselaar', 'burger', 'vrouw', 'boerin', 'broeder', 'nar', 'schipper'] # zelfde volgorde als WIE in src/gouda1450/stad/wie.ts
KLIPS = ['wandel', 'slenter', 'loop', 'ren', 'praat', 'klets', 'kijk', 'zwaai', 'dans', 'zit', 'kruis', 'wijs', 'zak', 'juk', 'mand', 'hak', 'metsel', 'duw', 'draai', 'stok', 'bidt', 'veeg', 'slok', 'tred'] # zelfde volgorde als KLIP in src/gouda1450/stad/mens.ts
KLEUR = dict(zwart=(30, 28, 27), grijs=(92, 92, 92), ijzer=(70, 70, 74), tin=(150, 152, 152), hout=(150, 116, 78), eiken=(108, 78, 52), vers=(190, 152, 104), touw=(166, 142, 100), linnen=(168, 156, 130), zakgoed=(122, 104, 76), stro=(206, 180, 112), leer=(98, 64, 40), steen=(160, 104, 82), specie=(206, 198, 180), rood=(150, 48, 40), geel=(204, 162, 62), kool=(104, 128, 72), brood=(176, 122, 70), aarde=(146, 98, 66), riet=(120, 92, 52))
KLEUR |= dict(chroom=KLEUR['ijzer'], prei=KLEUR['kool'], oranje=KLEUR['hout'], blauw=KLEUR['hout'], groen=KLEUR['touw']); gewoon.KLEUR = KLEUR; NR = gewoon.NR = {k: i for i, k in enumerate(KLEUR)}
sin, cos, pi = np.sin, np.cos, np.pi
SLOK = [*np.linspace(60, 96, 8), *np.linspace(96, 60, 8)[1:], *np.linspace(62, 112, 12), *np.linspace(118, 214, 12), *np.linspace(220, 231, 5)]


def houdingen(rig, F):
    bw.KLIPS['slok'] = ('muts', 7, (1, 266), 0) if os.path.exists(f'{rig}/muts.glb') else ('wegwerker', 7, None, 0); B = {k: v for k, *v in bw.alle(rig)}
    def H(wie, klip, voet='elk', n=None, duur=None):
        q, h, d, gang, heup = B[klip]
        if n: k = (np.arange(n) / n * len(q)).astype(int); q, h = q[k], h[k]
        return Houding(F[wie], q, h, duur or d, gang, heup, voet)
    bind = lambda s, v: np.array([s * v[0], v[1], v[2]], float); uit = {}; S = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - a) / (b - a), 0, 1))
    # een kruisje slaan: voorhoofd, buik, linkerschouder, rechterschouder, en dan de handen voor de borst
    WEG = [(0, (-.20, .92, .16)), (.10, (-.03, 1.49, .19)), (.17, (-.03, 1.49, .185)), (.29, (-.02, 1.14, .22)), (.34, (-.02, 1.14, .215)), (.46, (.13, 1.39, .16)), (.51, (.13, 1.39, .155)), (.63, (-.16, 1.39, .16)), (.68, (-.16, 1.39, .155)), (.80, (-.02, 1.24, .22)), (1, (-.02, 1.23, .22))]
    def kruis(f, u):
        i = max(j for j, (t, _) in enumerate(WEG) if t <= u); (a, p), (b, q) = WEG[i], WEG[min(i + 1, len(WEG) - 1)]; w = S(a, b, u) if b > a else 0; r = np.array(p) * (1 - w) + np.array(q) * w
        return [((.06, 1.06 + .16 * S(.7, .82, u), .20), (.7, -1, -.1), ((-.75, .30, .55), (0, -.3, -1))), (r, (-.8, -1, -.05), ((.55, .62, .35), (.2, -.2, -1)))]
    uit['kruis'] = H('burger', 'kijk', n=34, duur=5.2).kalm(.93).gewrichten(Head=Rx(-.08)).armen(kruis)
    # wijzen: daar, in de lucht
    uit['wijs'] = H('boerin', 'kijk', n=18, duur=3).kalm(.85).gewrichten(Spine=Rx(-.06), Head=Rx(-.22)).armen(lambda f, u: [((.10, 1.30 + .01 * sin(2 * pi * u), .19), (.9, -1, -.1), ((-.4, .75, .3), (-.3, .1, -1))), ((-.30, 1.74 + .025 * sin(4 * pi * u), .42), (-1, -.7, 0), ((-.12, .72, .68), (0, -.68, .72)))])
    # een zak graan op de schouder
    h = H('drager', 'wandel').gewrichten(Spine02=Rx(.10), neck=Rx(-.05)); P = h.plekken(); s = I('Spine'); uit['zak'] = h.armen(lambda f, u: [(P[f, s] + [.27, .20, .20], (1, -.5, .2), ((-.45, .72, .52), (-.4, .2, -1))), None])
    # een juk met twee manden: de handen aan de touwen
    uit['juk'] = H('boerin', 'wandel').gewrichten(Spine02=Rx(.05)).armen(lambda f, u: [(bind(k, (.42, .98, .10)), bind(k, (.6, -1, -.5)), (bind(k, (.2, .3, .9)), bind(k, (-1, .1, .2)))) for k in (1, -1)])
    # een mand aan de arm
    uit['mand'] = H('vrouw', 'loop').armen(lambda f, u: [((.17, 1.09, .23 + .015 * sin(2 * pi * u)), (1, -1, -.25), ((-.72, .10, .68), (-.1, 1, 0))), None])
    # steenhouwer: beitel in de linkerhand, houten hamer in de rechter
    def hak(f, u): t = S(0, .62, u) - S(.62, .74, u); return [((.05, 1.00, .37), (.8, -1, -.2), ((-.55, -.35, .75), (-.8, .1, -.5))), ((-.21, 1.10 + .30 * t, .34 - .12 * t), (-1, -.8, -.4), ((.35, .10 + .7 * t, .9 - .5 * t), (.9, -.1, -.3)))]
    uit['hak'] = H('metselaar', 'kijk', n=16, duur=.95).kalm(.96).gewrichten(Spine=Rx(.16), Head=Rx(.20)).armen(hak)
    # metselaar: specie van de tobbe, uitstrijken, steen erop
    def metsel(f, u): t = 2 * pi * u; return [((.20, .94 + .05 * max(0, sin(t)), .42), (.9, -1, -.2), ((-.35, -.35, .86), (-.1, -1, 0))), ((-.16 + .16 * sin(t), .95 + .07 * max(0, cos(2 * t)), .42 + .04 * cos(t)), (-.9, -1, -.2), ((.30, -.25, .92), (.1, -1, 0)))]
    uit['metsel'] = H('metselaar', 'kijk', n=24, duur=3.4).kalm(.95).gewrichten(Spine=Rx(.22), Head=Rx(.12)).armen(metsel)
    # achter een kruiwagen
    h = H('drager', 'wandel').gewrichten(Spine02=Rx(.12), neck=Rx(-.06)).kalm(.85, ['Hips']); uit['duw'] = h.armen(lambda f, u: [(bind(k, (.33, .74, .10)), bind(k, (.4, -.3, -1)), (bind(k, (-.05, -.75, .60)), bind(k, (-1, -.1, 0)))) for k in (1, -1)])
    # aan de zwengel van een windas
    uit['draai'] = H('schipper', 'kijk', n=20, duur=2.2).kalm(.95).gewrichten(Spine=Rx(.20)).armen(lambda f, u: [((.17, 1.02 + .22 * cos(2 * pi * u), .42 + .20 * sin(2 * pi * u)), (.8, -1, -.3), ((-.1, -.2, .97), (0, -1, -.2))), ((-.17, 1.02 + .22 * cos(2 * pi * u), .42 + .20 * sin(2 * pi * u)), (-.8, -1, -.3), ((.1, -.2, .97), (0, -1, -.2)))])
    # leunend op een lange stok
    uit['stok'] = H('schipper', 'kijk', n=14, duur=6).kalm(.6).armen(lambda f, u: [((.20, 1.02, .24), (.7, -1, -.4), ((-.55, .10, .80), (-.8, 0, -.6))), ((-.26, 1.34 + .006 * sin(2 * pi * u), .27), (-1, -.8, -.1), ((.35, .25, .90), (.9, 0, -.4)))])
    # een minderbroeder met zijn handen in de mouwen
    uit['bidt'] = H('broeder', 'slenter').gewrichten(neck=Rx(.12), Head=Rx(.06)).armen(lambda f, u: [((.05, 1.15, .215), (.9, -1, -.1), ((-.93, .10, .30), (0, 0, -1))), ((-.05, 1.12, .235), (-.9, -1, -.1), ((.93, .10, .28), (0, 0, -1)))])
    # vegen, zoals in tools/stad/volk.py
    def steel(u): t = 2 * pi * u; a = .42 * sin(t); return np.array([.10 - .05 * sin(t), 1.32, .24]), np.array([-.02 + .62 * sin(a), .10 + .05 * max(0, cos(t)) ** 2, .80 * cos(a)])
    def veeg(f, u):
        top, voet = steel(u); d = een(voet - top); return [(top + d * .50 + [.045, .0, -.075], (.7, -.8, -.5), (een([-.35, -.15, .9]), (-.75, .1, -.6))), (top + d * .12 + [-.055, .0, -.07], (-.8, -.6, -.3), (een([.35, -.1, .93]), (.75, 0, -.6)))]
    h = H('vrouw', 'kijk', n=18, duur=2.6).kalm(.95); [h.R.__setitem__((f, slice(1, 14)), Ry(.20 * sin(2 * pi * f / h.n)) @ Rx(.10) @ h.R[f, 1:14]) for f in range(h.n)]; uit['veeg'] = h.armen(veeg)
    # een kroes bier; en in het rad lopen, met de handen aan een spaak
    n = len(SLOK); h = H('drager', 'kijk', n=48, duur=7).kalm(.8); uit['slok'] = h.armen(lambda f, u: [((.12 - .03 * S(.30, .42, u) * (1 - S(.58, .70, u)), 1.13 + .33 * S(.30, .42, u) * (1 - S(.58, .70, u)), .27 - .09 * S(.30, .42, u) * (1 - S(.58, .70, u))), (.9, -1, -.1), ((-.55, .30 + .5 * S(.30, .42, u) * (1 - S(.58, .70, u)), .78), (-.8, 0, -.55))), None])
    uit['tred'] = H('drager', 'wandel').gewrichten(Spine02=Rx(.10)).armen(lambda f, u: [(bind(k, (.24, 1.22, .36)), bind(k, (.6, -1, -.3)), (bind(k, (-.05, .25, .96)), bind(k, (0, -1, .2)))) for k in (1, -1)]); del n
    return [(k, *v, None) for k, v in B.items() if k in KLIPS and k not in uit], uit


# ---- wat ze vasthouden ----
def bobbel(D, m, r, M=np.eye(3), n=9, k=6): return D.bol(m, r, n, k, M)
def zak(h, D):
    p = h.plekken()[0, I('LeftArm')]; m = p + [.02, .20, -.03]; M = Rx(.10) @ np.array([[0, .16, .98], [0, .98, -.16], [-1, 0, 0]]).T; D.vast('Spine').verf(NR['zakgoed']); bobbel(D, m, (.15, .16, .37), Ry(.18) @ Rx(-.05)); D.buis(m + [.06, .02, .36], m + [.08, .04, .52], .045, .10, 7).verf(NR['touw']).buis(m + [.06, .02, .39], m + [.062, .021, .405], .056, .056, 7); del M
def juk(h, D):
    P = h.plekken()[0]; o = (P[I('LeftArm')] + P[I('RightArm')]) / 2 + [0, .055, -.05]; D.vast('Spine').verf(NR['hout'])
    pt = [(-.62, -.05), (-.34, .02), (0, .035), (.34, .02), (.62, -.05)]; [D.buis(o + [a[0], a[1], 0], o + [b[0], b[1], 0], .028, .028, 6) for a, b in zip(pt, pt[1:])]
    for k in (-1, 1):
        a = o + [k * .60, -.05, 0]; b = np.array([a[0], .52, a[2] + .02]); D.verf(NR['touw']); [D.buis(a, b + [x, .10, z], .007, n=3) for x, z in ((.15, 0), (-.15, 0), (0, .15), (0, -.15))]; D.verf(NR['riet']).buis(b + [0, -.22, 0], b + [0, .08, 0], .15, .20, 10, 0).schijf(b + [0, -.22, 0], -Y, .15, 10)
        D.verf(NR['kool' if k > 0 else 'linnen']); [bobbel(D, b + [cos(t) * .09, .09 + .02 * (i % 2), sin(t) * .09], (.085, .07, .085), n=6, k=4) for i, t in enumerate((.4, 2.4, 4.5))]
def mand(h, D, wat='kool'):
    c = hand(h, 0, 'Left', -.10, .0)[0]; o = c + [.05, -.24, .02]; D.vast('LeftForeArm').verf(NR['riet']).buis(o + [0, -.10, 0], o + [0, .06, 0], .12, .175, 10).schijf(o + [0, -.10, 0], -Y, .12, 9); b = [o + [cos(t) * .165, .05 + .21 * sin(t), 0] for t in np.linspace(0, pi, 7)]; [D.buis(p, q, .011, n=4) for p, q in zip(b, b[1:])]
    D.verf(NR[wat]); [bobbel(D, o + [cos(t) * .08, .07 + .015 * (i % 2), sin(t) * .08], (.07, .055, .07), n=6, k=4) for i, t in enumerate((.2, 1.8, 3.3, 4.9))]
def hamer(h, D):
    c, v, n, d, *_ = *hand(h, 0, 'Right', .08, .025), 0; D.vast('RightHand').verf(NR['vers']).buis(c - d * .07, c + d * .16, .013, n=5, dop=1).verf(NR['hout']).buis(c + d * .13, c + d * .27, .055, .065, 8, 2); c, v, n, d = hand(h, 0, 'Left', .08, .025); u = een(np.array([-.35, -1, .30])); D.vast('LeftHand').verf(NR['ijzer']).buis(c - u * .07, c + u * .16, .011, .009, 5, 2)
def troffel(h, D):
    c, v, n, d = hand(h, 0, 'Right', .08, .022); D.vast('RightHand').verf(NR['vers']).buis(c - v * .04, c + v * .07, .013, n=5, dop=2).verf(NR['ijzer']); a = c + v * .10; w = een(np.cross(v, Y)); D.vlak(a, a + v * .10 + w * .055, a + v * .20, a + v * .10 - w * .055).vlak(a, a + v * .10 - w * .055, a + v * .20, a + v * .10 + w * .055).verf(NR['specie']).bol(a + v * .10 + Y * .012, (.04, .016, .05), 6, 4)
    c = hand(h, 0, 'Left', .09, .05)[0]; D.vast('LeftHand').verf(NR['steen']).blok(c - Y * .02, (.22, .06, .11))
def kruiwagen(h, D, wat='steen'):
    P = h.plekken()[0]; a = [hand(h, 0, s, .07, .02)[0] for s in ('Left', 'Right')]; D.vast('Hips').verf(NR['hout'])
    for p, k in zip(a, (1, -1)): D.buis(p - Z * .10, np.array([k * .11, .30, 1.72]), .024, .030, 5, 2).buis([k * .27, .62, .62], [k * .25, .02, .50], .022, n=4)
    D.blok((0, .56, .98), (.52, .035, .86), Rx(.16)).blok((0, .70, 1.38), (.44, .30, .03), Rx(.25)); [D.blok((k * .25, .64, 1.00), (.03, .16, .82), Rx(.16)) for k in (1, -1)]; D.verf(NR['eiken']).buis([-.03, .27, 1.70], [.03, .27, 1.70], .27, n=14, dop=2).verf(NR['ijzer']).buis([-.14, .27, 1.70], [.14, .27, 1.70], .02, n=5)
    rnd = np.random.default_rng(3); m = lambda y, z: Rx(.16) @ np.array([0, y, z - .98]) + [0, .56, .98]
    if wat == 'steen': D.verf(NR['steen']); [D.blok(m(.05 + .065 * j, .70 + .14 * i) + [(k - .5) * .23, 0, 0], (.215, .058, .125), Ry(.12 * (rnd.random() - .5)) @ Rx(.16)) for j in range(3) for i in range(5) for k in (0, 1) if rnd.random() < 1.1 - .28 * j]
    else: D.verf(NR['zakgoed']); bobbel(D, m(.16, .92), (.23, .17, .36)); bobbel(D, m(.36, .98), (.19, .13, .30), Ry(.3))
def stok(h, D, lang=2.9, punt=True):
    a, b = hand(h, 0, 'Right', .07, .025)[0], hand(h, 0, 'Left', .07, .025)[0]; u = een([a[0] - b[0], 0, a[2] - b[2]]) * .0 + Y; x = np.array([a[0], 0, a[2]]); D.vast('RightHand').verf(NR['vers']).buis(x + Y * .02, x + u * lang, .021, .016, 6, 2)
    if punt: D.verf(NR['ijzer']).buis(x + Y * lang, x + Y * (lang + .16), .018, .004, 5).buis(x + Y * (lang - .02), x + [.10, lang + .03, 0], .010, .008, 4).buis(x + [.10, lang + .03, 0], x + [.115, lang - .07, 0], .008, .004, 4)
def wandelstok(h, D): stok(h, D, 1.52, False)
def marot(h, D):
    c, v, n, d = hand(h, 0, 'Right', .08, .025); u = een(d + v * .3); t = c + u * .42; D.vast('RightHand').verf(NR['vers']).buis(c - u * .10, t, .012, n=5, dop=1).verf(NR['linnen']).bol(t + u * .05, .055, 8, 6).verf(NR['rood']); q = een(np.cross(u, X)); D.bol(t + u * .075, (.062, .05, .062), 7, 4)
    for k, kl in ((-1, 'rood'), (1, 'geel')): e = t + u * .10 + een(np.cross(u, q)) * k * .13; D.verf(NR[kl]).buis(t + u * .08, e, .045, .012, 6).verf(NR['geel']).bol(e, .018, 5, 4)
def kroes(h, D): c, v, n, d = hand(h, 0, 'Left', .085, .042); D.vast('LeftHand').verf(NR['grijs']).buis(c - Y * .07, c - Y * .01, .034, .046, 9).buis(c - Y * .01, c + Y * .07, .046, .034, 9).schijf(c - Y * .07, -Y, .034, 8).verf(NR['aarde']).schijf(c + Y * .062, Y, .032, 8)


DINGEN = [('zak', 'drager', 'zak', zak, 120), ('juk', 'boerin', 'juk', juk, 110), ('mand', 'vrouw', 'mand', mand, 70), ('mand', 'boerin', 'mand', lambda h, D: mand(h, D, 'brood'), 70), ('hamer', 'metselaar', 'hak', hamer, 55), ('troffel', 'metselaar', 'metsel', troffel, 55), ('kruiwagen', 'drager', 'duw', kruiwagen, 120), ('kruiwagen', 'metselaar', 'duw', kruiwagen, 120), ('kruiwagen', 'schipper', 'duw', lambda h, D: kruiwagen(h, D, 'zak'), 120),
          ('bezem', 'vrouw', 'veeg', bezem, 70), ('bezem', 'boerin', 'veeg', bezem, 70), ('stok', 'schipper', 'stok', stok, 110), ('wandelstok', 'burger', 'stok', wandelstok, 60), ('marot', 'nar', 'dans', marot, 60), *[('kroes', w, 'slok', kroes, 40) for w in ('drager', 'schipper', 'metselaar')]]


def alles(rig, tussen):
    F = {n: Figuur(tussen, n) for n in NAMEN}; vast, uit = houdingen(rig, F); per = {k[0]: (*k, {}) for k in vast} | {k: (k, *h.klaar()) for k, h in uit.items()}; assert set(KLIPS) == set(per), set(KLIPS) ^ set(per); klips = [per[k] for k in KLIPS]; bron = {k: (q, h, d, g, hp, v) for k, q, h, d, g, hp, v, _ in klips}
    def houd(wie, klip): q, k, d, g, hp, v = bron[klip]; return Houding(F[wie], q, k, d, g, hp, v or ('gemiddeld' if klip == 'zit' else 'elk'))
    los = []
    for naam, wie, klip, fn, ver in DINGEN: h = houd(wie, klip); D = Ding(); fn(h, D); los.append((naam, NAMEN.index(wie), ver, D.klaar(h, 0)))
    return F, klips, los, houd


if __name__ == '__main__':
    from inpakken import mensen
    rig, tussen = sys.argv[1:3]; os.makedirs(WAAR, exist_ok=True); F, klips, los, houd = alles(rig, tussen); [print(f'{k[0]:9} beelden {len(k[1]):3} duur {k[3]:5.2f} gang {k[4]:5.2f}') for k in klips]; print('dingen', [(d[0], len(d[3][1])) for d in los])
    zit = {n: dict(zit=round(float(houd(n, 'zit').plekken()[:, 0, 1].mean() - .1 * F[n].hoog / 1.75), 3), mond=[round(float(q), 3) for q in mond(F[n])[1:]]) for n in NAMEN}; print('zithoogte', zit); mensen(rig, tussen, NAMEN, klips, (gewoon.staal(), los), WAAR, 82, zit)
