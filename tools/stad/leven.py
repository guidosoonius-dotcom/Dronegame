"""Kiest plekken voor het leven in de straten langs alle vijf de routes: wandelaars, fietsers, groepjes, spelende kinderen, varende sloepen. Uitvoer: leven.txt.
Gebruik: leven.py WERKMAP UITMAP ROUTES. ROUTES is een json met per route de lijn als [oost, noord, hoog] per meter (zie BANEN in src/route.ts).
Per ding zeven getallen (1/40 m, hoeken in 1/400 rad): soort, x, y, hoogte, hoek, a, b. De soorten staan in LEEF in src/stad/leven.ts.
Iedereen blijft uit de buurt van de vlieglijn waar die laag is, en van alles wat er al stond (plekken.txt en dingen.txt veranderen niet).
Bij 60 (een pad) is a het nummer van het pad en b of het water is; bij 0, 1 en 4 is a hoe ver ze lopen en b hoe ver ze al zijn; de rest staat bij elke soort."""
import sys,json,heapq,zlib,base64,numpy as np
from scipy import ndimage as nd
W,O,RJ=sys.argv[1:4]; Q=40; N,PX=2048,2048/816; rng=np.random.default_rng(23)
z=np.load(W+'/city/bake.npz'); H,wat,gr=z['H'],z['wat'],z['gr']; routes=json.load(open(RJ))
lees=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode(open(f'{O}/{n}.txt').read()),-15),'<i2').reshape(-1,k).astype(float)
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX-396; Y=(yy+.5)/PX-388; cel=lambda x,y:(int((y+388)*PX),int((x+396)*PX))
def af(punten): # afstand tot een rij punten
    m=np.ones((N,N),bool)
    for x,y in punten: m[cel(x,y)]=False
    return nd.distance_transform_edt(m)/PX
ALLE=routes; routes=ALLE[:3] # eerst de eerste drie, met dezelfde trekkingen als altijd; onderaan komen de andere twee erbij
R=[r['lijn'] for r in routes]; ver=[af([(x,y) for x,y,h in r if h<9.5]) for r in R]
laag=af([(x,y) for r in R for x,y,h in r if h<4.7]+[(r['piloot']['x'],r['piloot']['y']) for r in routes]) # hier hoort niemand te staan
onder=af([(x,y) for r in R for x,y,h in r if h<3.3]) # een fietser is geen twee meter hoog en past onder de rest van de route door
muur=H>1.2; nat=wat>100; Dm=nd.distance_transform_edt(~muur)/PX; Dw=nd.distance_transform_edt(~nat)/PX; Di=nd.distance_transform_edt(nat)/PX
gy,gx=np.gradient(nd.gaussian_filter(Dm,2)); wy,wx=np.gradient(nd.gaussian_filter(Di,2)); vy,vx=np.gradient(nd.gaussian_filter(Dw,2))
bomen=np.frombuffer(zlib.decompress(base64.b64decode(open(O+'/bomen.txt').read()),-15),'<i2').reshape(-1,3)[:,:2]/Q; P=lees('plekken',5); D=lees('dingen',7)
vol=np.zeros((N,N),bool)
def bezet(x,y,r):
    j,i=cel(x,y); k=int(r*PX)+2; a,b=slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1); vol[a,b]|=(X[a,b]-x)**2+(Y[a,b]-y)**2<r*r
def bezet_lijn(x,y,h,l,r):
    for s in np.arange(0,l+.01,.5): bezet(x+np.cos(h)*s,y+np.sin(h)*s,r)
for x,y in bomen: bezet(x,y,.9)
for s,x,y,h,e in P:
    s=round(s); x/=Q; y/=Q; h/=400; bezet(x,y,{0:.9,1:.8,2:1.5,3:2.6,4:2.4}[s])
    if s==0 and e>0: bezet_lijn(x,y,h,e/Q,.8)
