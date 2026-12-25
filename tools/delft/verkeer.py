"""Maakt de rondjes waar in Delft auto's en trams over rijden. Uitvoer: src/delft/stad/data/verkeer.json, met per rondje punten in decimeters (oost, noord), in de rijrichting.
Gebruik: python3 -I tools/delft/verkeer.py WERKMAP UIT.json. De assen van de wegen komen uit het Nationaal Wegenbestand, de tramsporen uit de BGT (WERKMAP/city/bgt/spoor_*.json); op de brug volgen de auto's de rijstroken van src/delft/stad/brug.ts.
Rondje 0 is de doorgaande weg: vanaf de Zuidwal over de Sebastiaansbrug naar de campus en terug. Rondje 1 is het rustige verkeer dat het plein bij het kantoor op en weer af rijdt; de Kanaalweg is van de fietsers. Rondje 2 is de tram: heen naar het station, terug naar de campus. Buiten de kaart keren ze om."""
import sys,json,glob,re,numpy as np; from pathlib import Path; from scipy import ndimage as nd
S,U=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY=84750,447300
NWB=json.loads((S/'city/nwb.json').read_text())['features']
def weg(i,terug=False): g=NWB[i]['geometry']; c=g['coordinates']; c=[q for a in c for q in a] if g['type'].startswith('Multi') else c; p=[(a[0]-OX,a[1]-OY) for a in c]; return p[::-1] if terug else p
# de doorsneden van de brug, precies zoals src/delft/stad/brug.ts ze verfijnt
SNEDE=np.array(json.loads('['+re.search(r'const SNEDE[^=]*= \[(.*?)\n\];',Path('src/delft/stad/brug.ts').read_text(),re.S)[1].strip().rstrip(',')+']'),float)
def dek(f,van,tot,stap=.25):
    n=len(SNEDE); op=lambda i:SNEDE[max(0,min(n-1,i))]; uit=[]
    for v in np.arange(van,tot+.01,stap): i=int(min(n-2,v)); t=v-i; a,b,c,e=(op(i+k) for k in(-1,0,1,2)); q=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3); uit.append((q[0]+(q[2]-q[0])*f,q[1]+(q[3]-q[1])*f))
    return uit
