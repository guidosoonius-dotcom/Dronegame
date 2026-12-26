"""Kiest plekken voor alles wat in Waddinxveen op straat, in de tuinen, in de wei, langs de kade en op het water te zien is. Uitvoer: plekken, dingen en leven (.txt).
Gebruik: python3 -I tools/waddinxveen/leven.py WERKMAP UITMAP. In de uitmap staan bomen.txt, grond.webp, straten.json, kade.txt en dektuin.json al (bak.py); in de werkmap spoor.json (de vijf routes, om de twee meter een punt [oost, noord, hoog]), laag.u8 (1 iets op kniehoogte, 2 opgehoogde grond, 4 iets op het dek van het Gouweplein, 8 iets op het perron) in perceel/ de kavelgrenzen achter de Brugweg (Kadastrale kaart van PDOK) en in city/ de rest van de kaart. Naast de drie lijsten komt er tuinen.json uit: heggen en schuttingen [x0, y0, x1, y1, hoogte, soort] in 1/40 m.
Lichtmasten langs de Henegouwerweg, de glasbakken en de borden staan waar ze volgens de kaart van de gemeente staan, en geparkeerde auto's waar er bij de hoogtemeting of op de luchtfoto ook een stond; mensen, dieren en boten zijn verzonnen. Iedereen blijft weg van de vlieglijn waar die laag is.
Dingen en leven: per ding zeven getallen (1/40 m, hoeken in 1/400 rad): soort, x, y, hoogte, hoek, a, b; de soorten staan in src/stad/straat.ts en src/stad/leven.ts. Plekken: soort, x, y, hoek, extra; de soorten staan in src/waddinxveen/stad/spullen.ts."""
import sys,json,glob,heapq,zlib,base64,numpy as np; from pathlib import Path; from scipy import ndimage as nd; from PIL import Image
S,O=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY,Q=104890,450700,40; N,X0,Y0,SIZE=3072,-800,-800,1600; PX=N/SIZE; rng=np.random.default_rng(31)
z=np.load(S/'city/bake.npz'); H,wat=z['H'],z['wat']; grond=np.asarray(Image.open(O/'grond.webp').convert('RGB')).astype(np.int16); laag=np.fromfile(S/'laag.u8',np.uint8).reshape(N,N)
assert ((grond[...,0]>128)==(wat>128)).mean()>.98 # zelfde kant boven
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); X=(xx+.5)/PX+X0; Y=(yy+.5)/PX+Y0; cel=lambda x,y:(min(N-1,max(0,int((y-Y0)*PX))),min(N-1,max(0,int((x-X0)*PX)))); afst=lambda m:(nd.distance_transform_edt(~m)/PX).astype(np.float32); vak=lambda x0,y0,x1,y1:(X>x0)&(X<x1)&(Y>y0)&(Y<y1); kring=lambda x,y,r:np.hypot(X-x,Y-y)<r
def af(punten): # afstand tot een rij punten
    m=np.zeros((N,N),bool)
    for x,y in punten: m[cel(x,y)]=True
    return afst(m) if m.any() else np.full((N,N),999.,np.float32)
R={}
for r in json.loads((S/'spoor.json').read_text()): p=np.array(r['p'],float); n=len(p); t=np.arange(0,n,.5); R[r['naam']]=np.stack([np.interp(t,np.arange(n+1),np.r_[p[:,k],p[:1,k]]) for k in range(3)],1)
PILOOT=[(281.5,177.4),(58,366.6),(-344.4,-79.4),(172,84),(-752,-444.4)]
alle=np.concatenate(list(R.values())); lijn_=lambda h:af([(x,y) for x,y,z_ in alle if z_<h]+PILOOT); langs=af([(x,y) for x,y,_ in alle]); dicht=lijn_(4.7); onder=lijn_(3.3); half=lijn_(9.5) # tot de vlieglijn: overal, waar hij laag is, waar hij heel laag is
huis=H>1.2; hoogop=(laag&2)>0; muur=huis|((laag&1)>0); nat=wat>100; Dg,Dm,Dw,Di=afst(huis&~hoogop),afst(muur),afst(nat),(nd.distance_transform_edt(nat)/PX).astype(np.float32)
g3=lambda a:np.gradient(nd.gaussian_filter(a,2)); gy,gx=g3(Dg); wy,wx=g3(Di); vy,vx=g3(Dw)
gevel=lambda j,i:np.arctan2(gx[j,i],-gy[j,i]); van_gevel=lambda j,i:np.arctan2(gy[j,i],gx[j,i]); naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wx[j,i],-wy[j,i])
r_,g_,b_=(grond[...,k] for k in range(3)); asfalt=b_>215; klink=(b_>150)&~asfalt; fietspad=(abs(r_-26)<8)&~nat; stoepsteen=(abs(r_-13)<5)&~nat; groen=g_>128; weg=asfalt|klink|fietspad; Dweg=afst(weg|stoepsteen); Dr=afst(weg)
lees=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode((O/f'{n}.txt').read_bytes()),-15),'<i2').reshape(-1,k); bomen=lees('bomen',3); vol=np.zeros((N,N),bool)
def bezet(x,y,r):
    j,i=cel(x,y); k=int(r*PX)+2; a,b=slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1); vol[a,b]|=(X[a,b]-x)**2+(Y[a,b]-y)**2<r*r
def bezet_lijn(x,y,h,l,r):
    for s in np.arange(0,l+.01,.4): bezet(x+np.cos(h)*s,y+np.sin(h)*s,r)
for x,y,r in bomen: bezet(x/Q,y/Q,.8 if r<2000 else .3+(r%1000)/Q)
# wat er al staat zonder dat het hier gekozen wordt: de weekmarkt en de ijsbaan (src/waddinxveen/stad/markt.ts) en de verstopte grapjes (src/waddinxveen/stad/verstopt.ts)
vol|=vak(-383.6,-78.2,-362.8,-66)|vak(-392.3,-88.4,-353,-83.6)
for x,y,r in((-402.3,-71.2,4.2),(-401.4,-77.6,2),(-405,-76.6,1.2),(-404.9,-78.5,1.2),(-398.9,-67.8,.7),(-399.7,-66.7,.7),(-405.5,-67.6,.7),(-399.2,-68.4,.6),(-380.8,-84.6,1.7),(-370.9,-83.9,1.7),(-399.6,-80.6,1.7),(-400.9,-78.4,1),(436,170.8,2.4),(174,5,6),(-341.4,-484.4,3.2),(4.6,227.2,1.4),(6.4,226.8,1.4),(8.2,226.4,1.4),(2.6,227.6,1.4),(499.9,173.3,1.3),(514.7,121,2),(-311.8,-118,2),(-731.2,-425.8,2.6)): bezet(x,y,r)
bezet_lijn(49.5,220,-.156,14.2,.9)
# waar het verkeer rijdt (tools/waddinxveen/verkeer.py), en het spoor
V=json.loads((O/'verkeer.json').read_text()); rijden=np.zeros((N,N),bool); BANEN=[(np.array(l,float).reshape(-1,2)/10,r) for k,r in(('lijnen',1.75),('fiets',1.05)) for l in V[k]]
for l,r in BANEN:
    for a,b in zip(l,np.roll(l,-1,0)):
        for t in np.arange(0,1,.7/max(.7,np.hypot(*(b-a)))): x,y=a+(b-a)*t; max(abs(x),abs(y))<798 and bezet(x,y,r)
