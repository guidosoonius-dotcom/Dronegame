# Maakt van drie zware modellen (GLB, uit Higgsfield) lichte: het vliegtuig, de wilde eend en de tuinkabouter. Hun plaatjes liggen met alle losse teksten in één webp.
# python3 tools/amstelveen/beelden.py MAP_MET_GLB TUSSENMAP vliegtuig eend kabouter   mag tegelijk, elk in een eigen opdracht
# python3 tools/amstelveen/beelden.py MAP_MET_GLB TUSSENMAP pak                       legt alles in data/beelden.txt en data/beelden.webp
import json, os, sys
import numpy as np

# as en maat: hoe lang of hoog in meters. half: de linkerhelft wordt gespiegeld. vlak: hoeveel driehoeken, plaat: hoeveel beeldpunten, per vorm. laagste: van hoe diep onder je je hem kunt zien.
W = dict(
    vliegtuig=dict(as_=1, maat=37.6, half=1, vlak=[2800], plaat=[512], laagste=-1.),
    eend=dict(as_=1, maat=.60, half=1, vlak=[900, 190], plaat=[256, 256], laagste=-.1),
    kabouter=dict(as_=2, maat=.86, half=0, vlak=[3000], plaat=[512], laagste=-.35),
)
PLEK = {('vliegtuig', 0): (0, 0), ('kabouter', 0): (512, 0), ('eend', 0): (0, 512), ('eend', 1): (256, 512)}
# Losse teksten: plek, maat, letters en kleuren. src/amstelveen/beeld/beelden.ts weet waar ze liggen.
TEKST = [((512, 512, 512, 64), '=SOM(A1:A9)', 60, (255, 255, 255), (0, 0, 0)), ((512, 576, 512, 64), '=SUM(A1:A9)', 60, (255, 255, 255), (0, 0, 0)),
         ((512, 640, 256, 32), '87 JAARAFSLUITING', 23, (255, 176, 32), (6, 6, 7)), ((768, 640, 256, 32), '87 YEAR-END CLOSE', 23, (255, 176, 32), (6, 6, 7)), ((512, 672, 256, 32), 'AMSTELVEEN', 25, (255, 176, 32), (6, 6, 7)),
         ((768, 672, 128, 64), 'BEZOEKER', 15, (20, 34, 70), (244, 244, 240)), ((896, 672, 128, 64), 'VISITOR', 17, (20, 34, 70), (244, 244, 240))]


def maak(glb, tussen, naam):
    import modelleer as m
    from scipy import ndimage as nd
    w = W[naam]; L = w['maat']; o = m.lees(f'{glb}/{naam}.glb'); m.naar_maat(o, L, w['as_']); V, F = m.los(o, L * 4e-5); zie = m.zichtbaar(V, F, laagste=w['laagste'], n=70); HV, HF = m.schoon(V, F[zie]); HN, _ = m.normaal(HV, HF); B, G = m.halveer(HV, HF, L * 4e-4) if w['half'] else (HV, HF); uit = dict(lod=[]); beeld = {}
    for k, (n, t) in enumerate(zip(w['vlak'], w['plaat'])):
        P, D = m.lichter(B, G, n // (1 + w['half']), midden=False); P[abs(P[:, 0]) < L * 6e-4, 0] = 0; N = m.gladde_normaal(P, D, HV, HN, straal=L * (.008 if k == 0 else .02)); bak = t * 2; (kaart,), info = m.klap_uit([(P, D, N, 1.)], bak, 6); vm, ix, uv = kaart
        a = m.trek_over(o, P[vm], ix, uv, bak, 'kleur', ver=L * .012, uit=L * .008, rand=0); vol = a[..., :3].max(-1) > 1e-4; vol = nd.binary_opening(vol) | (vol & ~nd.binary_dilation(nd.binary_opening(vol), iterations=2)); vol = nd.binary_erosion(vol) | (vol & ~nd.binary_dilation(nd.binary_erosion(vol), iterations=2)); a = a[..., :3][tuple(nd.distance_transform_edt(~vol, return_distances=False, return_indices=True))]; beeld[f'k{k}'] = a.reshape(t, 2, t, 2, 3).mean((1, 3)); uit['lod'].append((P[vm].round(5).tolist(), N[vm].round(4).tolist(), uv.round(6).tolist(), ix.tolist())); print(naam, k, len(D), info, flush=True)
    json.dump(uit, open(f'{tussen}/{naam}.json', 'w')); np.savez_compressed(f'{tussen}/{naam}.npz', **beeld)


def pak(tussen):
    from PIL import Image, ImageDraw, ImageFont
    import inpakken as p
    blad = np.zeros((768, 1024, 3), np.float32); kop, delen = [], []; wissel, teken = [0, 2, 1], [1, 1, -1]
    for naam, w in W.items():
        d = json.load(open(f'{tussen}/{naam}.json')); z = np.load(f'{tussen}/{naam}.npz'); lod = []
        for k, (P, N, uv, ix) in enumerate(d['lod']):
            x, y = PLEK[naam, k]; a = z[f'k{k}']; t = len(a); blad[y:y + t, x:x + t] = a; m, b = p.vorm(np.array(P)[:, wissel] * teken, np.array(N)[:, wissel] * teken, (np.array(uv) * t + [x, y]) / [1024, 768], np.array(ix)); lod.append(m); delen.append(b)
        kop.append(dict(naam=naam, half=w['half'], lod=lod))
    for (x, y, w, h), s, maat, kleur, achter in TEKST: # vier keer te groot tekenen en verkleinen
        i = Image.new('RGB', (w * 4, h * 4), achter); t = ImageDraw.Draw(i)
        if h == 64 and w == 128: t.rectangle([0, 0, w * 4, 72], fill=(0, 74, 160)); t.rectangle([24, 96, 128, 232], fill=(206, 210, 214)); t.ellipse([52, 112, 100, 160], fill=(92, 100, 112)); t.rectangle([40, 172, 112, 232], fill=(92, 100, 112)); t.text((326, 164), s, font=ImageFont.truetype(p.VET, maat * 4), fill=kleur, anchor='mm')
        else: t.text((w * 2, h * 2.12), s, font=ImageFont.truetype(p.VET, maat * 4), fill=kleur, anchor='mm')
        blad[y:y + h, x:x + w] = np.asarray(i.resize((w, h), Image.LANCZOS), np.float32) / 255
    p.schrijf('beelden', kop, delen); p.plaatje('beelden', blad, 86)


if __name__ == '__main__':
    glb, tussen, *namen = sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.makedirs(tussen, exist_ok=True)
    if namen == ['pak']: pak(tussen)
    else: [maak(glb, tussen, n) for n in namen]
