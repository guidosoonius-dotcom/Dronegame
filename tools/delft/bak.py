"""Bakt Delft, van het kantoor aan de Kanaalweg tot de Markt. Gebruik: bak.py WERKMAP UITMAP
Leest 3DBAG (city/t), BGT (city/bgt), NWB (city/nwb.json) en AHN (ahn/h.npz); schrijft stad, kade, leuning, bomen (.txt), grond.webp, straten.json, en in de werkmap city/bake.npz, nummers.json en parkeer.json.
Alles staat in meters ten opzichte van RD (84750, 447300). De straat is overal hoogte nul; alleen de Sebastiaansbrug ligt hoger, en die wordt met de hand gebouwd."""
import json,sys,struct,zlib,base64,numpy as np,mapbox_earcut as ec
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as nd
S,O=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY=84750.0,447300.0
X0,Y0,SIZE,N=-448.0,-448.0,896.0,2048; PX=N/SIZE; Q=40
KERK,STADHUIS='0503100000000209','0503100000014169'
HAND={'0503100000019838':'kantoor','0503100000004568':'dynamohal','0503100000035333':'studenten noord','0503100000035334':'studenten oost','0503100000032633':'oostpoort'} # met de hand gebouwd: van deze panden blijft alleen het nummer over
MERK={'0503100000030644':'geodesie','0503100000000036':'mijnbouw','0503100000000033':'werktuigbouw','0503100000019904':'natuurkunde','0503100000028802':'maria van jesse','0503100000004549':'theater','0503100000037566':'armamentarium','0503100000022623':'dak 1921','0503100000018504':'villa','0503100000022859':'villa oostpoort'}
WEG={'0503100000035740'} # een container met een luifel op het plein van het kantoor
SOORT=dict(huis=0,kerk=1,stadhuis=2,glas=20,blok=21,beton=22,school=23,hal=24)
def pak(name,data):
    z=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(z.compress(data)+z.flush()); (O/f'{name}.txt').write_bytes(t); print(name,len(data),'->',len(t))
def newell(p):
    q=np.roll(p,-1,0); n=np.array([((p[:,1]-q[:,1])*(p[:,2]+q[:,2])).sum(),((p[:,2]-q[:,2])*(p[:,0]+q[:,0])).sum(),((p[:,0]-q[:,0])*(p[:,1]+q[:,1])).sum()])
    l=np.linalg.norm(n); return n/l if l>1e-9 else None
def tri(rings,n):
    a=np.argmax(abs(n)); k=[i for i in range(3) if i!=a]; P=np.vstack(rings)
    I=ec.triangulate_float64(P[:,k],np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1,3)
    if len(I)==0: return P,I
    T=P[I]; m=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])@n; I[m<0]=I[m<0][:,::-1]; return P,I
_f={}
def feats(n): # elk kaartstuk is in vier vakken opgehaald: wat op de grens ligt komt dubbel voor
    if n not in _f:
        u={}
        for g in sorted((S/'city/bgt').glob(f'{n}_?_*.json')):
            for q in json.loads(g.read_text())['features']:
                p=q['properties']
                if not p.get('eind_registratie'): u[p.get('lokaal_id') or q['id']]=(p,q['geometry'])
        _f[n]=list(u.values())
    return _f[n]
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
K=2
def layer(items):
    im=Image.new('L',(N*K,N*K),0); d=ImageDraw.Draw(im); f=lambda h:[((x-OX-X0)*PX*K,(y-OY-Y0)*PX*K) for x,y,*_ in h]
    for r in sorted(items,key=lambda r:len(r)==1): # eerst de vlakken met gaten: wat in zo'n gat ligt, komt er daarna in
        d.polygon(f(r[0]),fill=255)
        for h in r[1:]: d.polygon(f(h),fill=0)
    return np.asarray(im.resize((N,N),Image.BOX)).astype(np.float32)/255
px=lambda x,y:(np.clip(((np.asarray(x)-X0)*PX).astype(int),0,N-1),np.clip(((np.asarray(y)-Y0)*PX).astype(int),0,N-1))
def op(A,x,y): i,j=px(x,y); return A[j,i]
a=np.load(S/'ahn/h.npz'); xs=X0+(np.arange(N)+.5)/PX; ys=Y0+(np.arange(N)+.5)/PX
def ahn(A):
    i=np.clip(((xs+OX-84280)*2).astype(int),0,1879); j=np.clip(((447770-(ys+OY))*2).astype(int),0,1879); return A[j][:,i].astype(np.float32)