rijden|=vol; spoorbaan=vak(-484,-800,-462,800)&(abs(b_-89)<8)&~groen; vol|=spoorbaan
ZONES={'plein':vak(-410,-275,-272,-18),'school':vak(48,353,122,432),'oranjelaan':vak(-15,205,165,352)|vak(122,352,186,470),'kade_n':vak(166,186,207,340),'kade_z':vak(156,58,187,168),'kerk':vak(62,196,150,252),'thijssen':vak(20,196,62,252),'brugweg':vak(256,168,742,205),'achter':vak(262,100,742,153),'station':vak(-500,186,-400,350),'oost':vak(-400,222,18,335),'west':vak(-520,-310,-411,186),'wokkels':vak(-765,-482,-530,-318),'gemaal':vak(-530,-510,-212,-352),'woonwijk':vak(-212,-425,118,-335),'gouwe_z':vak(90,-335,166,58)}
P,D,L=[],[],[]; tel={}; telt=lambda k,n=1:tel.__setitem__(k,tel.get(k,0)+n); rond=lambda h:(h+np.pi)%(2*np.pi)-np.pi
LAMP,REK,TERRAS,HOOG,LAAG,BOOG=1,2,4,5,6,7; AFVAL,PAAL,BLOEM,VLAG,WIJZER,PICKNICK,ABRI,BORD=range(10,18); POST,KAST,GLAS,KLIKO,TRAMPOLINE,JACHT,KOE,SCHAAP,REIGER,AUTO,DROOG,MOES,SCHOMMEL,STEIGER,KAS=20,21,22,23,24,25,26,27,28,30,31,32,33,34,35
MAAT={LAMP:(4.2,0,.35),HOOG:(9.2,2.1,.2),LAAG:(4.4,0,.3),BOOG:(6.3,2.1,.2),VLAG:(7.5,1.8,.15),ABRI:(2.5,0,2.1),TRAMPOLINE:(2.55,0,1.8),KAS:(2.2,0,1.6),SCHOMMEL:(2.2,0,1.5),JACHT:(2.2,0,4.6)} # hoogte, hoe ver de arm uitsteekt, en de straal: hier kun je tegenaan vliegen
def te_dicht(s,x,y,hoek,ruim=2.15):
    if s not in MAAT: return False
    h,arm,r=MAAT[s]; k=alle[(abs(alle[:,0]-x)<9)&(abs(alle[:,1]-y)<9)]; return len(k)>0 and any((np.maximum(np.hypot(k[:,0]-x-np.cos(hoek)*d,k[:,1]-y-np.sin(hoek)*d)-r,0)**2+(np.maximum(k[:,2]-h,0)+(d>0)*np.maximum(h-.4-k[:,2],0))**2).min()<ruim**2 for d in np.linspace(0,arm,1+int(arm>0)*3)) # de paal telt tot de grond, de arm alleen waar hij hangt
def plek(s,x,y,hoek=0,extra=0):
    if te_dicht(s,x,y,hoek): return telt(f'te dicht bij de vlieglijn {s}')
    P.append([s,round(x*Q),round(y*Q),round(rond(hoek)*400),round(extra*Q)]); telt(f'plek {s}'); return True
def ding(s,x,y,h=0,hoek=0,a=0,b=0): D.append([s,round(x*Q),round(y*Q),round(h*Q),round(rond(hoek)*400),round(a*Q),round(b*Q)]); telt(f'ding {s}')
def zet(s,x,y,h=0,hoek=0,a=0,b=0): L.append([s,round(x*Q),round(y*Q),round(h*Q),round(rond(hoek)*400),round(a*Q),round(b*Q)]); telt(s)
def kies(m,n,afstand,r=0,al=()): # n plekken in masker m, minstens `afstand` uit elkaar; houdt daarna straal r bezet
    j,i=np.nonzero(m&~vol); o=rng.permutation(len(j)); gek=[]; al=list(al)
    for k in o:
        x,y=float(X[j[k],i[k]]),float(Y[j[k],i[k]])
        if all((x-a)**2+(y-b)**2>afstand**2 for a,b,*_ in gek+al): gek.append((x,y,j[k],i[k]))
        if len(gek)>=n: break
    for x,y,_,_ in gek: r and bezet(x,y,r)
    return gek
def punten(laag_,soort,ver,uit_elkaar=.6): # wat er volgens de kaart staat, binnen `ver` meter van een route
    uit={}; lijst=[]
    for f in sorted(glob.glob(f'{S}/city/bgt/{laag_}_*.json')):
        for q in json.loads(Path(f).read_text())['features']:
            e=q['properties']; c=q['geometry']['coordinates']
            if e.get('eind_registratie') or e.get('plus_type') not in soort: continue
            c=c[0] if q['geometry']['type']=='MultiPoint' else c; uit[e['lokaal_id']]=(c[0]-OX,c[1]-OY)
    for x,y in uit.values():
        if max(abs(x),abs(y))>790: continue
        c=cel(x,y)
        if langs[c]<ver and not nat[c] and all((x-a)**2+(y-b)**2>uit_elkaar**2 for a,b in lijst): lijst.append((float(x),float(y)))
    return lijst
open_=lambda r:(nd.distance_transform_edt(~vol)/PX)>r # zo ver van alles wat er al staat
MENS=2.75; veilig=(onder>MENS)&(dicht>1.7)
# --- lantaarns: hoge masten langs de Henegouwerweg waar de kaart ze geeft, en verder om de 27 meter langs de straten bij een route
wegrand=(nd.distance_transform_edt(~(asfalt|klink))/PX).astype(np.float32); ry,rx=g3(wegrand); naar_weg=lambda c:np.arctan2(-ry[c],-rx[c]); breed=nd.maximum_filter(nd.distance_transform_edt(asfalt)/PX,int(9*PX)|1); lampen=[]
def lamp(s,x,y,h=0,uiteen=17):
    c=cel(x,y)
    if muur[c] or nat[c] or vol[c] or hoogop[c] or any((x-a)**2+(y-b)**2<uiteen**2 for a,b in lampen) or spoorbaan[c]: return False
    if plek(s,x,y,h): lampen.append((x,y)); bezet(x,y,.6); return True
for x,y in punten('paal',('lichtmast',),130,3):
    c=cel(x,y)
    if x>185 and not vol[c] and not huis[c] and not hoogop[c] and wegrand[c]<6: lamp(HOOG,x,y,naar_weg(c))
kade=lees('kade',4); kant=[(a/Q,b/Q,c/Q,d/Q) for a,b,c,d in kade[1:1+kade[0,0]]] # stenen kaden; het water ligt rechts
for a,b,c,d in kant: # oude lantaarns op de kaden langs de Gouwe
    l=np.hypot(c-a,d-b); x,y=(a+c)/2,(b+d)/2
    if l<.5 or not 150<x<215 or not 60<y<330: continue
    n=np.array([d-b,a-c])/l; lamp(LAMP,x-n[0]*1.5,y-n[1]*1.5)
