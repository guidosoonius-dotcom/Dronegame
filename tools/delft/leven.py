"""Kiest plekken voor alles wat in Delft op straat, langs de kant en op het water te zien is. Uitvoer: plekken, dingen en leven (.txt).
Gebruik: python3 -I tools/delft/leven.py WERKMAP UITMAP [KAART.png]. In de uitmap staan bomen.txt en grond.webp al; in de werkmap spoor.json (de vijf routes, om de twee meter een punt [oost, noord, hoog]), laag.u8 (waar iets staat tussen kniehoogte en 2,3 m) en in city/ de kaart (bak.py).
Lantaarns, rekken, banken, prullenbakken, paaltjes, bloembakken en vlaggenmasten staan waar ze volgens de kaart van de gemeente echt staan; mensen, dieren en bootjes zijn verzonnen. Iedereen blijft weg van de vlieglijn waar die laag is.
Dingen en leven: per ding zeven getallen (1/40 m, hoeken in 1/400 rad): soort, x, y, hoogte, hoek, a, b; de soorten staan in src/stad/straat.ts en src/stad/leven.ts. Plekken: soort, x, y, hoek, extra (1 oude lantaarn, 2 rek, 4 terras, 5 hoge lichtmast, 6 lage lichtmast, 10 t/m 22 straatmeubilair uit src/delft/stad/spullen.ts, 30 geparkeerde auto met zijn nummer)."""
import sys,json,glob,heapq,zlib,base64,numpy as np; from pathlib import Path; from scipy import ndimage as nd; from PIL import Image
S,O=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY,Q=84750,447300,40; N,X0,Y0,SIZE=2048,-448,-448,896; PX=N/SIZE; rng=np.random.default_rng(23)
z=np.load(S/'city/bake.npz'); H,wat,gr,sebas=(z[k] for k in('H','wat','gr','sebas')); grond=np.asarray(Image.open(O/'grond.webp').convert('RGB')).astype(int); laag=np.fromfile(S/'laag.u8',np.uint8).reshape(N,N)
assert ((grond[...,0]>128)==(wat>128)).mean()>.99 # zelfde kant boven
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX+X0; Y=(yy+.5)/PX+Y0; cel=lambda x,y:(min(N-1,max(0,int((y-Y0)*PX))),min(N-1,max(0,int((x-X0)*PX)))); afst=lambda m:nd.distance_transform_edt(~m)/PX
def af(punten): # afstand tot een rij punten
    m=np.zeros((N,N),bool)
    for x,y in punten: m[cel(x,y)]=True
    return afst(m) if m.any() else np.full((N,N),999.)
R={}
for r in json.loads((S/'spoor.json').read_text()): p=np.array(r['p'],float); n=len(p); t=np.arange(0,n,.5); R[r['naam']]=np.stack([np.interp(t,np.arange(n+1),np.r_[p[:,k],p[:1,k]]) for k in range(3)],1)
PILOOT=[(267.6,-300.6),(234.6,-157.6),(-297.5,253),(338,65),(248,-249.4)]
alle=np.concatenate(list(R.values())); lijn_=lambda h:af([(x,y) for x,y,z_ in alle if z_<h]+PILOOT)
langs=af([(x,y) for x,y,_ in alle]); dicht=lijn_(4.7); onder=lijn_(3.3); half=lijn_(9.5) # tot de vlieglijn: overal, waar hij laag is, waar hij heel laag is
huis=H>1.2; muur=huis|(laag>0); nat=wat>100; Dg,Dm,Dw,Di=afst(huis),afst(muur),afst(nat),nd.distance_transform_edt(nat)/PX
g3=lambda a:np.gradient(nd.gaussian_filter(a,2)); gy,gx=g3(Dg); wy,wx=g3(Di); vy,vx=g3(Dw)
gevel=lambda j,i:np.arctan2(gx[j,i],-gy[j,i]); van_gevel=lambda j,i:np.arctan2(gy[j,i],gx[j,i]); naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wx[j,i],-wy[j,i])
asfalt=grond[...,2]>215; klink=(grond[...,2]>90)&~asfalt; fietspad=(abs(grond[...,0]-25)<9)&~nat; groen=gr>.5; oud=(Y>-65+.55*X)&(X<347) # de oude stad ligt binnen de Zuidergracht, de Zuidwal en het kanaal
bomen=np.frombuffer(zlib.decompress(base64.b64decode((O/'bomen.txt').read_bytes()),-15),'<i2').reshape(-1,3); vol=np.zeros((N,N),bool)
def bezet(x,y,r):
    j,i=cel(x,y); k=int(r*PX)+2; a,b=slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1); vol[a,b]|=(X[a,b]-x)**2+(Y[a,b]-y)**2<r*r
def bezet_lijn(x,y,h,l,r):
    for s in np.arange(0,l+.01,.5): bezet(x+np.cos(h)*s,y+np.sin(h)*s,r)
