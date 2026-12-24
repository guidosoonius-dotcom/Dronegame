"""Bakt de omgeving van het KPMG-gebouw in Amstelveen. Gebruik: bak.py WERKMAP UITMAP
Leest 3DBAG (city/t), BGT (city/bgt), NWB (city/nwb.json) en AHN (ahn/h.npz); schrijft stad, kade, bomen, dijk, wegen (.txt), grond.webp, straten.json en city/bake.npz.
Alles staat in meters ten opzichte van RD (120150, 478745). De straat is overal hoogte nul; alleen de A9 met zijn opritten ligt hoger."""
import json,glob,sys,struct,zlib,base64,numpy as np,mapbox_earcut as ec
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as nd
S,O=Path(sys.argv[1]),Path(sys.argv[2]); OX,OY=120150.0,478745.0
X0,Y0,SIZE,N=-396.0,-388.0,816.0,2048; PX=N/SIZE; Q=40
KPMG=('NL.IMBAG.Pand.0362100001053918','NL.IMBAG.Pand.0362100001096188') # met de hand gebouwd in src/amstelveen/stad/kpmg.ts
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
def feats(n):
    for g in sorted((S/'city/bgt').glob(f'{n}*.json')):
        for q in json.loads(g.read_text())['features']:
            if not q['properties'].get('eind_registratie'): yield q['properties'],q['geometry']
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
K=2
def layer(items,wijd=0):
    im=Image.new('L',(N*K,N*K),0); d=ImageDraw.Draw(im); f=lambda h:[((x-OX-X0)*PX*K,(y-OY-Y0)*PX*K) for x,y,*_ in h]
    for r in items:
        d.polygon(f(r[0]),fill=255)
        if wijd: d.line(f(r[0]),fill=255,width=int(wijd*PX*K))
        for h in r[1:]: d.polygon(f(h),fill=0)
    return np.asarray(im.resize((N,N),Image.BOX)).astype(np.float32)/255

# ---- hoogte: DTM op het raster van de kaart (rij 0 = zuid), de snelweg als dijk boven het vlakke land
a=np.load(S/'ahn/h.npz'); xs=X0+(np.arange(N)+.5)/PX; ys=Y0+(np.arange(N)+.5)/PX
def ahn(A):
    i=np.clip(((xs+OX-119740)*2).astype(int),0,1719); j=np.clip(((479200-(ys+OY))*2).astype(int),0,1719); return A[j][:,i].astype(np.float32)
