"""Wat er in Waddinxveen met de hand op straat en in de tuinen bij komt: python3 -I tools/waddinxveen/straatbeeld.py

Leest tools/waddinxveen/straatbeeld.txt en, als dat er is, tuinen_langs.json (uit tuinkaart.py). Schrijft src/waddinxveen/stad/data/straatbeeld.json (wat het spel tekent) en tools/waddinxveen/bakgroen.json (bomen en grond, voor bak.py).

Een regel is `soort instellingen : x,y x,y ...`, met plekken in meters oost en noord. Achter # staat uitleg.
  auto GRADEN : x,y ...           geparkeerde auto's, met hun lengte in die richting (0 is oost, tegen de klok in)
  fiets GRADEN : x,y ...          losse fietsen
  plek SOORT GRADEN : x,y ...     straatmeubilair, met de nummers uit stad/spullen.ts
  heg HOOG DIK BLAD : x,y x,y ..  een heg langs een lijn
  struik STRAAL HOOG BLAD : x,y . struiken
  perk DICHT gras=.5 wit=.2 : ... een vak met planten, als veelhoek
  hek HOOG KLEUR : x,y x,y ...    een laag hekje
  muur HOOG DIK KLEUR : x,y ...   een laag muurtje
  pot STRAAL HOOG BLAD : x,y ...  een boompje in een donkere pot
  bak STRAAL HOOG BLAD : x,y ...  een plantenbak met een struik erin
  paal HOOG DIK KLEUR : x,y ...   een meerpaal in het water, met de top op HOOG
  balk HOOG DIK KLEUR : x,y ...   een lange balk op die hoogte, zoals een wrijfhout langs de kade
  scherm HOOG : x,y x,y ...       een glazen windscherm
  boom STRAAL SOORT : x,y ...     bomen, voor de bakoven
  grond SOORT : x,y ...           een stuk grond, voor de bakoven: klinkers gras tegels grind asfalt straatklinkers, en plein (straatklinkers waar geen groen is)
  weg SOORT : x,y ...             haalt uit leven.txt weg wat er binnen een meter van die plek staat
  wis SOORT : x,y ...             haalt uit plekken.txt weg wat er binnen drie meter van die plek staat
  verleg SOORT DX DY [DRAAI [LANG]] : x,y ...   schuift een loper uit leven.txt opzij, draait hem (graden erbij) en maakt zijn pad zo lang
  kap : x,y ...                   haalt een boom weg, voor de bakoven"""