for x,y,r in bomen: bezet(x/Q,y/Q,.9 if r<2000 else .3+(r%1000)/Q)
# waar de auto's en de trams rijden (tools/delft/verkeer.py), behalve op de brug zelf
rijbaan=[np.array(l,float).reshape(-1,2)/10 for l in json.loads(Path('src/delft/stad/data/verkeer.json').read_text())['lijnen']]
for l,r in zip(rijbaan,(1.8,1.7,2)):
    for a,b in zip(l,np.roll(l,-1,0)):
        for t in np.arange(0,1,.8/max(.8,np.hypot(*(b-a)))): x,y=a+(b-a)*t; max(abs(x),abs(y))<446 and sebas[cel(x,y)]<.1 and bezet(x,y,r)
# het plein bij het kantoor van DUWO: (u,v) loopt langs de gevel en ervan af (src/delft/stad/kantoor.ts)
uv=lambda u,v:(178+u*.8545+v*.5195,-240+u*.5195-v*.8545); BIJKANTOOR=.5464; pu=(X-178)*.8545+(Y+240)*.5195; pv=(X-178)*.5195-(Y+240)*.8545; plein=(pu>18)&(pu<80)&(pv>16)&(pv<80)
kring=lambda x,y,r:np.hypot(X-x,Y-y)<r; vak=lambda x0,y0,x1,y1:(X>x0)&(X<x1)&(Y>y0)&(Y<y1)
# de weekmarkt: a loopt van het Stadhuis naar de kerk, b van de noordkant naar de zuidkant (MARKT in src/delft/stad/plattegrond.ts)
MX,MY,MH=-318,241,.52; ma=(X-MX)*np.cos(MH)+(Y-MY)*np.sin(MH); mb=(X-MX)*np.sin(MH)-(Y-MY)*np.cos(MH); kramen=(ma>-34)&(ma<36)&(abs(mb)<14.5); marktplein=(ma>-52)&(ma<66)&(mb>-27)&(mb<30); op_markt=lambda a,b:(MX+a*np.cos(MH)+b*np.sin(MH),MY+a*np.sin(MH)-b*np.cos(MH))
bos=kring(-95,205,48); GEBIED={'kantoor':kring(238,-262,66),'kanaalweg':vak(120,-235,372,-40)&~kring(238,-262,66),'oostpoort':kring(322,120,58),'gracht':vak(-30,-25,310,175)&~kring(322,120,58),'oosteinde':vak(20,175,300,300),'zuidwal':vak(-190,-250,118,-25),'turfmarkt':vak(-310,-70,-120,190),'markt':marktplein|kring(-318,243,74),'beestenmarkt':bos,'burgwal':vak(-290,185,-125,330)&~marktplein}
P,D,L=[],[],[]; tel={}; telt=lambda k:tel.__setitem__(k,tel.get(k,0)+1); rond=lambda h:(h+np.pi)%(2*np.pi)-np.pi
MAAT={1:(4.2,0,.35),5:(8.25,1.85,.2),6:(4.6,0,.35),13:(7.5,1.8,.15),16:(2.5,0,2.1),18:(3,0,.4),19:(6.7,3.4,.2)} # hoogte, hoe ver de arm uitsteekt, en de straal: hier kun je tegenaan vliegen
def te_dicht(s,x,y,hoek):
    if s not in MAAT: return False
    H,arm,r=MAAT[s]; a=hoek-np.pi/2 if s==19 else hoek; q=[(x+np.cos(a)*d,y+np.sin(a)*d) for d in np.linspace(0,arm,1+int(arm>0)*3)]
    return any((np.maximum(np.hypot(l[:,0]-u,l[:,1]-v)-r,0)**2+np.maximum(l[:,2]-H,0)**2).min()<ruim**2 for u,v in q for l,ruim in((alle,2.1),(R['oosteinde'],4.6))) # door de poort is het al krap genoeg
def plek(s,x,y,hoek=0,extra=0):
    if te_dicht(s,x,y,hoek): return telt(f'te dicht bij de vlieglijn {s}')
    P.append([s,round(x*Q),round(y*Q),round(rond(hoek)*400),round(extra*Q)]); telt(f'plek {s}')
def ding(s,x,y,h=0,hoek=0,a=0,b=0): D.append([s,round(x*Q),round(y*Q),round(h*Q),round(rond(hoek)*400),round(a*Q),round(b*Q)]); telt(f'ding {s}')
def zet(s,x,y,h=0,hoek=0,a=0,b=0): L.append([s,round(x*Q),round(y*Q),round(h*Q),round(rond(hoek)*400),round(a*Q),round(b*Q)]); telt(s)
def spul(s,x,y,hoek=0): plek(10+s,x,y,hoek)
def kies(m,n,afstand,r=0): # n plekken in masker m, minstens `afstand` uit elkaar; houdt daarna straal r bezet
    j,i=np.nonzero(m&~vol); o=rng.permutation(len(j)); gek=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if all((x-a)**2+(y-b)**2>afstand**2 for a,b,_,_ in gek): gek.append((x,y,j[k],i[k]))
        if len(gek)>=n: break
    for x,y,_,_ in gek: r and bezet(x,y,r)
    return gek