STEEN={k:v for k,v in json.loads((O/'straten.json').read_text()).items()}; GEEN={'Gouweplein','Passage','Promenade','Marktstraat','Doorsteek','Spoorpad','Binnendoor'}
def zij(x,y,n,ver=9.5): # van het midden van de weg naar opzij: waar houdt hij op?
    for s in np.arange(.8,ver,.25):
        c=cel(x+n[0]*s,y+n[1]*s)
        if not (asfalt[c] or klink[c] or fietspad[c]): return s
for naam,lijnen in STEEN.items():
    if naam in GEEN: continue
    for q in lijnen:
        q=np.array(q,float).reshape(-1,2)/10; l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        for k,s in enumerate(np.arange(6,l[-1],4 if naam=='Brugweg' and q[:,0].max()>300 else 13.5)):
            x,y=(np.interp(s,l,q[:,i]) for i in(0,1)); x2,y2=(np.interp(s+1,l,q[:,i]) for i in(0,1)); c=cel(x,y)
            if langs[c]>105 or max(abs(x),abs(y))>780: continue
            T=np.array([x2-x,y2-y]); T=T/max(1e-6,np.hypot(*T)); brugweg=naam=='Brugweg' and x>255; hoog_=breed[c]>3.2 and naam not in('Oranjelaan','Noordkade','Zuidkade','Nesse')
            for e in((1,-1) if brugweg and T[0]>0 or not brugweg and k%2 else (-1,1)): # langs de Brugweg staan ze aan de noordkant
                n=np.array([-T[1],T[0]])*e; o=zij(x,y,n)
                if o and lamp(BOOG if brugweg else HOOG if hoog_ else LAAG,x+n[0]*(o+.45),y+n[1]*(o+.45),np.arctan2(-n[1],-n[0]),23 if brugweg else 17): break
for x,y,j,i in kies(~muur&~nat&stoepsteen&(langs<60)&(Dm>1)&ZONES['station'],8,24): lamp(LAAG,x,y)
# --- achtertuinen aan de sloot achter de Brugweg: heggen (0 en 1 hoog, 3 laag) en schuttingen (2) op de kavelgrenzen
BRUG=[(x/Q,y/Q,h/400,l/Q,b/Q) for x,y,h,l,b in json.loads((O/'bruggetjes.json').read_text())]; brugpad=np.full((N,N),99.,np.float32)
for x,y,h,l,b in BRUG:
    if not(255<x<740 and 40<y<150): continue
    t=(np.cos(h),np.sin(h)); a=slice(cel(0,y-12)[0],cel(0,y+12)[0]); c=slice(cel(x-12,0)[1],cel(x+12,0)[1]); u=(X[a,c]-x)*t[0]+(Y[a,c]-y)*t[1]; v=(Y[a,c]-y)*t[0]-(X[a,c]-x)*t[1]; brugpad[a,c]=np.minimum(brugpad[a,c],np.hypot(np.maximum(abs(u)-l/2-2,0),np.maximum(abs(v)-b/2,0)))
HEG=[]; heg_m=np.zeros((N,N),bool); kan=~muur&~nat&~weg&(Dw>1)&(brugpad>.9)&(dicht>1.7)&vak(262,60,738,152)
for f in json.loads((S/'perceel/p.json').read_text())['features']:
    p=np.array(f['geometry']['coordinates'][0],float)[:,:2]-[OX,OY]
    for a,b in zip(p,p[1:]):
        d=b-a; l=np.hypot(*d)
        if l<3 or abs(d[0])>abs(d[1])*.4: continue
        if d[1]<0: a,b=b,a; d=-d
        s=np.arange(0,l,.4); c=[cel(*(a+d/l*q)) for q in s]; goed=[bool(kan[q] and not heg_m[q[0]-1:q[0]+2,q[1]-1:q[1]+2].any()) for q in c]+[False]; soort=[0,2,1,0,3,2,0,4][int(abs(a[0]*3.7+(a[1]>120)*5))%8]; i=0
        for k,g in enumerate(goed):
            if g: continue
            if k-i>6 and soort<4: # in stukken, want niet iedereen snoeit even strak; soort 4 laat de tuinen in elkaar overlopen
                v,w=s[i],s[k-1]; n=max(1,round((w-v)/(9 if soort==2 else 6.5)))
                for q in range(n): e,g_=a+d/l*(v+(w-v)*q/n),a+d/l*(v+(w-v)*(q+1)/n); hh={0:1.55,1:1.7,2:1.8,3:.8}[soort]+(0 if soort==2 else rng.uniform(-.18,.18)); HEG.append([round(e[0]*Q),round(e[1]*Q),round(g_[0]*Q),round(g_[1]*Q),round(hh*Q),soort]); bezet_lijn(*e,np.arctan2(d[1],d[0]),(w-v)/n,.55)
                for q in c[i:k]: heg_m[q]=True
            i=k+1
Dm=np.minimum(Dm,afst(heg_m)); (O/'tuinen.json').write_text(json.dumps({'heg':HEG},separators=(',',':'))); print('heggen en schuttingen',len(HEG),'samen',round(sum(np.hypot(a[2]-a[0],a[3]-a[1]) for a in HEG)/Q),'m')
T_=ZONES['achter']&groen&~muur&~nat&(Y<152)&(Dw>1.6); RAND_=ZONES['achter']&~muur&~nat&(Y>108)&(Y<146)&(abs(Dw-.42)<.16)&(brugpad>2.2)&(langs<14)
for x,y,j,i in kies(RAND_,13,26,1.4): # vlonders, de helft met een roeiboot ervoor
    f=naar_water(j,i); plek(STEIGER,x,y,f+np.pi/2); u,v=x+np.cos(f)*2.1,y+np.sin(f)*2.1
    if len(P)%2 and Di[cel(u,v)]>.9: zet(15,u,v,-1.1,f+np.pi/2)
for s,n,uit_,m,r in((KAS,8,34,(Dm>2.1)&(Dw>2.6)&(dicht>3.4),2.2),(DROOG,11,27,(Dm>1.5)&(langs<34),1.4),(MOES,26,10,(Dm>1.7)&(langs<45),1.75),(SCHOMMEL,5,60,(Dm>2.2)&(dicht>3.2)&(langs<34),2)):
    for x,y,j,i in kies(T_&m,n,uit_,r): plek(s,x,y,rng.choice([0,np.pi/2])+rng.normal(0,.05) if s!=DROOG else rng.uniform(-3,3))
[zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.2),rng.integers(0,4)) for x,y,j,i in kies(ZONES['achter']&~muur&~nat&(abs(Dg-.5)<.14)&(Y>122)&(Y<152)&(langs<30),30,7,.6)]
# --- fietsenrekken
def rek(x,y,h,n,los=False): # n fietsen op een rij, vanaf (x, y) in de richting h
    c=[cel(x+np.cos(h)*.62*i,y+np.sin(h)*.62*i) for i in range(n)]
    if n<2 or not los and any(muur[q] or vol[q] or nat[q] for q in c) or min(dicht[q] for q in c)<1.5: return telt('geen rek')
    plek(REK,x,y,h,n); bezet_lijn(x,y,h,.62*(n-1),1.05)