import base64,json,math,random,struct,zlib
from pathlib import Path
H=Path(__file__).resolve().parent; D=H.parent.parent/'src/waddinxveen/stad/data'
BLAD=dict(koper=0,brons=2,bloesem=3,paars=4,buxus=5,bamboe=6,liguster=7,klimop=8,geelgroen=9,rood=10,donker=11); PLANT=dict(gras=0,pluim=1,lavendel=2,wit=3,roze=4,hortensia=5)
KLEUR=dict(wit=[236,236,230],zwart=[42,44,46],groen=[34,62,46],staal=[176,182,184],hout=[128,104,82],roodbruin=[112,82,72],rood=[128,78,62],grijs=[168,168,162],beton=[178,176,168],geel=[196,168,120])
b=zlib.decompress(base64.b64decode((D/'leven.txt').read_text()),-15); LEVEN=struct.unpack('<%dh'%(len(b)//2),b)
uit=dict(plekken=[],leven=[],weg=[],wis=[],heg=[],struik=[],perk=[],hek=[],muur=[],pot=[],bak=[],paal=[],balk=[],scherm=[],verleg=[]); bak=dict(bomen=[],grond=[],kap=[],vrij=[]); r=random.Random(7); rond=lambda x:round(float(x),2)
def regel(s,n):
    kop,_,rest=s.partition(':'); k,*a=kop.split(); P=[[rond(q) for q in p.split(',')] for p in rest.split()]; assert P and all(len(p)==2 for p in P),(n,s)
    if k in('auto','fiets','plek'):
        soort=int(a[0]) if k=='plek' else 30; w=math.radians(float(a[-1]))
        for x,y in P:
            if k=='fiets': uit['leven'].append([17,rond(x+r.uniform(-.06,.06)),rond(y+r.uniform(-.06,.06)),0,rond(w+r.uniform(-.09,.09)),0,0])
            elif k=='auto': uit['plekken'].append([30,rond(x+r.uniform(-.08,.08)),rond(y+r.uniform(-.08,.08)),rond(w+(math.pi if r.random()<.35 else 0)+r.uniform(-.025,.025)),0])
            else: uit['plekken'].append([soort,x,y,rond(w),0])
    elif k=='heg': uit['heg'].append([float(a[0]),float(a[1]),BLAD[a[2]],P])
    elif k=='struik': uit['struik']+=[[x,y,rond(float(a[0])*r.uniform(.88,1.12)),float(a[1]),BLAD[a[2]]] for x,y in P]
    elif k=='perk': uit['perk'].append([float(a[0]),[[PLANT[q.split('=')[0]],float(q.split('=')[1])] for q in a[1:]],P])
    elif k in('hek','muur'): uit[k].append([*(float(q) for q in a[:-1]),KLEUR[a[-1]],P])
    elif k in('pot','bak'): uit[k]+=[[x,y,rond(float(a[0])*r.uniform(.9,1.1)),rond(float(a[1])*r.uniform(.92,1.08)),BLAD[a[2]]] for x,y in P]
    elif k=='paal': uit['paal']+=[[float(a[0]),float(a[1]),KLEUR[a[2]],x,y] for x,y in P]
    elif k=='balk': uit['balk'].append([float(a[0]),float(a[1]),KLEUR[a[2]],P])
    elif k=='scherm': uit['scherm'].append([float(a[0]),P])
    elif k=='boom': bak['bomen']+=[[x,y,rond(float(a[0])*r.uniform(.9,1.1)),int(a[1])] for x,y in P]
    elif k=='grond': bak['grond'].append([a[0],P])
    elif k in('weg','wis'): uit[k]+=[[int(a[0]),x,y] for x,y in P]
    elif k=='kap': bak['kap']+=P
    elif k=='verleg':
        for x,y in P:
            i=min((i for i in range(0,len(LEVEN),7) if LEVEN[i]==int(a[0])),key=lambda i:math.hypot(LEVEN[i+1]/40-x,LEVEN[i+2]/40-y)); q=LEVEN[i:i+7]; assert math.hypot(q[1]/40-x,q[2]/40-y)<1.2,(n,s,q[1]/40,q[2]/40)
            uit['verleg'].append([i,round(q[1]+float(a[1])*40),round(q[2]+float(a[2])*40),round(q[4]+math.radians(float(a[3]) if len(a)>3 else 0)*400),round(float(a[4])*40) if len(a)>4 else q[5]])
    else: raise SystemExit(f'regel {n}: {s}')
for n,s in enumerate((H/'straatbeeld.txt').read_text().splitlines(),1):
    if s:=s.split('#')[0].strip(): regel(s,n)
T=H/'tuinen_langs.json'
if T.exists():
    t=json.loads(T.read_text())
    for k,v in t.items(): (bak if k in bak else uit)[k]+=v
# waar al een struik of heg staat hoeft de bakoven er geen uit de hoogtemeting te halen
bak['vrij']=[[x,y,rond(s+.7)] for x,y,s,*_ in uit['struik']]+[[rond(a[0]+(b[0]-a[0])*t/n),rond(a[1]+(b[1]-a[1])*t/n),1.1] for *_,l in uit['heg'] for a,b in zip(l,l[1:]) for n in[max(1,round(math.dist(a,b)))] for t in range(n+1)]
(D/'straatbeeld.json').write_text(json.dumps(uit,separators=(',',':'))); (H/'bakgroen.json').write_text(json.dumps(bak,separators=(',',':')))
print({k:len(v) for k,v in {**uit,**bak}.items()},(D/'straatbeeld.json').stat().st_size,'bytes')