T,Sm=ahn(a['t']),ahn(a['s']); ij=nd.distance_transform_edt(np.isnan(T),return_distances=False,return_indices=True); Tv=T[ij[0],ij[1]] # gaten vullen met de dichtstbijzijnde grond

# ---- gebouwen
B={}
for f in sorted((S/'city/t').glob('*.json')):
    d=json.loads(f.read_text())
    if 'metadata' not in d: continue
    for q in d['features']: B[q['id']]=(q,d['metadata']['transform'])
faces=[]; blds=[]; hand=[]; nummers={}
def soort(jaar,h,opp,id):
    if id==KERK: return 'kerk'
    if id==STADHUIS: return 'stadhuis'
    if id in HAND or opp<330: return 'huis'
    if id in('0503100000000036','0503100000000033','0503100000019904','0503100000030644') or(1885<jaar<1946 and opp>700): return 'school'
    if jaar<1946: return 'huis'
    k=int(id[-5:])%10
    if h<5.5: return 'hal' if k<5 else 'blok'
    return 'glas' if jaar>1994 and k<3 else 'beton' if k<5 else 'blok'
for id,(q,tr) in sorted(B.items()):
    V=np.array(q['vertices'],float)*tr['scale']+np.array(tr['translate'])-[OX,OY,0]; e=q['CityObjects'][id]['attributes']; V[:,2]-=e.get('b3_h_maaiveld') or 0
    m=V.mean(0); id=id[-16:]
    if id in WEG or not(X0-6<m[0]<X0+SIZE+6 and Y0-6<m[1]<Y0+SIZE+6): continue
    bi=len(blds); eigen=[]; dak=[]
    for co in q['CityObjects'].values():
        for g in co.get('geometry',[]):
            if str(g['lod'])!='2.2': continue
            sol=g['type']=='Solid'
            for sh,va in zip(g['boundaries'] if sol else [g['boundaries']], g['semantics']['values'] if sol else [g['semantics']['values']]):
                for f,v in zip(sh,va):
                    ty=g['semantics']['surfaces'][v]['type']; r=[V[x] for x in f if len(x)>2]
                    if ty=='GroundSurface' or not r: continue
                    n=newell(r[0])
                    if n is None: continue
                    P,I=tri(r,n)
                    if len(I)==0: continue
                    w=ty=='WallSurface'; eigen.append((bi,w,n,P,I))
                    if not w: T3=P[I]; dak.append((P[:,2].min(),P[:,2].max(),np.linalg.norm(np.cross(T3[:,1]-T3[:,0],T3[:,2]-T3[:,0]),axis=1).sum()/2))
    if not dak: continue
    laag=np.array(dak); jaar=int(e.get('oorspronkelijkbouwjaar') or 1900); s=soort(jaar,laag[:,1].max(),laag[:,2].sum(),id); k=np.argsort(laag[:,0]); c=np.cumsum(laag[k,2]); goot=laag[k,0][np.searchsorted(c,c[-1]*.5)] if s not in('huis','kerk','stadhuis') else np.median(laag[:,0])
    if id in HAND: hand+=eigen
    else: faces+=eigen
    if id in HAND or id in MERK or id in(KERK,STADHUIS): nummers[HAND.get(id) or MERK.get(id) or s]=dict(nr=bi,jaar=jaar,x=round(float(m[0]),1),y=round(float(m[1]),1),goot=round(float(goot),2),hoog=round(float(laag[:,1].max()),2))
    blds.append((jaar,max(2,min(60,goot)),SOORT[s],s))
H=np.zeros((N,N),np.float32)
def rast(H,T):
    p=(T[:,:2]-[X0,Y0])*PX-.5; a,b,c=p; dd=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(dd)<1e-9: return
    lo=np.maximum(np.floor(p.min(0)).astype(int),0); hi=np.minimum(np.ceil(p.max(0)).astype(int)+1,N)
    if (hi<=lo).any(): return
    y,x=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]; u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/dd; v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/dd
    m=(u>=-.02)&(v>=-.02)&(u+v<=1.02); z=T[0,2]+u*(T[1,2]-T[0,2])+v*(T[2,2]-T[0,2]); s=H[lo[1]:hi[1],lo[0]:hi[0]]; s[m]=np.maximum(s[m],z[m])