def opzij(p,r): p=np.array(p,float); t=np.gradient(p,axis=0); t/=np.hypot(*t.T)[:,None]; return [tuple(q) for q in p+np.stack([t[:,1],-t[:,0]],1)*r] # r meter naar rechts
def rond(p,glad,stap=1.): # gesloten, gelijkmatig en zonder knikken
    p=np.array(p,float); p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.05]]; p=np.vstack([p,p[:1]]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=np.arange(0,s[-1],stap); return np.stack([nd.gaussian_filter1d(np.interp(t,s,p[:,k]),glad,mode='wrap') for k in(0,1)],1)
def dun(p,fout=.05): # laat punten weg die je niet mist
    houd=np.zeros(len(p),bool); stapel=[(0,len(p)-1)]; houd[[0,-1]]=True
    while stapel:
        a,b=stapel.pop()
        if b-a<2: continue
        d=p[b]-p[a]; l=np.hypot(*d) or 1; q=np.abs((p[a+1:b,0]-p[a,0])*d[1]-(p[a+1:b,1]-p[a,1])*d[0])/l; k=int(q.argmax())
        if q[k]>fout or b-a>12: k=k if q[k]>fout else (b-a)//2; houd[a+1+k]=True; stapel+=[(a,a+1+k),(a+1+k,b)]
    return p[houd]
binnen=lambda p,m=560:[q for q in p if max(abs(q[0]),abs(q[1]))<m]
# --- 0: de doorgaande weg
mijn=[*weg(70,True),*weg(71,True)[1:],*weg(52,True)[1:]]
heen=[*binnen(weg(365)),*weg(314)[1:],*weg(316)[1:],(32.4,-162.1),(39.8,-156.2),(54.1,-143.8),(64.4,-138.2),*dek(.293,.5,13),(172.8,-342),(179.6,-354.4),(187.7,-364.7),(194.7,-373),(204.9,-380.2),(216.9,-387.6),(229.3,-392.5),(238,-391.6),(245.6,-387.7),(253.7,-381.6),(266,-372.9),*opzij(mijn[1:],1.75)]
terug=[*opzij(mijn[::-1][:-1],1.75),(260.2,-370.7),(250.1,-379.4),(239.6,-384.8),(233.6,-386.5),(227.3,-385.5),(221.2,-382.6),(208.6,-375.4),(196.6,-366.9),(188.5,-358.4),(181.5,-349.5),(176.2,-339),*dek(.47,0,13)[::-1],(66.2,-127.8),(58.7,-128.5),(51.9,-133),(37.2,-144.7),(16.3,-159.3),*weg(313)[1:],*weg(324)[1:],(-208,-405.5),(-240,-424.5),(-273,-448),(-305,-474),(-325,-500)]
# --- 1: het plein op en weer af
sch=[*weg(270),*weg(344,True)[1:]]
rustig=[*opzij(mijn[2:][::-1][:-3],1.75),*opzij(sch,1.3),*weg(301)[1:],*weg(289)[1:-1],*opzij(sch[::-1],1.3),*opzij(mijn[5:],1.75)]
# --- 2: de tram
rail={}
for f in glob.glob(f'{S}/city/bgt/spoor_*_*.json'):
    for q in json.loads(Path(f).read_text())['features']:
        e=q['properties']; c=q['geometry']['coordinates']; c=[a for d in c for a in d] if q['geometry']['type'].startswith('Multi') else c
        if e.get('functie')=='tram' and not e.get('eind_registratie'): rail[e['lokaal_id']]=np.array(c)[:,:2]-[OX,OY]
def spoor(van,naar): # rijgt de stukken rail aan elkaar, van een punt bij `van` tot bij `naar`
    los=list(rail.values()); plek=np.array(van,float); uit=[]
    while los and np.hypot(*(plek-naar))>12:
        d,k,om=min((min(np.hypot(*(p[0]-plek)),1e9),k,0) if np.hypot(*(p[0]-plek))<=np.hypot(*(p[-1]-plek)) else (np.hypot(*(p[-1]-plek)),k,1) for k,p in enumerate(los)); assert d<9,(plek,d)
        p=los.pop(k); p=p[::-1] if om else p; uit+=list(p); plek=p[-1]
    return uit
station=binnen(spoor((470.2,-647.7),(-343.1,-442.9)),585); campus=binnen(spoor((-344.4,-448.2),(467.1,-650.3)),585)
def over_brug(p,f): # op de brug ligt het spoor waar src/delft/stad/brug.ts de rails tekent; in de dertig meter ervoor en erna schuift het daar rustig naartoe
    p=np.array(p,float); d=np.array(dek(f,0,len(SNEDE)-1,.05)); r=np.r_[0,np.cumsum(np.hypot(*np.diff(d,axis=0).T))]; ver=np.hypot(p[:,None,0]-d[None,:,0],p[:,None,1]-d[None,:,1]); k=ver.argmin(1); op=(k>0)&(k<len(d)-1)&(ver.min(1)<4)
    i=np.nonzero(op)[0]; a,b=i[0],i[-1]; uit=p.copy(); uit[a:b+1]=d[k[a:b+1]]
    for j,stap in((a,-1),(b,1)):
        s=0; m=j+stap; af=uit[j]-p[j]
        while 0<=m<len(p) and s<30: s+=np.hypot(*(p[m]-p[m-stap])); t=max(0,1-s/30); uit[m]+=af*t*t*(3-2*t); m+=stap
    return [tuple(q) for q in uit]
HART=[float(v) for v in re.search(r'const HART = \[([^\]]*)\]',Path('src/delft/stad/brug.ts').read_text())[1].split(',')]
def fijn(p,stap=2.): p=np.array(p,float); p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.05]]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=np.linspace(0,s[-1],int(s[-1]/stap)+2); return np.stack([np.interp(t,s,p[:,i]) for i in(0,1)],1)
station,campus=over_brug(fijn(station),HART[1]),over_brug(fijn(campus),HART[0])
def wijk(p,ruim=3.15): # langs de Westvest loopt de as uit het wegenbestand te dicht langs het spoor: daar schuiven de auto's op
    p=fijn(p,1.5); t=np.gradient(p,axis=0); t/=np.hypot(*t.T)[:,None]; r=np.vstack([station,campus]); d=np.hypot(p[:,None,0]-r[None,:,0],p[:,None,1]-r[None,:,1]); k=d.argmin(1); d=d.min(1); weg_=p-r[k]; weg_/=np.maximum(np.hypot(*weg_.T),.1)[:,None]
    e=np.where((p[:,0]<-105)&(p[:,1]<-335)&(d<ruim),ruim-d,0); return [tuple(q) for q in p+weg_*e[:,None]]
lijnen=[dun(rond(wijk([*heen,*terug]),2.4)),dun(rond(rustig,1.7)),dun(rond([*station,*campus],1.6))]
for n,l in zip(('weg','rustig','tram'),lijnen): d=np.hypot(*np.diff(np.vstack([l,l[:1]]),axis=0).T); print(n,len(l),'punten',round(d.sum()),'m')
U.write_text(json.dumps({'lijnen':[[round(v*10) for v in l.flatten()] for l in lijnen]},separators=(',',':'))); print(U.stat().st_size,'bytes')