for d in D: bezet(d[1]/Q,d[2]/Q,{3:1.4,5:2.2,6:1}.get(round(d[0]),.7))
markt=np.hypot(X-42,Y-12)<66
vrij=~muur&~nat&(gr<120)&~markt; lab,_=nd.label(nd.binary_erosion(~muur&~nat,iterations=1)); open_=np.isin(lab,[k for k in np.unique(lab[(laag<6)&~muur&~nat]) if k and (lab==k).sum()>1500])
uit=[]; tel={}
def zet(soort,x,y,h=0,hoek=0,a=0,b=0): uit.append([soort/Q,x,y,h,((hoek+np.pi)%(2*np.pi)-np.pi)*10,a,b]); tel[soort]=tel.get(soort,0)+1
def kies(m,n,afstand,r=0): # n plekken in masker m, minstens `afstand` uit elkaar; houdt daarna straal r bezet
    j,i=np.nonzero(m&~vol&open_|m&nat&~vol); o=rng.permutation(len(j)); gek=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if all((x-a)**2+(y-b)**2>afstand**2 for a,b,_,_ in gek): gek.append((x,y,j[k],i[k]))
        if len(gek)>=n: break
    for x,y,_,_ in gek: r and bezet(x,y,r)
    return gek
gevel=lambda j,i:np.arctan2(gx[j,i],-gy[j,i]); van_gevel=lambda j,i:np.arctan2(gy[j,i],gx[j,i]); naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wx[j,i],-wy[j,i])
MENS=2.95; veilig=laag>MENS; bij=lambda k,m:(ver[k]<m)&(ver[k]>0)

# --- 60: paden. Een fietser of sloep rijdt heen over de ene kant en terug over de andere.
def pad(van,naar,ruim,kost):
    a,b=cel(*van),cel(*naar); g=np.full((N,N),1e18); g[a]=0; terug={}; q=[(0,a)]
    while q:
        d,c=heapq.heappop(q)
        if c==b: break
        if d>g[c]: continue
        for dj,di in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            e=(c[0]+dj,c[1]+di)
            if not ruim[e]: continue
            n=d+np.hypot(dj,di)*kost[e]
            if n<g[e]: g[e]=n; terug[e]=c; heapq.heappush(q,(n,e))
    else: return None
    L=[b]
    while L[-1]!=a: L.append(terug[L[-1]])
    return np.array([(X[c],Y[c]) for c in L[::-1]])
def lus(L,opzij,stap=2.5): # glad, en dan twee kanten met een bocht aan elk eind
    L=np.stack([nd.gaussian_filter1d(L[:,k],7,mode='nearest') for k in(0,1)],1); s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]; t=np.arange(0,s[-1],stap); C=np.stack([np.interp(t,s,L[:,k]) for k in(0,1)],1); T=np.gradient(C,axis=0); T/=np.hypot(*T.T)[:,None]; Nn=np.stack([-T[:,1],T[:,0]],1)
    bocht=lambda c,t,n,k:[c+k*(-n*np.cos(a)*opzij+t*np.sin(a)*opzij*1.6) for a in(.6,1.57,2.54)]
    return np.array([*(C-Nn*opzij),*bocht(C[-1],T[-1],Nn[-1],1),*(C+Nn*opzij)[::-1],*bocht(C[0],-T[0],-Nn[0],1)])
nr=0
def baan(naam,van,naar,ruim,vrijheid,opzij,water=0):
    global nr
    # het langste vrije stuk straat tussen de twee opgegeven punten; begin en eind schuiven naar de dichtstbijzijnde plek daarin
    ok=ruim&(vrijheid>opzij+.55); lb,_=nd.label(ok,np.ones((3,3))); d=np.array(naar,float)-van; t=np.clip(((X-van[0])*d[0]+(Y-van[1])*d[1])/(d@d),0,1); w=np.hypot(X-van[0]-t*d[0],Y-van[1]-t*d[1])<16
    n=np.bincount(lb[ok&w],minlength=2); best=None
    for k in np.argsort(n)[::-1][:6]:
        if k and n[k]: q=t[(lb==k)&w]; best=max(best or (0,0),(q.max()-q.min(),k))
    m=(lb==best[1])&w; j,i=np.nonzero(m); van,naar=[(X[j[c],i[c]],Y[j[c],i[c]]) for c in (np.argmin(np.hypot(X[j,i]-e[0],Y[j,i]-e[1])) for e in (van,naar))]
    kost=1+9*np.exp(-np.clip(vrijheid-opzij-.7,0,9)/.5); L=pad(van,naar,ok,kost)
    if L is None: print('geen pad:',naam); return
    p=lus(L,opzij); krap=min(min(vrijheid[cel(x,y)],9) for x,y in p); dicht=min(onder[cel(x,y)] for x,y in p); print(f'pad {nr} {naam}: {len(p)} punten, ruimte {krap:.1f} m, vlieglijn {dicht:.1f} m')
    for x,y in p: zet(60,x,y,0,0,nr,water)
    for x,y in p: bezet(x,y,1.3 if water else .75)
    nr+=1
