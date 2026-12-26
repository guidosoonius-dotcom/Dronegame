"""Zoekt welke stukken kade onder een brug horen: daar komt een leuning. Uitvoer: leuning.txt (oost, noord, oost, noord). Gebruik: bruggen.py WERKMAP UITMAP"""
import sys,glob,json,zlib,base64,numpy as np
from PIL import Image,ImageDraw
W,O=sys.argv[1:3]; Q=40; X0,Y0,MAAT=-396,-490,1020; OX,OY=108500,447230; Z=np.load(W+'/city/bake.npz')['wat']; N=Z.shape[0]; PX=N/MAAT
def ringen():
    gezien=set()
    for f in sorted(glob.glob(W+'/city/bgt/overbruggingsdeel*.json'))+sorted(glob.glob(W+'/city/bgt2/overbruggingsdeel*.json')): # het centrum, en het stuk in het oosten
        for q in json.load(open(f))['features']:
            p,g=q['properties'],q['geometry']
            if p.get('eind_registratie') or p['relatieve_hoogteligging']==-1 or p['lokaal_id'] in gezien: continue
            gezien.add(p['lokaal_id'])
            yield from (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else [])
im=Image.new('L',(N*2,N*2),0); d=ImageDraw.Draw(im)
for r in ringen(): d.polygon([((x-OX-X0)*PX*2,(y-OY-Y0)*PX*2) for x,y,*_ in r[0]],fill=255)
brug=np.asarray(im)>0
wat=Z>110
def op(m,p,s): i=((p-[X0,Y0])*PX*s).astype(int).clip(0,s*N-1); return m[i[:,1],i[:,0]]
uit=[]
for r in ringen(): # randen van het brugdek met water ernaast, water rechts van de looprichting
    for ring in r:
        p=np.array(ring)[:,:2]-[OX,OY]
        for a,b in zip(p[:-1],p[1:]):
            l=np.hypot(*(b-a)); m=max(1,int(round(l/1.2)))
            if l<.3 or not(-380<a[0]<610 and -380<a[1]<380): continue
            t_=np.linspace(0,1,m+1); q=a+np.outer(t_,b-a); mid=(q[:-1]+q[1:])/2; n=np.array([(b-a)[1],-(b-a)[0]])/l
            for kant in (1,-1):
                g=op(wat,mid+n*kant*.75,1)&op(brug,mid-n*kant*.3,2); s=0
                while s<m: # aaneengesloten stukken samennemen
                    if not g[s]: s+=1; continue
                    e=s
                    while e<m and g[e]: e+=1
                    if (e-s)*l/m>.8: uit.append([*(q[s] if kant>0 else q[e]),*(q[e] if kant>0 else q[s])])
                    s=e
k=np.array(uit); l=np.hypot(k[:,2]-k[:,0],k[:,3]-k[:,1]); print('brugranden',len(k),'meters',round(l.sum()),'langste',round(l.max(),1)); w=slice(None)
c=zlib.compressobj(9,zlib.DEFLATED,-15); t=base64.b64encode(c.compress(np.round(k[w]*Q).astype('<i2').tobytes())+c.flush()); open(O+'/leuning.txt','wb').write(t); print('leuning',len(t),'bytes')