def punten(laag_,soort,ver,uit_elkaar=.6): # wat er volgens de kaart staat, binnen `ver` meter van een route
    uit={}; lijst=[]
    for f in sorted(glob.glob(f'{S}/city/bgt/{laag_}_?_*.json')):
        for q in json.loads(Path(f).read_text())['features']:
            e=q['properties']; c=q['geometry']['coordinates']
            if e.get('eind_registratie') or e.get('plus_type') not in soort: continue
            c=c[0] if q['geometry']['type']=='MultiPoint' else c; uit[e['lokaal_id']]=(c[0]-OX,c[1]-OY)
    for x,y in uit.values():
        if max(abs(x),abs(y))>440: continue
        c=cel(x,y)
        if langs[c]<ver and not huis[c] and not nat[c] and all((x-a)**2+(y-b)**2>uit_elkaar**2 for a,b in lijst): lijst.append((float(x),float(y)))
    return lijst
MENS=2.95; veilig=dicht>MENS
# --- vaste plekken: de lantaarns, en alles wat de gemeente neerzette
eigen=[uv(*p) for p in((47.4,50),(61.3,26.3),(53,73),(76,56),(27,58.8))] # deze lichtmasten staan al bij het kantoor (src/delft/stad/terrein.ts)
wegrand=nd.distance_transform_edt(~asfalt)/PX; ry,rx=g3(wegrand); grote_weg=nd.maximum_filter(nd.distance_transform_edt(asfalt)/PX,int(15*PX)|1)>3.3
for x,y in punten('paal',('lichtmast',),105,3):
    c=cel(x,y)
    if dicht[c]<2 or muur[c] and laag[c]==0 or vol[c] and dicht[c]<4 or any(np.hypot(x-a,y-b)<9 for a,b in eigen) or plein[c] or 75<x<190 and -335<y<-115 and sebas[c]>.1: continue
    if oud[c]: plek(1,x,y)
    elif wegrand[c]<4.5 and grote_weg[c]: plek(5,x,y,np.arctan2(-ry[c],-rx[c]))
    else: plek(6,x,y)
    bezet(x,y,.7)
rek=punten('straatmeubilair',('fietsenrek',),95,.3); over=set(range(len(rek)))
while over: # hoepels die vlak naast elkaar staan zijn één rek
    k=[over.pop()]; q=0
    while q<len(k):
        for o in [o for o in over if np.hypot(rek[o][0]-rek[k[q]][0],rek[o][1]-rek[k[q]][1])<1.9]: over.discard(o); k.append(o)
        q+=1
    p=np.array([rek[o] for o in k]); c=cel(*p.mean(0)); h=gevel(*c)
    if len(k)>1: w,v=np.linalg.eigh(np.cov(p.T)); h=np.arctan2(v[1,1],v[0,1]); l=np.ptp((p-p.mean(0))@[np.cos(h),np.sin(h)])
    else: l=2.2
    n=int(min(14,max(3,round(l/.62)+1))); x,y=p.mean(0)-np.array([np.cos(h),np.sin(h)])*.31*(n-1)
    if plein[c] or kramen[c] or min(dicht[cel(x+np.cos(h)*.62*i,y+np.sin(h)*.62*i)] for i in range(n))<1.7 or any(vol[cel(x+np.cos(h)*.62*i,y+np.sin(h)*.62*i)] or muur[cel(x+np.cos(h)*.62*i,y+np.sin(h)*.62*i)] for i in range(n)): continue
    n=max(2,n-int(rng.integers(0,3))); plek(2,x,y,h,n); bezet_lijn(x,y,h,.62*(n-1),1.05)
for u,v,n in((59.9,57,4),(63,57,6),(34.5,61.6,8),(40.1,61.6,5),(26.7,71,9),(32.9,71,7),(37.9,71,10)): x,y=uv(u,v); plek(2,x,y,BIJKANTOOR,n); bezet_lijn(x,y,BIJKANTOOR,.62*(n-1),1.05) # in de rekken en aan de beugels die er al staan (src/delft/stad/terrein.ts)
for u,v,n in((80.9,24,16),(80.9,38,16),(22,79.5,12),(35,79.5,14)): # de fietsen van de studenten
    x,y=uv(u,v); h=BIJKANTOOR if n<16 else BIJKANTOOR-np.pi/2; c=[cel(x+np.cos(h)*.62*i,y+np.sin(h)*.62*i) for i in range(n)]
    if any(muur[q] or vol[q] or dicht[q]<1.5 for q in c): print('geen rek bij',u,v); continue
    plek(2,x,y,h,n); bezet_lijn(x,y,h,.62*(n-1),1.05)
