# Het paard en de koe van 1670. Ze gebruiken hetzelfde systeem als de mensen (tweeentwintig botten, drie lichte vormen), maar met hun eigen geraamte: de voorpoten zitten waar een mens zijn armen heeft, en twee botten zijn de staart.
# Gebruik: vee.py vorm GLBMAP TUSSENMAP [naam…]   geeft een dier zijn geraamte en drie lichte vormen; daarna legt volk.py klaar alles bij de mensen.
import json, os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER, os.path.join(HIER, '../gouda1450'), os.path.join(HIER, '../stad'), os.path.join(HIER, '../amstelveen')]
import mensen as m
from mensen import BOT
from skelet import Glb, naar_quat

NAMEN = ['paard', 'koe']; KLIPS = ['stap', 'sta', 'graas', 'koestap'] # zelfde volgorde als het laatste stuk van WIE en KLIP in src/gouda1670/stad
OUDER = [-1, 9, 13, 0, 3, 4, 0, 3, 7, 8, 6, 3, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20]
HEUP, BORST, NEK, KOP, STAART, KWAST = 0, 3, 4, 5, 6, 10; VOOR = (7, 8, 9, 1), (11, 12, 13, 2); ACHTER = (14, 15, 16, 17), (18, 19, 20, 21) # links (x > 0) en rechts
ORDE = sorted(range(22), key=lambda i: (lambda f: f(f, i))(lambda f, j: 0 if j < 0 else 1 + f(f, OUDER[j]))) # wie vastzit komt na waar hij aan vastzit
sin, cos, pi = np.sin, np.cos, np.pi; een = lambda v: np.asarray(v, float) / np.linalg.norm(v); S = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(u, float) - a) / (b - a), 0, 1))
def Rx(a): return np.array([[1, 0, 0], [0, cos(a), -sin(a)], [0, sin(a), cos(a)]])
def Ry(a): return np.array([[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]])
def Rz(a): return np.array([[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]])
# Maten in meters, nul tussen de vier hoeven, (hoogte, naar voren). `lijf`: heup, borst, hals en kop. `voor`: boeg en elleboog, dan hoe hoog de knie zit. `achter`: heup en knie, dan de hoogte van de hak. `koot`: het gewricht boven de hoef. `dik`: zo ver van zijn bot trekt een poot nog helemaal, en vanaf waar niet meer. `mid`: de strook onder de buik, tussen de poten (midden achter, dan opzij en hoogte): kossem en uier hangen aan het lijf. `vak`: waar de staart is (van opzij tot opzij, en per hoogte alles wat verder naar achteren zit).
DIER = dict(
    paard=dict(schaal=2.6, lijf=[(1.25, -.50), (1.22, .05), (1.40, .62), (1.84, 1.22)], neus=(1.35, 1.56), staart=[(1.36, -.74), (.92, -.87), (.30, -.84)], voor=((1.06, .70), (.88, .50), .50), achter=((1.14, -.50), (.88, -.34), .53), koot=.17, buik=.72, vlies=.84, dik=(.10, .20), mid=(0, .09, .05, .62, .70), vak=(-.20, .105, [(0, -.685), (.86, -.685), (.95, -.775), (1.15, -.80), (1.36, -.74)])),
    koe=dict(schaal=2.0, lijf=[(1.03, -.50), (.98, .02), (1.03, .60), (1.28, .93)], neus=(.94, 1.20), staart=[(1.13, -.67), (.70, -.72), (.28, -.72)], voor=((.78, .60), (.62, .45), .33), achter=((.92, -.46), (.66, -.30), .42), koot=.12, buik=.46, vlies=.40, dik=(.07, .15), mid=(.03, .10, .07, .36, .43), vak=(.015, .13, [(0, -.672), (.80, -.672), (.90, -.665), (1.13, -.66)])))


# ---- van model naar licht dier met een geraamte ----
def op_maat(V, d):
    V = V.astype(float) * d['schaal']; V[:, 1] -= V[:, 1].min(); z = V[V[:, 1] < .06][:, 2]; V[:, 2] -= (np.percentile(z, 2) + np.percentile(z, 98)) / 2; r = V[(V[:, 1] > d['buik'] + .15) & (abs(V[:, 2]) < .3), 0]; V[:, 0] -= (r.min() + r.max()) / 2; return V