for bi,w,n,P,I in faces+hand:
    if not w:
        for t in I: rast(H,P[t])
# de torens steken ver boven het dakmodel uit: neem daar de gemeten hoogte
for x,y,r in ((-261,289,15),(-383,207,14),(321,130,14),(205,-226,6),(234,-246,5),(310,-133,9),(-228,232,9),(-215,220,9)):
    j,i=np.mgrid[0:N,0:N][:, int((y-r-Y0)*PX):int((y+r-Y0)*PX), max(0,int((x-r-X0)*PX)):int((x+r-X0)*PX)]; z=np.nan_to_num(Sm[j,i]-Tv[j,i],nan=0); z=np.where(z>12,z,0); H[j,i]=np.maximum(H[j,i],z)
keep=[]
for f in faces: # muren tussen twee huizen vervallen
    bi,w,n,P,I=f
    if w and len(P)>2:
        o=n[:2]/max(np.hypot(n[0],n[1]),1e-6); k=np.linspace(0,1,9)[:,None]; Pn=np.roll(P,-1,0); s=(P[:,None]*(1-k)+Pn[:,None]*k).reshape(-1,3); s=s*.9+P.mean(0)*.1
        if (op(H,s[:,0]+o[0]*.9,s[:,1]+o[1]*.9)>s[:,2]-.15).all(): continue
    keep.append(f)
print('panden',len(blds),'vlakken',len(keep),'driehoeken',sum(len(f[4]) for f in keep),'met de hand',sum(len(f[4]) for f in hand),{k:sum(b[3]==k for b in blds) for k in SOORT})
b=bytearray(struct.pack('<4sIII',b'DELF',len(blds),len(keep),0))
for y,e,k,_ in blds: b+=struct.pack('<HHH',y,int(e*Q),k)
hd=bytearray();vs=bytearray();ix=bytearray()
for bi,w,n,P,I in keep:
    hd+=struct.pack('<HBBHH',bi,int(w),0,len(P),len(I)); vs+=np.round(P*Q).clip(-32767,32767).astype('<i2').tobytes(); ix+=I.astype('<u2' if len(P)>255 else 'u1').tobytes()
pak('stad',bytes(b+hd+vs+ix)); (S/'city/nummers.json').write_text(json.dumps(nummers,indent=1)); print(nummers)

