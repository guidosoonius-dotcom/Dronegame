# Rekent houdingen uit: handen waar ze horen, voeten op de grond, en wat iemand vasthoudt vast aan zijn hand. Bouwt voort op tools/amstelveen (skelet, mensen, bewegingen).
import json, os, sys
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../amstelveen'))
from bewegingen import as_, knik, Rx, Ry
from mensen import BOT, OUDER
from skelet import draai, naar_quat

I = BOT.index; X, Y, Z = np.eye(3); LINKS, RECHTS = ('Left', 1), ('Right', -1)
een = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def Rz(a): return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
def om_as(u, a): u = een(u); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


class Figuur:
    """Een van de lichte figuren: zijn gewrichten in rust, zijn lijf, en hoe zijn handen in rust staan (vingers, handpalm)."""
    def __init__(self, tussen, naam):
        w = json.load(open(f'{tussen}/{naam}.json')); self.w = w; self.naam = naam; self.r = np.array(w['rust']); self.hoog = w['hoog']; P, _, b, x = [np.array(q) for q in w['lod'][0]]; self.V, self.b, self.x = P, b, x; self.heup = self.r[0][1]; self.hand = {}
        for s, kant in (LINKS, RECHTS):
            v = P[(b[:, 0] == I(s + 'Hand')) & (x[:, 0] > 150)] - self.r[I(s + 'Hand')]; f = een(v[np.argsort(-np.linalg.norm(v, axis=1))[:max(4, len(v) // 5)]].mean(0)); l = v @ f; q = v - np.outer(l, f); u = np.linalg.svd(q - q.mean(0), full_matrices=False)[2]; breed = een(u[0] - f * (u[0] @ f)); ver = l > .6 * l.max(); mid = (q[ver] @ breed).mean(); dicht = (l > .15 * l.max()) & (l < .6 * l.max()); a = q[dicht] @ breed - mid
            duim = breed * (1 if a.max() > -a.min() else -1); self.hand[s] = (f, een(np.cross(f, duim) * kant), float(l.max())) # de duim steekt aan één kant verder uit; daaruit volgt waar de handpalm naartoe wijst


def assen(f, n): f = een(f); n = een(n - f * (np.asarray(n) @ f)); return np.stack([f, n, np.cross(f, n)], 1)
def zij(d): return np.cross(d, X) if abs(een(d)[0]) < .97 else Z


class Houding:
    """Per beeld de draai van elk gewricht (R) en de plek van de heup (H), voor één figuur."""
    def __init__(self, fig, Q, H, duur, gang=0., heup=None, voet='elk'):
        self.fig, self.duur, self.gang, self.voet = fig, duur, gang, voet; self.R = draai(np.asarray(Q, float)); self.H = np.asarray(H, float) * (fig.heup / (heup or fig.heup)); self.n = len(self.R); self.op_de_grond()
    def kopie(self): k = object.__new__(Houding); k.__dict__.update(self.__dict__); k.R, k.H = self.R.copy(), self.H.copy(); return k
    def plekken(self):
        r = self.fig.r; P = np.zeros((self.n, 22, 3)); P[:, 0] = r[0] * Y + self.H
        for i in range(1, 22): P[:, i] = P[:, OUDER[i]] + self.R[:, OUDER[i]] @ (r[i] - r[OUDER[i]])
        return P
    def laag(self, P): r = self.fig.r; return np.min([P[:, I(s + k)][:, 1] + (self.R[:, I(s + k)] @ np.array([0, -r[I(s + k)][1], z]))[:, 1] for s in ('Left', 'Right') for k, z in (('Foot', -.05), ('ToeBase', .03))], 0)
    def op_de_grond(self):
        if self.voet == 'geen': return self
        l = self.laag(self.plekken()); self.H[:, 1] -= l if self.voet == 'elk' else l.min() if self.voet == 'laagst' else l.mean(); return self
    def arm(self, f, s, pols, heen, hand=None):
        """Zet in beeld f de pols op zijn plek, met de elleboog naar `heen`. `hand`: waar de vingers en de handpalm naartoe wijzen."""
        r, R, P = self.fig.r, self.R[f], self.plekken()[f] if self._P is None else self._P[f]; a, b, c = (I(s + k) for k in ('Arm', 'ForeArm', 'Hand')); l1, l2 = np.linalg.norm(r[b] - r[a]), np.linalg.norm(r[c] - r[b]); el, h = knik(P[a], np.asarray(pols, float), l1, l2, np.asarray(heen, float))
        R[a] = as_(el - P[a], zij(el - P[a])) @ as_(r[b] - r[a], zij(r[b] - r[a])).T; R[b] = as_(h - el, zij(h - el)) @ as_(r[c] - r[b], zij(r[c] - r[b])).T
        if hand is None: R[c] = R[b]; return
        f0, n0, _ = self.fig.hand[s]; doel = assen(*hand) @ assen(f0, n0).T; d = een(h - el); q = naar_quat(doel @ R[b].T); t = 2 * np.arctan2(q[:3] @ d, q[3]); R[b] = om_as(d, np.clip(t * .6, -1.2, 1.2)) @ R[b]; R[c] = doel # de onderarm draait voor ruim de helft mee met de hand
    _P = None
    def armen(self, fn):
        """`fn(f, u)` geeft per kant (pols, heen, hand) of None om de arm te laten zoals hij was; u loopt van 0 tot 1 over de beweging."""
        self._P = self.plekken()
        for f in range(self.n):
            for (s, _), v in zip((LINKS, RECHTS), fn(f, f / self.n)):
                if v is not None: self.arm(f, s, *v)
        self._P = None; return self
    def gewrichten(self, **k):
        """Draait losse gewrichten extra, in de assen van de wereld; alles wat eraan vast zit draait mee."""
        for naam, M in k.items():
            i = I(naam); mee = {i}; [mee.add(j) for j in range(22) if OUDER[j] in mee]
            for j in mee: self.R[:, j] = M @ self.R[:, j]
        return self
    def kalm(self, hoeveel, welke=None):
        """Trekt de beweging naar zijn gemiddelde: 1 is helemaal stil."""
        Q = naar_quat(self.R); m = Q[:1]; Q = np.where((Q * m).sum(-1, keepdims=True) < 0, -Q, Q); g = Q.mean(0, keepdims=True); g /= np.linalg.norm(g, axis=-1, keepdims=True); q = Q * (1 - hoeveel) + g * hoeveel; q /= np.linalg.norm(q, axis=-1, keepdims=True); R = draai(q)
        if welke is None: self.R = R; self.H = self.H * (1 - hoeveel) + self.H.mean(0) * hoeveel
        else: self.R[:, [I(w) for w in welke]] = R[:, [I(w) for w in welke]]
        return self
    def meet_gang(self):
        """Hoeveel meter iemand in één rondje vooruit komt: zoveel schuift de voet die op de grond staat naar achteren."""
        r = self.fig.r; P = self.plekken(); T = np.stack([P[:, I(s + k)] + self.R[:, I(s + k)] @ np.array([0, -r[I(s + k)][1], z]) for s in ('Left', 'Right') for k, z in (('Foot', -.05), ('ToeBase', .03))], 1); i = T[..., 1].argmin(1); f = np.arange(self.n); self.gang = float((T[f, i, 2] - T[(f + 1) % self.n, i, 2]).sum()); return self
    def klaar(self):
        """Als vier getallen per gewricht, zonder sprongen van teken."""
        Q = naar_quat(self.R)
        for i in range(1, self.n): Q[i] = np.where((Q[i] * Q[i - 1]).sum(-1, keepdims=True) < 0, -Q[i], Q[i])
        return Q, self.H, self.duur, self.gang, self.fig.heup, self.voet
    def naar_rust(self, f, bot, p):
        """Een punt in de wereld (beeld f) naar waar het in rust zit als het vastzit aan dit bot."""
        P = self.plekken()[f]; i = I(bot); return (np.asarray(p, float) - P[i]) @ self.R[f, i] + self.fig.r[i]
    def greep(self, f, s):
        """De hand in beeld f: pols, vingers, handpalm, en de duimkant."""
        f0, n0, l = self.fig.hand[s]; i = I(s + 'Hand'); R = self.R[f, i]; kant = 1 if s == 'Left' else -1; v, n = R @ f0, R @ n0; return self.plekken()[f, i], v, n, np.cross(n, v) * kant, l


class Ding:
    """Bouwt iets kleins om vast te houden. Alles staat in de wereld zoals het in de hand ligt; `vast` zegt aan welk bot (of twee, met een gewicht)."""
    def __init__(self): self.P, self.F, self.U, self.B, self.W, self.kleur, self.bot = [], [], [], [], [], 0, None
    def verf(self, k): self.kleur = k; return self
    def vast(self, *bot): self.bot = bot; return self
    def _bij(self, P, F, U):
        o = sum(len(p) for p in self.P); P = np.asarray(P, float); self.P.append(P); self.F.append(np.asarray(F) + o); vak = np.array([self.kleur % 8, self.kleur // 8]); self.U.append((vak * 32 + 5 + np.clip(U, 0, 1) * 22) / 256.); self.B.append([self.bot] * len(P)); return self
    def vlak(self, *p):
        """Een vlak met een eigen richting: de hoeken net iets naar binnen, dan blijft het hoekig."""
        p = np.asarray(p, float); m = p.mean(0); q = p + (m - p) * (.0012 / np.maximum(np.linalg.norm(p - m, axis=1, keepdims=True), 1e-6)); n = len(p); return self._bij(q, [[0, i, i + 1] for i in range(1, n - 1)], np.array([[0, 1], [1, 1], [1, 0], [0, 0]])[:n] if n <= 4 else .5 + .5 * np.stack([np.cos(np.arange(n) / n * 6.2832), np.sin(np.arange(n) / n * 6.2832)], 1))
    def blok(self, m, maat, M=np.eye(3)):
        """Een blok: midden, maten langs zijn eigen assen (de kolommen van M)."""
        a = np.asarray(maat, float) / 2; h = lambda x, y, z: np.asarray(m) + M @ (np.array([x, y, z]) * a)
        for f in ([(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], [(1, -1, -1), (-1, -1, -1), (-1, 1, -1), (1, 1, -1)], [(1, -1, 1), (1, -1, -1), (1, 1, -1), (1, 1, 1)], [(-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1)], [(-1, 1, 1), (1, 1, 1), (1, 1, -1), (-1, 1, -1)], [(-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1)]): self.vlak(*[h(*q) for q in f])
        return self
    def buis(self, A, B, r0, r1=None, n=6, dop=0, tot=None):
        """Een ronde staaf van A naar B; `dop`: 1 sluit het eind bij B, 2 allebei. `tot` laat het gewicht meelopen van het ene bot naar het andere."""
        A, B = np.asarray(A, float), np.asarray(B, float); r1 = r0 if r1 is None else r1; d = een(B - A); u = een(np.cross(d, Y if abs(d[1]) < .9 else X)); v = np.cross(d, u); a = np.arange(n + 1) / n * 2 * np.pi; ring = np.cos(a)[:, None] * u + np.sin(a)[:, None] * v; P = np.concatenate([A + ring * r0, B + ring * r1]); U = np.concatenate([np.stack([a / 6.2832, 0 * a + 1], 1), np.stack([a / 6.2832, 0 * a], 1)]); F = [t for i in range(n) for t in ([i, i + 1, n + 2 + i], [i, n + 2 + i, n + 1 + i])]; self._bij(P, F, U)
        if dop: self.schijf(B, d, r1, n)
        if dop > 1: self.schijf(A, -d, r0, n)
        return self
    def schijf(self, m, d, r, n=8): d = een(d); u = een(np.cross(d, Y if abs(d[1]) < .9 else X)); v = np.cross(d, u); a = np.arange(n) / n * 2 * np.pi; return self.vlak(*[np.asarray(m) + r * (np.cos(q) * u + np.sin(q) * v) for q in a])
    def bol(self, m, r, n=8, k=5, M=np.eye(3)):
        """Een bol, of met `r` als drie getallen iets langwerpigs."""
        r = np.asarray(r, float) * np.ones(3); P, U = [], []
        for j in range(k + 1):
            t = np.pi * j / k; P += [np.asarray(m) + M @ (r * [np.sin(t) * np.cos(a), np.cos(t), np.sin(t) * np.sin(a)]) for a in np.arange(n + 1) / n * -6.28318]; U += [(i / n, j / k) for i in range(n + 1)]
        F = [t for j in range(k) for i in range(n) for t in ([j * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1], [j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1])]; F = [f for f in F if np.linalg.norm(np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])) > 1e-9]; return self._bij(P, F, np.array(U))
    def klaar(self, h, f):
        """Terug: punten in rust, driehoeken, plek in het plaatje, en per punt twee botten met hun gewicht. `vast` was een naam, of een functie die per punt (bot, bot, gewicht) geeft."""
        P, F, U = np.concatenate(self.P), np.concatenate(self.F), np.concatenate(self.U); wie = [b[0] for d in self.B for b in d]; V, B, W = np.zeros_like(P), np.zeros((len(P), 3), int), np.zeros((len(P), 3), int); S, R, r = h.plekken()[f], h.R[f], h.fig.r
        for i, (p, w) in enumerate(zip(P, wie)):
            a, b, g = w(p) if callable(w) else (w, w, 1.); a, b = I(a), I(b); V[i] = np.linalg.solve(R[a] * g + R[b] * (1 - g), p - g * (S[a] - R[a] @ r[a]) - (1 - g) * (S[b] - R[b] @ r[b])); B[i] = [a, b, 0]; W[i] = [round(g * 255), 255 - round(g * 255), 0]
        return V, F, U, B, W
