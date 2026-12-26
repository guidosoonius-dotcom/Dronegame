"""De tuinen langs de routes van Waddinxveen uit de luchtfoto: python3 -I tools/waddinxveen/tuinkaart.py WERKMAP

Leest WERKMAP/tuin/l_X_Y.jpg (luchtfoto van 2026 van Beeldmateriaal Nederland via PDOK, vakken van 120 meter, 10 beeldpunten per meter), ahn/h.npz (hoogtes), pandkaart.npy (gebouwen) en de grondkaart.
Schrijft tools/waddinxveen/tuingrond.png (wat voor grond er in de tuinen ligt, 4 vakjes per meter: 0 onbekend, 1 gras, 2 klinkers, 3 tegels, 4 grind, 5 border) en tuinen_langs.json (struiken: plek, straal, hoogte en soort blad)."""
import sys,json,numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
S=Path(sys.argv[1]); H=Path(__file__).resolve().parent; D=H.parent.parent/'src/waddinxveen/stad/data'; P=4 # vakjes per meter
N=1600*P; pand=np.load(S/'pandkaart.npy')[::-1] # nu ligt het zuiden op rij 0
g=np.asarray(Image.open(D/'grond.webp').convert('RGB')); g=np.asarray(Image.fromarray(g).resize((N,N),Image.BILINEAR)).astype(int) if g.shape[0]!=N else g.astype(int)
z=np.load(S/'ahn/h.npz'); T,Sm=z['t'],z['s']; T=np.where(np.abs(T)<60,T,np.nan); ij=nd.distance_transform_edt(np.isnan(T),return_distances=False,return_indices=True); T=T[ij[0],ij[1]]; Sm=np.where(np.abs(Sm)<60,Sm,T) # onder huizen en dicht groen kent het bestand geen grond: neem de dichtstbijzijnde
def hoogte(x,y): # hoogte boven de grond volgens het hoogtebestand
    i=((451500-(450700+y))*2).astype(int).clip(0,3199); j=((104890+x-104090)*2).astype(int).clip(0,3199); a,b=Sm[i,j],T[i,j]; h=a-b; return h
L=np.concatenate([np.array(q['p'],float)[:,:2] for q in json.loads((S/'spoor.json').read_text()) if q['naam'] in('brugweg','oranjelaan')])
punt=np.ones((N,N),bool); punt[((L[:,1]+800)*P).astype(int),((L[:,0]+800)*P).astype(int)]=False; BIJ=(nd.distance_transform_edt(punt)/P).astype(np.float32) # afstand tot de vlieglijn
kaart=np.zeros((N,N),np.uint8); struik=[]; r=np.random.default_rng(5)
for f in sorted((S/'tuin').glob('l_*_*.jpg')):
    x0,y0=(int(q) for q in f.stem[2:].split('_')); im=Image.open(f).convert('RGB'); b0=min(120,800-x0); vol=im.crop((0,0,b0*10,1200)); im=Image.new('RGB',(1200,1200),(90,90,90)); im.paste(vol,(0,0)); fijn=np.asarray(im).astype(float)[::-1]; A=np.asarray(im.resize((120*P,120*P),Image.BOX)).astype(float)[::-1] # rij 0 is het zuiden
    i0,j0=(y0+800)*P,(x0+800)*P; n=120*P; rand=lambda a:np.pad(a,((0,0),(0,n-a.shape[1]))+((0,0),)*(a.ndim-2)); pk=rand(pand[i0:i0+n,j0:j0+n])>0; G=rand(g[i0:i0+n,j0:j0+n])
    yy,xx=np.mgrid[0:n,0:n]; X,Y=x0+(xx+.5)/P,y0+(yy+.5)/P; h=hoogte(X,Y)
    R,Gn,B=A[...,0],A[...,1],A[...,2]; lum=A.mean(-1)+1e-3; s=A.sum(-1)+1e-3; exg=(2*Gn-R-B)/s; rood=(R-(Gn+B)/2)/s; ruw=nd.gaussian_filter(nd.zoom(np.abs(fijn.mean(-1)-nd.gaussian_filter(fijn.mean(-1),2)),n/1200,order=1),1.2)
    dicht=BIJ[i0:i0+n,j0:j0+n]; dicht=np.pad(dicht,((0,0),(0,n-dicht.shape[1])),constant_values=99)
    leeg=(G[...,0]<24)&(G[...,1]<110)&(G[...,2]<20)&~nd.binary_dilation(pk,iterations=1); gazon=(G[...,1]>=110)&(G[...,0]<40)&~pk # tegels en erf, en wat de kaart al groen noemt
    groen=nd.binary_opening(exg>np.where(lum<60,.075,.055),iterations=1); hoog=h>.32; mag=(leeg|gazon)&(dicht<62)
    gras=groen&~hoog&(ruw<7.5); blad=groen&(hoog|(ruw>=7.5))&(h<4.5); K=np.zeros((n,n),np.uint8); lm=nd.gaussian_filter(lum,1)
    K[leeg]=3; K[leeg&(rood>.052)&(lum>62)]=2; K[leeg&(lum>172)&(rood<.03)]=4; K[leeg&gras]=1; K[leeg&blad]=5
    # rustiger vlekken: het vaakst voorkomende van zijn omgeving
    tel=np.stack([nd.uniform_filter((K==c).astype(float),7) for c in range(6)]); tel[0]*=0; K=np.where(leeg,tel.argmax(0),0); K[~(leeg&(dicht<62))]=0; kaart[i0:i0+n,j0:j0+b0*P]=np.where(K>0,K,0)[:,:b0*P]
    # struiken: schijven die samen het blad van de foto vullen, de grootste eerst
    b=blad&mag&(dicht<46); b=nd.binary_closing(b,iterations=1); d=nd.distance_transform_edt(b)/P; hv=np.where(h>.25,h,0)
    for _ in range(900):
        i,j=np.unravel_index(d.argmax(),d.shape); m=d[i,j]
        if m<.34: break
        q=min(m*1.02,.95); w=slice(max(0,i-6),i+7),slice(max(0,j-6),j+7); af=np.hypot(X[w]-X[i,j],Y[w]-Y[i,j]); a=af<q*.86; hh=np.percentile(hv[w][a],75) if a.any() else 0; hh=float(np.clip(hh if hh>.3 else .35+q*.55,.35,2.6)); kl=A[w][a]; c=kl.mean(0); c=c/c.max()
        soort=9 if c[0]>.93 and c[2]<.66 else 10 if c[0]>=c[1] and c[2]<.8 else 0 if c[0]>c[1]*.97 else 11 if kl.mean()<72 else 5 if c[2]>.8 else 7
        struik.append([round(float(X[i,j]),2),round(float(Y[i,j]),2),round(float(max(q,.36)),2),round(hh,2),soort,float(dicht[i,j])]); d[w]=np.where(af<q*1.12,0,d[w])
print('struiken',len(struik),{k:sum(s[4]==k for s in struik) for k in(0,5,7,9,10,11)}); Image.fromarray(kaart[::-1]).save(H/'tuingrond.png',optimize=True); print('grond',{c:round(float((kaart==c).sum())/P/P) for c in range(1,6)},(H/'tuingrond.png').stat().st_size)
(H/'tuinen_langs.json').write_text(json.dumps({'struik':[s[:5] for s in struik]},separators=(',',':')))
