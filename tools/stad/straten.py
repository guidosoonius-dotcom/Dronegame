# Straatnamen in het speelveld: per naam de lijnen uit het NWB, in decimeters oost en noord. Gebruik: straten.py WERKMAP UITMAP
import json,math,sys
W,O=sys.argv[1:3]; OX,OY=108500,447230; VAK=(-350,-350,545,350) # west, zuid, oost, noord
def dun(p,e=.4): # laat punten weg die toch op de lijn liggen
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; l=math.hypot(bx-ax,by-ay) or 1; d=[abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/l for x,y in p[1:-1]]; i=max(range(len(d)),key=d.__getitem__)
    return [p[0],p[-1]] if d[i]<e else dun(p[:i+2],e)[:-1]+dun(p[i+1:],e)
uit={}
for f in json.load(open(f'{W}/city/nwb.json'))['features']:
    naam=(f['properties'].get('sttNaam') or '').strip(); g=f['geometry']
    if not naam: continue
    for l in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
        p=[(c[0]-OX,c[1]-OY) for c in l]
        if not any(VAK[0]<x<VAK[2] and VAK[1]<y<VAK[3] for x,y in p): continue
        uit.setdefault(naam,[]).append([round(v*10) for q in dun(p) for v in q])
json.dump(dict(sorted(uit.items())),open(f'{O}/straten.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(uit),'straten',sum(len(l)//2-1 for v in uit.values() for l in v),'stukken')
