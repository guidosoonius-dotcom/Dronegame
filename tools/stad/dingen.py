"""Kiest plekken voor dieren, banken, boten en wat er over straat hangt. Uitvoer: dingen.txt. Gebruik: dingen.py WERKMAP UITMAP
Per ding zeven getallen (1/40 m, hoeken in 1/400 rad): soort, x, y, hoogte, hoek, a, b. De betekenis van a en b staat bij elke soort."""
import sys,zlib,base64,numpy as np
from scipy import ndimage as nd
W,O=sys.argv[1:3]; Q=40; N,PX=2560,2560/1020; rng=np.random.default_rng(12)
z=np.load(W+'/city/bake.npz'); H,wat,gr=z['H'],z['wat'],z['gr']
lees=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode(open(f'{O}/{n}.txt').read()),-15),'<i2').reshape(-1,k)
R=np.array([(104,125,3.2),(122,111,2.6),(138,93,2.4),(153,71,2.6),(167,46,2.6),(180,24,2.8),(193,9,3),(194,-4,3.1),(188,-14,3.4),(176,-19.5,3.6),(164,-26,4),(146.5,-42,8.5),(118,-51,18),(64,-54,25.5),(24,-44,24),(16,-10,12.5),(18,10,7.5),(23,32,5.2),(36,51,5),(54,55,6),(66,42,7),(69,22,8.5),(63,0,10),(48,-14,12)],float)
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX-396; Y=(yy+.5)/PX-490; ver=np.full((N,N),1e9)
for a,b in zip(R[:-1,:2],R[1:,:2]):
    d=b-a; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/(d@d),0,1); ver=np.minimum(ver,np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1]))
muur=H>1.2; nat=wat>100; Dm=nd.distance_transform_edt(~muur)/PX; Dw=nd.distance_transform_edt(~nat)/PX; Di=nd.distance_transform_edt(nat)/PX; vrij=~muur&~nat&(gr<120)
gy,gx=np.gradient(nd.gaussian_filter(Dm,2)); wy,wx=np.gradient(nd.gaussian_filter(Di,2)); vy,vx=np.gradient(nd.gaussian_filter(Dw,2))
P=lees('plekken',5)/Q; P[:,0]*=Q; uit=[]; cel=lambda x,y:(int((y+490)*PX),int((x+396)*PX))
# de markt en de ijsbaan liggen in dezelfde strook tussen de route en het Stadhuis (zie MARKT in src/stad/markt.ts)
u=np.array([np.cos(1.279),np.sin(1.279)]); ma=(X-30.3)*u[0]+(Y-21)*u[1]; mb=(X-30.3)*u[1]-(Y-21)*u[0]; markt=(abs(ma)<18)&(abs(mb)<7.5)
weg=np.zeros((N,N),bool) # bezet: terrassen, lantaarns en fietsen
for s,x,y,_,_ in P:
    if round(s) in(1,2,4): weg|=(X-x)**2+(Y-y)**2<{1:.8,2:2.2,4:2.6}[round(s)]**2
lopen=np.zeros((N,N),bool) # waar mensen lopen of staan
for s,x,y,h,e in P:
    if round(s)==0:
        h/=10; q=np.clip((X-x)*np.cos(h)+(Y-y)*np.sin(h),0,max(e,0)); lopen|=(X-x-q*np.cos(h))**2+(Y-y-q*np.sin(h))**2<1.1**2
vol=weg.copy(); weg|=lopen # duiven lopen wel tussen de mensen
def zet(soort,x,y,h=0,hoek=0,a=0,b=0): uit.append((soort/Q,x,y,h,(hoek+np.pi)%(2*np.pi)*10-np.pi*10,a,b))
def kies(m,n,afstand,bij=(),los=5): # los: hoe ver van wat er al ligt
    j,i=np.nonzero(m); o=rng.permutation(len(j)); gek=[]; nieuw=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if all((x-a)**2+(y-b)**2>afstand**2 for a,b in gek) and all((x-a)**2+(y-b)**2>los**2 for a,b in bij): gek.append((x,y)); nieuw.append((x,y,j[k],i[k]))
        if len(nieuw)>=n: break
    return nieuw
