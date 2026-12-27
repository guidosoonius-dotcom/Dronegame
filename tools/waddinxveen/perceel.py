"""De handmatige percelen over de gebakken kaart leggen: python3 -I tools/waddinxveen/perceel.py RESERVEMAP DATAMAP tools/waddinxveen/percelen.json

RESERVEMAP is een kopie van src/waddinxveen/stad/data zoals die uit de bakoven komt (de nummers in percelen.json horen bij commit 31cc704), DATAMAP de map die bijgewerkt wordt. Bakt bak.py de grond en de bomen opnieuw, dan moeten die twee hierna altijd weer bijgewerkt worden, met grond,bomen als laatste argument: leven.txt en plekken.txt blijven dan zoals ze zijn. Daarna komt kuilgras.py."""
import sys,json,zlib,base64,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
R,D,B=Path(sys.argv[1]),Path(sys.argv[2]),json.loads(Path(sys.argv[3]).read_text()); Q=40; WAT=set(sys.argv[4].split(',')) if len(sys.argv)>4 else {'grond','bomen','leven','plekken'}
lees=lambda n,k:np.frombuffer(zlib.decompress(base64.b64decode((R/n).read_text()),-15),np.int16).reshape(-1,k).copy()
def pak(n,a):
    z=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(z.compress(a.astype(np.int16).tobytes())+z.flush()); (D/n).write_bytes(t); print(n,len(a),'->',len(t))
im=np.asarray(Image.open(R/'grond.webp').convert('RGB')).astype(float).copy(); N=len(im); M=1600/N; K=4
CODE=dict(klinkers=(13,0,0),gras=(0,255,0),tegels=(0,0,0),grind=(0,0,89),asfalt=(0,0,255),straatklinkers=(0,0,180),halfgroen=(0,150,0))
for soort,vlakken in B.get('grond',[]) if 'grond' in WAT else []:
    if soort.startswith('verf_'): # alleen de klinkers van kleur laten wisselen
        f=dict(verf_geel=165/180,verf_grijs=150/180)[soort]
        for v in vlakken:
            m=Image.new('L',(N,N),0); ImageDraw.Draw(m).polygon([((x+800)/M,(y+800)/M) for x,y in v],fill=1); a=(np.asarray(m)>0)&(im[...,2]<=190)&(im[...,2]>2)&(im[...,0]<2)&(im[...,1]<8); im[a,2]=np.where(im[a,2]>=145,180*f,im[a,2]*f)
        continue
    for v in vlakken:
        v=np.array(v,float); x0,y0=np.floor((v.min(0)+800)/M).astype(int)-2; x1,y1=np.ceil((v.max(0)+800)/M).astype(int)+2; m=Image.new('L',((x1-x0)*K,(y1-y0)*K),0); ImageDraw.Draw(m).polygon([(((x+800)/M-x0)*K,((y+800)/M-y0)*K) for x,y in v],fill=255); a=np.asarray(m.resize((x1-x0,y1-y0),Image.BOX)).astype(float)[...,None]/255
        im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-a)+np.array(CODE[soort],float)*a
if 'grond' in WAT: Image.fromarray(np.rint(im).astype(np.uint8)).save(D/'grond.webp',lossless=True,quality=100,method=6); print('grond',(D/'grond.webp').stat().st_size)
b=lees('bomen.txt',3) if 'bomen' in WAT else np.zeros((0,3),np.int16); weg=[]
for x0,y0,x1,y1 in B.get('bomen_weg',[]): weg+=[i for i,(x,y,_) in enumerate(b/Q) if x0<=x<=x1 and y0<=y<=y1]
print('bomen weg',[(i,*(b[i,:2]/Q).round(1)) for i in weg]); b=np.delete(b,weg,0); n=np.array([[round(x*Q),round(y*Q),s*1000+round(r*Q)] for x,y,r,s in B.get('bomen',[])],np.int16).reshape(-1,3)
if 'bomen' in WAT: pak('bomen.txt',np.r_[b,n])
for naam in('leven','plekken'):
    if naam not in WAT: continue
    k=7 if naam=='leven' else 5; a=lees(naam+'.txt',k); w=[]
    for i,x,y,*rest in B.get(naam+'_zet',[]):
        a[i,1]=round(x*Q); a[i,2]=round(y*Q)
        if rest: a[i,3]=round(rest[0]*(Q if naam=='leven' else 400))
        if len(rest)>1 and naam=='leven': a[i,4]=round(rest[1]*400)
    a=np.delete(a,B.get(naam+'_weg',[]),0); e=B.get(naam+'_erbij',[])
    if e: a=np.r_[a,np.array([[s,round(x*Q),round(y*Q),round(h*Q),round(w*400),p,q] for s,x,y,h,w,p,q in e] if naam=='leven' else [[s,round(x*Q),round(y*Q),round(h*400),round(q*Q)] for s,x,y,h,q in e],np.int16)]
    pak(naam+'.txt',a)
