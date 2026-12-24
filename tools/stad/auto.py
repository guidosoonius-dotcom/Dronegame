"""Zet geparkeerde auto's op de echte parkeervakken (BGT) die je vanaf een route kunt zien, en voegt ze toe aan leven.txt. De rest van dat bestand blijft zoals het was.
Gebruik: auto.py WERKMAP UITMAP ROUTES, met dezelfde drie als leven.py; heeft shapely nodig. Zonder `schrijf` erachter laat hij alleen zien wat hij zou kiezen.
Per auto: soort 19, x, y, 0, hoek, a = welk model, b = een getal waar de kleur uit volgt. Niets staat dichter dan 2,6 meter bij een lage vlieglijn, of over iets of iemand heen."""
import json,glob,sys,zlib,base64,numpy as np
from shapely.geometry import shape,Polygon,LineString,Point
from shapely import affinity
from shapely.ops import unary_union
S,D,RJ=sys.argv[1:4]; D+='/'; OX,OY=108500,447230; Q=40; rng=np.random.default_rng(41)
lees=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode(open(D+n+'.txt').read()),-15),'<i2').reshape(-1,k)
z=np.load(S+'/city/bake.npz'); H=z['H']; wat=z['wat']; PX=2048/816; N=2048
def op(M,x,y): return M[np.clip(((np.asarray(y)+388)*PX).astype(int),0,N-1),np.clip(((np.asarray(x)+396)*PX).astype(int),0,N-1)]
R=json.load(open(RJ)); lijn=np.array([p for r in R for p in r['lijn']]); van=np.array([i for i,r in enumerate(R) for _ in r['lijn']])
L=lees('leven',7); P=lees('plekken',5); G=lees('dingen',7); B=lees('bomen',3)
bezet=[Point(x/Q,y/Q).buffer(.75) for x,y,*_ in B]
for s,x,y,h,e in P:
    p=Point(x/Q,y/Q); h/=400; bezet.append(LineString([(x/Q,y/Q),(x/Q+np.cos(h)*e/Q,y/Q+np.sin(h)*e/Q)]).buffer(.8) if s==0 and e>0 else p.buffer({0:.8,1:.45,2:1.7,3:.1,4:2.4}[int(s)]))
for s,x,y,h,w,a,b in G: bezet.append(Point(x/Q,y/Q).buffer({3:1.2,5:1.6,6:.8}.get(int(s),.6)))
wegen={}
for s,x,y,h,w,a,b in L:
    if s==19: continue
    if s==60:
        wegen.setdefault((a,b),[]).append((x/Q,y/Q)); continue
    w/=400; p=(x/Q,y/Q)
    if s in (0,1,4) : bezet.append(LineString([p,(p[0]+np.cos(w)*a/Q,p[1]+np.sin(w)*a/Q)]).buffer({0:.6,1:.95,4:.95}[int(s)]))
    elif s in (3,15,16,12,10,11): continue
    else: bezet.append(Point(p).buffer({2:1.7,30:1.2,31:2.2,32:2.6,13:1.1,35:1.2,36:1.2}.get(int(s),.75)))
for (a,b),l in wegen.items():
    if b<=0 and len(l)>1: bezet.append(LineString(l).buffer(.95))
bezet=unary_union(bezet); laag=unary_union([LineString([p[:2] for p in r['lijn'][i:i+2]]) for r in R for i in range(len(r['lijn'])-1) if min(r['lijn'][i][2],r['lijn'][i+1][2])<4.2]).buffer(2.6)
MODEL=[('stadsauto',3.75,1.72),('hatchback',4.25,1.86),('stationwagen',4.9,1.9),('bestelbus',5.95,2.05)]
def zicht(x,y): # vanaf hoeveel meter route zie je hem? Kijk over de hoogtekaart.
    d=np.hypot(lijn[:,0]-x,lijn[:,1]-y); n=0; per=set()
    for i in np.nonzero(d<75)[0]:
        t=np.linspace(.04,.93,28); h=op(H,x+(lijn[i,0]-x)*t,y+(lijn[i,1]-y)*t); lijnh=1.0+(lijn[i,2]-1.0)*t
        if (h<lijnh+.2).all(): n+=1; per.add(int(van[i]))
    return n,per,d.min()
