"""Leven en aankleding in het oosten van Gouda: de Lange Tiendeweg, het Leo Vromanpark, het plein voor de Chocoladefabriek, de singel en het Raoul Wallenbergplantsoen.
Gebruik: oost.py WERKMAP DATAMAP BANEN PUNTEN. BANEN is een json met per route de lijn als [oost, noord, hoog] per meter en de plek van de piloot; PUNTEN komt van punten.py.
Vult plekken.txt, dingen.txt en leven.txt aan en laat staan wat er al stond. Alles achter de regel met soort 99 komt van hier; draai het gerust nog eens, en daarna altijd noord.py.
De soorten en de getallen zijn die van leven.py, dingen.py en aankleding.py; iedereen blijft uit de buurt van elke lage vlieglijn."""
import sys,json,zlib,base64,numpy as np
from scipy import ndimage as nd
W,O,RJ,PJ=sys.argv[1:5]; Q=40; N,SIZE,X0,Y0=2560,1020,-396,-490; PX=N/SIZE; rng=np.random.default_rng(2610)
z=np.load(W+'/city/bake.npz'); H,wat,gr=z['H'],z['wat'],z['gr']; banen=json.load(open(RJ)); punten=json.load(open(PJ)); PI=np.pi
rauw=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode(open(f'{O}/{n}.txt').read()),-15),'<i2').reshape(-1,k)
def oud(n,k):
    r=rauw(n,k); m=np.nonzero(r[:,0]==99)[0]; return r[:m[0]] if len(m) else r
P,D,L=oud('plekken',5),oud('dingen',7),oud('leven',7)
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX+X0; Y=(yy+.5)/PX+Y0; cel=lambda x,y:(np.clip(((np.asarray(y)-Y0)*PX).astype(int),0,N-1),np.clip(((np.asarray(x)-X0)*PX).astype(int),0,N-1))
def af(punten):
    m=np.ones((N,N),bool); p=np.array(punten,float); m[cel(p[:,0],p[:,1])]=False; return nd.distance_transform_edt(m)/PX
def dicht(lijn,stap=.4): return [(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for a,b in zip(lijn,lijn[1:]) for t in np.arange(0,1,stap/max(np.hypot(b[0]-a[0],b[1]-a[1]),.01))]
PIL=[(b['piloot']['x'],b['piloot']['y']) for b in banen]; laag=af([(x,y) for b in banen for x,y,h in b['p'] if h<4.7]+PIL); nieuw=af([(x,y) for x,y,h in banen[-1]['p'] if h<9.5]); onder=af([(x,y) for b in banen for x,y,h in b['p'] if h<2.6])
muur=H>1.2; nat=wat>100; Dm=nd.distance_transform_edt(~muur)/PX; Dw=nd.distance_transform_edt(~nat)/PX; Di=nd.distance_transform_edt(nat)/PX
gy,gx=np.gradient(nd.gaussian_filter(Dm,2)); vy,vx=np.gradient(nd.gaussian_filter(Dw,2)); wy,wx=np.gradient(nd.gaussian_filter(Di,2))
van_gevel=lambda j,i:np.arctan2(gy[j,i],gx[j,i]); gevel=lambda j,i:van_gevel(j,i)+PI/2; naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wy[j,i],wx[j,i])+PI/2
bomen=rauw('bomen',3)[:,:2]/Q; vol=np.zeros((N,N),bool)
def bezet(x,y,r):
    j,i=(int(v) for v in cel(x,y)); k=int(r*PX)+2; a,b=slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1); vol[a,b]|=(X[a,b]-x)**2+(Y[a,b]-y)**2<r*r
def bezet_lijn(x,y,h,l,r):
    for s in np.arange(0,l+.01,.5): bezet(x+np.cos(h)*s,y+np.sin(h)*s,r)
