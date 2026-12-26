"""Zoekt in stad.txt de gevels aan straat en de daknokken. Uitvoer: gevels.txt en nokken.txt. Gebruik: gevels.py WERKMAP UITMAP [LINKS ONDER MAAT]; zonder die drie is het de kaart van Gouda."""
import zlib,base64,struct,sys,collections,numpy as np
W,O=sys.argv[1:3]; Q=40; X0,Y0,MAAT=map(float,sys.argv[3:6] or (-396,-490,1020))
d=zlib.decompress(base64.b64decode(open(O+'/stad.txt','rb').read()),-15); _,nb,nf,_=struct.unpack('<4sIII',d[:16])
P=np.frombuffer(d,'<u2',nb*3,16).reshape(-1,3); o=16+nb*6; hd=np.frombuffer(d,np.dtype([('b','<u2'),('w','u1'),('z','u1'),('n','<u2'),('t','<u2')]),nf,o)
V=np.frombuffer(d,'<i2',int(hd['n'].sum())*3,o+nf*8).reshape(-1,3)/Q; off=np.r_[0,np.cumsum(hd['n'].astype(int))]
z=np.load(W+'/city/bake.npz'); H=z['H']; wat=z['wat']; N=H.shape[0]; PX=N/MAAT
from PIL import Image
weg=np.asarray(Image.open(W+'/city/grond.png').convert('RGB'))[...,2]
def in_(m,x,y): return m[np.clip(((np.asarray(y)-Y0)*PX).astype(int),0,N-1),np.clip(((np.asarray(x)-X0)*PX).astype(int),0,N-1)]
g=collections.defaultdict(list)
for i in range(nf):
    p=V[off[i]:off[i+1]]
    if not hd['w'][i] or P[hd['b'][i],2]: continue # alleen huizen, geen kerk of Stadhuis
    q=np.roll(p,-1,0); n=np.array([((p[:,1]-q[:,1])*(p[:,2]+q[:,2])).sum(),((p[:,2]-q[:,2])*(p[:,0]+q[:,0])).sum()]); l=np.hypot(*n)
    if l>1e-6: n/=l; g[(int(hd['b'][i]),round(np.arctan2(n[1],n[0])*8),round(float(p[0,:2]@n)*1.2))].append((i,n))
uit=[]; C=collections.Counter()
for (b,_,_),fs in g.items():
    n=fs[0][1]; t=np.array([-n[1],n[0]]); al=np.vstack([V[off[i]:off[i+1]] for i,_ in fs]); u=al[:,:2]@t; u0,u1=u.min(),u.max(); w=u1-u0
    if w<2.6 or al[:,2].min()>.7: continue
    c=al[:,:2].mean(0); c=c-t*(c@t); c=c+n*((al[:,:2]@n).max()-c@n); m=c+np.outer(np.linspace(u0+.3,u1-.3,5),t)
    if (np.array([in_(H,m[:,0]+n[0]*a,m[:,1]+n[1]*a) for a in (1.2,3)])<1).mean()<.8: continue
    lijn=np.arange(1.,16.,.5); mm=c+t*(u0+u1)/2; x,y=mm[0]+n[0]*lijn,mm[1]+n[1]*lijn; vrij=np.cumprod(in_(H,x,y)<1.2)>0; straat=((in_(weg,x,y)>120)|(in_(wat,x,y)>120))&vrij
    k=np.linspace(u0+.05,u1-.05,41); prof=np.zeros(41)
    for i,_ in fs:
        p=V[off[i]:off[i+1]]; uu=p[:,:2]@t
        for a in range(len(p)):
            e=(a+1)%len(p); s=uu[e]-uu[a]
            if abs(s)<1e-3: continue
            f=(k-uu[a])/s; r=(f>=0)&(f<=1); prof[r]=np.maximum(prof[r],(p[a,2]+f*(p[e,2]-p[a,2]))[r])
    el,er=prof[1],prof[-2]; pk=prof.max(); rel=(k[prof.argmax()]-u0)/w; punt=pk>max(el,er)+1.2 and .3<rel<.7
    a,e=c+t*u0,c+t*u1; achter=[float(np.median(in_(H,m[:,0]-n[0]*s,m[:,1]-n[1]*s))) for s in (1.,3.)]
    uit.append([a[0],a[1],e[0],e[1],el,er,pk,rel,achter[0],achter[1],b/Q,(int(straat.any())+2*int(punt)+4*int(pk-min(el,er)<.5))/Q]); C[('punt' if punt else 'recht' if pk-min(el,er)<.5 else 'anders',bool(straat.any()))]+=1
print(C)
def pak(naam,a):
    c=zlib.compressobj(9,zlib.DEFLATED,-15); r=np.round(np.array(a)*Q).astype('<i2').tobytes(); t=base64.b64encode(c.compress(r)+c.flush()); open(f'{O}/{naam}.txt','wb').write(t); print(naam,len(a),'stuks',len(t),'bytes')
pak('gevels',uit)
# nokken: de hoogste rechte dakrand per pand
nok={}
for i in range(nf):
    if hd['w'][i] or P[hd['b'][i],2]: continue
    p=V[off[i]:off[i+1]]; q=np.roll(p,-1,0); l=np.hypot(*(q-p)[:,:2].T); m=(abs(p[:,2]-q[:,2])<.12)&(l>2.2)
    for a in np.flatnonzero(m):
        if p[a,2]>nok.get(int(hd['b'][i]),(0,))[0]+.05 and p[a,2]>P[hd['b'][i],1]/Q+1.4: nok[int(hd['b'][i])]=(p[a,2],*p[a],*q[a])
pak('nokken',[[*v[1:3],*v[4:6],v[0],b/Q] for b,v in nok.items()])