# 0 duif en 1 meeuw: a, b = midden van het rondje dat ze vliegen als je ze opschrikt. De hele baan is nagelopen (zie `baan` in src/stad/dieren.ts).
Hv=H.copy(); Hv[markt]=np.maximum(Hv[markt],np.where(mb[markt]>2.8,5.6,4.8)); Hv[(X-31)**2+(Y+19)**2<4.3**2]=17.5 # kramen, huisjes, masten en kerstboom
for s,x,y,_,_ in P:
    if round(s) in(1,4): q=(X-x)**2+(Y-y)**2<{1:.4,4:1.6}[round(s)]**2; Hv[q]=np.maximum(Hv[q],{1:4.2,4:2.8}[round(s)])
Hv=nd.maximum_filter(Hv,5) # een marge van 0,8 meter
s_=np.linspace(.015,.985,64); hoog=np.sin(np.pi*s_)**.62; u_=(s_*s_*(3-2*s_)*.65+s_*.35)*2*np.pi
def baan_vrij(x,y,h,cx,cy,top): # ook als de vogel lager of hoger vliegt dan gemiddeld, of ruimer of krapper
    r,b=np.hypot(x-cx,y-cy),np.arctan2(y-cy,x-cx); krap=99.
    for k in(-.14,0,.14):
        R_=r*(1+k*hoog); i=((cx+np.cos(b+u_)*R_+396)*PX).astype(int); j=((cy+np.sin(b+u_)*R_+490)*PX).astype(int); ver_=(R_*0+np.hypot(cx+np.cos(b+u_)*R_-x,cy+np.sin(b+u_)*R_-y))>1.2
        krap=min(krap,np.min(np.where(ver_&(Hv[j,i]>.3),h+top*.75*hoog-.25*hoog-Hv[j,i],99)))
    return krap>(1.1 if h>3 else .35) # op daken staan schoorstenen en topgevels die niet op de kaart staan
def rondje(x,y,h,top):
    for r in(8.5,7,5.5,4.2):
        for t in rng.permutation(24)/24*2*np.pi:
            if baan_vrij(x,y,h,x+np.cos(t)*r,y+np.sin(t)*r,top): return None,x+np.cos(t)*r,y+np.sin(t)*r
n=0
for x,y,j,i in kies(vrij&~vol&~markt&(Dm>3)&(Dw>1.5)&(ver<7)&(X<100)&(Y>-40),9,13)+kies(vrij&~vol&(Dm>2.4)&(Dw>1)&(ver<7)&(X>100),6,24):
    c=rondje(x,y,0,5.4)
    if not c: continue
    for k in range(rng.integers(8,13)):
        a,d=rng.uniform(0,6.28),1.9*np.sqrt(rng.uniform()); px,py=x+np.cos(a)*d,y+np.sin(a)*d; q=(c[1]+(px-x)*.6,c[2]+(py-y)*.6)
        if vrij[cel(px,py)] and not vol[cel(px,py)] and baan_vrij(px,py,0,*q,5.4): zet(0,px,py,0,rng.uniform(-3.1,3.1),*q); n+=1
print('duiven',n); n=0
L=[(p[1],p[2]) for p in P if round(p[0])==1 and ver[cel(p[1],p[2])]<9 and Dw[cel(p[1],p[2])]<3]
mx=nd.maximum_filter(H,5); rug=(H>=mx-.02)&(H>7)&(H<16)&(nd.minimum_filter(H,9)<H-1.2)&(ver<20)&(ver>3)
for x,y,h in [(*L[k],4.13) for k in rng.permutation(len(L))[:12]]+[(x,y,H[j,i]) for x,y,j,i in kies(rug,34,6)]:
    c=rondje(x,y,h,4.32)
    if c: zet(1,x,y,h,rng.uniform(-3.1,3.1),c[1],c[2]); n+=1
