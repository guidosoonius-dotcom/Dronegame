"""Zoekt uit de BGT op wat er langs een route in Gouda op straat staat: palen, bakken, banken, hokjes, stoplichten. Uitvoer: oost.json en noord.json.
Gebruik: punten.py MAP BANEN UIT [ROUTE,ROUTE [VANAF]]. MAP bevat paal.json, straatmeubilair.json en bak.json zoals api.pdok.nl/kadaster/bgt/ogc/v1/collections/<soort>/items ze geeft (EPSG:28992); BANEN is dezelfde json als bij oost.py.
Alleen wat langs die routes in beeld komt (standaard chocola, en dan pas oostelijk van 212 m); een kaart in meer stukken heet paal_1.json, paal_2.json enzovoort. Punten op tien centimeter, in meters ten opzichte van het midden van de stad."""
import sys,json,glob,numpy as np
M,RJ,UIT=sys.argv[1:4]; WIE=(sys.argv[4] if len(sys.argv)>4 else 'chocola').split(','); VANAF=float(sys.argv[5]) if len(sys.argv)>5 else -999 if len(sys.argv)>4 else 212; OX,OY=108500,447230; lijn=np.concatenate([np.array(b['p']) for b in json.load(open(RJ)) if b['id'] in WIE])
NAAM={'afsluitpaal':'paal','lichtmast':'lamp','verkeersregelinstallatiepaal':'sein','afvalbak':'bak','bank':'bank','abri':'abri','vlaggenmast':'vlag','fietsenrek':'rek','container':'container'}; VER={'lamp':46,'bank':46,'abri':46,'sein':60}
uit={k:[] for k in dict.fromkeys(NAAM.values())}
for n in ('paal','straatmeubilair','bak'):
    for f in [f for m in sorted(glob.glob(f'{M}/{n}.json')+glob.glob(f'{M}/{n}_*.json')) for f in json.load(open(m))['features']]:
        p,g=f['properties'],f['geometry']; k=NAAM.get(p.get('plus_type'))
        if not k or p.get('eind_registratie') or g['type']!='Point': continue
        x,y=g['coordinates'][0]-OX,g['coordinates'][1]-OY
        if x>VANAF and np.hypot(lijn[:,0]-x,lijn[:,1]-y).min()<VER.get(k,30): uit[k].append([round(x,1),round(y,1)])
for k in uit: uit[k]=sorted(map(list,{tuple(p) for p in uit[k]}))
json.dump(uit,open(UIT,'w'),separators=(',',':')); print({k:len(v) for k,v in uit.items()})
