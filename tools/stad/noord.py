"""Leven en aankleding langs de routes Kleiweg en hofjes en Tuinen achter de kerk: de Kleiweg, de Kleiwegstraat, de Vrouwetoren, de Nieuwehaven, het smalle water, de Groeneweg en de museumtuin.
Gebruik: noord.py WERKMAP DATAMAP BANEN PUNTEN. BANEN is een json met per route de ronde (p) en de kale lijn (lijn) als [oost, noord, hoog] per meter en de plek van de piloot; PUNTEN komt van punten.py (routes kleiweg,groeneweg).
Vult plekken.txt, dingen.txt en leven.txt aan en schrijft noord.json. Alles achter de tweede regel met soort 99 (met een 2 erin) komt van hier; draai het gerust nog eens, en altijd na oost.py.
Wie er al stond en nu in de weg van een nieuwe lage lijn zou staan, gaat weg. De auto's staan zoals op de luchtfoto: haaks tussen de bomen van de Nieuwehaven, op een rij bij de toren en op het parkeerterrein aan de Groeneweg.
De soorten en de getallen zijn die van leven.py, dingen.py en aankleding.py."""
import sys,json,zlib,base64,numpy as np
from scipy import ndimage as nd
W,O,RJ,PJ=sys.argv[1:5]; Q=40; N,SIZE,X0,Y0=2560,1020,-396,-490; PX=N/SIZE; rng=np.random.default_rng(1493); PI=np.pi
z=np.load(W+'/city/bake.npz'); H,wat,gr=z['H'],z['wat'],z['gr']; banen=json.load(open(RJ)); punten=json.load(open(PJ)); oost=json.load(open(O+'/oost.json')); NIEUW=('kleiweg','groeneweg')
rauw=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode(open(f'{O}/{n}.txt').read()),-15),'<i2').reshape(-1,k)
def oud(n,k): r=rauw(n,k); m=np.nonzero((r[:,0]==99)&(r[:,3]==2))[0]; return r[:m[0]] if len(m) else r
P,D,L=oud('plekken',5),oud('dingen',7),oud('leven',7)
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX+X0; Y=(yy+.5)/PX+Y0; cel=lambda x,y:(np.clip(((np.asarray(y)-Y0)*PX).astype(int),0,N-1),np.clip(((np.asarray(x)-X0)*PX).astype(int),0,N-1))
def af(q):
    m=np.ones((N,N),bool); p=np.array(q,float); m[cel(p[:,0],p[:,1])]=False; return nd.distance_transform_edt(m)/PX
