"""Maakt de rondjes waar in Waddinxveen auto's en fietsers over rijden. Uitvoer: src/waddinxveen/stad/data/verkeer.json, met per rondje punten in decimeters (oost, noord), in de rijrichting.
Gebruik: python3 -I tools/waddinxveen/verkeer.py WERKMAP UIT.json. De assen van de wegen komen uit het Nationaal Wegenbestand, de rijstroken op de kruising bij de hefbrug zijn nagemeten op de luchtfoto, en de fietsers volgen de rode paden uit de gebakken grondkaart. Buiten de kaart keren ze om.
Auto's: 0 Brugweg en Kerkweg-Oost, 1 de Henegouwerweg rechtdoor, 2 vanuit het noorden de brug op en weer terug, 3 vanuit het zuiden de Brugweg op en weer terug, 4 Oranjelaan en Noordkade, 5 van de overweg naar het Raadhuisplein, 6 de Oude Dreef onder het spoor door tot de rotonde bij de Wokkels, 7 de trekker, die op de Brugweg heen en weer rijdt en bij nummer 34 keert.
Fietsers: 0 over de brug van de Brugweg naar de rotonde, 1 langs de Henegouwerweg."""
import sys,json,heapq,re,math,numpy as np; from pathlib import Path; from PIL import Image; from scipy import ndimage as nd
S,U=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY=104890,450700; DATA=U.parent
NWB=json.loads((S/'city/nwb.json').read_text())['features']
def weg(i,terug=False): g=NWB[i]['geometry']; c=g['coordinates']; c=[q for a in c for q in a] if g['type'].startswith('Multi') else c; p=[(a[0]-OX,a[1]-OY) for a in c]; return p[::-1] if terug else p
def rij(*n): # een reeks wegvakken achter elkaar; een negatief nummer is andersom (en 0 bestaat hier niet)
    uit=[]
    for i in n: q=weg(abs(i),i<0); uit+=q[1:] if uit else q
    return uit
def fijn(p,stap=2.): p=np.array(p,float); p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.05]]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=np.linspace(0,s[-1],int(s[-1]/stap)+2); return np.stack([np.interp(t,s,p[:,i]) for i in(0,1)],1)
def opzij(p,r): # r meter naar rechts; r mag ook een functie van de plek zijn
    p=fijn(p); p=np.stack([nd.gaussian_filter1d(p[:,k],1.2,mode='nearest') for k in(0,1)],1); t=np.gradient(p,axis=0); t/=np.maximum(np.hypot(*t.T),1e-6)[:,None]; r=np.array([r(*q) for q in p]) if callable(r) else np.full(len(p),r); return [tuple(q) for q in p+np.stack([t[:,1],-t[:,0]],1)*r[:,None]]
