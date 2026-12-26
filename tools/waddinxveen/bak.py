"""Bakt Waddinxveen: van de Wokkels in de Zuidplas tot voorbij de hefbrug en de Brugweg. Gebruik: bak.py WERKMAP UITMAP
Leest 3DBAG (city/t), BGT (city/bgt), NWB (city/nwb.json) en AHN (ahn/h.npz); schrijft stad, kade, leuning, bomen (.txt), grond.webp, straten.json, nummers.json en bruggetjes.json, en in de werkmap city/bake.npz, nummers.json en parkeer.json.
Alles staat in meters ten opzichte van RD (104890, 450700). De straat is overal hoogte nul; alleen de hefbrug en de hellingen ernaartoe liggen hoger (src/waddinxveen/stad/data/hellingen.json)."""
import json,re,sys,struct,zlib,base64,numpy as np,mapbox_earcut as ec
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as nd
sys.dont_write_bytecode=True; HIER=Path(__file__).resolve().parent; sys.path.insert(0,str(HIER)); import gouweplein
S,O=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY=104890.0,450700.0
X0,Y0,SIZE,N=-800.0,-800.0,1600.0,3072; PX=N/SIZE; Q=40
KERK,STADHUIS='0627100000010577','0627100000009944' # de Brugkerk en het raadhuis: helemaal met de hand gebouwd
MERK={'0627100000010895':'huis achter de beuk','0627100000010466':'wilgenhuis','0627100000002929':'wilgenhuis garage','0627100000009530':'zuidkade 34','0627100000010586':'nesse 18','0627100000010615':'sonnevanck','0627100000010182':'brugweg 21','0627100000010915':'school','0627100000010836':'meesterswoning','0627100000010591':'theo thijssen','0627100000010629':'pastorie','0627100000010558':'nesse','0627100000009516':'zuidkade 33','0627100000009914':'zuidkade 10','0627100000008185':'gemaal','0627100000008536':'kanaaldijk 6','0627100000008601':'remonstrantse kerk','0627100000007335':'trooststraat','0627100000010458':'de stoof','0627100000010180':'brugweg 19','0627100000010475':'eendracht','0627100000002866':'brugwachter','0627100000010402':'noordkade','0627100000010508':'gemeentehuis','0627100000010050':'raadhuisplein','0627100000010398':'brugweg 36','0627100000010367':'brugweg 40','0627100000010401':'brugweg 42'}
WEG={'0627100000018443'} # het winkelhart, in de kaart één plat dak: zie gouweplein.py
SOORT=dict(huis=0,kerk=1,stadhuis=2,flat=19,blok=20,hal=21,school=22,kas=23,rood=24,bruin=25,wit=26)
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
def feats(n): # de kaart is in zestien vakken opgehaald: wat op de grens ligt komt dubbel voor
    if n not in _f:
        u={}
        for g in sorted((S/'city/bgt').glob(f'{n}_[0-9][0-9]_*.json')):
            for q in json.loads(g.read_text())['features']:
                p=q['properties']
                if not p.get('eind_registratie'): u[p.get('lokaal_id') or q['id']]=(p,q['geometry'])
        _f[n]=list(u.values())
    return _f[n]
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
K=4 # zo veel keer fijner tekenen: met minder komen er trapjes in de stoepranden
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
    i=np.clip(((xs+OX-104090)*2).astype(int),0,3199); j=np.clip(((451500-(ys+OY))*2).astype(int),0,3199); return A[j][:,i].astype(np.float32)
T,Sm=ahn(a['t']),ahn(a['s']); ij=nd.distance_transform_edt(np.isnan(T),return_distances=False,return_indices=True); Tv=T[ij[0],ij[1]] # gaten vullen met de dichtstbijzijnde grond
lijn=Image.new('L',(N,N),255); [ImageDraw.Draw(lijn).line([((x-X0)*PX,(y-Y0)*PX) for x,y in r],fill=0,width=2) for r in json.loads((HIER/'langs.json').read_text())]; ver=nd.distance_transform_edt(np.asarray(lijn)>0)/PX # hoe ver het is tot de dichtstbijzijnde vlieglijn

# ---- gebouwen
B={}
for f in sorted((S/'city/t').glob('*.json')):
    d=json.loads(f.read_text())
    if 'metadata' not in d: continue
    for q in d['features']: B[q['id']]=(q,d['metadata']['transform'])
