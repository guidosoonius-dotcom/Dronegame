"""Plekken voor wat er in Amstelveen staat en beweegt: lantaarns, wandelaars, fietsrondjes, verkeerslichten, eenden en meeuwen.
Gebruik: leven.py WERKMAP UITMAP. Leest de gebakken grondkaart en verkeer.json uit UITMAP en schrijft leven.json (decimeters, hoeken in honderdsten)."""
import json, sys, heapq, random, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
S, uit = Path(sys.argv[1]), Path(sys.argv[2]); X0, Y0, M, N = -396, -388, 816, 1024; PX = N/M; random.seed(12)
z = np.load(S/'city/bake.npz'); g = np.array(Image.open(uit/'grond.webp').convert('RGB'))[::2, ::2].astype(int); D = z['D'][::2, ::2]; brug = z['brug'][::2, ::2] > .5; huis = z['H'][::2, ::2] > 1.2
nat = g[..., 0] > 127; fiets = (g[..., 0] > 8) & (g[..., 0] < 50) & (g[..., 1] < 100); groen = (g[..., 1] > 115) & ~nat; weg = (g[..., 2] > 110) & ~nat & ~groen & ~fiets; dijk = (D > .15) & ~brug; stoep = ~(nat | fiets | groen | weg | huis | dijk)
vak = lambda x, y: (min(N-1, max(0, int((y-Y0)*PX))), min(N-1, max(0, int((x-X0)*PX))))
in_ = lambda x, y, m=3: X0+m < x < X0+M-m and Y0+m < y < Y0+M-m
bomen = np.array(z['tr'])[:, :2]
from PIL import ImageDraw # Langerhuize met zijn daktuinen en voorplein: daar komt alles met de hand (src/amstelveen/stad/inrichting.ts)
_m = Image.new('L', (N, N)); ImageDraw.Draw(_m).polygon([((x-X0)*PX, (y-Y0)*PX) for x, y in [(-184, 24), (-120, 4), (-14, -36), (20, -42), (62, -58), (90, -48), (110, 10), (110, 52), (-20, 100), (-160, 126), (-186, 70)]], fill=1); eigen = np.array(_m) > 0; stoep &= ~eigen
class Lijn:
    def __init__(self, p): self.p = np.array(p, float); q = np.vstack([self.p, self.p[:1]]); self.q = q; self.s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; self.lang = self.s[-1]
    def op(self, d): d = d % self.lang; return np.array([np.interp(d, self.s, self.q[:, 0]), np.interp(d, self.s, self.q[:, 1])])
    def langs(self, d): a, b = self.op(d-2), self.op(d+2); t = (b-a)/max(np.hypot(*(b-a)), .1); return self.op(d), t
