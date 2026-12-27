"""Bakes the city for the test flight: faces (stad.txt) and two maps (licht.png, grond.png in the work folder)."""
import json,glob,sys,struct,zlib,base64,numpy as np,mapbox_earcut as ec
from PIL import Image,ImageDraw
from scipy import ndimage as nd
S,O=sys.argv[1:3]; OX,OY=108500.0,447230.0
X0,Y0,SIZE,N=-396.0,-490.0,1020.0,2560; PX=N/SIZE; Q=40 # even fijn als de eerste kaart (816 m over 2048 punten), met een rand van 102 m eromheen en 204 m erbij in het oosten
MAAIVELD={'0513100011123008':-.30,'0513100011121549':-.20, # de Chocoladefabriek en haar buurpand: achter ligt de grond een meter lager dan aan het plein, en het spel heeft vlakke grond
  '0513100011118539':-.16,'0513100011123464':-.28,'0513100011123103':-.37,'0513100011123108':-.30,'0513100011123093':-.37,'0513100011118152':1.5} # deze staan in de 3DBAG op een maaiveld dat meters lager ligt dan de straat ervoor, en werden daardoor een verdieping te hoog
RAND=[X0+16,-1e4,X0+SIZE-14,1e4] # panden met hun midden buiten deze strook tellen niet mee
B={} # eerst het centrum (t), dan het stuk in het oosten (t2): zo houden alle panden hun nummer
for deel in ('t','t2'):
    nieuw={}
    for f in glob.glob(f'{S}/city/{deel}/*.json'):
        d=json.load(open(f)); tr=d['metadata']['transform']
        for q in d['features']:
            if q['id'] not in B: nieuw[q['id']]=(q,tr)
    B.update(sorted(nieuw.items()))
def pak(name,data):
    # deflated and written as text, so every host serves it as a plain file
    z=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(z.compress(data)+z.flush()); open(f'{O}/{name}.txt','wb').write(t); print(name,len(data),'->',len(t))
def newell(p):
    q=np.roll(p,-1,0); n=np.array([((p[:,1]-q[:,1])*(p[:,2]+q[:,2])).sum(),((p[:,2]-q[:,2])*(p[:,0]+q[:,0])).sum(),((p[:,0]-q[:,0])*(p[:,1]+q[:,1])).sum()])
    l=np.linalg.norm(n); return n/l if l>1e-9 else None
def tri(rings,n):
    a=np.argmax(abs(n)); k=[i for i in range(3) if i!=a]; P=np.vstack(rings)
    I=ec.triangulate_float64(P[:,k],np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1,3)
    T=P[I]; m=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])@n; I[m<0]=I[m<0][:,::-1]; return P,I
faces=[];blds=[]
def stadhuis(bi):
    """Eenvoudige vorm van het Stadhuis voor het licht, met dezelfde maten als src/stad/stadhuis.ts: romp, topgevels, toren, dwarskappen, bordes en schavot."""
    o=np.array([39.37,2.41]); ax=np.array([13.,40.]); ax/=np.hypot(*ax); sx=np.array([ax[1],-ax[0]]) # ax = noord, sx = oost
    W,L,E,R=5.95,33.7,12.8,21.7; w3=lambda x,y,z:np.array([*(o+sx*x+ax*y),z])
    def face(pts,wall):
        P=np.array([w3(*p) for p in pts]); n=newell(P); P,I=tri([P],n); faces.append((bi,wall,n,P,I))
    def box(x0,x1,y0,y1,z0,z1,top=True):
        face([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],True); face([(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)],True)
        face([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],True); face([(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)],True)
        if top: face([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],False)
    def ring(cx,cy,r0,r1,z0,z1,n,wall):
        a=[(np.cos(2*np.pi*(i+.5)/n),np.sin(2*np.pi*(i+.5)/n)) for i in range(n+1)]
        for p,q in zip(a,a[1:]):
            b=[(cx+p[0]*r0,cy+p[1]*r0,z0),(cx+q[0]*r0,cy+q[1]*r0,z0)]
            face(b+([(cx+q[0]*r1,cy+q[1]*r1,z1),(cx+p[0]*r1,cy+p[1]*r1,z1)] if r1>.03 else [(cx,cy,z1)]),wall)
    box(-W,W,0,L,0,E) # romp met zadeldak
    face([(W,.3,E),(W,L-.3,E),(0,L-.3,R),(0,.3,R)],False); face([(-W,L-.3,E),(-W,.3,E),(0,.3,R),(0,L-.3,R)],False)
    z=E
    for x,t in ((W,16.2),(5.2,17.9),(3.9,19.7),(2.7,21.4)): box(-x,x,0,.7,z,t); z=t
    z=E
    for x,t in ((6.,13.6),(5.3,14.9),(4.6,16.15),(3.9,17.4),(3.2,18.6),(2.5,19.9),(1.85,21.1),(1.15,22.3),(.6,23.6),(.4,26.4)): box(-x,x,L-.7,L,z,t); z=t
    box(-1.75,1.75,0,2.2,16,26.2); ring(0,.6,1.1,.0,26.2,36.3,8,False); box(-1.2,1.1,15,18,19,24.5)
    for s in (-1,1):
        box(min(s*3.4,s*W),max(s*3.4,s*W),15.6,18.2,E,15.9)
        for i in range(6): a,b=1.5+i*.69,2.19+i*.69; box(min(s*a,s*b),max(s*a,s*b),-3.3,-1.2,0,2.45*(1-(i+.5)/6))
    box(-1.5,1.5,-3.3,0,0,2.45); box(-4.6,4.6,L,L+5.6,0,3.9)
    return E