faces=[]; blds=[]; nummers={}; schuren=0; ids=[]
SLOOP={'0627100000002508','0627100000006977','0627100000022382','0627100000020930','0627100000002300','0627100000016303','0627100000010645','0627100000017583'} # gesloopt sinds de kaart gemaakt is: het nummer blijft bestaan, het gebouw niet
def soort(jaar,h,opp,id):
    if id==KERK: return 'kerk'
    if id==STADHUIS: return 'stadhuis'
    if id in MERK and MERK[id] not in('gemeentehuis','raadhuisplein') or opp<330: return 'huis'
    if id in('0627100000015905','0627100000002308'): return 'kas'
    if h>14 or(1955<jaar<1985 and h>10): return 'flat' if jaar<1990 else 'blok'
    if h<8 and opp>900 or jaar<1950 and opp>800: return 'hal'
    if 1920<jaar<1992 and h<9: return 'school'
    return 'blok' if jaar>1985 else 'flat' if h>8 else 'hal'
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
    laag=np.array(dak); opp=laag[:,2].sum(); hier=op(ver,m[0],m[1])
    if id not in MERK and(opp<9 and hier>45 or opp<20 and hier>90 or opp<40 and laag[:,1].max()<3.4 and hier>190): schuren+=1; continue # schuurtjes ver van de routes zie je niet
    jaar=int(e.get('oorspronkelijkbouwjaar') or 1900); s=soort(jaar,laag[:,1].max(),opp,id); k=np.argsort(laag[:,0]); c=np.cumsum(laag[k,2]); goot=laag[k,0][np.searchsorted(c,c[-1]*.5)] if s not in('huis','kerk','stadhuis') else np.median(laag[:,0])
    faces+=[] if id in SLOOP else eigen; ids.append(id)
    if id in MERK or id in(KERK,STADHUIS): nummers[MERK.get(id) or s]=dict(nr=bi,jaar=jaar,x=round(float(m[0]),1),y=round(float(m[1]),1),goot=round(float(goot),2),hoog=round(float(laag[:,1].max()),2))
    blds.append((jaar,max(2,min(60,goot)),SOORT[s],s))
# het winkelhart: elk blok is een omtrek met een hoogte per hoek
def blok(naam,s,rand,dak,z0=0.0):
    p=np.array(rand,float); q=np.roll(p,-1,0)
    if (p[:,0]*q[:,1]-q[:,0]*p[:,1]).sum()<0: p=p[::-1] # linksom, met de buitenkant dus rechts
    bi=len(blds); goot=float(np.median(p[:,2]))
    def vlak(r,w):
        r=np.array(r,float); n=newell(r)
        if n is None: return
        P,I=tri([r],n)
        if len(I): faces.append((bi,w,n,P,I))
    for a_,b_ in zip(p,np.roll(p,-1,0)): vlak([[a_[0],a_[1],z0],[b_[0],b_[1],z0],b_,a_],True)
    for r in dak or [p]:
        r=np.array(r,float); vlak(r if newell(r)[2]>0 else r[::-1],False)
    if z0>0: vlak(np.c_[p[::-1,:2],np.full(len(p),z0)],False)
    nummers.setdefault(naam,dict(nr=bi,jaar=2014,x=round(float(p[:,0].mean()),1),y=round(float(p[:,1].mean()),1),goot=round(goot,2),hoog=round(float(p[:,2].max()),2))); blds.append((2014,goot,SOORT[s],s))
for naam,s,rand,h,*z0 in gouweplein.BLOKKEN: blok(naam,s,[(x,y,h) for x,y in rand],None,*z0)
for naam,s,rand,dak in gouweplein.VORMEN: blok(naam,s,rand,dak)
# gebouwen die jonger zijn dan de 3DBAG: omtrek uit de BAG, hoogte gemeten in de open luchtfoto's van 2026; achteraan, zodat geen enkel nummer verschuift
for g in json.loads((HIER/'nieuwbouw.json').read_text()):
    bi=len(blds); tot=0
    for d in g['delen']:
        p=[tuple(q) for q in d['rand']]; h=d['h']; tot=max(tot,h)
        for a_,b_ in zip(p,p[1:]+p[:1]):
            r=np.array([[*a_,0],[*b_,0],[*b_,h],[*a_,h]],float); n=newell(r)
            if n is not None: P,I=tri([r],n); faces.append((bi,True,n,P,I))
        r=np.array([[*q,h] for q in p],float); n=newell(r); P,I=tri([r],n); faces.append((bi,False,n,P,I))
    m=np.array(g['delen'][0]['rand']).mean(0); assert g['naam'] not in nummers; nummers[g['naam']]=dict(nr=bi,jaar=g['jaar'],x=round(float(m[0]),1),y=round(float(m[1]),1),goot=tot,hoog=tot); blds.append((g['jaar'],max(2,tot),SOORT[g['soort']],g['soort']))
