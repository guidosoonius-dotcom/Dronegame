# Legt de lichte modellen in één tekstbestand (ingepakt, voor het net) en hun plaatjes in één webp. src/beeld/vormen.ts pakt ze weer uit.
import base64, json, os, struct, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/amstelveen/beeld/data') # niet bij de stad: dit komt pas binnen als het menu er al staat
FIJN = 4095 # zoveel stapjes over de hele lengte


def zigzag(a): d = np.diff(np.concatenate([[0], a.astype(np.int64)])); return np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint32)
def twee(a): z = zigzag(a); assert z.max(initial=0) < 65536; return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
def een(a): d = np.diff(np.concatenate([[0], a.astype(np.int64)])); return (d & 255).astype(np.uint8).tobytes()


def achthoek(n):
    """Een richting in twee getallen."""
    n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); u, v = n[:, 0], n[:, 1]; w = n[:, 2] < 0; a, b = np.where(w, (1 - abs(v)) * np.where(u >= 0, 1, -1), u), np.where(w, (1 - abs(u)) * np.where(v >= 0, 1, -1), v); return np.round((np.stack([a, b], 1) * .5 + .5) * 255).astype(int)


def buren(F, n):
    """Zet driehoeken die punten delen achter elkaar: dat pakt beter in, en de grafische chip hoeft minder punten dubbel uit te rekenen (naar Tom Forsyth)."""
    van = [[] for _ in range(n)]; [van[v].append(i) for i, f in enumerate(F) for v in f]; over = [len(v) for v in van]; plek = {}; klaar = np.zeros(len(F), bool); uit = []; MAX = 24
    def punt(v): p = plek.get(v, -1); return -1. if not over[v] else (0. if p < 0 else .75 if p < 3 else (1 - (p - 3) / (MAX - 3)) ** 1.5) + 2 * over[v] ** -.5
    rij, start = [], 0
    while len(uit) < len(F):
        kies = {t for v in rij for t in van[v] if not klaar[t]}
        if kies: t = max(kies, key=lambda t: (sum(punt(v) for v in F[t]), -t))
        else:
            while klaar[start]: start += 1
            t = start
        klaar[t] = True; uit.append(t); f = [int(v) for v in F[t]]
        for v in f: over[v] -= 1
        rij = f + [v for v in rij if v not in f]; [plek.pop(v, None) for v in rij[MAX:]]; rij = rij[:MAX]; plek.update({v: i for i, v in enumerate(rij)})
    return F[uit]


def hoog_water(ix):
    """Hoekpunten geteld vanaf het hoogste nummer tot nu toe: een nieuw punt is 0, een buurman een klein getal."""
    uit, top = [], 0
    for v in ix: uit.append(top - v); top += v == top
    a = np.array(uit); assert a.min() >= 0 and a.max() < 65536; return (a & 255).astype(np.uint8).tobytes() + (a >> 8).astype(np.uint8).tobytes()


def voorspel(F, n):
    """Waar een nieuw punt waarschijnlijk ligt, gerekend vanuit de driehoek ernaast. Per punt: a + b - c, het midden van a en b, of gewoon a."""
    rand, uit, top = {}, np.zeros((n, 4), int), 0
    for f in F.tolist():
        for k in range(3):
            if f[k] != top: continue
            weet = [v for v in (f[(k + 1) % 3], f[(k + 2) % 3]) if v < top]
            if len(weet) == 2: c = rand.get((min(weet), max(weet))); uit[top] = (*weet, c, 0) if c is not None else (*weet, 0, 1)
            else: v = weet[0] if weet else max(top - 1, 0); uit[top] = (v, v, v, 0 if top else 2)
            top += 1
        for k in range(3): p, q = f[(k + 1) % 3], f[(k + 2) % 3]; rand[(min(p, q), max(p, q))] = f[k]
    return uit