PALEN=(304,298.5,293,287.4,281.5,276.2,270.6,265) # de fietsenstallingen op het Stationsplein, tussen de palen
for x0,x1,ys in((-487.6,-482.8,PALEN),(-462.6,-458.2,(304,299,293.4,288.5,283,277.8,272.6)),(-459.4,-454.6,(239,233.6,227.8,222.6,216.8))):
    for a,b in zip(ys,ys[1:]):
        for x in(x0+1.15,x1-1.15): n=int(rng.integers(2,8)); n>2 and rek(x,b+.6,np.pi/2,min(n,int((a-b-1)/.62)),True)
for x,y0,y1 in((-398.9,-221,-206),(-401.7,-249,-241),(-383.4,-254,-243.6)): # bij de winkels
    for y in np.arange(y0,y1-3,5.2): rek(x,y,np.pi/2,int(rng.integers(5,9)))
for x,y,h,n in((181.4,186.4,1.32,8),(180.6,176.6,1.32,0),(64.5,366.2,0,0)): n and rek(x,y,h,n)
RUST=~muur&~nat&~groen&~weg
for k,m,n in(('school',Dg>.8,6),('kerk',Dg>.6,2),('thijssen',Dg>.6,3),('kade_z',Dg>.6,2),('kade_n',Dg>.6,3),('plein',(Dg>.6)&(Y>-80),4),('gemaal',Dg>.6,1)):
    for x,y,j,i in kies(RUST&ZONES[k]&m&(Dg<1.25)&(dicht>2.4)&(langs<70),n*5,9): 
        if n>0: h=gevel(j,i); a=len(P); rek(x-np.cos(h)*2,y-np.sin(h)*2,h,int(rng.integers(5,9))); n-=len(P)>a
# --- geparkeerde auto's: waar er bij de hoogtemeting ook een stond, en wat er op de luchtfoto langs de kant van de weg staat
def auto(x,y,h,k,strook=False): # op de parkeerstrook van de Brugweg vlieg je over de auto's heen
    hoeken=[cel(x+np.cos(h)*a-np.sin(h)*b,y+np.sin(h)*a+np.cos(h)*b) for a in(-2.1,-1,0,1,2.1) for b in(-.8,0,.8)]
    if any(huis[q] or nat[q] or laag[q]&3 for q in hoeken) or not strook and (min(dicht[q] for q in hoeken)<1.1 or any(vol[q] for q in hoeken)): return telt('auto past niet')
    plek(AUTO,x,y,h+np.pi*(rng.random()<.5),k/Q); bezet_lijn(x-np.cos(h)*2.2,y-np.sin(h)*2.2,h,4.4,1.05)
brug=np.array([q for l in STEEN['Brugweg'] for q in np.array(l,float).reshape(-1,2)/10]); brug=brug[(brug[:,0]>330)]; brug=brug[np.argsort(brug[:,0])]; schuin=lambda x:np.arctan2(np.interp(x+4,brug[:,0],brug[:,1])-np.interp(x-4,brug[:,0],brug[:,1]),8)
STROOK=[(375.3,173.8),(380.4,174),(386.4,174.5),(396.5,174.9),(420,176.6),(434.7,177.4),(450.8,178.4),(462.7,178.8),(468,179.1),(498.9,180.6),(536,182.5),(555,183.3),(567.5,183.9),(598,185.2),(619.6,185.9),(648,187),(677,188.6)]
RAMP=[(277.5,183,90),(263.5,176.5,90),(282,177,90),(255.5,124.5,80),(273.5,158.5,2),(293,159,2),(299,159.3,2),(303.8,159.4,2),(313.5,159.8,2),(328.3,160.5,3),(333.3,160.9,3),(338.3,161.1,3),(386.2,163.7,90),(393.3,164,90),(363,178.3,90)]
ERF=[(-89,261,80),(-82,256.5,10),(-82,253.5,10),(-75,257,85),(-76,254,85),(-352,-487,5),(-243,-371,85),(-406,311,60),(-409,299,0),(-403,299,0),(-443,255,65),(137.5,-112,80),(137,-115,80),(48,210.5,-10),(55.5,209,-10),(62.5,207.5,-10),(68.5,206,-10),(75,204,-10),(81,202,-12),(87,201,-12),(163.6,122,88),(163.8,128,88),(164.2,136,88)]
for k,(x,y) in enumerate(STROOK): auto(x,y+.15,schuin(x),4600+k,True)
for k,(x,y,h) in enumerate(RAMP+ERF): auto(x,y,np.radians(h),4700+k)
for k,(x,y,h,b) in enumerate(json.loads((S/'city/parkeer.json').read_text())):
    if b and langs[cel(x,y)]<(120 if half[cel(x,y)]<60 else 70): auto(x,y,np.radians(h),k)
# --- straatmeubilair van de kaart, en wat er op de luchtfoto of in het echt ook staat
for s,laag_,soort,ver,uit_,vrij_ in((VLAG,'paal',('vlaggenmast',),140,1.5,2),(WIJZER,'bord',('wegwijzer',),60,3,1.6),(KAST,'kast',(None,'CAI-kast','elektrakast','gaskast','telecom kast','rioolkast','openbare verlichtingkast','verkeersregelinstallatiekast','telkast','GMS kast','onbekend'),60,3,1.6),(GLAS,'bak',('afval apart plaats',),95,1.6,2.2)):
    for x,y in punten(laag_,soort,ver,uit_):
        c=cel(x,y)
        if muur[c] or vol[c] or hoogop[c] or dicht[c]<vrij_: continue
        plek(s,x,y,naar_weg(c)+np.pi/2 if Dr[c]<6 else van_gevel(*c)+np.pi/2); bezet(x,y,{GLAS:1.2}.get(s,.6))
for x,y,h in((-446.9,281,0),(-446.7,262,0),(-.6,227.9,1.35),(98.5,208.6,1.33)): # bushokjes, met wie er wacht
    c=cel(x,y)
    if vol[c] or muur[c]: print('geen bushokje bij',x,y); continue
    plek(ABRI,x,y,h+np.pi/2); bezet(x,y,2.4)
    for d in(-.9,.5): zet(0,x+np.cos(h+np.pi/2)*d+np.cos(h)*.95,y+np.sin(h+np.pi/2)*d+np.sin(h)*.95,0,h,0,rng.uniform(0,1))