for x,y in bomen: bezet(x,y,.9)
for s,x,y,h,e in P: bezet(x/Q,y/Q,{0:.9,1:.8,2:1.5,3:2.6,4:2.4}[s]); s==0 and e>0 and bezet_lijn(x/Q,y/Q,h/400,e/Q,.8)
for d in D: bezet(d[1]/Q,d[2]/Q,{3:1.4,5:2.2,6:1}.get(d[0],.7))
for d in L: d[0] in(2,3,13,15,17,19,30,31,37) and bezet(d[1]/Q,d[2]/Q,1.3)
p_,d_,l_,tel=[],[],[],{}
hk=lambda h:round(((h+PI)%(2*PI)-PI)*400); r_=lambda v:round(float(v)*Q)
def plek(s,x,y,h=0,e=0,r=.8): p_.append([s,r_(x),r_(y),hk(h),r_(e)]); bezet(x,y,r); tel['p%d'%s]=tel.get('p%d'%s,0)+1
def ding(s,x,y,h=0,hoek=0,a=0,b=0,r=.6): d_.append([s,r_(x),r_(y),r_(h),hk(hoek),r_(a),r_(b)]); bezet(x,y,r); tel['d%d'%s]=tel.get('d%d'%s,0)+1
def zet(s,x,y,h=0,hoek=0,a=0,b=0,r=0): l_.append([s,r_(x),r_(y),r_(h),hk(hoek),r_(a),r_(b)]); r and bezet(x,y,r); tel['l%d'%s]=tel.get('l%d'%s,0)+1
def kies(m,n,afstand,r=0):
    j,i=np.nonzero(m&~vol); o=rng.permutation(len(j)); gek=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if len(gek)>=n: break
        if vol[j[k],i[k]] or any((x-a)**2+(y-b)**2<afstand**2 for a,b,_,_ in gek): continue
        gek.append((x,y,j[k],i[k])); r and bezet(x,y,r)
    return gek
MENS=2.75; land=~muur&~nat&(gr<120); gras=~muur&~nat&(gr>200)
STRAAT=[(206,-2),(228.5,10.4),(245,22),(255.5,30),(278,47.6),(290,57),(301,65.2),(313,74.4),(331,86)]; PARK=[(372,104.3),(380,103.2),(388,99),(397.5,93.2),(409,87.8),(421,85.2)]
def vak(*q): m=np.zeros((N,N),bool); [m.__ior__((X>a)&(X<c)&(Y>b)&(Y<d)) for a,b,c,d in q]; return m
T=(af(dicht(STRAAT))<8)&(X>211)&(X<337); PL=vak((424,36,447,99),(415,62,447,99)); PK=vak((366,45,441,142)); SI=vak((325,-76,396,80)); YA=vak((272,-48,325,-22)); GR=vak((206,-76,262,-30)); GS=vak((258,-60,274,30)); alles=T|PL|PK|SI|YA|GR|GS|vak((330,84,372,108))
# --- wat vastligt: lantaarns, terrassen, fietsenrekken, sloepen aan de kant
def lantaarns(lijn,stap,zij,van=0):
    p=np.array(dicht(lijn,.25)); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for k,t in enumerate(np.arange(van,s[-1],stap)):
        i=int(np.searchsorted(s,t)); a=p[min(i,len(p)-2)]; b=p[min(i+4,len(p)-1)]; d=(b-a)/max(np.hypot(*(b-a)),.01); q=1 if k%2 else -1
        for u in zij: # zo ver opzij als kan: tegen de gevel aan, maar buiten de vlieglijn
            x,y=a[0]-d[1]*q*u,a[1]+d[0]*q*u; c=cel(x,y)
            if land[c] and not vol[c] and Dm[c]>.7 and Dw[c]>.9 and laag[c]>3.1: plek(1,x,y,np.arctan2(d[1],d[0]),r=1); break
lantaarns(STRAAT[1:],17,(4.4,4.1,3.8,3.5,3.3),6) # in de Lange Tiendeweg hangen ze in het echt aan de gevel; verder staan ze waar de kaart ze heeft
LA=P[P[:,0]==1][:,1:3]/Q # de lantaarns die er al stonden
for x,y in punten['lamp']:
    c=cel(x,y)
    if laag[c]>2.9 and not muur[c] and not nat[c] and np.hypot(*(LA-(x,y)).T).min()>6: plek(1,x,y,0,r=.9)
for x,y,h in((433.6,94.3,.1),(437.2,94.8,.5),(436.8,91.4,-.2),(433.4,91.2,.3)): plek(4,x,y,h,r=2)                            # het terras bij de noordhoek
for x,y,h,n in((437.4,58.6,1.7,5),(437.6,55.4,1.7,5),(432.4,57.4,1.7,4),(435,61.6,1.7,5),(438.2,80.6,1.71,5),(438.6,77,1.71,5)): plek(2,x,y,h,n,r=1.9) # wie leest, fietst
for t in np.arange(0,13.6,3.4): # op de zuidkant van de brug staan de fietsen in rijen naast elkaar
    for z in(0,2): plek(2,343.2+t*.914+z*.4,84.9+t*.41-z*.9,.42,5,r=1.2)
