#!/usr/bin/env python3
"""Maakt src/stad/data/gevelboek.json: hoe de gevels van Gouda er in het echt uitzien. Gebruik: gevelboek.py WERKMAP DATAMAP

Leest tools/stad/gevelboek.txt (met de hand van foto's overgenomen), WERKMAP/gevelkleur.json (per pandnummer de muurkleur, gemeten in de open schuine luchtfoto's van Beeldmateriaal Nederland
en gecorrigeerd voor zon, schaduw en nevel: [rood, groen, blauw, spreiding, aantal foto's]) en WERKMAP/gebruik.json (per pand volgens de BAG: 0 geen winkel, 1 winkel, 2 horeca).
Uit: {gebruik: een cijfer per pand, huis: {pandnummer: {m muur, v raamvak, s bouwstijlen, en wat verder bekend is}}}. Zie src/stad/gevelboek.ts."""
import base64, collections, json, math, pathlib, struct, sys, zlib

HIER = pathlib.Path(__file__).parent
WERK, DATA = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
MUUR = {n: i for i, n in enumerate('rood bruin donker zwart lichtrood zalm geel beige grauw paars oranje witsteen blauwsteen antraciet grijssteen cremesteen wit creme oker groen blauw roze grijs leisteen zand mos boter terra'.split())}
RUIT = dict(T=0, zes=1, fijn=2, kruis=3, modern=4, lood=5, glas=6, schuif=7)
BOOG = dict(recht=0, getoogd=1, rond=2, flauw=3)
RAND = dict(strek=0, band=1, omlijst=2, blokken=3, kroon=4, witte=5, kleur=6, geen=7)
TOP, LIJST = 'trap sier klok hals tuit recht'.split(), 'wit console tand fronton steen goot plat'.split()
STIJL = 'renaissance ijsselsteen hals klok patricier buitenluik empire donker eclectisch neorenaissance ambacht jugendstil dertig wederopbouw nieuw'.split()
TOT = [1690, 1780, 1790, 1830, 1830, 1880, 1875, 1910, 1905, 1914, 1925, 1920, 1946, 1984, 2100]  # tot welk jaar een stijl voorkomt, zie STIJLEN in stijlen.ts
KAART = {n: 'abcdefghijklmno'[i] for i, n in enumerate(STIJL)}
vakbreed = lambda i: 1.12 if i == 7 else 1.45 + .15 * i + .02 * i * i  # nummer 7 is de smalste, zie SMAL in gevelboek.ts


def lees(naam):
    return zlib.decompress(base64.b64decode((DATA / naam).read_text()), -15)


def panden():
    b = lees('stad.txt'); n = struct.unpack_from('<4sIII', b)[1]
    return [struct.unpack_from('<HHH', b, 16 + i * 6) for i in range(n)]


def gevels():
    b = lees('gevels.txt'); uit = []
    for r in struct.iter_unpack('<12h', b):
        x, y, ex, ey, l, re, piek = (v / 40 for v in r[:7]); uit.append(dict(w=math.hypot(ex - x, ey - y), hoog=min(l, re), nr=r[10] & 0xffff, straat=bool(r[11] & 1), punt=bool(r[11] & 2), recht=bool(r[11] & 4)))
    return uit


def vak(w, n):
    """Het raamvak waarmee de shader precies `n` assen tekent op een gevel van `w` meter; wat het best in het midden valt."""
    goed = [(abs(w / vakbreed(i) - n - .45), i) for i in range(8) if max(1, int(w / vakbreed(i))) == n]
    return min(goed)[1] if goed else None


def kleur(k):
    """Van gemeten kleur naar de muurkleuren die erbij passen. In de luchtfoto zijn alle kleuren bleker, dus telt vooral hoe licht en hoe warm een muur is ten opzichte van de andere."""
    r, g, b, spreid, n = k[:5]; licht, warm = .3 * r + .59 * g + .11 * b, (r - b) / max(r, g, b, 1)
    if warm < -.06: licht, warm = licht * 1.18, warm + .12  # in de schaduw verlicht de blauwe lucht de muur; daar houdt de meting maar half rekening mee
    if licht > 214 and spreid < 3 and n > 2: return ['creme'] if warm > .045 else ['wit']
    if n < 3 or spreid > 1.7: return None
    if licht > 194: return ['creme'] if warm > .06 else ['wit'] if licht > 205 else ['grijs']
    if warm > .14: return ['oranje'] if licht > 158 else ['rood']
    if warm > .085: return ['zalm'] if licht > 182 else ['lichtrood', 'oranje'] if licht > 168 else ['rood'] if licht > 150 else ['bruin', 'rood']
    if licht > 184: return ['beige', 'zalm'] if warm > .035 else ['grijs']
    if licht > 160: return ['grauw', 'beige', 'lichtrood'] if warm > .02 else ['grauw', 'grijs']
    if licht > 118: return ['bruin', 'rood', 'grauw'] if warm > .02 else ['grauw', 'bruin']
    return ['bruin', 'donker', 'donker'] if licht > 82 else ['donker', 'zwart']