def dicht(lijn,stap=.4): return [(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for a,b in zip(lijn,lijn[1:]) for t in np.arange(0,1,stap/max(np.hypot(b[0]-a[0],b[1]-a[1]),.01))]
PIL=[(b['piloot']['x'],b['piloot']['y']) for b in banen]; ALLES=[q for b in banen for q in (*b['p'],*b['lijn'])]; laag=af([(x,y) for x,y,h in ALLES if h<4.7]+PIL); nieuw=af([(x,y) for b in banen if b['id'] in NIEUW for x,y,h in b['p'] if h<9.5]); krapauto=af([(x,y) for x,y,h in ALLES if h<4.3])
muur=H>1.2; nat=wat>100; Dm=nd.distance_transform_edt(~muur)/PX; Dw=nd.distance_transform_edt(~nat)/PX; Di=nd.distance_transform_edt(nat)/PX; Dmw=np.minimum(Dm,Dw)
gy,gx=np.gradient(nd.gaussian_filter(Dm,2)); vy,vx=np.gradient(nd.gaussian_filter(Dw,2)); wy,wx=np.gradient(nd.gaussian_filter(Di,2))
TUIN=[(99.5,-124.3,.8),(96.6,-130.6,.8),(84.5,-125,.8),(82.4,-119.8,.8),(108.7,-131,.8),(113.6,-125.6,.8),(98.7,-130,1.3),(94.9,-134.9,1.3),(86.6,-124.8,1.3),(74.2,-122.6,1.3),(111.4,-132.6,1.3),(92.8,-135.8,.9),(98.4,-135.4,.9),(77.2,-120.4,.9),(70.6,-124.6,.9),(99,-119.4,.9),(92.8,-139.6,1.4),(95.4,-138.6,1.2),(98.6,-138.2,1.5),(100.1,-134.8,1.3),(99.7,-131.4,1.1),(87.9,-127.9,1.3),(89.7,-135.2,1.4),(90.8,-138.6,1.3),(83.9,-116.3,1.1),(88.8,-116.2,1),(102.2,-116.8,1.2),(102.4,-119.2,1),(100.6,-122.6,1.2),(94,-122.9,1),(78.8,-128.1,1.3),(75,-127.4,1.4),(81.9,-126,1.1),(72.4,-119.7,1.3),(79.4,-116.6,1.2),(120.4,-132.4,1),(124.6,-132.6,1), # potten, banken, bomen en heesters uit src/stad/museumtuin.ts
    (90,-130.5,1.5),(272.2,-111.7,2.6),(-8.5,271.5,1.7),(11.4,156.9,2.2),(216.6,-111.3,.9),(-8,267,2.7),(-7.4,262,2.5),(271.6,-108.6,1.6),(276.2,-140,2.4)] # en de grapjes uit src/stad/verstopt.ts, met wat ruimte ervoor, en de poort van het hofje
HOF=((124.6,-119.8,.2),(126.9,-121.9,1.1),(123.2,-122.8,-.5),(126.6,-128.6,.4),(120.2,-124.6,1.4)) # tafeltjes op de binnenplaats achter het museum, zoals op de luchtfoto
van_gevel=lambda j,i:np.arctan2(gy[j,i],gx[j,i]); gevel=lambda j,i:van_gevel(j,i)+PI/2; naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wy[j,i],wx[j,i])+PI/2
# wie er al stond en nu te dicht bij een nieuwe lage lijn staat
laagn=af([(x,y) for b in banen if b['id'] in NIEUW for x,y,h in (*b['p'],*b['lijn']) if h<4.7]+[(b['piloot']['x'],b['piloot']['y']) for b in banen if b['id'] in NIEUW]); weg_=np.array([d[0] in(30,31,32,33,34,35) and laagn[cel(d[1]/Q,d[2]/Q)]<2.75 for d in L]); print('stonden in de weg:',[tuple(int(v) for v in (d[0],round(d[1]/Q),round(d[2]/Q))) for d in L[weg_]]); L=L[~weg_]
bomen=rauw('bomen',3)[:,:2]/Q; vol=np.zeros((N,N),bool)
def bezet(x,y,r):
    j,i=(int(v) for v in cel(x,y)); k=int(r*PX)+2; a,b=slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1); vol[a,b]|=(X[a,b]-x)**2+(Y[a,b]-y)**2<r*r
def bezet_lijn(x,y,h,l,r):
    for s in np.arange(0,l+.01,.5): bezet(x+np.cos(h)*s,y+np.sin(h)*s,r)
