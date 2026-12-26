# Maakt data/huizen.json voor de gewone huizen langs de routes van Waddinxveen.
#   python3 -I tools/waddinxveen/huizen.py [nummer]
# massa.json: per pand de hoofdvorm in zijn eigen stelsel, gemeten in de hoogtekaart en de open luchtfoto's (u langs de voorgevel, v naar de straat). huizen.txt: wat er aan de gevels te zien is.
# De nummers zijn volgnummers in de stadsdata, geen huisnummers. Wat niet te zien was (achterkant, muur in een steeg) krijgt een paar gewone ramen.
import json, math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); UIT = os.path.join(HIER, '../../src/waddinxveen/stad/data/huizen.json')
M = {int(k): v for k, v in json.load(open(os.path.join(HIER, 'massa.json'))).items()}; NUMMERS = json.load(open(os.path.join(HIER, '../../src/waddinxveen/stad/data/nummers.json')))
MAT, GLANS, LEI, STEEN, BAK, PLEISTER, PAN, VOEG = 0, 2, 3, 4, 6, 11, 24, 25
KLEUR = dict(
    # muren; donkerder dan op de foto, want het lage zonlicht maakt ze warmer
    roodbruin=(124, 74, 60, VOEG), rood=(142, 76, 58, VOEG), donkerrood=(108, 60, 50, VOEG), roze=(150, 98, 82, VOEG), zalm=(172, 122, 98, VOEG), oranjebruin=(150, 92, 64, VOEG), bruin=(108, 78, 64, VOEG), donkerbruin=(84, 62, 54, VOEG), paarsbruin=(94, 66, 62, VOEG), grijsbruin=(122, 106, 94, VOEG), grijssteen=(138, 132, 126, VOEG), geel=(186, 158, 112, VOEG), beige=(176, 156, 132, VOEG),
    stucwit=(228, 226, 217, PLEISTER), stuccreme=(222, 208, 176, PLEISTER), stucgrijs=(176, 175, 170, PLEISTER), witsteen=(224, 222, 214, BAK),
    # hout en metaal
    wit=(236, 235, 228, MAT), creme=(224, 214, 188, MAT), groen=(44, 70, 54, MAT), donkergroen=(30, 48, 38, MAT), zwart=(34, 36, 38, MAT), antraciet=(54, 57, 61, MAT), blauw=(44, 64, 96, MAT), donkerblauw=(32, 42, 60, MAT), roodhout=(118, 34, 30, MAT), bruinhout=(84, 58, 42, MAT), eiken=(134, 92, 58, MAT), grijshout=(124, 130, 134, MAT), paarsgrijs=(98, 92, 106, MAT), blauwgrijs=(84, 98, 112, MAT), zeegroen=(120, 156, 148, MAT), taupe=(110, 98, 86, MAT),
    bron=(74, 64, 54, MAT), petrol=(28, 62, 62, MAT), groenglas=(92, 158, 138, GLANS), oranje=(204, 88, 54, MAT), turquoise=(60, 142, 140, MAT), donkerbruin_=(70, 52, 42, MAT), zink=(132, 142, 150, GLANS), zinkdak=(146, 153, 158, GLANS), staal=(150, 156, 160, GLANS),
    # daken
    dakoranje=(172, 90, 58, PAN), dakrood=(150, 74, 54, PAN), dakroodbruin=(128, 70, 56, PAN), dakzalm=(166, 104, 84, PAN), dakbruin=(102, 76, 64, PAN), dakpaars=(98, 74, 74, PAN), dakwijn=(118, 44, 46, PAN), dakgrijsbruin=(112, 97, 86, PAN), dakgrijs=(92, 89, 87, PAN), dakdonker=(68, 67, 68, PAN), dakzwart=(48, 49, 52, PAN), daklicht=(136, 136, 136, PAN), leien=(96, 100, 108, LEI),
    bitumen=(88, 88, 90, PLEISTER), grind=(138, 135, 126, PLEISTER), dakwit=(206, 204, 198, PLEISTER), golfplaat=(150, 150, 146, PLEISTER), golfroze=(200, 184, 176, PLEISTER), glasdak=(120, 138, 144, GLANS), sedum=(120, 98, 62, PLEISTER),
    # steen en banden
    beton=(172, 168, 156, STEEN), licht=(204, 198, 182, STEEN), geelband=(198, 168, 104, BAK), roodband=(150, 74, 56, BAK), donkerband=(78, 58, 54, BAK), plint=(94, 92, 88, STEEN), hardsteen=(120, 124, 126, STEEN), schoorsteen=(112, 74, 60, BAK), pijpwit=(214, 210, 200, PLEISTER), gras=(74, 92, 44, MAT))
