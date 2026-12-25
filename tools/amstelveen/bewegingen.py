# De bewegingen, los van wie ze maakt: per gewricht hoe ver het gedraaid is ten opzichte van stilstaan, en waar de heup zit. Eén ervan (fietsen) is uitgerekend: voeten op de trappers, handen aan het stuur.
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skelet import Geraamte, draai, naar_quat
from mensen import BOT, OUDER

# naam: (van wie, beelden per seconde, eerste en laatste beeld van de lus op 30 per seconde of een lijst met beelden, loopt)
KLIPS = dict(wandel=('blazer', 20, None, 1), slenter=('pak', 13, (22, 106), 1), loop=('puffer', 13, (0, 87), 1), app=('rugzak', 13, None, 1), ren=('jogger', 22, None, 1),
             praat=('jas', 10, None, 0), klets=('grijs', 9, None, 0), bel=('hijab', 8, None, 0), kijk=('wegwerker', 6, None, 0), zwaai=('zorg', 12, None, 0), dans=('vest', 14, None, 0), zit=('trui', 5, None, 0))
ZITTEN = ('trui', 'ober') # van wie de beweging op een stoel is opgenomen
Ry = lambda a: np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); Rx = lambda a: np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])


def lus(Q, H, stuk=.18):
    """Laat het eind naadloos op het begin aansluiten."""
    n = len(Q); k = max(1, int(n * stuk)); fout_h = H[0] - H[-1] - (H[-1] - H[-2]); eind = Q[-1] + (Q[-1] - Q[-2]); eind = np.where((eind * Q[0]).sum(-1, keepdims=True) < 0, -eind, eind); fout = Q[0] - eind
    for i in range(k): w = ((i + 1) / k) ** 2 * (3 - 2 * (i + 1) / k); Q[n - k + i] += fout * w; H[n - k + i] += fout_h * w
    return Q / np.linalg.norm(Q, axis=-1, keepdims=True), H


def beweging(rig, wie, fps, stuk, loopt):
    g = Geraamte(f'{rig}/{wie}.glb'); j = [g.namen.index(b) for b in BOT]; R, P = g.R[:, j], g.plek[:, j]; a, b = stuk if stuk and len(stuk) == 2 else (0, g.n); duur = (b - a) / g.fps; n = int(round(duur * fps)); T = a + np.arange(n) / n * (b - a)
    if stuk and len(stuk) > 2: T = np.asarray(stuk, float); n = len(T); duur = n / fps
    Q = naar_quat(R)
    for i in range(1, len(Q)): Q[i] = np.where((Q[i] * Q[i - 1]).sum(-1, keepdims=True) < 0, -Q[i], Q[i])
    i0 = np.floor(T).astype(int); f = (T - i0)[:, None, None]; q = Q[i0 % g.n] * (1 - f) + Q[(i0 + 1) % g.n] * np.where((Q[i0 % g.n] * Q[(i0 + 1) % g.n]).sum(-1, keepdims=True) < 0, -1, 1) * f; q /= np.linalg.norm(q, axis=-1, keepdims=True); h = P[i0 % g.n, 0] * (1 - f[:, 0]) + P[(i0 + 1) % g.n, 0] * f[:, 0] - g.rust[j[0]]
    if loopt: h[:, [0, 2]] -= h[:, [0, 2]].mean(0)
    else: # wie stilstaat kijkt recht vooruit en staat op zijn plek
        v = (draai(q[:, BOT.index('Spine')]) @ [0, 0, 1]).mean(0); M = Ry(-np.arctan2(v[0], v[2])); q = naar_quat(M @ draai(q)); [q.__setitem__(i, np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])) for i in range(1, n)]
        voet = P[:, [BOT.index('LeftFoot'), BOT.index('RightFoot')]].mean((0, 1)) if wie not in ZITTEN else P[:, 0].mean(0); h = (h + g.rust[j[0]] - [voet[0], 0, voet[2]]) @ M.T - g.rust[j[0]] * [0, 1, 0]
    gang = 0.
    if loopt: # hoeveel meter een rondje oplevert: zo hard als de voet op de grond naar achteren gaat
        v = np.array([np.where(P[:, BOT.index(k)][:, 1] < P[:, BOT.index(k)][:, 1].min() + .025, (np.roll(P[:, BOT.index(k)][:, 2], -1) - np.roll(P[:, BOT.index(k)][:, 2], 1)) * g.fps / 2, 9) for k in ('LeftToeBase', 'RightToeBase')]).min(0); gang = float(np.median(-v[v < 0])) * duur
    q, h = lus(q, h) if stuk else (q, h); return q, h, duur, gang, g.rust[j[0]][1]


def as_(d, zij): d = d / np.linalg.norm(d); z = zij - d * (zij @ d); z /= np.linalg.norm(z); return np.stack([d, z, np.cross(d, z)], 1)
def knik(A, B, l1, l2, heen):
    """Waar de knie of elleboog komt als de einden op A en B zitten; `heen`: welke kant hij op buigt."""
    d = B - A; l = min(np.linalg.norm(d), (l1 + l2) * .999); u = d / np.linalg.norm(d); a = (l1 * l1 - l2 * l2 + l * l) / (2 * l); h = np.sqrt(max(l1 * l1 - a * a, 0)); p = heen - u * (heen @ u); return A + u * a + p / np.linalg.norm(p) * h, A + u * l


een = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def om_as(u, a): u = een(u); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def assen(f, n): f = een(f); n = een(n - f * (np.asarray(n) @ f)); return np.stack([f, n, np.cross(f, n)], 1)
def mee(R, d, hand):
    """De onderarm (langs `d`) draait voor ruim de helft mee met de hand."""
    q = naar_quat(hand @ R.T); return om_as(d, np.clip(2 * np.arctan2(q[:3] @ d, q[3]) * .6, -1.2, 1.2)) @ R


ZADEL, STUUR, TRAP, KRUK = np.array([0, .97, -.215]), np.array([.268, 1.098, .10]), np.array([0, .30, -.12]), .165 # maten van de fiets in src/stad/fiets.ts; bij het stuur gaat het om de pols
HAND = [(.41, -.86, .30), (-.66, -.10, .70)], [(-.08, -.24, .97), (-.30, -.95, -.2)] # waar de vingers en de handpalm van de linkerhand naartoe wijzen: in rust, en om het handvat
def fietsen(rig, n=16, stil=False):
    """Rechtop op een stadsfiets. `stil`: naast het zadel, met beide voeten aan de grond."""
    g = Geraamte(f'{rig}/trui.glb'); r = g.rust[[g.namen.index(b) for b in BOT]]; I = BOT.index; Q, H = [], []; X = np.array([1., 0, 0])
    for f in range(n):
        th = f / n * 2 * np.pi; R = np.tile(np.eye(3), (22, 1, 1)); wieg = .02 * np.sin(th); heup = np.array([0, r[0][1] - .035, .03]) if stil else ZADEL + [.008 * np.sin(th), .075, 0]; P = np.zeros((22, 3)); P[0] = heup
        for b, a in (('Hips', 9), ('Spine02', 12), ('Spine01', 15), ('Spine', 18), ('neck', 9), ('Head', 1), ('LeftShoulder', 16), ('RightShoulder', 16)): R[I(b)] = Rx(np.radians(a * (.6 if stil else 1))) @ (Ry(wieg) if b.startswith('Sp') else np.eye(3))
        for i in range(1, 22): P[i] = P[OUDER[i]] + R[OUDER[i]] @ (r[i] - r[OUDER[i]]) if BOT[i] in ('Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftUpLeg', 'RightUpLeg') else 0
        for s, kant in (('Left', 1), ('Right', -1)):
            t = th + (0 if kant > 0 else np.pi); pedaal = TRAP + [kant * .115, KRUK * np.cos(t), KRUK * np.sin(t)]; heen = .16 * np.sin(t) + .12; voetR = Rx(heen); enkel = pedaal + voetR @ np.array([0, .098, -.115])
            if stil: voetR = np.eye(3); enkel = np.array([kant * .19, r[I(s + 'Foot')][1], .02])
            a, b, c, d = (I(s + k) for k in ('UpLeg', 'Leg', 'Foot', 'ToeBase')); l1, l2 = np.linalg.norm(r[b] - r[a]), np.linalg.norm(r[c] - r[b]); knie, enk = knik(P[a], enkel, l1, l2, np.array([kant * .12, .3, 1.])); R[a] = as_(knie - P[a], X) @ as_(r[b] - r[a], X).T; R[b] = as_(enk - knie, X) @ as_(r[c] - r[b], X).T; R[c] = R[d] = voetR; P[b], P[c] = knie, enk
            a, b, c = (I(s + k) for k in ('Arm', 'ForeArm', 'Hand')); l1, l2 = np.linalg.norm(r[b] - r[a]), np.linalg.norm(r[c] - r[b]); pols = STUUR * [kant, 1, 1]; el, h = knik(P[a], pols, l1, l2, np.array([kant * .75, -1., -.3])); Z = np.array([0, 0, 1.]); rust, om = (assen(*[np.array(v) * [kant, 1, 1] for v in q]) for q in HAND); R[a] = as_(el - P[a], Z) @ as_(r[b] - r[a], Z).T; R[c] = om @ rust.T; R[b] = mee(as_(h - el, np.array([0, 1., .2])) @ as_(r[c] - r[b], Z).T, een(h - el), R[c]); P[b], P[c] = el, h
        Q.append(naar_quat(R)); H.append(heup - r[0] * [0, 1, 0])
    Q = np.array(Q); [Q.__setitem__(i, np.where((Q[i] * Q[i - 1]).sum(-1, keepdims=True) < 0, -Q[i], Q[i])) for i in range(1, n)]; return Q, np.array(H), 1., 0., r[0][1]


def alle(rig): return [(k, *beweging(rig, *v)) for k, v in KLIPS.items()] + [('fiets', *fietsen(rig)), ('wacht', *fietsen(rig, 2, True))]


if __name__ == '__main__':
    for k, q, h, duur, gang, hoog in alle(sys.argv[1]): print(f'{k:8} beelden {len(q):3} duur {duur:5.2f} gang {gang:5.2f} m vaart {gang / duur:4.2f} heup {h.min(0).round(2)} {h.max(0).round(2)}  sprong bij de naad {np.abs(q[0] * np.sign((q[0] * q[-1]).sum(-1, keepdims=True)) - q[-1]).max():.3f} (gewoon {np.abs(np.diff(q, axis=0)).max():.3f})')