for x,y in punten('straatmeubilair',('bank',),95,2.2):
    c=cel(x,y)
    if vol[c] or muur[c] or kramen[c] or dicht[c]<2.6 or plein[c]: continue
    h=naar_water(*c)+np.pi/2 if Dw[c]<7 else van_gevel(*c)+np.pi/2 if Dg[c]<9 else rng.uniform(-3,3); zet(13,x,y,0,h,rng.choice([0,1,2,2,1,0])); bezet(x,y,1.4)
for u,v,h in((44,66,0),(51.5,60.5,np.pi),(33,60,np.pi/2),(66,41,np.pi),(58,33,-np.pi/2)): # op het plein zitten studenten in de zon
    x,y=uv(u,v); c=cel(x,y)
    if not vol[c] and not muur[c] and dicht[c]>2.6: zet(13,x,y,0,BIJKANTOOR+h,rng.choice([2,1,2])); bezet(x,y,1.4)
AFVAL,PAAL,BLOEM,VLAG,WIJZER,PICKNICK,ABRI,KAART_,LICHT,BOVEN,BUS,KAST,GLAS=range(13)
for s,laag_,soort,ver,uit_,vrij_ in ((AFVAL,'bak',('afvalbak',),70,4,1.2),(PAAL,'paal',('afsluitpaal',),70,.8,.9),(BLOEM,'bak',('bloembak',),70,1.6,1.7),(VLAG,'paal',('vlaggenmast',),140,1.5,2),(WIJZER,'bord',('wegwijzer',),60,3,1.6),(PICKNICK,'straatmeubilair',('picknicktafel',),90,3,2.6),(ABRI,'straatmeubilair',('abri',),130,4,3),(KAART_,'bord',('informatiebord',),60,3,1.6),(LICHT,'paal',('verkeersregelinstallatiepaal',),130,1.2,1.6),(BOVEN,'mast',('bovenleidingmast',),220,3,2),(BUS,'straatmeubilair',('brievenbus',),110,3,1.6),(KAST,'kast',(None,'CAI-kast','elektrakast','gaskast','telecom kast','rioolkast','openbare verlichtingkast','verkeersregelinstallatiekast','telkast','GMS kast','onbekend'),55,3,1.6),(GLAS,'bak',('afval apart plaats',),80,1.4,2.2)):
    for x,y in punten(laag_,soort,ver,uit_):
        c=cel(x,y)
        if muur[c] and s not in(VLAG,) or vol[c] and s in(BLOEM,PICKNICK,ABRI,GLAS,KAST) or dicht[c]<vrij_ or kramen[c] or plein[c] and s in(PICKNICK,GLAS): continue
        h=van_gevel(*c)+np.pi/2 if Dg[c]<8 else np.arctan2(-ry[c],-rx[c])+np.pi/2; spul(s,x,y,np.arctan2(-ry[c],-rx[c])+np.pi/2 if s in(ABRI,LICHT,BOVEN) else h); bezet(x,y,{PAAL:.5,BLOEM:.9,PICKNICK:1.6,ABRI:2.3,GLAS:1.2}.get(s,.6))
        if s==ABRI: # wie op de bus of de tram wacht
            f=np.arctan2(-ry[c],-rx[c])
            for d in(-.9,.5): zet(0,x+np.cos(f+np.pi/2)*d+np.cos(f)*.9,y+np.sin(f+np.pi/2)*d+np.sin(f)*.9,0,f,0,rng.uniform(0,1))
for u,v in((78.6,13),(66.4,17.8)): x,y=uv(u,v); bezet(x,y,1.6) # deze twee tafels bouwt src/delft/stad/terrein.ts zelf
# --- geparkeerde auto's, waar er bij de hoogtemeting ook een stond
for k,(x,y,h,bezet_) in enumerate(json.loads((S/'city/parkeer.json').read_text())):
    c=cel(x,y); h=np.radians(h); hoeken=[cel(x+np.cos(h)*a-np.sin(h)*b,y+np.sin(h)*a+np.cos(h)*b) for a in(-2.1,-1,0,1,2.1) for b in(-.8,0,.8)]
    if not bezet_ or langs[c]>150 or any(muur[q] or nat[q] for q in hoeken) or min(dicht[q] for q in hoeken)<1.3 or any(vol[q] for q in hoeken) and rng.random()<.6: continue
    plek(30,x,y,h+np.pi*(rng.random()<.5),k/Q); bezet_lijn(x-np.cos(h)*2,y-np.sin(h)*2,h,4,1.0)