def gewrichten(V, d):
    """De gewrichten van het lijf staan in DIER; waar een poot precies loopt komt uit de vorm zelf. Terug: de 22 plekken, en waar elk bot ophoudt."""
    r = np.zeros((22, 3)); eind = np.zeros((22, 3)); midden = lambda y0, z0, b=.12: (lambda q: (q[:, 0].min() + q[:, 0].max()) / 2)(V[(abs(V[:, 1] - y0) < b) & (abs(V[:, 2] - z0) < .06)])
    for i, (y, z) in zip((HEUP, BORST, NEK, KOP), d['lijf']): r[i] = [0 if i < 4 else midden(y, z) * (.5 if i == 4 else 1), y, z]
    eind[HEUP], eind[BORST], eind[NEK] = r[BORST], r[NEK], r[KOP]; eind[KOP] = [midden(*d['neus']), *d['neus']]; q = [np.array([midden(y, z, .05), y, z]) for y, z in d['staart']]; r[STAART], r[KWAST] = q[0], q[1]; eind[STAART], eind[KWAST] = q[1], q[2]
    for k, s in enumerate((1, -1)):
        def snee(y, lo, hi): p = V[(abs(V[:, 1] - y) < .025) & (V[:, 2] > lo) & (V[:, 2] < hi) & (V[:, 0] * s > .07)]; return np.array([(p[:, 0].min() + p[:, 0].max()) / 2, y, (p[:, 2].min() + p[:, 2].max()) / 2])
        for botten, (a, b, mid), lo, hi in ((VOOR[k], d['voor'], .2, 1.1), (ACHTER[k], d['achter'], -1.2, -.05)): K, E, H = snee(mid, lo, hi), snee(d['koot'], lo, hi), snee(.03, lo, hi); r[list(botten)] = [[K[0] * .93, *a], [K[0], *b], K, E]; eind[list(botten)] = [[K[0], *b], K, E, H * [1, 0, 1]]
    return r, eind


def gewichten(V, F, r, eind, d):
    """Hoeveel elk bot aan de huid trekt (Blender laat de botten warmte afgeven). Een poot trekt alleen aan zichzelf, en de staart ook."""
    import bpy
    from scipy.spatial import cKDTree
    bpy.ops.wm.read_factory_settings(use_empty=True); _, eerste, terug = np.unique(np.round(V / 1e-4).astype(int), axis=0, return_index=True, return_inverse=True); P = V[eerste]; D = terug.reshape(-1)[F]; D = D[(D[:, 0] != D[:, 1]) & (D[:, 1] != D[:, 2]) & (D[:, 0] != D[:, 2])]; ZO = lambda p: [(q[0], -q[2], q[1]) for q in p]
    me = bpy.data.meshes.new('m'); me.from_pydata(ZO(P), [], D.tolist()); me.update(); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob); a = bpy.data.armatures.new('a'); ao = bpy.data.objects.new('a', a); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    for i, n in enumerate(BOT): b = a.edit_bones.new(n); b.head, b.tail = ZO([r[i], eind[i]])
    bpy.ops.object.mode_set(mode='OBJECT'); [o.select_set(True) for o in (ob, ao)]; bpy.ops.object.parent_set(type='ARMATURE_AUTO'); W = np.zeros((len(P), 22)); naam = [BOT.index(g.name) for g in ob.vertex_groups]
    for i, v in enumerate(me.vertices):
        for g in v.groups: W[i, naam[g.group]] = g.weight
    poten = {j: k for k, l in enumerate((*VOOR, *ACHTER)) for j in l}; y = P[:, 1]; laag = S(d['buik'], d['buik'] - .12, y)[:, None]; bij = np.stack([np.linalg.norm((P - r[l[2]]) * [1, 0, 1], axis=1) for l in (*VOOR, *ACHTER)], 1).argmin(1) # onder de buik hoort een punt bij de poot die het dichtst bij staat
    x0, x1, lijn = d['vak']; st = (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 2] < np.interp(y, *zip(*lijn))) & (y < d['staart'][0][0] + .05); af = lambda j: (lambda e, q: np.linalg.norm(P - r[j] - np.clip(((P - r[j]) @ e) / (e @ e), 0, 1)[:, None] * e, axis=1) / q)(eind[j] - r[j], 1.6 if j in (VOOR[0][0], VOOR[1][0], ACHTER[0][0], ACHTER[1][0]) else 1)
    for j in range(22):
        if j in poten: W[:, j] *= np.where(bij == poten[j], 1, 1 - laag[:, 0]) * ~st * np.maximum(1 - S(*d['dik'], af(j)), laag[:, 0])
        elif j in (STAART, KWAST): W[:, j] = np.where(st, W[:, j] + 1e-3, 0)
        else: W[:, j] *= (1 - laag[:, 0]) * (~st | (y > d['staart'][0][0] - .06))
    m0, a, b, c, e = d['mid']; tussen = S(a, b, abs(P[:, 0] - m0 * (P[:, 2] < 0))) * S(c, e, y) * ~st
    for j in poten: W[:, j] *= 1 - tussen
    W[:, BORST] += tussen * (P[:, 2] > 0); W[:, HEUP] += tussen * (P[:, 2] <= 0)
    w = S(d['staart'][1][0] + .10, d['staart'][1][0] - .10, y[st]); top = S(d['staart'][0][0] - .02, d['staart'][0][0] + .05, y[st]); i = np.nonzero(st)[0]; W[st] = 0; W[i, STAART] = (1 - w) * (1 - top); W[i, KWAST] = w; W[i, HEUP] = top
    k0, k1 = r[KOP], eind[KOP]; op = (P[:, 1] > k0[1] + .03) & (P[:, 2] > k0[2] - .04) | (np.abs(P[:, 0] - np.interp(P[:, 2], [k0[2], k1[2]], [k0[0], k1[0]])) > .135) & (P[:, 2] > k0[2] - .12) & (P[:, 1] > k0[1] - .16) & (P[:, 1] > d['lijf'][2][0] + .05); W[op] = np.eye(22)[KOP] # horens en oren
    som = W.sum(1); goed = som > .02; print('  zonder warmte:', int((~goed).sum()), 'van', len(P), 'staart', int(st.sum())); W[~goed] = W[goed][cKDTree(P[goed]).query(P[~goed])[1]]; W /= W.sum(1, keepdims=True)
    buur = [[] for _ in P]; [(buur[x].append(z), buur[z].append(x)) for f in D for x, z in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))] # een paar keer gladstrijken, dan plooit de huid bij elleboog en lies niet
    for _ in range(4): W = np.array([.5 * W[i] + .5 * W[b].mean(0) if b else W[i] for i, b in enumerate(buur)])
    return W[terug.reshape(-1)]