for x,y in punten['rek']:
    j,i=cel(x,y)
    if laag[j,i]>2.4 and Dm[j,i]<3.4 and not muur[j,i] and not vol[j,i]: plek(2,x,y,gevel(j,i),4,r=1.5)
for x,y,j,i in kies(land&T&(laag>4)&(Dm>1.5)&(Dm<2.1),5,19,2.5): plek(4,x,y,van_gevel(j,i),r=2.4)
for x,y,j,i in kies(land&(T|GS)&(laag>2.7)&(abs(Dm-.75)<.22),7,17,1.7): plek(2,x,y,gevel(j,i),rng.integers(2,5),r=1.6)
for x,y,j,i in kies(nat&SI&(Di>1.15)&(Di<1.6)&(laag>4),6,22,3): plek(3,x,y,langs_water(j,i),r=3)
for x,y,j,i in kies(nat&GR&(Di>1.1)&(Di<1.5)&(X>214),1,22,2.4): zet(15,x,y,-1.1,langs_water(j,i),r=2.4)
# --- wat over straat hangt
def dwars(s,x,y,h): # van gevel tot gevel, haaks op de straat
    d=np.array([np.cos(h),np.sin(h)]); u=[next((t for t in np.arange(0,9,.1) if muur[cel(x+k*d[0]*t,y+k*d[1]*t)]),None) for k in(1,-1)]
    if None in u or sum(u)>14: return
    m=(u[0]-u[1])/2; ding(s,x+d[0]*m,y+d[1]*m,{10:6.9,11:7}[s],h,sum(u)-.3,r=0)
p=np.array(dicht(STRAAT[1:],.5)); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
for k,t in enumerate(np.arange(8,s[-1]-6,9.5)): i=int(np.searchsorted(s,t)); a,b=p[i],p[min(i+6,len(p)-1)]; dwars(11 if k%3==1 else 10,*a,np.arctan2(b[1]-a[1],b[0]-a[0])+PI/2)
for x,y,h,l in((400,91.6,1.2,9),(389,95.4,1.2,9)): ding(11,x,y,7,h,l,r=0)
# --- 60 paden: fietsers en bootjes, elk een gesloten rondje
nr=int(L[L[:,0]==60][:,5].max()/Q)+1
def lus(lijn,opzij,water=0,stap=2.4,eis=1.):
    global nr
    p=np.array(lijn,float); d=np.gradient(p,axis=0); d/=np.hypot(*d.T)[:,None]; n=np.c_[-d[:,1],d[:,0]]; heen,terug=p-n*opzij,(p+n*opzij)[::-1]; hoek=lambda c,a:[c+opzij*np.array([np.cos(a+t),np.sin(a+t)]) for t in np.linspace(-PI/2,PI/2,7)[1:-1]]
    q=np.array([*heen,*hoek(p[-1],np.arctan2(*d[-1][::-1])),*terug,*hoek(p[0],np.arctan2(*d[0][::-1])+PI)]); t=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[q,q[:1]],axis=0).T))]; u=np.arange(0,t[-1],stap); r=np.c_[[np.interp(u,t,np.r_[q[:,k],q[0,k]]) for k in(0,1)]].T
    for _ in range(3): r=(np.roll(r,1,0)+2*r+np.roll(r,-1,0))/4
    c=cel(r[:,0],r[:,1]); vrij_=(Di if water else np.minimum(Dm,Dw))[c]; print('pad',nr,len(r),'punten, krapst %.2f'%vrij_.min(),'bij',r[vrij_.argmin()].round(1)); assert vrij_.min()>eis
    for x,y in r: zet(60,x,y,0,0,nr,water,r=1.2 if water else .7)
    nr+=1