T,Sm=ahn(a['t']),ahn(a['s'])
gat=np.isnan(T); ij=nd.distance_transform_edt(gat,return_distances=False,return_indices=True); Tv=T[ij[0],ij[1]] # gaten vullen met de dichtstbijzijnde grond
wegen=list(feats('wegdeel_schoon')); hoogweg=layer([r for p,g in wegen if p['functie']=='rijbaan autosnelweg' for r in polys(g)],10)
brug=layer([r for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']==1 for r in polys(g)]); bl,n=nd.label(brug>.5); brug*=np.isin(bl,1+np.argmax(nd.sum(brug,bl,range(1,n+1)))) # alleen het grote viaduct
kunst=layer([r for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']==0 for r in polys(g)])
BASIS=-2.1 # NAP-hoogte van de straat bij het gebouw: dat is in het spel nul
hart=nd.binary_dilation(hoogweg>.2,iterations=int(24*PX)); D=np.where(hart&(brug<.3),Tv-BASIS,0); D=nd.gaussian_filter(D,.8*PX)
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); D=D.clip(0)*st(.7,2.2,D)
lab,n=nd.label(D>.4); D[~np.isin(lab,1+np.flatnonzero(nd.sum(D>.4,lab,range(1,n+1))>2500*PX*PX))]=0; D[brug>.3]=0
dek=float(np.nanmedian(np.where(brug>.9,Sm,np.nan))-BASIS)
print('dijk: hoogste',D.max().round(2),'viaductdek',round(dek,2),'oppervlak',(D>.4).sum()/PX/PX,'m2; viaduct',brug.sum()/PX/PX)
np.savez(S/'city/hoogte.npz',D=D,brug=brug,T=Tv,S=Sm)
if len(sys.argv)>3: sys.exit()
px=lambda x,y:(np.clip(((np.asarray(x)-X0)*PX).astype(int),0,N-1),np.clip(((np.asarray(y)-Y0)*PX).astype(int),0,N-1))
def op(A,x,y): i,j=px(x,y); return A[j,i]

# ---- gebouwen
B={}
for f in sorted((S/'city/t').glob('*.json')):
    d=json.loads(f.read_text())
    if 'metadata' not in d: continue
    for q in d['features']: B[q['id']]=(q,d['metadata']['transform'])
faces=[]; blds=[]; hand=[]
SOORT=dict(rij=0,flat=1,kantoor=2,glas=3,zorg=4,hal=5,schuur=6,toren=7)
VAST={'0362100001053917':'glas'}
def soort(jaar,h,opp,x,y,lang,id):
    if id[-16:] in VAST: return VAST[id[-16:]]
    if opp<34 and h<4.2: return 'schuur'
    if -290<x<-70 and -285<y<-85: return 'zorg' # ziekenhuis
    if -470<x<-240 and 60<y<210 and opp>500: return 'hal' # sporthal en school
    if x<-300 and y<75 and jaar>=1985 and h>11: return 'toren'
    if y>215 and h>10 and opp>250: return 'flat'
    if opp>240 and h>9: return 'kantoor' if y<215 else 'flat'
    if opp>420: return 'zorg'
    return 'rij'
for id,(q,tr) in sorted(B.items()):
    V=np.array(q['vertices'],float)*tr['scale']+np.array(tr['translate'])-[OX,OY,0]; a=q['CityObjects'][id]['attributes']; V[:,2]-=a.get('b3_h_maaiveld') or 0
    m=V.mean(0)
    if not(X0-6<m[0]<X0+SIZE+6 and Y0-6<m[1]<Y0+SIZE+6): continue
    kp=id in KPMG; bi=len(blds); eigen=[]; dak=[]; opp=0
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
                    if not w: T3=P[I]; o=np.linalg.norm(np.cross(T3[:,1]-T3[:,0],T3[:,2]-T3[:,0]),axis=1).sum()/2; opp+=o; dak.append((P[:,2].min(),P[:,2].max(),o))
    if kp: hand+=eigen; continue
    if not dak: continue
    laag=np.array(dak); k=np.argsort(laag[:,0]); c=np.cumsum(laag[k,2]); goot=laag[k,0][np.searchsorted(c,c[-1]*.5)]; jaar=int(a.get('oorspronkelijkbouwjaar') or 1965)
    faces+=eigen; blds.append((jaar,max(2,min(60,goot)),SOORT[soort(jaar,laag[:,1].max(),opp,m[0],m[1],np.ptp(V[:,0]),id)],m[0],m[1],laag[:,1].max(),opp))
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
keep=[]
for f in faces: # muren tussen twee huizen vervallen
    bi,w,n,P,I=f
    if w and len(P)>2:
        o=n[:2]/max(np.hypot(n[0],n[1]),1e-6); k=np.linspace(0,1,9)[:,None]; Pn=np.roll(P,-1,0); s=(P[:,None]*(1-k)+Pn[:,None]*k).reshape(-1,3); s=s*.9+P.mean(0)*.1
        if (op(H,s[:,0]+o[0]*.9,s[:,1]+o[1]*.9)>s[:,2]-.15).all(): continue
    keep.append(f)
print('panden',len(blds),'vlakken',len(keep),'driehoeken',sum(len(f[4]) for f in keep),{k:sum(b[2]==v for b in blds) for k,v in SOORT.items()})
b=bytearray(struct.pack('<4sIII',b'AMST',len(blds),len(keep),0))
for y,e,k,*_ in blds: b+=struct.pack('<HHH',y,int(e*Q),k)
hd=bytearray();vs=bytearray();ix=bytearray()
for bi,w,n,P,I in keep:
    hd+=struct.pack('<HBBHH',bi,int(w),0,len(P),len(I)); vs+=np.round(P*Q).clip(-32767,32767).astype('<i2').tobytes(); ix+=I.astype('<u2' if len(P)>255 else 'u1').tobytes()
pak('stad',bytes(b+hd+vs+ix))

# ---- de dijk als raster van 4 meter, en het viaductdek
M=4; n=int(SIZE/M)+1; gx=X0+np.arange(n)*M; gy=Y0+np.arange(n)*M
idx=nd.distance_transform_edt(brug>.3,return_distances=False,return_indices=True); Dv=nd.gaussian_filter(D[idx[0],idx[1]],1.2*PX); rand=nd.distance_transform_edt(brug>.5)/PX
GX,GY=np.meshgrid(gx,gy); R=np.round(op(Dv,GX,GY)*20).clip(0,255).astype(np.uint8); mid=op(rand,GX+M/2,GY+M/2)>3.5
R[op(rand,GX,GY)>9]=0; pak('dijk',R.tobytes()+np.packbits(mid).tobytes())
jj,ii=np.nonzero(brug>.9); z=Sm[jj,ii]-BASIS; ok=np.isfinite(z)&(np.abs(z-dek)<.5); A=np.c_[ii[ok]/PX+X0,jj[ok]/PX+Y0,np.ones(ok.sum())]; vlak=np.linalg.lstsq(A,z[ok],rcond=None)[0]
hoek=max((r[0] for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']==1 for r in polys(g)),key=lambda r:np.ptp([c[0] for c in r])); print('viaduct',[(round(x-OX,1),round(y-OY,1),round(float(vlak@[x-OX,y-OY,1]),2)) for x,y,*_ in hoek])

# ---- grondkaart: r water (.05 fietspad), g groen, b rijweg (.72 klinkers)
laag=lambda p:p['relatieve_hoogteligging']==0; asf=lambda p:str(p.get('plus_fysiek_voorkomen')) in('asfalt','cementbeton') or p['fysiek_voorkomen']=='gesloten verharding'
wp=[r for p,g in feats('waterdeel') for r in polys(g)]; wat=(layer(wp)-kunst).clip(0); gr=layer([r for p,g in feats('begroeidterreindeel') for r in polys(g)])
rijbaan=lambda p:'rijbaan' in p['functie'] or p['functie'] in('OV-baan','inrit'); rb=layer([r for p,g in wegen if laag(p) and rijbaan(p) and asf(p) for r in polys(g)]); rk=layer([r for p,g in wegen if laag(p) and rijbaan(p) and not asf(p) for r in polys(g)])
fp=layer([r for p,g in wegen if laag(p) and p['functie']=='fietspad' for r in polys(g)]); kaal=layer([r for p,g in feats('onbegroeidterreindeel') if p['fysiek_voorkomen'] in('zand','onverhard') for r in polys(g)])
gr=np.maximum(gr,(D>.5)*(rb<.5)*1.); gr=np.maximum(gr,wat); gr*=1-np.maximum(np.maximum(rb,rk),fp); leeg=(gr+wat+rb+rk+fp+layer([r for p,g in wegen for r in polys(g)])+layer([r for p,g in feats('onbegroeidterreindeel') for r in polys(g)])<.1)&(H<1); gr=np.maximum(gr,leeg)
KP=layer([[[(x+OX,y+OY) for x,y in v]] for v in json.loads((Path(__file__).with_name('voorplein.json')).read_text())['groen']]) if Path(__file__).with_name('voorplein.json').exists() else gr*0
gl=lambda a:np.clip((nd.gaussian_filter(a,1.2)-.5)*1.6+.5,0,1); W,Gn,Rb,Rk,Fp=map(gl,(wat,np.maximum(gr,KP),rb,rk,fp))
r8=np.dstack([np.maximum(W,np.where((W<.02)&(Fp>.5),.05,0)),np.maximum(Gn,(W>.02)*1.),np.maximum(Rb,Rk*.72)]); r8=np.round(r8*20)/20
Image.fromarray(np.round(r8*255).astype(np.uint8)).save(O/'grond.webp',lossless=True,quality=100,method=6); print('grond.webp',(O/'grond.webp').stat().st_size)
quay=[]
for r in wp:
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        if not((p[:,0]>X0-5)&(p[:,0]<X0+SIZE+5)&(p[:,1]>Y0-5)&(p[:,1]<Y0+SIZE+5)).any(): continue
        kant=1 if (p[:-1,0]*p[1:,1]-p[1:,0]*p[:-1,1]).sum()>0 else -1 # zodat het water altijd links ligt
        for a_,c_ in zip(p[:-1],p[1:]) if kant*(1 if ring is r[0] else -1)>0 else zip(p[1:][::-1],p[:-1][::-1]):
            m=(a_+c_)/2; d=c_-a_; l=np.hypot(*d)
            if l<.05 or abs(m[0]-X0-SIZE/2)>SIZE/2 or abs(m[1]-Y0-SIZE/2)>SIZE/2: continue
            nl=np.array([-d[1],d[0]])/l*.8
            if op(wat,m[0]-nl[0],m[1]-nl[1])>.5 or op(kunst,m[0],m[1])>.6: continue # grens tussen twee stukken water, of onder een brug
            quay+=[*a_,*c_]
pak('kade',np.round(np.array(quay)*Q).astype('<i2').tobytes()); print('oever',len(quay)//4)

# ---- bomen en struiken uit het verschil tussen boven- en onderkant van de hoogtemeting
huisv=nd.distance_transform_edt(np.maximum(H,0)<1.2)/PX; wegv=nd.distance_transform_edt(np.maximum(rb,rk)<.5)/PX; C=np.nan_to_num(Sm-Tv,nan=0).clip(0,40)
C[huisv<1.2]=0; C[brug>.1]=0; C[wat>.5]*=.0; C=nd.gaussian_filter(C,.55*PX); tr=[]; vrij=np.ones((N,N),bool)
for wijd,laagst,maxi in ((7,9,700),(5,4.6,520),(3.4,1.5,330)):
    mx=(C==nd.maximum_filter(C,size=int(wijd*PX)|1))&(C>laagst)&vrij; jj,ii=np.nonzero(mx); k=np.argsort(-C[jj,ii]); n0=len(tr)
    for j,i in zip(jj[k],ii[k]):
        if len(tr)-n0>=maxi: break
        h=C[j,i]; x,y=X0+(i+.5)/PX,Y0+(j+.5)/PX
        if laagst<2: 
            if D[j,i]>.5 or wegv[j,i]<1.2: continue
            r,s=min(1.7,.45+h*.32),2 if (i*7+j*13)%5 else 4
        else: r,s=min((h-3.2)/2.15,5.4,huisv[j,i]+.4,wijd*.8),0
        if s==0 and r<1.05: continue
        tr.append((x,y,round(r*40)+1000*s,h)); q=int(max(r*1.1,1.2)*PX); vrij[max(0,j-q):j+q,max(0,i-q):i+q]=False
print('bomen',len(tr),'waarvan struik',sum(t[2]>=1000 for t in tr)); pak('bomen',np.array([[round(x*Q),round(y*Q),c] for x,y,c,h in tr],'<i2').tobytes())

# ---- strepen op de weg: evenwijdig aan de rand van elke rijbaan, en parkeervakken
def strepen():
    uit=[]; bezet=np.zeros((N,N),bool); hoofd=lambda p:p['functie'] in('rijbaan autosnelweg','rijbaan regionale weg')
    for niveau in (0,1):
        W=layer([r for p,g in wegen if hoofd(p) and p['relatieve_hoogteligging']==niveau for r in polys(g)]+([r for p,g in wegen if p['functie']=='rijbaan lokale weg' and laag(p) and asf(p) for r in polys(g)] if niveau==0 else []))>.5; E=nd.distance_transform_edt(W)/PX
        for p,g in wegen:
            if not hoofd(p) or p['relatieve_hoogteligging']!=niveau: continue
            snel=p['functie']=='rijbaan autosnelweg'
            for r in polys(g):
                q=np.array(r[0])[:,:2]-[OX,OY]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; s=np.arange(0,d[-1],1.); c=np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
                if len(c)<12: continue
                t=np.roll(c,-2,0)-np.roll(c,2,0); l=np.hypot(*t.T); t/=np.maximum(l,1e-6)[:,None]; kr=np.abs(np.cross(np.roll(t,-3,0),np.roll(t,3,0))) if False else np.abs(np.roll(t,-3,0)[:,0]*np.roll(t,3,0)[:,1]-np.roll(t,-3,0)[:,1]*np.roll(t,3,0)[:,0])
                kant=1 if (q[:-1,0]*q[1:,1]-q[1:,0]*q[:-1,1]).sum()>0 else -1; nrm=np.c_[-t[:,1],t[:,0]]*kant
                in_=lambda k:c+nrm*k
                rd=(np.abs(op(E,*in_(1.).T)-1)<.45)&(kr<.30)&(l>3.2) # hier is de rand van dit stuk ook de rand van de weg
                br=np.zeros(len(c)); leef=rd.copy()
                for k in np.arange(1,34,.5): leef&=op(W,*in_(k).T); br[leef]=k
                br=nd.median_filter(br,31,mode='wrap'); goed=rd&(br>4.6)&(br<(33 if snel else 24)); banen=np.maximum(1,np.round(br/(3.6 if snel else 3.35))); w=br/banen
                for baan in range(0,6):
                    aan=goed&(baan*2<=banen) if baan else goed; plek=in_(np.where(baan,w*baan,.32)[:,None]) if baan else in_(.32)
                    dd=np.abs(op(E,*plek.T)-(w*baan if baan else .32)); aan&=dd<.55; f=(s%12<3) if snel else (s%6<3); aan&=f if baan else True
                    aan&=~op(bezet,*plek.T); j=np.flatnonzero(aan); 
                    if not len(j): continue
                    for stuk in np.split(j,np.flatnonzero(np.diff(j)>1)+1):
                        for u in range(0,len(stuk)-1,8):
                            v=stuk[u:u+9]; 
                            if len(v)<3: continue
                            A_,B_=plek[v[0]],plek[v[-1]]
                            if max(abs(A_-[X0+SIZE/2,Y0+SIZE/2]).max(),abs(B_-[X0+SIZE/2,Y0+SIZE/2]).max())>SIZE/2-1: continue
                            uit.append((*A_,*B_,niveau)); 
                    for x,y in plek[j]: i_,j_=px(x,y); bezet[max(0,j_-2):j_+3,max(0,i_-2):i_+3]=True
    return uit
st_=strepen(); print('strepen',len(st_)); hoogte=lambda x,y,v:float(vlak@[x,y,1]) if v or op(brug,x,y)>.5 and False else float(op(Dv,x,y)) if op(D,x,y)>.05 else 0
pak('strepen',np.round(np.array([[a_*Q,b_*Q,c_*Q,d_*Q,hoogte(a_,b_,v)*Q,hoogte(c_,d_,v)*Q] for a_,b_,c_,d_,v in st_])).astype('<i2').tobytes())
park=[]; vakmask=layer([r for p,g in wegen if p['functie']=='parkeervlak' for r in polys(g)]); auto=nd.gaussian_filter(np.nan_to_num(Sm-Tv,nan=0),.5*PX)
for p,g in wegen:
    if p['functie']!='parkeervlak' or not laag(p): continue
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
        rijen=[] 
        if B_<3.4: n_=int(L/5.7); rijen=[(u0+(i+.5)*L/n_,v0+B_/2,0) for i in range(n_)] if n_ else []
        else:
            k_=max(1,round(B_/5.2)) if B_<12 else 0; n_=int(L/2.5); rijen=[(u0+(i+.5)*L/n_,v0+(j+.5)*B_/k_,1) for j in range(k_) for i in range(n_)] if n_ and k_ else []
        for u,v,dw in rijen:
            x,y=t*u+m*v
            if op(vakmask,x,y)<.6 or huisv[px(x,y)[1],px(x,y)[0]]<1 or max(abs(x-X0-SIZE/2),abs(y-Y0-SIZE/2))>SIZE/2-4: continue
            d=m if dw else t; park.append((x,y,np.degrees(np.arctan2(d[1],d[0])),op(auto,x,y)>.75))
print('parkeerplekken',len(park),'bezet',sum(p[3] for p in park)); pak('parkeer',np.array([[round(x*Q),round(y*Q),round(h),int(b_)] for x,y,h,b_ in park],'<i2').tobytes())

# ---- straatnamen
def dun(p,e=.4):
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; l=np.hypot(bx-ax,by-ay) or 1; d=[abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/l for x,y in p[1:-1]]; i=int(np.argmax(d))
    return [p[0],p[-1]] if d[i]<e else dun(p[:i+2],e)[:-1]+dun(p[i+1:],e)
uit={}; rit={}
for f in json.loads((S/'city/nwb.json').read_text())['features']:
    e=f['properties']; naam=(e.get('sttNaam') or '').strip(); g=f['geometry']; snel=e.get('wegnummer')=='009'
    for l in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
        p=[(c[0]-OX,c[1]-OY) for c in l]
        if snel or e.get('wegnummer')=='N522' or e['bstCode'] in('RB','HR','BUS'): rit.setdefault(f"{'A9' if snel else naam}|{e['bstCode']}|{e['rijrichtng']}",[]).append([[round(v,1) for v in q] for q in dun(p,.25) ])
        if not naam or naam=='Fietspad' or (snel and e['bstCode']!='HR') or e['bstCode'] in('BUS','PST','PC','DST'): continue
        if min(np.hypot(*q) for q in p)>430: continue
        uit.setdefault('A9' if snel else naam,[]).append([round(v*10) for q in dun(p) if abs(q[0])<700 and abs(q[1])<700 for v in q])
(O/'straten.json').write_text(json.dumps(dict(sorted(uit.items())),ensure_ascii=False,separators=(',',':'))); (S/'city/ritten.json').write_text(json.dumps(rit,ensure_ascii=False)); print(len(uit),'straten')

# ---- schaduw van de zon bij het gouden uur, voor het lichtvolume
Hz=np.maximum(np.maximum(H,Dv*(brug<.3)),(brug>.5)*dek)
def bake(az,el):
    d=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); t=np.tan(np.radians(el)); Z=Hz.copy(); s=.5
    while s*t/PX<62 and s<N: Z=np.maximum(Z,nd.shift(Z,(-d[1]*s,-d[0]*s),order=1,cval=0)-s/PX*t); s*=2
    return Z
np.savez(S/'city/bake.npz',H=Hz,Z=bake(238,17),huis=H,wat=wat,gr=gr,D=D,brug=brug,C=C,tr=np.array(tr),park=np.array(park,float),st=np.array(st_))
