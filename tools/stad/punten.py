"""Zoekt uit de BGT op wat er in het oosten van Gouda op straat staat: palen, bakken, banken, hokjes, stoplichten. Uitvoer: oost.json.
Gebruik: punten.py MAP BANEN UIT. MAP bevat paal.json, straatmeubilair.json en bak.json zoals api.pdok.nl/kadaster/bgt/ogc/v1/collections/<soort>/items ze geeft (EPSG:28992); BANEN is dezelfde json als bij oost.py.
Alleen wat bij de route van de Chocoladefabriek in beeld komt; punten op tien centimeter, in meters ten opzichte van het midden van de stad."""
import sys,json,numpy as np
M,RJ,UIT=sys.argv[1:4]; OX,OY=108500,447230; lijn=np.array(next(b for b in json.load(open(RJ)) if b['id']=='chocola')['p'])
NAAM={'afsluitpaal':'paal','lichtmast':'lamp','verkeersregelinstallatiepaal':'sein','afvalbak':'bak','bank':'bank','abri':'abri','vlaggenmast':'vlag','fietsenrek':'rek','container':'container'}; VER={'lamp':46,'bank':46,'abri':46,'sein':60}
uit={k:[] for k in dict.fromkeys(NAAM.values())}
for n in ('paal','straatmeubilair','bak'):
    for f in json.load(open(f'{M}/{n}.json'))['features']:
        p,g=f['properties'],f['geometry']; k=NAAM.get(p.get('plus_type'))
        if not k or p.get('eind_registratie') or g['type']!='Point': continue
        x,y=g['coordinates'][0]-OX,g['coordinates'][1]-OY
        if x>212 and np.hypot(lijn[:,0]-x,lijn[:,1]-y).min()<VER.get(k,30): uit[k].append([round(x,1),round(y,1)])
for k in uit: uit[k].sort()
json.dump(uit,open(UIT,'w'),separators=(',',':')); print({k:len(v) for k,v in uit.items()})