# het warme licht maakt baksteen en pannen feller dan op de foto
for k_, q_ in list(KLEUR.items()):
    if q_[3] in (VOEG, PAN, BAK): l_ = .3 * q_[0] + .59 * q_[1] + .11 * q_[2]; KLEUR[k_] = tuple(round((l_ + (c - l_) * .7) * .95) for c in q_[:3]) + q_[3:]
r2 = lambda x: round(float(x), 2)
kans = lambda n: (math.sin(n * 91.7 + 12.3) * 43758.5453) % 1

BOOG = dict(boog=[(0, 0), (.1, .36), (.32, .7), (.62, .9), (1, 1)], spits=[(0, 0), (.16, .34), (.45, .7), (1, 1)])  # gebogen dak: rond, of met een punt
def vlakken(d):
    # dezelfde dakvlakken als in huizen.ts; het dak is het laagste van alle vlakken
    u0, u1, v0, v1 = d['r']; hg = d['hg']
    if 'vl' in d: return [d['vl']]
    if 'p' in d: return d.get('vs') or [(0, 0, hg[0])]
    if d['vorm'] == 'plat': return [(0, 0, hg[0])]
    soort, as_ = d['vorm'].split('-'); L = as_ == 'u'; q0, q1, p0, p1 = (v0, v1, u0, u1) if L else (u0, u1, v0, v1); m = d.get('nok', (q0 + q1) / 2); g, n = hg[0], hg[-1]; half = (q1 - q0) / 2
    dw = lambda s, q, y: (0, s, y - s * q) if L else (s, 0, y - s * q); la = lambda s, p, y: (s, 0, y - s * p) if L else (0, s, y - s * p)
    if soort == 'les': return [dw((hg[1] - g) / (q1 - q0), q0, g)]
    if soort in ('boog', 'spits'):
        V = []; Q = BOOG[soort]
        for (a, p), (b, q) in zip(Q, Q[1:]): s = (q - p) * (n - g); V += [dw(s / ((b - a) * (m - q0)), q0 + a * (m - q0), g + p * (n - g)), dw(-s / ((b - a) * (q1 - m)), q1 - a * (q1 - m), g + p * (n - g))]
    elif soort == 'mans':
        f = d.get('f', .35); a, b = (m - q0) * f, (q1 - m) * f; k = hg[1]; V = [dw((k - g) / a, q0, g), dw((n - k) / (m - q0 - a), q0 + a, k), dw(-(n - k) / (q1 - m - b), q1 - b, k), dw(-(k - g) / b, q1, g)]
    else: V = [dw((n - g) / (m - q0), q0, g), dw(-(n - g) / (q1 - m), q1, g)]
    for i, w in enumerate(d.get('wolf', (0, 0))):
        if w: s = (n - g) / half * max(1, w); V.append(la(-s if i else s, p1 if i else p0, g + (1 - min(1, w)) * (n - g)))
    return V
hoog = lambda V, u, v: min(a * u + b * v + c for a, b, c in V)
KANT = dict(v=lambda u0, u1, v0, v1: ((u0, v1), (u1, v1)), r=lambda u0, u1, v0, v1: ((u1, v1), (u1, v0)), a=lambda u0, u1, v0, v1: ((u1, v0), (u0, v0)), l=lambda u0, u1, v0, v1: ((u0, v0), (u0, v1)))
zijde = lambda d, k: (d['p'][int(k)], d['p'][(int(k) + 1) % len(d['p'])]) if k.isdigit() else KANT[k](*d['r'])  # een letter, of een nummer bij een vrije omtrek
def top(d, k, x):
    if k == 'v' and 'top' in d:
        T = d['top']; h = None
        for (a, p), (b, q) in zip(T, T[1:]):
            if b - a > .004 and a - .002 <= x <= b + .002: y = p + (q - p) * (x - a) / (b - a); h = y if h is None else min(h, y)
        return h
    a, b = zijde(d, k); w = math.dist(a, b); return hoog(vlakken(d), a[0] + (b[0] - a[0]) * x / w, a[1] + (b[1] - a[1]) * x / w)