# ---- grondkaart: r water (.05 klinkers op de stoep, .10 fietspad), g groen, b rijweg (.72 klinkers, 1 asfalt)
HOOG=lambda r:75<np.mean([c[0] for c in r[0]])-OX<190 and -335<np.mean([c[1] for c in r[0]])-OY<-115 # de Sebastiaansbrug ligt los boven het water en het pad
OPEN=lambda r:any(np.hypot(np.mean([c[0] for c in r[0]])-OX-x,np.mean([c[1] for c in r[0]])-OY-y)<z for x,y,z in ((304.6,141.7,3.2),(328.3,116.2,4))) # onder de waterpoort en de witte ophaalbrug blijft het water open: die zijn met de hand gebouwd
wegen=feats('wegdeel'); vf=lambda p:str(p.get('plus_fysiek_voorkomen')); asf=lambda p:vf(p) in('asfalt','cementbeton') or(p['fysiek_voorkomen']=='gesloten verharding')
los=lambda p,r:p['relatieve_hoogteligging']==1 and HOOG(r)
wp=[r for p,g in feats('waterdeel') if 'greppel' not in str(p['type']) for r in polys(g)]; dek=[r for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']!=-1 and p.get('type_overbruggingsdeel') in('dek',None) for r in polys(g) if not OPEN(r)]; kunst=layer([r for r in dek if not HOOG(r)]); sebas=layer([r for r in dek if HOOG(r)])
wat=(layer(wp)-kunst).clip(0); gr=layer([r for p,g in feats('begroeidterreindeel') if p['relatieve_hoogteligging']==0 for r in polys(g)])
rijbaan=lambda p:'rijbaan' in p['functie'] or p['functie'] in('OV-baan','inrit','overweg'); neem=lambda f:layer([r for p,g in wegen if p['relatieve_hoogteligging'] in(0,1) and f(p) for r in polys(g) if not los(p,r)])
rb=neem(lambda p:rijbaan(p) and asf(p)); rk=neem(lambda p:rijbaan(p) and not asf(p) or p['functie']=='parkeervlak'); fp=neem(lambda p:p['functie']=='fietspad'); st=neem(lambda p:'voetpad' in p['functie'] or p['functie']=='voetgangersgebied')
stk=neem(lambda p:('voetpad' in p['functie'] or p['functie']=='voetgangersgebied') and (vf(p) in('gebakken klinkers','sierbestrating','None'))); terrein=feats('onbegroeidterreindeel'); erf=layer([r for p,g in terrein if p['fysiek_voorkomen'] in('erf','onverhard') for r in polys(g)]); hard=layer([r for p,g in terrein if p['fysiek_voorkomen'] not in('erf','onverhard') for r in polys(g)])
rng=np.random.default_rng(7); vlek=nd.zoom(rng.random((96,96)),N/96,order=3)[:N,:N]; tuin=(erf>.5)&(vlek>.47) # achtertuinen: gras, en verder tegels
gr=np.maximum(gr,tuin*1.); gr=np.maximum(gr,wat); vol=np.maximum(np.maximum(rb,rk),np.maximum(fp,st)); gr*=1-vol
leeg=(gr+wat+vol+erf+hard<.1)&(H<1)&(sebas<.5); gr=np.maximum(gr,leeg*1.); gr=np.where((sebas>.5)&(wat<.5)&(vol<.5),0,gr) # onder de brug groeit niets
gl=lambda a:np.clip((nd.gaussian_filter(a,1.1)-.5)*1.6+.5,0,1); W,Gn,Rb,Rk,Fp,Sk=map(gl,(wat,gr,rb,rk,fp,stk))
r8=np.dstack([np.maximum(W,np.where(W<.02,np.where(Fp>.5,.10,np.where((Sk>.5)|((hard>.5)&(Rb<.5)&(Rk<.5)),.05,0)),0)),np.maximum(Gn,(W>.02)*1.),np.maximum(Rb,Rk*.72)]); r8=np.round(r8*20)/20
Image.fromarray(np.round(r8*255).astype(np.uint8)).save(O/'grond.webp',lossless=True,quality=100,method=6); print('grond.webp',(O/'grond.webp').stat().st_size)

# ---- kades en brugranden, met het water altijd rechts van de looprichting
quay=[]; rand=X0+SIZE
for r in wp:
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        if not((abs(p[:,0])<rand+5)&(abs(p[:,1])<rand+5)).any(): continue
        kant=1 if (p[:-1,0]*p[1:,1]-p[1:,0]*p[:-1,1]).sum()<0 else -1 # een ring met de klok mee heeft het water rechts
        for a_,c_ in zip(p[:-1],p[1:]) if kant*(1 if ring is r[0] else -1)>0 else zip(p[1:][::-1],p[:-1][::-1]):
            m=(a_+c_)/2; d=c_-a_; l=np.hypot(*d)
            if l<.05 or abs(m).max()>rand: continue
            uit=np.array([-d[1],d[0]])/l*.8 # links is de wal
            if op(wat,m[0]+uit[0],m[1]+uit[1])>.5 or op(kunst,m[0],m[1])>.6: continue # grens tussen twee stukken water, of onder een brug
            quay+=[*a_,*c_]
pak('kade',np.round(np.array(quay)*Q).astype('<i2').tobytes()); print('oever',len(quay)//4)
DICHT=((322,113,9),(358,70,19),(291,145.3,3.2)) # twee bruggen met een eigen model, en de kade voor de waterpoort: daar vlieg je laag overheen
leun=[]; wx,kx=wat>.43,kunst>.5
for r in dek:
    if HOOG(r): continue
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        for a_,b_ in zip(p[:-1],p[1:]):
            l=np.hypot(*(b_-a_)); m=max(1,int(round(l/1.2)))
            if l<.3 or abs(a_).max()>rand-6: continue
            t_=np.linspace(0,1,m+1); q=a_+np.outer(t_,b_-a_); mid=(q[:-1]+q[1:])/2; n=np.array([(b_-a_)[1],-(b_-a_)[0]])/l
            for kant in (1,-1):
                g=op(wx,*(mid+n*kant*.75).T)&op(kx,*(mid-n*kant*.35).T); s=0
                while s<m:
                    if not g[s]: s+=1; continue
                    e=s
                    while e<m and g[e]: e+=1
                    if (e-s)*l/m>.8 and not any(np.hypot(*(mid[s]-[x,y]))<z for x,y,z in DICHT): leun.append([*(q[s] if kant>0 else q[e]),*(q[e] if kant>0 else q[s])])
                    s=e
lx=np.array(leun); print('brugranden',len(lx),'meters',round(np.hypot(lx[:,2]-lx[:,0],lx[:,3]-lx[:,1]).sum())); pak('leuning',np.round(lx*Q).astype('<i2').tobytes())

# ---- bomen: de gemeentelijke bomen uit de kaart, met hun echte kroon uit de hoogtemeting, en daarna de bomen in tuinen en parken
huisv=nd.distance_transform_edt(H<1.5)/PX; wegv=nd.distance_transform_edt(np.maximum(rb,rk)<.5)/PX; C=np.nan_to_num(Sm-Tv,nan=0).clip(0,34); C[huisv<1.1]=0; C[sebas>.1]=0; lijn=Image.new('L',(N,N),255); [ImageDraw.Draw(lijn).line([((x-X0)*PX,(y-Y0)*PX) for x,y in r],fill=0,width=2) for r in json.loads(Path(__file__).with_name('langs.json').read_text())]; ver=nd.distance_transform_edt(np.asarray(lijn)>0)/PX; Cg=nd.gaussian_filter(C,.55*PX); hoogst=nd.maximum_filter(C,size=int(3.2*PX)|1); tr=[]; vrij=np.ones((N,N),bool)
def plant(x,y,r,s,h):
    tr.append((x,y,round(r*40)+1000*s,h)); q=int(max(r*1.02,1.2)*PX); i,j=px(x,y); vrij[max(0,j-q):j+q,max(0,i-q):i+q]=False
for p,g in feats('vegetatieobject_punt'):
    c=g['coordinates'][0] if g['type']=='MultiPoint' else g['coordinates']; x,y=c[0]-OX,c[1]-OY
    if max(abs(x),abs(y))>rand-2: continue
    i,j=px(x,y)
    if huisv[j,i]<.8 or wat[j,i]>.5 or sebas[j,i]>.1: continue
    h=hoogst[j,i]
    if ver[j,i]>120 and h<6 or ver[j,i]>230 and(h<9 or (i*7+j*13)%3==0): continue # ver weg alleen de grote bomen
    plant(x,y,min(max(1.15,(h-3)/2.3) if h>4 else 1.3,4.6,huisv[j,i]+.5),0,h)
nb=len(tr)
for wijd,laagst,maxi in ((7,9,420),(5,4.6,420),(3.4,1.5,300)):
    mx=(Cg==nd.maximum_filter(Cg,size=int(wijd*PX)|1))&(Cg>laagst)&vrij&(wat<.5); jj,ii=np.nonzero(mx); k=np.argsort(-Cg[jj,ii]); n0=len(tr)
    for j,i in zip(jj[k],ii[k]):
        if len(tr)-n0>=maxi: break
        if not vrij[j,i] or ver[j,i]>(60 if laagst<2 else 150 if laagst<5 else 330): continue
        h=Cg[j,i]; x,y=X0+(i+.5)/PX,Y0+(j+.5)/PX
        if laagst<2:
            if wegv[j,i]<1.2 or gr[j,i]<.5: continue
            r,s=min(1.7,.45+h*.32),2 if (i*7+j*13)%5 else 4
        else: r,s=min((h-3.2)/2.15,5.2,huisv[j,i]+.4,wijd*.8),0
        if s==0 and r<1.05: continue
        plant(x,y,r,s,h)
print('bomen',len(tr),'uit de kaart',nb,'struiken',sum(t[2]>=1000 for t in tr)); pak('bomen',np.array([[round(x*Q),round(y*Q),c] for x,y,c,h in tr],'<i2').tobytes())

# ---- parkeervakken, met of er bij de hoogtemeting een auto stond
park=[]; vakmask=neem(lambda p:p['functie']=='parkeervlak'); auto=nd.gaussian_filter(np.nan_to_num(Sm-Tv,nan=0),.5*PX)
for p,g in wegen:
    if p['functie']!='parkeervlak' or p['relatieve_hoogteligging']!=0: continue
    for r in polys(g):
        q=np.array(r[0])[:,:2]-[OX,OY]; best=None
        for a_,b_ in zip(q[:-1],q[1:]):
            l=np.hypot(*(b_-a_))
            if l<1.5: continue
            t=(b_-a_)/l; m=np.array([-t[1],t[0]]); u,v=q@t,q@m; o=np.ptp(u)*np.ptp(v)
            if best is None or o<best[0]: best=(o,t,m,u.min(),v.min(),np.ptp(u),np.ptp(v))
        if best is None: continue
        o,t,m,u0,v0,L,B_=best
        if B_>L: t,m,u0,v0,L,B_=m,-t,v0,-(u0+L),B_,L
        if B_<3.4: n_=int(L/5.4); rijen=[(u0+(i+.5)*L/n_,v0+B_/2,0) for i in range(n_)] if n_ else []
        else: k_=max(1,round(B_/5.2)) if B_<12 else 0; n_=int(L/2.5); rijen=[(u0+(i+.5)*L/n_,v0+(j+.5)*B_/k_,1) for j in range(k_) for i in range(n_)] if n_ and k_ else []
        for u,v,dw in rijen:
            x,y=t*u+m*v
            if op(vakmask,x,y)<.6 or op(huisv,x,y)<1 or max(abs(x),abs(y))>rand-4: continue
            d=m if dw else t; park.append((round(float(x),2),round(float(y),2),round(float(np.degrees(np.arctan2(d[1],d[0]))),1),bool(op(auto,x,y)>.75)))
(S/'city/parkeer.json').write_text(json.dumps(park)); print('parkeerplekken',len(park),'bezet',sum(p[3] for p in park))

# ---- straatnamen
def dun(p,e=.4):
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; l=np.hypot(bx-ax,by-ay) or 1; d=[abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/l for x,y in p[1:-1]]; i=int(np.argmax(d))
    return [p[0],p[-1]] if d[i]<e else dun(p[:i+2],e)[:-1]+dun(p[i+1:],e)
uit={}
for f in json.loads((S/'city/nwb.json').read_text())['features']:
    e=f['properties']; naam=(e.get('sttNaam') or '').strip(); g=f['geometry']
    if not naam or naam=='Fietspad': continue
    for l in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
        p=[(c[0]-OX,c[1]-OY) for c in l]
        if min(max(abs(x),abs(y)) for x,y in p)>rand-8: continue
        uit.setdefault(naam,[]).append([round(v*10) for q in dun(p) if abs(q[0])<700 and abs(q[1])<700 for v in q])
(O/'straten.json').write_text(json.dumps(dict(sorted(uit.items())),ensure_ascii=False,separators=(',',':'))); print(len(uit),'straten',(O/'straten.json').stat().st_size,'bytes')

# ---- schaduw van de zon bij het gouden uur, voor het lichtvolume
brugdek=np.where(sebas>.5,np.nan_to_num(Sm-.45,nan=4.9).clip(0,5.4),0).astype(np.float32); Hz=np.maximum(H,brugdek)
def bake(az,el):
    d=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); t=np.tan(np.radians(el)); Z=Hz.copy(); s=.5
    while s*t/PX<112 and s<N: Z=np.maximum(Z,nd.shift(Z,(-d[1]*s,-d[0]*s),order=1,cval=0)-s/PX*t); s*=2
    return Z
Image.fromarray((np.dstack([wat,gr,vol])*255).clip(0,255).astype(np.uint8)).save(S/'city/grond.png') # voor gevels.py: waar water is, groen, en straat of stoep
np.savez(S/'city/bake.npz',H=Hz,Z=bake(238,17),huis=H,wat=(wat*255).astype(np.uint8),gr=gr,weg=(vol*255).astype(np.uint8),sebas=sebas,kunst=kunst,C=C,tr=np.array(tr),huisv=huisv)
