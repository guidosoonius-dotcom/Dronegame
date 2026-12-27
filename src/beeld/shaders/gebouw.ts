import { SMAL } from '../../stad/gevelboek';
import { muurGlsl } from '../../stad/stijlen';
import { gedeeld } from './gedeeld';

// Gevels, daken en kades. Ramen liggen echt terug in de muur: de shader volgt je blik tot op het glas, zonder extra driehoeken.
export const gebouw = {
  vertexShader: muurGlsl + /* glsl */ `
attribute vec4 aMuur; attribute vec2 aPand;
varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat, vVerf; flat varying vec2 vPand;
void main(){ vVerf=aPand.y<-.5?MUUR[(int(-aPand.y)-1)&31]:vec3(0.); vP=position; vN=normal; vU=aMuur.x; vMaat=aMuur.yzw; vPand=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat, vVerf; flat varying vec2 vPand; // vaste maten niet mengen: een afrondfout geeft spikkels
float vak(vec2 p, vec2 h, vec2 w){ vec2 d=abs(p)-h; return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y)); }
float lijn(float a, float dik, float w){ return 1.-smoothstep(dik-w,dik+w,abs(a)); }
vec2 boogje(vec2 q, float bol, float breed){ float s=abs(q.x)/breed; return vec2(q.x,q.y>0.?q.y+bol*(bol>breed*.6?1.-sqrt(max(1.-s*s,0.))+max(s-1.,0.)*2.:s*s):q.y); } // een ronde bovenkant wordt zo een gewone rechthoek
vec3 verfkleur(float z){ float a=h1(z*5.3); return a<.24?C(48.,88.,72.):a<.44?C(56.,76.,110.):a<.58?C(124.,57.,51.):a<.68?C(214.,206.,186.):a<.80?C(84.,90.,96.):a<.90?C(62.,110.,116.):C(120.,74.,48.); }
// Roeden en stijlen in een raam, per soort. fijn: van dichtbij zie je ook de dunne roeden.
float roeden(vec2 g, vec2 h, int s, vec2 fw, float fijn){ vec2 f=fw*.8; float v=lijn(g.x,.022,f.x);
  if(s==0) return max(lijn(g.y-h.y*.34,.034,f.y),v*step(g.y,h.y*.34));
  if(s==1) return max(lijn(g.y-h.y*.33,.030,f.y),max(lijn(g.x,.014,f.x),lijn(g.y+h.y*.33,.013,f.y))*(.35+.65*fijn));
  if(s==2) return max(lijn(g.y-h.y*.2,.030,f.y),max(lijn(min(abs(g.x),abs(abs(g.x)-h.x*.5)),.011,f.x),lijn(min(abs(abs(g.y)-h.y*.2),abs(abs(g.y)-h.y*.6)),.011,f.y))*fijn);
  if(s==3) return max(max(lijn(g.x,.045,f.x),lijn(g.y-h.y*.2,.045,f.y)),max(lijn(abs(g.x)-h.x*.5,.010,f.x),lijn(abs(g.y+h.y*.4)-h.y*.2,.010,f.y))*fijn*step(g.y,h.y*.2));
  if(s==4) return h.x>.75?lijn(abs(g.x)-h.x*.42,.028,f.x):lijn(g.x-h.x*.3,.026,f.x);
  if(s==5) return max(lijn(g.y-h.y*.42,.032,f.y),max(lijn(abs(g.x)-h.x*.34,.026,f.x)*step(g.y,h.y*.42),lijn(mod(g.x+h.x,h.x*.34)-h.x*.17,.011,f.x)*fijn*step(h.y*.42,g.y)));
  if(s==6) return max(v,lijn(g.y,.032,f.y));
  return max(lijn(g.x,.040,f.x),max(lijn(g.y-h.y*.36,.013,f.y),lijn(g.y+h.y*.30,.013,f.y))*fijn); }

// Een kamer achter het raam: een foto die een eind achter het glas hangt. Hij schuift mee met je blik, maar nooit voorbij zijn eigen rand.
vec2 inKamer(vec2 g, vec2 kijk, vec2 h, float D){ float H=max(h.x,h.y)*1.22; vec2 k=kijk*D/H, m=1.-h/H; return .5+.5*vec2(1.,-1.)*(g/H+m*k/(m+abs(k))); }
vec3 klei(vec3 b){ return uEffen>.5?mix(b*1.12+.02,C(226.,222.,216.)*(.80+.34*dot(b,vec3(.3,.5,.2))),.62):uSneeuw>.5?mix(b,vec3(dot(b,vec3(.3,.5,.2))),.10):b; } // de kaart van je vlucht is van witte klei; in de winter houdt elk huis zijn eigen kleur

void main(){
  vec3 n=normalize(vN), p=vP, gloed=vec3(0.), basis; if(!gl_FrontFacing) n=-n;
  vec3 naar=p-uCam; float ver=length(naar); vec3 V=naar/ver;
  float zaad=vPand.x, soort=vPand.y, ik=soort-10., u=vU, w=vMaat.x, goot=mod(vMaat.y,100.), jaar=vMaat.z;
  float glans=0., ao=1., zonBias=.05; vec3 nl=n; bool muur=w>.01, zij=w>500., steeg=w>1500.&&w<2500., blind=w>2500., plat=abs(n.y)>.97; if(zij) w-=blind?3000.:steeg?2000.:1000.;
  vec3 pz=p+n*.6; // een kroonlijst steekt uit en staat dus vóór de muur op de kaart; kijk daar voorbij, anders krijgt de schaduw tandjes
  bool icoon=ik>-.5; if(icoon) soort=0.; // een bekend pand houdt zijn eigen kleuren
  bool huis=soort<.5;
  int code=vPand.y<-.5?int(-vPand.y)-1:4481, iMuur=code&31, iDak=(code>>5)&3, iVak=(code>>7)&7, iBoog=(code>>10)&3, iRuit=(code>>12)&7, iKoz=(code>>15)&3, iRand=(code>>17)&7, iLuik=(code>>20)&3, iBand=(code>>22)&3; // zie src/stad/stijlen.ts
  float steen=icoon?(ik<.5||(ik>2.5&&ik<3.5)||(ik>5.5&&ik<6.5)?0.:1.):iMuur<11?1.:0.;
  bool lei=!muur&&!plat&&((soort>.5&&soort<2.5)||(icoon?ik<.5||(ik>1.5&&ik<2.5)||ik>6.5:iDak==3));
  // eerst kiezen welke textuur, dan één keer lezen
  vec3 t=plat?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), b=cross(n,t); if(b.y<0.) b=-b; vec2 dq=vec2(dot(p,t),dot(p,b)); float laag=0.; vec2 mt; int bs;
  if(muur){ laag=steen>.5||soort>2.5||(!icoon&&iMuur<16)?0.:1.; mt=vec2(u+floor(h1(zaad)*40.)*.217,-p.y); bs=laag<.5?(soort>2.5||(jaar<1790.&&h1(zaad*2.3)<.75)?1:0):laag<1.5?2:3; } // oude panden hebben handgevormde steen
  else { laag=lei?3.:1.; mt=vec2(dq.x,-dq.y)+floor(h1(zaad)*20.)*vec2(.22,.29); bs=plat?2:lei?4:5; }
  float sh; vec2 sg; vec3 tx; if(bs==2) tx=stof(mt,2,sh,sg); else tx=stofRij(mt,bs,sh,sg); float txl=dot(tx,vec3(.3,.5,.2)), verf=laag<.5&&!icoon&&huis&&iMuur>10?1.:0.;
  if(muur){
    vec3 T=normalize(vec3(-vN.z,0.,vN.x)); vec2 kijk=vec2(dot(V,T),V.y)/max(-dot(V,n),.12); // u loopt langs T
    vec2 fw=max(fwidth(vec2(u,p.y)),vec2(.004)); float dicht=smoothstep(30.,6.,ver), px=max(fw.x,fw.y);
    basis=icoon?(ik<.5?C(234.,229.,218.):ik<1.5?C(176.,152.,118.):ik<2.5?C(150.,98.,76.):ik<3.5?C(166.,154.,130.):ik<4.5?C(152.,90.,68.):ik<5.5?C(140.,98.,80.):ik<6.5?C(230.,226.,216.):ik<7.5?C(176.,152.,118.):C(130.,84.,68.)):vVerf*(.90+.22*h1(zaad*3.1+7.)); if(steen>.5) basis=mix(vec3(dot(basis,vec3(.35,.45,.2))),basis,.74)*mix(vec3(1.02,.98,.92),vec3(.94,1.,1.05),h1(zaad*8.7))*(.88+.24*h1(zaad*4.9))*vec3(1.02,1.05,.90);
    float vlek=wolk(vec2(u*.42+zaad*3.,p.y*.34)), regen=ruis(vec2(u*1.3+zaad+p.y*.05,p.y*.35))*.62+ruis(vec2(u*3.3+zaad*3.,p.y*.8))*.38, nat=smoothstep(1.5,.0,p.y+vlek*.9-.3);
    basis*=mix(vec3(1.),tx,laag<.5?mix(.95,.40,verf):.9)*mix(1.,mix(.62,1.,smoothstep(.10,.60,sh)),laag<.5?1.-.6*verf:.25); // diep in de voeg komt minder licht; verf vult hem half
    basis*=.80+.38*vlek;
    vec2 rel=sg*(laag<.5?mix(1.1,.6,verf):1.); float zs=dot(n,uZon)<-.05?0.:zonOp(p,n,pz,.05)*smoothstep(-.05,.10,dot(n,uZon));
    basis*=mix(vec3(1.),vec3(.70,.69,.68),smoothstep(.52,.82,regen)*(steen>.5?.42:.55)*(zij?1.25:1.)); basis=mix(basis,basis*vec3(.60,.64,.58),nat*.8);
    if(zij&&steen>.5&&h1(zaad*5.7)<.30){ float kalk=smoothstep(.585,.625,wolk(vec2(u*.3+zaad*9.,p.y*.42+4.))+(ruis(vec2(u,p.y)*3.1)-.5)*.07+(sh-.55)*.10); basis=mix(basis,mix(basis,C(196.,184.,166.)*(.7+.3*txl),.42),kalk*.6); } // resten van oude witkalk, het langst op de steen zelf
    float raam=0., diepte=0., brandt=0., deur=0., winkel=0., glasin=0., bol=0.; vec2 q=vec2(9.), hs=vec2(1.), cel=vec2(0.); float cz=zaad;
    vec3 kozijn=iKoz==0?C(236.,232.,222.):iKoz==1?C(228.,210.,168.):iKoz==2?C(48.,78.,64.):C(98.,66.,50.), lijstk=iKoz==1?C(230.,214.,176.):C(234.,229.,217.), houtk=verfkleur(zaad);
    if(huis&&w>1.5){ // verdiepingen en ramen volgen uit goothoogte en gevelbreedte
      float winkelpand=zij?0.:step(abs(fract(jaar)-.5),.3)*step(3.2,w), et=max(1.,floor(goot/3.05+.5)), eh=goot/et; if(vMaat.y>100.){ et=floor(vMaat.y*.01); eh=goot/et; } bool pui=p.y<eh;
      float ko=pui&&winkelpand>.5?max(1.,floor(w/2.1)):max(1.,floor(w/(${SMAL ? `iVak==7?${SMAL}:` : ''}1.45+float(iVak)*.15+float(iVak*iVak)*.02))), kb=w/ko; cel=vec2(floor(u/kb),floor(p.y/eh)); q=vec2(u-(cel.x+.5)*kb,p.y-(cel.y+.5)*eh);
      bool omlijst=iRand==1||iRand==2||iRand==4;
      float ok=step(cel.y+1.,et+.01)*step(cel.x+1.,ko+.01)*(zij?step(blind?2.:steeg?.42:.72,h2(cel+zaad*3.1)):1.); hs=vec2(min(iRuit==4?1.15:iRuit==5?.90:.60,kb*(iRuit==4||iRuit==5?.36:iLuik>0?.25:.31)),min(1.14,eh*(iRuit==2?.375:iRuit==3?.355:iRuit==4?.25:.34))*(cel.y>1.5?(iRuit==2?.76:.86):1.)); diepte=iRuit==4?.09:.17; q.y+=.02;
      if(pui){ if(winkelpand>.5){ winkel=1.; if(h1(zaad*6.3)<.34) houtk=C(236.,229.,212.); kozijn=min(houtk*1.25,vec3(.86)); deur=step(abs(cel.x-floor(h1(zaad*8.)*ko)),.1);
          if(ko<1.5){ float re=step(.5,h1(zaad*8.)), db=1.42, du=re>.5?w-u:u; deur=step(du,db); kb=deur>.5?db:w-db; q.x=u-(deur>.5?(re>.5?w-db*.5:db*.5):(re>.5?kb*.5:db+kb*.5)); } // een smalle winkel: naast het raam een deur
          if(deur>.5){ hs=vec2(min(.54,kb*.5-.18),eh*.375); q.y+=eh*.065; diepte=.5; } else { hs=vec2(kb*.5-.18,eh*.305); q.y+=eh*.005; diepte=.22; } }
        else { hs.y=min(1.0,eh*.33); if(!zij&&cel.x==floor(h1(zaad*8.)*ko)){ deur=1.; hs=vec2(min(.52,kb*.34),eh*.40); q.y+=eh*.085; diepte=.32; } } }
      if(p.y>goot&&w>3.){ q=vec2(u-w*.5,p.y-goot-1.05); hs=vec2(.42,.62); ok=zij?0.:1.; cel=vec2(0.,9.); diepte=.15; winkel=deur=0.; }
      bol=deur>.5?0.:winkel>.5?(h1(zaad*5.9)<.3?.26:0.):iBoog==1?.16:iBoog==2?hs.x*.92:iBoog==3?.06:0.;
      cz=h2(cel+zaad*7.); raam=ok; brandt=step(winkel>.5?.12:.42,cz);
      if(winkelpand>.5&&p.y<eh*.97){ // geschilderde houten pui: pilasters op een voet, panelen onder en naast het glas, een fries en een kroonlijst met lood erop
        float tp=eh*.825, pil=.125-abs(abs(q.x)-kb*.5), kr=p.y-eh*.905, rf=max(fw.x,.004); rel*=.05; basis=houtk*(.92+.16*ruis(vec2(u*43.,p.y*1.4)))*mix(.80,1.,smoothstep(.1,.8,p.y+.4*vlek));
        vec2 pm, ph; if(p.y>tp){ pm=vec2(0.,(tp+eh*.905)*.5); ph=vec2(9.,(eh*.905-tp)*.5-.035); } else if(pil>0.){ pm=vec2(kb*.5,(tp+.42)*.5); ph=vec2(.066,(tp-.42)*.5-.13); }
        else if(deur>.5){ float ho=step(.86,p.y); pm=vec2((kb*.5-.125+hs.x)*.5,mix(.5,(.9+tp)*.5,ho)); ph=vec2((kb*.5-.125-hs.x)*.5-.05,mix(.27,(tp-.9)*.5-.07,ho)); } else { pm=vec2(0.,eh*.095+.09); ph=vec2(kb*.5-.2,eh*.095-.14); }
        vec2 pd=vec2(abs(q.x)-pm.x,p.y-pm.y), pa=abs(pd)-ph; float pe=ph.x<.02?9.:max(pa.x,pa.y), ring=smoothstep(-.034-rf,-.034+rf,pe)*smoothstep(rf,-rf,pe);
        rel+=ring*(pa.x>pa.y?vec2(-sign(pd.x*q.x),0.):vec2(0.,-sign(pd.y)))*.75; ao*=1.-.38*smoothstep(.018+rf,.0,abs(pe+.034))*dicht; // de schuine kant van een paneel vangt licht of ligt in de schaduw
        ao*=1.-.42*smoothstep(-.06,.0,pil)*step(pil,0.)*step(p.y,tp); float voet=step(p.y,.42)*step(-.02,pil); basis*=1.+.14*voet; rel.y+=.8*voet*lijn(p.y-.40,.02,fw.y)-.7*step(0.,pil)*lijn(p.y-tp+.06,.035,fw.y);
        ao*=1.-.48*smoothstep(-.20,.0,kr)*step(kr,0.); if(kr>0.){ float tr=fract(kr/(eh*.0325)); rel.y+=mix(-.75,.35,smoothstep(.45,.6,tr)); basis*=1.06+.10*tr; } basis=mix(basis,C(150.,156.,160.)*(.8+.3*vlek),step(eh*.958,p.y)); basis=mix(basis,C(112.,112.,110.)*(.75+.35*txl),smoothstep(.16,.13,p.y)); }
      else if(ok>.5&&winkel<.5){
        vec2 qb=boogje(q,bol,hs.x); float bo=qb.y-hs.y, zijk=abs(q.x)-hs.x, naast=smoothstep(.17+fw.x,.15,zijk);
        // strek of boog boven het raam: schuin gezette stenen, bij latere gevels met witte blokken
        float strek=iRand==7?0.:naast*smoothstep(-.01,.01,bo)*smoothstep(.27,.25,bo)*dicht, ks=(q.x/(1.+max(bo,0.)*.9))/.072+.5, kop=abs(fract(ks)-.5);
        vec3 lat=basis*vec3(1.16,1.06,.98)*mix(1.,.72,smoothstep(.40,.48,kop)*smoothstep(.03,.012,fw.x)), blokk=C(226.,214.,190.)*(.7+.3*txl); if(iRand==3||iRand==5) lat=mix(lat,blokk,max(lijn(q.x,.085,fw.x),iBoog==2?0.:smoothstep(-.09,-.07,zijk)));
        if(iRand==6) lat=mix(C(222.,196.,140.),C(56.,98.,82.),step(1.,mod(floor(ks/2.),2.)))*(.7+.3*txl); if(steen>.5||iRand==6) basis=mix(basis,lat,strek);
        if(iRand==3){ float blok=naast*step(-.02,zijk)*step(q.y,hs.y)*smoothstep(.03,.01,abs(mod(q.y+hs.y,.62)-.31)-.10); basis=mix(basis,blokk,blok*dicht); }
        if(omlijst&&deur<.5||deur>.5){ float d=max(zijk,bo), br=iRand==2?.13:iRand==4?.10:.15, om=smoothstep(br+fw.x,br-.01,d); vec3 wit=deur>.5?C(216.,208.,190.):lijstk*.94; bool kapje=iRand==4&&deur<.5;
          if(iRand==2&&deur<.5){ om=max(om,smoothstep(.10+fw.x,.09,abs(q.x)/(1.+max(bo,0.)))*step(0.,bo)*step(bo,.25)); om=max(om,step(abs(zijk-.10),.10)*step(abs(bo+.06),.19)); } // sluitsteen en oren
          if(kapje) om=max(om,max(smoothstep(.27+fw.x,.26,zijk)*step(abs(bo-.27),.075),step(abs(zijk-.13),.055)*step(abs(bo-.04),.16)));
          om*=step(-hs.y-.02,q.y); basis=mix(basis,wit*(.82+.18*smoothstep(.0,.03,abs(d-br*.63)))*(kapje?1.-.4*smoothstep(.10,.0,.195-bo)*step(bo,.195)*step(.1,bo):1.),om*step(0.,d+.02)); ao*=mix(1.,.72,smoothstep(.26,.15,d)*(1.-om)*dicht*.6);
          if(kapje) ao*=1.-.45*smoothstep(.0,.05,.195-bo)*smoothstep(.45,.2,.195-bo)*step(.09,bo)*step(zijk,.26)*(1.-om); }
        float dp=smoothstep(.085,.065,abs(q.y+hs.y+.065))*smoothstep(.14,.12,zijk)*(1.-deur); basis=mix(basis,C(196.,190.,178.)*(.75+.25*txl),dp); float lek=naast*step(q.y,-hs.y-.13), onderl=-(q.y+hs.y+.13); ao*=1.-lek*(.34*smoothstep(.30,.0,onderl)+.20*smoothstep(1.1,.0,onderl)*smoothstep(.45,.85,ruis(vec2(q.x*7.+zaad,q.y*.5)))); }
      if(iBand>0&&!(winkelpand>.5&&pui)&&p.y<goot+(iBand==1?9.:0.)){ float vrij=(1.-vak(q-vec2(0.,.06),hs+vec2(.17,.24),fw)*raam); vec3 bk=C(222.,208.,182.)*(.7+.3*txl);
        if(iBand==1){ float sp=lijn(fract(p.y/.92)*.92-.46,.06,fw.y); basis=mix(basis,bk,sp*.88*(1.-smoothstep(.02,.1,fw.y))*(1.-vak(q,hs+.15,fw)*raam)); }
        else if(iBand==2){ float yb=mod(p.y+eh*.5,eh)-eh*.5, bd=lijn(yb+.03,.085,fw.y)*step(eh*.5,p.y)*step(p.y,goot-.5); basis=mix(basis,steen>.5?bk:basis*1.12,bd*.9); ao*=1.-.35*smoothstep(-.32,-.12,yb)*step(yb,-.115)*step(eh*.5,p.y)*dicht; }
        else if(!zij){ float hk=min(u,w-u), hb=.30+.16*step(.5,fract(p.y/.88)), vg=lijn(mod(p.y,.44)-.22,.014,fw.y)*(1.-smoothstep(.01,.05,fw.y)); basis*=1.-.34*vg*(pui?1.:step(hk,hb))*vrij; basis=mix(basis,basis*1.10,smoothstep(hb,hb-.01,hk)); ao*=1.-.25*smoothstep(.05,.0,hk-hb)*step(hb,hk)*dicht; } }
      if(iLuik>0&&ok>.5&&winkel<.5&&deur<.5&&!zij&&p.y<goot&&kb>hs.x*3.9){ // hele luiken, of halve onder aan een kruiskozijn: rood met wit, de kleuren van Gouda
        vec2 lm=vec2(hs.x*.46,iLuik>1?hs.y*.56:hs.y), l=vec2(abs(q.x)-hs.x*1.52,q.y+(iLuik>1?hs.y-lm.y:0.)), zl=l/lm; float lu=vak(l,lm,fw), pl=smoothstep(.0,.03,abs(max(abs(l.x)-hs.x*.33,abs(abs(l.y)-lm.y*.5)-lm.y*.38)));
        vec3 lk=iLuik==2?mix(C(186.,36.,40.),C(238.,233.,222.),smoothstep(-.05,.05,abs(zl.x)-abs(zl.y)))*(.8+.2*smoothstep(1.,.9,max(abs(zl.x),abs(zl.y)))):houtk*(.8+.3*pl); basis=mix(basis,lk,lu); ao*=1.-.3*vak(l-vec2(.03,-.05),lm+.02,fw+.03)*(1.-lu); }
      // plint, muurankers en regenpijp
      if(!(winkelpand>.5&&pui)){ float pl=smoothstep(.5,.48,p.y); basis=mix(basis,steen>.5&&h1(zaad*4.1)>.4?C(126.,126.,124.)*(.6+.4*txl):basis*.62,pl*.85); }
      if(steen>.5&&jaar<1850.&&et>1.5&&!(winkelpand>.5&&pui)){ vec2 an=vec2(mod(u+kb*.5,kb)-kb*.5,mod(p.y+eh*.5-.12,eh)-eh*.5); float ak=step(eh*.8,p.y)*step(.4,min(u,w-u))*step(p.y,goot-.2); basis=mix(basis,vec3(.012),ak*max(vak(an,vec2(.024,.30),fw),vak(an,vec2(.085,.022),fw))); ao*=1.-.35*ak*vak(an-vec2(.03,-.05),vec2(.035,.30),fw+.02); }
      if(!zij&&w>3.&&h1(zaad*12.7)<.62&&p.y<goot){ float rp=u-.17, r=.05, m=lijn(rp,r,fw.x); basis=mix(basis,mix(C(132.,140.,138.),houtk,step(.5,h1(zaad*3.3)))*(1.-.25*lijn(fract(p.y/1.9)*1.9-.9,.03,fw.y)),m); nl=normalize(mix(n,n+T*rp/r*1.2,m)); ao*=1.-.4*smoothstep(.17,.04,abs(rp+.05))*(1.-m); }
      ao*=1.-.45*smoothstep(.035,.0,min(u,w-u))*dicht;
    }
    if(uSneeuw>.5&&huis&&!zij&&w>2.5&&goot>3.&&h1(zaad*6.1+.3)<.62){ // kerst: lampjes als ijspegels onder de dakrand
      vec2 l=vec2(u/.2,(goot-.52-p.y)/.16); float r=max(.021,px*.55), a=smoothstep(r,r*.25,length((fract(l)-.5)*vec2(.2,.16)))*min(1.,.0011/(r*r)); a=mix(a,.055,smoothstep(.035,.09,px));
      gloed+=C(255.,200.,118.)*(.35+5.*uLampen)*a*step(0.,l.y)*step(l.y,1.+floor(h1(floor(l.x)*1.37+zaad)*4.))*step(.12,min(u,w-u)); }
    // ---- in de diepte kijken
    vec2 qh=glasin>.5?q:boogje(q,bol,hs.x); float inR=glasin>.5?raam:vak(qh,hs,fw)*raam;
    if(inR>.001){ float zicht=smoothstep(.12,.03,px); vec2 g=q+kijk*diepte*zicht, gb=glasin>.5?g:boogje(g,bol,hs.x), hg=hs; float bin; // op het glas, anders op de dagkant
      if(glasin>.5){ float tg=goot-pow(min(abs(g.x)/hs.x,1.),1.7)*hs.x*1.45-(goot+jaar)*.5; bin=step(abs(g.x),hs.x)*step(g.y,tg)*step(-hs.y,g.y); } else bin=vak(gb,hg,fw);
      vec3 dag=klei(glasin>.5?C(188.,180.,162.)*(.75+.25*txl):basis*.78); vec2 rz=vec2(.065)+fw*.5; float raamhout=glasin>.5?0.:1.-vak(gb,hg-rz,fw*.7);
      if(deur<.5&&glasin<.5){ if(winkel<.5){ raamhout=max(raamhout,roeden(g,hg,iRuit,fw,smoothstep(.05,.015,fw.x))); }
        else { raamhout=max(raamhout,lijn(g.y-hg.y*.52,.035,fw.y*.8)); float bv=step(hg.y*.52,g.y), rs=h1(zaad*5.3+.4); raamhout=max(raamhout,bv*lijn(mod(g.x+.2,rs<.4?.4:rs<.7?.22:hg.x)-(rs<.4?.2:rs<.7?.11:hg.x*.5),.013,fw.x*.7)); } }
      if(glasin>.5){ // stenen montants en maaswerk in de kop
        float nl_=hs.x>1.7?4.:hs.x>1.1?3.:2., bs=hs.x*2./nl_, ys=hs.y-hs.x*1.45, m=lijn(mod(g.x+hs.x+bs*.5,bs)-bs*.5,.075,fw.x)*step(g.y,ys+hs.x*.35); float xh=(abs(g.x)-hs.x*.5)/(hs.x*.5), sub=ys+hs.x*.62*(1.-pow(min(abs(xh),1.),1.8));
        m=max(m,lijn((g.y-sub)*.75,.075,fw.y)*step(ys-.1,g.y)); vec2 oc=vec2(g.x,g.y-ys-hs.x*.80); m=max(m,lijn(length(oc)-hs.x*.30,.065,px)); float ro=length(oc)/hs.x; if(ro<.3) m=max(m,lijn(sin(atan(oc.x,oc.y)*2.)*ro*hs.x,.05,px)*.9); raamhout=max(m,lijn(mod(g.y+hs.y,1.25)-.62,.022,fw.y)*.8); kozijn=C(196.,188.,170.); }
      // glas: spiegelt de lucht, en daarachter een kamer, etalage of een geschilderd raam
      vec3 r=reflect(V,n); { vec2 rk=floor(g/vec2(hs.x*.5,hs.y*.34)+20.); float rz=h2(rk+cz*31.); r=normalize(r+(vec3(h1(cz*91.),h1(cz*47.),h1(cz*33.))-.5)*.05+(vec3(h1(rz*17.),h1(rz*29.),h1(rz*41.))-.5)*.045*zicht+(vec3(ruis(g*5.+cz*30.),ruis(g*4.+cz*50.),.5)-.5)*.03*zicht); } // oud glas hangt per ruitje net iets anders en golft een beetje
      float fr=.05+.95*pow(1.-max(-dot(V,n),0.),4.5);
      vec3 vv=volume(p+n*2.), spiegel=inRuit(p,r,clamp(log2(px*40.),1.2,4.)); spiegel+=uGloed*pow(max(dot(r,uZon),0.),240.)*9.*zs;
      vec3 glasK; float aan=brandt*(winkel>.5?1.:smoothstep(1.-uLampen*1.1,1.-uLampen*1.1+.12,cz*1.05));
      if(glasin>.5){ vec2 gu=vec2(.5+g.x/(hs.x*2.),.5-g.y/(hs.y*2.)); glasK=plaatFijn(gu,12.+floor(cz*1.999),px/(hs.x*2.))*(.10+2.3*uLampen); fr*=.5; }
      else { vec2 gu=inKamer(g,kijk,hg,winkel>.5?.5:1.7); if(winkel<.5&&h1(cz*83.)<.5) gu.x=1.-gu.x; float pf=px/(max(hg.x,hg.y)*2.44);
        if(winkel>.5) glasK=plaatFijn(gu,5.+floor((fract(jaar)-.26)/.08),pf)*(.40+2.6*uLampen)*mix(.12,1.,aan); else { float kn=floor(h1(cz*61.)*3.99); glasK=plaatFijn(gu,kn,pf)*mix(.14,.55+2.6*uLampen,aan); }
        glasK*=mix(vec3(1.),vec3(1.12,.94,.74),.6*aan); if(deur<.5&&winkel<.5){ // gordijnen: opzij geschoven, dunne vitrage, of een rolgordijn half omlaag
          float gt=h1(cz*21.), gp=.5+.5*sin(g.x*46.+sin(g.x*13.+cz*9.)*2.), dek=gt<.30?0.:gt<.58?smoothstep(.50,.64,abs(g.x)/hg.x+.05*gp):gt<.82?.50+.22*gp:smoothstep(.0,.012,g.y-hg.y*(h1(cz*77.)*1.3-.55));
          vec3 stf=gt<.58?mix(C(206.,196.,178.),C(150.,96.,72.),step(.5,h1(cz*37.))):C(226.,222.,212.); glasK=mix(glasK,stf*((.13+.42*aan)*vec3(1.,.90,.78)+vv.x*.10*uHemelS)*(.72+.36*gp),dek*(gt<.58?.92:gt<.82?1.:.95)); }
        if(winkel<.5&&deur<.5&&(iRuit==5&&g.y>hg.y*.42||iRuit==3&&g.y>hg.y*.2)){ vec2 lr=iRuit==5?vec2(g.x/.17,g.y/.17):vec2(g.x+g.y,g.x-g.y)/.13; float ld=smoothstep(.38,.47,max(abs(fract(lr.x)-.5),abs(fract(lr.y)-.5)))*smoothstep(.06,.015,fw.x), kk=h2(floor(lr)+zaad); if(iRuit==5) glasK*=mix(vec3(1.),kk<.3?vec3(1.5,1.05,.35):kk<.5?vec3(.55,1.15,.6):kk<.6?vec3(1.5,.5,.4):vec3(1.15),.8); glasK*=1.-.75*ld; } } // glas in lood boven in het raam
      if(uSneeuw>.5&&deur<.5&&winkel<.5&&glasin<.5&&h1(cz*53.)<.4){ // kaarsenboog op de vensterbank
        float i=clamp(floor(g.x/.1+.5),-3.,3.); vec2 kq=vec2(g.x-i*.1,g.y+hg.y-.33-(3.-abs(i))*.065); float fl=max(.021,px*.6), vlam=smoothstep(1.,.1,length(kq/vec2(fl,fl*1.8)))*min(1.,.0009/(fl*fl)); float by=g.y+hg.y-.17-.195*(1.-g.x*g.x/.12);
        glasK=mix(glasK,vec3(.03,.02,.015),(1.-smoothstep(.016,.016+px,abs(by)))*step(abs(g.x),.34)); glasK=mix(glasK,C(236.,226.,204.)*(.25+uLampen),vak(kq+vec2(0.,.085),vec2(.011,.055),fw)); glasK+=C(255.,176.,84.)*(.3+uLampen)*(vlam*9.+.55*exp(-dot(kq,kq)*70.)); }
      vec3 glas=mix(glasK,spiegel,clamp(fr*1.1+.06*(1.-uLampen),0.,1.)*(glasin>.5?.55:.92));
      vec3 hout=(deur>.5?houtk*1.25:kozijn); float dl=deur>.5?1.:raamhout; if(deur>.5){ vec2 pn=vec2(abs(g.x)-hg.x*.45,abs(g.y)-hg.y*.38); hout*=.76+.24*smoothstep(.0,.04,abs(max(abs(pn.x)-hg.x*.28,abs(pn.y)-hg.y*.26))); float bv=step(hg.y*.62,g.y); dl=mix(1.,raamhout,bv); if(winkel>.5) dl=max(raamhout,step(g.y,-hg.y*.55));
        float kp=winkel>.5?vak(g-vec2(hg.x-.036,-.06),vec2(.013,.12),fw):max(vak(g-vec2(hg.x-.075,-.12),vec2(.024),fw),vak(g-vec2(0.,-.02),vec2(.125,.024),fw)*step(.25,h1(zaad*3.7))); hout=mix(hout,C(214.,172.,92.),kp*zicht); } // koperen knop en brievenbus
      hout=klei(hout); vec3 feest=vec3(0.);
      if(uSneeuw>.5&&deur>.5&&h1(zaad*7.7)<.85){ // krans op de deur
        vec2 kr=g-vec2(0.,hg.y*.14); float r=length(kr), a=atan(kr.y,kr.x), ring=1.-smoothstep(-px,px,abs(r-.19)-.055-.016*sin(a*11.)-.010*sin(a*23.+1.)), strik=max(vak(vec2(abs(kr.x)-.055,kr.y+.2),vec2(.05,.032),fw),vak(vec2(abs(kr.x)-.035,kr.y+.28),vec2(.02,.07),fw));
        hout=mix(hout,C(46.,92.,56.)*(.6+.7*ruis(kr*70.)),ring); hout=mix(hout,C(186.,36.,38.),strik); dl=max(dl,max(ring,strik)); float lr=max(.013,px*.6); feest=C(255.,204.,124.)*(.3+5.*uLampen)*smoothstep(lr,lr*.3,length(vec2((fract(a*1.2732)-.5)*.149,r-.19)))*min(1.,.0004/(lr*lr)); }
      float zd=zs*smoothstep(-.05,.25,hs.y-g.y-diepte*uZon.y/max(dot(n,uZon),.25)*1.); // het kozijn vangt schaduw van de rand
      vec3 lichtR=schijn(n,p,vv,zd)*(.72+.28*smoothstep(.0,.35,min(hs.x-abs(g.x),hs.y-g.y)));
      vec3 binnenK=mix(glas,hout*lichtR,clamp(dl,0.,1.))+feest;
      // dagkant: de zijkant van het gat in de muur
      vec2 over=abs(gb)-hg; vec3 dn=glasin>.5?(abs(g.x)>hs.x?-sign(g.x)*T:g.y<-hs.y?vec3(0.,1.,0.):normalize(vec3(0.,-.6,0.)-sign(g.x)*T*.8)):over.x>over.y?-sign(g.x)*T:vec3(0.,g.y>0.?-1.:1.,0.); vec3 dagK=dag*schijn(dn,p,vv,zs*.8);
      vec3 vol=mix(dagK,binnenK,bin); vec3 muurK=klei(basis)*ao*schijn(normalize(nl+T*rel.x+vec3(0.,rel.y,0.)),p,vv,zs)+gloed; vec3 uitK=mix(muurK,vol,inR);
      if(uSneeuw>.5&&deur<.5&&glasin<.5&&winkel<.5){ float dik=.035+.045*ruis(vec2(u*5.+zaad*9.,cel.y)), kap=smoothstep(dik+fw.y,dik-.012,q.y+hs.y)*step(-hs.y,q.y)*(1.-uEffen); uitK=mix(uitK,C(238.,243.,252.)*schijn(normalize(n+vec3(0.,1.2,0.)),p,vv,zs),kap); } // een randje sneeuw op de vensterbank
      gl_FragColor=af(mist(uitK,p),p); return; }
    if(uSneeuw>.5){ float hv=.04+.42*pow(wolk(vec2(u*.8,zaad*3.)),1.5), op_=max(smoothstep(hv,hv-.05,p.y+(sh-.5)*.06),smoothstep(hv+.55,hv-.1,p.y)*.20*smoothstep(.35,.75,sh)); if(uEffen<.5) op_=max(op_,smoothstep(.70,.86,wolk(vec2(u*1.1+zaad*3.,p.y*1.3))+sg.y*.25)*.22); basis=mix(basis,C(240.,244.,252.),op_); rel*=1.-op_*.7; } // opgewaaid tegen de plint
    ao*=.72+.28*smoothstep(.0,.9,p.y);
    if(soort>2.5){ // kademuur: baksteen met een hardstenen rand, onderaan nat en groen van de alg
      float alg=wolk(vec2(p.x+p.z,p.y*2.)*1.3); basis=mix(C(134.,104.,90.)*tx,C(156.,150.,138.)*(.7+.3*txl),step(-.16,p.y))*(.75+.4*alg); basis=mix(basis,C(74.,92.,42.),smoothstep(-.45,-1.0,p.y+alg*.5-.25)*.75); basis*=mix(.40,1.,smoothstep(-1.12,-.85,p.y)); ao=1.; }
    nl=normalize(nl+T*rel.x+vec3(0.,rel.y,0.)); // steen vangt strijklicht
    vec3 v0=volume(p+n*1.9); basis=klei(basis); gl_FragColor=af(mist(basis*ao*schijn(nl,p,v0,zs)+gloed,p),p); return;
  } else { // ---- dak
    vec2 fw=max(fwidth(dq),vec2(.004)); float dicht=smoothstep(.13,.03,max(fw.x,fw.y)); zonBias=.22;
    if(plat){ // plat dak: donker dakleer of grind, met waterkringen, mos en een lichtere rand waar het leer omhoog loopt
      float grind=step(.45,h1(zaad*2.9)), kr=wolk(dq*.16+zaad*3.), kring=smoothstep(.05,.0,abs(kr-.52))*.5+smoothstep(.50,.62,kr), korrel=ruis(dq*19.)*.6+ruis(dq*41.)*.4;
      basis=mix(mix(C(84.,84.,86.),C(110.,108.,106.),h1(zaad*7.)),mix(C(146.,136.,122.),C(172.,160.,142.),h1(zaad*7.)),grind)*(.86+.28*wolk(dq*1.7+zaad*3.)); basis*=mix(1.,.62+.76*korrel,(.35+.65*grind)*smoothstep(.10,.025,max(fw.x,fw.y)));
      basis*=1.-.30*kring; basis=mix(basis,C(104.,112.,66.),smoothstep(.60,.74,wolk(dq*.5+zaad*8.))*.45); nl=normalize(n+vec3(ruis(dq*17.)-.5,0.,ruis(dq*17.+7.)-.5)*.5*dicht+vec3(sg.x,0.,-sg.y)*.4); }
    else {
      basis=lei?mix(C(82.,87.,95.),C(104.,106.,108.),h1(zaad)):iDak==1?mix(C(82.,82.,84.),C(104.,102.,100.),h1(zaad)):iDak==2?mix(C(116.,74.,58.),C(134.,92.,74.),h1(zaad)):mix(C(156.,74.,50.),C(178.,92.,62.),h1(zaad)); if(icoon) basis=ik<.5?C(82.,88.,98.):ik<1.5?C(190.,92.,58.):ik<2.5?C(88.,95.,103.):ik<3.5?C(122.,82.,68.):ik<4.5||(ik>5.5&&ik<6.5)?C(170.,84.,56.):ik<5.5?C(84.,88.,94.):ik<7.5?C(82.,88.,98.):C(76.,83.,92.);
      nl=normalize(n+(t*sg.x+b*sg.y)*(lei?.55:.34));
      if(lei){ basis*=tx*mix(.7,1.,smoothstep(.1,.5,sh)); glans=.38; basis*=.84+.3*wolk(dq*.35+zaad*2.); }
      else { basis*=tx*mix(.55,1.,smoothstep(.05,.55,sh)); basis*=.80+.36*wolk(dq*.35+zaad*2.); glans=iDak==1?.40:.16; }
      float mos=smoothstep(.56,.82,wolk(dq*vec2(.7,.5)+zaad*5.))*smoothstep(.3,-.6,dot(n,uZon)); basis=mix(basis,C(112.,120.,74.),mos*.5); }
    if(uSneeuw>.5){ float dik=uEffen>.5?1.:smoothstep(.10,.36,.58+(wolk(vec2(dq.x*.85+wolk(dq*.55+zaad)*1.1,dq.y*.15)+zaad*4.)-.5)*1.25-sh*.32+(plat?.4:0.)), sn=smoothstep(.25,.6,n.y+.18*wolk(dq*.8))*dik; basis=mix(basis,C(240.,244.,252.)*(.92+.12*wolk(dq*2.1)),sn); nl=normalize(mix(nl,normalize(n+(nl-n)*.35),sn)); glans*=1.-sn; } // de sneeuw glijdt in banen langs de helling omlaag, en de toppen van de pannen komen er het eerst door
  }
  basis=klei(basis);
  vec3 v=max(volume(p+n*1.6),volume(p+n*3.6)*.85); float z=zonlicht(p,n,zonBias)*smoothstep(-.03,.15,dot(n,uZon)); vec3 k=basis*ao*schijn(nl,p,v,z);
  vec3 rd=reflect(V,nl); k+=uZonK*z*glans*pow(max(dot(rd,uZon),0.),24.)*.5+glans*.3*hemelBasis(rd)*pow(1.-max(-dot(V,nl),0.),3.);
  gl_FragColor=af(mist(k+gloed,p),p);
}`,
};