for id,(q,tr) in B.items():
    V=np.array(q['vertices'],float)*tr['scale']+np.array(tr['translate'])-[OX,OY,0]
    if not RAND[0]<V[:,0].mean()<RAND[2]: continue
    a=q['CityObjects'][id]['attributes']; V[:,2]-=MAAIVELD.get(id[-16:],a.get('b3_h_maaiveld') or 0); bi=len(blds); roofz=[]
    if id[-16:] in MAAIVELD: V[:,2]=np.maximum(V[:,2],0)
    hand=id.endswith('0011122752')
    for co in [] if hand else q['CityObjects'].values():
        for g in co.get('geometry',[]):
            if str(g['lod'])!='2.2': continue
            sol=g['type']=='Solid'
            for sh,va in zip(g['boundaries'] if sol else [g['boundaries']], g['semantics']['values'] if sol else [g['semantics']['values']]):
                for f,v in zip(sh,va):
                    ty=g['semantics']['surfaces'][v]['type']
                    if ty=='GroundSurface': continue
                    r=[V[x] for x in f if len(x)>2]
                    if not r: continue
                    n=newell(r[0])
                    if n is None: continue
                    P,I=tri(r,n)
                    if len(I)==0: continue
                    w=ty=='WallSurface'; faces.append((bi,w,n,P,I))
                    if not w: roofz.append(P[:,2].min())
    e=stadhuis(bi) if hand else np.median(roofz) if roofz else 3; blds.append((a.get('oorspronkelijkbouwjaar') or 1950,max(2,min(60,e)),1 if id.endswith('0011121085') else 2 if id.endswith('0011122752') else 0))
print('faces',len(faces),'tris',sum(len(f[4]) for f in faces))
# height map from the roofs
H=np.zeros((N,N),np.float32)
def rast(T):
    p=(T[:,:2]-[X0,Y0])*PX-.5; a,b,c=p; D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(D)<1e-9: return
    lo=np.maximum(np.floor(p.min(0)).astype(int),0); hi=np.minimum(np.ceil(p.max(0)).astype(int)+1,N)
    if (hi<=lo).any(): return
    y,x=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]
    u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D; v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D
    m=(u>=-.02)&(v>=-.02)&(u+v<=1.02); z=T[0,2]+u*(T[1,2]-T[0,2])+v*(T[2,2]-T[0,2])
    s=H[lo[1]:hi[1],lo[0]:hi[0]]; s[m]=np.maximum(s[m],z[m])
for bi,w,n,P,I in faces:
    if not w:
        for t in I: rast(P[t])
# party walls: hidden when the neighbour is higher everywhere just outside the wall
def Hat(x,y):
    i=np.clip(((x-X0)*PX).astype(int),0,N-1); j=np.clip(((y-Y0)*PX).astype(int),0,N-1); return H[j,i]
keep=[]
for f in faces:
    bi,w,n,P,I=f
    if w and len(P)>2:
        h=np.hypot(n[0],n[1]); o=n[:2]/max(h,1e-6)
        k=np.linspace(0,1,9)[:,None]; Pn=np.roll(P,-1,0); s=(P[:,None]*(1-k)+Pn[:,None]*k).reshape(-1,3); s=s*.9+P.mean(0)*.1
        if (Hat(s[:,0]+o[0]*.9,s[:,1]+o[1]*.9)>s[:,2]-.15).all(): continue
    keep.append(f)
nt=sum(len(f[4]) for f in keep); print('kept faces',len(keep),'tris',nt,'verts',sum(len(f[3]) for f in keep))
# binary: header, buildings, then faces
b=bytearray(struct.pack('<4sIII',b'GOUD',len(blds),len(keep),0))
for y,e,k in blds: b+=struct.pack('<HHH',int(y),int(e*Q),k)
hd=bytearray();vs=bytearray();ix=bytearray()
for bi,w,n,P,I in keep:
    hd+=struct.pack('<HBBHH',bi,int(w),0,len(P),len(I)); vs+=np.round(P*Q).astype('<i2').tobytes(); ix+=I.astype('<u2' if len(P)>255 else 'u1').tobytes()