stoep=((Dweg<4)|ZONES['school'])&~groen&~weg; vrij=~muur&~nat&stoep&~hoogop&~spoorbaan&(langs<75); wijd=np.minimum(Dm,Dw)
for k,n in(('plein',5),('station',3),('kade_n',2),('kade_z',2),('school',1),('kerk',1),('wokkels',1),('woonwijk',2)): [plek(AFVAL,x,y,naar_weg((j,i))+np.pi/2) for x,y,j,i in kies(vrij&ZONES[k]&(wijd>.7)&(dicht>1.6)&(langs<45),n,30,.6)]
for k,n in(('plein',1),('kerk',1),('brugweg',1),('woonwijk',1)): [plek(POST,x,y,naar_weg((j,i))+np.pi/2) for x,y,j,i in kies(vrij&ZONES[k]&(wijd>.8)&(Dr<1.6)&(dicht>2)&(langs<45),n,60,.8)]
[plek(PICKNICK,x,y,rng.uniform(-3,3)) for x,y,j,i in kies(groen&~muur&~nat&(ZONES['wokkels']|kring(-535,300,60)|ZONES['kade_n'])&(Dm>3)&(Dw>2.5)&(dicht>4)&(langs<60)&~hoogop,4,26,2.4)]
[plek(BLOEM,x,y,gevel(j,i)) for x,y,j,i in kies(vrij&ZONES['plein']&(Dg>1.2)&(Dg<2.2)&(dicht>2.6),9,11,1.3)]
# klikobakken naast de voordeuren, en in één straat staan ze klaar voor de vuilniswagen
for m,n in((ZONES['achter']|ZONES['brugweg']|vak(256,150,742,172),16),(ZONES['oranjelaan'],10),(ZONES['woonwijk'],22),(ZONES['oost']|ZONES['station'],12),(ZONES['gouwe_z'],8),(ZONES['gemaal'],5)):
    for x,y,j,i in kies(m&~muur&~nat&~weg&~hoogop&(abs(Dg-.62)<.14)&(dicht>1.8)&(langs<62),n,9,.9):
        h=gevel(j,i); f=van_gevel(j,i)+np.pi/2; w=[k for k in rng.permutation(4) if k!=1 or rng.random()<.6][:int(rng.integers(1,4))]
        for q,k in enumerate(w):
            u,v=x+np.cos(h)*(q-(len(w)-1)/2)*.72,y+np.sin(h)*(q-(len(w)-1)/2)*.72
            if not muur[cel(u,v)]: plek(KLIKO,u,v,f+rng.normal(0,.06),k)
for x,y,j,i in kies(ZONES['woonwijk']&stoep&~muur&~hoogop&(Dr>.35)&(Dr<.8)&(Dm>.6)&(langs<40)&vak(-200,-425,20,-385),30,5.2,.5): plek(KLIKO,x,y,naar_weg((j,i))+np.pi/2+rng.normal(0,.12),1)
plek(TRAMPOLINE,472.1,113.8); bezet(472.1,113.8,2.2) # hier springt iemand (src/waddinxveen/stad/verstopt.ts)
[plek(TRAMPOLINE,x,y) for x,y,j,i in kies((ZONES['achter']&(Y<150)|ZONES['woonwijk']|ZONES['gouwe_z']|ZONES['oost'])&~muur&~nat&~weg&~stoepsteen&(Dr>7)&(Dm>2.1)&(Dg>2.4)&(Dg<11)&(Dw>2.3)&(dicht>3.9)&(langs<70)&~hoogop,12,34,2.1,[(472.1,113.8)])]
# --- terrassen: aan de Noordkade, bij de Nesse, op het Gouweplein en voor De Kroon
def terras(m,n,uit_,h=None): [(plek(TERRAS,x,y,(gevel(j,i) if h is None else h)+rng.uniform(-.1,.1)),bezet(x,y,2.1)) for x,y,j,i in kies(m&~muur&~nat&~weg&(dicht>3)&(Dm>1.6)&(Dw>1.8),n,uit_)]
terras(vak(179,190,189,213),6,3.7,1.3); terras(vak(181,213,191,240),4,3.8,1.3); [(plek(TERRAS,x,y,h),bezet(x,y,2.1)) for x,y,h in((-386,-76.4,.05),(-394.6,-75.4,1.5),(-380.9,-85.6,0),(-377,-85.8,-.08),(-373.1,-85.6,.06))]; terras(vak(-372,-69,-352,-60)|vak(-398,-37,-352,-28),4,4.2,0); terras(vak(-330,-206,-290,-194),3,5,0); terras(ZONES['achter']&(Y>118)&(Y<150)&(Dg>2.2)&(Dg<9)&(langs<30),5,55,1.57)
# --- 60: paden. Een fietser of sloep rijdt heen over de ene kant en terug over de andere.
def pad(van,naar,ruim,kost):
    a,b=cel(*van),cel(*naar); g={a:0.}; terug={}; q=[(0.,a)]
    while q:
        d,c=heapq.heappop(q)
        if c==b: break
        if d>g[c]: continue
        for dj,di in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            e=(c[0]+dj,c[1]+di)
            if not(0<=e[0]<N and 0<=e[1]<N) or not ruim[e]: continue
            n=d+np.hypot(dj,di)*kost[e]
            if n<g.get(e,1e18): g[e]=n; terug[e]=c; heapq.heappush(q,(n,e))
    else: return None
    l=[b]
    while l[-1]!=a: l.append(terug[l[-1]])
    return np.array([(X[c],Y[c]) for c in l[::-1]],float)
def lus(l,opzij,stap=2.5): # glad, en dan twee kanten met een bocht aan elk eind
    l=np.stack([nd.gaussian_filter1d(l[:,k],7,mode='nearest') for k in(0,1)],1); s=np.r_[0,np.cumsum(np.hypot(*np.diff(l,axis=0).T))]; t=np.arange(0,s[-1],stap); C=np.stack([np.interp(t,s,l[:,k]) for k in(0,1)],1); T=np.gradient(C,axis=0); T/=np.hypot(*T.T)[:,None]; Nn=np.stack([-T[:,1],T[:,0]],1)
    bocht=lambda c,t,n,k:[c+k*(-n*np.cos(a)*opzij+t*np.sin(a)*opzij*1.6) for a in(.6,1.57,2.54)]
    return np.array([*(C-Nn*opzij),*bocht(C[-1],T[-1],Nn[-1],1),*(C+Nn*opzij)[::-1],*bocht(C[0],-T[0],-Nn[0],1)])
nr=0
def baan(naam,van,naar,ruim,vrijheid,opzij,water=0,wijk=30):
    global nr
    d=np.array(naar,float)-van; t=np.clip(((X-van[0])*d[0]+(Y-van[1])*d[1])/(d@d),0,1); w=np.hypot(X-van[0]-t*d[0],Y-van[1]-t*d[1])<wijk; ok=ruim&(vrijheid>opzij+.5)&w; lb,_=nd.label(ok,np.ones((3,3))); n=np.bincount(lb[ok],minlength=2); best=None
    for k in np.argsort(n)[::-1][:6]:
        if k and n[k]: q=t[lb==k]; best=max(best or (0,0),(q.max()-q.min(),k))
    if not best: print('geen ruimte:',naam); return
    j,i=np.nonzero(lb==best[1]); van,naar=[(X[j[c],i[c]],Y[j[c],i[c]]) for c in(np.argmin(np.hypot(X[j,i]-e[0],Y[j,i]-e[1])) for e in(van,naar))]
    l=pad(van,naar,ok,1+9*np.exp(-np.clip(vrijheid-opzij-.7,0,9)/.5)+(0 if water else 6.*~(klink|asfalt|fietspad))) # liever over de straat of het fietspad dan over de stoep
    if l is None or len(l)<40: print('geen pad:',naam); return
    p=lus(l,opzij); Vy,Vx=np.gradient(nd.gaussian_filter(np.minimum(vrijheid,4),1.5))
    for _ in range(14):
        for k,(x,y) in enumerate(p):
            c=cel(x,y); s_=np.hypot(Vx[c],Vy[c])
            if vrijheid[c]<.75 and s_>1e-3: p[k]+=[Vx[c]/s_*.16,Vy[c]/s_*.16]
        p=np.stack([nd.gaussian_filter1d(p[:,k],.55,mode='wrap') for k in(0,1)],1)
    print(f'pad {nr} {naam}: {len(p)} punten, ruimte {min(min(vrijheid[cel(x,y)],9) for x,y in p):.1f} m bij {tuple(round(float(v)) for v in min(p,key=lambda q:vrijheid[cel(*q)]))}, vlieglijn {min(onder[cel(x,y)] for x,y in p):.1f} m, {best[0]*100:.0f}%')
    for x,y in p: zet(60,x,y,0,0,nr,water); bezet(x,y,1.3 if water else .75)
    nr+=1
