# Het figuur van de maker: omgezet als de anderen in mensen.py, maar met een fijner hoofd, het gezicht als één heel stuk op het kleurplaatje en een montuur van draad.
# Gebruik: maker.py RIGMAP TUSSENMAP [GEZICHTMAP]   Zonder GEZICHTMAP houdt het figuur zijn getekende gezicht. Met GEZICHTMAP krijgt het een eigen gezicht: de foto en de metingen in die map horen NIET in de repo.
import io, json, os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mensen import BOT, met_groot_hoofd, holte, afkijken, lin, srgb

T, K = 512, 256; VLAK, HOOFD, DICHT = (2020, 640, 186), (4.4, 2.9, 1.7), (3.4, 2.0); GOUD = np.array([.78, .50, .26]); HUID = np.array([.51, .285, .208]); PAK = lin(np.array([29, 36, 74]) / 255) # goud van het montuur, een lichte huid zoals die van de anderen, en het blauw van het pak
zacht = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
M1, M2 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]), np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
naar_lab = lambda r: np.cbrt(np.maximum(r, 0) @ M1.T) @ M2.T
van_lab = lambda l: np.maximum((l @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T, 0)
tint = lambda l: srgb(van_lab(np.asarray(l)[None]))[0].round(2)


def binnen(p, X, Y):
    """Welke plekken binnen een veelhoek liggen."""
    uit = np.zeros(X.shape, bool)
    for (ax, ay), (bx, by) in zip(p, np.roll(p, -1, 0)): uit ^= ((ay > Y) != (by > Y)) & (X < (bx - ax) * (Y - ay) / (by - ay + 1e-15) + ax)
    return uit


def boom_van(V, F):
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    return BVHTree.FromPolygons([Vector(v) for v in V], [tuple(map(int, f)) for f in F])


def op_huid(boom, V, F, N, P):
    """De plek op het zware model het dichtst bij elk punt, en welke kant het daar op wijst: zo krijgt een grove vorm dezelfde kleuren als een fijne."""
    from mathutils import Vector
    r = [boom.find_nearest(Vector(p)) for p in P]; q = np.array([x[0] for x in r]); f = F[[x[2] for x in r]]; A, B, C = V[f[:, 0]], V[f[:, 1]], V[f[:, 2]]; n = np.cross(B - A, C - A); d = np.maximum((n * n).sum(1), 1e-18); u = (np.cross(C - B, q - B) * n).sum(1) / d; v = (np.cross(A - C, q - C) * n).sum(1) / d; w = np.clip(np.stack([u, v, 1 - u - v], 1), 0, 1); m = (N[f] * w[..., None]).sum(1); return q, m / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9)


def van_voren(boom, x, y, laagste=-.02):
    """Waar een straal recht van voren het figuur raakt."""
    from mathutils import Vector
    h = boom.ray_cast(Vector((x, y, 1.)), Vector((0, 0, -1)))[0]; return h[2] if h is not None and h[2] > laagste else np.nan