for x,y in bomen: bezet(x,y,.9)
bezet(217,-114.5,1.1) # hier steekt iets uit de gevel dat niet op de hoogtekaart staat
for x,y,r in TUIN: bezet(x,y,r)
for s,x,y,h,e in P: s<9 and bezet(x/Q,y/Q,{0:.9,1:.8,2:1.5,3:2.6,4:2.4}[s]); s==0 and e>0 and bezet_lijn(x/Q,y/Q,h/400,e/Q,.8)
for d in D: d[0]<99 and bezet(d[1]/Q,d[2]/Q,{3:1.4,5:2.2,6:1}.get(d[0],.7))
for d in L: d[0] in(2,3,13,15,17,19,30,31,37) and bezet(d[1]/Q,d[2]/Q,2.2 if d[0]==19 else 1.3); d[0] in(0,1,4) and bezet_lijn(d[1]/Q,d[2]/Q,d[4]/400,d[5]/Q,.8)
for a,b in zip(L,L[1:]): a[0]==b[0]==60 and a[5]==b[5] and a[6]==0 and bezet_lijn(a[1]/Q,a[2]/Q,np.arctan2(b[2]-a[2],b[1]-a[1]),np.hypot(b[1]-a[1],b[2]-a[2])/Q,.9) # waar al gefietst wordt
p_,d_,l_,tel=[],[],[],{}
hk=lambda h:round(((h+PI)%(2*PI)-PI)*400); r_=lambda v:round(float(v)*Q)
def plek(s,x,y,h=0,e=0,r=.8): p_.append([s,r_(x),r_(y),hk(h),r_(e)]); bezet(x,y,r); tel['p%d'%s]=tel.get('p%d'%s,0)+1
def ding(s,x,y,h=0,hoek=0,a=0,b=0,r=.6): d_.append([s,r_(x),r_(y),r_(h),hk(hoek),r_(a),r_(b)]); r and bezet(x,y,r); tel['d%d'%s]=tel.get('d%d'%s,0)+1
def zet(s,x,y,h=0,hoek=0,a=0,b=0,r=0): l_.append([s,r_(x),r_(y),r_(h),hk(hoek),r_(a),r_(b)]); r and bezet(x,y,r); tel['l%d'%s]=tel.get('l%d'%s,0)+1
def kies(m,n,afstand,r=0):
    j,i=np.nonzero(m&~vol); o=rng.permutation(len(j)); gek=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if len(gek)>=n: break
        if vol[j[k],i[k]] or any((x-a)**2+(y-b)**2<afstand**2 for a,b,_,_ in gek): continue
        gek.append((x,y,j[k],i[k])); r and bezet(x,y,r)
    return gek
land=~muur&~nat&(gr<120); open_=~muur&~nat
# --- waar we zijn
KLEIWEG=[(2,181),(.6,196),(-.6,213),(-2,232),(-3.2,250),(-4.4,268),(-5,287),(-5.4,304),(-6.6,318),(-7.4,332)]; STRAATJE=[(-15,312.4),(-30,300.6),(-42.1,290.2),(-53.8,280.6),(-71,268.6),(-82,262)]; ANTHONIE=[(64,165.4),(55.6,161.6),(39,169),(21,176.4),(8,180)]
GROENE=[(269.5,-52),(271,-66),(272.6,-84),(275,-98),(276.6,-112),(277.6,-126),(276.8,-138),(280,-150),(283.4,-164)]; SPIERING=[(216.6,-114),(219,-130),(222,-148),(225.6,-168)]; RIJ=[(-138,230),(-148,221),(-160,211),(-172,200),(-184,190),(-194,181),(-206,171),(-216,163),(-231,152),(-242,143),(-256,131),(-270,119),(-283,108),(-295,98),(-305,90),(-315,81)] # de bomenrij van de Nieuwehaven
def bij(lijn,r): return af(dicht(lijn))<r
def vak(*q): m=np.zeros((N,N),bool); [m.__ior__((X>a)&(X<c)&(Y>b)&(Y<d)) for a,b,c,d in q]; return m
KW,KS,AN=bij(KLEIWEG,7.5),bij(STRAATJE,6.5),bij(ANTHONIE,6)&~bij(KLEIWEG,7.5); r0,r1=np.array(RIJ[0]),np.array(RIJ[-1]); ri=(r1-r0)/np.hypot(*(r1-r0)); nw=np.array([ri[1],-ri[0]]); nw=nw if nw[0]<0 else -nw # langs de rij, en naar de huizen in de zon
u_=(X-r0[0])*ri[0]+(Y-r0[1])*ri[1]; v_=(X-r0[0])*nw[0]+(Y-r0[1])*nw[1]; NH=(u_>-8)&(u_<222)&(v_>-14)&(v_<8.8); TO=vak((-128,226,-76,268)); AG=vak((60,146,118,206),(84,190,132,222)); GW=bij(GROENE,8)|vak((272,-92,312,-66)); MT=vak((84,-144,131,-119)); AK=vak((80,-116,166,-101)); SP=bij(SPIERING,5.5)
stad_=KW|KS|AN|NH|TO|AG|GW|MT|AK|SP
# --- 60 paden: fietsers, elk een gesloten rondje
nr=int(L[L[:,0]==60][:,5].max()/Q)+1
def lus(lijn,opzij,stap=2.4,eis=.8):
    global nr
    p=np.array(lijn,float); d=np.gradient(p,axis=0); d/=np.hypot(*d.T)[:,None]; n=np.c_[-d[:,1],d[:,0]]; heen,terug=p-n*opzij,(p+n*opzij)[::-1]; hoek=lambda c,a:[c+opzij*np.array([np.cos(a+t),np.sin(a+t)]) for t in np.linspace(-PI/2,PI/2,7)[1:-1]]
    q=np.array([*heen,*hoek(p[-1],np.arctan2(*d[-1][::-1])),*terug,*hoek(p[0],np.arctan2(*d[0][::-1])+PI)]); t=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[q,q[:1]],axis=0).T))]; u=np.arange(0,t[-1],stap); r=np.c_[[np.interp(u,t,np.r_[q[:,k],q[0,k]]) for k in(0,1)]].T
    for _ in range(3): r=(np.roll(r,1,0)+2*r+np.roll(r,-1,0))/4
    c=cel(r[:,0],r[:,1]); vrij_=Dmw[c]; bots=[(round(a,1),round(b,1)) for a,b in r if vol[cel(a,b)]]; print('pad',nr,len(r),'punten, krapst %.2f'%vrij_.min(),'bij',r[vrij_.argmin()].round(1),'door iets heen',bots[:6]); assert vrij_.min()>eis
    for x,y in r: zet(60,x,y,0,0,nr,0,r=.7)
    nr+=1