breed = lambda d, k: math.dist(*zijde(d, k))
def erin(d, u, v, y, r=.03):
    # ligt een punt binnen dit deel van het huis?
    if 'p' in d:
        P = d['p']
        for a, b in zip(P, P[1:] + P[:1]):
            w = math.dist(a, b)
            if w > .01 and ((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0])) / w > -r: return False
    elif not (d['r'][0] + r < u < d['r'][1] - r and d['r'][2] + r < v < d['r'][3] - r): return False
    return d.get('y', 0) + .05 < y < hoog(vlakken(d), u, v) - .05
def vrij_(nr, D, zelf):
    # een raam waar een ander deel van het huis voor staat vervalt; staat er meteen iets achter, dan klopt de tabel niet
    for i, d in enumerate(D):
        for k, G in list(d.get('g', {}).items()):
            a, b = zijde(d, k); w = math.dist(a, b); dx, dy = (b[0] - a[0]) / w, (b[1] - a[1]) / w; uit = []
            for g in G:
                Q = [(a[0] + dx * (g[1] + g[3] * f), a[1] + dy * (g[1] + g[3] * f)) for f in (.15, .5, .85)]; y = g[2] + g[4] * .5; n = lambda s: max(sum(erin(e, u - dy * s, v + dx * s, y) for u, v in Q) for j, e in enumerate(D) if j != i) if len(D) > 1 else 0
                if n(.12) > 1 or (i, k) in zelf and n(-.16) > 1: continue
                if n(-.16) > 1: fouten.append(f'{nr} deel {i} {k} {g[0]} {g[1]:.1f},{g[2]:.1f} heeft een ander deel vlak achter het glas')
                uit.append(g)
            if uit: d['g'][k] = uit
            else: del d['g'][k]
        if 'g' in d and not d['g']: del d['g']

fouten, WEG = [], []
def leg(nr, d, k, gaten):
    # gaten binnen de muur houden, onder het dak en niet over elkaar
    w = breed(d, k); uit = []
    for g in gaten:
        s, x, y, b, h = g[:5]; kl = list(g[5:])
        if x < .06 or x + b > w - .06:
            x0, x1 = max(.08, x), min(w - .08, x + b)
            if x1 - x0 < b * .75: fouten.append(f'{nr} {k} {s} valt buiten de muur: {x:.2f}+{b:.2f} van {w:.2f}')
            if x1 - x0 < .3: continue
            x, b = x0, x1 - x0
        t = min(top(d, k, x + e * b) for e in (0, .25, .5, .75, 1)) - .1
        if y + h > t:
            if y + h > t + .5: fouten.append(f'{nr} {k} {s} steekt {y + h - t:.2f} boven de muur uit (x {x:.1f} y {y:.1f} h {h:.1f} muur {t:.1f})')
            h = t - y
        if h < .35: fouten.append(f'{nr} {k} {s} te laag, vervalt'); continue
        for q in uit:
            if x < q[1] + q[3] - .01 and q[1] < x + b - .01 and y < q[2] + q[4] - .01 and q[2] < y + h - .01: fouten.append(f'{nr} {k} {s} {x:.1f},{y:.1f} ligt over {q[0]} {q[1]:.1f},{q[2]:.1f}')
        uit.append([s, r2(x), r2(y), r2(b), r2(h)] + kl)
    return uit

