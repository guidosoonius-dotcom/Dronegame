"""Winkelstraten zonder rijbaan (Kleiweg, Sint Anthoniestraat, Kleiwegstraat, Groeneweg) kent gevels.py niet als straat: daar bleven de gevels kaal.
Zet voor de gevels langs een stuk van een nieuwe route alsnog het straatteken in gevels.txt. Gebruik: straatvlag.py WERKMAP DATAMAP LIJN.json; LIJN is [[x, y], …], de vlieglijn van die stukken."""
import zlib,base64,json,sys,numpy as np
W,O,L=sys.argv[1:4]; Q=40; X0,Y0,MAAT=-396,-490,1020; BREED=16
pak=lambda n:np.frombuffer(zlib.decompress(base64.b64decode(open(f'{O}/{n}.txt','rb').read()),-15),'<i2')
G=pak('gevels').reshape(-1,12).copy(); H=np.load(W+'/city/bake.npz')['H']; N=H.shape[0]; PX=N/MAAT
lijn=np.array([q for l in json.load(open(L)) for q in l],float).reshape(-1,2); straten=[[q/10 for q in s[i:i+4]] for ls in json.load(open(O+'/straten.json')).values() for s in ls for i in range(0,len(s)-3,2)]
hoog=lambda x,y:H[np.clip(((y-Y0)*PX).astype(int),0,N-1),np.clip(((x-X0)*PX).astype(int),0,N-1)]
def straat(m,n,ruim): # loopt er vóór deze gevel een straat, zoals aanStraat in src/stad/vrij.ts dat uitrekent
    bereik=min(10,ruim+1.5)
    for ax,ay,bx,by in straten:
        ex,ey=bx-ax,by-ay; t=max(0,min(1,((m[0]-ax)*ex+(m[1]-ay)*ey)/(ex*ex+ey*ey or 1))); q=np.array([ax+ex*t-m[0],ay+ey*t-m[1]]); d=np.hypot(*q)
        if d<bereik and q@n>d*.45: return True
    return False
n=0
for g in G:
    x,y,ex,ey=g[:4]/Q; w=np.hypot(ex-x,ey-y)
    if g[11]&1 or w<2.6: continue
    t=np.array([ex-x,ey-y])/w; uit=np.array([t[1],-t[0]]); m=np.array([(x+ex)/2,(y+ey)/2]); d=lijn-m
    if not ((np.hypot(*d.T)<BREED)&(d@uit>0)).any(): continue
    s=np.arange(.8,12,.25); vrij=np.median([(np.cumprod(hoog(m[0]+t[0]*k+uit[0]*s,m[1]+t[1]*k+uit[1]*s)<1.2)).sum()*.25+.55 for k in (-.3*w,0,.3*w)])
    if vrij>2.4 and straat(m,uit,vrij): g[11]|=1; n+=1; print('#%d'%g[10],'(%.0f,%.0f)'%tuple(m),'breed %.1f'%w,'vrij %.1f'%vrij)
c=zlib.compressobj(9,zlib.DEFLATED,-15); open(O+'/gevels.txt','wb').write(base64.b64encode(c.compress(G.astype('<i2').tobytes())+c.flush())); print(n,'gevels aan de straat gezet')