ruimte_=np.minimum(np.minimum(Dm,Dw),nd.distance_transform_edt(~(vol&~nat))/PX); rij=~muur&~nat&~groen&~hoogop&(onder>2.2); vaart=nat&(nd.distance_transform_edt(~(vol&nat))/PX>1)
for n,a,b in(('Spoorpad noord',(-452,232),(-451,312)),('Spoorpad zuid',(-463,180),(-462,-270)),('fietspad westkant',(-497,200),(-486,330)),('Limaweg',(-520,-400),(-430,-470))): baan(n,a,b,rij&nd.binary_dilation(fietspad,iterations=2),ruimte_,.62)
for n,a,b in(('Juliana van Stolberglaan',(-190,-404),(44,-404)),('Zuidkade zuid',(136,-60),(104,-330)),('Kanaaldijk',(-238,-330),(-262,-480)),('Tweede Bloksweg',(-20,352),(-6,250)),('Nesse',(150,300),(172,216))): baan(n,a,b,rij,ruimte_,.75)
baan('varen op het kanaal',(-216,-40),(-262,-470),vaart,Di,1.6,1,70)
# --- langs en op het water
bij=langs<62; oever=lambda k:ZONES[k]&(langs<62); GOUWE=vak(85,-420,240,520); KANAAL=vak(-320,-660,-196,40)
al=[]
for x,y,j,i in kies(nat&GOUWE&(X<vx*0+215)&(abs(Di-2.35)<.3)&(langs<75)&(Dw<9)&(naar_water(slice(None),slice(None))==naar_water(slice(None),slice(None)))&(Y>-330),400,17):
    q=[a for a in range(-60,61,12)]; h=langs_water(j,i); west=nat[cel(x+6,y)] and not nat[cel(x-6,y)] # aan de westkant ligt de kade; aan de oostkant vaart het schip langs
    if not west or len(al)>=13 or 150<y<200 or 60<y<186 or te_dicht(JACHT,x,y,h,1.2): continue
    if any(not nat[cel(x+np.cos(h)*s,y+np.sin(h)*s)] for s in(-5,-2.5,2.5,5)): continue
    plek(JACHT,x,y,h+np.pi*(rng.random()<.35)); bezet_lijn(x-np.cos(h)*5,y-np.sin(h)*5,h,10,2.2); al.append((x,y))
for m,n in((KANAAL,9),(vak(100,-330,175,60),5),(vak(-700,150,-480,420),3)): [zet(3,x,y,0,langs_water(j,i)) for x,y,j,i in kies(nat&(langs<75)&m&(Di>1.15)&(Di<1.6)&(onder>2.2),n,15,2.9)]
[zet(15,x,y,-1.1,langs_water(j,i)) for x,y,j,i in kies(nat&bij&(abs(Di-1.3)<.2)&(onder>2)&~GOUWE,12,24,2.4)]
[zet(16,x,y,-1.09,rng.uniform(-3,3)) for x,y,j,i in kies(nat&bij&(abs(Di-1.2)<.35)&~GOUWE,70,8,1.2)]
for x,y,j,i in kies(nat&bij&(Di>1.7)&ZONES['achter'],9,34,3)+kies(nat&bij&(Di>1.7)&~ZONES['achter'],20,38,3):
    for k in range(rng.integers(3,6)):
        q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
[zet(33,x,y,0,naar_water(j,i)) for x,y,j,i in kies(~muur&~nat&bij&veilig&~hoogop&(X<215)&(abs(Dw-.62)<.2)&(Dg>1.6)&(Dm>.5),11,40,1.6)] # hengelaars
[zet(34,x,y,0,h) for x,y,h in((174.2,122.4,1.15),(200.5,284,-1.5)) if not vol[cel(x,y)] and dicht[cel(x,y)]>2.6] # schilders met de hefbrug voor zich
for x,y,j,i in kies(~muur&~nat&(langs<48)&(abs(Dw-.45)<.16)&(Dm>1)&(dicht>2.2)&(Dr>2.5)&(groen|vak(262,100,742,150)),9,42,.8): plek(REIGER,x,y,naar_water(j,i)+np.pi/2+rng.uniform(-.7,.7))
def bank(x,y,h,n): # h: waar je heen kijkt als je erop zit
    c=cel(x,y)
    if vol[c] or muur[c] or dicht[c]<2.2 or hoogop[c]: return telt('geen bank')
    zet(13,x,y,0,h+np.pi/2,n); bezet(x,y,1.3)
for x,y,n in((176.8,152.3,2),(175.9,138.6,1),(175.5,128.6,2),(191.6,222,1),(196.4,246,2),(199.4,264,0),(196,300,1)): bank(x,y,0,n)
for x,y,h,n in((-383.5,-73.6,0,2),(-363,-81.6,1.57,2),(-346,-62,3.1,1),(-353,-78.4,1.57,2),(-389,-212,1.57,1),(-372,-226,0,2),(-343.2,-204.6,1.57,1),(-321.6,-198.4,-1.57,2)): bank(x,y,h,n)
[bank(x,y,naar_water(j,i),int(rng.choice([0,1,2,2,1]))) for x,y,j,i in kies(~muur&~nat&~weg&bij&~hoogop&(ZONES['wokkels']|ZONES['gemaal']|ZONES['gouwe_z']|kring(-535,300,70))&(dicht>2.6)&(abs(Dw-2)<.5)&(Dg>2.4)&(Dm>1),10,38)]
# --- in de wei: koeien staan, grazen of liggen, en schapen lopen achter de tuinen van de Brugweg
def wei(s,m,n,uiteen,kijkt):
    for x,y,j,i in kies(m&groen&~muur&~nat&(Dw>1.6)&(Dm>1.6),n,uiteen,1.4): plek(s,x,y,kijkt+rng.normal(0,.8),int(rng.choice([0,1,1,1,2,2])))