def gewoon(nr, d, k, kant, aanhoog, al=()):
    # gewone ramen voor een kant die niet te zien was
    w = breed(d, k); G = []; r = lambda i: kans(nr * 3.1 + ord(k) + i * 7.7); n = len(kant)
    vrij = lambda x, b, y: all(kant[min(n - 1, max(0, int((x + b * e) / w * n)))] == '.' or (kant[min(n - 1, max(0, int((x + b * e) / w * n)))] == 'e' and y > aanhoog + .3) for e in (-.15, .5, 1.15))
    if w < 2.2: return G
    T = lambda x, b: min(top(d, k, x), top(d, k, x + b))
    if k == 'a':
        for s, x, y, b, h in (('r3', w * .12, .75, min(2.3, w * .42), 1.65), ('dg', w * .66, .15, .95, 2.15), ('r2', w * .14, 3.75, min(1.5, w * .3), 1.35), ('r2', w * .58, 3.75, min(1.5, w * .3), 1.35)):
            if vrij(x, b, y) and T(x, b) > y + h * .8 + .1: G.append([s, x, y, b, h])
    else:
        m = 1 if w < 6.5 else 2 if w < 12 else 3
        for y, h in ((1.15, 1.2), (3.85, 1.15)):
            for i in range(m):
                b = .75 + .5 * r(i); x = w * (i + .5) / m - b / 2 + (r(i + 4) - .5) * w * .22 / m
                if r(i + int(y) * 3) > .2 and vrij(x, b, y) and T(x, b) > y + h * .8 + .1: G.append(['r1b' if b > 1 else 'r1', x, y, b, h])
    return G

def getal(t):
    try: return float(t)
    except ValueError: return t
def reeks(t):
    # 1.2+3.4*5 in plaats van een getal: vijf keer, telkens 3.4 verder
    for i, s in enumerate(t):
        if '*' in s: a, b = s.rsplit('+', 1); b, n = b.split('*'); return [u for j in range(int(n)) for u in reeks(t[:i] + [f'{float(a) + float(b) * j:.3f}'] + t[i + 1:])]
    return [t]
def stukken(rest): return [u for q in rest.split(';') if q.strip() for u in reeks(q.split())]
def lees(pad):
    H, nu = {}, None; WEG.clear()
    for i, regel in enumerate(open(pad, encoding='utf-8'), 1):
        regel = regel.split('#')[0].strip()
        if not regel: continue
        if regel.startswith('weg '): WEG.extend(int(q) for q in regel.split()[1:]); continue
        if regel[0] == '@':
            w = regel[1:].split(); nu = dict(op=dict(q.split('=') for q in w[1:]), L=[], regel=i); n = int(w[0]) if w[0].isdigit() else w[0]; assert n not in H, f'dubbel: {n}'; H[n] = nu  # 1761b: hetzelfde pand in een ander stelsel
        else: nu['L'].append(regel.split(None, 1) if ' ' in regel else [regel, ''])
    return H

STIJL = ('s', 'd', 'pl', 'hout', 'raam', 'rand', 'goot', 'latei', 'plint', 'luik', 'dorpel')
def spiegel(L, b, b0):
    # een tweeling: links en rechts verwisseld. `b` is de breedte van dit huis, `b0` die van het voorbeeld
    om = dict(l='r', r='l', v='v', a='a'); uit = []; f = lambda x, br: b - (x * b / b0) - br
    for c, rest in L:
        if c in ('v', 'a', 'l', 'r'):
            S = []
            for q in stukken(rest):
                s = q[0]; s = s.replace('s', 's' if 'S' in s else 'sS').replace('SS', '') if s[0] == 'r' and 's' in s else (s[:-1] if s[0] == 'n' and s.endswith('r') else s + 'r' if s[0] == 'n' else s)
                x, br = float(q[1]), float(q[3]); S.append(' '.join([s, f'{(f(x, br) if c == "v" else x):.2f}'] + q[2:]))
            uit.append([om[c], ' ; '.join(S)])
        elif c == 'top': uit.append([c, ' '.join(','.join((f'{b - float(p.split(",")[0]) * b / b0:.2f}', p.split(',')[1])) for p in reversed(rest.split()))])
        elif c in ('pijp',): uit.append([c, ' ; '.join(' '.join([f'{-float(q[0]):.2f}'] + q[1:]) for q in stukken(rest))])
        elif c in ('zon', 'licht'): uit.append([c, ' ; '.join(' '.join([f'{-float(q[1]):.2f}', f'{-float(q[0]):.2f}'] + q[2:]) for q in stukken(rest))])
        elif c == 'kap': uit.append([c, ' ; '.join(' '.join([om[q[0]], f'{(f(float(q[1]), float(q[3])) if q[0] == "v" else float(q[1])):.2f}'] + q[2:]) for q in stukken(rest))])
        elif c == 'erk': uit.append([c, ' ; '.join(' '.join([f'{f(float(q[0]), float(q[1])):.2f}'] + q[1:]) for q in stukken(rest))])
        elif c == 'band': uit.append([c, ' ; '.join(' '.join([om[q[0]]] + q[1:4] + ([f'{f(float(q[5]), 0):.2f}', f'{f(float(q[4]), 0):.2f}'] if len(q) > 5 else [])) for q in stukken(rest))])
        elif c in ('blok', 'los'): uit.append([c, ' ; '.join(' '.join([f'{-float(q[1]):.2f}', f'{-float(q[0]):.2f}'] + q[2:]) for q in stukken(rest))])
        elif c == 'wolf': uit.append([c, rest])
        elif c in ('u', 'v0', 'aan', 'hg', 'vorm', 'f', 'nok', 'diep'): uit.append([c, rest]) if c not in ('u', 'nok') else None
        else: raise ValueError(f'kan {c} niet spiegelen')
    return uit