class Viervoeter:
    """Doet zich voor als het Geraamte uit skelet.py."""
    def __init__(self, pad):
        naam = os.path.basename(pad)[:-4]; d = DIER[naam]; g = Glb(pad); p = g.j['meshes'][0]['primitives'][0]; at = p['attributes']; V = op_maat(g.lees(at['POSITION']), d); F = g.lees(p['indices']).reshape(-1, 3).astype(int); r, eind = gewrichten(V, d); W = gewichten(V, F, r, eind, d); at |= dict(JOINTS_0='botten', WEIGHTS_0='gewichten')
        b = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, b, 1); w /= w.sum(1, keepdims=True); oud = g.lees; vals = {at['POSITION']: V, 'botten': b, 'gewichten': w}; g.lees = lambda i: vals[i] if i in vals else oud(i); self.g, self.schaal, self.rust, self.namen = g, 1., np.r_[r, r[:2]], [*BOT, 'head_end', 'headfront']
        print(naam, 'hoog', V[:, 1].max().round(2), 'lang', V[:, 2].min().round(2), V[:, 2].max().round(2), 'breed', V[:, 0].min().round(2), V[:, 0].max().round(2)); [print('  ', i, n, r[i].round(2), eind[i].round(2)) for i, n in enumerate(BOT)]


def los(tussen, naam):
    """Waar de staart een poot raakt, of de ene poot de andere, hangt de vorm soms aan elkaar. Driehoeken die tijdens het lopen ver uitrekken gaan eruit: anders spant er een vlies tussen."""
    w = json.load(open(f'{tussen}/{naam}.json')); d = Dier(tussen, naam); g = bewegingen({n: d for n in NAMEN})['stap' if naam == 'paard' else 'koestap']; plek, rijen = g.plekken(), w['uv512'] + w['uv256']
    for (P, N, b, x), rij in zip(w['lod'], rijen):
        P, b, x = np.array(P), np.array(b)[:, :2], np.array(x)[:, :2] / 255.; x /= x.sum(1, keepdims=True); D = np.array(rij[0])[np.array(rij[1])]; rand = lambda V: np.stack([np.linalg.norm(V[D[:, i]] - V[D[:, (i + 1) % 3]], axis=1) for i in range(3)], 1); rust, rek = rand(P), np.zeros((len(D), 3))
        for f in range(0, g.n, 2): rek = np.maximum(rek, rand(sum(x[:, k:k + 1] * (plek[f, b[:, k]] + np.einsum('nij,nj->ni', g.R[f, b[:, k]], P - d.r[b[:, k]])) for k in range(2))))
        weg = (rek > 2 * rust + .09).any(1) & (P[D][:, :, 1].max(1) < DIER[naam]['vlies']); rij[1] = np.array(rij[1])[~weg].tolist(); print(naam, 'los', int(weg.sum()), 'van', len(D))
    json.dump(w, open(f'{tussen}/{naam}.json', 'w'))


