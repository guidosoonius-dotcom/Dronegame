"""Maakt de beelden van het laadscherm uit drie schermbeelden van het startscherm (goud, pijpaarde en het witte kleimodel) en het dronebeeldje.

    python3 -I tools/stad/laadbeeld.py MAP [amstelveen]

MAP bevat laad_goud.png, laad_pijpaarde.png, laad_klei.png (1600 x 1200, zonder lijn, drone, vogels en vlokken) en drone.png met doorzichtige rand.
De camera is die van Menubeeld: het beeld is precies zo breed als het scherm en staat verticaal in het midden. Zo valt het naadloos samen met het startscherm.
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

UIT = Path(__file__).resolve().parents[2] / ('src/amstelveen/scherm/beeld' if 'amstelveen' in sys.argv[2:] else 'src/scherm/beeld')

def klei(b):
    """Papier in plaats van grijs, met wat meer tekening in de huizen: donker wordt warm bruin, licht wordt het crème van de menu's."""
    g = b.convert('L').filter(ImageFilter.UnsharpMask(26, 90, 0)).filter(ImageFilter.UnsharpMask(2, 60, 0)); punten = [(0, (92, 62, 58)), (96, (140, 106, 98)), (150, (194, 166, 150)), (186, (234, 211, 189)), (205, (244, 228, 208)), (255, (255, 246, 232))]
    def kanaal(k):
        uit = []
        for v in range(256):
            for (a, p), (c, q) in zip(punten, punten[1:]):
                if a <= v <= c: uit.append(round(p[k] + (q[k] - p[k]) * (v - a) / (c - a))); break
        return uit
    return Image.merge('RGB', [g.point(kanaal(k)) for k in range(3)])

if __name__ == '__main__':
    bron = Path(sys.argv[1]); UIT.mkdir(parents=True, exist_ok=True)
    for naam, uit, q in (('klei', 'klei', 50), ('goud', 'goud', 54), ('pijpaarde', 'pijpaarde', 54)):
        b = Image.open(bron / f'laad_{naam}.png').convert('RGB'); b = klei(b) if naam == 'klei' else b
        b.save(UIT / f'{uit}.avif', quality=q, speed=2); print(uit, (UIT / f'{uit}.avif').stat().st_size)
    if 'amstelveen' in sys.argv[2:]: sys.exit() # de drone is dezelfde
    d = Image.open(bron / 'drone.png').convert('RGBA'); d = d.crop(d.getbbox()); d = d.resize((400, round(400 * d.height / d.width)), Image.LANCZOS)
    d.save(UIT / 'drone.webp', quality=84, method=6); print('drone', d.size, (UIT / 'drone.webp').stat().st_size)
