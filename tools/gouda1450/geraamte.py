# Geeft de acht mensen van 1450 een geraamte dat past: de gewrichten komen uit de vorm zelf (de armen staan schuin van het lijf), de huid volgt het bot dat er het dichtst bij ligt, en rokken en tunieken hangen aan beide benen tegelijk.
# Gebruik: geraamte.py GLBMAP TUSSENMAP [naam…]  en daarna volk.py. De verhoudingen (REF, als deel van de lengte) zijn het gemiddelde van acht mensen uit tools/amstelveen.
import os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HIER, '../amstelveen')]
import mensen
from mensen import BOT, OUDER
from skelet import Glb

I = BOT.index
REF = dict(Hips=(0, .541, -.011), Spine02=(0, .612, -.012), Spine01=(0, .683, -.014), Spine=(0, .756, -.016), neck=(0, .808, -.017), Head=(0, .849, -.018), LeftShoulder=(.022, .779, -.016), LeftArm=(.112, .779, -.026), LeftUpLeg=(.049, .488, -.011), LeftLeg=(.066, .276, .010), LeftFoot=(.070, .078, -.014), LeftToeBase=(.080, .020, .042))
ARM = np.array([.36, -.93, -.02]), np.array([.54, -.80, .24]) # hoe de armen in rust horen te staan: zo zijn de bewegingen opgenomen
ZOOM = dict(drager=.50, metselaar=.50, burger=.47, vrouw=.16, boerin=.17, broeder=.13, nar=.50, schipper=.52) # hoe hoog de zoom van tuniek of rok zit, in meters; daaronder zijn het benen
een = lambda v: np.asarray(v, float) / np.linalg.norm(v); glad = lambda a, b, u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - a) / (b - a), 0, 1))


def draai_naar(a, b):
    a, b = een(a), een(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)


def gewrichten(V):
    """De plek van elk gewricht. De arm loopt door het midden van de doorsneden tussen schouder en vingertop."""
    H = V[:, 1].max(); r = np.zeros((22, 3))
    for k, p in REF.items(): r[I(k)] = np.array(p) * H
    for k in ('Shoulder', 'Arm', 'UpLeg', 'Leg', 'Foot', 'ToeBase'): r[I('Right' + k)] = r[I('Left' + k)] * [-1, 1, 1]
    for s, k in (('Left', 1), ('Right', -1)):
        voet = V[(V[:, 1] < .05 * H) & (V[:, 0] * k > .01)]; hak, teen = np.percentile(voet[:, 2], [3, 97]); x = np.median(voet[:, 0]); r[I(s + 'Foot')] = [x, .072 * H, hak + .30 * (teen - hak)]; r[I(s + 'ToeBase')] = [x + k * .006, .020 * H, hak + .68 * (teen - hak)]; r[I(s + 'Leg')] = (r[I(s + 'UpLeg')] + r[I(s + 'Foot')]) / 2 + [0, -.003 * H, .02 * H]
        o = r[I(s + 'Arm')]; q = V[(V[:, 0] * k > .15 * H) & (V[:, 1] < .82 * H) & (V[:, 1] > .38 * H)]; top = q[np.argsort(-q[:, 0] * k)[:60]].mean(0); d = een((top - o) * [1, 1, 0]); t = (q - o) @ d; mee = np.linalg.norm((q - o)[:, :2] - np.outer(t, d[:2]), axis=1) < .085 * H; q, t = q[mee], t[mee]; L = t.max()
        def mid(u): b = np.abs(t - u) < .022; return q[b].mean(0) if b.any() else o + d * u
        pols = mid(L - .108 * H); elleboog = mid((L - .108 * H) * .51) * [1, 1, 0] + [0, 0, min(o[2], mid((L - .108 * H) * .51)[2]) - .006]; r[I(s + 'ForeArm')] = elleboog; r[I(s + 'Hand')] = pols
    return r