def vorm(glb, tussen, namen):
    import modelleer
    zien = modelleer.zichtbaar; modelleer.zichtbaar = lambda V, F, **k: zien(V, F, **k) | (V[F][:, :, 1].max(1) < DIER[nu[0]]['buik'] + .3); nu = [''] # wat in de lies verstopt zit, komt tevoorschijn als de poot naar voren gaat
    m.Geraamte = Viervoeter; m.HOOFD = (1., 1., 1.); [(nu.__setitem__(0, n), m.zet_om(glb, tussen, n), los(tussen, n)) for n in namen]


def haar(w, kleur):
    """De staart en de manen van het paard zijn geschilderd met grijze glans op zwart haar; in de zon wordt dat een gestreepte staart. Haal het meeste van die glans weg."""
    if w['naam'] != 'paard': return kleur
    c = np.asarray(kleur, np.float32); lab = m.oklab(c.reshape(-1, 3)); L, C = lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]); g = S(.045, .025, C) * S(.17, .22, L); nieuw = L * (1 - g) + g * (.17 + (L - .17) * .28); return m.srgb(np.clip(m.lin(c.reshape(-1, 3)) * (nieuw / np.maximum(L, 1e-3))[:, None] ** 3, 0, 1)).reshape(c.shape).astype(np.float32)


MANEN = .3 # zo zwak staan manen, staart en onderbenen in het masker: alleen bij een schimmel worden die licht (beeld/shaders/mens.ts)


def vacht(w, kleur, vormen):
    """Welk deel van de vacht een andere kleur mag krijgen. Bij het paard het bruin; manen, staart en onderbenen blijven zwart. Bij de koe juist het wit, maar niet op de kop: zo wordt een bonte koe een rode met een witte kol."""
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    from wagens import plek_per_punt
    t = kleur.shape[0]; som = np.zeros((t, t), np.float32); overal = np.zeros((t, t), bool); keus = []
    for j in vormen:
        vm, ix, uv = [np.array(q) for q in (w['uv512'] + w['uv256'])[j]]; P, N, b, x = [np.array(q) for q in w['lod'][j]]; pl, _ = plek_per_punt(t, uv, ix, P[vm], N[vm]); hier = ~np.isnan(pl[..., 0]); p = pl[hier]; lab = m.oklab(kleur[hier]); L, C = lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]); bij = cKDTree(P).query(p)[1]; kop = ((b == KOP) * x).sum(1)[bij] / 255
        g = S(.028, .055, C) * S(.24, .36, L) * S(.08, .16, p[:, 1]) if w['naam'] == 'paard' else S(.56, .68, L) * S(.085, .05, C) * (1 - kop) * S(.06, .12, p[:, 1]); keus.append(kleur[hier][g > .9])
        if w['naam'] == 'paard': g = np.where(g > .5, g, np.maximum(g * .2, MANEN * np.maximum(S(.36, .26, L), S(.06, .04, C) * S(.66, .56, L)) * S(.09, .15, p[:, 1]) * S(.05, .075, np.hypot(p[:, 2] - 1.40, p[:, 1] - 1.70)) * S(.13, .20, np.hypot(p[:, 2] - 1.57, p[:, 1] - 1.34)))) # de ogen, de neus en de hoeven blijven donker
        som[hier] = g; overal |= hier
    return np.clip(som, 0, 1)[tuple(nd.distance_transform_edt(~overal, return_distances=False, return_indices=True))].astype(np.float32), [round(float(z), 4) for z in m.lin(np.median(np.concatenate(keus), 0))]


# ---- lopen, staan en grazen ----
class Dier:
    """Een licht dier: zijn gewrichten in rust, zijn vorm van dichtbij, en waar zijn hoeven de grond raken."""
    def __init__(self, tussen, naam):
        w = json.load(open(f'{tussen}/{naam}.json')); self.w, self.naam, self.r, self.hoog = w, naam, np.array(w['rust']), w['hoog']; self.V, self.N, self.b, self.x = [np.array(q) for q in w['lod'][0]]; vm, ix, self.uv = [np.array(q) for q in w['uv512'][0]]; self.F, self.vm, self.ix = vm[ix], vm, ix; self.heup = self.r[0][1]
        self.teen = {l[3]: (lambda q: np.array([q[:, 0].mean(), 0, q[:, 2].min() * .35 + q[:, 2].max() * .65]))(self.V[(((self.b == l[3]) * self.x).sum(1) > 120) & (self.V[:, 1] < .035)]) for l in (*VOOR, *ACHTER)}


richt = lambda v: np.arctan2(v[2], -v[1]) # de hoek van een bot, van recht omlaag naar voren
heen = lambda t, l=1.: l * np.array([0, -cos(t), sin(t)])
def naar(rust, t): return Rx(richt(rust) - t)
def knik(A, C, a, b, kant):
    """Twee botten van A naar C; het gewricht ertussen gaat naar voren (1) of naar achteren (-1). Terug: de twee hoeken."""
    d = (C - A) * [0, 1, 1]; l = np.clip(np.linalg.norm(d), abs(a - b) * 1.001, (a + b) * .9995); t = richt(d); t1 = t + kant * np.arccos(np.clip((a * a + l * l - b * b) / (2 * a * l), -1, 1)); return t1, richt(heen(t, l) - heen(t1, a))