wei(KOE,vak(735,50,794,86),9,6.5,2.6); wei(KOE,vak(408,54,448,70),5,6,.4); wei(KOE,vak(640,50,697,73),6,6.5,2.9); wei(KOE,vak(262,332,340,412),13,7,2.2); wei(KOE,vak(294,448,380,490),6,8,1.2); wei(SCHAAP,vak(294,80,346,110),11,2.6,.3); wei(SCHAAP,vak(636,92,700,124),9,2.6,2.2)
for x,y,h in((2.7,227.5,-1.45),(4.5,227.3,-1.7),(6.3,226.8,-1.5),(8.1,226.5,-1.25)): plek(SCHAAP,x,y,h,1) # en vier staan er netjes in de rij bij de bushalte (src/waddinxveen/spel/vondsten.ts)
# --- vogels: 10 duif en 11 meeuw; a, b = midden van het rondje dat ze vliegen als je ze opschrikt (zie `baan` in src/stad/dieren.ts)
Hv=nd.maximum_filter(H,5); s_=np.linspace(.015,.985,64); boog=np.sin(np.pi*s_)**.62; u_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*np.pi
def baan_vrij(x,y,h,cx,cy,top):
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*boog); i=np.clip(((cx+np.cos(b+u_)*R_-X0)*PX).astype(int),0,N-1); j=np.clip(((cy+np.sin(b+u_)*R_-Y0)*PX).astype(int),0,N-1); w=np.hypot(cx+np.cos(b+u_)*R_-x,cy+np.sin(b+u_)*R_-y)>1.2; krap=min(krap,np.min(np.where(w&(Hv[j,i]>.3),h+top*.75*boog-.25*boog-Hv[j,i],99)))
    return krap>(1.3 if h>3 else .5)
def rondje(x,y,h,top):
    for r in(8.5,7,5.5,4.2):
        for t in rng.permutation(24)/24*2*np.pi:
            if baan_vrij(x,y,h,x+np.cos(t)*r,y+np.sin(t)*r,top): return x+np.cos(t)*r,y+np.sin(t)*r
for zone,n in(('plein',4),('station',2),('kade_n',1),('kade_z',1),('kerk',1),('school',1)):
    k=0
    for x,y,j,i in kies(vrij&ZONES[zone]&(wijd>1.7)&(dicht<30)&(langs<45),n*6,14):
        c=rondje(x,y,0,5.4)
        if not c or k>=n: continue
        k+=1
        for _ in range(rng.integers(7,12)):
            a,d=rng.uniform(0,6.28),1.7*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[0]+(px-x)*.6,c[1]+(py-y)*.6)
            if vrij[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,0,*q,5.4): zet(10,px,py,0,rng.uniform(-3.1,3.1),*q)
# --- mensen per buurt: 32 muzikant, 31 kinderen, 30 praatgroep, 35 veger, 36 ladder, 4 kinderwagen, 1 stel, 0 wandelaar
def ruimte(x,y,a,r,veilig):
    l=0; naast=[0] if r<.8 else [-.42,0,.42] # met zijn tweeën of achter een kinderwagen ben je breder
    for s in np.arange(0,30,.4):
        c=cel(x+np.cos(a)*s,y+np.sin(a)*s)
        if not vrij[c] or Dm[c]<r or Dw[c]<r or not veilig[c] or any(vol[cel(x+np.cos(a)*s-np.sin(a)*q,y+np.sin(a)*s+np.cos(a)*q)] for q in naast): break
        l=s
    return l
def lopers(soort,m,n,uiteen,r,veilig=veilig):
    k=0
    for x,y,j,i in kies(vrij&m&veilig&(Dm>r+.2)&(Dw>r+.2),n*(16 if soort else 6),uiteen):
        if k>=n: break
        if vol[j,i]: continue
        a=max((ruimte(x,y,h,r,veilig),h) for h in(gevel(j,i),gevel(j,i)+np.pi,naar_weg((j,i))+np.pi/2,naar_weg((j,i))-np.pi/2,rng.uniform(-3,3))); l=min(a[0],27)
        if soort==4: x,y,l=x+np.cos(a[1])*1.1,y+np.sin(a[1])*1.1,l-2.2 # een kinderwagen steekt uit als hij keert
        if l<(7 if soort else 0): continue
        if l<3: l=0
        zet(soort,x,y,0,a[1],l,rng.uniform(0,1)); bezet_lijn(x,y,a[1],l,.62 if soort==0 else 1); k+=1
    if k<n: print('minder dan gevraagd',soort,k,'van',n)