(S/'city/ids.json').write_text(json.dumps(ids))
H=np.zeros((N,N),np.float32)
def rast(H,T):
    p=(T[:,:2]-[X0,Y0])*PX-.5; a,b,c=p; dd=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(dd)<1e-9: return
    lo=np.maximum(np.floor(p.min(0)).astype(int),0); hi=np.minimum(np.ceil(p.max(0)).astype(int)+1,N)
    if (hi<=lo).any(): return
    y,x=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]; u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/dd; v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/dd
    m=(u>=-.02)&(v>=-.02)&(u+v<=1.02); z=T[0,2]+u*(T[1,2]-T[0,2])+v*(T[2,2]-T[0,2]); s=H[lo[1]:hi[1],lo[0]:hi[0]]; s[m]=np.maximum(s[m],z[m])
for bi,w,n,P,I in faces:
    if not w:
        for t in I: rast(H,P[t])
# de toren van de Brugkerk en die van het raadhuis steken ver boven het dakmodel uit: neem daar de gemeten hoogte
for x,y,r in ((97,218,10),(152,80,7)):
    j,i=np.mgrid[0:N,0:N][:, int((y-r-Y0)*PX):int((y+r-Y0)*PX), max(0,int((x-r-X0)*PX)):int((x+r-X0)*PX)]; z=np.nan_to_num(Sm[j,i]-Tv[j,i],nan=0); z=np.where(z>11,z,0); H[j,i]=np.maximum(H[j,i],z)
keep=[]
for f in faces: # muren tussen twee huizen vervallen
    bi,w,n,P,I=f
    if w and len(P)>2:
        o=n[:2]/max(np.hypot(n[0],n[1]),1e-6); k=np.linspace(0,1,9)[:,None]; Pn=np.roll(P,-1,0); s=(P[:,None]*(1-k)+Pn[:,None]*k).reshape(-1,3); s=s*.9+P.mean(0)*.1
        if (op(H,s[:,0]+o[0]*.9,s[:,1]+o[1]*.9)>s[:,2]-.15).all(): continue
    keep.append(f)
print('panden',len(blds),'weggelaten schuren',schuren,'vlakken',len(keep),'driehoeken',sum(len(f[4]) for f in keep),{k:sum(b[3]==k for b in blds) for k in SOORT})
b=bytearray(struct.pack('<4sIII',b'WADD',len(blds),len(keep),0))
for y,e,k,_ in blds: b+=struct.pack('<HHH',y,int(e*Q),k)
hd=bytearray();vs=bytearray();ix=bytearray()
for bi,w,n,P,I in keep:
    hd+=struct.pack('<HBBHH',bi,int(w),0,len(P),len(I)); vs+=np.round(P*Q).clip(-32767,32767).astype('<i2').tobytes(); ix+=I.astype('<u2' if len(P)>255 else 'u1').tobytes()
pak('stad',bytes(b+hd+vs+ix)); (S/'city/nummers.json').write_text(json.dumps(nummers,indent=1)); (O/'nummers.json').write_text(json.dumps({n:v['nr'] for n,v in nummers.items()},separators=(',',':')))

# ---- de hellingen rond de hefbrug, als hoogtekaart
hel=json.loads((HIER.parents[1]/'src/waddinxveen/stad/data/hellingen.json').read_text()); dijk=np.zeros((N,N),np.float32)
def strook(L,h): # tussen twee doorsneden
    for a_,b_ in zip(L,L[1:]):
        for (i,ha),(j,hb) in zip(h,h[1:]):
            p=[np.array([*r[2*k:2*k+2],r[-1]*f]) for r,k,f in ((a_,i,ha),(a_,j,hb),(b_,j,hb),(b_,i,ha))]; rast(dijk,np.array([p[0],p[1],p[2]])); rast(dijk,np.array([p[0],p[2],p[3]]))
strook(hel['noordzuid'],((0,0),(1,1),(2,1),(3,0))); strook(hel['oost'],((0,1),(1,1))); strook(hel['west'],((0,1),(1,1)))

