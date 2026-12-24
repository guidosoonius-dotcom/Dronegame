"""Draait na bak.py. Maakt de randen van de fietspaden op de grondkaart glad, legt rode fietsstroken over de kruispunten, trekt de busbaan onder de A9 door, en zoekt uit waar riet langs het water staat.
Leest en schrijft src/amstelveen/stad/data/grond.webp; schrijft src/amstelveen/beeld/data/riet.txt."""
import base64, re, sys, zlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W = Path(__file__).resolve().parents[2]/'src/amstelveen'; G = W/'stad/data/grond.webp'; X0, Y0, MAAT = -396, -388, 816; d = np.asarray(Image.open(G).convert('RGB')).copy(); N = d.shape[0]; PX = N/MAAT
r, g, b = (d[..., i].astype(np.float32)/255 for i in range(3)); water = r > .2; pad = np.where(water, 0, r).clip(0, .051)/.051
# ---- de fietspaden: eerst als vlak met ronde randen, dan de stroken over de weg
glad = nd.gaussian_filter((pad > .5).astype(np.float32), 1.15); pad = np.clip((glad-.5)*1.25+.5, 0, 1)
bron = (W/'stad/kruisen.ts').read_text(); K = 4; vel = Image.new('L', (N*K, N*K)); teken = ImageDraw.Draw(vel); n = 0
for delen in re.findall(r'delen: (\[\[\[.*?\]\]\]), fiets: true', bron):
    for (x0, y0), (x1, y1) in eval(delen):  # onze eigen getallen
        l = np.hypot(x1-x0, y1-y0); dx, dy = (x1-x0)/l, (y1-y0)/l; B = 1.75; hoeken = [(x0-dx*.9-dy*B, y0-dy*.9+dx*B), (x1+dx*.9-dy*B, y1+dy*.9+dx*B), (x1+dx*.9+dy*B, y1+dy*.9-dx*B), (x0-dx*.9+dy*B, y0-dy*.9-dx*B)]; teken.polygon([((x-X0)*PX*K, (y-Y0)*PX*K) for x, y in hoeken], fill=255); n += 1
strook = np.asarray(vel.resize((N, N), Image.BOX)).astype(np.float32)/255; pad = np.maximum(pad, strook)
d[..., 0] = np.where(water, d[..., 0], np.array([0, 3, 6, 10, 13], np.uint8)[np.round(pad*4).astype(int)]); Image.fromarray(d).save(G, lossless=True, quality=100, method=6); print('grond.webp', G.stat().st_size, 'stroken', n)
# ---- de busbaan loopt op de kaart niet door onder het viaduct van de A9: daar was de weg in aanbouw
vel = Image.new('L', (N*K, N*K)); baan = [(190.4, 171.4), (181.4, 148.0), (160.6, 86.2), (157.6, 77)]; rand = []
for i, (x, y) in enumerate(baan): a, c = baan[max(0, i-1)], baan[min(len(baan)-1, i+1)]; l = np.hypot(c[0]-a[0], c[1]-a[1]); dx, dy = (c[0]-a[0])/l, (c[1]-a[1])/l; rand.append([(x+dy*z, y-dx*z) for z in (2.7, -1.9)])  # rechts tot aan de berm, links net vrij van de pijlers
ImageDraw.Draw(vel).polygon([((x-X0)*PX*K, (y-Y0)*PX*K) for x, y in [q[0] for q in rand]+[q[1] for q in rand[::-1]]], fill=255); weg = np.asarray(vel.resize((N, N), Image.BOX)).astype(np.float32)/255; weg = np.round(weg*20)/20
d = np.asarray(Image.open(G).convert('RGB')).copy(); d[..., 2] = np.maximum(d[..., 2], np.round(weg*255)).astype(np.uint8); d[..., 1] = np.minimum(d[..., 1], np.round((1-weg)*255)).astype(np.uint8); Image.fromarray(d).save(G, lossless=True, quality=100, method=6); print('busbaan', int((weg > .5).sum()/PX**2), 'm2'); g, b = (d[..., i].astype(np.float32)/255 for i in (1, 2))
# ---- riet: in het water vlak langs een grazige oever, in slierten, en niet in smalle greppels of bij een brug. De eerste meter is de schuine kant
nat = r > .5; diep = nd.distance_transform_edt(nat)/PX; ij = nd.distance_transform_edt(nat, return_distances=False, return_indices=True); gras = (g > .5)[ij[0], ij[1]] & (b < .3)[ij[0], ij[1]]
ruim = nd.maximum_filter(diep, int(9*PX)) > 3.1; hard = nd.distance_transform_edt(~((b > .4) & ~nat))/PX; rnd = np.random.default_rng(11)
def wolk(s): v = nd.gaussian_filter(rnd.standard_normal((N//4, N//4)), s*PX/4); v = v/v.std(); return np.asarray(Image.fromarray(v.astype(np.float32)).resize((N, N), Image.BILINEAR))
sliert = wolk(7) + .35*wolk(2.2); kan = nat & gras & ruim & (hard > 2.9) & (diep > .92) & (diep < 2.1) & (sliert > .18) & (diep < 1.15+.6*(sliert-.18)); ys, xs = np.nonzero(kan); volg = rnd.permutation(len(ys)); vak = {}; uit = []
for k in volg:
    x, y = X0+(xs[k]+rnd.random())/PX, Y0+(ys[k]+rnd.random())/PX; c = (int(x//.7), int(y//.7))
    if any((x-p)**2+(y-q)**2 < .49 for i in (-1, 0, 1) for j in (-1, 0, 1) for p, q in vak.get((c[0]+i, c[1]+j), ())): continue
    vak.setdefault(c, []).append((x, y)); s = float(sliert[ys[k], xs[k]]); uit.append((round(x*40), round(y*40), round((.62+.30*min(1, (s-.18)/.9)+.22*rnd.random())*1000)))
uit.sort(key=lambda p: (p[0]//1280, p[1]//1280)); a = np.array(uit, '<i2'); z = zlib.compressobj(9, zlib.DEFLATED, -15); p = z.compress(a.tobytes())+z.flush(); (W/'beeld/data/riet.txt').write_bytes(base64.b64encode(p)); print('riet', len(a), 'pollen', len(base64.b64encode(p)), 'tekens')
if len(sys.argv) > 1:
    im = Image.fromarray(np.dstack([d[..., 0]*4, d[..., 1]//2, d[..., 2]//2]).astype(np.uint8)); t = ImageDraw.Draw(im)
    for x, y, m in a: u, v = (x/40-X0)*PX, (y/40-Y0)*PX; t.ellipse((u-2, v-2, u+2, v+2), fill=(255, 220, 60))
    im.transpose(Image.FLIP_TOP_BOTTOM).save(sys.argv[1], quality=85)