def gewichten(V, F, r, zoom):
    """Hoeveel elk bot aan de huid trekt. De botten geven warmte af (Blender); onder de heup doen we het zelf, want een rok hoort bij twee benen."""
    import bpy
    from scipy.spatial import cKDTree
    bpy.ops.wm.read_factory_settings(use_empty=True); sleutel = np.round(V / 1e-4).astype(int); _, eerste, terug = np.unique(sleutel, axis=0, return_index=True, return_inverse=True); P = V[eerste]; D = terug.reshape(-1)[F]; D = D[(D[:, 0] != D[:, 1]) & (D[:, 1] != D[:, 2]) & (D[:, 0] != D[:, 2])]
    ZO = lambda p: [(q[0], -q[2], q[1]) for q in p]; m = bpy.data.meshes.new('m'); m.from_pydata(ZO(P), [], D.tolist()); m.update(); ob = bpy.data.objects.new('m', m); bpy.context.collection.objects.link(ob); a = bpy.data.armatures.new('a'); ao = bpy.data.objects.new('a', a); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    eind = {i: r[OUDER.index(i)] if i in OUDER else None for i in range(22)}; eind[I('Hips')] = r[I('Spine02')]; eind[I('Spine')] = r[I('neck')]; eind[I('Head')] = r[I('Head')] + [0, .13 * V[:, 1].max(), .01]
    for s in ('Left', 'Right'): h = I(s + 'Hand'); eind[h] = r[h] + een(r[h] - r[I(s + 'ForeArm')]) * .10; t = I(s + 'ToeBase'); eind[t] = r[t] + [0, -.005, .06]
    for i, n in enumerate(BOT): b = a.edit_bones.new(n); b.head, b.tail = ZO([r[i], eind[i]])
    bpy.ops.object.mode_set(mode='OBJECT'); [o.select_set(True) for o in (ob, ao)]; bpy.ops.object.parent_set(type='ARMATURE_AUTO'); W = np.zeros((len(P), 22)); naam = [BOT.index(g.name) for g in ob.vertex_groups]
    for i, v in enumerate(m.vertices):
        for g in v.groups: W[i, naam[g.group]] = g.weight
    som = W.sum(1); goed = som > .05; print('  zonder warmte:', int((~goed).sum()), 'van', len(P)); W[~goed] = W[goed][cKDTree(P[goed]).query(P[~goed])[1]]; W /= W.sum(1, keepdims=True)
    # onder de heup: rok en tuniek volgen beide bovenbenen, met een zachte overgang van links naar rechts
    arm = W[:, [I(s + b) for s in ('Left', 'Right') for b in ('Arm', 'ForeArm', 'Hand')]].sum(1); y = P[:, 1]; heup = r[I('Hips')][1]; lang = zoom < .3; stof = (y > zoom) & (y < heup + .06) & (arm < .5)
    been = glad(heup + .05, heup - .32, y); links = glad(-.10, .10, P[:, 0]); knie = glad(.62, .25, y) * .55 if lang else 0 * y; R = np.zeros_like(W); R[:, 0] = 1 - been
    for s, w in (('Left', links), ('Right', 1 - links)): R[:, I(s + 'UpLeg')] = been * w * (1 - knie); R[:, I(s + 'Leg')] = been * w * knie
    k = stof * glad(heup + .06, heup - .04, y); W = W * (1 - k[:, None]) + R * k[:, None]
    los = (y < heup) & (arm < .5); W[np.ix_(los, [I(s + b) for s in ('Left', 'Right') for b in ('Arm', 'ForeArm', 'Hand')])] = 0; W /= W.sum(1, keepdims=True) # een hand trekt niet aan een tuniek
    return W[terug.reshape(-1)]


class Passend:
    """Doet zich voor als het Geraamte uit skelet.py, maar dan met gewrichten en gewichten van hier, de neus naar +z en de armen in de stand van de bewegingen."""
    def __init__(self, pad):
        naam = os.path.basename(pad)[:-4]; g = Glb(pad); at = g.j['meshes'][0]['primitives'][0]['attributes']; V = g.lees(at['POSITION']); F = g.lees(g.j['meshes'][0]['primitives'][0]['indices']).reshape(-1, 3).astype(int)
        V = np.stack([-V[:, 2], V[:, 1], V[:, 0]], 1).astype(float) # de figuren keken naar +x
        V[:, 0] -= np.median(V[(V[:, 1] > .84 * V[:, 1].max()), 0]); r = gewrichten(V); W = gewichten(V, F, r, ZOOM[naam]); R = np.tile(np.eye(3), (22, 1, 1)); nieuw = r.copy()
        for s, k in (('Left', 1), ('Right', -1)):
            a, b, c = (I(s + q) for q in ('Arm', 'ForeArm', 'Hand')); R[a] = draai_naar(r[b] - r[a], ARM[0] * [k, 1, 1]); R[b] = draai_naar(r[c] - r[b], ARM[1] * [k, 1, 1]); R[c] = R[b]; nieuw[b] = nieuw[a] + R[a] @ (r[b] - r[a]); nieuw[c] = nieuw[b] + R[b] @ (r[c] - r[b])
            print(naam, s, 'schouder', r[a].round(2), 'elleboog', r[b].round(2), 'pols', r[c].round(2), 'enkel', r[I(s + 'Foot')].round(2), 'arm', np.linalg.norm(r[b] - r[a]).round(3), np.linalg.norm(r[c] - r[b]).round(3))
        V = np.einsum('vj,vjk->vk', W, np.einsum('jkl,vjl->vjk', R, V[:, None] - r[None]) + nieuw[None]); b = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, b, 1); w /= w.sum(1, keepdims=True); oud = g.lees; vals = {at['POSITION']: V, at['JOINTS_0']: b, at['WEIGHTS_0']: w}; g.lees = lambda i: vals[i] if i in vals else oud(i)
        self.g, self.schaal, self.rust, self.namen = g, 1., np.r_[nieuw, nieuw[:2]], [*BOT, 'head_end', 'headfront']


if __name__ == '__main__':
    rig, tussen, *wie = sys.argv[1:]; mensen.Geraamte = Passend; [mensen.zet_om(rig, tussen, n) for n in wie or ZOOM]