def montuur(vorm, diep, zak=lambda y: 0 * y, n=18, zijden=3, dik=.0015, plat=False):
    """Een rond montuur als dunne buisjes, of voor verder weg als platte ringen. `vorm`: links, rechts en brug als punten (x, y) in meters, en per poot het begin, en waar hij bij de slaap en het oor zit; `diep(x, y)`: hoe ver het gezicht daar naar voren komt."""
    rand = [np.asarray(vorm[k])[(np.arange(n) * len(vorm[k]) / n).astype(int)] for k in ('links', 'rechts')]; mid = (rand[0][:, 0].max() + rand[1][:, 0].min()) / 2; hoog = np.concatenate(rand)[:, 1].mean(); vlak = lambda q: -.13 * np.abs(q[:, 0] - mid) + .08 * (q[:, 1] - hoog)
    alle = np.concatenate([np.asarray(vorm[k]) for k in ('links', 'rechts')]); z0 = np.nanpercentile(diep(alle[:, 0], alle[:, 1]) - vlak(alle), 97) + .0025; P, F, N = [], [], []; met = lambda q, z: np.concatenate([q, np.broadcast_to(z, len(q))[:, None]], 1)
    def buis(p, dicht):
        m = len(p); o = sum(map(len, P)); r = np.roll(p, -1, 0) - np.roll(p, 1, 0) if dicht else np.gradient(p, axis=0); r /= np.linalg.norm(r, axis=1, keepdims=True); u = np.cross(r, [0, 0, 1.]); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); v = np.cross(r, u); h = (np.arange(zijden) + .5) / zijden * 2 * np.pi - np.pi / 2; nn = np.cos(h)[None, :, None] * u[:, None] - np.sin(h)[None, :, None] * v[:, None]; P.append((p[:, None] + nn * dik).reshape(-1, 3)); N.append(nn.reshape(-1, 3))
        for i in range(m if dicht else m - 1):
            for j in range(zijden): a, b, c, d = i * zijden + j, i * zijden + (j + 1) % zijden, ((i + 1) % m) * zijden + (j + 1) % zijden, ((i + 1) % m) * zijden + j; F.extend([[o + a, o + b, o + c], [o + a, o + c, o + d]])
    def lint(p, op, dicht, kant):
        m = len(p); o = sum(map(len, P)); P.append(np.stack([p - op * dik, p + op * dik], 1).reshape(-1, 3)); r = np.roll(p, -1, 0) - p if dicht else np.gradient(p, axis=0); nn = np.cross(r, op); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); nn *= np.sign((nn @ kant).mean() + 1e-9); N.append(np.repeat(nn, 2, 0))
        for i in range(m if dicht else m - 1): a, c = 2 * i, 2 * ((i + 1) % m); F.extend([[o + a, o + a + 1, o + c + 1], [o + a, o + c + 1, o + c]])
    op = lambda m: np.tile([0, 1., 0], (m, 1))
    for q in rand:
        if plat: uit = q - q.mean(0); lint(met(q, z0 + vlak(q)), met(uit / np.linalg.norm(uit, axis=1, keepdims=True), 0.), True, np.array([0, 0, 1.]))
        else: buis(met(q, z0 + vlak(q)), True)
    q = np.asarray(vorm['brug'])[[0, -1] if plat else slice(None)]; b = met(q, np.maximum(z0 + vlak(q), np.nan_to_num(diep(q[:, 0], q[:, 1]), nan=-1.) + dik + .001)); lint(b, op(len(b)), False, np.array([0, 0, 1.])) if plat else buis(b, False)
    for a, s, o in vorm['poten']:
        kant = np.sign(a[0] - mid); r = rand[0] if kant < 0 else rand[1]; e = r[np.argmin(np.abs(r[:, 1] - a[1]) + 9 * (np.sign(r[:, 0] - r[:, 0].mean()) != kant))]; x0 = z0 + vlak(np.array([a]))[0]; p = np.array([[*e, x0], [*a, x0 - .003], [*s, x0 * .45], [*o, -.012]]); lint(p[1:], op(3), False, np.array([kant, 0, .1])) if plat else buis(p, False)
    P, N, F = np.concatenate(P), np.concatenate(N), np.array(F); c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fout = (c * N[F].mean(1)).sum(1) < 0; F[fout] = F[fout][:, ::-1]; P[:, 1] += zak(P[:, 1]); return P, F, N


class Getekend:
    """Het figuur zoals het gekocht is: alleen een rond montuur erbij, en het pak iets blauwer."""
    def vorm(self, V, F, UV, W): self.boom, self.top = boom_van(V, F), V[:, 1].max(); return V, F, UV, W
    def kleur(self, P, N, k): a = naar_lab(k); self.wang = np.median(a[(P[:, 1] > self.top - .21) & (P[:, 1] < self.top - .11) & (N[:, 2] > .6) & (a[:, 0] > .5)], 0)
    def meng(self, P, N, k, h, bril=False):
        a = naar_lab(k); w = zacht(1.0, 1.15, k[:, 0] / np.maximum(k[:, 2], 1e-4)) * zacht(.43, .50, a[:, 0]) * ((P[:, 1] > self.top - .5) | (np.abs(P[:, 0]) > .3)); d = a - self.wang; d[:, 1] = np.tanh(d[:, 1] / .022) * .022; uit = naar_lab(kleed(P, k)); return van_lab(uit + w[:, None] * (d + naar_lab(HUID[None] * .88)[0] - uit)) * (.45 + .55 * h)[:, None]
    def bril(self, **o):
        y, h = self.top - .1415, np.arange(240) / 240 * 2 * np.pi; ring = lambda x: np.stack([x + .0235 * np.cos(h), y + .0222 * np.sin(h)], 1); boog = np.linspace(-1, 1, 5); return montuur(dict(links=ring(-.0341), rechts=ring(.0353), brug=np.stack([.0006 + .0116 * boog, y + .0045 + .003 * (1 - boog ** 2)], 1), poten=[[(k * .0635 + .0006, y + .006), (k * .0800, y + .008), (k * .0850, y + .009)] for k in (-1, 1)]), np.vectorize(lambda a, b: van_voren(self.boom, a, b)), **o)


def kleed(P, k):
    """Het donkerblauw van het pak krijgt de tint van een nette blauwe jas."""
    l = naar_lab(k); w = zacht(1.25, 1.6, k[:, 2] / np.maximum(k[:, 0], 1e-4)) * zacht(.42, .34, l[:, 0]) * (P[:, 1] < 1.62); d = naar_lab(PAK[None])[0]; m = np.array([.262, -.006, -.047]); return van_lab(l + w[:, None] * (d - m))


