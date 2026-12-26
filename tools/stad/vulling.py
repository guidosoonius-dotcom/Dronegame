"""Rijtjes huizen voor de lege rand van de kaart: plekken zonder pand, water of weg. Drukt de lijst af voor VULLING in src/beeld/rand.ts (x, z, lengte, draai in honderdsten). Binnen ECHT staan alle panden uit de 3DBAG al. Gebruik: vulling.py WERKMAP [LINKS ONDER MAAT]"""
import sys,numpy as np
from PIL import Image
W=sys.argv[1]; X0,Y0,MAAT=map(float,sys.argv[2:5] or (-396,-490,1020)); H=np.load(W+'/city/bake.npz')['H']; N=H.shape[0]; PX=N/MAAT
g=np.asarray(Image.open(W+'/city/grond.png').convert('RGB')); vol=(H>.8)|(g[...,0]>60)|(g[...,2]>90); ECHT=(-324,-334,612,372); M=MAAT/2; MX,MZ=X0+M,-(Y0+M); rng=np.random.default_rng(5); uit=[]
def vrij(x,z,lang,wijk): # de strook onder het rijtje, met een meter of drie eromheen
    l=np.arange(-lang/2-2,lang/2+2.1,1.); d=np.arange(-8.,8.1,1.); L,D=map(np.ravel,np.meshgrid(l,d)); X=x-np.sin(wijk)*L+np.cos(wijk)*D; Z=z+np.cos(wijk)*L+np.sin(wijk)*D
    i=((X-X0)*PX).astype(int); j=((-Z-Y0)*PX).astype(int); m=(i>=0)&(i<N)&(j>=0)&(j<N); return not vol[j[m],i[m]].any() and m.mean()>.5 and all((x-a)**2+(z-b)**2>((lang+c)/2+3)**2 or abs((x-a)*np.cos(wijk)+(z-b)*np.sin(wijk))>17 for a,b,c,_ in uit)
for a in np.arange(-M-40,M+41,25):
    b=-M-40+rng.random()*20
    while b<M+40:
        gezet=False
        for lang in (54,44,36,28,20,14):
            x0,y0=a+(rng.random()-.5)*5,b+lang/2; w=.35*np.sin(x0/310+1)+.4*np.sin(y0/270); c,s=np.cos(w),np.sin(w); x,z=MX+x0*c-y0*s,MZ+x0*s+y0*c
            if max(abs(x-MX),abs(z-MZ))-M<lang*.5+6 and not(ECHT[0]<x<ECHT[2] and ECHT[1]<-z<ECHT[3]) and vrij(x,z,lang,w): uit.append((x,z,lang,w)); b+=lang+7+(26 if rng.random()<.2 else 0); gezet=True; break
        if not gezet: b+=6
print(len(uit),'rijtjes',file=sys.stderr); print('['+','.join(str(int(round(v))) for x,z,l,w in uit for v in (x,z,l,(w+np.pi/2)*100))+']')
