"""Bakt het lichtvolume (volume.webp) uit de hoogtekaart van bak.py. Gebruik: licht.py WERKMAP UITMAP [stralen [LINKS ONDER MAAT [VAKJES [RICHTING HOOGTE]]]]; zonder is het de kaart van Gouda, met 510 vakjes over de breedte (FIJN.licht in src/kaart.ts) en de zon laat in de middag."""
import ctypes,subprocess,sys,time,zlib,base64,numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
W,O=Path(sys.argv[1]),Path(sys.argv[2]); R=int(sys.argv[3]) if len(sys.argv)>3 else 96
X0,Y0,MAAT=map(float,sys.argv[4:7] or (-396,-490,1020)); G,L=int(sys.argv[7]) if len(sys.argv)>7 else 510,16
d=np.load(W/'city/bake.npz'); H=d['H'].astype(np.float32); Z=d['Z'].astype(np.float32); N=H.shape[0]; PX=N/MAAT
bron=Path(__file__).with_name('licht.c'); so=W/'licht.so'
subprocess.run(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC',f'-DMAAT={MAAT:.1f}f',f'-DN={N}',f'-DG={G}','-o',so,bron,'-lm'],check=True)
# boomkruinen als dichte wolk tussen onderkant en top
b=np.frombuffer(zlib.decompress(base64.b64decode((O/'bomen.txt').read_bytes()),-15),'<i2').reshape(-1,3)/40
T=np.zeros((N,N),np.float32); B=np.full((N,N),99,np.float32); y,x=np.mgrid[0:N,0:N].astype(np.float32)
for bx,by,r in b: # boven de 25 zit er een soort bij de straal op, zie boomMaat in src/stad/tuin.ts
    hoger=4.2*(r//25==9); r%=25 # soort 9 heeft een hoge kruin
    i,j=(bx-X0)*PX,(by-Y0)*PX; k=int(r*1.15*PX)+2; a=slice(max(0,int(j)-k),int(j)+k),slice(max(0,int(i)-k),int(i)+k)
    h=np.sqrt(np.maximum(0,1-((x[a]-i)**2+(y[a]-j)**2)/(r*1.1*PX)**2)); m=h>0; hart=3.4+r*1.0+hoger
    T[a][m]=np.maximum(T[a][m],(hart+h*r*1.2)[m]); B[a][m]=np.minimum(B[a][m],(hart-h*r*1.1)[m])
az,el=np.radians([float(a) for a in sys.argv[8:10]] or [238,17]); zon=np.array([np.sin(az)*np.cos(el),np.cos(az)*np.cos(el),np.sin(el)],np.float32)
lib=ctypes.CDLL(str(so)); F=np.ctypeslib.ndpointer(np.float32,flags='C'); lib.bak.argtypes=[F]*7+[ctypes.c_int]
v=np.zeros((L,G,G,4),np.float32)
for ronde in range(3):
    t=time.time(); n=np.zeros_like(v); lib.bak(H,Z,T,B,zon,v,n,R if ronde==2 else R//3); w=n[...,3:]
    # vul cellen in gebouwen vanuit de buren, anders lekt er zwart door de muren
    c=n[...,:3]; m=(w>.12).astype(np.float32); s=c*m
    for k in range(L):
        a,g=s[k],m[k]
        for q in (1,1,2,3,5,9):
            f=np.stack([nd.uniform_filter(a[...,i]*g[...,0],2*q+1) for i in range(3)],-1); h=nd.uniform_filter(g[...,0],2*q+1)[...,None]
            leeg=(g<.5)&(h>1e-3); a=np.where(leeg,f/np.maximum(h,1e-3),a); g=np.where(leeg,1,g)
        s[k]=a
    v=np.concatenate([s,np.ones_like(w)],-1).astype(np.float32); print('ronde',ronde,round(time.time()-t,1),'s',s.reshape(-1,3).mean(0).round(3),np.percentile(s.reshape(-1,3),99,0).round(3),flush=True)
np.save(W/'city/volume.npy',v[...,:3])
u=v[...,:3]; u=np.stack([nd.gaussian_filter(u[...,i],(0,.45,.45)) for i in range(3)],-1)*[1/.66,1/.25,1/1.05]
u=np.sqrt(np.clip(u,0,1)) # wortel: meer stappen in het donker
A=np.zeros((4*G,4*G,3)); 
for k in range(L): A[k//4*G:k//4*G+G,k%4*G:k%4*G+G]=u[k]
im=Image.fromarray((A*255+.5).astype(np.uint8)); im.save(O/'volume.webp',quality=90,method=6); print('volume.webp',(O/'volume.webp').stat().st_size)