class Eigen(Getekend):
    """Een eigen gezicht. De map heeft voor.png(.npy, .json) en voor_net.json van het figuur, en foto.json, recht.json, recht.png, huid.png, bril.json en omtrek.json van de foto."""
    G, ZAK = 4000., .020 # beeldpunten per meter in de foto, en hoeveel korter de nek is
    OOG = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]
    LIP = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
    OVAAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
    def __init__(self, map_):
        from PIL import Image
        from scipy import ndimage as nd
        L = lambda n: json.load(open(os.path.join(map_, n))); v = L('voor.png.json'); self.x0, self.y1 = v['x0'], v['y1']; diep = np.load(os.path.join(map_, 'voor.png.npy')); D = lambda n: np.asarray(Image.open(os.path.join(map_, n)).convert('RGB'), np.float32) / 255; self.omtrek, self.bril_vorm = L('omtrek.json'), L('bril.json'); r = L('recht.json'); s, R, t = r['K'], np.array(r['R']), np.array(r['t']); q = np.array(L('foto.json')['punten']); m = np.array(L('voor_net.json')['punten'])[:468]; px = v['px'] / 1000
        doel = self.naar(((s * (R @ q[:, :2].T)).T + t) / 1000); bron = self.naar(m[:, :2] / px / 1000); self.punten = np.concatenate([doel, -q[:, 2:] * s / 1000], 1); z = self.diepte(diep, m[:, :2]); zp = self.punten[:468, 2]; A = np.stack([-m[:, 2] / px / 1000, bron[:, 0], bron[:, 1], np.ones(468)], 1); rest = zp - A @ np.linalg.lstsq(A, zp, rcond=None)[0] # waar dit gezicht dieper of minder diep is dan dat van het figuur
        self.P0 = np.concatenate([bron, z[:, None]], 1); self.P1 = np.concatenate([doel[:468], (z + np.clip(rest, -.008, .008))[:, None]], 1); kaal, vol = D('huid.png'), D('recht.png'); g = vol; rand = np.median(np.concatenate([g[:60, :200].reshape(-1, 3), g[:60, -200:].reshape(-1, 3)]), 0); hoofd = nd.binary_opening(np.abs(g - rand).sum(2) > .22, iterations=4); lab, _ = nd.label(hoofd); self.voor = nd.binary_fill_holes(lab == lab[700, 560])
        # ogen, wenkbrauwen en mond iets scherper: wat het verkleinen straks wegpoetst komt er vooraf bij
        X, Y = np.meshgrid(np.arange(g.shape[1]), np.arange(g.shape[0])); p = self.punten; nu = np.zeros(g.shape[:2])
        for i, rx, ry in ((468, 105, 75), (473, 105, 75), (13, 130, 60), (2, 80, 45)): x, y = (p[i, 0] - self.x0) * self.G, (self.y1 - p[i, 1]) * self.G; nu = np.maximum(nu, zacht(1.25, .8, np.hypot((X - x) / rx, (Y - y) / ry)))
        def scherp(f): L_ = f @ [.3, .59, .11]; d = np.clip(L_ - nd.gaussian_filter(L_, 5.), -.17, .10); return lin(np.clip(f + ((.15 + .85 * nu) * d)[..., None], 0, 1)).astype(np.float32)
        self.foto, self.foto_bril = scherp(kaal), scherp(vol); op = lambda l: np.stack([(p[l, 0] - self.x0) * self.G, (self.y1 - p[l, 1]) * self.G], 1); vol_ = lambda q, uit: zacht(-uit, uit, nd.distance_transform_edt(m_ := binnen(q, X, Y)) - nd.distance_transform_edt(~m_)).astype(np.float32)[..., None]
        self.oog = sum(vol_(op(l), 1.5) for l in self.OOG); self.oogrand = sum(zacht(18, 5, nd.distance_transform_edt(~binnen(op(l), X, Y))).astype(np.float32)[..., None] for l in self.OOG) * (1 - .5 * self.oog); self.iris = self.oog * sum(zacht(1.12, .88, np.hypot(X - c[0], Y - c[1]) / np.hypot(*(op(r) - c).T).mean()).astype(np.float32)[..., None] for c, r in ((op([468])[0], [469, 470, 471, 472]), (op([473])[0], [474, 475, 476, 477])))
        neus, kin = op([2, 152])[:, 1]; self.baard = vol_(op(self.OVAAL), 14.) * (1 - vol_(op(self.LIP), 5.)) * zacht(neus - 6, neus + 26, Y).astype(np.float32)[..., None] * (1 - zacht(kin + 20, kin + 80, Y).astype(np.float32)[..., None]); warm = kaal[..., 0] > kaal[..., 2] * 1.05; self.masker = (nd.gaussian_filter(warm.astype(np.float32), 2.) * nd.gaussian_filter(nd.binary_erosion(self.voor, iterations=7).astype(np.float32), 2.5))[..., None]
        paren = [(n, np.array(a) / self.G, np.array(b) / self.G) for n in ('oren', 'haarlijn', 'nek') for a, b in self.omtrek[n]]; fig = nd.zoom((~np.isnan(diep)).astype(np.uint8), int(4 / px), order=0) > 0; c, d = np.array([561., 640.]), np.arange(60, 620, .5)
        for h in np.arange(28, 158, 8): # de buitenrand van het haar in beide beelden, gezien vanuit het midden tussen de ogen; 90 graden is recht omhoog
            e = np.array([np.cos(np.radians(h)), -np.sin(np.radians(h))]); s_ = []
            for b in (fig, self.voor): o = c + d[:, None] * e; x, y = np.clip(o[:, 0].astype(int), 0, b.shape[1] - 1), np.clip(o[:, 1].astype(int), 0, b.shape[0] - 1); s_.append(d[np.nonzero(b[y, x])[0].max()])
            paren.append(('haar', (c + s_[0] * e) / self.G, (c + s_[1] * e) / self.G))
        self.soort = np.array([q[0] for q in paren]); a0, b0 = self.naar(np.array([q[1] for q in paren])), self.naar(np.array([q[2] for q in paren])); za = self.diepte(diep, np.array([q[1] * 1000 * px for q in paren]))[:, None]; self.Q0, self.Q1 = np.concatenate([a0, za], 1), np.concatenate([b0, za], 1)
    def naar(self, q): q = np.asarray(q); return np.stack([self.x0 + q[:, 0], self.y1 - q[:, 1]], 1)
    @staticmethod
    def diepte(diep, q):
        """De diepte van het figuur op een plek in voor.png; naast het hoofd telt de dichtstbijzijnde plek erop."""
        from scipy import ndimage as nd
        i = nd.distance_transform_edt(~nd.binary_erosion(~np.isnan(diep), iterations=2), return_distances=False, return_indices=True); r, c = np.clip(np.round(q[:, 1]).astype(int), 0, diep.shape[0] - 1), np.clip(np.round(q[:, 0]).astype(int), 0, diep.shape[1] - 1); return diep[i[0][r, c], i[1][r, c]].astype(float)
    def schuif(self, V):
        """Hoe elk punt meeschuift: een gladde functie door alle paren, en stilstand onder de kraag."""
        H = V[V[:, 1] > self.y1 - .33]; A = np.array([b[b[:, 2].argmin()] for y in np.linspace(self.y1 - .27, self.y1 - .03, 7) if len(b := H[np.abs(H[:, 1] - y) < .012]) > 5]); haar = self.soort == 'haar'; i = self.Q0[haar][:, 1].argmax(); A1 = A.copy(); A1[:, 1] += (self.Q1 - self.Q0)[haar][i, 1] * zacht(self.y1 - .22, self.Q0[haar][i, 1], A[:, 1])
        vast = V[(V[:, 1] < self.y1 - .335) & (V[:, 1] > self.y1 - .43) & (np.abs(V[:, 0]) < .16)]; vast = vast[np.random.default_rng(1).choice(len(vast), 60, False)]; X = np.concatenate([self.P0, self.Q0, A, vast]); Y = np.concatenate([self.P1 - self.P0, self.Q1 - self.Q0, A1 - A, 0 * vast]); _, i = np.unique(X.round(4), axis=0, return_index=True); X, Y = X[i], Y[i]; n = len(X)
        M = -np.linalg.norm(X[:, None] - X[None], axis=2) + np.diag(np.where(i < 468, 4e-4, 2e-2)); R = np.concatenate([np.ones((n, 1)), X], 1); w = np.linalg.solve(np.block([[M, R], [R.T, np.zeros((4, 4))]]), np.concatenate([Y, np.zeros((4, 3))])); uit = np.zeros_like(V)
        for a in range(0, len(V), 4000): v = V[a:a + 4000]; uit[a:a + 4000] = -np.linalg.norm(v[:, None] - X[None], axis=2) @ w[:-4] + np.concatenate([np.ones((len(v), 1)), v], 1) @ w[-4:]
        return uit * zacht(self.y1 - .36, self.y1 - .30, V[:, 1])[:, None]
    def veld(self, U, F, stap=.001, rand=.012):
        """Het gezicht als hoogtekaart, gemaakt van de gemeten punten en van voren gezien; aan de rand gaat het over in het hoofd zoals het was."""
        from scipy.interpolate import LinearNDInterpolator
        from scipy.ndimage import distance_transform_edt, gaussian_filter
        t = boom_van(U, F); q = self.punten; o = q[self.OVAAL, :2]; lo, hi = o.min(0) - .004, o.max(0) + .004; X, Y = np.meshgrid(np.arange(lo[0], hi[0], stap), np.arange(lo[1], hi[1], stap)); zwaar = np.array([[van_voren(t, x, y) for x, y in zip(a, b)] for a, b in zip(X[::2, ::2], Y[::2, ::2])]); zwaar = np.repeat(np.repeat(zwaar, 2, 0), 2, 1)[:X.shape[0], :X.shape[1]]
        p = q[:468]; zl = np.array([van_voren(t, x, y) for x, y in p[:, :2]]); g = ~np.isnan(zl); A = np.stack([p[:, 0], p[:, 1], np.ones(468)], 1); Z = p[:, 2] + A @ np.linalg.lstsq(A[g], zl[g] - p[g, 2], rcond=None)[0]; print('gezicht: gemiddeld verschil met het figuur', (np.abs(zl - Z)[g].mean() * 1000).round(1), 'mm'); keus = [] # waar punten op elkaar liggen (lippen, neusgaten) telt de voorste
        for i in np.argsort(-Z):
            if all(np.hypot(*(p[i, :2] - p[j, :2])) > .0024 for j in keus): keus.append(i)
        z = LinearNDInterpolator(p[keus, :2], Z[keus])(X, Y); z = np.where(np.isnan(z), np.where(np.isnan(zwaar), -.02, zwaar), z); z = gaussian_filter(z, 1.7) + sum(.0016 * np.exp(-((X - q[i, 0]) ** 2 + ((Y - q[i, 1]) * 1.5) ** 2) / .0075 ** 2) for i in (468, 473)); self.kaart = (lo, stap, z, zacht(0, rand, distance_transform_edt(binnen(o, X, Y)) * stap), zwaar) # de oogbol bolt iets op
    def lees(self, w, x, y): lo, stap = self.kaart[:2]; k = self.kaart[w]; i, j = np.clip((y - lo[1]) / stap, 0, k.shape[0] - 1.001), np.clip((x - lo[0]) / stap, 0, k.shape[1] - 1.001); a, b = i.astype(int), j.astype(int); fy, fx = i - a, j - b; return (k[a, b] * (1 - fx) + k[a, b + 1] * fx) * (1 - fy) + (k[a + 1, b] * (1 - fx) + k[a + 1, b + 1] * fx) * fy
    def in_kaart(self, P): lo, stap, z = self.kaart[:3]; hi = lo + stap * np.array(z.shape[::-1]); return (P[:, 0] > lo[0]) & (P[:, 0] < hi[0]) & (P[:, 1] > lo[1]) & (P[:, 1] < hi[1])
    def gezicht(self, U, F, *mee, keer=2):
        """Verdeelt de vlakken van het gezicht in kleinere en schuift ze naar de hoogtekaart. `mee`: rijen per punt die meedoen (plek op het plaatje, botten)."""
        self.veld(U, F); lo, stap, z = self.kaart[:3]; hi = lo + stap * np.array(z.shape[::-1]); mee = list(mee)
        for _ in range(keer): # naastliggende vlakken delen mee, anders ontstaan er kieren; punten op dezelfde plek (langs een naad van het plaatje) tellen als één
            m = U[F].mean(1); k = (m[:, 0] > lo[0] - .012) & (m[:, 0] < hi[0] + .012) & (m[:, 1] > lo[1] - .012) & (m[:, 1] < hi[1] + .012) & (m[:, 2] > -.02); een = np.unique(U.round(6), axis=0, return_inverse=True)[1].reshape(-1).astype(np.int64); n = len(een); R = np.stack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); w = np.sort(een[R], 2); w = w[..., 0] * n + w[..., 1]; deel = np.isin(w, np.unique(w[k])); E = np.sort(R, 2); e = E[..., 0].astype(np.int64) * n + E[..., 1]; u, i = np.unique(e[deel], return_inverse=True); nr = np.full(e.shape, -1); nr[deel] = i.reshape(-1) + n; paar = np.stack([u // n, u % n], 1); U = np.concatenate([U, U[paar].mean(1)]); mee = [np.concatenate([q, q[paar].mean(1)]) for q in mee]; G = [F[deel.sum(1) == 0]]
            for r in range(3): # draai elk vlak tot de gedeelde randen vooraan staan
                a, b, c = F[:, r], F[:, (r + 1) % 3], F[:, (r + 2) % 3]; ab, bc, ca = nr[:, r], nr[:, (r + 1) % 3], nr[:, (r + 2) % 3]; d0, d1, d2 = deel[:, r], deel[:, (r + 1) % 3], deel[:, (r + 2) % 3]; q = d0 & ~d1 & ~d2; G += [np.stack([a, ab, c], 1)[q], np.stack([ab, b, c], 1)[q]]; q = d0 & d1 & ~d2; G += [np.stack([a, ab, c], 1)[q], np.stack([ab, bc, c], 1)[q], np.stack([ab, b, bc], 1)[q]]
                if r == 0: q = d0 & d1 & d2; G += [np.stack([a, ab, ca], 1)[q], np.stack([ab, b, bc], 1)[q], np.stack([ca, bc, c], 1)[q], np.stack([ab, bc, ca], 1)[q]]
            F = np.concatenate(G)
        d = np.nan_to_num(self.lees(4, U[:, 0], U[:, 1]), nan=9.) - U[:, 2]; b = self.lees(3, U[:, 0], U[:, 1]) * self.in_kaart(U) * zacht(.034, .024, d); U = U.copy(); U[:, 2] += b * (self.lees(2, U[:, 0], U[:, 1]) - .0004 * (d > .004) - U[:, 2]); c = np.cross(U[F[:, 1]] - U[F[:, 0]], U[F[:, 2]] - U[F[:, 0]]); weg = (b[F].min(1) > .6) & ((c[:, 2] <= 0) | (d[F].min(1) > .006)); return U, F[~weg], *mee # wat dubbelgevouwen achter het gezicht zit mag weg
    def zak(self, y): return -self.ZAK * zacht(self.y1 - .345, self.y1 - .265, y)
    def terug(self, P): y = np.linspace(self.y1 - .5, self.y1 + .05, 3000); Q = P.copy(); Q[:, 1] = np.interp(P[:, 1], y + self.zak(y), y); return Q
    def vorm(self, V, F, UV, W): U, F, UV, W = self.gezicht(V + self.schuif(V), F, UV, W); U[:, 1] += self.zak(U[:, 1]); self.boom = boom_van(U, F); return U, F, UV, W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    def pak(self, beeld, Q): x, y = (Q[:, 0] - self.x0) * self.G - .5, (self.y1 - Q[:, 1]) * self.G - .5; h, l = beeld.shape[:2]; x, y = np.clip(x, 0, l - 1.001), np.clip(y, 0, h - 1.001); a, b = x.astype(int), y.astype(int); fx, fy = (x - a)[:, None], (y - b)[:, None]; return (beeld[b, a] * (1 - fx) + beeld[b, a + 1] * fx) * (1 - fy) + (beeld[b + 1, a] * (1 - fx) + beeld[b + 1, a + 1] * fx) * fy
    def telt(self, P, N):
        """Hoe zwaar de foto telt: van voren helemaal, opzij niet, en ook niet onder de kin of waar op de foto geen huid of haar te zien is."""
        from mathutils import Vector
        Q = self.terug(P); py = (self.y1 - Q[:, 1]) * self.G; px = (Q[:, 0] - self.x0) * self.G; zicht = self.pak(self.masker, Q)[:, 0] * (1 - zacht(1165, 1240, py + .35 * np.abs(px - 561))); vrij = np.array([self.boom.ray_cast(Vector(p + n * .002 + [0, 0, .004]), Vector((0, 0, 1)), 1.)[0] is None for p, n in zip(P, N)], float); B = self.lees(3, Q[:, 0], Q[:, 1]) * self.in_kaart(Q) * (Q[:, 2] > 0); return Q, py, np.maximum(zacht(.42, .80, N[:, 2]) * vrij, B * zacht(-.15, .12, N[:, 2])) * zicht * (np.abs(P[:, 0]) < .14)
    def kleur(self, P, N, k):
        """Leert van het hele hoofd hoe de kleuren van het figuur naar die van de foto moeten, apart voor haar, gezicht en nek. De foto is licht van huid: die gaat naar de sterkte van de anderen in het spel, met de eigen tint."""
        q = P[:, 1] > self.y1 - .36; P, N, k = P[q], N[q], k[q]; Q, py, w = self.telt(P, N); f = self.pak(self.foto, Q); a = naar_lab(k); g = (w > .9) & (py > 420) & (py < 900) & (np.abs(Q[:, 0]) < .055) & (naar_lab(f)[:, 0] > .6); h = np.median(f[g], 0); self.keer = (HUID / h) * .75 + .25 * (HUID @ [.21, .72, .07]) / (h @ [.21, .72, .07]); b = naar_lab(f * self.keer); self.les = {}; self.stel_bij(h)
        for naam, bij in (('haar', (a[:, 0] < .42) & (b[:, 0] < .47)), ('wang', (a[:, 0] > .5) & (b[:, 0] > .55) & (py > 420) & (py < 900)), ('nek', (a[:, 0] > .5) & (b[:, 0] > .45) & (py > 930))): i = bij & (w > .6); ma, mb = np.median(a[i], 0), np.median(b[i], 0); self.les[naam] = (ma, mb, np.clip(b[i].std(0) / np.maximum(a[i].std(0), 1e-4), .7, 1.3)); print('  ', naam, i.sum(), 'plekken, van', tint(ma), 'naar', tint(mb))
        w_, n_ = self.les['wang'][1], self.les['nek']; self.les['nek'] = (n_[0], w_ + [-.045, -.004, .006], n_[2])
    def stel_bij(self, h):
        """De huidtint hoort niet op het oog: dat houdt de kleur van de foto, en de iris iets lichter en koeler omdat de zon in het spel alles warm maakt. De stoppels iets sterker, want fel licht wast ze weg."""
        L_ = np.array([.21, .72, .07]); m = (HUID @ L_) / (h @ L_)
        for n in ('foto', 'foto_bril'):
            f = getattr(self, n); f = f * (1 + self.oog * (m * np.array([1.14, 1.24, 1.34]) / self.keer - 1)); f = f * (1 + self.iris * (np.array([1.45, 2.0, 2.7]) - 1)); a = naar_lab(f.reshape(-1, 3)).reshape(f.shape); w = naar_lab(h[None])[0]; d = np.minimum(a[..., :1] - w[0], 0); t = self.baard * zacht(0., -.05, d); a[..., :1] += t * d * .45; a[..., 1:] *= 1 - .22 * t; a[..., 1:2] -= .75 * self.oogrand * np.maximum(a[..., 1:2] - w[1] * .8, 0); a[..., :1] += .3 * self.oogrand * np.maximum(w[0] - .06 - a[..., :1], 0) * (1 - self.oog); setattr(self, n, np.maximum(van_lab(a.reshape(-1, 3)).reshape(f.shape), 0).astype(np.float32))
    def meng(self, P, N, k, h, bril=False):
        """De kleur per plek: van voren de foto, opzij en van achteren de kleur van het figuur, bijgestuurd naar die van de foto."""
        a = naar_lab(k); hoofd = P[:, 1] > self.y1 - .46; hoofd &= np.abs(P[:, 0]) < .15; hand = np.abs(P[:, 0]) > .3; huid = zacht(1.0, 1.15, k[:, 0] / np.maximum(k[:, 2], 1e-4)) * zacht(.43, .50, a[:, 0]) * (hoofd | hand); haar = (1 - zacht(.43, .50, a[:, 0])) * (P[:, 1] > self.y1 - .27); uit = naar_lab(kleed(P, k)); Q = self.terug(P); laag = zacht(900, 1010, (self.y1 - Q[:, 1]) * self.G) * hoofd
        for naam, w in (('haar', haar), ('wang', huid * (1 - laag)), ('nek', huid * laag)):
            ma, mb, s = self.les[naam]; d = (a - ma) * s
            if naam != 'haar': d[:, 1] = np.tanh(d[:, 1] / .022) * .022 # rode oren temperen
            uit += w[:, None] * (d + mb - uit)
        uit = van_lab(uit); i = np.nonzero(P[:, 1] > self.y1 - .36)[0]
        if len(i): Q, _, w = self.telt(P[i], N[i]); f = self.pak(self.foto_bril if bril else self.foto, Q) * self.keer; w = w * (1 - haar[i] * zacht(.46, .54, naar_lab(f)[:, 0])); uit[i] += w[:, None] * (f - uit[i]) # waar het figuur haar heeft en de foto huid blijft het haar
        q = naar_lab(uit); q[:, 1:] *= 1 - .5 * haar[:, None]; uit = van_lab(q) # het haar iets koeler: bruin wordt in de lage zon anders rood
        kop = zacht(self.y1 - .46, self.y1 - .36, P[:, 1]); return uit * ((.4 + .15 * kop) + (.6 - .15 * kop) * h)[:, None]
    def bril(self, **o): b = self.bril_vorm; n = lambda k: self.naar(np.array(b[k]) / self.G); return montuur(dict(links=n('links'), rechts=n('rechts'), brug=n('brug'), poten=[n(k)[[0, 2, 3]] for k in ('poot_l', 'poot_r')]), lambda x, y: self.lees(2, x, y), self.zak, **o)


def zet_om(rig, tussen, map_=None, naam='maker'):
    import bpy, modelleer as m
    from PIL import Image
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    from skelet import Geraamte
    from wagens import plek_per_punt, vul_rand
    bpy.ops.wm.read_factory_settings(use_empty=True); s = Geraamte(f'{rig}/{naam}.glb'); g = s.g; p = g.j['meshes'][0]['primitives'][0]; a = p['attributes']; V = g.lees(a['POSITION']) * s.schaal; UV = g.lees(a['TEXCOORD_0']); F = g.lees(p['indices']).reshape(-1, 3).astype(int); wie = [s.namen.index(b) for b in BOT]; NK = BOT.index('Head')
    W = np.zeros((len(V), len(s.namen))); J = g.lees(a['JOINTS_0']).astype(int); w = g.lees(a['WEIGHTS_0']); [np.add.at(W, (np.arange(len(V)), J[:, k]), w[:, k]) for k in range(4)]; hoofd = s.namen.index('Head'); W[:, hoofd] += W[:, s.namen.index('head_end')] + W[:, s.namen.index('headfront')]; W = W[:, wie]; W /= np.maximum(W.sum(1, keepdims=True), 1e-6); rust = s.rust[wie] * s.schaal
    e = Eigen(map_) if map_ else Getekend(); V, F, UV, W = e.vorm(V, F, UV, W); i = g.j['textures'][g.j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]; bron = i.get('source', next(iter(i.get('extensions', {'x': {'source': 0}}).values())).get('source')); huid = lin(np.asarray(Image.open(io.BytesIO(g.plaat(bron))).convert('RGB'), np.float32) / 255)
    zwaar = m.ding('zwaar', V, F); HV, HF = m.los(zwaar); HV, HF = m.schoon(HV, HF); HW = W[cKDTree(V).query(HV)[1]]; zie = m.zichtbaar(HV, HF, laagste=-1, n=120); ZV, ZF = m.schoon(HV, HF[zie]); ZN, _ = m.normaal(ZV, ZF); ZW = HW[cKDTree(HV).query(ZV)[1]]; hol = holte(V, F, W); N0 = m.normaal(HV, HF)[0][cKDTree(HV).query(V)[1]]; e.kleur(V, N0, afkijken(V, F, UV, huid, np.ones(len(V)), V))
    kin = rust[BOT.index('neck')][1] + .031; lod = []; boom, punt, alles = cKDTree(ZV), cKDTree(V), boom_van(V, F)
    for j, d in enumerate(VLAK):
        P, D = m.lichter(met_groot_hoofd(ZV, kin, HOOFD[j]), ZF, d); P = met_groot_hoofd(P, kin, HOOFD[j], True); N, fijn = [m.gladde_normaal(P, D, ZV, ZN, straal=r, eis=.3) for r in ((.02, .035, .07)[j], (.007, .02, .05)[j])]; hoog = P[:, 1] > kin + .02; N[hoog] = fijn[hoog]; Q = np.zeros((len(P), len(BOT)))
        for k, l in enumerate(boom.query_ball_point(P, .022)): l = np.array(l or [boom.query(P[k])[1]]); wg = np.exp(-(np.linalg.norm(ZV[l] - P[k], axis=1) / .012) ** 2) * np.maximum(ZN[l] @ N[k], 0) ** 2 + 1e-9; Q[k] = (ZW[l] * wg[:, None]).sum(0) / wg.sum()
        b = np.argsort(-Q, 1)[:, :3]; x = np.take_along_axis(Q, b, 1); x /= x.sum(1, keepdims=True); x = np.round(x * 255).astype(int); x[:, 0] += 255 - x.sum(1); lod.append((P, D, N, b, x))
    uit = dict(naam=naam, hoog=float(V[:, 1].max()), rust=rust.round(4).tolist()); beeld = {}; top = uit['hoog']
    for t, eerst, hele, dicht in ((T, 0, lod[:1], DICHT[0]), (K, 1, lod[1:], DICHT[1])):
        bak = t * 2; delen = []
        for P, D, N, _, _ in hele: # het lijf, het hoofd en het gezicht; dat laatste gaat platgedrukt het plaatje op, dan blijft het één stuk
            c = P[D].mean(1); n = np.cross(P[D[:, 1]] - P[D[:, 0]], P[D[:, 2]] - P[D[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); kop = c[:, 1] > kin; voor = kop & (n[:, 2] > .22) & (np.hypot(c[:, 0] / .066, (c[:, 1] - top + .145) / .105) < 1) & (c[:, 2] > .02); delen += [(P, D[~kop], N, 1.), (P, D[kop & ~voor], N, dicht), (P * [1, 1, .02], D[voor], np.tile([0, 0, 1.], (len(P), 1)), dicht * 1.12)]
        kaart, info = m.klap_uit(delen, bak, 6 if t == T else 5); print(naam, t, info, [len(d[1]) for d in delen], flush=True); som = np.zeros((bak, bak, 3), np.float32); vol = np.zeros((bak, bak), bool)
        for nr, (d, (vm, ix, uv)) in enumerate(zip(delen, kaart)): P, _, N, _, _ = hele[nr // 3]; q, r = plek_per_punt(bak, uv, ix, P[vm], N[vm]); hier = ~np.isnan(q[..., 0]); vol |= hier; q, r = op_huid(alles, V, F, N0, q[hier].astype(float)); som[hier] = e.meng(q, r, afkijken(V, F, UV, huid, np.ones(len(V)), q), hol[punt.query(q, k=3)[1]].mean(1), bril=t == K and nr > 2)
        kl = vul_rand(srgb(som), vol); af = nd.distance_transform_edt(np.pad(~vol, 1))[1:-1, 1:-1]; r0, c0 = np.unravel_index(af.argmax(), af.shape); rr = max(3, int(af.max() * .6)); print('  goud op', r0, c0, 'ruimte', af.max().round(1)); kl[max(0, r0 - rr):r0 + rr + 1, max(0, c0 - rr):c0 + rr + 1] = srgb(GOUD); beeld[t] = kl.reshape(t, 2, t, 2, 3).mean((1, 3)); uit[f'uv{t}'] = [] # het goud van het montuur krijgt een plekje dat leeg bleef
        for j, (P, D, N, b, x) in enumerate(hele):
            deel = kaart[3 * j:3 * j + 3]; o = np.cumsum([0] + [len(q[0]) for q in deel]); vm, ix, uv = np.concatenate([q[0] for q in deel]), np.concatenate([q[1] + o[i] for i, q in enumerate(deel)]), np.concatenate([q[2] for q in deel])
            if eerst + j < 2: BP, BF, BN = e.bril(n=18, zijden=3, dik=.0015) if t == T else e.bril(n=9, plat=True, dik=.0024); lod[eerst + j] = (np.concatenate([P, BP]), D, np.concatenate([N, BN]), np.concatenate([b, np.tile([NK, 0, 1], (len(BP), 1))]), np.concatenate([x, np.tile([255, 0, 0], (len(BP), 1))])); ix = np.concatenate([ix, BF + len(vm)]); vm = np.concatenate([vm, np.arange(len(BP)) + len(P)]); uv = np.concatenate([uv, np.tile([(c0 + .5) / bak, (r0 + .5) / bak], (len(BP), 1))])
            uit[f'uv{t}'].append((vm.tolist(), ix.tolist(), uv.round(6).tolist())); print('  vorm', eerst + j, len(ix), 'vlakken')
    uit['lod'] = [[P.round(5).tolist(), N.round(4).tolist(), b.tolist(), x.tolist()] for P, _, N, b, x in lod]; json.dump(uit, open(f'{tussen}/{naam}.json', 'w')); np.savez_compressed(f'{tussen}/{naam}.npz', k0=beeld[T], k1=beeld[K]); print(naam, 'klaar', round(uit['hoog'], 2), flush=True)


if __name__ == '__main__': zet_om(*sys.argv[1:4])
