"""Kijkt op de luchtfoto (PDOK, open data) welke kleur elk schuin dak in Gouda heeft: 0 rood, 1 grijs of zwart, 2 bruin. Uitvoer: data/daken.json, een cijfer per pand uit stad.txt.
Gebruik: python3 -I daken.py WERKMAP DATAMAP [panden om te laten zien]"""
import sys,base64,zlib,struct,subprocess,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
W,D=Path(sys.argv[1])/'lucht',Path(sys.argv[2]); W.mkdir(exist_ok=True); OX,OY,X0,Y0,M,K,T=108500,447230,-396,-490,1020,5,340; N=M*K; k_=T*K; foto=Image.new('RGB',(N,N))
for i in range(M//T):
    for j in range(M//T):
        x,y=X0+i*T,Y0+j*T; f=W/f'dak_{i}_{j}.jpg'
        if not f.exists(): subprocess.run(['curl','-s','-f','-m','60','-o',str(f),f'https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0?service=WMS&version=1.3.0&request=GetMap&layers=Actueel_orthoHR&styles=&crs=EPSG:28992&format=image/jpeg&width={k_}&height={k_}&bbox={x+OX},{y+OY},{x+T+OX},{y+T+OY}'],check=True)
        foto.paste(Image.open(f).convert('RGB'),(i*k_,N-(j+1)*k_))
A=np.asarray(foto).astype(np.float32)
b=zlib.decompress(base64.b64decode((D/'stad.txt').read_text()),-15); _,nP,nV,_=struct.unpack_from('<4sIII',b,0); o=16+6*nP; kop=[struct.unpack_from('<HBBHH',b,o+8*i) for i in range(nV)]; o+=8*nV; totaal=sum(int(k[3]) for k in kop); P=np.frombuffer(b,'<i2',totaal*3,o).reshape(-1,3)/40
som=np.zeros((nP,5)); p0=0
for nr,muur,_,n,_t in kop:
    p=P[p0:p0+n]; p0+=n
    if muur: continue
    q=np.roll(p,-1,0); nz=((p[:,0]-q[:,0])*(p[:,1]+q[:,1])).sum(); nx=((p[:,1]-q[:,1])*(p[:,2]+q[:,2])).sum(); ny=((p[:,2]-q[:,2])*(p[:,0]+q[:,0])).sum(); l=max(np.sqrt(nx*nx+ny*ny+nz*nz),1e-6)
    if abs(nz)/l>.985 or l<8: continue # platte daken en snippers doen niet mee
    c=p[:,:2].mean(0); r=((c+(p[:,:2]-c)*.8)-(X0,Y0))*K; x0,y0=np.floor(r.min(0)).astype(int); x1,y1=np.ceil(r.max(0)).astype(int)+1
    if x0<0 or y0<0 or x1>N or y1>N: continue
    m=Image.new('1',(int(x1-x0),int(y1-y0))); ImageDraw.Draw(m).polygon([(float(u-x0),float(v-y0)) for u,v in r],fill=1); m=np.asarray(m); k=A[N-1-np.arange(y0,y1)][:,x0:x1][m]
    if not len(k): continue
    g=np.median(k,0); zon=1+.6*max(0.,(-ny/l if nz>0 else ny/l)); som[nr]+=[*(g*len(k)*zon),len(k)*zon,0]
uit=[]
for nr in range(nP):
    if som[nr,3]<=0: uit.append('1'); continue
    r,g,b_=som[nr,:3]/som[nr,3]; mid=(r+g+b_)/3; w=(r-(g+b_)/2)/max(mid,30); uit.append('0' if w>.155 else '2' if w>.08 else '1') # twee toppen: grijs rond .01 en rood rond .2
s=''.join(uit); (D/'daken.json').write_text('"'+s+'"'); print({k:s.count(k) for k in '012'},len(s),'tekens; met schuin dak',int((som[:,3]>0).sum()))
if len(sys.argv)>3:
    for nr in map(int,sys.argv[3].split(',')): print(nr,uit[nr],(som[nr,:3]/max(som[nr,3],1)).round())