lus([*[(p[0],p[1]) for p in STRAAT[1:]],(344,92.6),(356,98.6),(366,102.6)],1.35,eis=.8); lus([(360,60),(362,40),(364,18),(367,-4),(370,-28),(373,-52),(377,-84),(382,-120)],4.4,1,4,1.6)
lus([(377,82),(379,62),(382,36),(385,8),(388,-20),(391,-50),(395,-86)],1.5,eis=.8); lus([(260.9,20),(262.2,10),(263.8,0),(265.1,-11),(266.3,-21),(267.6,-32),(267.6,-44),(268.4,-54),(270.2,-68)],1.2,eis=.8)
# --- wie er is
veilig=laag>MENS; zij=land&alles
for x,y,j,i in kies(zij&(laag>4)&(abs(Dm-.95)<.12)&T,2,60,1.5): zet(36,x,y,0,van_gevel(j,i))
for x,y,j,i in kies(zij&(T|PL)&(laag>3.5)&(np.minimum(Dm,Dw)>1.2),9,13,1.6): zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3,4]))
for x,y,j,i in kies(~muur&~nat&alles&~(T|PL)&(laag>3.6)&(np.minimum(Dm,Dw)>1.3),9,20,1.6): zet(30,x,y,0,rng.uniform(-3,3),rng.choice([2,2,3,3]))
for k,(x,y,j,i) in enumerate(kies(~muur&~nat&(PK|GR|YA)&~vak((386,54,417,78))&(laag>4.4)&(nieuw<24)&(np.minimum(Dm,Dw)>2.3),5,24,2.8)): zet(31,x,y,0,rng.uniform(-3,3),k%2)
for x,y,j,i in kies(~muur&~nat&(PL|PK)&(laag>4.6)&(laag<11)&(np.minimum(Dm,Dw)>2.4),1,60,2.9): zet(32,x,y,0,np.arctan2(85-y,418-x))
for x,y,j,i in kies(~muur&~nat&(SI|GR)&veilig&(abs(Dw-.62)<.16)&(Dm>1.6),4,26,1.6): zet(33,x,y,0,naar_water(j,i))
for x,y,j,i in kies(~muur&~nat&(SI|PK)&veilig&(laag<13)&(abs(Dw-2.2)<.4)&(Dm>2),1,60,1.9): zet(34,x,y,0,naar_water(j,i))
for x,y,j,i in kies(zij&T&(laag>3.3)&(abs(Dm-1.35)<.2),2,40,1.5): zet(35,x,y,0,gevel(j,i)+rng.choice([0,PI]))
for k,(x,y) in enumerate(punten['bank']): # met hun gezicht naar het water als dat dichtbij is, en anders naar het pad door het park
    j,i=cel(x,y); vol[j,i]=False; h=naar_water(j,i) if Dw[j,i]<9 else np.arctan2(99-y,392-x)
    if laag[j,i]>2.3 and not muur[j,i] and not nat[j,i]: zet(13,x,y,0,h+PI/2,[2,1,0,2,1,2][k%6],r=1.5)
for x,y,h,n in((412,92.4,-1.3,2),(404.4,86.6,1.9,1),(383.5,101.6,-1.2,2)): zet(13,x,y,0,h+PI/2,n,r=1.5)
for x,y,j,i in kies(~muur&~nat&SI&(abs(Dw-.75)<.15)&(Dm>2),2,60,.7): zet(14,x,y,0,naar_water(j,i)+PI/2)
for x,y,j,i in kies(land&(T|GS)&(laag>1.7)&(abs(Dm-.45)<.12),20,7.5,.7): zet(37,x,y,0,van_gevel(j,i),rng.uniform(.8,1.25),rng.integers(0,4))
for x,y,j,i in kies(land&(T|GS|PL)&(laag>1.8)&(abs(Dm-.8)<.2),13,8,1.1): zet(17,x,y,0,gevel(j,i)+rng.uniform(-.1,.1))
for x,y,j,i in kies(land&(T|GS)&(abs(Dm-.45)<.12),3,30,.5): zet(18,x,y,0,van_gevel(j,i)+rng.uniform(-.9,.9))
for x,y,h in((331,-45.6,1.5),(336.2,-44.8,1.5),(327.8,-46.4,1.5)): laag[cel(x,y)]>3.2 and zet(19,x,y,0,h,rng.integers(0,4),rng.integers(0,40),r=2.4)
for x,y0,y1,dx in((389.6,-64,-6,-.0),(385.4,4,60,0)): # langs de Fluwelensingel, aan de kant van de huizen
    for k,y in enumerate(np.arange(y0,y1,6.4)):
        q=np.interp(y,[-64,-6,4,60],[396.6,389.4,388.2,381.6]); c=cel(q,y)
        if rng.uniform()<.72 and land[c] and Dm[c]>1.6 and not vol[c] and not any(abs(a-q)<1.4 and abs(b-y)<2.9 for k_ in('lamp','paal','bak') for a,b in punten[k_]): zet(19,q,y,0,PI/2+.1+(PI if rng.uniform()<.4 else 0),rng.integers(0,4),rng.integers(0,40),r=2.6)