class Gang:
    """Per beeld de draai van elk bot (R, in de assen van de wereld) en de plek van de heup (H)."""
    def __init__(self, dier, n, duur, gang=0.): self.fig, self.n, self.duur, self.gang = dier, n, duur, gang; self.R = np.tile(np.eye(3), (n, 22, 1, 1)); self.H = np.zeros((n, 3))
    def plekken(self):
        r = self.fig.r; P = np.zeros((self.n, 22, 3)); P[:, 0] = r[0] * [0, 1, 1] + self.H
        for i in ORDE[1:]: P[:, i] = P[:, OUDER[i]] + self.R[:, OUDER[i]] @ (r[i] - r[OUDER[i]])
        return P
    def waar(self, f, i): # waar bot i begint, als alles daarboven al gedraaid is
        r, p, keten = self.fig.r, self.H[f] + self.fig.r[0] * [0, 1, 1], [i]
        while OUDER[keten[-1]] >= 0: keten.append(OUDER[keten[-1]])
        for k in keten[-2::-1]: p = p + self.R[f, OUDER[k]] @ (r[k] - r[OUDER[k]])
        return p
    def voorpoot(self, f, l, T, hoef, schouder=None):
        """Zet een voorpoot neer: de teen op T, de hoef gekanteld. Op de grond is de knie recht en veert de schouder; in de lucht staat de schouder vast en buigt de knie."""
        r, R = self.fig.r, self.R[f]; s, e, k, h = l; A = self.waar(f, s); a, b, c = (np.linalg.norm((r[q] - r[p]) * [0, 1, 1]) for p, q in ((s, e), (e, k), (k, h))); R[h] = Rx(hoef); K = T + R[h] @ (r[h] - self.fig.teen[h])
        t1, t2 = knik(A, K, a, b + c, -1); t3 = t2
        if schouder is not None: t1 = schouder; t2, t3 = knik(A + heen(t1, a), K, b, c, 1)
        R[s], R[e], R[k] = naar(r[e] - r[s], t1), naar(r[k] - r[e], t2), naar(r[h] - r[k], t3); return t1
    def achterpoot(self, f, l, T, hoef, pijp):
        """Zet een achterpoot neer: teen, hoef, de hoek van het pijpbeen, en daarna volgen hak en knie vanzelf."""
        r, R = self.fig.r, self.R[f]; d, s, k, h = l; A = self.waar(f, d); a, b, c = (np.linalg.norm((r[q] - r[p]) * [0, 1, 1]) for p, q in ((d, s), (s, k), (k, h))); R[h] = Rx(hoef); K = T + R[h] @ (r[h] - self.fig.teen[h]); t1, t2 = knik(A, K - heen(pijp, c), a, b, 1); R[d], R[s], R[k] = naar(r[s] - r[d], t1), naar(r[k] - r[s], t2), naar(r[h] - r[k], pijp)
    def klaar(self):
        Q = naar_quat(self.R)
        for i in range(1, self.n): Q[i] = np.where((Q[i] * Q[i - 1]).sum(-1, keepdims=True) < 0, -Q[i], Q[i])
        return Q, self.H, self.duur, self.gang, self.fig.heup, 'geen', {}


