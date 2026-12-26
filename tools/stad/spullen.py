# Maakt van zware modellen (GLB, uit Higgsfield) lichte voorwerpen voor Gouda: kramen, orgel, karren, boten, kersthuisjes, een terrasje, een zwaan, eenden, geparkeerde auto's.
# Elk voorwerp krijgt de maten van wat er stond, zodat je er op dezelfde plek tegenaan vliegt. Per punt komt erbij hoe open het daar ligt: dan is het onder een zeil vanzelf donker.
# python3 tools/stad/spullen.py MAP_MET_GLB TUSSENMAP kaaskraam orgel …      mag tegelijk, elk in een eigen opdracht
# python3 tools/stad/spullen.py MAP_MET_GLB TUSSENMAP pak beide goud pijpaarde autos polder      legt ze in src/beeld/later/spullen-*.txt en .webp; polder (koeien, schapen, reiger, jacht) is van Waddinxveen en komt in src/waddinxveen/beeld/later
import os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__)); LATER = os.path.join(HIER, '../../src/beeld/later'); PERIODE = .45 # strepen op het zeil, in meters
ELDERS = dict(polder=os.path.join(HIER, '../../src/waddinxveen/beeld/later')) # vellen die maar één stad gebruikt


# --- op maat: van een model dat in het midden op de grond staat naar meters. x is breed, -y de voorkant, z omhoog ---
def knik(a, van, naar): # rechte stukken, en voorbij het eind gewoon door
    v, n = np.array(van, float), np.array(naar, float); return np.where(a < v[0], n[0] + (a - v[0]) * (n[1] - n[0]) / (v[1] - v[0]), np.where(a > v[-1], n[-1] + (a - v[-1]) * (n[-1] - n[-2]) / (v[-1] - v[-2]), np.interp(a, v, n)))


def kraam(toonbank, luifel, nok): # toonbank op 1 m, onderkant van het zeil op 1,95 m
    def f(V, N): b, d = np.ptp(V[:, 0]), np.ptp(V[:, 1]); return np.stack([V[:, 0] * 4.5 / b, V[:, 1] * 1.72 / d, knik(V[:, 2], [0, toonbank, luifel, nok], [0, 1., 1.95, 2.62])], 1)
    return f


def recht(b, d, h):
    def f(V, N): return V * [b / np.ptp(V[:, 0]), d / np.ptp(V[:, 1]), h / np.ptp(V[:, 2])]
    return f


def wafelkar(V, N): # langs x, met de parasol boven het stuk waar je hem raakt
    s = 1.46; p = np.clip((V[:, 2] - .72) / .55, 0, 1); q = (V[:, 2] > 1.28)[:, None]; W = np.where(q, V * [.95, .83, 1], V); return np.stack([W[:, 1] * s + .22 + .1 * p * p * (3 - 2 * p), -W[:, 0] * s, V[:, 2] * s], 1)


def sloep(V, N): # de bankjes komen onder wie er al zat; de vloer blijft net boven water
    y = knik(V[:, 1] * 5 / 1.774, [-2.5, -1.5, 0, 1.7, 2.1, 2.5], [-2.5, -.95, 0, 1.45, 1.85, 2.5]); x = V[:, 0] * 1.8 / .736; z = V[:, 2] * 2.7 - .45; s = np.where(abs(x) < .06, 0, np.sign(x)); binnen = (N[:, 2] > .3) | (N[:, 0] * s < -.2); return np.stack([x, y, np.where(binnen, knik(z, [-.2, .3, 1], [.035, .3, 1]), z)], 1)


def tjalk(V, N): return V * [3.9 / .536, 15.5 / 1.845, 7.6] - [0, 0, .92]
def zwaan(V, N): return V * (1.25 / 1.775) - [0, 0, .085]
def eend(V, N): return V * (.6 / np.ptp(V[:, 1])) - [0, 0, .075]


def kerstkraam(V, N): # een steil dak, maar de ster houdt zijn vorm
    z = knik(V[:, 2], [0, .52, 1., 1.69], [0, 1.1, 2.3, 4.55]); ster = (V[:, 1] < -.715) & (abs(V[:, 0]) < .125) & (V[:, 2] > 1.27) & (V[:, 2] < 1.53); m = knik(np.array([1.4]), [0, .52, 1., 1.69], [0, 1.1, 2.3, 4.55])[0]; return np.stack([V[:, 0] * 2.07, V[:, 1] * 3.4 / 1.655 - .04 * ster, np.where(ster, m + (V[:, 2] - 1.4) * 2.07, z)], 1)