print('meeuwen',n); n=0
naar_water=lambda j,i:np.arctan2(-vy[j,i],-vx[j,i]); langs_water=lambda j,i:np.arctan2(wx[j,i],-wy[j,i])
boten=[(p[1],p[2]) for p in P if round(p[0])==3]
V=kies(nat&(abs(Di-1.3)<.2)&(ver<14),9,10,boten); [zet(5,x,y,-1.1,langs_water(j,i)) for x,y,j,i in V]                                  # 5 roeiboot
vaar=np.zeros((N,N),bool)
for x,y,h,l in [(p[1],p[2],p[3]/10,2.6) for p in P if round(p[0])==3]+[(x,y,langs_water(j,i),1.9) for x,y,j,i in V]:
    q=(X-x)*np.cos(h)+(Y-y)*np.sin(h); r=-(X-x)*np.sin(h)+(Y-y)*np.cos(h); vaar|=(abs(q)<l)&(abs(r)<.85)
Db=nd.distance_transform_edt(~vaar)/PX
# 2 eend: a = straal van het rondje dat hij zwemt, b = waar hij begint
for x,y,j,i in(E:=kies(nat&(Di>2.6)&(Db>2.4)&(ver<3)&(X>111)&(X<121),1,9))+kies(nat&(Di>2.2)&(Db>2)&(ver<5)&(X>95),9,13,[(e[0],e[1]) for e in E],12): # de eerste groep zwemt vlak na de start
    for k in range(rng.integers(3,6)): q=rng.uniform(0,6.28); ex,ey=x+np.cos(q)*1.1,y+np.sin(q)*1.1; r=min(rng.uniform(.45,1.1),Di[cel(ex,ey)]-1.0,Db[cel(ex,ey)]-1.15); r>.25 and zet(2,ex,ey,-1.1,rng.uniform(-3,3),r,rng.uniform(0,6.28)); n+=r>.25 # er blijft een meter over om opzij te schieten
print('eenden',n)
B=kies(vrij&~weg&(abs(Dw-1.9)<.3)&(Dm>2.6)&(ver<22),17,12); [zet(3,x,y,0,naar_water(j,i)+np.pi/2) for x,y,j,i in B]                 # 3 bank, kijkt naar het water
M=kies(vrij&~weg&~markt&(abs(Dm-9.5)<1.5)&(X<100)&(X>5)&(Y>-45)&(Y<78),9,13); [zet(3,x,y,0,np.arctan2(gy[j,i],gx[j,i])+np.pi/2) for x,y,j,i in M] # en op de Markt, met de rug naar de gevels
K=kies(vrij&~weg&(abs(Dw-.75)<.15)&(Dm>2)&(ver<20),7,34,[(b[0],b[1]) for b in B],2.5); [zet(4,x,y,0,naar_water(j,i)+np.pi/2) for x,y,j,i in K]     # 4 reddingsboei
A=kies(nat&(abs(Di-1.35)<.25)&(ver<14),22,6,boten+[(v[0],v[1]) for v in V]); [zet(6,x,y,-1.09,rng.uniform(-3,3)) for x,y,j,i in A]       # 6 waterlelies
F=kies(vrij&~weg&(abs(Dm-.8)<.2)&(Dw>1)&(ver<24)&(ver>2.5),26,7); [zet(7,x,y,0,np.arctan2(gx[j,i],-gy[j,i])+rng.uniform(-.1,.1)) for x,y,j,i in F] # 7 fiets met mand, evenwijdig aan de gevel
C=kies(vrij&~weg&(abs(Dm-.45)<.12)&(Dw>.8)&(ver<16),11,16); [zet(8,x,y,0,np.arctan2(gy[j,i],gx[j,i])+rng.uniform(-.9,.9)) for x,y,j,i in C]      # 8 kat op de stoep
# 9 waslijn in een smal steegje, 10 vlaggetjes over de winkelstraat: a = breedte van muur tot muur
def breedte(x,y,t,h):
    w=[]
    for s in(1,-1):
        for d in np.arange(.2,9,.1):
            if H[cel(x+s*np.cos(t)*d,y+s*np.sin(t)*d)]>1.2: break
        else: return None
        if H[cel(x+s*np.cos(t)*(d+.7),y+s*np.sin(t)*(d+.7))]<h: return None
        w.append(d)
    return w