def rond(p,glad,stap=1.): # gesloten, gelijkmatig en zonder knikken
    p=np.array(p,float); p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.05]]; p=np.vstack([p,p[:1]]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=np.arange(0,s[-1],stap); return np.stack([nd.gaussian_filter1d(np.interp(t,s,p[:,k]),glad,mode='wrap') for k in(0,1)],1)
def dun(p,fout=.04): # laat punten weg die je niet mist
    houd=np.zeros(len(p),bool); stapel=[(0,len(p)-1)]; houd[[0,-1]]=True
    while stapel:
        a,b=stapel.pop()
        if b-a<2: continue
        d=p[b]-p[a]; l=np.hypot(*d) or 1; q=np.abs((p[a+1:b,0]-p[a,0])*d[1]-(p[a+1:b,1]-p[a,1])*d[0])/l; k=int(q.argmax())
        if q[k]>fout or b-a>14: k=k if q[k]>fout else (b-a)//2; houd[a+1+k]=True; stapel+=[(a,a+1+k),(a+1+k,b)]
    return p[houd]
def keer(a,b,r=16): # buiten beeld een ruime lus van het eind van de ene rijstrook naar het begin van de andere: a is het laatste punt met zijn richting, b het eerste van de terugweg
    a,b=np.array(a,float),np.array(b,float); d=a[1]-a[0]; d/=np.hypot(*d); n=np.array([-d[1],d[0]]); m=(a[1]+b[0])/2+d*r*1.7; return [tuple(m+r*(math.cos(t)*-n+math.sin(t)*d)) for t in np.linspace(-.5,math.pi+.5,16)]
tussen=lambda p,as_,a,b:[q for q in p if min(a,b)<=q[as_]<=max(a,b)]
# --- de Brugweg: de middellijn en de rode stroken staan in src/waddinxveen/stad/brugweg.ts
LIJN=np.array(json.loads('['+re.search(r'const LIJN[^=]*= \[(.*?)\n\];',(DATA.parent/'brugweg.ts').read_text(),re.S)[1].strip().rstrip(',')+']'),float)
def brugweg(x,o): y=np.interp(x,LIJN[:,0],LIJN[:,1]); dy=(np.interp(x+1.5,LIJN[:,0],LIJN[:,1])-np.interp(x-1.5,LIJN[:,0],LIJN[:,1]))/3; l=math.hypot(1,dy); return (x-dy/l*o,y+o/l)
strook=lambda x,k:float(np.interp(x,LIJN[:,0],LIJN[:,k]))
BW=[float(x) for x in np.arange(260,799,4)]; ver=[q for q in weg(472) if 803<q[0]<930]
halve=lambda x:(max(strook(x,2),-2.3)+strook(x,5))/2 # het midden van de hele weg, met de stroken erbij
def baan(x,k,o): t=min(1,max(0,(x-361)/11.8)); return (strook(x,3)*.46 if k<0 else strook(x,4)*.5)*(1-t)+(halve(x)+k*o)*t # op de helling (tot x=361) rijd je tussen de middenstreep en de rode strook, verderop half over de strook
heen_oost=[brugweg(x,baan(x,-1,1.15)) for x in BW]+opzij(ver,1.3); terug_west=opzij(ver[::-1],1.3)+[brugweg(x,baan(x,1,1.15)) for x in BW[::-1]]
oostkeer=keer(heen_oost[-2:],terug_west[:2])
# --- de brug zelf, met dezelfde maten als src/waddinxveen/stad/hefbrug.ts
BX,BY,BH=199.25,169.33,-.1753; brug=lambda u,z:(BX+u*math.cos(BH)+z*math.sin(BH),BY+u*math.sin(BH)-z*math.cos(BH))
over_oost,over_west=[brug(u,1.5) for u in range(-26,27,4)],[brug(u,-1.5) for u in range(26,-27,-4)]
# --- de Kerkweg-Oost tussen de brug en de rotonde: op de helling liggen de rijstroken naast elkaar, verderop is er een middenberm
helling=[(173.8,174.6),(155,178.7),(136.5,184.4),(117.4,191.9),(101.7,198.3),(83,203.7),(66,208.6)]
naar_rotonde=opzij(helling,1.65)+[(52,213.4),(41.4,215.2)]+rij(723,696)[2:]; van_rotonde=[q for q in rij(717,709,689) if q[0]<2]+[(5.7,216.9),(14,214.9),(24,212.9),(31.5,212.3),(41,211.7),(48.5,210.7),(55.5,209.1)]+opzij(helling[::-1],1.65)[1:]
rotonde=rij(711,707,722,19,772,715)[1:]+rij(717)[:1]
west=[*over_west,*naar_rotonde,*rotonde,*van_rotonde,*over_oost]
# --- de Henegouwerweg: het midden uit het wegenbestand, en op de kruising de stroken van de luchtfoto
noord=[q for q in rij(323) if q[1]<900][::-1]; zuid=[q for q in rij(-329,-326) if True]; zuid2=[q for q in rij(333,330,315) if q[1]>-900]; as_zuid=[*rij(-329,-326),*zuid2[1:]] # van de brug naar het zuiden
nz_noord=[q for q in noord if q[1]>300]; nz_zuid=[q for q in as_zuid if q[1]<44]
zuidwaarts=[(246.2,284),(246.6,268),(245,244),(243.4,222),(242.7,211),(241.7,198.6),(240.9,194),(239.6,187.2),(237.5,178),(234.6,168),(230.9,157),(227.3,148.5),(223.1,134),(218.75,119.4),(216,110),(213.7,99),(211.8,80),(210.4,60)]
noordwaarts=[(214.9,60),(216,80),(217,95),(217.9,105.6),(219.3,111.9),(221.4,118.5),(224,127.4),(226.4,134.1),(228.9,142.5),(233.3,155.4),(239.8,167),(243.9,176),(246.5,186.5),(248.1,199.4),(249.1,209.5),(250.3,222),(252.2,244),(253.4,268),(252.4,286)]
hw_zuid=opzij(nz_zuid,1.9); hw_zuid_terug=opzij(nz_zuid[::-1],1.9); hw_noord=opzij(nz_noord,1.75); hw_noord_terug=opzij(nz_noord[::-1],1.75)
zuidkeer=keer(hw_zuid[-2:],hw_zuid_terug[:2]); noordkeer=keer(hw_noord[-2:],hw_noord_terug[:2])
# --- de bochten op de kruising
rechtdoor_oost=[(231,162.6),(240,162.2),(250,162.55),(256,162.65)]; rechtdoor_west=[(255,165.3),(250,165.9),(240,166.4),(231,166.2)]
rechtsaf_brug=[(245.6,284),(244.9,268),(242.5,244),(240.2,221),(239.25,209.4),(238.3,197.5),(237.1,190.3),(236.2,186.6),(234.9,181),(232.9,175.4),(230,170.6),(226.9,167.8)]
linksaf_noord=[(230,162.7),(235.4,164),(239.8,167.6),(242.8,172.4),(245.2,180)]+[q for q in noordwaarts if q[1]>186]
rechtsaf_brugweg=[(214.9,60),(216.4,80),(218.6,95),(221.2,106.8),(224.4,118.5),(227.1,127),(229.7,135),(232.4,143.7),(235.4,151.6),(240,157.6),(246.5,161.2),(254,162.4)]
linksaf_zuid=[(255,165.3),(250,165.8),(243,165),(237,162),(232.2,156.8),(228.4,150.4)]+[q for q in zuidwaarts if q[1]<140]
lijnen=[
 dun(rond([*heen_oost,*oostkeer,*terug_west,*rechtdoor_west,*west,*rechtdoor_oost],2.2)),
 dun(rond([*hw_noord,*noordkeer,*hw_noord_terug,*zuidwaarts,*hw_zuid,*zuidkeer,*hw_zuid_terug,*noordwaarts],2.6)),
 dun(rond([*hw_noord,*noordkeer,*hw_noord_terug,*rechtsaf_brug,*west,*linksaf_noord],2.)),
 dun(rond([*heen_oost,*oostkeer,*terug_west,*linksaf_zuid,*hw_zuid,*zuidkeer,*hw_zuid_terug,*rechtsaf_brugweg],2.)),
]
# --- 4: Oranjelaan en Noordkade, met een keerlus buiten beeld; op de Kerkweg-Oost rijden ze mee tot de rotonde
oranje=rij(66,35,31,825,866,864,859,839,842); laan=opzij(oranje[1:],1.35); laan_terug=opzij(oranje[1:][::-1],1.35)
lijnen.append(dun(rond([*rij(717,709)[:-1],(-19.4,221.8),(-15.6,225.6),*laan[1:],*keer(laan[-2:],laan_terug[:2],7),*laan_terug[:-1],(-17.9,228.6),(-20.6,226.2),*rij(711)[1:],*rij(711,707,722,19,772,715)[len(rij(711)):-1]],1.6)))
# --- 5: van de overweg over het Stationsplein en de Stationsstraat naar het Raadhuisplein, en terug
heen=opzij(rij(96,80,86,-529,-545,98,111,113,114,108,120,106,512,516,505,510),1.45); om=rij(501,513); terug=opzij(rij(-510,-505,-516,-512,-106,-120,-108,-114,-113,-111,-98,545,529,-86,-80,-96),1.45)
lijnen.append(dun(rond([*heen,*om[1:-1],*terug,*keer(terug[-2:],heen[:2])],1.6)))
# --- 6: de Oude Dreef: onder het spoor door, langs de rand van het Gouweplein, en om de rotonde bij de Wokkels
dreef=rij(755,724,735,749,769,764); rondje=rij(758,-753,-762,-742,752)
baan_z=[(-574,-316),(-566,-310),(-558,-306),(-550,-302.2),(-542,-299),(-534,-296.2),(-526,-294.6),(-518,-293.4),(-510,-292.8),(-502,-292.8),(-494,-293),(-486,-293.2),(-478,-294.4)]; baan_n=[(-478,-291.4),(-486,-290.8),(-494,-290.2),(-502,-290),(-510,-289.8),(-518,-289.7),(-526,-289.7),(-534,-290.2),(-542,-291.6),(-550,-294.2),(-558,-297.6),(-566,-302.2),(-574,-308.6)] # voor en onder het viaduct zijn het twee banen met een berm ertussen
voor=[q for q in dreef if q[0]<-585]; na=[q for q in dreef if q[0]>-470]
lijnen.append(dun(rond([*opzij(voor,1.6),*baan_z,*opzij(na,1.6),*[p for p in rondje[1:-1]],*opzij(na[::-1],1.6),*baan_n,*opzij(voor[::-1],1.6),*rij(751,730,727,434,429,308,309,427,418,768,732)[1:-1]],1.6)))
# --- 7: de trekker rijdt wat meer langs de kant, en keert in de inham waar de ventweg op de Brugweg uitkomt
kant=[brugweg(x,halve(x)-1.28) for x in BW if x>381]+opzij(ver,1.35),opzij(ver[::-1],1.35)+[brugweg(x,halve(x)+1.28) for x in BW[::-1] if x>371]
lijnen.append(dun(rond([*kant[0],*keer(kant[0][-2:],kant[1][:2]),*kant[1],(366.6,170.3),(363.5,169.1),(362.2,166.2),(363.3,163.2),(366.2,161.8),(369.4,162.9),(371.9,165.2),(375.4,167)],1.3)))
# --- fietsers: ze volgen het rode pad op de grondkaart
G=np.asarray(Image.open(DATA/'grond.webp').convert('RGB')).astype(int); N=G.shape[0]; PX=N/1600; rood=(G[...,0]>=20)&(G[...,0]<32); diep=nd.distance_transform_edt(rood)
def pad(*via): # van punt naar punt over het rode pad, liefst door het midden
    uit=[]
    for a,b in zip(via,via[1:]):
        x0,y0=min(a[0],b[0])-14,min(a[1],b[1])-14; i0,j0=max(0,int((x0+800)*PX)),max(0,int((y0+800)*PX)); i1,j1=min(N,int((max(a[0],b[0])+14+800)*PX)),min(N,int((max(a[1],b[1])+14+800)*PX)); d=diep[j0:j1,i0:i1]; kost=np.where(d>0,1+2.5*np.exp(-d/1.2),9.)
        cel=lambda q:(min(d.shape[0]-1,max(0,int((q[1]+800)*PX)-j0)),min(d.shape[1]-1,max(0,int((q[0]+800)*PX)-i0))); van,naar=cel(a),cel(b); best={van:0}; uit_={}; h=[(0,van)]
        while h:
            c,p=heapq.heappop(h)
            if p==naar: break
            if c>best[p]: continue
            for dj,di in((0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
                q=(p[0]+dj,p[1]+di)
                if not(0<=q[0]<d.shape[0] and 0<=q[1]<d.shape[1]): continue
                n=c+math.hypot(dj,di)*kost[q]
                if n<best.get(q,1e18): best[q]=n; uit_[q]=p; heapq.heappush(h,(n,q))
        p=naar; l=[]
        while p!=van: l.append(p); p=uit_[p]
        l=np.array([van,*l[::-1]],float); l=np.stack([(l[:,1]+i0+.5)/PX-800,(l[:,0]+j0+.5)/PX-800],1); l=np.stack([nd.gaussian_filter1d(l[:,k],3,mode='nearest') for k in(0,1)],1); uit+=[tuple(q) for q in l]
    return uit
def raak(p): f=np.mean([rood[int((y+800)*PX),int((x+800)*PX)] for x,y in p if max(abs(x),abs(y))<799]); return round(100*f)
fz=lambda x:strook(x,2)+.48 if x<361 else (strook(x,2)+strook(x,3))/2 if strook(x,3)-strook(x,2)>.6 else strook(x,3)+.45; fn=lambda x:(strook(x,4)+strook(x,5))/2+(.17 if x<361 else 0)
f_oost=[brugweg(x,fz(x)) for x in BW]+opzij(ver,2.1); f_west=opzij(ver[::-1],2.1)+[brugweg(x,fn(x)) for x in BW[::-1]]
kruis_west=[(255,167.6),(251.4,169.4),(249.4,173),(247.4,177.2),(243,178.9),(237,180.2),(231.6,180.6),(229.3,178),(228.6,173.6),(227.4,169.8)]; kruis_oost=[(225.4,158.6),(226.2,155),(228,152),(231,150.3),(236,149.4),(239.6,152.6),(242.8,158),(247.4,160.1),(255,160.7)]
hell_n=[(172,178.7),(160.2,181.7),(144.7,186.6),(129.9,191.9),(115,198.4),(100.2,203.3),(84.6,207.5),(68,212),(61,213.8),(48,216.7),(40,218.1),(30,219.2),(20,220.1),(10,222.3)]; hell_z=[(80,199.8),(95.4,195.3),(110.6,190.1),(125.4,183.5),(140.5,178.1),(155.9,173.7),(171.8,170.2)]
noordpad=pad((4,223.6),(-60,241.3),(-122,256.5),(-150,263.2)); ring=pad((-154.6,266),(-160,284),(-172,287.6),(-184,283),(-189,270),(-184,257),(-174,251.6)); zuidpad=pad((-173,251.4),(-140,246.6),(-80,231.5),(-30,220.4),(10,213),(64,205.2))
fiets=[dun(rond([*f_oost,*keer(f_oost[-2:],f_west[:2],8),*f_west,*kruis_west,*[brug(u,-3.75) for u in (26,*range(22,-26,-4))],*hell_n,*noordpad,*ring,*zuidpad,*hell_z,*[brug(u,3.75) for u in (*range(-24,25,4),26)],*kruis_oost],1.3))]
fp=[*[q for q in rij(-295) if q[1]>-900][::-1]]; fp=rij(295,334,296,335,332,305,318); fp=[q for q in fp if -480<q[1]<900]; verder=[(q[0]+9,q[1]) for q in rij(-315,-330) if -900<q[1]<-486]; fp=[*verder,*fp]
fiets.append(dun(rond([*opzij(fp,.75),*keer(opzij(fp,.75)[-2:],opzij(fp[::-1],.75)[:2],6),*opzij(fp[::-1],.75),*keer(opzij(fp[::-1],.75)[-2:],opzij(fp,.75)[:2],6)],1.4)))
asf=G[...,2]>90
for n,l in zip(('brugweg','henegouwerweg','brug-noord','brugweg-zuid','oranjelaan','station','dreef','trekker'),lijnen):
    d=np.hypot(*np.diff(np.vstack([l,l[:1]]),axis=0).T); f=fijn([*l,l[0]],1.); f=[q for q in f if max(abs(q[0]),abs(q[1]))<799]; op=np.array([asf[int((y+800)*PX),int((x+800)*PX)] for x,y in f]); mis=[(round(x),round(y)) for (x,y),o in zip(f,op) if not o]; print(n,len(l),'punten',round(d.sum()),'m, op de weg',round(100*op.mean()),'%',mis[::max(1,len(mis)//10)][:10])
for n,l in zip(('fiets brug','fiets henegouwerweg'),fiets): d=np.hypot(*np.diff(np.vstack([l,l[:1]]),axis=0).T); print(n,len(l),'punten',round(d.sum()),'m, op het rode pad',raak(fijn([*l,l[0]],1.)),'%')
U.write_text(json.dumps({'lijnen':[[round(v*10) for v in l.flatten()] for l in lijnen],'fiets':[[round(v*10) for v in l.flatten()] for l in fiets]},separators=(',',':'))); print(U.stat().st_size,'bytes')