# --- terrassen: om de Markt, op de Beestenmarkt onder de platanen en bij de Burgwal
def terras(m,n,uit_): [(plek(4,x,y,gevel(j,i) if Dg[j,i]<11 else rng.uniform(-.2,.2)+MH),bezet(x,y,2.2)) for x,y,j,i in kies(m&~muur&~nat&(dicht>3.2)&(half>3)&(Dm>1.9)&(Dw>2)&~asfalt,n,uit_)]
terras(marktplein&(mb<-20.5)&(ma>-28)&(ma<34)&(Dg<7.5),9,3.7); terras(marktplein&(mb>19)&(ma>-26)&(ma<-12)&(Dg<8),3,3.7); terras(kring(-389,198,16)&(Dg<8),3,3.7); terras(bos&(Dg<19)&(Dg>2),14,3.9); terras(GEBIED['burgwal']&(Dg<6)&(langs<40),3,14); terras(GEBIED['turfmarkt']&(Dg<6)&(langs<30)&(dicht>4),3,30)
# --- 60: paden. Een fietser of sloep rijdt heen over de ene kant en terug over de andere.
def pad(van,naar,ruim,kost):
    a,b=cel(*van),cel(*naar); g=np.full((N,N),1e18); g[a]=0; terug={}; q=[(0,a)]
    while q:
        d,c=heapq.heappop(q)
        if c==b: break
        if d>g[c]: continue
        for dj,di in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            e=(c[0]+dj,c[1]+di)
            if not(0<=e[0]<N and 0<=e[1]<N) or not ruim[e]: continue
            n=d+np.hypot(dj,di)*kost[e]
            if n<g[e]: g[e]=n; terug[e]=c; heapq.heappush(q,(n,e))
    else: return None
    l=[b]
    while l[-1]!=a: l.append(terug[l[-1]])
    return np.array([(X[c],Y[c]) for c in l[::-1]])
def lus(l,opzij,stap=2.5): # glad, en dan twee kanten met een bocht aan elk eind
    l=np.stack([nd.gaussian_filter1d(l[:,k],7,mode='nearest') for k in(0,1)],1); s=np.r_[0,np.cumsum(np.hypot(*np.diff(l,axis=0).T))]; t=np.arange(0,s[-1],stap); C=np.stack([np.interp(t,s,l[:,k]) for k in(0,1)],1); T=np.gradient(C,axis=0); T/=np.hypot(*T.T)[:,None]; Nn=np.stack([-T[:,1],T[:,0]],1)
    bocht=lambda c,t,n,k:[c+k*(-n*np.cos(a)*opzij+t*np.sin(a)*opzij*1.6) for a in(.6,1.57,2.54)]
    return np.array([*(C-Nn*opzij),*bocht(C[-1],T[-1],Nn[-1],1),*(C+Nn*opzij)[::-1],*bocht(C[0],-T[0],-Nn[0],1)])
nr=0; banen=[]
def baan(naam,van,naar,ruim,vrijheid,opzij,water=0):
    global nr
    d=np.array(naar,float)-van; buurt=np.hypot(X-van[0]-(t0:=np.clip(((X-van[0])*d[0]+(Y-van[1])*d[1])/(d@d),0,1))*d[0],Y-van[1]-t0*d[1])<(60 if water else 30); ok=ruim&(vrijheid>opzij+.55)&buurt; lb,_=nd.label(ok,np.ones((3,3))); t=np.clip(((X-van[0])*d[0]+(Y-van[1])*d[1])/(d@d),0,1); w=np.hypot(X-van[0]-t*d[0],Y-van[1]-t*d[1])<(26 if water else 18)
    n=np.bincount(lb[ok&w],minlength=2); best=None
    for k in np.argsort(n)[::-1][:6]:
        if k and n[k]: q=t[(lb==k)&w]; best=max(best or (0,0),(q.max()-q.min(),k))
    if not best: print('geen ruimte:',naam); return
    m=(lb==best[1])&w; j,i=np.nonzero(m); van,naar=[(X[j[c],i[c]],Y[j[c],i[c]]) for c in (np.argmin(np.hypot(X[j,i]-e[0],Y[j,i]-e[1])) for e in (van,naar))]
    l=pad(van,naar,ok,1+9*np.exp(-np.clip(vrijheid-opzij-.7,0,9)/.5)+(0 if water else 4.*~(klink|asfalt|fietspad))) # liever over de straat of het fietspad dan over de stoep
    if l is None or len(l)<40: print('geen pad:',naam); return
    p=lus(l,opzij); Vy,Vx=np.gradient(nd.gaussian_filter(np.minimum(vrijheid,4),1.5))
    for _ in range(14):
        for k,(x,y) in enumerate(p):
            c=cel(x,y); s_=np.hypot(Vx[c],Vy[c])
            if vrijheid[c]<.75 and s_>1e-3: p[k]+=[Vx[c]/s_*.16,Vy[c]/s_*.16]
        p=np.stack([nd.gaussian_filter1d(p[:,k],.55,mode='wrap') for k in(0,1)],1)
    print(f'pad {nr} {naam}: {len(p)} punten, ruimte {min(min(vrijheid[cel(x,y)],9) for x,y in p):.1f} m, vlieglijn {min(onder[cel(x,y)] for x,y in p):.1f} m, {best[0]*100:.0f}%')
    for x,y in p: zet(60,x,y,0,0,nr,water)
    for x,y in p: bezet(x,y,1.3 if water else .75)
    banen.append(p); nr+=1
