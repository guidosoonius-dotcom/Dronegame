"""Rondjes voor het verkeer uit het NWB: de A9 heen en terug, en de Laan van Langerhuize met de Burgemeester Boersweg.
Gebruik: verkeer.py WERKMAP UITBESTAND. Schrijft per rondje [oost, noord]*n in decimeters (buiten de kaart loopt de weg recht door) en wie er rijdt: [rondje, opzij in dm, begin in m, soort]."""
import json, sys, heapq, random, numpy as np
from pathlib import Path
S, uit = Path(sys.argv[1]), Path(sys.argv[2]); r = json.loads((S/'city/ritten.json').read_text())
K = lambda p: (round(p[0]), round(p[1]))
def net(bus):
    G = {}
    for k, v in r.items():
        n, b, ri = k.split('|')
        if b in ('OPR', 'AFR', 'PST') or n == 'A9' or (b == 'BUS') != bus and not (bus and b == 'HR'): continue
        for l in v:
            for q in ([l, l[::-1]] if ri == 'B' else [l] if ri == 'H' else [l[::-1]]): G.setdefault(K(q[0]), []).append((K(q[-1]), q, float(np.hypot(*np.diff(np.array(q), axis=0).T).sum())*(1 if b == 'BUS' or not bus else 6)))
    return G
def zoek(a, b, bus=False):
    G = net(bus); kn = lambda p, uitgaand: min(((k if uitgaand else m) for k, l in G.items() for m, _, _ in l), key=lambda k: np.hypot(k[0]-p[0], k[1]-p[1]))
    s, e = kn(a, True), kn(b, False); H = [(0, s, [])]; gez = set()
    while H:
        d, k, pad = heapq.heappop(H)
        if k == e: print(round(d), 'm', s, e); return [p for q in pad for p in q]
        if k in gez: continue
        gez.add(k)
        for m, q, l in G.get(k, []): heapq.heappush(H, (d+l, m, pad+[q])) if m not in gez else 0
    raise SystemExit(f'geen weg van {a} naar {b}')
def door(p, m=280):
    """Recht door tot ver buiten de kaart, aan beide kanten."""
    p = [np.array(q, float) for q in p]; a, b = p[0]-p[3], p[-1]-p[-4]; return [p[0]+a/np.hypot(*a)*m]+p+[p[-1]+b/np.hypot(*b)*m]
snel = [np.array(l) for l in r['A9|HR|H']]; oost = np.concatenate([snel[0], snel[3]]); west = np.concatenate([snel[1], snel[2]]); knip = lambda p: [q for q in p if abs(q[0]) < 720]
lijnen = [knip(oost)+knip(west), door(zoek((-520, 130), (330, 560)))+door(zoek((315, 560), (-520, 150))), door(zoek((96, -195), (330, 560)))[1:]+door(zoek((315, 560), (90, -190)))[:-1]]
lijnen.append(door(zoek((96, -195), (330, 560), True))[1:]+door(zoek((315, 560), (90, -190), True))[:-1])
class Lijn:
    def __init__(self, p): self.p = np.array([q for i, q in enumerate(p) if np.hypot(*(np.array(q)-p[i-1])) > .3]); q = np.vstack([self.p, self.p[:1]]); self.s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; self.q = q; self.lang = self.s[-1]
    def op(self, d): d = np.mod(d, self.lang); return np.c_[np.interp(d, self.s, self.q[:, 0]), np.interp(d, self.s, self.q[:, 1])]
    def auto(self, d, zij): a, b = self.op(d-2), self.op(d+2); t = b-a; t /= np.maximum(np.hypot(*t.T), .1)[:, None]; return self.op(d)+np.c_[-t[:, 1], t[:, 0]]*zij, t
L = [Lijn(l) for l in lijnen]; print([round(l.lang) for l in L]); random.seed(4); wie = []
# de snelweg: drie stroken met elk hun eigen vaart, dus op een strook rijdt niemand door een ander heen
for zij, om, zwaar in ((-36, 46, .34), (0, 38, .06), (36, 58, 0)):
    n = int(L[0].lang//om)
    for i in range(n):
        if random.random() < .82: k = random.random(); wie.append([0, zij, round((i+.55*random.random())*L[0].lang/n), 2 if k < zwaar else 1 if k < zwaar+.12 else 0])
# in de stad duurt elk rondje even lang; een auto mag erbij als hij nergens in dat rondje te dicht bij een ander komt
T = np.arange(0, 1, 1/1600); banen = {}; kans = [(1, 17), (1, -17), (2, -17), (2, 17)]
for poging in range(900):
    r_, zij = (3, 0) if poging < 8 else random.choice(kans[:2] if poging < 60 else kans); soort = 3 if r_ == 3 else 1 if random.random() < .14 else 0; start = random.random()*L[r_].lang
    p, t = L[r_].auto(start+T*L[r_].lang, zij/10); lang = 6 if soort == 3 else 2.4
    def vrij(q, u, l2): d = q-p; langs = lambda k: np.abs((d*k).sum(1)); dwars = lambda k: np.abs(d[:, 0]*k[:, 1]-d[:, 1]*k[:, 0]); gelijk = (t*u).sum(1) > .8; m = lang+l2; return not ((np.hypot(*d.T) < m+3) & np.where(gelijk, (langs(t) < m+2.2) & (dwars(t) < 2.3), True) & ((t*u).sum(1) > -.8)).any()
    if sum(w[0] == r_ for w in wie) >= (0, 20, 14, 4)[r_]: continue
    if all(vrij(*b) for b in banen.values()): banen[len(banen)] = (p, t, lang); wie.append([r_, zij, round(start), soort])
print('verkeer', [sum(w[0] == i for w in wie) for i in range(4)], 'vrachtwagens', sum(w[3] == 2 for w in wie))
uit.write_text(json.dumps({'lijnen': [[round(v*10) for q in l.p for v in q] for l in L], 'wie': wie}, separators=(',', ':')))
