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
vec3 verfkleur(float z){ float a=h1(z*5.3); return a<.24?C(48.,88.,72.):a<.44?C(56.,76.,110.):a<.58?C(132.,54.,50.):a<.68?C(214.,206.,186.):a<.80?C(84.,90.,96.):a<.90?C(62.,110.,116.):C(120.,74.,48.); }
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

vec3 klei(vec3 b){ return uSneeuw>.5?mix(b*1.12+.02,C(226.,222.,216.)*(.80+.34*dot(b,vec3(.3,.5,.2))),.42):b; } // pijpaarde: een waas van witte klei, met de eigen kleur van het huis eronder

void main(){
  vec3 n=normalize(vN), p=vP, gloed=vec3(0.), basis; if(!gl_FrontFacing) n=-n;
  vec3 naar=p-uCam; float ver=length(naar); vec3 V=naar/ver;
  float zaad=vPand.x, soort=vPand.y, ik=soort-10., u=vU, w=vMaat.x, goot=vMaat.y, jaar=vMaat.z;
  float glans=0., ao=1., zonBias=.05; vec3 nl=n; bool muur=w>.01, zij=w>500., steeg=w>1500.&&w<2500., blind=w>2500., plat=abs(n.y)>.97; if(zij) w-=blind?3000.:steeg?2000.:1000.;
  vec3 pz=p+n*.6; // een kroonlijst steekt uit en staat dus vóór de muur op de kaart; kijk daar voorbij, anders krijgt de schaduw tandjes
  bool icoon=ik>-.5; if(icoon) soort=0.; // een bekend pand houdt zijn eigen kleuren
  bool kerk=soort>.5&&soort<1.5, huis=soort<.5, hoogK=kerk&&jaar>99.; if(hoogK) jaar-=100.;
  int code=vPand.y<-.5?int(-vPand.y)-1:4481, iMuur=code&31, iDak=(code>>5)&3, iVak=(code>>7)&7, iBoog=(code>>10)&3, iRuit=(code>>12)&7, iKoz=(code>>15)&3, iRand=(code>>17)&7, iLuik=(code>>20)&3, iBand=(code>>22)&3; // zie src/stad/stijlen.ts
  float steen=kerk?1.:icoon?(ik<.5||(ik>2.5&&ik<3.5)?0.:1.):iMuur<11?1.:0.;
  bool lei=!muur&&!plat&&((soort>.5&&soort<2.5)||(icoon?ik<.5||(ik>1.5&&ik<2.5):iDak==3));
  // eerst kiezen welke textuur, dan één keer lezen
  vec3 t=plat?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), b=cross(n,t); if(b.y<0.) b=-b; vec2 dq=vec2(dot(p,t),dot(p,b)); float laag=0.; vec2 uvT;
  if(muur){ laag=kerk?(hoogK?0.:2.):steen>.5||soort>2.5||(!icoon&&iMuur<16)?0.:1.; uvT=vec2(u+h1(zaad)*9.,-p.y)/(laag<.5?2.4:laag<1.5?3.6:2.7); } else { laag=lei?3.:1.; uvT=vec2(dq.x,-dq.y)/(lei?4.1:4.6)+h1(zaad)*vec2(5.,3.); }
  vec3 tx=plaat(uvT,laag)*2.; float txl=dot(tx,vec3(.3,.5,.2));
  if(muur){
    vec3 T=normalize(vec3(-vN.z,0.,vN.x)); vec2 kijk=vec2(dot(V,T),V.y)/max(-dot(V,n),.12); // u loopt langs T
    vec2 fw=max(fwidth(vec2(u,p.y)),vec2(.004)); float dicht=smoothstep(30.,6.,ver), px=max(fw.x,fw.y);
    basis=kerk?(hoogK?C(176.,128.,106.):C(198.,190.,172.)):icoon?(ik<.5?C(234.,229.,218.):ik<1.5?C(176.,152.,118.):ik<2.5?C(150.,98.,76.):ik<3.5?C(166.,154.,130.):ik<4.5?C(152.,90.,68.):C(140.,98.,80.)):vVerf*(.90+.22*h1(zaad*3.1+7.));
    float vlek=wolk(vec2(u*.42+zaad*3.,p.y*.34)), regen=wolk(vec2(u*2.7+zaad,p.y*.16)), nat=smoothstep(1.5,.0,p.y+vlek*.9-.3);
    basis*=mix(vec3(1.),tx,laag<.5?(!icoon&&huis&&iMuur>10?.42:.95):.9); // verf vult de voegen
    basis*=.80+.38*vlek;
    basis*=mix(vec3(1.),vec3(.70,.69,.68),smoothstep(.52,.82,regen)*(steen>.5?.42:.55)*(zij?1.25:1.)); basis=mix(basis,basis*vec3(.60,.64,.58),nat*.8);
    if(zij&&steen>.5){ float kalk=smoothstep(.60,.70,wolk(vec2(u*.3+zaad*9.,p.y*.42+4.))); basis=mix(basis,mix(basis,C(206.,194.,176.)*(.7+.3*txl),.5),kalk*.7); } // resten van oude witkalk
    float raam=0., diepte=0., brandt=0., deur=0., winkel=0., glasin=0., bol=0.; vec2 q=vec2(9.), hs=vec2(1.), cel=vec2(0.); float cz=zaad;
    vec3 kozijn=iKoz==0?C(236.,232.,222.):iKoz==1?C(228.,210.,168.):iKoz==2?C(48.,78.,64.):C(98.,66.,50.), lijstk=iKoz==1?C(230.,214.,176.):C(234.,229.,217.), houtk=verfkleur(zaad);
    if(huis&&w>1.5){ // verdiepingen en ramen volgen uit goothoogte en gevelbreedte
      float winkelpand=zij?0.:step(abs(fract(jaar)-.5),.3)*step(3.2,w), et=max(1.,floor(goot/3.05+.5)), eh=goot/et; bool pui=p.y<eh;
      float ko=pui&&winkelpand>.5?max(1.,floor(w/2.1)):max(1.,floor(w/(1.45+float(iVak)*.15+float(iVak*iVak)*.02))), kb=w/ko; cel=vec2(floor(u/kb),floor(p.y/eh)); q=vec2(u-(cel.x+.5)*kb,p.y-(cel.y+.5)*eh);
      bool omlijst=iRand==1||iRand==2||iRand==4;
      float ok=step(cel.y+1.,et+.01)*step(cel.x+1.,ko+.01)*(zij?step(blind?2.:steeg?.42:.72,h2(cel+zaad*3.1)):1.); hs=vec2(min(iRuit==4?1.15:iRuit==5?.90:.60,kb*(iRuit==4||iRuit==5?.36:iLuik>0?.25:.31)),min(1.14,eh*(iRuit==2?.375:iRuit==3?.355:iRuit==4?.25:.34))*(cel.y>1.5?(iRuit==2?.76:.86):1.)); diepte=iRuit==4?.09:.17; q.y+=.02;
      if(pui){ if(winkelpand>.5){ winkel=1.; hs=vec2(kb*.44,eh*.355); q.y+=eh*.055; diepte=.22; if(h1(zaad*6.3)<.34) houtk=C(236.,229.,212.); kozijn=min(houtk*1.25,vec3(.86)); if(cel.x==floor(h1(zaad*8.)*ko)&&ko>1.){ deur=1.; hs=vec2(min(.56,kb*.4),eh*.42); q.y+=eh*.03; diepte=.5; } }
        else { hs.y=min(1.0,eh*.33); if(!zij&&cel.x==floor(h1(zaad*8.)*ko)){ deur=1.; hs=vec2(min(.52,kb*.34),eh*.40); q.y+=eh*.085; diepte=.32; } } }
      if(p.y>goot&&w>3.){ q=vec2(u-w*.5,p.y-goot-1.05); hs=vec2(.42,.62); ok=zij?0.:1.; cel=vec2(0.,9.); diepte=.15; winkel=deur=0.; }
      bol=deur>.5?0.:winkel>.5?(h1(zaad*5.9)<.3?.26:0.):iBoog==1?.16:iBoog==2?hs.x*.92:iBoog==3?.06:0.;
      cz=h2(cel+zaad*7.); raam=ok; brandt=step(winkel>.5?.12:.42,cz);
      if(winkelpand>.5&&p.y<eh*.97){ // houten pui: stijlen, panelen onder het glas en een lijst erboven
        float pn=smoothstep(.0,.05,abs(max(abs(q.x)-hs.x*.86,abs(p.y-.34)-.17))); basis=houtk*(.74+.4*h2(floor(vec2(u*9.,1.))))*(.75+.25*txl); basis*=mix(1.,.72+.28*pn,step(p.y,.62)); basis*=.80+.20*smoothstep(.0,.06,abs(abs(q.x)-kb*.5+.09)); basis=mix(basis,C(112.,112.,110.),smoothstep(.16,.13,p.y)); }
      else if(ok>.5&&winkel<.5){
        vec2 qb=boogje(q,bol,hs.x); float bo=qb.y-hs.y, zijk=abs(q.x)-hs.x, naast=smoothstep(.17+fw.x,.15,zijk);
        // strek of boog boven het raam: schuin gezette stenen, bij latere gevels met witte blokken
        float strek=iRand==7?0.:naast*smoothstep(-.01,.01,bo)*smoothstep(.27,.25,bo)*dicht, ks=(q.x/(1.+max(bo,0.)*.9))/.072+.5, kop=abs(fract(ks)-.5);
        vec3 lat=basis*vec3(1.16,1.06,.98)*mix(1.,.72,smoothstep(.40,.48,kop)*smoothstep(.03,.012,fw.x)), blokk=C(226.,214.,190.)*(.7+.3*txl); if(iRand==3||iRand==5) lat=mix(lat,blokk,max(lijn(q.x,.085,fw.x),smoothstep(-.09,-.07,zijk)));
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
    } else if(kerk){ // Sint-Jan: hoge gotische ramen; top en onderkant komen per muur mee
      float ko=max(1.,floor(w/9.)), kb=w/ko, x=u-(floor(u/kb)+.5)*kb, br=min(2.7,kb*.27), A=br*1.45, top=goot-pow(min(abs(x)/br,1.),1.7)*A;
      if(goot>.1){ float h=(goot+jaar)*.5; q=vec2(x,p.y-h); hs=vec2(br,(goot-jaar)*.5); raam=step(abs(x),br)*step(p.y,top)*step(jaar,p.y); diepte=.55; glasin=1.; cz=h2(vec2(floor(u/kb),dot(n.xz,vec2(31.,17.))+floor(goot*3.))); brandt=1.;
        float d=max(abs(x)-br,p.y-goot+pow(min(abs(x)/br,1.12),1.7)*A); d=p.y<jaar?9.:d; float om=step(0.,d)*step(d,.46); basis=mix(basis,C(208.,200.,182.)*(.75+.25*txl),om); nl=normalize(mix(n,n-T*sign(x)*(fract(d*4.4)-.5)*1.5,om*dicht)); ao*=1.-.4*om*smoothstep(.34,.5,abs(fract(d*4.4)-.5)); ao*=1.-.35*smoothstep(.62,.46,d)*(1.-om)*step(0.,d);
        float dp=smoothstep(.2,.18,abs(p.y-jaar+.17))*step(abs(x),br+.35); basis=mix(basis,C(204.,196.,178.),dp); ao*=1.-.45*step(p.y,jaar-.36)*smoothstep(1.4,.36,jaar-p.y)*step(abs(x),br+.3); }
      if(hoogK){ float hk=min(u,w-u); basis=mix(basis,C(200.,192.,174.)*(.7+.3*txl),step(hk,.34+.2*step(.5,fract(p.y/.7)))*step(1.2,w)); }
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
      vec3 r=reflect(V,n); r=normalize(r+(vec3(h1(cz*91.),h1(cz*47.),h1(cz*33.))-.5)*.05); float fr=.05+.95*pow(1.-max(-dot(V,n),0.),4.5);
      vec3 spiegel=hemelBasis(vec3(r.x,abs(r.y)+.02,r.z)); vec3 vv=volume(p+n*2.); spiegel*=mix(.35,1.,clamp(vv.x*1.7-.1,0.,1.)); spiegel+=uGloed*pow(max(dot(r,uZon),0.),180.)*7.*zonlicht(pz,n,.05);
      vec3 glasK; float aan=brandt*(winkel>.5?1.:smoothstep(1.-uLampen*1.1,1.-uLampen*1.1+.12,cz*1.05));
      if(glasin>.5){ vec2 gu=vec2(.5+g.x/(hs.x*2.),.5-g.y/(hs.y*2.)); glasK=plaatFijn(gu,12.+floor(cz*1.999),px/(hs.x*2.))*(.10+2.3*uLampen); fr*=.5; }
      else { vec2 in_=g+kijk*(winkel>.5?.55:.8); vec2 gu=clamp(vec2(.5+in_.x/(hg.x*2.9),.5-in_.y/(hg.y*2.7)),.02,.98); float pf=px/(hg.x*2.9);
        if(winkel>.5) glasK=plaatFijn(gu,5.+floor((fract(jaar)-.26)/.08),pf)*(.40+2.6*uLampen)*mix(.12,1.,aan); else { float kn=floor(h1(cz*61.)*3.99); glasK=plaatFijn((vec2(mod(kn,2.),floor(kn*.5))+gu)*.5,11.,pf*.5)*mix(.14,.55+2.6*uLampen,aan); }
        glasK*=mix(vec3(1.),vec3(1.12,.94,.74),.6*aan); float gordijn=deur>.5||winkel>.5?0.:smoothstep(.50,.62,abs(g.x)/hg.x+.05*sin(g.x*46.))*step(.45,h1(cz*21.)); glasK=mix(glasK,C(214.,206.,192.)*(.10+.20*aan)*(.8+.2*sin(g.x*46.)),gordijn*.85);
        if(winkel<.5&&deur<.5&&(iRuit==5&&g.y>hg.y*.42||iRuit==3&&g.y>hg.y*.2)){ vec2 lr=iRuit==5?vec2(g.x/.17,g.y/.17):vec2(g.x+g.y,g.x-g.y)/.13; float ld=smoothstep(.38,.47,max(abs(fract(lr.x)-.5),abs(fract(lr.y)-.5)))*smoothstep(.06,.015,fw.x), kk=h2(floor(lr)+zaad); if(iRuit==5) glasK*=mix(vec3(1.),kk<.3?vec3(1.5,1.05,.35):kk<.5?vec3(.55,1.15,.6):kk<.6?vec3(1.5,.5,.4):vec3(1.15),.8); glasK*=1.-.75*ld; } } // glas in lood boven in het raam
      if(uSneeuw>.5&&deur<.5&&winkel<.5&&glasin<.5&&h1(cz*53.)<.4){ // kaarsenboog op de vensterbank
        float i=clamp(floor(g.x/.1+.5),-3.,3.); vec2 kq=vec2(g.x-i*.1,g.y+hg.y-.33-(3.-abs(i))*.065); float fl=max(.021,px*.6), vlam=smoothstep(1.,.1,length(kq/vec2(fl,fl*1.8)))*min(1.,.0009/(fl*fl)); float by=g.y+hg.y-.17-.195*(1.-g.x*g.x/.12);
        glasK=mix(glasK,vec3(.03,.02,.015),(1.-smoothstep(.016,.016+px,abs(by)))*step(abs(g.x),.34)); glasK=mix(glasK,C(236.,226.,204.)*(.25+uLampen),vak(kq+vec2(0.,.085),vec2(.011,.055),fw)); glasK+=C(255.,176.,84.)*(.3+uLampen)*(vlam*9.+.55*exp(-dot(kq,kq)*70.)); }
      vec3 glas=mix(glasK,spiegel,clamp(fr*1.1+.06*(1.-uLampen),0.,1.)*(glasin>.5?.55:.92));
      vec3 hout=(deur>.5?houtk*1.25:kozijn); float dl=deur>.5?1.:raamhout; if(deur>.5){ vec2 pn=vec2(abs(g.x)-hg.x*.45,abs(g.y)-hg.y*.38); hout*=.76+.24*smoothstep(.0,.04,abs(max(abs(pn.x)-hg.x*.28,abs(pn.y)-hg.y*.26))); float bv=step(hg.y*.62,g.y); dl=mix(1.,raamhout,bv); if(winkel>.5) dl=max(raamhout,step(g.y,-hg.y*.55)); }
      hout=klei(hout); vec3 feest=vec3(0.);
      if(uSneeuw>.5&&deur>.5&&h1(zaad*7.7)<.85){ // krans op de deur
        vec2 kr=g-vec2(0.,hg.y*.14); float r=length(kr), a=atan(kr.y,kr.x), ring=1.-smoothstep(-px,px,abs(r-.19)-.055-.016*sin(a*11.)-.010*sin(a*23.+1.)), strik=max(vak(vec2(abs(kr.x)-.055,kr.y+.2),vec2(.05,.032),fw),vak(vec2(abs(kr.x)-.035,kr.y+.28),vec2(.02,.07),fw));
        hout=mix(hout,C(46.,92.,56.)*(.6+.7*ruis(kr*70.)),ring); hout=mix(hout,C(186.,36.,38.),strik); dl=max(dl,max(ring,strik)); float lr=max(.013,px*.6); feest=C(255.,204.,124.)*(.3+5.*uLampen)*smoothstep(lr,lr*.3,length(vec2((fract(a*1.2732)-.5)*.149,r-.19)))*min(1.,.0004/(lr*lr)); }
      float zd=zonlicht(pz,n,.05)*smoothstep(-.05,.25,hs.y-g.y-diepte*uZon.y/max(dot(n,uZon),.25)*1.); // het kozijn vangt schaduw van de rand
      vec3 lichtR=schijn(n,p,vv,zd)*(.72+.28*smoothstep(.0,.35,min(hs.x-abs(g.x),hs.y-g.y)));
      vec3 binnenK=mix(glas,hout*lichtR,clamp(dl,0.,1.))+feest;
      // dagkant: de zijkant van het gat in de muur
      vec2 over=abs(gb)-hg; vec3 dn=glasin>.5?(abs(g.x)>hs.x?-sign(g.x)*T:g.y<-hs.y?vec3(0.,1.,0.):normalize(vec3(0.,-.6,0.)-sign(g.x)*T*.8)):over.x>over.y?-sign(g.x)*T:vec3(0.,g.y>0.?-1.:1.,0.); vec3 dagK=dag*schijn(dn,p,vv,zonlicht(pz,n,.05)*.8);
      vec3 vol=mix(dagK,binnenK,bin); vec3 muurK=klei(basis)*ao*schijn(n,p,vv,zonlicht(pz,n,.05))+gloed; vec3 uitK=mix(muurK,vol,inR);
      gl_FragColor=af(mist(uitK,p),p); return; }
    basis=mix(basis,C(248.,250.,255.),smoothstep(.35,.0,p.y)*.8*uSneeuw);
    ao*=.72+.28*smoothstep(.0,.9,p.y);
    if(soort>2.5){ // kademuur: baksteen met een hardstenen rand, onderaan nat en groen van de alg
      float alg=wolk(vec2(p.x+p.z,p.y*2.)*1.3); basis=mix(C(134.,104.,90.)*tx,C(156.,150.,138.)*(.7+.3*txl),step(-.16,p.y))*(.75+.4*alg); basis=mix(basis,C(74.,92.,42.),smoothstep(-.45,-1.0,p.y+alg*.5-.25)*.75); basis*=mix(.40,1.,smoothstep(-1.12,-.85,p.y)); ao=1.; }
    nl=normalize(nl+T*(txl-1.)*.16*dicht+vec3(0.,(txl-1.)*.10*dicht,0.)); // steen vangt strijklicht
  } else { // ---- dak
    vec2 fw=max(fwidth(dq),vec2(.004)); float dicht=smoothstep(.13,.03,max(fw.x,fw.y)); zonBias=.22;
    if(plat){ basis=mix(C(118.,116.,114.),C(158.,150.,140.),wolk(dq*.4+zaad))*mix(vec3(1.),tx,.9); basis*=.86+.28*wolk(dq*1.7+zaad*3.); }
    else {
      basis=lei?mix(C(88.,98.,110.),C(116.,120.,122.),h1(zaad)):iDak==1?mix(C(70.,74.,82.),C(98.,98.,100.),h1(zaad)):iDak==2?mix(C(116.,74.,58.),C(134.,92.,74.),h1(zaad)):mix(C(156.,74.,50.),C(178.,92.,62.),h1(zaad)); if(kerk) basis=C(112.,124.,134.); if(icoon) basis=ik<.5?C(96.,102.,112.):ik<1.5?C(190.,92.,58.):ik<2.5?C(104.,112.,120.):ik<3.5?C(122.,82.,68.):ik<4.5?C(170.,84.,56.):C(84.,88.,94.);
      if(lei){ basis*=tx; nl=normalize(n+(b+t*.5)*(txl-1.)*.18*dicht); glans=.35; basis*=.84+.3*wolk(dq*.35+zaad*2.); if(kerk){ float st=ruis(vec2(dq.x*2.3,dq.y*.10)), lood=smoothstep(.62,.86,st)*.5; basis=mix(basis,C(196.,202.,204.),lood*.55); } }
      else { vec2 tg=vec2(dq.x/.22,dq.y/.32), tf=fract(tg); float tt=h2(floor(tg)+zaad), gol=cos(tf.x*6.2831853); basis*=mix(1.,.80+.40*tt,dicht*.9); basis*=.84+.3*wolk(dq*.35+zaad*2.); basis*=mix(vec3(1.),tx,.6);
        nl=normalize(n+t*sin(tf.x*6.2831853)*.42*dicht-b*(smoothstep(.75,1.,1.-tf.y))*.5*dicht); basis*=1.-.42*dicht*smoothstep(.80,1.,1.-tf.y); basis*=mix(1.,.86+.14*gol,dicht); glans=.12; }
      float mos=smoothstep(.56,.82,wolk(dq*vec2(.7,.5)+zaad*5.))*smoothstep(.3,-.6,dot(n,uZon)); basis=mix(basis,C(112.,120.,74.),mos*.5); }
    float sn=uSneeuw*smoothstep(.25,.6,n.y+.18*wolk(dq*.8)); basis=mix(basis,C(250.,252.,255.),sn); nl=normalize(mix(nl,n,sn));
  }
  basis=klei(basis);
  vec3 v=volume(p+n*1.3); float z=zonlicht(muur?pz:p,n,zonBias); vec3 k=basis*ao*schijn(nl,p,v,z);
  k+=uZonK*z*glans*pow(max(dot(reflect(V,nl),uZon),0.),24.)*.5+glans*.25*hemelBasis(reflect(V,nl))*pow(1.-max(-dot(V,nl),0.),3.);
  gl_FragColor=af(mist(k+gloed,p),p);
}`,
};