stoep=np.minimum(np.minimum(Dm,Dw),nd.distance_transform_edt(~(vol&~nat))/PX); rij=~muur&~nat&(onder>2.2); vaart=nat&(nd.distance_transform_edt(~(vol&nat))/PX>1)
for n,a,b in [('Haven noordkant',(17,-118),(-109,-203)),('Haven zuidkant',(16,-150),(-78,-221)),('Museum',(34,-160),(133,-287)),('overkant',(48,-131),(158,-287)),('Achter de Vismarkt',(-24,-178),(52,-262)),('Jeruzalemstraat',(200,8),(214,-122)),('achter de kerk',(52,-103),(166,-102)),('Kerksteeg en kerk',(47,-66),(44,-100)),('Oosthaven',(176,56),(201,2))]: baan(n,a,b,rij,stoep,.75)
varend=nr
for n,a,b in [('varen west',(-2,-145),(-112,-224)),('varen oost',(66,-171),(152,-290))]: baan(n,a,b,vaart,Di,1.7,1)
print('varend vanaf pad',varend)

# --- vast spul langs de kant, eerst de dingen die een vaste plek nodig hebben
S2,S3,S1=bij(1,26),bij(2,24),bij(0,24)
for k,(m,n) in enumerate([(S2,16),(S3,3)]): [zet(3,x,y,0,langs_water(j,i)) for x,y,j,i in kies(nat&m&(Di>1.15)&(Di<1.6),n,11,2.9)]          # 3 sloep aan de kant
for m,n in [(S2,8),(S3,5)]: [zet(15,x,y,-1.1,langs_water(j,i)) for x,y,j,i in kies(nat&m&(abs(Di-1.3)<.2),n,10,2.4)]                   # 15 roeiboot
for m,n in [(S2,12),(S3,12)]: [zet(16,x,y,-1.09,rng.uniform(-3,3)) for x,y,j,i in kies(nat&m&(abs(Di-1.35)<.3),n,6,1.2)]                # 16 waterlelies
for m,n in [(S2,4),(S3,3)]:                                                                                                          # 12 eend
    for x,y,j,i in kies(nat&m&(Di>1.9),n,16,3):
        for k in range(rng.integers(3,6)):
            q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
for m,n in [(S1&(X>150),2),(S2,5),(S3,1)]: [zet(33,x,y,0,naar_water(j,i)) for x,y,j,i in kies(vrij&m&veilig&(abs(Dw-.62)<.16)&(Dm>1.6),n,24,1.6)]   # 33 hengelaar
for m,n in [(S2,1),(S1&(X>150),1)]: [zet(34,x,y,0,naar_water(j,i)) for x,y,j,i in kies(vrij&m&veilig&(laag<11)&(abs(Dw-2.2)<.4)&(Dm>2),n,30,1.9)]   # 34 schilder
for m,n in [(S2,9),(S3,5)]:                                                                                                          # 13 bank, met wie erop zit
    for x,y,j,i in kies(vrij&m&(laag>2.6)&(abs(Dw-1.9)<.35)&(Dm>2.4),n,14,1.5): zet(13,x,y,0,naar_water(j,i)+np.pi/2,rng.choice([0,1,2,2,1]))