stoep=np.minimum(np.minimum(Dm,Dw),nd.distance_transform_edt(~(vol&~nat))/PX); rij=~muur&~nat&~groen&(onder>2.2); vaart=nat&(nd.distance_transform_edt(~(vol&nat))/PX>1)
for n,a,b in [('Kanaalweg',(168,-196),(340,-70))]: baan(n,a,b,rij,stoep,.6)
for n,a,b in [('Kanaalweg naar de brug',(-20,-345),(112,-238)),('langs het plein',(186,-306),(262,-318)),('Oostsingel',(356,190),(400,60)),('Oosteinde noordkant',(-90,328),(80,250)),('Oosteinde zuidkant',(-60,290),(90,212)),('Oosteinde bij de poort',(150,206),(288,158)),('Zuidergracht',(130,14),(292,106)),('Gasthuislaan',(50,72),(190,166)),('Gasthuislaan verderop',(-140,-64),(30,58)),('Achterom',(-146,-142),(-134,-262)),('Brabantse Turfmarkt',(-228,60),(-176,-50)),('Burgwal',(-212,196),(-150,150)),('Voldersgracht',(-245,346),(-320,300))]: baan(n,a,b,rij,stoep,.75)
for n,a,b in [('fietspad langs de Zuidwal',(-56,-201),(48,-130)),('fietspad langs het water',(28,-257),(98,-201))]: baan(n,a,b,rij&nd.binary_dilation(fietspad,iterations=2),stoep,.62)
for n,a,b in [('varen op het kanaal',(20,-292),(350,-30)),('varen bij de Oostpoort',(358,30),(262,262)),('varen op de Zuidergracht',(112,-4),(296,98)),('varen op de Gasthuislaan',(-140,-74),(100,90)),('varen bij de Oostpoort binnen',(210,162),(290,142)),('varen op het Oosteinde',(-104,322),(64,250)),('varen op de Oude Langendijk',(-240,240),(-296,208)),('varen op het Achterom',(-138,-160),(-134,-280))]: baan(n,a,b,vaart,Di,1.5,1)
# --- langs en op het water
kant=langs<62; lab,_=nd.label(nd.binary_erosion(~muur&~nat)); open_=np.isin(lab,[k for k in np.unique(lab[(langs<6)&~muur&~nat]) if k and (lab==k).sum()>1500]); vrij=open_&~groen&~asfalt&~fietspad&~kramen; G=lambda k,m=45:GEBIED[k]&(langs<m)
for m,n in [(vak(-60,40,300,300),16),(vak(-300,-300,-60,360),14),(vak(300,20,372,210),4)]: [zet(3,x,y,0,langs_water(j,i)) for x,y,j,i in kies(nat&kant&m&(Di>1.15)&(Di<1.6)&(onder>2.2),n,12,2.9)]
[zet(15,x,y,-1.1,langs_water(j,i)) for x,y,j,i in kies(nat&kant&(abs(Di-1.3)<.2)&(onder>2),16,18,2.4)]
[zet(16,x,y,-1.09,rng.uniform(-3,3)) for x,y,j,i in kies(nat&kant&(abs(Di-1.35)<.3)&oud,34,9,1.2)]
for x,y,j,i in kies(nat&kant&(Di>1.9),17,34,3):
    for k in range(rng.integers(3,6)):
        q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
[zet(33,x,y,0,naar_water(j,i)) for x,y,j,i in kies(~muur&~nat&kant&veilig&(abs(Dw-.62)<.16)&(Dg>1.6)&(Dm>.5),9,44,1.6)] # hengelaars
for m,n in [(G('oostpoort')&(X>300),2),(G('gracht'),1),(G('oosteinde'),1)]: [zet(34,x,y,0,naar_water(j,i)) for x,y,j,i in kies(~muur&~nat&m&veilig&(dicht<30)&(abs(Dw-2.2)<.4)&(Dm>1.8),n,30,1.9)] # schilders
[zet(14,x,y,0,naar_water(j,i)+np.pi/2) for x,y,j,i in kies(~muur&~nat&kant&(abs(Dw-.75)<.15)&(Dm>1),9,70,.7)]
[zet(13,x,y,0,naar_water(j,i)+np.pi/2,rng.choice([0,1,2,2,1])) for x,y,j,i in kies(~muur&~nat&~asfalt&~fietspad&(G('kanaalweg')|G('gracht')|G('oosteinde'))&(dicht>2.6)&(abs(Dw-1.9)<.35)&(Dg>2.4)&(Dm>1),9,45,1.5)]
# --- vogels: 10 duif en 11 meeuw; a, b = midden van het rondje dat ze vliegen als je ze opschrikt (zie `baan` in src/stad/dieren.ts)
Hv=nd.maximum_filter(H,5); s_=np.linspace(.015,.985,64); hoog=np.sin(np.pi*s_)**.62; u_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*np.pi
def baan_vrij(x,y,h,cx,cy,top):
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*hoog); i=((cx+np.cos(b+u_)*R_-X0)*PX).astype(int); j=((cy+np.sin(b+u_)*R_-Y0)*PX).astype(int); w=np.hypot(cx+np.cos(b+u_)*R_-x,cy+np.sin(b+u_)*R_-y)>1.2; krap=min(krap,np.min(np.where(w&(Hv[j,i]>.3),h+top*.75*hoog-.25*hoog-Hv[j,i],99)))
    return krap>(1.3 if h>3 else .5)