def op_rij(u,v): return tuple(r0+ri*u+nw*v)
lus([(-84,259),(-97,256.2),(-110,250.6),(-120,244.2),(-125.3,235.4),op_rij(3,-7.6),*[op_rij(u,-7.9) for u in range(16,216,16)]],1.25); lus([(272.4,-72),(273.6,-86),(274.6,-98),(275.4,-110),(276.6,-122),(277,-132)],1.15)
# --- auto's: soort, plek en richting van de luchtfoto; een kwart van de vakken is leeg
def auto(x,y,w,r=2.3,altijd=False):
    c=cel(x,y); d=np.array([np.cos(w),np.sin(w)]); hoek=[cel(x+d[0]*a-d[1]*b,y+d[1]*a+d[0]*b) for a in(-2.3,0,2.3) for b in(-1.05,1.05)]
    if (not altijd and rng.uniform()<.22) or any(muur[q] or nat[q] or krapauto[q]<2.75 for q in hoek) or any(np.hypot(x-a,y-b)<1.6 for a,b in bomen) or Dm[c]<1.3: return
    zet(19,x,y,0,w+(PI if rng.uniform()<.35 else 0),rng.integers(0,3) if rng.uniform()<.9 else 3,rng.integers(0,40)); bezet_lijn(x-d[0]*1.6,y-d[1]*1.6,w,3.2,1.8)