[zet(32,x,y,0,h) for x,y,h in((-349.6,-83.6,2.2),) if not vol[cel(x,y)]]; bezet(-349.6,-83.6,2.8); ruim=(onder>2.3)&(dicht>1.4) # in de winkelstraten mag de drone vlak langs de mensen
[zet(0,x,y,0,van_gevel(j,i)+np.pi+rng.normal(0,.25),0,rng.uniform(0,1)) for x,y,j,i in kies(~muur&~nat&~groen&ZONES['plein']&(abs(Dg-.95)<.2)&(onder>1.9)&(dicht>1.2)&(langs<30),36,5.2,.6)] # wie er voor een etalage staat
W_=(-727,-444); wp=groen&~muur&~nat&(Dm>2.2)&(Dw>2)&veilig&kring(*W_,44) # in het gras bij de Wokkels
[zet(31,x,y,0,0,0) for x,y,j,i in kies(wp&(dicht>3.4)&kring(*W_,24),2,16,2.5)]; [zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,3])) for x,y,j,i in kies(wp&(dicht>2.6)&open_(.95),4,13,1.5)]; [zet(0,x,y,0,np.arctan2(W_[1]-y,W_[0]-x),0,rng.uniform(0,1)) for x,y,j,i in kies(wp,7,6,.6)]
for k,n in(('school',11),('oranjelaan',2),('kade_n',1),('kade_z',1),('thijssen',1),('plein',2),('woonwijk',3),('wokkels',1),('achter',2)): [zet(31,x,y,0,gevel(j,i),q%2) for q,(x,y,j,i) in enumerate(kies((vrij|(~muur&~nat&~weg&~hoogop&(ZONES['achter']|ZONES['wokkels'])))&ZONES[k]&((onder>3.2)&(dicht>1.8) if k=='school' else dicht>3.6)&(wijd>2)&(langs<55)&open_(2.1),n,6.5 if k=='school' else 26,2.3))]
for k,n in(('plein',19),('school',12),('kade_n',6),('kade_z',5),('kerk',4),('thijssen',3),('oranjelaan',4),('brugweg',6),('station',6),('oost',5),('west',2),('wokkels',3),('gemaal',2),('woonwijk',6),('gouwe_z',3)): [zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4])) for x,y,j,i in kies(vrij&ZONES[k]&(ruim if k=='plein' else veilig&(dicht>2.9))&(wijd>1.15)&(langs<52)&open_(.95),n,6 if k in('plein','school') else 14,1.5)]
[zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,3,3,4])) for x,y,j,i in kies(ZONES['achter']&(Y<152)&(Y>120)&~muur&~nat&(dicht>3.4)&(Dm>1.4)&(Dw>1.6)&(Dg>2)&(Dg<14)&open_(.95),7,38,1.6)] # borrel in de achtertuin
[zet(36,x,y,0,van_gevel(j,i)) for x,y,j,i in kies(~muur&~nat&~weg&~hoogop&bij&(dicht>4)&(half<24)&(abs(Dg-.95)<.13)&(Dm>.6)&(Dw>1.6)&(Dweg<9),7,80,1.5)]
[zet(35,x,y,0,gevel(j,i)+rng.choice([0,np.pi])) for x,y,j,i in kies(vrij&bij&(dicht>3.1)&(abs(Dg-1.35)<.2)&(Dm>.8)&(Dw>1.4),10,60,1.5)]
[zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4)) for x,y,j,i in kies(~muur&~nat&~weg&~hoogop&(langs<36)&(dicht>1.7)&(abs(Dg-.45)<.12)&(Dw>.8)&(Dweg<9)&~ZONES['plein'],120,6.5,.7)] # potten en bakken met bloemen langs de gevels
[zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1)) for x,y,j,i in kies(~muur&~nat&~weg&~hoogop&(langs<40)&(dicht>1.8)&(abs(Dg-.8)<.2)&(Dw>1)&(Dweg<8),54,10,1.1)]
[zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9)) for x,y,j,i in kies(~muur&~nat&~weg&~hoogop&(langs<30)&(abs(Dg-.45)<.12)&(Dw>.8)&~ZONES['plein'],14,45,.5)]
for k,n in(('plein',5),('school',3),('kade_n',1),('kade_z',1),('oranjelaan',2),('brugweg',1),('station',1),('oost',2),('wokkels',1),('woonwijk',3)): lopers(4,ZONES[k]&(langs<50),n,20,1.05)
for k,n in(('plein',17),('school',3),('kade_n',6),('kade_z',5),('kerk',3),('thijssen',2),('oranjelaan',5),('brugweg',4),('station',4),('oost',6),('west',4),('wokkels',4),('gemaal',3),('woonwijk',7),('gouwe_z',4)): lopers(1,ZONES[k]&(langs<50),n,9,1.05,ruim if k=='plein' else veilig)
for k,n in(('plein',84),('school',14),('kade_n',20),('kade_z',14),('kerk',12),('thijssen',8),('oranjelaan',20),('brugweg',30),('station',34),('oost',30),('west',20),('wokkels',14),('gemaal',12),('woonwijk',30),('gouwe_z',16)): lopers(0,ZONES[k]&(langs<50),n,3.4,.5 if k=='brugweg' else .72,ruim if k=='plein' else veilig)
# --- op het perron en op de daktuinen van het Gouweplein; de hoogte volgt uit de plek (src/waddinxveen/stad/aankleding.ts)
P0=vak(-476,76,-467,247)&((laag&3)>0)&((laag&8)==0); Dp=afst(~P0)
for x,y,j,i in kies(P0&(Dp>1.05),34,1.7,.7): zet(0,x,y,0,rng.choice([0,np.pi])+rng.normal(0,.5),0,rng.uniform(0,1))
dek=np.zeros((N,N),bool)
for v in json.loads((O/'dektuin.json').read_text())['vlak']:
    v=np.array(v,float).reshape(-1,2); v=v/10 if abs(v).max()>900 else v; j=np.concatenate([[]]); q=np.zeros((N,N),bool); a,b=v.min(0),v.max(0); sn=(slice(cel(a[0],a[1])[0],cel(b[0],b[1])[0]+1),slice(cel(a[0],a[1])[1],cel(b[0],b[1])[1]+1)); xs,ys=X[sn],Y[sn]; bn=np.zeros(xs.shape,bool)
    for (x1,y1),(x2,y2) in zip(v,np.roll(v,-1,0)): 
        if y1!=y2: bn^=((ys>y1)!=(ys>y2))&(xs<(x2-x1)*(ys-y1)/(y2-y1)+x1)
    dek[sn]|=bn
opdek=dek&((laag&4)==0)&(H<5.4); Dd=afst(~opdek); print('daktuin',int(opdek.sum()/PX**2),'m2')
for x,y,j,i in kies(opdek&(Dd>1.5)&(half>3.2)&(langs<60)&~groen,10,12,1.8): zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,3,4]))
for x,y,j,i in kies(opdek&(Dd>1)&(half>3)&(langs<60)&~groen,26,5,.8): zet(0,x,y,0,rng.uniform(-3,3),0,rng.uniform(0,1))
[zet(31,x,y,0,0,0) for x,y,j,i in kies(opdek&(Dd>2.6)&(half>4)&(langs<60),3,40,2.8)]
# --- meeuwen op de daken langs de Gouwe
mx=nd.maximum_filter(H,5); rug=(H>=mx-.02)&(H>7)&(H<16)&(nd.minimum_filter(H,9)<H-1.2)&(half<26)&(half>3)&(afst(nat&GOUWE)<70); gek=[]; j,i=np.nonzero(rug)
for k in rng.permutation(len(j))[:5000]:
    x,y,h=float(X[j[k],i[k]]),float(Y[j[k],i[k]]),float(H[j[k],i[k]])
    if len(gek)>=14 or any(np.hypot(x-a,y-b)<30 for a,b in gek): continue
    c=rondje(x,y,h,4.32)
    if c: gek.append((x,y)); zet(11,x,y,h,rng.uniform(-3.1,3.1),*c)
# --- boven de winkelstraten: 10 vlaggetjes, 11 lichtsnoer; a is hoe breed
def breedte(x,y,h,top): # van gevel tot gevel, dwars op de straat
    uit=[]
    for k in(1,-1):
        s=.2
        while s<9 and H[cel(x+np.cos(h)*s*k,y+np.sin(h)*s*k)]<top: s+=.1
        uit.append(s)
    return uit
def hang(s,plekken,hoog_,top,h):
    for x,y in plekken:
        a,b=breedte(x,y,h,top); x,y=x+np.cos(h)*(a-b)/2,y+np.sin(h)*(a-b)/2; hh=[z_ for px,py,z_ in alle if np.hypot(px-x,py-y)<5]
        if max(a,b)>8.8 or any(abs(q-hoog_)<2.1 for q in hh): telt(f'niets opgehangen {s}'); continue
        ding(s,x,y,hoog_,h,a+b)
hang(11,[(-400.5+.044*(y+100)*-1,y) for y in(-98,-116,-134,-168,-186)],7,7.6,0); hang(10,[(-399.6,-107),(-398.4,-125),(-396,-177),(-395.4,-195)],6.9,7.6,0); hang(11,[(-340.6,-100),(-337.4,-160),(-335.8,-178)],7,7.6,0)
def pak(naam,l,k): a=np.array(l).reshape(-1,k); assert abs(a).max()<32768,naam; c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.astype('<i2').tobytes())+c.flush()); (O/f'{naam}.txt').write_bytes(t); print(naam,len(a),len(t),'bytes')
print(dict(sorted(tel.items(),key=lambda q:str(q[0])))); pak('plekken',P,5); pak('dingen',D,7); pak('leven',L,7)
print('mensen ongeveer',sum(tel.get(k,0)*w for k,w in((0,1),(1,2),(4,1),(30,3),(31,4),(32,5),(33,1),(34,1),(35,1),(36,1),(13,1.1),(3,.3)))+tel.get('plek 4',0)*2)