def rondje(x,y,h,top):
    for r in(8.5,7,5.5,4.2):
        for t in rng.permutation(24)/24*2*np.pi:
            if baan_vrij(x,y,h,x+np.cos(t)*r,y+np.sin(t)*r,top): return x+np.cos(t)*r,y+np.sin(t)*r
for zone,n in (('markt',4),('kantoor',2),('oostpoort',1),('beestenmarkt',1),('turfmarkt',2),('burgwal',1),('kanaalweg',1)):
    k=0
    for x,y,j,i in kies(vrij&G(zone)&(np.minimum(Dm,Dw)>1.7)&(dicht<30)&(langs<45),n*6,14):
        c=rondje(x,y,0,5.4)
        if not c or k>=n: continue
        k+=1
        for _ in range(rng.integers(7,12)):
            a,d=rng.uniform(0,6.28),1.7*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[0]+(px-x)*.6,c[1]+(py-y)*.6)
            if vrij[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,0,*q,5.4): zet(10,px,py,0,rng.uniform(-3.1,3.1),*q)
# --- mensen per buurt: 32 muzikant, 31 kinderen, 30 praatgroep, 36 ladder, 35 veger, 4 kinderwagen, 1 stel, 0 wandelaar
def ruimte(x,y,a,r):
    l=0
    for s in np.arange(0,30,.4):
        c=cel(x+np.cos(a)*s,y+np.sin(a)*s)
        if not vrij[c] or vol[c] or Dm[c]<r or Dw[c]<r or dicht[c]<MENS: break
        l=s
    return l
def lopers(soort,m,n,uiteen,r):
    k=0
    for x,y,j,i in kies(vrij&m&veilig&(Dm>r+.2)&(Dw>r+.2),n*(16 if soort else 6),uiteen):
        if k>=n: break
        if vol[j,i]: continue
        a=max((ruimte(x,y,h,r),h) for h in(gevel(j,i),gevel(j,i)+np.pi,rng.uniform(-3,3))); l=min(a[0],27)
        if l<(7 if soort else 0): continue
        if l<3: l=0
        zet(soort,x,y,0,a[1],l,rng.uniform(0,1)); bezet_lijn(x,y,a[1],l,.62 if soort==0 else 1); k+=1