for x,y,j,i in kies(vrij&S3&(laag>2.8)&(Dm>.8)&(Dm<1.3)&(Dw>2),5,18,1.4): zet(13,x,y,0,van_gevel(j,i)+np.pi/2,rng.choice([1,2,1]))
for m,n in [(S2,6)]: [zet(14,x,y,0,naar_water(j,i)+np.pi/2) for x,y,j,i in kies(vrij&m&(abs(Dw-.75)<.15)&(Dm>2),n,30,.7)]                # 14 reddingsboei
for m,n in [(S2,2),(S3,1),(S1&(X>140),1)]: [zet(36,x,y,0,van_gevel(j,i)) for x,y,j,i in kies(vrij&m&(laag>4)&(laag<14)&(abs(Dm-.95)<.12)&(Dw>1.6),n,40,1.5)] # 36 glazenwasser op een ladder
for m,n in [(S2,2),(S3,2),(S1&(X>150),1)]: [zet(31,x,y,0,gevel(j,i),k%2) for k,(x,y,j,i) in enumerate(kies(vrij&m&(laag>4.3)&(laag<13)&(np.minimum(Dm,Dw)>2.1),n,26,2.6))] # 31 kinderen: tikkertje of een bal
for m,n in [(S2,1),(S3,1)]: [zet(32,x,y,0,np.arctan2(gy[j,i],gx[j,i]) if Dm[j,i]<Dw[j,i] else naar_water(j,i)) for x,y,j,i in kies(vrij&m&(laag>4.4)&(laag<9)&(np.minimum(Dm,Dw)>2.3),n,60,2.8)]     # 32 muzikant met publiek
for m,n in [(S2,8),(S3,7),(S1&(X>110),4)]: [zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4])) for x,y,j,i in kies(vrij&m&(laag>3.6)&(np.minimum(Dm,Dw)>1.25),n,11,1.6)]        # 30 praatgroep
for m,n in [(S2,3),(S3,2),(S1&(X>140),2)]: [zet(35,x,y,0,gevel(j,i)+rng.choice([0,np.pi])) for x,y,j,i in kies(vrij&m&(laag>3.3)&(abs(Dm-1.35)<.2)&(Dw>1.4),n,22,1.5)]        # 35 iemand veegt de stoep
# --- langs de gevels: bloembakken, fietsen en katten
for m,n in [(S2,34),(S3,34),(S1&(X>105),16)]: [zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4)) for x,y,j,i in kies(vrij&m&(laag>1.7)&(abs(Dm-.45)<.12)&(Dw>.8),n,5.2,.7)]   # 37 potten en bakken met bloemen
for m,n in [(S2,14),(S3,11)]:                                                                                                        # 2 rij fietsen
    for x,y,j,i in kies(vrij&m&(laag>1.9)&(abs(Dm-.75)<.2)&(Dw>1),n,9,1.6): zet(2,x,y,0,gevel(j,i),rng.integers(2,5))
for m,n in [(S2,14),(S3,9)]: [zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1)) for x,y,j,i in kies(vrij&m&(laag>1.8)&(abs(Dm-.8)<.2)&(Dw>1),n,8,1.1)]  # 17 fiets met mand
for m,n in [(S2,6),(S3,5)]: [zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9)) for x,y,j,i in kies(vrij&m&(abs(Dm-.45)<.12)&(Dw>.8),n,18,.5)]       # 18 kat
# --- 0 wandelaar, 1 stel, 4 iemand met een kinderwagen: a = hoe ver ze lopen
def ruimte(x,y,a,r):
    l=0
    for s in np.arange(0,30,.4):
        c=cel(x+np.cos(a)*s,y+np.sin(a)*s)
        if not vrij[c] or vol[c] or Dm[c]<r or Dw[c]<r or laag[c]<MENS: break
        l=s
    return l
def lopers(soort,m,n,uiteen,r):
    k=0
    for x,y,j,i in kies(vrij&m&veilig&(Dm>r+.2)&(Dw>r+.2),n*6,uiteen):
        if k>=n: break
        if vol[j,i]: continue
        a=max((ruimte(x,y,h,r),h) for h in(gevel(j,i),gevel(j,i)+np.pi)); l=min(a[0],27)
        if l<(7 if soort else 0): continue
        if l<3: l=0
        zet(soort,x,y,0,a[1],l,rng.uniform(0,1)); bezet_lijn(x,y,a[1],l,.62 if soort==0 else 1); k+=1