haaks=np.arctan2(nw[1],nw[0])
for a,b in zip(RIJ,RIJ[1:]): # haaks in de gaten tussen de bomen, met de neus naar de huizen in de zon
    a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a)); n=int((l-5.2)//2.7)+1
    for k in range(min(n,3)): m=a+(b-a)*(.5+(k-(min(n,3)-1)/2)*2.7/l)-nw*1.9; auto(*m,haaks+rng.uniform(-.04,.04))
for x,y in((-112,242),(-109.6,243.6),(-107.2,245.2),(-104.8,246.8),(-102.4,248.5),(-100,250.1),(-97.6,251.8),(-95.2,253.5),(-92.8,255.2)): auto(x,y,2.06) # de rij tegenover het Regentesseplantsoen
for k in range(9): auto(280.6+k*2.5,-74+k*.36,1.42); auto(282+k*2.5,-87.4+k*.62,1.32) # het parkeerterrein aan de Groeneweg
for x,y,w in((270.6,-46,1.5),(269.4,-101.6,1.45),(268.7,-88,1.5)): auto(x,y,w)
# --- wat vastligt: lantaarns, bakken en palen van de kaart, fietsenrekken, terrasjes, boten
LA=P[P[:,0]==1][:,1:3]/Q
for x,y in punten['lamp']:
    c=cel(x,y)
    if laag[c]>2.6 and not muur[c] and not nat[c] and not vol[c] and np.hypot(*(LA-(x,y)).T).min()>6: plek(1,x,y,0,r=.9)
al=[tuple(p) for k in oost for p in oost[k]]; los_=lambda p,r:laag[cel(*p)]>r and not muur[cel(*p)] and not nat[cel(*p)] and not vol[cel(*p)] and all(abs(p[0]-a[0])+abs(p[1]-a[1])>1.2 for a in al)
UIT={k:[p for p in punten[k] if los_(p,.9 if k=='paal' else 1.6)] for k in('paal','bak','container')}; json.dump(UIT,open(O+'/noord.json','w'),separators=(',',':')); print({k:len(v) for k,v in UIT.items()})
for k in UIT: [bezet(x,y,1.4 if k=='container' else .7) for x,y in UIT[k]]
for x,y in((-116,255.6),(-112.6,257.7),(-109.2,259.8),(-105.8,261.9)): plek(2,x,y,.555,5,r=1.6) # langs het lage gebouw bij de toren staan altijd fietsen
for x,y,h in((233.5,-108.6,.1),(228.6,-109.2,.5),(247.5,-108.5,-.3),(251.4,-111,.2),(238,-114.6,.4),(246,-113.6,.9),*HOF): not vol[cel(x,y)] and Dm[cel(x,y)]>1.6 and plek(4,x,y,h,r=2) # de terrassen op de binnenplaats van het Weeshuis en achter het museum
for x,y,j,i in kies(land&KW&(laag>2.9)&(Dm>1.5)&(Dm<2.2),3,34,2.6): plek(4,x,y,van_gevel(j,i),r=2.4)
for x,y,j,i in kies(land&(KS|NH|AN|GW|AG|SP)&(laag>2.5)&(abs(Dm-.75)<.22),19,15,1.7): plek(2,x,y,gevel(j,i),rng.integers(2,5),r=1.6)
for x,y,j,i in kies(nat&vak((8,140,66,162))&(Di>1.1)&(Di<1.6)&(laag>1.4),2,16,2.6): plek(3,x,y,langs_water(j,i),r=3)
# --- wat over straat hangt
def dwars(s,x,y,h): # van gevel tot gevel, haaks op de straat
    d=np.array([np.cos(h),np.sin(h)]); u=[next((t for t in np.arange(0,9,.1) if muur[cel(x+k*d[0]*t,y+k*d[1]*t)]),None) for k in(1,-1)]
    if None in u or sum(u)>14: return
    m=(u[0]-u[1])/2; ding(s,x+d[0]*m,y+d[1]*m,{10:6.9,11:7}[s],h,sum(u)-.3,r=0)
for lijn,stap,om in((KLEIWEG,12.5,2),(STRAATJE,13,1)):
    p=np.array(dicht(lijn,.5)); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for k,t in enumerate(np.arange(7,s[-1]-6,stap)): i=int(np.searchsorted(s,t)); a,b=p[i],p[min(i+6,len(p)-1)]; dwars(10 if k%3==om else 11,*a,np.arctan2(b[1]-a[1],b[0]-a[0])+PI/2)
# --- wie er is
veilig=laag>2.85; zij=land&stad_
for x,y,j,i in kies(zij&(laag>4)&(abs(Dm-.95)<.12)&(KS|NH),2,90,1.5): zet(36,x,y,0,van_gevel(j,i))
for x,y,j,i in kies(zij&KW&veilig&(Dm>1),9,11,1.5): zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4]))
for x,y,j,i in kies(zij&(NH|KS|TO|AG|GW|AN|SP)&(laag>3.2)&(Dmw>1.2),17,17,1.6): zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3]))
for x,y,j,i in kies(open_&MT&(laag>3.2)&(Dmw>1.3),2,16,1.6): zet(30,x,y,0,rng.uniform(-3,3),2)
for k,(x,y,j,i) in enumerate(kies(open_&(TO|AG|vak((280,-60,300,-25)))&(laag>4.6)&(Dmw>3.1),4,24,3.2)): zet(31,x,y,0,rng.uniform(-3,3),k%2)
for x,y,j,i in kies(zij&KW&veilig&(Dm>1.25)&vak((-14,216,14,262)),1,60,2.6): zet(32,x,y,0,van_gevel(j,i))
for x,y,j,i in kies(open_&(AG|AK|vak((8,140,66,164)))&veilig&(abs(Dw-.62)<.16)&(Dm>1.5),3,22,1.6): zet(33,x,y,0,naar_water(j,i))
for x,y,wx_,wy_ in((-134.6,236.2,-119.6,227),(104,-133,121,-119)): # een schilder bij de toren, en een in de museumtuin met de Lazaruspoort voor zich
    q=[(np.hypot(X[j,i]-x,Y[j,i]-y),j,i) for j,i in zip(*np.nonzero(open_&~vol&(laag>3.1)&(Dmw>1.4)&(np.hypot(X-x,Y-y)<7)))]
    if q: _,j,i=min(q); zet(34,X[j,i],Y[j,i],0,np.arctan2(wy_-Y[j,i],wx_-X[j,i]),r=1.9)