# ---- grondkaart: r water (.05 klinkers op de stoep, .10 fietspad), g groen, b rijweg (.35 grind, .72 klinkers, 1 asfalt)
HOOG=lambda r:np.hypot(np.mean([c[0] for c in r[0]])-OX-200,np.mean([c[1] for c in r[0]])-OY-169)<34 # de hefbrug ligt los boven het water en de kade
wegen=feats('wegdeel'); vf=lambda p:str(p.get('plus_fysiek_voorkomen')); asf=lambda p:vf(p) in('asfalt','cementbeton') or(p['fysiek_voorkomen']=='gesloten verharding'); half=lambda p:p['fysiek_voorkomen'] in('half verhard','onverhard')
los=lambda p,r:p['relatieve_hoogteligging']==1 and HOOG(r)
wp=[r for p,g in feats('waterdeel') if 'greppel' not in str(p['type']) for r in polys(g)]; dek=[r for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']!=-1 and p.get('type_overbruggingsdeel') in('dek',None) for r in polys(g)]; smal=lambda r:(lambda p:min(np.ptp(p@t) for t in [np.array([np.cos(w),np.sin(w)]) for w in np.linspace(0,np.pi,36,endpoint=False)]))(np.array(r[0])[:,:2])<4.4 # onder een smal bruggetje loopt het water gewoon door
kunst=layer([r for r in dek if not HOOG(r) and not smal(r)]); sebas=layer([r for r in dek if HOOG(r)])
wat=(layer(wp)-kunst).clip(0); gr=layer([r for p,g in feats('begroeidterreindeel') if p['relatieve_hoogteligging']==0 for r in polys(g)])
rijbaan=lambda p:'rijbaan' in p['functie'] or p['functie'] in('OV-baan','inrit','overweg'); neem=lambda f:layer([r for p,g in wegen if p['relatieve_hoogteligging'] in(0,1) and f(p) for r in polys(g) if not los(p,r)])
rb=neem(lambda p:rijbaan(p) and asf(p)); grind=neem(lambda p:p['functie']=='spoorbaan' or rijbaan(p) and half(p)); rk=neem(lambda p:rijbaan(p) and not asf(p) and not half(p) or p['functie']=='parkeervlak'); fp=neem(lambda p:p['functie']=='fietspad'); st=neem(lambda p:'voetpad' in p['functie'] or p['functie']=='voetgangersgebied')
stk=neem(lambda p:('voetpad' in p['functie'] or p['functie']=='voetgangersgebied') and (vf(p) in('gebakken klinkers','sierbestrating','None'))); terrein=feats('onbegroeidterreindeel'); erf=layer([r for p,g in terrein if p['fysiek_voorkomen'] in('erf','onverhard') for r in polys(g)]); hard=layer([r for p,g in terrein if p['fysiek_voorkomen'] not in('erf','onverhard') for r in polys(g)])
HAND=json.loads((HIER/'hand.json').read_text()); erfsteen=layer([[[(OX+x,OY+y) for x,y in p+p[:1]]] for p in HAND['klinkers']]); hard=np.maximum(hard,erfsteen)
rng=np.random.default_rng(7); vlek=nd.zoom(rng.random((172,172)),N/172,order=3)[:N,:N]; totmuur=nd.distance_transform_edt(H<1.5)/PX; achter=np.zeros((N,N),bool); i,j=px([262,736],[58,152]); achter[j[0]:j[1],i[0]:i[1]]=True # achter de zuidkant van de Brugweg
tuin=(erf>.5)&np.where(achter,totmuur>1.8+3.2*vlek,(vlek>.47)|(totmuur>=26)) # achtertuinen: gras, en verder tegels; erven ver van een huis zijn land
def tuinpad(x,y,op_,lang,k): # van het eind van een bruggetje naar het huis, of de tuin in
    l=[]
    for s in np.arange(-.6,lang,.5):
        u=x+.3*np.sin(s*.45+k)*min(1,max(0,s)/3)
        if s>1 and op(H,np.array([u-.6,u,u+.6]),np.full(3,y+op_*(s+.5))).max()>1.2: break
        l.append((u,y+op_*s))
    return [[(OX+u-.75,OY+v) for u,v in l]+[(OX+u+.75,OY+v) for u,v in l[::-1]]+[(OX+l[0][0]-.75,OY+l[0][1])]] if len(l)>4 else None
PADEN=[[],[]]
for r in dek:
    p=np.array(r[0])[:,:2]-[OX,OY]; a_,b_=p.mean(0)
    if not(262<a_<736 and 108<b_<146) or np.ptp(p[:,1])>14 or np.ptp(p[:,0])>4.6: continue
    k=int(a_*7+b_)
    for s in(1,-1): q=p[s*p[:,1]>(s*p[:,1]).max()-.9].mean(0); t_=tuinpad(q[0],q[1],s,19 if s>0 else 7+(k*5)%15,k); t_ and PADEN[k%2].append(t_)
paden=layer(PADEN[0]+PADEN[1]); hard=np.maximum(hard,layer(PADEN[0])); print('tuinpaden',len(PADEN[0])+len(PADEN[1]))
winkelhart=np.zeros((N,N),bool); i,j=px([-466,-268],[-262,-22]); winkelhart[j[0]:j[1],i[0]:i[1]]=True # op het parkeerdek ligt overal klinkerbestrating, behalve waar de kaart water of gras kent
gr=np.maximum(gr,tuin*1.)*(1-paden); gr=np.maximum(gr,wat); vol=np.maximum(np.maximum(np.maximum(rb,rk),grind),np.maximum(fp,st)); gr*=1-vol
leeg=(gr+wat+vol+erf+hard<.1)&(H<1)&(sebas<.5)&(nd.maximum_filter(dijk,size=5)<.05); gr=np.maximum(gr,(leeg&~winkelhart&(kunst<.3))*1.); gr=np.where((sebas>.5)&(wat<.5)&(vol<.5),0,gr) # onder de brug groeit niets
talud=layer([[[(OX+x,OY+y) for x,y in ((216.2,157.6),(221.2,153.8),(217.2,150.6),(216.3,146),(213.4,146),(214.6,152.6),(216.2,157.6))]]]); gr=np.maximum(gr,talud); vol*=1-talud; rk*=1-talud; rb*=1-talud; gr*=1-erfsteen # de helling achter het brugwachtershuisje is gras
gl=lambda a:np.clip((nd.gaussian_filter(a,1.)-.5)*1.6+.5,0,1); W,Gn,Rb,Rk,Gd=map(gl,(wat,gr,rb,rk,grind))
# soort bestrating naast de rijbaan: per vakje welk deel fietspad en welk deel klinker is. Onder gras en rijbaan loopt de soort van het dichtstbijzijnde pad door, zodat de rand strak blijft: die volgt dan uit groen of blauw
klnk=np.clip(np.maximum(stk,leeg&winkelhart)+hard,0,1)*(1-fp); overig=np.clip(1-np.maximum.reduce([wat,gr,rb,rk,grind]),0,1); mag=(overig>.6)|(fp>.6); dicht,bij=nd.distance_transform_edt(~mag,return_indices=True); deel=lambda a:np.where(mag,np.clip(a/np.maximum(overig,.6),0,1),np.where(dicht<4,a[bij[0],bij[1]]>.5,0)); R=nd.gaussian_filter(np.maximum(deel(klnk)*.05,deel(fp)*.10),.75)
for soort,rand_ in gouweplein.TUINEN: # de daktuinen: de grond onder de winkels is toch niet te zien, dus daar staat wat er bovenop ligt
    m=layer([[[(OX+x,OY+y) for x,y in rand_+rand_[:1]]]]); W=W*(1-m); Rb=Rb*(1-m); Rk=Rk*(1-m); Gn=Gn*(1-m)+m*(soort=='gras'); Gd=Gd*(1-m)+m*(soort=='grind'); R=R*(1-m)+m*.05*(soort=='klinker')
(O/'dektuin.json').write_text(json.dumps({'hoog':gouweplein.DEK,'vlak':[b[2] for b in gouweplein.BLOKKEN if b[3]==gouweplein.DEK]},separators=(',',':')))
GROEN=json.loads((HIER/'bakgroen.json').read_text()) # met de hand overgenomen van de luchtfoto: straatbeeld.txt
def leg(m,soort): # een stuk grond met een eigen soort, over de kaart heen; water blijft water
    global Rb,Rk,Gn,Gd,R
    m=m*(W<.5)
    if soort=='plein': m,soort=m*np.clip(1-2*Gn,0,1),'straatklinkers'
    Rb=Rb*(1-m)+m*(soort=='asfalt'); Rk=Rk*(1-m)+m*(soort=='straatklinkers'); Gn=Gn*(1-m)+m*(soort=='gras'); Gd=Gd*(1-m)+m*(soort=='grind'); R=R*(1-m)+m*.05*(soort=='klinkers')
# de tuinen rond de Oranjelaan en de Nesse: wat er volgens de luchtfoto ligt (tuinkaart.py)
_t4=((np.arange(N)+.5)/PX*4).astype(int); _t4=np.asarray(Image.open(HIER/'tuingrond.png'))[::-1][np.ix_(_t4,_t4)]; _mee=np.zeros((N,N)); i,j=px([-70,215],[185,450]); _mee[j[0]:j[1],i[0]:i[1]]=1; _mee*=(erf>.5)
for soort,nrs in(('tegels',(3,)),('klinkers',(2,)),('grind',(4,)),('gras',(1,5))): leg(np.clip((nd.gaussian_filter(np.isin(_t4,nrs)*_mee,.8)-.5)*2.2+.5,0,1),soort)
for soort,p in GROEN['grond']: leg(layer([[[(OX+x,OY+y) for x,y in p+p[:1]]]]),soort)
r8=np.dstack([np.where((W>.02)|(Gd>.5),np.round(W*20)/20,np.round(R*127.5)/127.5),np.round(np.maximum(Gn,(W>.02)*1.)*20)/20,np.round(np.maximum(np.maximum(Rb,Rk*.72),Gd*.35)*20)/20]); grof=ver>260; r8[grof]=np.round(r8[grof]*10)/10 # ver van de routes hoeft het minder precies
Image.fromarray(np.round(r8*255).astype(np.uint8)).save(O/'grond.webp',lossless=True,quality=100,method=6); print('grond.webp',(O/'grond.webp').stat().st_size)

# ---- oevers, met het water altijd rechts van de looprichting: een muur waar straat of stoep aan het water ligt, en anders een grazige kant
def dun(p,e=.4):
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; l=np.hypot(bx-ax,by-ay); q=np.array(p[1:-1]); d=np.abs((bx-ax)*(ay-q[:,1])-(ax-q[:,0])*(by-ay))/l if l>.01 else np.hypot(q[:,0]-ax,q[:,1]-ay); i=int(np.argmax(d))
    return [p[0],p[-1]] if d[i]<e else dun(p[:i+2],e)[:-1]+dun(p[i+1:],e)
muur,kant=[],[]; rand=X0+SIZE; stevig=nd.maximum_filter(np.maximum(vol*(grind<.5),hard),size=5)>.5
sys.setrecursionlimit(9000)
for r in wp:
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        if not((abs(p[:,0])<rand+5)&(abs(p[:,1])<rand+5)).any(): continue
        kant_=1 if (p[:-1,0]*p[1:,1]-p[1:,0]*p[:-1,1]).sum()<0 else -1 # een ring met de klok mee heeft het water rechts
        q=p if kant_*(1 if ring is r[0] else -1)>0 else p[::-1]; m=(q[:-1]+q[1:])/2; d=np.diff(q,axis=0); l=np.maximum(np.hypot(*d.T),1e-6); n=np.c_[-d[:,1],d[:,0]]/l[:,None] # links is de wal
        buiten=(abs(m).max(1)>rand)|(op(wat,*(m+n*.8).T)>.5)|(op(kunst,*m.T)>.6); vlakbij=op(ver,*m.T); s=np.where(buiten|(vlakbij>380),-1,np.where(op(stevig,*(m+n*.9).T),1,0)) # -1: grens tussen twee stukken water, onder een brug, of te ver weg om te zien
        k=0
        while k<len(s):
            e=k
            while e+1<len(s) and s[e+1]==s[k]: e+=1
            if s[k]>=0:
                v=float(vlakbij[k:e+1].min()); L=dun([tuple(x) for x in q[k:e+2]],.1 if v<50 else .25 if v<150 else .6)
                for a_,b_ in zip(L,L[1:]):
                    if np.hypot(b_[0]-a_[0],b_[1]-a_[1])>.12: (muur if s[k] else kant).append((*a_,*b_))
            k=e+1
q_=np.round(np.array(muur+kant)*Q).astype('<i2'); pak('kade',np.array([len(muur),0,0,0],'<i2').tobytes()+q_.tobytes()); print('oever: muur',len(muur),'gras',len(kant),'km',round(sum(np.hypot(c-a,d-b) for a,b,c,d in muur+kant)/1000,1))
pak('leuning',b'')

# ---- het spoor: de lijn komt uit spoorlijn.ts, met dezelfde helling
_t=(Path(__file__).resolve().parents[2]/'src/waddinxveen/stad/spoorlijn.ts').read_text(); _l={n:np.array(json.loads(re.search(rf'const {n}: P\[\] = (\[\[.*?\]\]);',_t).group(1))) for n in('NOORD','WEST','OOST','ZUID')}
_y=Y0+(np.arange(N)+.5)/PX; _x=[np.interp(_y,q[::-1,1],q[::-1,0]) for q in(np.vstack([_l['NOORD'],_l[k],_l['ZUID']]) for k in('WEST','OOST'))]; _h=np.clip((_y+36)/-226,0,1); _h=5.2*_h*_h*(3-2*_h); _ii=X0+(np.arange(N)+.5)/PX

# ---- bruggetjes: van elk dek de kleinst passende rechthoek (x, y, hoek, lengte langs de overspanning, breedte)
brug=[]
for r in dek:
    if HOOG(r): continue
    p=np.array(r[0])[:,:2]-[OX,OY]; best=None
    if abs(p.mean(0)).max()>rand-6: continue
    mx,my=p.mean(0); mj=int((my-Y0)*PX)
    if _x[0][mj]-14<mx<_x[1][mj]+14: continue # een spoorbrug: die staat in spoor.ts
    for a_,b_ in zip(p[:-1],p[1:]):
        l=np.hypot(*(b_-a_))
        if l<.4: continue
        t=(b_-a_)/l; m=np.array([-t[1],t[0]]); u,v=p@t,p@m; o=np.ptp(u)*np.ptp(v)
        if best is None or o<best[0]-1e-6: best=(o,t,m,(u.min()+u.max())/2,(v.min()+v.max())/2,np.ptp(u),np.ptp(v))
    if best is None: continue
    o,t,m,u,v,L,B_=best; c=t*u+m*v
    # de overspanning is de richting waarin aan beide einden geen water ligt
    kop=lambda t,L:sum(op(wat,*(c+t*s*(L/2+.8)))>.5 for s in(1,-1))
    if kop(t,L)>kop(m,B_): t,m,L,B_=m,-t,B_,L
    if B_<.5 or L<1.2: continue
    brug.append((*np.round(c*Q),round(float(np.arctan2(t[1],t[0]))*400),round(L*Q),round(B_*Q)))
(O/'bruggetjes.json').write_text(json.dumps([[int(v) for v in b] for b in brug],separators=(',',':'))); print('bruggetjes',len(brug))

# ---- bomen: vrijwel allemaal uit de hoogtemeting, want de kaart kent er maar een paar
pandk=layer([r for p,g in feats('pand') for r in polys(g)])>.3; huisv=nd.distance_transform_edt((H<1.5)&~pandk)/PX; wegv=nd.distance_transform_edt(np.maximum(rb,rk)<.5)/PX; C=np.nan_to_num(Sm-Tv,nan=0).clip(0,34); C[huisv<1.1]=0; C[sebas>.1]=0; C[winkelhart]=0; C[dijk>.3]=0; Cg=nd.gaussian_filter(C,.55*PX); hoogst=nd.maximum_filter(C,size=int(3.2*PX)|1); tr=[]; vrij=np.ones((N,N),bool)
glad=nd.generic_gradient_magnitude(nd.gaussian_filter(C,.4*PX),nd.sobel)/8*PX; glad=nd.uniform_filter(glad,size=int(2.4*PX)|1) # een kroon is ruw; een dak dat niet op de kaart staat is vlak
def plant(x,y,r,s,h):
    tr.append((x,y,round(r*40)+1000*s,h)); q=int(max(r*1.02,1.2)*PX); i,j=px(x,y); vrij[max(0,j-q):j+q,max(0,i-q):i+q]=False
for x,y,r in ((124,386,5.4),(76,232,5),(35,438,4),(43,428,4),(45,445,3.6)): plant(x,y,r,1,15) # de rode beuken bij de school en de Brugkerk
for x,y,r,s in [*HAND['bomen'],*gouweplein.BOMEN,*GROEN['bomen']]: plant(x,y,r,s,9)
for x,y,r in [*GROEN['vrij'],*([x,y,1.4] for x,y in GROEN['kap'])]: i,j=px(x,y); q=max(1,round(r*PX)); vrij[j-q:j+q+1,i-q:i+q+1]=False
for x0,y0,x1,y1 in HAND['kaal']: i,j=px([x0,x1],[y0,y1]); vrij[j[0]:j[1],i[0]:i[1]]=False
# langs het spoor en op de spoordijk staan geen bomen
for j in range(N): vrij[j,(_ii>_x[0][j]-4.4-1.2*_h[j])&(_ii<_x[1][j]+4.4+1.2*_h[j])]=False
for p,g in feats('vegetatieobject_punt'):
    c=g['coordinates'][0] if g['type']=='MultiPoint' else g['coordinates']; x,y=c[0]-OX,c[1]-OY
    if max(abs(x),abs(y))>rand-2: continue
    i,j=px(x,y)
    if huisv[j,i]<.8 or wat[j,i]>.5 or sebas[j,i]>.1 or not vrij[j,i]: continue
    h=hoogst[j,i]; plant(x,y,min(max(1.15,(h-3)/2.3) if h>4 else 1.3,4.6,huisv[j,i]+.5),0,h)
nb=len(tr)
for wijd,laagst,maxi in ((7,9,1100),(5,4.6,2400),(3.4,1.5,760)):
    mx=(Cg==nd.maximum_filter(Cg,size=int(wijd*PX)|1))&(Cg>laagst)&vrij&(wat<.5)&((glad>.5)|(Cg<5)); jj,ii=np.nonzero(mx); k=np.argsort(ver[jj,ii]-3*Cg[jj,ii]); n0=len(tr)
    for j,i in zip(jj[k],ii[k]):
        if len(tr)-n0>=maxi: break
        v=ver[j,i]
        if not vrij[j,i] or v>(60 if laagst<2 else 170 if laagst<5 else 420) or v>300 and(i*7+j*13)%3==0: continue
        h=Cg[j,i]; x,y=X0+(i+.5)/PX,Y0+(j+.5)/PX
        if laagst<2:
            if wegv[j,i]<1.2 or gr[j,i]<.5: continue
            r,s=min(1.7,.45+h*.32),2 if (i*7+j*13)%5 else 4
        else: r,s=min((h-3.2)/2.15,5.2,huisv[j,i]+.4,wijd*.8),0
        if s==0 and r<1.05: continue
        plant(x,y,r,s,h)
print('bomen',len(tr),'uit de kaart',nb,'struiken',sum(t[2]>=2000 for t in tr)); pak('bomen',np.array([[round(x*Q),round(y*Q),c] for x,y,c,h in tr],'<i2').tobytes())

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
uit={}
for f in json.loads((S/'city/nwb.json').read_text())['features']:
    e=f['properties']; naam=(e.get('sttNaam') or '').strip(); g=f['geometry']
    if not naam or naam=='Fietspad': continue
    for l in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
        p=[(c[0]-OX,c[1]-OY) for c in l]
        if min(max(abs(x),abs(y)) for x,y in p)>rand-8: continue
        uit.setdefault(naam,[]).append([round(v*10) for q in dun(p) if abs(q[0])<1100 and abs(q[1])<1100 for v in q])
(O/'straten.json').write_text(json.dumps(dict(sorted(uit.items())),ensure_ascii=False,separators=(',',':'))); print(len(uit),'straten',(O/'straten.json').stat().st_size,'bytes')

# ---- schaduw van de zon bij het gouden uur, voor het lichtvolume
brugdek=np.where(sebas>.5,3.4,0).astype(np.float32); Hz=np.maximum(np.maximum(H,brugdek),dijk)
def bake(az,el):
    d=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); t=np.tan(np.radians(el)); Z=Hz.copy(); s=.5
    while s*t/PX<112 and s<N: Z=np.maximum(Z,nd.shift(Z,(-d[1]*s,-d[0]*s),order=1,cval=0)-s/PX*t); s*=2
    return Z
Image.fromarray((np.dstack([wat,gr,vol])*255).clip(0,255).astype(np.uint8)).save(S/'city/grond.png') # voor gevels.py: waar water is, groen, en straat of stoep
np.savez(S/'city/bake.npz',H=Hz,Z=bake(238,17),huis=H,wat=(wat*255).astype(np.uint8),gr=gr,weg=(vol*255).astype(np.uint8),sebas=sebas,kunst=kunst,C=C,tr=np.array(tr),huisv=huisv,dijk=dijk,ver=ver)