def loop(d, lang, n, duty, zak, hals, kop, til, knieen):
    """Een stap in vier tellen: linksachter, linksvoor, rechtsachter, rechtsvoor. `lang`: meters per rondje, `duty`: welk deel daarvan een hoef op de grond staat, `zak`: hoe ver hij door zijn poten zakt, `til`: hoe hoog voor- en achterhoef komen."""
    g = Gang(d, n, 1.5, lang); u = np.arange(n) / n; half = duty * lang / 2; t = 2 * pi * u; r = d.r; ruim = (1 - duty) / duty * 2
    g.H[:, 1] = -zak + .009 * cos(2 * (t - 2 * pi * .31)); g.H[:, 0] = .012 * sin(t - .4)
    for f in range(n):
        R, a = g.R[f], t[f]; R[HEUP] = Ry(-.045 * cos(a)) @ Rz(.026 * sin(a - .4)) @ Rx(.006 * sin(2 * a)); R[BORST] = Ry(.030 * cos(a - 1.5)) @ Rz(.018 * sin(a - 1.9)) @ Rx(.008 * sin(2 * a + 1.)); w = .05 * cos(2 * a - 1.1); R[NEK] = Ry(.02 * sin(a)) @ Rx(hals[0] + w) @ Ry(hals[1]); R[KOP] = Ry(.02 * sin(a - .5)) @ Rx(kop[0] + .55 * w) @ Ry(kop[1]); R[STAART] = Rz(.07 * sin(a + .6)) @ Rx(.07); R[KWAST] = Rz(.13 * sin(a - .2)) @ Rx(.05 + .03 * sin(2 * a))
    def voet(s): # van voor naar achter op de grond (s < 0 tot 1), daarna met een boog weer naar voren
        q = (s % 1) / duty
        if q < 1: return half * (1 - 2 * q), 0., q, None
        v = (s % 1 - duty) / (1 - duty); h = (2 * v ** 3 - 3 * v ** 2 + 1) * -1 + (v ** 3 - 2 * v ** 2 + v) * -ruim + (3 * v ** 2 - 2 * v ** 3) + (v ** 3 - v ** 2) * -ruim; return half * h, float(sin(pi * v ** .8) ** 1.3), None, v
    def hoef(q, v, op): return op * S(.78, 1, q) ** 1.5 if v is None else float(np.interp(v, [0, .28, .62, .88, 1], [op, op * 1.9, op * .5, -.16, 0]))
    for l, k, begin in ((VOOR[0], 0, .25), (VOOR[1], 1, .75), (ACHTER[0], 0, 0.), (ACHTER[1], 1, .5)):
        T0 = d.teen[l[3]]; voor = l in VOOR; mid = r[l[0]][2] - (.03 if voor else .02) + (.06 if not voor else 0); los = [voet(x - begin) for x in u]; rand = {}
        if voor: # eerst de stand van de schouder bij neerzetten en loskomen
            for naam, z, h in (('neer', half, 0.), ('los', -half, .62)): hulp = Gang(d, 1, 1); hulp.R[0] = g.R[0]; hulp.H[0, 1] = -zak; rand[naam] = hulp.voorpoot(0, l, np.array([T0[0], 0, mid + z]), h)
        for f, (z, h, q, v) in enumerate(los):
            T = np.array([T0[0], til[0 if voor else 1] * h, mid + z])
            if voor: g.voorpoot(f, l, T, hoef(q, v, .62), None if v is None else rand['los'] + (rand['neer'] - rand['los']) * float(S(0, 1, v)) + knieen * float(sin(pi * v)))
            else: th = lambda x: .077 + .95 * (x / (d.heup / 1.25)); achter, v_ = th(-half - .02), th(half - .02); g.achterpoot(f, l, T, hoef(q, v, .5), th(z - .02) if v is None else float(np.interp(v, [0, .25, .55, .85, 1], [achter, achter - .42, achter * .35 - .1, v_ + .07, v_])))
    return g


def zwiep(t, a, b, hoeveel, slagen=2.): return hoeveel * np.where((t > a) & (t < b), sin(2 * pi * slagen * (t - a) / (b - a)) * sin(pi * (t - a) / (b - a)) ** .5, 0)


def staan(d):
    """Stil staan: af en toe een zwaai met de staart tegen de vliegen, en de kop gaat een beetje op en neer."""
    n = 54; g = Gang(d, n, 8.); t = np.arange(n) / n; a = 2 * pi * t; s1 = zwiep(t, .10, .34, .42) + zwiep(t, .58, .74, -.34, 1.5); s2 = np.roll(s1, 2) * 1.5; kijk = S(.36, .46, t) - S(.80, .92, t)
    for f in range(n): R = g.R[f]; w = .05 * sin(a[f]) + .012 * sin(7 * a[f]); R[NEK] = Ry(-.16 * kijk[f]) @ Rx(.10 + w); R[KOP] = Ry(-.26 * kijk[f]) @ Rx(.05 + .8 * w + .02 * sin(9 * a[f])); R[STAART] = Rz(s1[f]) @ Rx(.05 + .35 * abs(s1[f])); R[KWAST] = Rz(s2[f]) @ Rx(.05 + .25 * abs(s2[f]))
    return g