pak('stad',bytes(b+hd+vs+ix))
# ground mask
def feats(n):
    gezien=set()
    for g in sorted(glob.glob(f'{S}/city/bgt/{n}_*.json'))+sorted(glob.glob(f'{S}/city/bgt2/{n}_*.json')):
        for q in json.load(open(g))['features']:
            p=q['properties']
            if not p.get('eind_registratie') and p['lokaal_id'] not in gezien: gezien.add(p['lokaal_id']); yield p,q['geometry']
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
K=2
def layer(items):
    im=Image.new('L',(N*K,N*K),0); d=ImageDraw.Draw(im)
    for r in items: d.polygon([((x-OX-X0)*PX*K,(y-OY-Y0)*PX*K) for x,y,*_ in r[0]],fill=255); [d.polygon([((x-OX-X0)*PX*K,(y-OY-Y0)*PX*K) for x,y,*_ in h],fill=0) for h in r[1:]]
    return np.asarray(im.resize((N,N),Image.BOX)).astype(int)
wp=[r for p,g in feats('waterdeel') if 'sloot' not in str(p['type']) for r in polys(g)]
br=[r for p,g in feats('overbruggingsdeel') if p['relatieve_hoogteligging']!=-1 for r in polys(g)]
wat=np.maximum(layer(wp)-layer(br),0); gr=layer([r for p,g in feats('begroeidterreindeel') for r in polys(g)])
rd=layer([r for p,g in feats('wegdeel') if 'rijbaan' in p['functie'] or 'fiets' in p['functie'] for r in polys(g)])
Image.fromarray(np.dstack([wat,gr,rd]).astype(np.uint8)).quantize(64,dither=0).save(S+'/city/grond.png',optimize=True) # grond.py maakt hier de vloeiende versie van
# quays: exact water edges, minus the parts under a bridge
bi=layer(br); quay=[]; BUITEN=[X0-40,Y0-40,X0+SIZE+40,Y0+SIZE+40]
def knip(p): # water loopt door tot ver buiten de kaart; daar past het niet meer in twee bytes. Afgekapt op 40 meter buiten de rand, en nog steeds een gesloten lijn.
    for as_,grens,kant in ((0,BUITEN[0],1),(0,BUITEN[2],-1),(1,BUITEN[1],1),(1,BUITEN[3],-1)):
        uit=[]; q=p[-1]
        for r in p:
            a,b=(q[as_]-grens)*kant,(r[as_]-grens)*kant
            if (a<0)!=(b<0): uit.append(q+(r-q)*a/(a-b))
            if b>=0: uit.append(r)
            q=r
        if len(uit)<3: return []
        p=np.array(uit)
    return p
for r in wp:
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        if (p<BUITEN[:2]).any() or (p>BUITEN[2:]).any():
            p=knip(p[:-1]);
            if not len(p): continue
            p=np.vstack([p,p[:1]])
        for a,c in zip(p[:-1],p[1:]): quay+= [*a,*c]
pak('kade',np.round(np.array(quay)*Q).astype('<i2').tobytes())
# trees, kept off the roofs
D=nd.distance_transform_edt(H<1.5)/PX; tr=[]
for p,g in feats('vegetatieobject_punt'):
    x,y=g['coordinates'][0]-OX,g['coordinates'][1]-OY; i,j=int((x-X0)*PX),int((y-Y0)*PX)
    if 0<=i<N and 0<=j<N and D[j,i]>.8 and wat[j,i]<128: tr+=[x,y,min(3.4,D[j,i]+.5)]
pak('bomen',np.round(np.array(tr)*Q).astype('<i2').tobytes()); print('trees',len(tr)//3,'quay segments',len(quay)//4)
# light: height up to which a point is in the sun's shadow, plus a blurred height for soft occlusion
def bake(az,el):
    d=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); t=np.tan(np.radians(el)); Z=H.copy(); s=.5
    while s*t/PX<60 and s<N:
        Z=np.maximum(Z,nd.shift(Z,(-d[1]*s,-d[0]*s),order=1,cval=0)-s/PX*t); s*=2
    return Z
Z=bake(float(sys.argv[3]),float(sys.argv[4])); half=lambda a:a.reshape(N//2,2,N//2,2).mean((1,3))
bl=nd.gaussian_filter(H,4*PX)
Image.fromarray(np.dstack([half(Z)*5,half(bl)*8,half(H)*5]).clip(0,255).astype(np.uint8)).save(O+'/licht.png',optimize=True)
np.savez(S+'/city/bake.npz',H=H,Z=Z,wat=wat,gr=gr,D=D)
