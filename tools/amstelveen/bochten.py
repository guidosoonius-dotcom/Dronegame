"""Draait na verkeer.py: legt de rondjes door de straten precies op de rijstroken.
Wie linksaf gaat rijdt links, wie rechtsaf gaat rechts, de bochten op het grote kruispunt worden ruimer, bussen krijgen hun eigen strook, de weg naar het zuiden loopt door tot voorbij de kaart, en er komt een rondje bij van oost naar west.
Leest en schrijft src/amstelveen/stad/data/verkeer.json. De getallen zijn afgelezen van de grondkaart (oost, noord in meters)."""
import json
from pathlib import Path
import numpy as np
F = Path(__file__).resolve().parents[2]/'src/amstelveen/stad/data/verkeer.json'; v = json.loads(F.read_text())
if len(v['lijnen']) > 4: raise SystemExit('dit is al gebeurd: draai eerst verkeer.py')
L = [[(l[k]/10, l[k+1]/10) for k in range(0, len(l), 2)] for l in v['lijnen']]
def rechts(p, d):
    """Dezelfde weg, `d` meter naar rechts gezien vanuit de rijrichting."""
    p = [np.array(q, float) for q in p]; uit = []
    for i, q in enumerate(p):
        n = [(lambda e: np.array([e[1], -e[0]])/np.hypot(*e))(b-a) for a, b in ((p[max(0, i-1)], q), (q, p[min(len(p)-1, i+1)])) if np.hypot(*(b-a)) > .01]; m = sum(n); m = m/np.hypot(*m); uit.append(tuple(q+m*d/max(.6, float(m@n[0]))))
    return uit
def rond(a, c, b, straal, n=7):
    """De hoek c tussen a en b als boog."""
    a, b, c = (np.array(q, float) for q in (a, b, c)); u, w = (a-c)/np.hypot(*(a-c)), (b-c)/np.hypot(*(b-c)); half = np.arccos(np.clip(u@w, -1, 1))/2; t = straal/np.tan(half); m = c+(u+w)/np.hypot(*(u+w))*straal/np.sin(half); s, e = c+u*t-m, c+w*t-m; h = np.arccos(np.clip(s@e/straal**2, -1, 1))
    return [tuple(m+(np.sin((1-k/n)*h)*s+np.sin(k/n*h)*e)/np.sin(h)) for k in range(n+1)]
een, twee, bus = L[1], L[2], L[3]; STROOK = 1.7
# het rondje van west naar noord en terug: heen op de linkerstrook, want straks linksaf; terug rechts
nieuw1 = rechts(een[:22]+rond(een[21], (123.1, -112.3), een[25], 16)+een[25:43], -STROOK)+[een[43], een[44]]+rechts(een[45:61]+rond(een[60], een[61], een[62], 12)+een[62:], STROOK)
# de weg naar het zuiden, met een afslag naar het oosten; ver voorbij de kaart keert het verkeer om
naar_zuid = [(101.6, -120), (100.5, -126), (99.2, -132), (96.4, -138), (93.4, -144), (91, -150), (88.8, -156), (87.4, -162), (86.9, -170), (86.3, -178), (85, -186), (83.8, -194), (82.3, -202), (80.7, -210), (79.4, -218), (77.9, -226), (76.3, -234), (75.1, -242), (73.5, -250), (71.8, -258), (70, -266), (68, -274), (65.5, -282), (63.1, -290), (60.8, -298), (58, -306), (55.6, -314), (52.8, -322), (50.2, -330), (48.3, -335.5), (48.2, -340), (50.6, -344), (55.5, -345.9), (62, -345.4), (68, -346.2), (74, -348), (80, -350), (86, -352.3), (92, -355), (98, -358), (104, -362.2), (110, -366.9), (116, -373.5), (122, -380.8), (128, -388), (170, -432), (196, -458)]
uit_zuid = [(204, -459), (207, -452), (200, -444), (174, -423), (134, -389.5), (128, -383), (122, -376), (116, -369.1), (110, -363.1), (104, -358.5), (98, -354.8), (92, -351.6), (86, -349.1), (80, -346.8), (74, -343.8), (68, -339.8), (64, -335.6), (61.3, -331), (60.2, -325), (60.6, -320), (62.6, -314), (65, -306), (67.3, -298), (69.8, -290), (71.8, -282), (74.1, -274), (76.1, -266), (78.1, -258), (79.3, -250), (80.9, -242), (82.5, -234), (83.7, -226), (85.7, -218), (88.1, -210), (90.9, -202), (94, -194), (97, -186), (100.1, -178), (104, -168), (106.3, -162), (108.7, -156), (111.1, -150), (113.4, -144), (115.5, -138), (117.9, -132), (120.6, -125), (124.3, -115)]
heen = rechts(twee[4:25], STROOK)[1:]; terug = rechts(twee[25:44], -STROOK)[:-1]
nieuw2 = uit_zuid+heen+terug+[(106.1, -106)]+naar_zuid
# de bus: heen over de gewone weg, terug over zijn eigen baan
nieuw3 = uit_zuid+rechts(bus[0:20], STROOK)[1:]+bus[20:32]+[(160.6, 86.2), (156, 72.5), (152, 61), (148.4, 50)]+bus[36:38]+[(111.9, -60), (109.7, -66.5), (107.2, -73), (105.7, -81), (104.9, -90), (103.6, -105)]+naar_zuid
# van oost naar west, en ver achter het tweede kruispunt weer terug
van_oost = [(540, -92), (520, -89), (470, -86), (418, -82), (400, -79.1), (380, -76.5), (360, -73.4), (340, -70.5), (320, -67.4), (298, -63.7), (292, -62.6), (286, -61.8), (280, -61.3), (274, -61.2), (268, -61.7), (262, -62.7), (256, -64.2), (250, -66), (244, -68.1), (238, -70.9), (232, -74.3), (226, -78.3), (220, -82.9), (214, -88.3), (208, -93.4), (202, -97.8), (196, -101.9), (190, -105.5), (184, -108), (178, -109), (172, -108.9), (166, -108.2), (160, -106.3), (154, -104.1), (148, -101.6), (142, -98.8)]
naar_oost = [(136, -120.4), (142, -123.2), (148, -125.7), (154, -127.9), (160, -129.1), (166, -129.5), (172, -129.3), (178, -128), (184, -125.7), (190, -122.8), (196, -119.2), (202, -113), (208, -103.9), (214, -94.4), (220, -86.9), (226, -82.4), (232, -80.9), (238, -80.8), (244, -81.2), (250, -81.4), (256, -79.8), (262, -75.9), (268, -72.3), (274, -68.7), (280, -65.7), (286, -64.4), (292, -65.1), (298, -66.3), (320, -70.3), (340, -73.3), (360, -76.3), (380, -79.3), (400, -81.5), (418, -84.7), (470, -94), (520, -103), (541, -105), (546, -98)]
nieuw4 = van_oost+rechts(een[62:], -STROOK)+rechts(een[:22], STROOK)+naar_oost
v['lijnen'] = [v['lijnen'][0]]+[[round(float(c)*10) for q in l for c in q] for l in (nieuw1, nieuw2, nieuw3, nieuw4)]
for w in v['wie']:
    if w[0]: w[1] = 0
lang = lambda l: round(sum(np.hypot(l[k]-l[k-2], l[k+1]-l[k-1]) for k in range(2, len(l), 2))/10)
F.write_text(json.dumps(v, separators=(',', ':'))); print('rondjes', [lang(l) for l in v['lijnen']], 'm')