def grazen(d):
    """Grazen: de borst zakt, één voorpoot voor en één achter, en de kop trekt heen en weer aan het gras."""
    n = 54; g = Gang(d, n, 7.); t = np.arange(n) / n; a = 2 * pi * t; s1 = zwiep(t, .05, .24, .42) + zwiep(t, .52, .70, -.38, 1.5); s2 = np.roll(s1, 2) * 1.5; r = d.r; nek, neus = r[KOP] - r[NEK], np.array([.21, -.34, .27]); g.H[:, 1] = -.012
    for f in range(n):
        R = g.R[f]; zw = .20 * sin(a[f]) + .05 * sin(3 * a[f] + 1); ruk = .035 * sin(8 * a[f]) * (.5 + .5 * sin(a[f] + 2)); R[HEUP] = Rx(.02); R[BORST] = Ry(.02 * sin(a[f])) @ Rx(.14); R[NEK] = Ry(zw) @ Rx(np.arctan2(nek[1], nek[2]) + 1.20 + ruk) @ Ry(-np.arctan2(nek[0], nek[2])); R[KOP] = Ry(zw * 1.35) @ Rx(-np.arctan2(-neus[1], neus[2]) + 1.42 - 1.6 * ruk) @ Ry(-np.arctan2(neus[0], neus[2])); R[STAART] = Rz(s1[f]) @ Rx(.05 + .35 * abs(s1[f])); R[KWAST] = Rz(s2[f]) @ Rx(.05 + .25 * abs(s2[f]))
        for l, z in ((VOOR[0], .17), (VOOR[1], -.13)): g.voorpoot(f, l, d.teen[l[3]] + [0, 0, z], .30 if z < 0 else 0)
    return g


def bewegingen(D):
    p, k = D['paard'], D['koe']; return dict(stap=loop(p, 1.62, 28, .62, .022, (.20, .06), (.10, .05), (.15, .11), .16), sta=staan(p), graas=grazen(k), koestap=loop(k, 1.28, 28, .66, .016, (.02, -.30), (.0, -.50), (.10, .08), .10))



# ---- wat ze dragen ----
class Huid:
    """De huid van een dier, om iets op te leggen: waar een straal naar buiten komt, en aan welke botten die plek vastzit."""
    def __init__(self, d): self.d = d; self.A = d.V[d.F[:, 0]]; self.p, self.q = d.V[d.F[:, 1]] - self.A, d.V[d.F[:, 2]] - self.A
    def raak(self, o, r):
        o, r = np.asarray(o, float), een(r); h = np.cross(r, self.q); a = (self.p * h).sum(1); goed = abs(a) > 1e-10; f = 1 / np.where(goed, a, 1); s = o - self.A; u = f * (s * h).sum(1); c = np.cross(s, self.p); v = f * (c @ r); t = f * (self.q * c).sum(1); k = goed & (u > -1e-3) & (v > -1e-3) & (u + v < 1.001) & (t > .01); return o + r * (t[k].min() if k.any() else 0), bool(k.any())
    def vast(self, p): i = int(np.linalg.norm(self.d.V - p, axis=1).argmin()); b, x = self.d.b[i], self.d.x[i] / 255.; return BOT[b[0]], BOT[b[1]], float(x[0] / max(x[0] + x[1], 1e-6))


def riem(D, H, stralen, breed, op=.012):
    """Een riem die strak op de huid ligt: per punt een straal (van, heen) en de kant waarin de riem breed is."""
    rij = []
    for o, r, b in stralen: r, b = een(r), een(b); q = [H.raak(np.asarray(o, float) + b * k * breed / 2, r) for k in (-1, 1)]; rij.append([p + r * op for p, _ in q] if all(k for _, k in q) else None)
    D.vast(H.vast)
    for a, b in zip(rij, rij[1:]):
        if a and b: D.vlak(a[0], a[1], b[1], b[0])
def rondom(c, a, n, van=0., tot=2 * pi, naar=(1, 0, 0)):
    """Stralen rond een as door c, om een riem in een kring te leggen."""
    a = een(a); x = een(np.asarray(naar, float) - a * (a @ np.asarray(naar, float))); y = np.cross(a, x); return [(c, x * cos(t) + y * sin(t), a) for t in np.linspace(van, tot, n + 1)]
def koord(D, H, punten, r, van, tot, n=4):
    """Een touw dat aan twee botten vastzit en daartussen meerekt."""
    l = np.r_[0, np.cumsum([np.linalg.norm(np.subtract(b, a)) for a, b in zip(punten, punten[1:])])]; P = np.array(punten, float); D.vast(lambda p: (lambda i: (BOT[van], BOT[tot], float(1 - l[i] / l[-1])))(int(np.linalg.norm(P - p, axis=1).argmin()))); [D.buis(a, b, r, n=n) for a, b in zip(punten, punten[1:])]


def hoofdstel(D, H, NR, leer='leer'):
    """Neusriem, wangriemen, een riem achter de oren langs en een voorhoofdsriem."""
    r = H.d.r; a = np.array([-.11, 1.35, 1.56]) - r[KOP]; op = lambda t: r[KOP] + a * t; D.verf(NR[leer]); riem(D, H, rondom(op(.66), a, 12), .034, .008); riem(D, H, rondom(op(.05), a + [0, -.10, 0], 12), .026, .010)
    for k in (1, -1): riem(D, H, [(op(t), (k, .08, .25), (0, .45, .6)) for t in np.linspace(.08, .68, 6)], .022, .010)
    riem(D, H, [(op(.20), (sin(t), .55 * cos(t), .8 * cos(t)), a) for t in np.linspace(-1.35, 1.35, 7)], .022, .010); return op