for x,y,j,i in kies(zij&(KW|KS|NH)&veilig&(abs(Dm-1.3)<.2),3,60,1.5): zet(35,x,y,0,gevel(j,i)+rng.choice([0,PI]))
al_bank=[(d[1]/Q,d[2]/Q) for d in L if d[0]==13]
for k,(x,y) in enumerate(punten['bank']):
    j,i=cel(x,y)
    if laag[j,i]>2.5 and not muur[j,i] and not nat[j,i] and all(np.hypot(x-a,y-b)>2 for a,b in al_bank): h=naar_water(j,i) if Dw[j,i]<7 else van_gevel(j,i); zet(13,x,y,0,h+PI/2,[2,1,0,2,1,2][k%6],r=1.5)
for u,v,n in((37,4.6,1),(86,4.6,2),(134,4.7,0),(181,4.7,1)): # een bankje in de zon tegen de gevel, zoals bijna iedereen er aan de Nieuwehaven een heeft
    q=op_rij(u,v); j,i=(int(c) for c in cel(*q)); s=np.nonzero(open_&~vol&(abs(Dm-.62)<.14)&(laag>2.4)&(np.hypot(X-q[0],Y-q[1])<7)); d=np.hypot(X[s]-q[0],Y[s]-q[1])
    if len(d): k=d.argmin(); j,i=s[0][k],s[1][k]; zet(13,X[j,i],Y[j,i],0,van_gevel(j,i)+PI/2,n,r=1.5)
for x,y,j,i in kies(land&(KS|NH|AN|GW|AK)&(laag>1.7)&(abs(Dm-.45)<.12),46,6.5,.7): zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4))
for x,y,j,i in kies(land&(KW|KS|NH|AN|GW)&(laag>1.8)&(abs(Dm-.8)<.2),24,8,1.1): zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1))
for x,y,j,i in kies(land&(NH|KS|GW|MT)&(abs(Dm-.45)<.12),7,30,.5): zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9))
def ruimte(x,y,a,r):
    l=0
    for s in np.arange(0,30,.4):
        c=cel(x+np.cos(a)*s,y+np.sin(a)*s)
        if muur[c] or nat[c] or vol[c] or Dm[c]<r or Dw[c]<r or laag[c]<1.5: break
        l=s
    return l