def los(op):
    # een gebouw dat niet in massa.json staat: o=x,y,hoek j=jaar L=breedte, de rest staat in de tabel zelf
    x, y, h = (float(q) for q in op['o'].split(',')); L = float(op.get('L', 6)); return dict(j=int(op.get('j', 2000)), p=[x, y], o=[x, y, h], L=L, vorm='plat', u=[-L / 2, L / 2], v=[-10, 0], hg=[6], ex={}, aan=[], kant={q: '.' * 12 for q in 'vral'})

def voet_(t): a, b, c = t.split(':'); assert c in KLEUR, c; return [a, float(b), c]  # voet=vr:3.1:stucwit = de onderste 3,1 meter van de voorkant en rechts

def nummer(nr): return int(str(nr).rstrip('abcdef')) if str(nr)[0].isdigit() else NUMMERS[str(nr).split('+')[0].replace('_', ' ')]  # @wit_duo of @wit_duo+b: de naam uit nummers.json

def bouw(nr, h, alle):
    m = M.get(nr) if 'o' not in h['op'] else los(h['op']); nr = nummer(nr); opt = {k: q for k, q in h['op'].items() if k not in ('o', 'j', 'L')}; L = h['L']; W = m['L']; vorm, hg, ex = m['vorm'], list(m['hg']), dict(m['ex'])
    for c, rest in list(L):
        if c == '=':
            t = rest.split(); bron = alle[int(t[0])]; opt = {**bron['op'], **opt}; oud = [q for q in bron['L']]; mb = M[int(t[0])]
            if 'eigen' not in t: hg, vorm = list(mb['hg']), mb['vorm']; ex = {dict(links='rechts', rechts='links').get(k, k): q for k, q in mb['ex'].items()} if 'spiegel' in t else dict(mb['ex'])
            L = (spiegel(oud, W, mb['L']) if 'spiegel' in t else oud) + [q for q in L if q[0] != '=']
    voet = opt.pop('voet', None); s0 = float(opt.pop('s0', -W / 2)); d = dict(r=[*m['u'], *m['v']], vorm=vorm, hg=hg); aan = 'auto'; ramen = opt.pop('ramen', 'auto'); uitst = float(opt.pop('uit', .15)); steek = opt.pop('steek', None); X = []; D = [d]; g = {}; band = []; nu = d; extra = []; plat = opt.pop('schoor', None)
    for c, rest in L:
        t = rest.split(); doel = nu
        if c == 'vorm':
            vorm = t[0]; hg = [float(q) for q in t[1:]]; ex = {}; doel['vorm'] = vorm; doel['hg'] = hg
            if doel is d: ex = {}
        elif c == 'hg': doel['hg'] = [float(q) for q in t]
        elif c == 'u': doel['r'][0:2] = [float(q) for q in t]
        elif c == 'diep': doel['r'][2:4] = [float(q) for q in t]
        elif c == 'wolf': doel['wolf'] = [float(q) for q in t]
        elif c == 'f': doel['f'] = float(t[0])
        elif c == 'y': doel['y'] = float(t[0])
        elif c == 'nok': doel['nok'] = float(t[0])
        elif c == 'over': doel['over'] = [float(q) for q in t]
        elif c == 'top': doel['top'] = [[float(a) for a in p.split(',')] for p in t]
        elif c in ('poly', 'polydeel'):
            z = [q for q in t if '=' not in q]; o = dict(q.split('=') for q in t if '=' in q); p = [[float(a) for a in q.split(',')] for q in z[1:]]; e = dict(r=[min(q[0] for q in p), max(q[0] for q in p), min(q[1] for q in p), max(q[1] for q in p)], vorm='poly', hg=[float(z[0])], p=p); b_ = float(o.pop('boei', .07)); vast = o.pop('vast', ''); e['over'] = [0 if str(i) in vast.split(',') else b_ for i in range(len(p))]
            if 'y' in o: e['y'] = float(o.pop('y'))
            if 'voet' in o: e['voet'] = voet_(o.pop('voet'))
            e.update({k: q for k, q in o.items() if k in STIJL})
            if c == 'poly': nu.pop('wolf', None); nu.update(e)
            else: nu = e; D.append(nu)
        elif c == 'vlak':
            (a0, b0, c0), (a1, b1, c1), (a2, b2, c2) = [[float(a) for a in q.split(',')] for q in t]; n_ = (a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0); A_ = ((c1 - c0) * (b2 - b0) - (c2 - c0) * (b1 - b0)) / n_; B_ = ((a1 - a0) * (c2 - c0) - (a2 - a0) * (c1 - c0)) / n_; doel.setdefault('vs', []).append([round(A_, 4), round(B_, 4), round(c0 - A_ * a0 - B_ * b0, 3)])
        elif c in ('v', 'l', 'r', 'a') or c.isdigit(): g.setdefault(D.index(doel), {}).setdefault(c, []).extend([[q[0], float(q[1]), float(q[2]), float(q[3]), float(q[4])] + q[5:] for q in stukken(rest)]) if rest != '-' else g.setdefault(D.index(doel), {}).setdefault(c, [])
        elif c == 'band': doel.setdefault('band', []).extend([[getal(x) for x in q] for q in stukken(rest)])
        elif c == 'aan': aan = rest
        elif c == 'deel':
            z = [q for q in t if '=' not in q]; o = dict(q.split('=') for q in t if '=' in q); nu = dict(r=[float(q) for q in z[:4]], vorm=z[4], hg=[float(q) for q in z[5:]]); eigen = o.pop('over', None); vt = o.pop('voet', None); y = o.pop('y', None); w = o.pop('wolf', None); f = o.pop('f', None); nk = o.pop('nok', None); nu.update({k: q for k, q in o.items() if k in STIJL}); D.append(nu)
            if eigen: nu['over'] = [float(q) for q in eigen.split(',')]
            if y: nu['y'] = float(y)
            if w: nu['wolf'] = [float(q) for q in w.split(',')]
            if f: nu['f'] = float(f)
            if nk: nu['nok'] = float(nk)
            if vt: nu['voet'] = voet_(vt)
        elif c == 'hoofd': nu = d
        elif c in ('pijp', 'zon', 'licht', 'kap', 'erk', 'blok', 'los', 'staaf', 'doek', 'balkon', 'hek', 'streep', 'richel'): X.extend([[c] + [getal(x) for x in q] + ([f'#{D.index(nu)}'] if nu is not d else []) for q in stukken(rest)])
        else: raise ValueError(f'{nr}: onbekend woord {c}')
    # het hoofddeel: koppen, overstek, stijl
    if 'schild' in d['vorm'] and 'wolf' not in d:
        d['wolf'] = [float(ex.get('links', 0)), float(ex.get('rechts', 0))] if d['vorm'].endswith('u') else [float(ex.get('achter', 0)), float(ex.get('voor', 0))]
    if d['vorm'].startswith('mans') and 'f' not in d: d['f'] = float(ex.get('f', .35))
    u0, u1, v0, v1 = d['r']; k = m['kant']; langs = d['vorm'].endswith('-u'); vrij = {q: k[q].count('b') < .25 * len(k[q]) for q in k}; eaves = float(steek) if steek else .06 if opt.get('goot', 'bak') != 'zink' else .24; w0, w1 = d.get('wolf', (0, 0)); kop0, kop1 = (eaves if w0 >= .8 else uitst), (eaves if w1 >= .8 else uitst)
    if d['vorm'] == 'poly': ramen = 'geen'
    if 'over' not in d: d['over'] = [r2((eaves if langs else kop1) if vrij['v'] else 0), r2((kop1 if langs else eaves) if vrij['r'] else 0), r2((eaves if langs else kop0) if vrij['a'] else 0), r2((kop0 if langs else eaves) if vrij['l'] else 0)] if d['vorm'] != 'plat' else [r2(float(opt.get('boei', .07))) if vrij[q] or q in 'va' else 0 for q in 'vral']
    if voet: d['voet'] = voet_(voet)
    opt.pop('boei', None); d.update({q: opt[q] for q in opt}); assert set(opt) <= set(STIJL), (nr, opt); d.setdefault('s', 'roodbruin'); d.setdefault('d', 'dakgrijs' if d['vorm'] != 'plat' else 'bitumen')
    if 'top' in d: d['top'] = [[r2(x + s0 - u0), r2(y)] for x, y in d['top']]; d['top'][0][0] = 0.0; d['top'][-1][0] = r2(u1 - u0)
    # aanbouwen uit de meting
    ah = 0; zelf = set()  # ramen die niet uit de tabel komen
    if aan != 'geen':
        for a in m['aan']:
            a0, a1, b0, b1, z, fout, kk = a
            if a1 - a0 < 1 or b1 - b0 < 1 or (a1 - a0) * (b1 - b0) < 4: continue
            e = dict(r=[a0, a1, b0, b1], vorm='plat', hg=[z if not isinstance(z, list) else 0]); L0, L1, R0, R1 = z if isinstance(z, list) else (z,) * 4
            if isinstance(z, list):
                gem = sum(z) / 4; du = ((R0 + R1) - (L0 + L1)) / 2 / (a1 - a0); dv = ((L1 + R1) - (L0 + R0)) / 2 / (b1 - b0); laag = min(z)
                if abs(du) > 1.3 or abs(dv) > 1.3 or laag < 1.4 or max(abs(du), abs(dv)) < .06 or fout > .7: e['hg'] = [r2(min(max(gem, 2.5), 7))]
                else: e['vl'] = [round(du, 3), round(dv, 3), r2(gem - du * (a0 + a1) / 2 - dv * (b0 + b1) / 2)]; e['vorm'] = 'schuin'
            if e['vorm'] == 'plat' and e['hg'][0] < 2.1: continue
            e['s'] = opt.get('s', 'roodbruin'); e['d'] = 'bitumen' if e['vorm'] == 'plat' else d['d']; e['latei'] = 'geen'; e['hout'] = opt.get('hout', 'wit'); e['over'] = [0 if kk[q].count('b') + kk[q].count('e') > .4 * len(kk[q]) else .07 for q in 'vral']; e['goot'] = 'geen' if e['vorm'] != 'plat' else 'zink'; ah = max(ah, max(L0, L1, R0, R1)); D.append(e); i = len(D) - 1
            if (a1 - a0) * (b1 - b0) > 9:
                for q in 'ral':
                    w = breed(e, q); n = max(1, int(w / 4.2)); G = []
                    for j in range(n):
                        b = 1.1 + .7 * kans(nr + j * 3 + ord(q)); x = w * (j + .5) / n - b / 2; c = kk[q][min(len(kk[q]) - 1, int((x + b / 2) / w * len(kk[q])))]
                        if c == '.' and w > 2 and top(e, q, x + b / 2) > 2.2 and kans(nr * 1.7 + j + ord(q)) > .25: G.append(['r2' if b > 1.4 else 'r1', x, .95, b, min(1.25, top(e, q, x + b / 2) - 1.2)])
                    if G: g.setdefault(i, {})[q] = G; zelf.add((i, q))
    # openingen
    for i, e in enumerate(D):
        G = g.get(i, {})
        if i == 0:
            if 'v' in G:
                for q in G['v']: q[1] += s0 - u0
            if ramen == 'auto':
                for q in 'ral':
                    if q not in G: G[q] = gewoon(nr, e, q, k[q], ah); zelf.add((i, q))
        else:
            for q in ('s', 'd', 'hout', 'latei', 'goot', 'rand', 'raam', 'luik', 'dorpel'):
                if q not in e and q in d: e[q] = d[q] if not (q == 'd' and e['vorm'] == 'plat') else 'bitumen'
            e.setdefault('over', [.07 if e['vorm'] == 'plat' else .12] * 4)
        G = {q: leg(nr, e, q, l) for q, l in G.items() if l}
        if any(G.values()): e['g'] = {q: l for q, l in G.items() if l}
        e['r'] = [r2(q) for q in e['r']]
        for q in STIJL:
            if q in e and q not in ('goot', 'latei') and e[q] not in KLEUR: raise ValueError(f'{nr}: kleur {e[q]} bestaat niet')
    vrij_(nr, D, zelf)
    for x in X:
        if x[0] in ('kap', 'doek', 'balkon') and x[1] == 'v' and not (isinstance(x[-1], str) and x[-1].startswith('#')): x[2] = r2(x[2] + s0 - u0)
        if x[0] == 'erk' and not (isinstance(x[-1], str) and x[-1].startswith('#')): x[1] = r2(x[1] + s0 - u0)
        if x[0] in ('streep', 'richel') and x[1] == 'v' and not (isinstance(x[-1], str) and x[-1].startswith('#')): i_ = 4 if x[0] == 'streep' else 3; x[2] = r2(x[2] + s0 - u0); x[i_] = r2(x[i_] + s0 - u0)
    # een schoorsteen, daklicht of paneel dat niet op het hoofddeel ligt, hoort bij de aanbouw eronder
    for x in X:
        if x[0] not in ('pijp', 'zon', 'licht') or (isinstance(x[-1], str) and x[-1].startswith('#')): continue
        P = [(x[1], x[2])] if x[0] == 'pijp' else [(x[1], x[3]), (x[2], x[4])]; op_ = lambda e: all(e['r'][0] - .3 <= u <= e['r'][1] + .3 and e['r'][2] - .3 <= v <= e['r'][3] + .3 for u, v in P)
        if not op_(d):
            i = next((i for i, e in enumerate(D) if op_(e)), None)
            if i is None: fouten.append(f'{nr} {x[0]} {P} ligt nergens op')
            else: X[X.index(x)] = x + (['schoorsteen'] if x[0] == 'pijp' and len(x) == 6 else []) + [f'#{i}']
    return dict(nr=nr, j=m['j'], p=m['p'], o=m['o'], d=D, **(dict(x=X) if X else {}))