for m,n in [(S2,3),(S3,2)]: lopers(4,m,n,20,1.0)
for m,n in [(S2,9),(S3,8)]: lopers(1,m,n,9,1.1)
for m,n in [(S2,40),(S3,34)]: lopers(0,m,n,3.6,.75)
# --- 10 duif en 11 meeuw: a, b = midden van het rondje dat ze vliegen als je ze opschrikt (zie `baan` in src/stad/dieren.ts)
Hv=nd.maximum_filter(H,5); s_=np.linspace(.015,.985,64); hoog=np.sin(np.pi*s_)**.62; u_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*np.pi
def baan_vrij(x,y,h,cx,cy,top):
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*hoog); i=((cx+np.cos(b+u_)*R_+396)*PX).astype(int); j=((cy+np.sin(b+u_)*R_+388)*PX).astype(int); w=np.hypot(cx+np.cos(b+u_)*R_-x,cy+np.sin(b+u_)*R_-y)>1.2
        krap=min(krap,np.min(np.where(w&(Hv[j,i]>.3),h+top*.75*hoog-.25*hoog-Hv[j,i],99)))
    return krap>(1.3 if h>3 else .5)
def rondje(x,y,h,top):
    for r in(8.5,7,5.5,4.2):
        for t in rng.permutation(24)/24*2*np.pi:
            if baan_vrij(x,y,h,x+np.cos(t)*r,y+np.sin(t)*r,top): return x+np.cos(t)*r,y+np.sin(t)*r
for m,n in [(S2,5),(S3,4)]:
    k=0
    for x,y,j,i in kies(vrij&m&(np.minimum(Dm,Dw)>1.7)&(laag<9),n*4,14):
        c=rondje(x,y,0,5.4)
        if not c or k>=n: continue
        k+=1
        for _ in range(rng.integers(7,12)):
            a,d=rng.uniform(0,6.28),1.7*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[0]+(px-x)*.6,c[1]+(py-y)*.6)
            if vrij[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,0,*q,5.4): zet(10,px,py,0,rng.uniform(-3.1,3.1),*q)
mx=nd.maximum_filter(H,5); rug=(H>=mx-.02)&(H>7)&(H<16)&(nd.minimum_filter(H,9)<H-1.2)&(ver[1]<20)&(ver[1]>3); j,i=np.nonzero(rug); gek=[]
for k in rng.permutation(len(j)):
    x,y,h=X[j[k],i[k]],Y[j[k],i[k]],H[j[k],i[k]]
    if len(gek)>=8 or any(np.hypot(x-a,y-b)<14 for a,b in gek): continue
    c=rondje(x,y,h,4.32)
    if c: gek.append((x,y)); zet(11,x,y,h,rng.uniform(-3.1,3.1),*c)
# --- de Turfmarkt met de Gouwe, en het begin van de route over de daken
nieuw=[r['lijn'] for r in ALLE[3:]]; laag4=af([(x,y) for r in nieuw for x,y,h in r if h<4.7]+[(r['piloot']['x'],r['piloot']['y']) for r in ALLE[3:]]); onder4=af([(x,y) for r in nieuw for x,y,h in r if h<3.3])
def weg(u): # wie nu in de vlieglijn van een nieuwe route staat of loopt, gaat naar huis
    s=round(u[0]*Q); l=np.arange(0,(u[5] if s in(0,1,4) else 0)+.1,.5); return s in(0,1,4,13,30,31,32,33,34,35,36) and min(laag4[cel(u[1]+np.cos(u[4]/10)*k,u[2]+np.sin(u[4]/10)*k)] for k in l)<(2.7 if s in(30,31,32,33,34,35) else 1.5)
voor=len(uit); uit=[u for u in uit if not weg(u)]; print('opzij gegaan:',voor-len(uit)); laag=np.minimum(laag,laag4); onder=np.minimum(onder,onder4); ver+=[af([(x,y) for x,y,h in r if h<9.5]) for r in nieuw]
open_=np.isin(lab,[k for k in np.unique(lab[(laag<6)&~muur&~nat]) if k and (lab==k).sum()>1500]); veilig=laag>MENS; oud=np.minimum(np.minimum(ver[0],ver[1]),ver[2])>20; S4,S5=bij(3,24)&oud,bij(4,16)&oud
stoep=np.minimum(np.minimum(Dm,Dw),nd.distance_transform_edt(~(vol&~nat))/PX); rij=~muur&~nat&(onder>2.2); vaart=nat&(nd.distance_transform_edt(~(vol&nat))/PX>1)
for n,a,b in [('Turfmarkt noordkant',(-30,150),(-150,62)),('Turfmarkt verderop',(-172,44),(-262,-28)),('Turfmarkt zuidkant',(-60,92),(-240,-46)),('Hoge Gouwe',(-262,-96),(-150,-214)),('Lage Gouwe',(-206,-138),(-70,-192))]: baan(n,a,b,rij,stoep,.75)
for n,a,b in [('varen op de Turfmarkt',(-78,98),(-155,38)),('varen op de Turfmarkt verderop',(-168,28),(-262,-42)),('varen op de Gouwe',(-250,-104),(-216,-140)),('varen op de Gouwe verderop',(-192,-170),(-116,-216))]: baan(n,a,b,vaart,Di,1.5,1)
G=S4; zij=vrij&G
for x,y,j,i in kies(nat&G&(Di>1.15)&(Di<1.6),16,13,2.9): zet(3,x,y,0,langs_water(j,i))
for x,y,j,i in kies(nat&G&(abs(Di-1.3)<.2),7,14,2.4): zet(15,x,y,-1.1,langs_water(j,i))
for x,y,j,i in kies(nat&G&(abs(Di-1.35)<.3),14,8,1.2): zet(16,x,y,-1.09,rng.uniform(-3,3))
for x,y,j,i in kies(nat&G&(Di>1.9),5,40,3):
    for k in range(rng.integers(3,6)):
        q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