n=0; mid=(Dm>=nd.maximum_filter(Dm,5)-.05)&(Dm>1.2)&(Dm<2.9)&vrij&(ver<30)&(ver>3)
for x,y,j,i in kies(mid,60,9):
    b=[(sum(w),t,w) for t in np.arange(0,np.pi,.1) if(w:=breedte(x,y,t,5.6))]
    if b and n<7: s,t,w=min(b,key=lambda q:q[0]); zet(9,x+np.cos(t)*(w[0]-w[1])/2,y+np.sin(t)*(w[0]-w[1])/2,4.7,t,s); n+=1
print('waslijnen',n); n=0
for q in np.linspace(0,1,8):
    a,b=np.array((184,-16.)),np.array((156.5,-31.)); x,y=a+(b-a)*q; t=np.arctan2(*(b-a)[::-1])+np.pi/2; w=breedte(x,y,t,7)
    if w: zet(10,x+np.cos(t)*(w[0]-w[1])/2,y+np.sin(t)*(w[0]-w[1])/2,6.9,t,sum(w)); n+=1
# 11 lichtsnoer in de winter, dwars over de gracht en de straat: van gevel tot gevel, en nergens door een boomkruin
Bm=lees('bomen',3)/Q; L_=np.hypot(*np.diff(R[:,:2],axis=0).T); S_=np.r_[0,np.cumsum(L_)]; punt=lambda s:np.array([np.interp(s,S_,R[:,0]),np.interp(s,S_,R[:,1])]); lang=[]; laatst=-99.
def gevel(x,y,t):
    for d in np.arange(.5,17,.1):
        if H[cel(x+np.cos(t)*d,y+np.sin(t)*d)]>1.2: return d if min(H[cel(x+np.cos(t)*(d+.6),y+np.sin(t)*(d+.6))],H[cel(x+np.cos(t)*(d+1),y+np.sin(t)*(d+1))])>7.2 else None
for s in np.arange(4,158,1.):
    if s-laatst<10: continue
    x,y=punt(s); r=punt(s+2)-punt(s-2); mooi=[]
    for dt in np.arange(-.5,.51,.1):
        t=np.arctan2(r[1],r[0])+np.pi/2+dt; p,q=gevel(x,y,t),gevel(x,y,t+np.pi)
        if p and q and p+q<27:
            l=np.linspace(-q,p,40); krap=min(np.min(np.hypot(x+np.cos(t)*l-bx,y+np.sin(t)*l-by))-br*1.16 for bx,by,br in Bm)
            if krap>.1: mooi.append((p+q+4*abs(dt),t,p,q))
    if mooi and all(np.hypot(x-u[1]*1.,y-u[2])>7 for u in uit if u[0]*Q==10): _,t,p,q=min(mooi); lang.append(s); laatst=s; zet(11,x+np.cos(t)*(p-q)/2,y+np.sin(t)*(p-q)/2,7.0,t,p+q)
print('lichtsnoeren',len(lang),[int(s) for s in lang],[round(u[5],1) for u in uit if u[0]*Q==11]); print('vlaggenlijnen',n,'banken',len(B)+len(M),'boeien',len(K),'roeiboten',len(V),'lelies',len(A),'fietsen',len(F),'katten',len(C))
a=np.round(np.array(uit)*Q).astype('<i2').tobytes(); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a)+c.flush()); open(O+'/dingen.txt','wb').write(t); print('dingen',len(uit),len(t),'bytes')