def rijtjes(H):
    # huizen die tegen elkaar aan staan hebben dezelfde steen; elk rijtje krijgt een eigen tint
    P = {}
    for nr in H:
        m = M.get(nr)
        if m and m.get('rand'): x, y, h = m['o']; c, s = math.cos(h), math.sin(h); P[nr] = [(x + u * c + v * s, y + u * s - v * c) for u, v in m['rand']]
    def dicht(A, B):
        d = 9
        for Q, R in ((A, B), (B, A)):
            for p in Q:
                for a, b in zip(R, R[1:] + R[:1]):
                    l = math.dist(a, b) ** 2; t = 0 if l < 1e-6 else max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)); d = min(d, math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])))
        return d
    baas = {n: n for n in P}; top_ = lambda n: n if baas[n] == n else top_(baas[n]); L = sorted(P)
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            if math.dist(P[a][0], P[b][0]) < 40 and top_(a) != top_(b) and dicht(P[a], P[b]) < .35: x, y = sorted((top_(a), top_(b))); baas[y] = x
    return {n: [round(1 + (kans(top_(n)) - .5) * .26, 2), round(1 + (kans(top_(n) + 7) - .5) * .22, 2)] for n in P}

def main():
    H = lees(os.path.join(HIER, 'huizen.txt')); los = int(sys.argv[1]) if len(sys.argv) > 1 else None; uit = [bouw(nr, h, H) for nr, h in H.items()]; R = rijtjes(H)
    for u in uit:
        if u['nr'] in R: u['t'] = R[u['nr']]
    if los: print(json.dumps(next(u for u in uit if u['nr'] == los))); return
    nodig = set(json.dumps(uit).split('"')); json.dump(dict(kleuren={k: v for k, v in KLEUR.items() if k in nodig or k in ('wit', 'groen', 'antraciet', 'beton', 'licht', 'plint', 'zink', 'zinkdak', 'schoorsteen', 'grijs', 'roodbruin')} | dict(grijs=KLEUR['dakgrijs']), huizen=uit, weg=WEG), open(UIT, 'w'), separators=(',', ':'))
    print(len(uit), 'huizen', os.path.getsize(UIT), 'bytes', sum(len(q['d']) for q in uit), 'delen', sum(len(l) for q in uit for e in q['d'] for l in e.get('g', {}).values()), 'openingen'); print('\n'.join(fouten))
main()