for k,(x,y) in enumerate(((400.1,72.5),(398.9,70.4),(397.7,68.3),(396.5,66.2),(395.2,64.1),(394,62),(408,67.5),(406.8,65.3),(404.6,61.4))): zet(19,x,y,0,-.58+(PI if k%3==1 else 0),rng.integers(0,4),rng.integers(0,40),r=2)
def ruimte(x,y,a,r):
    l=0
    for s in np.arange(0,30,.4):
        c=cel(x+np.cos(a)*s,y+np.sin(a)*s)
        if muur[c] or nat[c] or vol[c] or Dm[c]<r or Dw[c]<r or laag[c]<1.6: break
        l=s
    return l
def lopers(soort,m,n,uiteen,r):
    k=0
    for x,y,j,i in kies(m&~muur&~nat&(laag>1.6)&(Dm>r+.2)&(Dw>r+.2),n*6,uiteen):
        if k>=n: break
        if vol[j,i]: continue
        basis=gevel(j,i) if Dm[j,i]<Dw[j,i] else naar_water(j,i)+PI/2; a=max((ruimte(x,y,h,r),h) for h in(basis,basis+PI)); l=min(a[0],24)
        if l<(7 if soort else 0) or any((q[1]/Q-x)**2+(q[2]/Q-y)**2<.36 for q in(*p_,*P[P[:,0]==1],*[(0,a[0]*Q,a[1]*Q) for n_ in('paal','lamp','bak','sein') for a in punten[n_]])): continue
        zet(soort,x,y,0,a[1],0 if l<3 else l,rng.uniform(0,1)); bezet_lijn(x,y,a[1],l,.62 if soort==0 else 1); k+=1
lopers(4,T|SI&(X<352),2,30,1.); lopers(1,T|PL,6,11,1.05); lopers(1,(PK|SI|GR|YA|GS)&(nieuw<20),7,15,1.05); lopers(0,T,26,3.4,.75); lopers(0,PL,9,4,.75); lopers(0,(PK|vak((330,84,372,108)))&(nieuw<22),14,6,.75); lopers(0,SI&(X<356),12,9,.75); lopers(0,SI&(X>376),9,12,.75); lopers(0,GR|YA|GS,16,7,.75)
# --- dieren en planten in en op het water
for x,y,j,i in kies(nat&(SI|GR)&(abs(Di-1.35)<.3),11,9,1.2): zet(16,x,y,-1.09,rng.uniform(-3,3))
for x,y,j,i in kies(nat&(SI|GR)&(Di>2.2),9,11):
    for _ in range(rng.integers(1,4)):
        q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.05); r>.25 and zet(12,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28))
Hv=nd.maximum_filter(H,5); s_=np.linspace(.015,.985,64); hoog=np.sin(PI*s_)**.62; u_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*PI
def baan_vrij(x,y,cx,cy,top=5.4):
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*hoog); j,i=cel(cx+np.cos(b+u_)*R_,cy+np.sin(b+u_)*R_); w=np.hypot(cx+np.cos(b+u_)*R_-x,cy+np.sin(b+u_)*R_-y)>1.2; krap=min(krap,np.min(np.where(w&(Hv[j,i]>.3),top*.75*hoog-.25*hoog-Hv[j,i],99)))
    return krap>.5
for x,y,j,i in kies(~muur&~nat&(PL|PK|GR|T)&(np.minimum(Dm,Dw)>1.7)&(laag<9),24,18):
    c=next(((x+np.cos(t)*r,y+np.sin(t)*r) for r in(8.5,7,5.5,4.2) for t in rng.permutation(24)/24*2*PI if baan_vrij(x,y,x+np.cos(t)*r,y+np.sin(t)*r)),None)
    if not c or tel.get('zwerm',0)>=5: continue
    tel['zwerm']=tel.get('zwerm',0)+1
    for _ in range(rng.integers(7,11)):
        a,d=rng.uniform(0,6.28),1.7*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[0]+(px-x)*.6,c[1]+(py-y)*.6)
        if not muur[cel(px,py)] and not nat[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,*q): zet(10,px,py,0,rng.uniform(-3.1,3.1),*q)
# --- wegschrijven, achter een streep
def pak(n,o,l,k):
    a=np.r_[o,np.array([[99,430*Q,-430*Q]+[0]*(k-3)]),np.array(l)].astype('<i2'); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.tobytes())+c.flush()); open(f'{O}/{n}.txt','wb').write(t); print(n,len(o),'+',len(l),'->',len(t))
pak('plekken',P,p_,5); pak('dingen',D,d_,7); pak('leven',L,l_,7); print(tel)