vak=[]
for q in sorted(glob.glob(S+'/city/bgt/wegdeel_*.json')):
    for o in json.load(open(q))['features']:
        p=o['properties']; k=p.get('functie') or p.get('function')
        if p.get('eind_registratie') or p.get('object_eind_tijd') or not k or 'parkeer' not in k: continue
        s=affinity.translate(shape(o['geometry']),-OX,-OY).buffer(0)
        if s.area>7: vak.append(s)
print('vakken',len(vak)); kan=[]
for s in vak:
    r=np.array(s.minimum_rotated_rectangle.exterior.coords)[:4]; a,b=np.hypot(*(r[1]-r[0])),np.hypot(*(r[2]-r[1])); u=(r[1]-r[0]) if a>=b else (r[2]-r[1]); lang,breed=max(a,b),min(a,b); h=np.arctan2(u[1],u[0]); c=np.array(s.centroid.coords[0])
    if np.hypot(lijn[:,0]-c[0],lijn[:,1]-c[1]).min()>60: continue
    if breed>8: continue
    dwars=breed>4.3; n=int((lang+.6)//(2.55 if dwars else 5.7)); 
    if n<1 : 
        if lang<4.6 or breed<1.5: continue
        n=1
    stap=lang/n; rij=[]
    # het hart van het vak ligt op elke plek in het midden van de breedte
    for i in range(n):
        q=c+np.array([np.cos(h),np.sin(h)])*((i+.5)*stap-lang/2); snij=s.intersection(LineString([q+8*np.array([-np.sin(h),np.cos(h)]),q-8*np.array([-np.sin(h),np.cos(h)])]))
        if snij.is_empty: continue
        q=np.array(snij.centroid.coords[0]); rij.append((q,h+(np.pi/2 if dwars else 0),stap,snij.length))
    kan.append((s,dwars,rij))
uit=[]; tel=0
for s,dwars,rij in kan:
    for q,h,stap,br in rij:
        tel+=1; m=rng.choice(4,p=[.36,.30,.22,.12]); keus=[m]+[k for k in (1,0,2) if k!=m]
        for m in keus:
            naam,l,b=MODEL[m]
            if not dwars and l+.5>stap+.35: continue
            hh=h+rng.normal(0,.012)+(np.pi if rng.random()<(.5 if dwars else .12) else 0); x,y=q+rng.normal(0,.06,2); car=affinity.translate(affinity.rotate(Polygon([(-l/2,-b/2),(l/2,-b/2),(l/2,b/2),(-l/2,b/2)]),hh,use_radians=True,origin=(0,0)),x,y)
            if car.intersection(s).area/car.area<(.80 if not dwars else .84): continue
            if car.buffer(.15).intersects(bezet) or car.intersects(laag): continue
            tx,ty=np.meshgrid(np.linspace(-l/2-.1,l/2+.1,9),np.linspace(-b/2-.1,b/2+.1,5)); gx=x+tx*np.cos(hh)-ty*np.sin(hh); gy=y+tx*np.sin(hh)+ty*np.cos(hh)
            if (op(H,gx,gy)>.6).any() or (op(wat,gx,gy)>100).any(): continue
            if np.hypot(x-42,y-12)<66: continue
            n,per,d=zicht(x,y)
            if n<25: continue # die ziet bijna niemand
            uit.append((n,per,float(d),m,float(x),float(y),float(hh),car)); break
print('plekken bekeken',tel,'kunnen',len(uit)); uit.sort(key=lambda t:-t[0]); goed=[]; leeg=set()
for t in uit:
    if any(t[7].buffer(.35).intersects(g[7]) for g in goed): continue
    if rng.random()<.22: continue # niet elk vak is bezet
    goed.append(t)
    if len(goed)>=44: break
for t in goed: print(MODEL[t[3]][0].ljust(13),'%7.1f %7.1f  hoek %5.2f  zicht %3d  dichtst %5.1f  routes %s'%(t[4],t[5],t[6],t[0],t[2],sorted(t[1])))
print(len(goed),[sum(1 for g in goed if i in g[1]) for i in range(5)],[r['id'] for r in R])
if 'schrijf' in sys.argv:
    rij=[[19/Q,x,y,0,((h+np.pi)%(2*np.pi)-np.pi)*10,m,int(rng.integers(0,40))] for n,per,d,m,x,y,h,_ in goed]; a=np.round(np.array(rij)*Q).astype('<i2'); a=np.concatenate([L[L[:,0]!=19],a]).astype('<i2'); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a.tobytes())+c.flush()); open(D+'leven.txt','wb').write(t); print('leven',len(a),len(t),'bytes')