# --- de verf: `k` is het plaatje (0..1, zoals op het scherm), `p` waar elk beeldpunt op het model zit. Wat in het spel een eigen kleur krijgt, wordt zuiver paars ---
def tint(k):
    v, l = k.max(-1), k.min(-1); d = np.maximum(v - l, 1e-6); r, g, b = k[..., 0], k[..., 1], k[..., 2]; h = np.where(v == r, ((g - b) / d) % 6, np.where(v == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; return h, d / np.maximum(v, 1e-6), v


def paars(k): # verf is zuiver paars; van alle andere kleuren gaat het beetje paars eraf
    e = np.minimum(k[..., 0], k[..., 2]) - k[..., 1]; r = np.where((e > 0) & (k[..., 0] < k[..., 2]), k[..., 1], k[..., 0]); b = np.where((e > 0) & (k[..., 0] >= k[..., 2]), k[..., 1], k[..., 2]); return np.stack([r, k[..., 1], b], -1)


def zeil(hoek, vanaf=1.88): # nieuwe, scherpe strepen; de plooien blijven
    def f(k, p, n):
        from scipy import ndimage as nd
        h, s, v = tint(k); streep = (abs((h - hoek + 180) % 360 - 180) < 32) & (s > .25); wit = (s < .27) & (v > .5); doek = nd.binary_closing(nd.binary_opening((streep | wit) & (p[..., 2] > vanaf), iterations=1), iterations=3) & (p[..., 2] > vanaf); hout = (h > 14) & (h < 48) & (s > .3) & (v < .78); doek &= ~nd.binary_opening(hout, iterations=2)
        l = np.ones_like(v); l[streep] = v[streep] / np.median(v[streep & doek]); l[~streep] = v[~streep] / np.median(v[wit & doek]); l = np.clip(nd.gaussian_filter(np.where(doek, l, 1), 2.5) / np.maximum(nd.gaussian_filter(doek.astype(float), 2.5) + nd.gaussian_filter((~doek).astype(float), 2.5), 1e-6), .72, 1.1)[..., None]
        kleur = np.cos(p[..., 0] * 2 * np.pi / PERIODE) > 0; return np.where(doek[..., None], np.where(kleur[..., None], np.array([.92, 0, .92]) * l, np.array([.93, .905, .84]) * l), paars(k))
    return f


def romp(k, p, n): # de verf van buiten krijgt de kleur van de boot, van binnen is hij van hout
    h, s, v = tint(k); r = (abs((h - 355 + 180) % 360 - 180) < 14) & (s > .5) & (v > .12); q = (n[..., 0] * np.sign(p[..., 0] + 1e-9) > -.15); l = (v / np.median(v[r]))[..., None]; return np.where((r & q)[..., None], np.array([.92, 0, .92]) * l, np.where(r[..., None], np.array([.47, .27, .13]) * l, paars(k)))



def lak(k, p, n): # het jacht: de magenta romp krijgt zijn eigen kleur, ramen worden donker glas, de rest blijft
    h, s, v = tint(k); r = (abs((h - 332 + 180) % 360 - 180) < 26) & (s > .45) & (v > .12); l = np.clip(v / np.median(v[r]), .55, 1.25)[..., None]; return np.where(r[..., None], np.array([.92, 0, .92]) * l, paars(k))


def bruin(k, p, n): # het vrouwtje: elk veertje donker met een lichte rand, op de kop fijner, en een streep door het oog
    from scipy.spatial import cKDTree
    h, s, v = tint(k); snavel = (h > 22) & (h < 64) & (s > .42) & (v > .4) & (p[..., 1] < -.2); kop = np.clip((p[..., 2] - .135) / .03, 0, 1) * (p[..., 1] < -.08); rng = np.random.default_rng(5); q = p.reshape(-1, 3) * [1, .62, 1]; T = []
    for maas in (.017, .009): d, i = cKDTree(rng.uniform([-.2, -.25, -.12], [.2, .25, .35], (int(.4 * .5 * .47 / maas ** 3), 3))).query(q, k=2); T.append(np.clip((d[:, 0] / d[:, 1] - .5) / .5, 0, 1).reshape(v.shape))
    t = (.12 + .8 * T[0]) * (1 - kop) + (.42 + .4 * T[1]) * kop; streep = kop * np.exp(-((p[..., 2] - (.235 - .25 * (p[..., 1] + .2))) / .008) ** 2) * (abs(p[..., 0]) > .012); kruin = kop * np.clip((p[..., 2] - .262) / .012, 0, 1); t = np.clip(t * (1 - .75 * np.maximum(streep, kruin)) + .25 * np.clip((.03 - p[..., 2]) / .05, 0, 1), 0, 1)[..., None]
    l = np.clip(np.sqrt(v / np.median(v)), .78, 1.18)[..., None]; oog = (v < .1) & (kop > .5) & (abs(p[..., 0]) > .02) & (p[..., 1] < -.17); b = (np.array([.30, .215, .15]) * (1 - t) + np.array([.64, .50, .35]) * t) * l; return np.where(snavel[..., None], np.array([.62, .40, .22]) * (v / np.median(v[snavel]))[..., None], np.where(oog[..., None], k, b))


def parasol(k, p, n):
    d = np.arctan2(p[..., 1], p[..., 0] - .29); boven = p[..., 2] > 1.86; h, s, v = tint(k); doek = boven & ~((h > 8) & (h < 48) & (s > .3)); groen = np.sin(d * 4) > 0; w = (h > 120) & (h < 190) & (s > .3); l = np.where(w, v / np.median(v[w & doek]), v / np.median(v[~w & doek])); l = np.clip(l, .8, 1.06)[..., None]; return np.where(doek[..., None], np.where(groen[..., None], np.array([.10, .34, .25]) * l, np.array([.93, .90, .82]) * l), k)


def wagen(naam): # dezelfde auto's als in Amstelveen. Lak wordt paars, ruiten blauwgroen (de shader maakt er glas van), de velgen blijven, en de kentekens zijn leeg
    def pas(V, N): sys.path.insert(0, os.path.join(HIER, '../amstelveen')); import wagens; return V * (wagens.W[naam]['L'] / np.ptp(V[:, 1]))
    def f(k, p, n):
        import wagens; w = wagens.W[naam]; g, kl, _, _ = wagens.glans(w, k, None, p, n); h, s, v = tint(k); x, y, z = abs(p[..., 0]), p[..., 1], p[..., 2]; wiel = np.zeros(v.shape, bool)
        for a, r in w['assen']: wiel |= (np.hypot(y - a, z - r) < r * 1.04) & (x > .5)
        glas = (g == 1) & (z > w['gordel'] - .06) & (v < .5); lak = (g == .5) & (s < .15) & ~wiel & ~glas; l = np.clip(kl.max(-1) / .81 * 1.22, 0, 1) * .92; uit = np.where(lak[..., None], np.stack([l, l * 0, l], -1), np.where(glas[..., None], np.array([.0, .42, .42]), paars(np.where(wiel[..., None], k * .8, k))))
        for kant, q in zip((-1, 1), w['plaat']):
            if q: d = np.maximum(abs(x - q[0]) - q[2], abs(z - q[1]) - q[3]); hier = (y * kant > w['L'] * .4) & (n[..., 1] * kant > .4); uit = np.where((hier & (d < -.006))[..., None], np.array([.90, .68, .12]), np.where((hier & (d < .004))[..., None], np.array([.10, .10, .10]), uit))
        return uit
    return dict(bron=naam, pas=pas, half=1, vlak=[3600, 900, 240], plaat=[512, 256], laagste=-.12, verf=f, gewicht=lambda C, A: np.where((A[:, 2] < -.5) | (C[:, 2] < .28), .45, 1.))


# half: de andere helft wordt gespiegeld (kant: welke helft de mooiste is). draai: in het spel een kwartslag linksom, zodat een boot langs x ligt. vlak: driehoeken per vorm. plaat: plaatje voor dichtbij, en één voor de rest. gewicht: wat er meer ruimte krijgt. hoek: hoe scherp een rand moet zijn om scherp te blijven. onder: wat daaronder zit zie je nooit. weg: wat er niet hoort (op de bloemenkar stond een plat bordje met zonnebloemen).
W = dict(
    kaaskraam=dict(pas=kraam(.47, .975, 1.42), half=1, vlak=[7000, 2400, 700], plaat=[512, 256], laagste=-.45, verf=zeil(352), gewicht=lambda C, A: np.where(C[:, 2] > 1.9, .7, np.where(C[:, 2] > .97, 1., .75))),
    groentekraam=dict(pas=kraam(.43, .845, 1.213), half=1, vlak=[7000, 2400, 700], plaat=[512, 256], laagste=-.45, verf=zeil(155), gewicht=lambda C, A: np.where(C[:, 2] > 1.9, .7, np.where(C[:, 2] > .8, 1., .7))),
    broodkraam=dict(pas=kraam(.42, .92, 1.304), half=1, vlak=[7000, 2400, 700], plaat=[512, 256], laagste=-.45, verf=zeil(212), gewicht=lambda C, A: np.where(C[:, 2] > 1.9, .7, np.where(C[:, 2] > .97, 1., .75))),
    orgel=dict(pas=recht(2.33, 1.15, 2.25), half=1, kant=-1, vlak=[9000, 2000, 420], plaat=[512, 256], laagste=-.3, gewicht=lambda C, A: np.where((C[:, 1] < -.05) & (A[:, 1] < .3) & (C[:, 2] > .4), 1., .5)),
    bloemenkar=dict(pas=recht(1.10, 2.35, 1.42), weg=lambda C: (abs(C[:, 0]) < .24) & (C[:, 1] > .10) & (C[:, 1] < .28) & (C[:, 2] > 1.2), half=1, vlak=[9000, 2000, 420], plaat=[512, 256], laagste=-.2, hoek=180, gewicht=lambda C, A: np.where(C[:, 2] > .7, 1., .7)),
    wafelkar=dict(pas=wafelkar, half=0, vlak=[7000, 1600, 380], plaat=[512, 256], laagste=-.35, verf=parasol, gewicht=lambda C, A: np.where((C[:, 2] > .9) & (C[:, 2] < 1.7), 1.25, np.where(C[:, 2] > 1.7, .6, .8))),
    tjalk=dict(pas=tjalk, half=1, draai=1, vlak=[9000, 2200, 460], plaat=[1024, 256], laagste=.0, onder=-.14, bodem=False),
    sloep=dict(pas=sloep, half=1, draai=1, binnen=True, vlak=[3200, 900, 220], plaat=[512, 256], laagste=.0, onder=-.12, bodem=False, verf=romp),
    zwaan=dict(pas=zwaan, half=1, vlak=[2200, 420], plaat=[256, 128], laagste=.0, onder=-.05, bodem=False, hoek=180),
    eend=dict(pas=eend, half=1, vlak=[1300, 260], plaat=[192, 64], laagste=.0, onder=-.05, bodem=False, hoek=180),
    eendin=dict(bron='eend', pas=eend, half=1, vlak=[1300, 260], plaat=[192, 64], laagste=.0, onder=-.05, bodem=False, hoek=180, verf=bruin),
    terras=dict(pas=lambda V, N: V * .93, half=1, draai=1, vlak=[4600, 1100, 240], plaat=[512, 256], laagste=-.2, gewicht=lambda C, A: np.where(C[:, 2] > .66, 1.2, 1.)),
    kerstkraam=dict(pas=kerstkraam, half=1, kant=-1, vlak=[9000, 2000, 420], plaat=[768, 256], laagste=-.35, gewicht=lambda C, A: np.where((C[:, 1] < -.95) & (C[:, 2] > .8) & (C[:, 2] < 2.4), 1.15, np.where(C[:, 2] > 2.25, .5, .6))),
    slee=dict(pas=recht(1.34, 2.8, 1.63), half=1, vlak=[8000, 1800, 400], plaat=[512, 256], laagste=-.25),
    koe=dict(pas=lambda V, N: V * 1.29, half=0, vlak=[2600, 700, 170], plaat=[512, 256], laagste=-.1, hoek=180, gewicht=lambda C, A: np.where((C[:, 1] < -.6) | (C[:, 2] < .55), 1.35, 1.)), # koeien, schapen, een reiger en een jacht voor Waddinxveen
    koegraast=dict(pas=lambda V, N: V * 1.26, half=0, vlak=[2600, 700, 170], plaat=[512, 256], laagste=-.1, hoek=180, gewicht=lambda C, A: np.where((C[:, 1] < -.6) | (C[:, 2] < .5), 1.35, 1.)),
    koeligt=dict(pas=lambda V, N: V * 1.3, half=0, vlak=[2300, 640, 160], plaat=[512, 256], laagste=-.1, hoek=180, gewicht=lambda C, A: np.where(C[:, 1] < -.5, 1.35, 1.)),
    schaap=dict(pas=lambda V, N: V * 1.46, half=0, vlak=[1500, 420, 120], plaat=[256, 128], laagste=-.1, hoek=180, gewicht=lambda C, A: np.where(C[:, 1] < -.35, 1.5, 1.)),
    reiger=dict(pas=lambda V, N: V * (.98 / np.ptp(V[:, 2])), half=0, vlak=[1400, 320], plaat=[256, 128], laagste=-.1, hoek=180, gewicht=lambda C, A: np.where((C[:, 2] > .6) | (C[:, 2] < .35), 1.5, 1.)),
    jacht=dict(pas=lambda V, N: np.stack([-V[:, 1], V[:, 0], V[:, 2]], 1) * 5.75 - [0, 0, 1.02], half=1, draai=1, vlak=[8000, 2200, 480], plaat=[512, 256], laagste=.0, onder=-.12, bodem=False, verf=lak),
    stadsauto=wagen('stad'), hatchback=wagen('hatch'), stationwagen=wagen('station'), bestelbus=wagen('bus1'),
)
AUTOS = ['stadsauto', 'hatchback', 'stationwagen', 'bestelbus']
# Waar elk plaatje op het blad ligt: (model, 0 voor dichtbij of 1 voor de rest) -> x, y.
BLAD = dict(
    beide=((1536, 1280), {('tjalk', 0): (0, 0), ('sloep', 0): (1024, 0), ('terras', 0): (1024, 512), ('zwaan', 0): (0, 1024), ('tjalk', 1): (256, 1024), ('sloep', 1): (512, 1024), ('terras', 1): (768, 1024), ('zwaan', 1): (1024, 1024), ('eend', 0): (1152, 1024), ('eendin', 0): (1344, 1024), ('eend', 1): (1024, 1152), ('eendin', 1): (1088, 1152)}),
    goud=((2048, 1024), {('orgel', 0): (0, 0), ('kaaskraam', 0): (512, 0), ('groentekraam', 0): (1024, 0), ('broodkraam', 0): (1536, 0), ('bloemenkar', 0): (0, 512), ('wafelkar', 0): (512, 512), **{(n, 1): (1024 + i % 4 * 256, 512 + i // 4 * 256) for i, n in enumerate(['orgel', 'kaaskraam', 'groentekraam', 'broodkraam', 'bloemenkar', 'wafelkar'])}}),
    pijpaarde=((1280, 768), {('kerstkraam', 0): (0, 0), ('slee', 0): (768, 0), ('kerstkraam', 1): (768, 512), ('slee', 1): (1024, 512)}),
    polder=((1536, 1024), {('koe', 0): (0, 0), ('koegraast', 0): (512, 0), ('koeligt', 0): (1024, 0), ('jacht', 0): (0, 512), ('schaap', 0): (512, 512), ('reiger', 0): (512, 768), ('koe', 1): (768, 512), ('koegraast', 1): (1024, 512), ('koeligt', 1): (1280, 512), ('jacht', 1): (768, 768), ('schaap', 1): (1024, 768), ('reiger', 1): (1152, 768)}),
    autos=((1024, 1280), {**{(n, 0): (i % 2 * 512, i // 2 * 512) for i, n in enumerate(AUTOS)}, **{(n, 1): (i * 256, 1024) for i, n in enumerate(AUTOS)}}),
)


def scherp(P, D, hoek):
    """Verdubbelt punten op een scherpe rand, zodat elk vlak daar zijn eigen kant op blijft wijzen."""
    a = np.cross(P[D[:, 1]] - P[D[:, 0]], P[D[:, 2]] - P[D[:, 0]]); a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-12); baas = list(range(len(D) * 3)); rand = {}
    def top(i):
        while baas[i] != i: baas[i] = baas[baas[i]]; i = baas[i]
        return i
    for f, d in enumerate(D):
        for k in range(3): p, q = int(d[k]), int(d[(k + 1) % 3]); rand.setdefault((min(p, q), max(p, q)), []).append((f, k if p < q else (k + 1) % 3, (k + 1) % 3 if p < q else k))
    eis = np.cos(np.radians(hoek))
    for l in rand.values():
        for i in range(1, len(l)):
            if a[l[0][0]] @ a[l[i][0]] >= eis: baas[top(l[0][0] * 3 + l[0][1])] = top(l[i][0] * 3 + l[i][1]); baas[top(l[0][0] * 3 + l[0][2])] = top(l[i][0] * 3 + l[i][2])
    t = np.array([top(i) for i in range(len(D) * 3)]); u, ix = np.unique(np.stack([D.ravel(), t], 1), axis=0, return_inverse=True); return P[u[:, 0]], ix.reshape(-1, 3)


def klap(delen, maat, rand=3):
    """Klapt de delen uit op één plaatje, zo groot als het nog net past. `delen`: (punten, driehoeken, normalen, hoe groot het op het plaatje mag)."""
    import xatlas
    def past(druk):
        a = xatlas.Atlas(); [a.add_mesh((V * s).astype(np.float32), F.astype(np.uint32), N.astype(np.float32)) for V, F, N, s in delen]; c = xatlas.ChartOptions(); c.normal_deviation_weight = 1.; c.max_cost = 4.; c.max_iterations = 2; c.straightness_weight = 6.; c.normal_seam_weight = 1.
        p = xatlas.PackOptions(); p.resolution = maat; p.padding = rand; p.bilinear = True; p.rotate_charts = True; p.rotate_charts_to_axis = True; p.bruteForce = False; p.texels_per_unit = druk; a.generate(c, p); return a if a.atlas_count == 1 and a.width <= maat and a.height <= maat else None
    lo, hi, best = 8., 900., None
    for _ in range(11):
        m = (lo * hi) ** .5; a = past(m)
        if a: lo, best = m, a
        else: hi = m
    return [(best[i][0].astype(int), best[i][1].astype(int), best[i][2] * [best.width / maat, best.height / maat]) for i in range(len(delen))], dict(eilanden=best.chart_count, per_meter=round(lo, 1))


def plekken(P, D, uv, t):
    """Per beeldpunt van het plaatje: waar het op het model zit."""
    uit = np.zeros((t, t, 3)); q = uv * t - .5
    for a, b, c in D:
        A, B, C = q[a], q[b], q[c]; lo = np.maximum(np.floor(np.minimum(np.minimum(A, B), C)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(A, B), C)).astype(int) + 2, t); d = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])
        if abs(d) < 1e-9 or (hi <= lo).any(): continue
        y, x = np.mgrid[lo[1]:hi[1], lo[0]:hi[0]]; u = ((x - A[0]) * (C[1] - A[1]) - (y - A[1]) * (C[0] - A[0])) / d; v = ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) / d; r = 1.2 / np.sqrt(abs(d)); k = (u > -r) & (v > -r) & (u + v < 1 + r); uit[y[k], x[k]] = P[a] + u[k][:, None] * (P[b] - P[a]) + v[k][:, None] * (P[c] - P[a])
    return uit


def openheid(boom, P, N, grond, n=56, ver=3.):
    """Hoeveel licht er van buiten bij een punt kan komen (1 = alles), en van welke kant het meeste."""
    from mathutils import Vector
    k = np.arange(n) + .5; z = np.sqrt(1 - k / n); a = k * 2.399963; r = np.sqrt(k / n); S = np.stack([r * np.cos(a), r * np.sin(a), z], 1); uit = np.zeros((len(P), 4), np.float32)
    for i, (p, m) in enumerate(zip(P, N)):
        h = np.array([0, 0, 1.]) if abs(m[2]) < .9 else np.array([1., 0, 0]); x = np.cross(h, m); x /= np.linalg.norm(x); y = np.cross(m, x); R = S @ np.stack([x, y, m]); o = p + m * .012; w = np.ones(n)
        for j in range(n):
            t = boom.ray_cast(Vector(o), Vector(R[j]), ver)[3]
            if t is not None: w[j] = min(1., (t / ver) ** 2)
            elif grond and R[j, 2] < -.02 and -o[2] / R[j, 2] < ver: q = o - R[j] * o[2] / R[j, 2]; w[j] = .3 if boom.ray_cast(Vector((q[0], q[1], .01)), Vector((0, 0, 1)), 2.5)[0] is not None else 1. # grond onder het ding zelf ligt in de schaduw
        b = (R * w[:, None]).sum(0); l = np.linalg.norm(b); uit[i] = [w.mean(), *(b / l if l > 1e-6 else m)]
    return uit


def per_punt(boom, P, N, D, grond):
    """De openheid op de punten, zo gekozen dat hij over elk vlak zo goed mogelijk klopt: gemeten op plekken in de vlakken, niet op de punten zelf."""
    from scipy.sparse import coo_matrix, diags
    from scipy.sparse.linalg import spsolve
    _, eerst, terug = np.unique(np.concatenate([(P * 500).round(), (N * 8).round()], 1), axis=0, return_index=True, return_inverse=True); terug = terug.ravel(); n = len(eerst); T = terug[D]; a = np.linalg.norm(np.cross(P[D[:, 1]] - P[D[:, 0]], P[D[:, 2]] - P[D[:, 0]]), axis=1) / 2
    drie = lambda q: [np.roll([q, (1 - q) / 2, (1 - q) / 2], i) for i in range(3)]; B, vlak, w = [], [], []
    for lo, hi, b in ((0, .0012, [[1 / 3] * 3]), (.0012, .015, drie(.66)), (.015, 9, drie(.8) + drie(.1) + drie(1 / 3)[:1])): f = np.where((a >= lo) & (a < hi))[0]; b = np.array(b); B.append(np.tile(b, (len(f), 1))); vlak.append(np.repeat(f, len(b))); w.append(np.repeat(a[f] / len(b), len(b)))
    B, vlak, w = np.concatenate(B), np.concatenate(vlak), np.concatenate(w); M = (N[D[vlak]] * B[..., None]).sum(1); M /= np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-9); o = openheid(boom, (P[D[vlak]] * B[..., None]).sum(1), M, grond)
    A = coo_matrix((B.ravel(), (np.repeat(np.arange(len(B)), 3), T[vlak].ravel())), (len(B), n)).tocsr(); W = diags(w); i, j = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]).T; k = np.tile(a, 3); L = coo_matrix((k, (i, j)), (n, n)); L = L + L.T; L = diags(np.asarray(L.sum(1)).ravel()) - L
    x = spsolve((A.T @ W @ A + .02 * L + 1e-9 * diags(np.ones(n))).tocsc(), A.T @ W @ o); x[:, 0] = np.clip(x[:, 0], 0, 1); x[:, 1:] /= np.maximum(np.linalg.norm(x[:, 1:], axis=1, keepdims=True), 1e-6); return x[terug].astype(np.float32)


def afgekeken(P, N, P0, N0, O0, straal):
    """De openheid voor een grove vorm: overgenomen van de punten van de fijne die daar liggen en dezelfde kant op wijzen."""
    from scipy.spatial import cKDTree
    d, i = cKDTree(P0).query(P, k=24); w = np.exp(-(d / straal) ** 2) * np.maximum((N0[i] * N[:, None]).sum(-1), .02) ** 2 + 1e-9; o = (O0[i] * w[..., None]).sum(1) / w.sum(1, keepdims=True); o[:, 1:] /= np.maximum(np.linalg.norm(o[:, 1:], axis=1, keepdims=True), 1e-6); return o


def grof(m, V, F, maas):
    """Voor veraf: alles wat dicht bij elkaar ligt groeit aan elkaar tot één dichte huid. Die laat zich veel verder vereenvoudigen dan honderd losse kaasjes."""
    import bpy
    o = m.ding('grof', V, F); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = maas * .8; d.offset = 0; d.use_even_offset = False; d.use_rim = True; bpy.ops.object.modifier_apply(modifier='d'); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = maas; r.adaptivity = 0; bpy.ops.object.modifier_apply(modifier='r'); V, F = m.los(o, 1e-5); bpy.data.objects.remove(o); return V, F


def dicht(V, F, weg):
    """Sluit het gat dat overblijft waar iets weggehaald is: elke open rand krijgt een punt in het midden."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); _, i, n = np.unique(np.sort(E, 1), axis=0, return_index=True, return_counts=True); E = E[i[n == 1]]; M = V[E].mean(1); E = E[np.any([weg(M + q) for q in np.array(np.meshgrid(*[[-.02, 0, .02]] * 3)).reshape(3, -1).T], 0)]
    _, groep = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V), len(V))), False); g = groep[E[:, 0]]; V, F = [V], [F]; n = len(V[0])
    for q in np.unique(g):
        e = E[g == q]
        if len(e) > 2: V.append(V[0][np.unique(e)].mean(0, keepdims=True)); F.append(np.stack([e[:, 1], e[:, 0], np.full(len(e), n)], 1)); n += 1
    print('dichtgemaakt', len(V) - 1, 'gaten,', sum(len(f) for f in F[1:]), 'vlakken', flush=True); return np.concatenate(V), np.concatenate(F)


def maak(glb, tussen, naam):
    sys.path.insert(0, os.path.join(HIER, '../amstelveen')); import modelleer as m
    from mathutils.bvhtree import BVHTree
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    w = W[naam]; h = 1 + w['half']; o = m.lees(f"{glb}/{w.get('bron', naam)}.glb"); V = m.punten(o); lo, hi = V.min(0), V.max(0); V = V - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]
    if w.get('kant') == -1: V[:, 0] *= -1; o.data.flip_normals()
    m.zet_punten(o, V); T = np.empty(len(V) * 3); o.data.vertices.foreach_get('normal', T); m.zet_punten(o, w['pas'](V, T.reshape(-1, 3)))
    if 'weg' in w: import bmesh; b = bmesh.new(); b.from_mesh(o.data); C = np.array([f.calc_center_median() for f in b.faces]); bmesh.ops.delete(b, geom=[f for f, q in zip(b.faces, w['weg'](C)) if q], context='FACES'); b.to_mesh(o.data); b.free()
    plek, kleuren = m.kleur_per_plek(o); boompje = cKDTree(plek); V, F = m.los(o, 1.5e-4); V, F = dicht(V, F, w['weg']) if 'weg' in w else (V, F); boven = lambda V, F: F[V[F][:, :, 2].max(1) > w.get('onder', -9)]
    zie = m.zichtbaar(V, F, laagste=w['laagste'], n=60); achter = m.zichtbaar(V, F[:, ::-1], laagste=max(w['laagste'], -.1), n=60) & ~zie; HV, HF = m.schoon(V, boven(V, F[zie])); print(naam, 'van achteren te zien:', achter.sum(), flush=True)
    if w.get('binnen'): MV, MF = m.schoon(V, boven(V, F[achter | zie][:, ::-1])); binnen = m.zichtbaar(MV, MF, laagste=.0, n=60); MV, MF = m.schoon(MV, MF[binnen]); MN, _ = m.normaal(MV, MF); HV, HF = np.concatenate([HV, MV + MN * .012]), np.concatenate([HF, MF + len(HV)]) # een romp van één laag heeft ook een binnenkant nodig
    HN, _ = m.normaal(HV, HF); maat = float(np.ptp(HV, axis=0).max()); B, G = m.halveer(HV, HF, 2e-3) if w['half'] else (HV, HF); boom = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(map(int, f)) for f in F]); uit, delen = {}, []
    for k, n in enumerate(w['vlak']):
        if k: maas = maat * (.009 if k == 1 else .018); B, G = grof(m, V, F, maas); B, G = m.schoon(B, boven(B, G)); B, G = m.schoon(B, G[m.zichtbaar(B, G, laagste=w['laagste'], n=24)]); B, G = m.halveer(B, G, 2e-3) if w['half'] else (B, G)
        P, D = m.lichter(B, G, n // h, midden=bool(w['half'])); P, D = scherp(P, D, w.get('hoek', 44)); N = m.gladde_normaal(P, D, HV, HN, straal=maat * (.006 if k == 0 else .015), eis=.72)
        if w['half']: nul = (P[:, 0] < 1e-4) & (abs(N[:, 0]) < .6); N[nul, 0] = 0; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        A = np.cross(P[D[:, 1]] - P[D[:, 0]], P[D[:, 2]] - P[D[:, 0]]); A /= np.maximum(np.linalg.norm(A, axis=1, keepdims=True), 1e-12); g = w['gewicht'](P[D].mean(1), A) if 'gewicht' in w else np.ones(len(D)); delen += [(k, (P, D[g == q], N, float(q))) for q in np.unique(g)]
    for j, t in enumerate(w['plaat']):
        welk = [(k, d) for k, d in delen if (k > 0) == (j > 0)]; bak = t * 2; kaart, info = klap([d for _, d in welk], bak); vormen = {}; som = 0
        for (k, (P, D, N, _)), (vm, ix, uv) in zip(welk, kaart): q = vormen.setdefault(k, ([], [], [], [], [0])); q[0].append(P[vm]); q[1].append(N[vm]); q[2].append(uv); q[3].append(ix + q[4][0]); q[4][0] += len(vm)
        alle = [], [], [], []
        for k, q in vormen.items():
            P, N, U, I = (np.concatenate(x) for x in q[:4]); O = afgekeken(P, N, uit['P0'], uit['N0'], uit['O0'], maat * .02) if k else per_punt(boom, P, N, I, w.get('bodem', True))
            for c, x in zip('PNUIO', (P, N, U, I, O)): uit[f'{c}{k}'] = x
            alle[0].append(P); alle[1].append(U); alle[2].append(I + som); alle[3].append(N); som += len(P); print(naam, k, 'driehoeken', len(I), 'punten', len(P), 'open', O[:, 0].mean().round(2), flush=True)
        P, U, I, N = (np.concatenate(x) for x in alle); ver, uit_ = maat * np.array([.005, .004] if j == 0 else [.03, .015]); a, ruim = (m.trek_over(o, P, I, U, bak, 'kleur', ver=ver * f, uit=uit_ * f, rand=0) for f in (1, 4)); c = a[..., :3]; mis = c.max(-1) <= 1e-4; c[mis] = ruim[..., :3][mis]; q = plekken(P, I, U, bak); er = (q != 0).any(-1); mis = er & (c.max(-1) <= 1e-4) # wat de eerste keer niets raakt, kijkt verder; wat dan nog mist, neemt de kleur van wat het dichtst bij ligt
        if mis.any(): c[mis] = kleuren[boompje.query(q[mis], k=3)[1]].mean(1)
        vul = tuple(nd.distance_transform_edt(~er, return_distances=False, return_indices=True)); c = c[vul]
        if 'verf' in w: c = np.clip(w['verf'](c, q[vul], plekken(N, I, U, bak)[vul]), 0, 1)[vul]
        uit[f'plaat{j}'] = c.reshape(t, 2, t, 2, 3).mean((1, 3)).astype(np.float32); print(naam, 'plaat', t, info, 'gemist', round(float(mis.sum() / er.sum()), 3), flush=True)
    np.savez_compressed(f'{tussen}/{naam}.npz', **uit)


def pak(tussen, blad):
    sys.path.insert(0, os.path.join(HIER, '../amstelveen')); import inpakken as p
    (B, H), waar = BLAD[blad]; vel = np.zeros((H, B, 3), np.float32); kop, delen = [], []; wissel, teken = [0, 2, 1], [1, 1, -1]
    for naam in dict.fromkeys(n for n, _ in waar):
        w, z = W[naam], np.load(f'{tussen}/{naam}.npz'); lod = []
        for k in range(len(w['vlak'])):
            j = min(k, 1); x, y = waar[naam, j]; t = w['plaat'][j]; P, N, U, I, O = (z[f'{c}{k}'] for c in 'PNUIO'); volg, m, b = volgorde(p, P[:, wissel] * teken, N[:, wissel] * teken, (U * t + [x, y]) / [B, H], I); lod.append(m); open_ = O[volg]; q = p.achthoek(open_[:, 1:][:, wissel] * teken); delen.append(b + p.een(np.round(np.round(open_[:, 0] * 63) / 63 * 255).astype(int)) + b''.join(p.een(np.round(np.round(q[:, i] / 255 * 32) / 32 * 255).astype(int)) for i in (0, 1))) # in grovere stappen: dat zie je niet, en het scheelt een zesde
        for j, t in enumerate(w['plaat']): x, y = waar[naam, j]; vel[y:y + t, x:x + t] = z[f'plaat{j}']
        kop.append(dict(naam=naam, half=w['half'], draai=w.get('draai', 0), lod=lod))
    uit = ELDERS.get(blad, LATER); p.schrijf(f'spullen-{blad}', kop, delen, uit); p.plaatje(f'spullen-{blad}', vel, 84, uit)


def volgorde(p, V, N, UV, F):
    """inpakken.vorm zet de punten op volgorde van gebruik; hier willen we die volgorde ook weten."""
    G = p.buren(F, len(V)); _, eerst = np.unique(G.ravel(), return_index=True); orde = G.ravel()[np.sort(eerst)]; m, b = p.vorm(V, N, UV, F); assert m[0] == len(orde); return orde, m, b


if __name__ == '__main__':
    glb, tussen, *namen = sys.argv[1:]; os.makedirs(tussen, exist_ok=True)
    if namen[0] == 'pak': [pak(tussen, b) for b in namen[1:]]
    else: [maak(glb, tussen, n) for n in namen]
