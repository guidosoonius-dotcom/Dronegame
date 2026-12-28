"""De stationsbuurt achter de singel, die je aan het eind van de Kleiweg ziet liggen: echte panden als eenvoudige blokken met een dak. Alleen beeld, voor src/beeld/noordrand.ts.
Gebruik: noordrand.py MAP_MET_3DBAG_TEGELS BOMEN.json UIT.ts   (tegels van haal_3dbag.sh, x 108200 tot en met 108600, y 447600 tot en met 447900; bomen: vegetatieobject_punt van de BGT voor hetzelfde vak)
Per blok zeven getallen: oost en noord in decimeters, lengte langs de nok, diepte, goot en nok in decimeters, en de hoek van de nok in graden. Een pand met uitbouwen of een toren wordt in hooguit vijf blokken geknipt. Het laatste blok is de spoordijk, met nok 0: twee meter boven de straat volgens de hoogtekaart AHN."""
import json, glob, sys, math
import numpy as np, cv2
IN, BOOM, UIT = sys.argv[1:4]; OX, OY = 108500, 447230; X0, Y0, X1, Y1 = -200, 440, 200, 760; R = .5; blokken = []; zien = set()

def grootste(m):
    """De grootste rechthoek vol enen in een masker: (rij0, rij1, kolom0, kolom1)."""
    H, W = m.shape; h = np.zeros(W + 1, int); best = (0, None)
    for j in range(H):
        h[:W] = np.where(m[j], h[:W] + 1, 0); st = []
        for i in range(W + 1):
            s = i
            while st and st[-1][1] >= h[i]:
                s, q = st.pop(); A = q * (i - s)
                if A > best[0]: best = (A, (j - q + 1, j + 1, s, i))
            st.append((s, h[i]))
    return best