for x,y,j,i in kies(zij&veilig&(abs(Dw-.62)<.16)&(Dm>1.6),5,60,1.6): zet(33,x,y,0,naar_water(j,i))
for x,y,j,i in kies(zij&veilig&(laag<13)&(abs(Dw-2.2)<.4)&(Dm>2),1,60,1.9): zet(34,x,y,0,naar_water(j,i))
for x,y,j,i in kies(zij&(laag>2.6)&(abs(Dw-1.9)<.35)&(Dm>2.4),9,40,1.5): zet(13,x,y,0,naar_water(j,i)+np.pi/2,rng.choice([0,1,2,2,1]))
for x,y,j,i in kies(zij&(abs(Dw-.75)<.15)&(Dm>2),6,60,.7): zet(14,x,y,0,naar_water(j,i)+np.pi/2)
for x,y,j,i in kies(zij&(laag>4)&(laag<16)&(abs(Dm-.95)<.12)&(Dw>1.6),2,120,1.5): zet(36,x,y,0,van_gevel(j,i))
for k,(x,y,j,i) in enumerate(kies(zij&(laag>4.3)&(laag<15)&(np.minimum(Dm,Dw)>2.1),2,120,2.6)): zet(31,x,y,0,gevel(j,i),k%2)
for m,n in [(S4,11),(S5,1)]: [zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4])) for x,y,j,i in kies(vrij&m&(laag>3.6)&(np.minimum(Dm,Dw)>1.25),n,34,1.6)]
for x,y,j,i in kies(zij&(laag>3.3)&(abs(Dm-1.35)<.2)&(Dw>1.4),4,60,1.5): zet(35,x,y,0,gevel(j,i)+rng.choice([0,np.pi]))
for m,n in [(S4,34),(S5,6)]: [zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4)) for x,y,j,i in kies(vrij&m&(laag>1.7)&(abs(Dm-.45)<.12)&(Dw>.8),n,12,.7)]
for x,y,j,i in kies(zij&(laag>1.9)&(abs(Dm-.75)<.2)&(Dw>1),12,24,1.6): zet(2,x,y,0,gevel(j,i),rng.integers(2,5))
for x,y,j,i in kies(zij&(laag>1.8)&(abs(Dm-.8)<.2)&(Dw>1),14,20,1.1): zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1))
for x,y,j,i in kies(zij&(abs(Dm-.45)<.12)&(Dw>.8),6,60,.5): zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9))
lopers(4,S4,3,60,1.0); lopers(1,S4,12,26,1.1); lopers(0,S4,56,8,.75); lopers(0,S5,7,5,.75)
for u in uit: # de glazenwasser bij Concordia doet het raam naast de deur, zodat de naam boven de deur leesbaar blijft
    if u[0]==36/Q and np.hypot(u[1]-111.8,u[2]+253.92)<.5: u[1:3]=[u[1]-1.16,u[2]+2.14]
a=np.round(np.array(uit)*Q); assert abs(a).max()<32767; a=a.astype('<i2'); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.T.tobytes() if 0 else a.tobytes())+c.flush()); open(O+'/leven.txt','wb').write(t); print(dict(sorted(tel.items()))); print('leven',len(uit),len(t),'bytes')