def stijlen(jaar, muur, punt):
    """Welke bouwstijlen passen bij het jaar, het materiaal en de vorm van de gevel. Een huis van voor 1700 met een gepleisterde lijstgevel kreeg die gevel meestal pas rond 1800."""
    licht, steen = muur >= 11, muur < 11; past = lambda l: ''.join(c for c in l if TOT[ord(c) - 97] >= jaar)  # een oud huis kan een jongere gevel hebben, andersom niet
    if jaar >= 1968: return 'o'
    if jaar >= 1942: return 'n'
    if jaar >= 1921: return 'm'
    if jaar >= 1914: return 'mk' if steen else past('mlk')
    if jaar >= 1892: return past('klj' if steen else 'ilk')
    if jaar >= 1831: return ('hkj' if jaar > 1872 else 'hk') if steen else past('igf')
    if licht: return 'dfb' if punt and jaar < 1700 else 'dfg' if punt else 'gf'
    if muur in (2, 3): return past('eh' if jaar > 1690 or not punt else 'ca')
    return past(('abc' if punt else 'be') if jaar < 1690 else 'ec' if punt else 'eb')


def boek():
    P, G = panden(), gevels(); best = {}
    for g in G:
        if g['straat'] and g['hoog'] > 3 and (g['nr'] not in best or best[g['nr']]['w'] * (1.4 if best[g['nr']]['punt'] else 1) < g['w'] * (1.4 if g['punt'] else 1)): best[g['nr']] = g
    gemeten = {int(n): k for n, k in json.loads((WERK / 'gevelkleur.json').read_text()).items()}; gebruik = json.loads((WERK / 'gebruik.json').read_text()); assert len(gebruik) == len(P), (len(gebruik), len(P))
    zicht = {int(n): w for n, w in json.loads((WERK / 'gevelbreed.json').read_text()).items()} if (WERK / 'gevelbreed.json').exists() else {}
    huis, raar = {}, []
    for regel in (HIER / 'gevelboek.txt').read_text().splitlines():
        d = regel.split('#')[0].split()
        if not d: continue
        nr, muur, assen, meer = int(d[0]), MUUR[d[1]], d[2], dict(q.split('=') for q in d[3:]); jaar = P[nr][0]; g = best.get(nr); w = zicht.get(nr, g['w'] if g else 0); punt = bool(g and g['punt'])
        h = dict(m=muur, s=KAART[meer.pop('stijl')] if 'stijl' in meer else stijlen(jaar, muur, punt), u=0)
        if assen != '?':
            v = vak(w, int(assen)) if w else None
            if v is None: raar.append(f'{nr}: {assen} assen past niet op {w:.1f} m'); v = min(range(8), key=lambda i: abs(max(1, int(w / vakbreed(i))) - int(assen))) if w else None
            if v is not None: h['v'] = v
        for naam, tabel, sleutel in (('ruit', RUIT, 'r'), ('boog', BOOG, 'b'), ('rand', RAND, 'd')):
            if naam in meer: h[sleutel] = tabel[meer.pop(naam)]
        if 'band' in meer: h['n'] = int(meer.pop('band'))
        if 'lagen' in meer: h['e'] = int(meer.pop('lagen'))  # verdiepingen; zonder dit volgen ze uit de hoogte
        if 'goot' in meer: h['g'] = float(meer.pop('goot'))
        if 'top' in meer: h['t'] = meer.pop('top'); assert h['t'] in TOP
        if 'lijst' in meer: h['l'] = meer.pop('lijst'); assert h['l'] in LIJST
        assert not meer, (nr, meer); huis[nr] = h
    hand = len(huis)
    for nr, k in gemeten.items():
        if nr in huis or P[nr][2]: continue
        n = kleur(k)
        if n: m = MUUR[n[nr * 7919 % 101 % len(n)]]; huis[nr] = dict(m=m, s=stijlen(P[nr][0], m, bool(nr in best and best[nr]['punt'])))
    (DATA / 'gevelboek.json').write_text(json.dumps(dict(gebruik=gebruik, huis={str(n): huis[n] for n in sorted(huis)}), separators=(',', ':')))
    print(f'{len(huis)} huizen, waarvan {hand} met de hand; {gebruik.count("1")} winkels en {gebruik.count("2")} keer horeca'); print('\n'.join(raar))
    print(collections.Counter(list(MUUR)[h['m']] for h in huis.values()).most_common())


boek()