for f in sorted(glob.glob(IN + '/*.json')):
    d = json.load(open(f)); T = d['metadata']['transform']
    for F in d['features']:
        V = np.array(F['vertices'], float) * T['scale'] + T['translate']; O = F['CityObjects']; huis = next((k for k, o in O.items() if o['type'] == 'Building'), None)
        if huis is None or huis in zien: continue
        zien.add(huis); maaiveld = O[huis]['attributes'].get('b3_h_maaiveld') or 0; vlakken = []
        for o in O.values():
            for g in o.get('geometry', []):
                if str(g['lod']) != '2.2': continue
                for schil, waarden in zip(g['boundaries'], g['semantics']['values']):
                    for v, w in zip(schil, waarden):
                        if w is not None and g['semantics']['surfaces'][w]['type'] == 'RoofSurface': vlakken.append([V[r] for r in v])
        if not vlakken: continue
        al = np.vstack([v[0] for v in vlakken]); P = al[:, :2] - [OX, OY]; mid = (P.min(0) + P.max(0)) / 2
        if not (X0 < mid[0] < X1 and Y0 < mid[1] < Y1): continue
        (cx, cy), (w, h), hoek = cv2.minAreaRect(P.astype(np.float32)); a = math.radians(hoek); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); lok = np.stack([(P - [cx, cy]) @ u, (P - [cx, cy]) @ v], 1); n0 = lok.min(0); N = np.ceil((lok.max(0) - n0) / R).astype(int) + 1
        Z = np.zeros((N[1], N[0])); helling = np.zeros(2); schuin = totaal = 0
        for r in vlakken:
            q = r[0]; n = np.zeros(3)
            for i in range(len(q)): n += np.cross(q[i - 1] - q[0], q[i] - q[0])
            opp = np.linalg.norm(n) / 2
            if opp < .5 or abs(n[2]) < 1e-6: continue
            n /= np.linalg.norm(n); n *= np.sign(n[2]); p2 = q[:, :2] - [OX, OY] - [cx, cy]; L = np.stack([p2 @ u, p2 @ v], 1); m = np.zeros(Z.shape, np.uint8); cv2.fillPoly(m, [np.round((L - n0) / R * 16).astype(np.int32)], 1, shift=4)
            for g in r[1:]: g2 = g[:, :2] - [OX, OY] - [cx, cy]; cv2.fillPoly(m, [np.round((np.stack([g2 @ u, g2 @ v], 1) - n0) / R * 16).astype(np.int32)], 0, shift=4)
            j, i = np.nonzero(m); lx, ly = i * R + n0[0], j * R + n0[1]; wx, wy = lx * u[0] + ly * v[0], lx * u[1] + ly * v[1]; z = q[0][2] - (n[0] * (wx - (q[0][0] - OX - cx)) + n[1] * (wy - (q[0][1] - OY - cy))) / n[2] - maaiveld; Z[j, i] = np.maximum(Z[j, i], z)
            vl = opp * n[2]; totaal += vl
            if .25 < math.hypot(n[0], n[1]) < .97: schuin += vl; t = 2 * math.atan2(n @ [*v, 0], n @ [*u, 0]); helling += vl * np.array([math.cos(t), math.sin(t)])
        if totaal < 32: continue
        plat = schuin < .4 * totaal; langs_u = math.cos(math.atan2(helling[1], helling[0])) < 0 # de helling ligt dwars op de nok
        M = Z > 1.8
        if M.sum() * R * R < 32: continue
        over = M.copy(); start = over.sum(); delen = []
        for _ in range(5):
            if plat and delen == [] and np.ptp(np.percentile(Z[M], [6, 94])) > 4.5: klasse = (Z > np.percentile(Z[M], 94) - 2.5) & over # eerst de toren
            else: klasse = over
            klein = cv2.morphologyEx(klasse.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) & M; A, r = grootste(klein)
            if r is None or A * R * R < max(18, .1 * start * R * R): break
            j0, j1, i0, i1 = r; stuk = Z[j0:j1, i0:i1]; stuk = stuk[stuk > 1.8]; delen.append((j0, j1, i0, i1, stuk)); over[j0:j1, i0:i1] = False
            if over.sum() < .12 * start: break
        for j0, j1, i0, i1, s in delen:
            lx, ly = (i0 + i1) / 2 * R + n0[0], (j0 + j1) / 2 * R + n0[1]; x, y = cx + lx * u[0] + ly * v[0], cy + lx * u[1] + ly * v[1]; W, D = (i1 - i0) * R, (j1 - j0) * R; top, half = np.percentile(s, 97), np.median(s); g = hoek
            if plat or top - half < .7: goot = nok = half
            else: goot, nok = max(.42 * top, min(.92 * top, 2 * half - top)), top
            if not plat and not langs_u or plat and D > W: W, D, g = D, W, hoek + 90
            blokken.append([round(x * 10), round(y * 10), round(W * 10), round(D * 10), round(goot * 10), round(nok * 10), round((g + 90) % 180 - 90)])
blokken.sort(key=lambda b: (b[1], b[0])); blokken.append([250, 6235, 4300, 270, 19, 0, -8])
bomen = sorted({(round(x - OX), round(y - OY)) for x, y in (f['geometry']['coordinates'][:2] for f in json.load(open(BOOM))['features'] if not f['properties'].get('eind_registratie')) if X0 < x - OX < X1 and 531 < y - OY < Y1}, key=lambda b: (b[1], b[0]))
print(len(zien), 'panden,', len(blokken), 'blokken,', len(bomen), 'bomen')
open(UIT, 'w').write('// De stationsbuurt achter de singel, zoals je hem aan het eind van de Kleiweg ziet liggen: echte panden uit 3DBAG als eenvoudige blokken met een dak. Gemaakt met tools/stad/noordrand.py; per blok oost, noord, lengte langs de nok, diepte, goot en nok in decimeters, en de hoek van de nok in graden.\nexport const NOORDRAND = [' + ','.join(str(q) for b in blokken for q in b) + '];\n/** De bomen daar, uit de BGT: oost en noord in meters. */\nexport const NOORDBOMEN = [' + ','.join(f'{x},{y}' for x, y in bomen) + '];\n')