def lopers(soort,m,n,uiteen,r):
    k=0
    for x,y,j,i in kies(m&open_&(laag>1.5)&(Dm>r+.2)&(Dw>r+.2),n*6,uiteen):
        if k>=n: break
        if vol[j,i]: continue
        basis=gevel(j,i) if Dm[j,i]<Dw[j,i] else naar_water(j,i)+PI/2; a=max((ruimte(x,y,h,r),h) for h in(basis,basis+PI)); l=min(a[0],24)
        if l<(7 if soort else 0): continue
        zet(soort,x,y,0,a[1],0 if l<3 else l,rng.uniform(0,1)); bezet_lijn(x,y,a[1],l,.62 if soort==0 else 1); k+=1
    print({0:'lopers',1:'stellen',4:'kinderwagens'}[soort],k,'van',n)
lopers(4,KW,3,20,1.); lopers(1,KW,11,7,1.05); lopers(0,KW,40,2.6,.7); lopers(1,KS|AN,4,14,1.05); lopers(0,KS|AN,16,3.6,.7); lopers(4,NH|TO,2,50,1.); lopers(1,NH|TO,8,16,1.05); lopers(0,NH|TO,26,6,.75); lopers(1,AG,3,14,1.05); lopers(0,AG,11,6,.75); lopers(1,GW,3,16,1.05); lopers(0,GW,13,5,.75); lopers(0,MT,4,8,.75); lopers(1,AK,2,18,1.05); lopers(0,AK,5,8,.75); lopers(1,SP,3,14,1.05); lopers(0,SP,9,5,.75)
# --- dieren en planten in en op het water, en duiven die opvliegen
SW=vak((8,140,68,164))
for x,y,j,i in kies(nat&SW&(abs(Di-1.2)<.3),4,9,1.2): zet(16,x,y,-1.09,rng.uniform(-3,3))
for x,y,j,i in kies(nat&SW&(Di>2),3,13):
    for _ in range(rng.integers(2,5)):
        q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
Hv=nd.maximum_filter(H,5); s_=np.linspace(.015,.985,64); hoog=np.sin(PI*s_)**.62; w_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*PI
def baan_vrij(x,y,cx,cy,top=5.4):
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*hoog); j,i=cel(cx+np.cos(b+w_)*R_,cy+np.sin(b+w_)*R_); w=np.hypot(cx+np.cos(b+w_)*R_-x,cy+np.sin(b+w_)*R_-y)>1.2; krap=min(krap,np.min(np.where(w&(Hv[j,i]>.3),top*.75*hoog-.25*hoog-Hv[j,i],99)))
    return krap>.5
for x,y,j,i in kies(open_&(KW|TO|AG|NH)&(Dmw>1.6)&(nieuw<9),40,16):
    c=next(((x+np.cos(t)*r,y+np.sin(t)*r) for r in(8.5,7,5.5,4.2) for t in rng.permutation(24)/24*2*PI if baan_vrij(x,y,x+np.cos(t)*r,y+np.sin(t)*r)),None)
    if not c or tel.get('zwerm',0)>=7: continue
    tel['zwerm']=tel.get('zwerm',0)+1
    for _ in range(rng.integers(7,11)):
        a,d=rng.uniform(0,6.28),1.7*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[0]+(px-x)*.6,c[1]+(py-y)*.6)
        if not muur[cel(px,py)] and not nat[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,*q): zet(10,px,py,0,rng.uniform(-3.1,3.1),*q)
# --- wegschrijven, achter een tweede streep
def pak(n,o,l,k):
    a=np.r_[o,np.array([[99,430*Q,-430*Q,2]+[0]*(k-4)]),np.array(l)].astype('<i2'); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.tobytes())+c.flush()); open(f'{O}/{n}.txt','wb').write(t); print(n,len(o),'+',len(l),'->',len(t))
pak('plekken',P,p_,5); pak('dingen',D,d_,7); pak('leven',L,l_,7); print(tel)