wijd=np.minimum(Dm,Dw)
for k,n in (('kantoor',1),('markt',1),('beestenmarkt',1)): [zet(32,x,y,0,rng.uniform(-3,3)) for x,y,j,i in kies(vrij&G(k)&(dicht>4.4)&(wijd>2.6)&(dicht<40),n,60,2.8)]
for k,n in (('kantoor',1),('oostpoort',1),('gracht',2),('oosteinde',1),('markt',2),('beestenmarkt',1),('turfmarkt',1),('kanaalweg',1)): [zet(31,x,y,0,gevel(j,i),q%2) for q,(x,y,j,i) in enumerate(kies(vrij&G(k)&(dicht>4.3)&(wijd>2.1),n,26,2.6))]
for k,n in (('kantoor',13),('kanaalweg',4),('oostpoort',7),('gracht',7),('oosteinde',5),('zuidwal',6),('turfmarkt',8),('markt',11),('beestenmarkt',6),('burgwal',5)): [zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4])) for x,y,j,i in kies(vrij&G(k)&(dicht>3.6)&(wijd>1.25),n,7 if k in('kantoor','markt') else 14,1.6)]
[zet(36,x,y,0,van_gevel(j,i)) for x,y,j,i in kies(vrij&oud&kant&(dicht>4)&(half<20)&(abs(Dg-.95)<.12)&(Dm>.6)&(Dw>1.6),7,60,1.5)]
[zet(35,x,y,0,gevel(j,i)+rng.choice([0,np.pi])) for x,y,j,i in kies(vrij&kant&(dicht>3.3)&(abs(Dg-1.35)<.2)&(Dm>.8)&(Dw>1.4),12,45,1.5)]
[zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4)) for x,y,j,i in kies(vrij&oud&(langs<34)&(dicht>1.7)&(abs(Dg-.45)<.12)&(Dw>.8),130,5.2,.7)] # potten en bakken met bloemen langs de gevels
for x,y,j,i in kies(vrij&oud&(langs<34)&(dicht>1.9)&(abs(Dg-.75)<.2)&(Dw>1),34,13,1.6): zet(2,x,y,0,gevel(j,i),rng.integers(2,6))
[zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1)) for x,y,j,i in kies(vrij&(langs<38)&(dicht>1.8)&(abs(Dg-.8)<.2)&(Dw>1),44,9,1.1)]
[zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9)) for x,y,j,i in kies(vrij&oud&(langs<30)&(abs(Dg-.45)<.12)&(Dw>.8),12,40,.5)]
for k,n in (('kantoor',1),('oostpoort',2),('gracht',3),('oosteinde',2),('turfmarkt',3),('markt',2),('beestenmarkt',1),('burgwal',2),('kanaalweg',1)): lopers(4,G(k),n,20,1.0)
for k,n in (('kantoor',7),('kanaalweg',5),('oostpoort',5),('gracht',7),('oosteinde',5),('zuidwal',5),('turfmarkt',9),('markt',8),('beestenmarkt',4),('burgwal',5)): lopers(1,G(k),n,9,1.1)
for k,n in (('kantoor',34),('kanaalweg',16),('oostpoort',18),('gracht',26),('oosteinde',18),('zuidwal',22),('turfmarkt',34),('markt',34),('beestenmarkt',14),('burgwal',18)): lopers(0,G(k),n,3.6,.75)
mx=nd.maximum_filter(H,5); rug=(H>=mx-.02)&(H>7)&(H<16)&(nd.minimum_filter(H,9)<H-1.2)&(half<20)&(half>3); j,i=np.nonzero(rug); gek=[]
for k in rng.permutation(len(j))[:6000]:
    x,y,h=X[j[k],i[k]],Y[j[k],i[k]],H[j[k],i[k]]
    if len(gek)>=16 or any(np.hypot(x-a,y-b)<30 for a,b in gek): continue
    c=rondje(x,y,h,4.32)
    if c: gek.append((x,y)); zet(11,x,y,h,rng.uniform(-3.1,3.1),*c)
# --- wat er tussen de gevels hangt: 9 waslijn, 10 vlaggetjes, 11 lichtsnoer; a is hoe breed
def breedte(x,y,h,top): # van gevel tot gevel, dwars op de straat
    uit=[]
    for k in(1,-1):
        s=.2
        while s<8 and H[cel(x+np.cos(h)*s*k,y+np.sin(h)*s*k)]<top: s+=.1
        uit.append(s)
    return uit
def hang(s,m,n,uiteen,hoog_,top,smal,breed):
    k=0; al=[]
    for x,y,j,i in kies(m&~muur,n*40,2.5):
        h=van_gevel(j,i); a,b=breedte(x,y,h,top)
        if k>=n or not smal<a+b<breed or max(a,b)>7.9 or any(np.hypot(x-q[0],y-q[1])<uiteen for q in al): continue
        x,y=x+np.cos(h)*(a-b)/2,y+np.sin(h)*(a-b)/2; hh=min([z_ for px,py,z_ in alle if np.hypot(px-x,py-y)<5]+[99])
        if abs(hh-hoog_)<2.2: continue
        ding(s,x,y,hoog_,h,a+b); al.append((x,y)); k+=1
ruimst=nd.maximum_filter(Dg,7); steegjes=~nat&oud&(Dg>ruimst-.25)&(Dg>1.2)
hang(9,steegjes&(Dg<3.4)&(langs<45),6,22,4.7,5.6,2.6,7); hang(10,steegjes&(Dg<6)&(kring(-318,243,130)|kring(-200,60,120))&(langs<60),8,8,6.9,7.6,5,11.5); hang(11,steegjes&(Dg<6)&(langs<60),22,9,7,7.6,4,11.5)
def pak(naam,l,k): a=np.array(l).reshape(-1,k); assert abs(a).max()<32768,naam; c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.astype('<i2').tobytes())+c.flush()); (O/f'{naam}.txt').write_bytes(t); print(naam,len(a),len(t),'bytes')
print(dict(sorted(tel.items(),key=lambda q:str(q[0])))); pak('plekken',P,5); pak('dingen',D,7); pak('leven',L,7)
print('mensen ongeveer',sum(tel.get(k,0)*w for k,w in((0,1),(1,2),(4,1),(30,3),(31,4),(32,5),(33,1),(34,1),(35,1),(36,1),(13,1.1),(3,.3)))+tel.get('plek 4',0)*2)
if len(sys.argv)>3:
    k=np.full((N,N,3),236,np.uint8); k[groen]=(205,222,190); k[klink]=(222,214,205); k[asfalt]=(190,190,196); k[fietspad]=(225,190,180); k[nat]=(150,185,215); k[laag>0]=(200,120,110); k[huis]=(150,135,128); np.save(S/'leven.npy',np.array([[*q] for q in L])); Image.fromarray(k[::-1]).save(sys.argv[3])