def rest(q, voor):
    """Alleen wat de voorspelling ernaast zit."""
    a, b, c, m = voor.T; p = np.where(m == 0, q[a] + q[b] - q[c], np.where(m == 1, (q[a] + q[b]) >> 1, 0)); d = q - p; z = np.where(d >= 0, d * 2, -d * 2 - 1); assert z.max() < 65536; return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def vorm(V, N, UV, F, botten=None):
    """Punten op volgorde van gebruik; dan zijn de verschillen klein en pakt het goed in. Met `botten` (nummer en gewicht) gaan alleen de twee sterkste mee, en rekent het spel zelf uit waar een punt naartoe wijst. Terug: maten en de bytes."""
    F = buren(F, len(V)); _, eerst = np.unique(F.ravel(), return_index=True); orde = F.ravel()[np.sort(eerst)]; nieuw = np.full(len(V), -1); nieuw[orde] = np.arange(len(orde)); F = nieuw[F]; V, N, UV = V[orde], N[orde], UV[orde]
    lo = V.min(0); s = float((V.max(0) - lo).max()); q = np.round((V - lo) / s * FIJN).astype(int); u = np.round(np.clip(UV, 0, 1) * FIJN).astype(int); voor = voorspel(F, len(V)); uit = hoog_water(F.ravel().tolist()) + b''.join(rest(q[:, i], voor) for i in range(3)) + rest(u[:, 0], voor) + rest(u[:, 1], voor)
    if botten is None: o = achthoek(N); uit += een(o[:, 0]) + een(o[:, 1])
    else: b, w = botten[0][orde][:, :2], botten[1][orde][:, :2].astype(float); w /= np.maximum(w.sum(1, keepdims=True), 1); b = np.where(w < .02, b[:, :1], b); om = b[:, 0] > b[:, 1]; b = np.where(om[:, None], b[:, ::-1], b); w = np.where(om, w[:, 1], w[:, 0]); uit += een(b[:, 0]) + een(b[:, 1]) + een(np.round(w * 255).astype(int))
    return [len(V), F.size, *lo.round(4).tolist(), round(s, 4)], uit


def schrijf(naam, kop, delen, waar=DATA):
    k = json.dumps(kop, separators=(',', ':')).encode(); rauw = struct.pack('<I', len(k)) + k + b''.join(delen); z = zlib.compressobj(9, zlib.DEFLATED, -15, 9); t = base64.b64encode(z.compress(rauw) + z.flush()); open(f'{waar}/{naam}.txt', 'wb').write(t); print(f'{naam}.txt', len(rauw), '->', len(t))


def plaatje(naam, v, q, waar=DATA):
    p = f'{waar}/{naam}.webp'; Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=q, method=6); print(f'{naam}.webp', v.shape[1::-1], os.path.getsize(p))


# --- voertuigen ---
VOLGORDE = ['suv', 'sedan', 'station', 'stad', 'hatch', 'bus1', 'ambulance', 'trekker', 'lijnbus', 'oplegger']
VELGEN = [('suv', 0), ('sedan', 0), ('station', 0), ('stad', 0), ('hatch', 0), ('bus1', 0), ('ambulance', 0), ('trekker', 0), ('trekker', 1), ('lijnbus', 0), ('oplegger', 1)]
def velg(naam, a): return VELGEN.index((naam, a)) if (naam, a) in VELGEN else next(i for i, v in enumerate(VELGEN) if v[0] == naam)
# Kentekens met klinkers worden in Nederland niet uitgegeven: deze zijn dus van niemand. De eerste acht zijn grapjes, de rest valt niet op.
PLATEN = ['TA-KE-01', 'KP-MG-87', 'BA-LA-NS', 'DR-ON-E1', 'WI-NS-T1', 'BO-EK-24', 'RA-KE-L1', 'AC-CU-00', 'OI-48-EU', 'AE-31-OX', 'UO-07-IE', 'EA-92-UI', 'IO-65-AU', 'EU-14-OA', 'AI-83-EO', 'OU-59-IA']
VET = '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'