v = json.loads((uit/'verkeer.json').read_text()); lijnen = [Lijn(np.array(l).reshape(-1, 2)/10) for l in v['lijnen']]
# lantaarns: naast de weg, om de 27 meter, op de eerste plek naast het asfalt die vrij is
lamp = []; mag = ~(weg | fiets | nat | huis | dijk | brug | eigen); ruim = nd.distance_transform_edt(mag)/PX
for l in lijnen[1:3]:
    for i in range(int(l.lang//27)):
        p, t = l.langs(i*27); n = np.array([t[1], -t[0]])
        for uitw in np.arange(3, 16, .5):
            x, y = p+n*uitw
            if not in_(x, y): break
            if ruim[vak(x, y)] > .9:
                if all(np.hypot(x-a, y-b) > 17 for a, b, _ in lamp) and np.hypot(*(bomen-[x, y]).T).min() > 2: lamp.append([x, y, np.arctan2(-n[1], -n[0])])
                break
# paden: waar tegels liggen, met de lampen verder uit elkaar
def rij(plekken, om):
    for x, y in plekken:
        if in_(x, y) and mag[vak(x, y)] and all(np.hypot(x-a, y-b) > om for a, b, _ in lamp): lamp.append([x, y, random.random()*6.28])
jj, ii = np.nonzero(stoep & (ruim < 1.6) & (ruim > .3)); k = np.random.default_rng(3).permutation(len(ii)); rij([(ii[a]/PX+X0, jj[a]/PX+Y0) for a in k if -330 < ii[a]/PX+X0 < 240 and -160 < jj[a]/PX+Y0 < 260], 34)
# fietsrondjes: langs het rode asfalt van punt naar punt, en rechts houdend terug
kost = np.where(huis | nat | dijk, 400, np.where(fiets, 1, np.where(weg, 9, 14))).astype(float); rand = nd.distance_transform_edt(fiets); kost = np.where(fiets, 1+1.2/np.maximum(rand, 1), kost)
def pad(a, b):
    s, e = vak(*a), vak(*b); H = [(0, s)]; van = {s: None}; d = {s: 0}
    while H:
        c, k = heapq.heappop(H)
        if k == e: break
        if c > d[k]: continue
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                q = (k[0]+dj, k[1]+di)
                if not (0 <= q[0] < N and 0 <= q[1] < N) or q == k: continue
                nc = c+kost[q]*(1.414 if dj and di else 1)
                if nc < d.get(q, 1e18): d[q] = nc; van[q] = k; heapq.heappush(H, (nc, q))
    r = []; k = e
    while k: r.append((k[1]/PX+X0+.4, k[0]/PX+Y0+.4)); k = van[k]
    return np.array(r[::-1])
def route(*punten):
    p = np.concatenate([pad(a, b)[:-1] for a, b in zip(punten, punten[1:])]); p = nd.uniform_filter1d(p, 9, axis=0, mode='nearest'); p = p[::3]; t = np.gradient(p, axis=0); t /= np.maximum(np.hypot(*t.T), 1e-6)[:, None]; n = np.c_[t[:, 1], -t[:, 0]]; r = np.vstack([p+n*.75, (p-n*.75)[::-1]]); return r
fietslijn = [route((-392, 47), (-260, 6), (-230, -3), (-90, -45), (100, -127), (133, -130), (205, 50), (210, 68), (226, 152), (308, 312), (346, 424)), route((-306, -188), (-272, -110), (-250, -20), (-262, 6), (-330, 28), (-392, 47))]
rijders = [[i, round(random.random()*900), random.choice([42, 47, 52, 58, 66])] for i in (0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1)]
# wandelaars: op de tegels, elk met een eigen stuk rechte stoep, een meter van elke muur en niet waar de route Laan op hoofdhoogte naar de sloot duikt
_v = Image.new('L', (N, N)); ImageDraw.Draw(_v).line([((x-X0)*PX, (y-Y0)*PX) for x, y in [(10, -91), (1, -88), (-13, -81), (-29, -78), (-37, -76), (-44, -72), (-57, -64), (-73, -59)]], fill=1, width=round(5.2*PX))
stoep &= (nd.distance_transform_edt(~huis)/PX > 1.4) & ~(np.array(_v) > 0)
wie = []; ruimte = nd.distance_transform_edt(stoep)/PX; W = np.array([[ii_/PX+X0, jj_/PX+Y0] for jj_, ii_ in zip(*np.nonzero(stoep & (ruimte > .7)))]); drukte = [(-60, -40, 60, 30), (-240, -40, 130, 16), (20, -70, 60, 18), (-150, -80, 90, 16), (-243, -90, 40, 8), (0, 230, 200, 10), (60, -100, 80, 8), (120, 200, 120, 6), (40, -240, 90, 8), (-250, 350, 150, 10)]
for cx, cy, r, n in drukte:
    P = W[np.hypot(W[:, 0]-cx, W[:, 1]-cy) < r]
    for _ in range(n*6):
        if n <= 0 or not len(P): break
        x, y = P[random.randrange(len(P))]; best = (0, 0)
        for h in np.arange(0, 6.28, .13):
            l = 0
            while l < 30 and in_(x+np.cos(h)*l, y+np.sin(h)*l, 6) and ruimte[vak(x+np.cos(h)*l, y+np.sin(h)*l)] > .45: l += .6
            if l > best[0]: best = (l, h)
        if (best[0] < 9 and random.random() < .8) or any(np.hypot(x-a, y-b) < 3 for a, b, _, _ in wie): continue
        wie.append([x, y, best[1], best[0] if best[0] >= 9 else 0]); n -= 1
wegver = nd.distance_transform_edt(~weg)/PX; wie = [w for w in wie if w[3] or wegver[vak(w[0], w[1])] > 1.2] # niemand staat stil op een streep tussen twee rijbanen
# vangrails en masten langs de snelweg, op de rand van het asfalt; op het viaduct staat al een betonnen rand
rail, mast = [], []; A9 = lijnen[0]; best = []
for kant in (1, -1):
    stuk = []
    for i in range(int(A9.lang//6)+1):
        p, t = A9.langs(i*6); n = np.array([-t[1], t[0]])*kant; q = None
        if in_(*p, 4):
            for o in np.arange(4, 32, .4):
                x, y = p+n*o
                if not in_(x, y, 2): break
                if not weg[vak(x, y)] and not weg[vak(*(p+n*(o+1.2)))]: q = p+n*(o+.7); break
        if q is not None and dijk[vak(*q)] and not brug[vak(*q)] and (not stuk or np.hypot(*(q-stuk[-1])) < 11): stuk.append(q); (mast.append([*(q+n*1.1), np.arctan2(n[1], n[0])]) if kant > 0 and i % 8 == 0 and t[0] > 0 else 0)
        else: (rail.append(stuk) if len(stuk) > 3 else 0); stuk = [q] if q is not None and dijk[vak(*q)] and not brug[vak(*q)] else []
    if len(stuk) > 3: rail.append(stuk)
# eenden: alleen waar hun rondje helemaal in het water past
water = nd.distance_transform_edt(nat)/PX; eend = []
for cx, cy, r, n in [(0, 105, 90, 7), (120, 20, 60, 4), (340, 200, 90, 8), (-120, -60, 90, 6), (-250, 300, 120, 6), (200, -30, 60, 3), (45, -200, 60, 3)]:
    jj, ii = np.nonzero(water > 2.4); P = np.c_[ii/PX+X0, jj/PX+Y0]; w = water[jj, ii]; ok = (np.hypot(P[:, 0]-cx, P[:, 1]-cy) < r) & (np.abs(P[:, 0]-12) < 380); P, w = P[ok], w[ok]
    for _ in range(n*8):
        if n <= 0 or not len(P): break
        i = random.randrange(len(P)); s = min(w[i]-1.1, 1.2+3*random.random())
        if any(np.hypot(P[i][0]-a, P[i][1]-b) < s+t+.8 for a, b, t in eend): continue
        eend.append([*P[i], s]); n -= 1
r10 = lambda l: [round(q*10) for q in l]
data = {'lampen': [v for x, y, h in lamp for v in (*r10((x, y)), round(h*100))], 'fietslijnen': [r10(l.ravel()) for l in fietslijn], 'rijders': rijders, 'wandelaars': [v for x, y, h, l in wie for v in (*r10((x, y)), round(h*100), round(l*10))], 'eenden': [v for e in eend for v in r10(e)], 'rails': [r10(np.array(l).ravel()) for l in rail], 'masten': [v for x, y, h in mast for v in (*r10((x, y)), round(h*100))]}
(uit/'leven.json').write_text(json.dumps(data, separators=(',', ':'))); print({k: len(v) for k, v in data.items()}, (uit/'leven.json').stat().st_size)
