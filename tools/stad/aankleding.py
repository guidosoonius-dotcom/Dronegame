"""Kiest plekken voor mensen, lantaarns, fietsen, boten en terrassen op de echte straten. Uitvoer: plekken.txt. Gebruik: aankleding.py WERKMAP UITMAP"""
import sys,zlib,base64,numpy as np
from scipy import ndimage as nd
W,O=sys.argv[1:3]; Q=40; N,PX=2560,2560/1020; rng=np.random.default_rng(7)
z=np.load(W+'/city/bake.npz'); H,wat,gr=z['H'],z['wat'],z['gr']
R=np.array([(104,125),(122,111),(138,93),(153,71),(167,46),(180,24),(193,9),(194,-4),(188,-14),(176,-19.5),(164,-26),(146.5,-42),(118,-51),(64,-54),(24,-44),(16,-10),(23,32),(36,51),(66,42),(69,22),(48,-14)],float)
yy,xx=np.mgrid[0:N,0:N]; X=(xx+.5)/PX-396; Y=(yy+.5)/PX-490
ver=np.full((N,N),1e9)
for a,b in zip(R[:-1],R[1:]):
    d=b-a; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/(d@d),0,1); ver=np.minimum(ver,np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1]))
muur=H>1.2; Dm=nd.distance_transform_edt(~muur)/PX; nat=wat>100; Dw=nd.distance_transform_edt(~nat)/PX; vrij=~muur&~nat&(gr<120)
gy,gx=np.gradient(nd.gaussian_filter(Dm,2)); wy,wx=np.gradient(nd.gaussian_filter(nd.distance_transform_edt(nat)/PX,2))
# loop hooguit door open binnenplaatsen? nee: alleen wat vanaf de route te lopen is
lab,_=nd.label(nd.binary_erosion(~muur,iterations=1)); hoofd=np.bincount(lab[(ver<4)&~muur]); hoofd[0]=0; open_=lab==hoofd.argmax()
uit=[]
def kies(m,n,afstand,soort,hoek,extra=lambda j,i:0):
    j,i=np.nonzero(m&open_); o=rng.permutation(len(j)); gek=[]
    for k in o:
        x,y=X[j[k],i[k]],Y[j[k],i[k]]
        if all((x-a)**2+(y-b)**2>afstand**2 for a,b in gek):
            gek.append((x,y)); uit.append((soort/Q,x,y,hoek(j[k],i[k])*10,extra(j[k],i[k])))
            if len(gek)>=n: break
    print(soort,len(gek))
langs=lambda j,i:np.arctan2(gx[j,i],-gy[j,i]) # richting evenwijdig aan de gevel, wiskundig (oost=0, noord=90)
def ruimte(j,i):
    a=langs(j,i); l=0
    for s in np.arange(.5,34,.5):
        jj,ii=int(j+np.sin(a)*s*PX),int(i+np.cos(a)*s*PX)
        if not(0<=jj<N and 0<=ii<N) or not vrij[jj,ii] or Dm[jj,ii]<.8 or Dw[jj,ii]<.8: break
        l=s
    return l
kies(vrij&(Dm>1.3)&(Dm<30)&(Dw>1.2)&(ver<34),150,3.2,0,langs,ruimte)          # mensen
kies(vrij&(abs(Dm-1.7)<.25)&(Dw>1)&(ver<70)&(ver>2.8),110,15,1,langs)                    # lantaarns aan de gevelkant
kies(vrij&(abs(Dw-.7)<.2)&(Dm>3)&(ver<60)&(ver>2.8),40,17,1,langs)                       # lantaarns langs het water
kies(vrij&(abs(Dm-.75)<.2)&(Dw>1)&(ver<40),60,6,2,langs,lambda j,i:rng.integers(2,6)) # fietsen
kies(nat&(ver<60)&(nd.distance_transform_edt(nat)/PX>1.15)&(nd.distance_transform_edt(nat)/PX<1.6),16,11,3,lambda j,i:np.arctan2(wx[j,i],-wy[j,i])) # boten
markt=np.hypot(X-36,Y-8)<62
kies(vrij&markt&(Dm>4)&(Dm<8.5)&(np.hypot(X-44,Y-19)>15)&(ver>5),30,4.4,4,langs) # terrassen
a=np.round(np.array(uit)*Q).astype('<i2').tobytes(); c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(a)+c.flush()); open(O+'/plekken.txt','wb').write(t); print('plekken',len(uit),len(t),'bytes')