def tekst(w, h, s, kleur, achter, maat, blauw=False, vast=False):
    k = 4; i = Image.new('RGB', (w * k, h * k), achter); d = ImageDraw.Draw(i); x0 = 0
    if blauw: x0 = 13; d.rectangle([0, 0, 13 * k, h * k], fill=(16, 52, 150)); d.text((6.5 * k, h * k * .72), 'NL', font=ImageFont.truetype(VET, 7 * k), fill=(240, 240, 240), anchor='mm')
    if vast: # elke letter op een vaste plek: dan kan het spel stukken van kentekens door elkaar husselen
        for i_, c in enumerate(s): d.text(((x0 + 1.5 + (i_ + .5) * (w - x0 - 4) / len(s)) * k, h * k * .53), c, font=ImageFont.truetype(VET, (maat - 2) * k), fill=kleur, anchor='mm')
    else: d.text(((x0 + w) / 2 * k, h * k * .53), s, font=ImageFont.truetype(VET, maat * k), fill=kleur, anchor='mm')
    return np.asarray(i.resize((w, h), Image.LANCZOS), np.float32) / 255



def mensen(rig, tussen, namen=None, klips=None, los=None, waar=DATA, q=84, meer={}, verf=None):
    """Alle mensen in drie vormen, hun plaatjes, en de bewegingen die ze delen: per gewricht vier getallen per beeld, en waar de heup zit. `los`: wat ze in hun handen hebben (plaatje van 256, en per ding naam, wie, tot waar je het ziet en de vorm). `meer`: wat er per figuur nog in de kop komt. `verf`: werkt het kleurplaatje van een figuur nog bij."""
    from mensen import NAMEN, kleding
    from bewegingen import alle
    namen = namen or NAMEN; klips = klips or [(*k, None) for k in alle(rig)]; T, K = 512, 256; n = len(namen); lagen = n + -(-(n + bool(los)) // 4); cel = lagen + -(-lagen // 4); blad = np.zeros((-(-cel // 4) * T, T * 4, 3), np.float32); kop, delen = [], []; half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).mean((1, 3))
    def leg(c, a, x=0, y=0): r, k = divmod(c, 4); blad[r * T + y:r * T + y + a.shape[0], k * T + x:k * T + x + a.shape[1]] = a if a.ndim == 3 else a[..., None]
    def masker(laag, a, x=0, y=0): q = laag % 4; leg(lagen + laag // 4, a, q % 2 * K + x, q // 2 * K + y)
    for i, naam in enumerate(namen):
        z = np.load(f'{tussen}/{naam}.npz'); w = json.load(open(f'{tussen}/{naam}.json')); l, vx, vy = n + i // 4, i % 2, i % 4 // 2; g0, stof = kleding(w, z['k0'], [0]); g1, _ = kleding(w, z['k1'], [1, 2]); k0, k1 = [verf(w, z[k], v) if verf else z[k] for k, v in (('k0', [0]), ('k1', [1, 2]))]; leg(i, k0); masker(i, half(g0)); leg(l, k1, vx * K, vy * K); masker(l, half(g1), vx * K // 2, vy * K // 2); lod = []
        for j, (P, N, b, x) in enumerate(w['lod']):
            vm, ix, uv = (w['uv512'] + w['uv256'])[j]; uv = np.array(uv) if j == 0 else np.array(uv) * .5 + [vx * .5, vy * .5]; m, d = vorm(np.array(P)[vm], np.array(N)[vm], uv, np.array(ix), (np.array(b)[vm], np.array(x)[vm])); lod.append([i if j == 0 else l, *m]); delen.append(d)
        kop.append(dict(naam=naam, hoog=round(w['hoog'], 3), rust=[[round(q, 4) for q in r] for r in w['rust']], stof=stof, lod=lod) | meer.get(naam, {}))
    dans, bij = [], []
    for naam, r, h, duur, gang, hoog, voet, *extra in klips: r = np.round(r * 4000).astype(int); h = np.round(h * 4000).astype(int); dans.append(dict(naam=naam, n=len(r), duur=round(float(duur), 3), gang=round(float(gang), 3), heup=round(float(hoog), 4)) | (dict(voet=voet) if voet else {}) | (extra[0] if extra else {})); delen.append(b''.join(twee(r[:, j, c]) for j in range(r.shape[1]) for c in range(4)) + b''.join(twee(h[:, c]) for c in range(3)))
    if los:
        l, vx, vy = n + n // 4, n % 2, n % 4 // 2; leg(l, los[0], vx * K, vy * K)
        for naam, wie, ver, (V, F, U, B, W) in los[1]: m, d = vorm(V, V * 0, U * .5 + [vx * .5, vy * .5], F, (B, W)); bij.append(dict(naam=naam, wie=wie, ver=ver, vorm=[l, *m])); delen.append(d)
    schrijf('mensen', dict(wie=kop, klips=dans, lagen=lagen) | (dict(los=bij) if los else {}), delen, waar); plaatje('mensen', blad, q, waar)


def wagens(tussen):
    T, K = 512, 256; blad = np.zeros((T * 4 + K, T * 4, 3), np.float32); kop, delen = [], []
    def kleur(laag, a, x=0, y=0): r, c = divmod(laag, 4); blad[r * T + y:r * T + y + a.shape[0], c * T + x:c * T + x + a.shape[1]] = a if a.ndim == 3 else a[..., None]
    def masker(laag, a, x=0, y=0): X, Y = (T * 2 + laag % 4 * K, T * 3 + laag // 4 * K) if laag < 8 else ((laag - 8) * K, T * 4); blad[Y + y:Y + y + a.shape[0], X + x:X + x + a.shape[1]] = a[..., None]
    half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, *a.shape[2:]).mean((1, 3)); n = len(VOLGORDE); los = n; ver = n + 1
    for i, naam in enumerate(VOLGORDE):
        z = np.load(f'{tussen}/{naam}.npz'); w = json.load(open(f'{tussen}/{naam}.json')); kleur(i, z['k0']); masker(i, half(z['g0'])); l, vx, vy = ver + i // 4, i % 2, i % 4 // 2; kleur(l, z['k1'], vx * K, vy * K); masker(l, half(z['g1']), vx * K // 2, vy * K // 2); lod = []
        for j, (P, N) in enumerate(w['lod']):
            vm, ix, uv = (w['uv512'] + w['uv256'])[j]; P, N, uv = np.array(P)[vm], np.array(N)[vm], np.array(uv)
            if j: uv = uv * .5 + [vx * .5, vy * .5]
            wissel = [0, 2, 1]; teken = [1, 1, -1]; m, b = vorm(P[:, wissel] * teken, N[:, wissel] * teken, uv, np.array(ix)); lod.append([i if j == 0 else l, *m]); delen.append(b) # van Blender (z omhoog, neus naar -y) naar het spel (y omhoog, neus naar +z)
        kop.append(dict(naam=naam, half=w['half'], assen=[[round(-y, 3), r, round(s, 3), velg(naam, a)] for a, (y, r, s) in enumerate(w['assen'])], plaat=[p and [round(q, 3) for q in p] for p in w['plaat']], breed=round(w['breed'], 3), hoog=round(w['hoog'], 3), lang=w['L'], lamp=w['lamp'], lod=lod))
    d = np.zeros((T, T, 3), np.float32); g = np.zeros((T, T), np.float32)
    for i, (naam, a) in enumerate(VELGEN):
        v = np.load(f'{tussen}/{naam}.npz')['velg'][a]; v = v.reshape(128, 2, 128, 2, 3).mean((1, 3)); y, x = i // 4 * 128, i % 4 * 128; d[y:y + 128, x:x + 128] = v; g[y:y + 128, x:x + 128] = np.where(v.max(-1) > .42, .5, 0)
    for i, s in enumerate(PLATEN): y, x = (384 + i // 4 * 32, i % 4 * 128) if i < 8 else (480, (i - 8) * 128) if i < 12 else (256 + (i - 12) * 32, 384); d[y:y + 32, x:x + 128] = tekst(128, 32, s, (14, 14, 14), (246, 186, 12), 22, True, i >= 8)
    for i, s in enumerate(['87 JAARAFSLUITING', 'GEEN DIENST']): x = i * 256; d[448:480, x:x + 256] = tekst(256, 32, s, (255, 176, 32), (6, 6, 7), 22); g[448:480, x:x + 256] = 1
    kleur(los, d); masker(los, half(g)); schrijf('wagens', kop, delen); plaatje('wagens', blad, 84)