def tuig(D, H, NR, jaag=False):
    """Een borsttuig zoals op de prenten van toen: een brede riem voor de borst, met een riem over de hals en een om de buik, en twee strengen naar achteren. Zonder bomen. `jaag`: het paard van de trekschuit, met een kussen voor de jager en een zwenghout aan de strengen."""
    D.verf(NR['leer']); riem(D, H, [((-.02, 1.045 + .075 * cos(t), .42), (sin(t), 0, cos(t)), (0, 1, 0)) for t in np.linspace(-2.05, 2.05, 17)], .085, .016)
    riem(D, H, [((-.02, 1.30, .60 - .10 * abs(cos(t))), (sin(t), cos(t), -.22 * cos(t)), (0, .2, 1)) for t in np.linspace(-1.95, 1.95, 13)], .034, .012); riem(D, H, rondom((0, 1.17, .22), (0, 0, 1), 18), .05, .012)
    D.verf(NR['zwart']); riem(D, H, [((0, 1.25, .22), (sin(t), cos(t), 0), (0, 0, 1)) for t in np.linspace(-.42, .42, 5)], .11, .022); op = hoofdstel(D, H, NR); achter = np.array([.40, .74, -1.42] if jaag else [.40, .37, -1.41])
    for k in (1, -1):
        a = H.raak((0, 1.03, .18), (k, 0, 0))[0] + [k * .03, 0, 0]; b = achter * [k, 1, 1]; D.verf(NR['streng']); koord(D, H, [a, a * .72 + b * .28 + [k * .05, .0, 0], a * .36 + b * .64 + [k * .02, -.035, 0], b], .010, BORST, HEUP)
        m0, s = op(.74) + [k * .068, -.02, .02], np.array([k * .10, 1.585, .26]); lijn = [m0] # de teugel loopt langs de hals, niet erdoorheen
        for t in (.25, .5, .75): p = m0 * (1 - t) + s * t - [0, .10 * sin(pi * t), 0]; q, goed = H.raak((-.16 * (1 - t), p[1], p[2]), (k, 0, 0)); lijn.append(q + [k * .016, 0, 0] if goed else p)
        D.verf(NR['leer']); koord(D, H, [*lijn, s], .007, KOP, BORST, 3)
    if jaag: # zwenghout, en een gevouwen deken als zadel
        D.vast(BOT[HEUP]).verf(NR['hout']).buis(achter * [-1.12, 1, 1], achter * [1.12, 1, 1], .026, n=6, dop=2)
        for i, z in enumerate(np.linspace(-.17, .36, 5)): D.verf(NR['deken' if i % 2 else 'wol']); riem(D, H, [((0, 1.18, z), (sin(t), cos(t), 0), (0, 0, 1)) for t in np.linspace(-1.02, 1.02, 9)], .134, .030)


def halster(D, H, NR, lijn=True):
    """Een halster van touw om snuit en nek; met `lijn` zit de koe vast aan een balk op 1,7 meter voor haar poten."""
    r = H.d.r; a = np.array([.33, .94, 1.20]) - r[KOP]; op = lambda t: r[KOP] + a * t; D.verf(NR['touw']); riem(D, H, rondom(op(.60), a, 12), .022, .010); riem(D, H, rondom(op(-.06), a + [0, -.18, .0], 12), .020, .012)
    for k in (1, -1): riem(D, H, [(op(t), (k * .8, 0, -k * .6), (0, 1, .4)) for t in np.linspace(.0, .60, 5)], .018, .010)
    if lijn: p = op(.62) + [0, -.13, -.04]; e = np.array([.03, 1.0, 1.66]); koord(D, H, [p, p * .66 + e * .34 - [0, .07, 0], p * .3 + e * .7 - [0, .06, 0], e, e + [0, -.10, .03], e + [.01, -.28, 0]], .010, KOP, HEUP, 3)


SPULLEN = [('tuig', 'paard', lambda D, H, NR: tuig(D, H, NR), 90), ('jaagtuig', 'paard', lambda D, H, NR: tuig(D, H, NR, True), 120), ('halster', 'koe', halster, 60)]
def spullen(D, Ding, NR): # voor volk.py: naam, wie, tot waar je het ziet, en de vorm
    uit = []
    for naam, wie, fn, ver in SPULLEN: d = D[wie]; t = Ding(); fn(t, Huid(d), NR); uit.append((naam, wie, ver, t.klaar(Gang(d, 1, 1.), 0)))
    return uit


if __name__ == '__main__':
    wat, *rest = sys.argv[1:]
    if wat == 'vorm': vorm(rest[0], rest[1], rest[2:] or NAMEN)
