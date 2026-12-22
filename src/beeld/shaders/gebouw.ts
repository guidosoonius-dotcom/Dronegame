import { gedeeld } from './gedeeld';

// Gevels, daken en kades. Ramen liggen echt terug in de muur: de shader volgt je blik tot op het glas, zonder extra driehoeken.
export const gebouw = {
  vertexShader: /* glsl */ `
attribute vec4 aMuur; attribute vec2 aPand;
varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat; flat varying vec2 vPand;
void main(){ vP=position; vN=normal; vU=aMuur.x; vMaat=aMuur.yzw; vPand=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat; flat varying vec2 vPand; // vaste maten niet mengen: een afrondfout geeft spikkels
float vak(vec2 p, vec2 h, vec2 w){ vec2 d=abs(p)-h; return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y)); }
float lijn(float a, float dik, float w){ return 1.-smoothstep(dik-w,dik+w,abs(a)); }

void main(){
  vec3 n=normalize(vN), p=vP, gloed=vec3(0.), basis; if(!gl_FrontFacing) n=-n;
  vec3 naar=p-uCam; float ver=length(naar); vec3 V=naar/ver;
  float zaad=vPand.x, soort=vPand.y, u=vU, w=vMaat.x, goot=vMaat.y, jaar=vMaat.z;
  float glans=0., ruw=1., ao=1.; vec3 nl=n; float zonBias=.05;
  if(w>.01){ // ---- muur
    vec3 T=normalize(vec3(-vN.z,0.,vN.x)); vec2 kijk=vec2(dot(V,T),V.y)/max(-dot(V,n),.12); // u loopt langs T
    vec2 fw=max(fwidth(vec2(u,p.y)),vec2(.004)); float dicht=smoothstep(26.,5.,ver), zeerdicht=smoothstep(9.,2.,ver);
    bool kerk=soort>.5&&soort<1.5, huis=soort<.5; float steen=kerk?1.:isSteen(zaad);
    basis=kerk?C(170.,104.,80.):steenkleur(zaad,jaar);
    // bakstenen: lagen van 6,5 cm, elke steen een eigen tint
    vec2 st=vec2(u/.22,p.y/.066); st.x+=.5*mod(floor(st.y),2.); vec2 sf=abs(fract(st)-.5); float voeg=max(smoothstep(.44,.5,sf.x),smoothstep(.34,.48,sf.y));
    float tint=h2(floor(st)+zaad), vlek=wolk(vec2(u*.55+zaad*3.,p.y*.4)), regen=wolk(vec2(u*3.1+zaad,p.y*.22));
    basis*=mix(1.,mix(.86+.28*tint,1.22,voeg*.7),steen*zeerdicht)*mix(1.,.93+.14*h2(floor(vec2(st.x*.25,st.y*.25))),steen*dicht);
    basis*=.86+.24*vlek; basis*=mix(vec3(1.),vec3(.80,.78,.76),smoothstep(.55,.85,regen)*.55*(1.-steen*.5));
    float raam=0., rand=0., diepte=0., brandt=0., deur=0., winkel=0., glasin=0.; vec2 q=vec2(9.), hs=vec2(1.); float cz=zaad;
    vec3 kozijn=C(240.,236.,226.), houtk=h1(zaad*5.3)<.4?C(28.,62.,52.):h1(zaad*5.3)<.7?C(40.,52.,84.):C(110.,34.,34.);
    if(huis&&w>1.5){ // verdiepingen en ramen volgen uit goothoogte en gevelbreedte
      float et=max(1.,floor(goot/3.05+.5)), eh=goot/et, ko=max(1.,floor(w/(1.75+.5*h1(zaad*2.3)))), kb=w/ko; vec2 cel=vec2(floor(u/kb),floor(p.y/eh)); q=vec2(u-(cel.x+.5)*kb,p.y-(cel.y+.5)*eh);
      bool pui=cel.y<.5; float ok=step(cel.y+1.,et+.01)*step(cel.x+1.,ko+.01); hs=vec2(min(.56,kb*.31),min(.92,eh*.33)*(cel.y>1.5?.86:1.)); diepte=.17; q.y+=.02;
      float winkelpand=step(abs(fract(jaar)-.5),.3)*step(3.2,w);
      if(pui){ if(winkelpand>.5){ winkel=1.; hs=vec2(kb*.44,eh*.36); q.y+=eh*.07; diepte=.24; kozijn=houtk; if(cel.x==floor(h1(zaad*8.)*ko)&&ko>1.){ deur=1.; hs.x=min(.55,kb*.4); diepte=.5; } }
        else { hs.y=min(1.0,eh*.33); if(cel.x==floor(h1(zaad*8.)*ko)){ deur=1.; hs=vec2(min(.52,kb*.34),eh*.40); q.y+=eh*.085; diepte=.32; kozijn=mix(kozijn,houtk,.0); } } }
      if(p.y>goot&&w>3.){ q=vec2(u-w*.5,p.y-goot-1.05); hs=vec2(.42,.62); ok=1.; cel=vec2(0.,9.); diepte=.15; }
      cz=h2(cel+zaad*7.); raam=ok; brandt=step(pui&&winkel>.5?.15:.45,cz);
      // ontlastingsboog of latei boven het raam, dorpel eronder
      if(ok>.5&&winkel<.5){ float bo=q.y-hs.y-.02, br=smoothstep(hs.x+.14,hs.x+.10,abs(q.x)); vec3 lat=steen>.5?mix(basis*1.12,C(226.,214.,190.),step(.55,h1(zaad*6.1))*.8):C(214.,204.,186.);
        basis=mix(basis,lat,br*smoothstep(-.02,.01,bo)*smoothstep(.24,.21,bo)*.85*dicht); float dp=smoothstep(.09,.05,abs(q.y+hs.y+.06))*smoothstep(hs.x+.12,hs.x+.08,abs(q.x)); basis=mix(basis,C(190.,184.,172.),dp*(1.-deur)); ao*=1.-.35*smoothstep(.55,.0,-(q.y+hs.y+.1))*step(q.y+hs.y+.1,0.)*br*.6; }
      // luiken bij een deel van de oude huizen
      if(ok>.5&&winkel<.5&&deur<.5&&jaar<1880.&&h1(zaad*9.7)<.34&&kb>hs.x*4.2){ vec2 l=vec2(abs(q.x)-hs.x*1.52,q.y); float lu=vak(l,vec2(hs.x*.46,hs.y),fw); float pl=.86+.14*smoothstep(.4,.5,abs(fract(l.y/.16)-.5)); basis=mix(basis,houtk*pl*1.15,lu); }
      // speklagen in de oudste gevels
      if(jaar<1720.&&steen>.5&&h1(zaad*3.9)<.6){ float sp=lijn(fract(p.y/.92)*.92-.46,.055,fw.y); basis=mix(basis,C(222.,206.,176.),sp*.7*(1.-smoothstep(.02,.1,fw.y))); }
      // plint en puibalk
      basis=mix(basis,steen>.5?basis*.55:C(120.,116.,112.),smoothstep(.5,.44,p.y)*.8);
      if(winkelpand>.5){ float pb=lijn(p.y-eh*.90,.17,fw.y); basis=mix(basis,houtk*1.2,pb); basis=mix(basis,C(236.,228.,208.),lijn(p.y-eh*.90-.19,.03,fw.y)); }
    } else if(kerk){ // Sint-Jan: hoge spitse vensters met glas-in-lood
      float bo=max(goot-1.4,7.), ko=max(1.,floor(w/5.4)), kb=w/ko, x=u-(floor(u/kb)+.5)*kb, br=1.45, top=bo-pow(abs(x)/br,1.7)*2.3, on=min(3.2,bo*.35);
      if(w>3.6&&abs(x)<br+.5){ float h=(bo+on)*.5; q=vec2(x,p.y-h); hs=vec2(br,(bo-on)*.5); vec2 q2=q+kijk*.42; float t2=bo-pow(min(abs(q2.x)/br,1.),1.7)*2.3-h;
        raam=1.; diepte=.42; glasin=1.; hs.y=min(hs.y,top-h); cz=h2(vec2(floor(u/kb),zaad)); brandt=1.; kozijn=C(206.,190.,160.); }
      basis=mix(basis,C(214.,194.,160.),lijn(fract(p.y/1.9)*1.9-.95,.09,fw.y)*.55*(1.-smoothstep(.05,.2,fw.y))); basis=mix(basis,basis*.62,smoothstep(1.2,1.1,p.y));
    }
    // ---- in de diepte kijken
    float inR=vak(q,hs,fw)*raam;
    if(inR>.001){ float zicht=smoothstep(.10,.02,max(fw.x,fw.y)); vec2 g=q+kijk*diepte*zicht, hg=hs; if(glasin>.5) hg.y=hs.y;
      float bin=vak(g,hg,fw); // op het glas, anders op de dagkant
      vec3 dag=glasin>.5?kozijn*.8:basis*(.75); float kz=.065; vec2 rz=vec2(kz)+fw*.5;
      float raamhout=1.-vak(g,hg-rz,fw*.7);
      if(deur<.5&&glasin<.5){ if(winkel<.5){ raamhout=max(raamhout,max(lijn(g.x,.022,fw.x*.8),lijn(g.y-hg.y*.22,.035,fw.y*.8))); float rx=lijn(abs(g.x)-hg.x*.5,.011,fw.x*.7), ry=max(lijn(g.y+hg.y*.38,.011,fw.y*.7),lijn(g.y-hg.y*.62,.011,fw.y*.7)); raamhout=max(raamhout,max(rx,ry)*.9*smoothstep(.05,.015,fw.x)*step(jaar,1920.)); }
        else { raamhout=max(raamhout,lijn(g.y-hg.y*.55,.03,fw.y*.8)); raamhout=max(raamhout,step(g.y,-hg.y*.72)); } }
      if(glasin>.5){ raamhout=max(raamhout,max(lijn(abs(g.x)-hg.x*.36,.05,fw.x),lijn(fract((g.y+hs.y)/1.5)*1.5-.75,.03,fw.y)*.9)); }
      // glas: spiegelt de lucht, en daarachter een kamer
      vec3 r=reflect(V,n); r=normalize(r+(vec3(h1(cz*91.),h1(cz*47.),h1(cz*33.))-.5)*.05); float fr=.05+.95*pow(1.-max(-dot(V,n),0.),4.5);
      vec3 spiegel=hemelBasis(vec3(r.x,abs(r.y)+.02,r.z)); vec3 vv=volume(p+n*2.); spiegel*=mix(.35,1.,clamp(vv.x*1.7-.1,0.,1.)); spiegel+=uGloed*pow(max(dot(r,uZon),0.),180.)*7.*zonlicht(p,n,.05);
      vec2 kamer=(g+kijk*1.6)/vec2(1.4,1.3); float diep=.45+.55*smoothstep(1.4,.2,length(kamer)); vec3 binnen=mix(C(26.,28.,36.),C(58.,46.,40.),h1(cz*13.))*.6;
      float gordijn=glasin>.5||deur>.5||winkel>.5?0.:smoothstep(.46,.58,abs(g.x)/hg.x+.10*sin(g.x*52.)*.4)*step(.35,h1(cz*21.)); binnen=mix(binnen,C(206.,198.,184.)*.35,gordijn*.8);
      vec3 lamp=mix(mix(vec3(1.5,.56,.13),vec3(1.7,.86,.30),h1(cz*61.)),vec3(1.35,.78,.34),winkel)*(.55+.75*h1(cz*17.))*diep*diep*(.55+.45*smoothstep(hg.y,-hg.y*.3,g.y)); float aan=brandt*(winkel>.5?max(uLampen,.22):smoothstep(1.-cz*.0-uLampen*1.1,1.-uLampen*1.1+.12,cz*1.05));
      vec3 glasK=binnen+lamp*aan;
      if(glasin>.5){ vec2 gg=vec2(g.x*2.3,g.y*2.1); vec2 i=floor(gg), ff=fract(gg); float d1=9.,d2=9.,id=0.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 o=vec2(a,b), c=vec2(h2(i+o+zaad),h2(i+o+41.)); float dd=length(o+c*.8+.1-ff); if(dd<d1){ d2=d1; d1=dd; id=h2(i+o+cz*9.);} else if(dd<d2) d2=dd; }
        vec3 kl=id<.24?vec3(.75,.05,.06):id<.46?vec3(.06,.16,.75):id<.62?vec3(.95,.55,.06):id<.76?vec3(.05,.42,.18):vec3(.9,.82,.6); glasK=kl*(.10+1.5*uLampen+.25*(1.-uLampen))*(.7+.5*h1(id*77.))*smoothstep(.0,.12,d2-d1); fr*=.55; }
      vec3 glas=mix(glasK,spiegel,clamp(fr*1.1+.05*(1.-uLampen),0.,1.)*(glasin>.5?.6:1.));
      vec3 hout=(deur>.5?houtk*1.25:kozijn); float dl=deur>.5?1.:raamhout; if(deur>.5){ vec2 pn=vec2(abs(g.x)-hg.x*.45,abs(g.y)-hg.y*.38); hout*=.82+.18*smoothstep(.0,.04,abs(max(abs(pn.x)-hg.x*.28,abs(pn.y)-hg.y*.26))); float bv=step(hg.y*.62,g.y); dl=mix(1.,raamhout,bv); if(winkel>.5) dl=max(raamhout,step(g.y,-hg.y*.55)); }
      float zd=zonlicht(p-n*diepte+vec3(0.,0.,0.),n,.05)*smoothstep(-.05,.25,hs.y-g.y-diepte*uZon.y/max(dot(n,uZon),.25)*1.); // het kozijn vangt schaduw van de rand
      vec3 lichtR=schijn(n,p,vv,zd)*(.72+.28*smoothstep(.0,.35,min(hs.x-abs(g.x),hs.y-g.y)));
      vec3 binnenK=mix(glas,hout*lichtR,clamp(dl,0.,1.));
      // dagkant: de zijkant van het gat in de muur
      vec2 over=abs(g)-hg; vec3 dn=over.x>over.y?-sign(g.x)*T:vec3(0.,g.y>0.?-1.:1.,0.); vec3 dagK=dag*schijn(dn,p,vv,zonlicht(p,n,.05)*.8);
      vec3 vol=mix(dagK,binnenK,bin); vec3 muurK=basis*ao*schijn(n,p,vv,zonlicht(p,n,.05)); vec3 uitK=mix(muurK,vol,inR);
      gl_FragColor=af(mist(uitK,p),p); return; }
    basis=mix(basis,C(248.,250.,255.),smoothstep(.35,.0,p.y)*.8*uSneeuw);
    ao*=.72+.28*smoothstep(.0,.9,p.y);
    if(soort>2.5){ // kademuur: donkere natte steen onderaan
      basis=mix(C(132.,104.,86.),C(150.,140.,126.),step(-.16,p.y))*(.8+.3*wolk(vec2(p.x+p.z,p.y)*2.)); basis*=mix(.45,1.,smoothstep(-1.15,-.5,p.y)); }
    // baksteen vangt strijklicht in de voegen
    nl=normalize(n+T*(tint-.5)*.10*steen*zeerdicht+vec3(0.,(h2(floor(st)+3.)-.5)*.10*steen*zeerdicht,0.));
  } else { // ---- dak
    bool plat=abs(n.y)>.97; vec3 t=plat?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), b=cross(n,t); if(b.y<0.) b=-b; vec2 q=vec2(dot(p,t),dot(p,b)), fw=max(fwidth(q),vec2(.004));
    float dicht=smoothstep(.13,.03,max(fw.x,fw.y)), k=h1(zaad*2.9+.7); zonBias=.22;
    if(plat){ basis=mix(C(120.,116.,112.),C(150.,142.,132.),wolk(q*.5+zaad)); basis*=.9+.2*ruis(q*6.)*dicht; }
    else { bool lei=(soort>.5&&soort<2.5)||k>.70;
      basis=lei?mix(C(76.,88.,104.),C(98.,104.,112.),h1(zaad)):k<.44?C(206.,92.,50.):C(184.,76.,46.); if(!lei&&k>.60) basis=C(122.,74.,58.);
      vec2 tg=lei?vec2(q.x/.24+.5*mod(floor(q.y/.2),2.),q.y/.2):vec2(q.x/.22,q.y/.32); vec2 tf=fract(tg); float tt=h2(floor(tg)+zaad); basis*=mix(1.,.82+.36*tt,dicht*.9); basis*=.84+.3*wolk(q*.35+zaad*2.);
      if(lei){ basis*=1.-.35*dicht*max(smoothstep(.9,1.,tf.x),smoothstep(.86,1.,1.-tf.y)); nl=normalize(n+b*(tt-.5)*.10*dicht); glans=.35; }
      else { float gol=cos(tf.x*6.2831853); nl=normalize(n+t*sin(tf.x*6.2831853)*.42*dicht-b*(smoothstep(.75,1.,1.-tf.y))*.5*dicht); basis*=1.-.42*dicht*smoothstep(.80,1.,1.-tf.y); basis*=mix(1.,.86+.14*gol,dicht); glans=.12; }
      float mos=smoothstep(.62,.85,wolk(q*vec2(.7,.5)+zaad*5.))*smoothstep(.2,-.6,dot(n,uZon)); basis=mix(basis,C(104.,108.,62.),mos*.45); }
    float sn=uSneeuw*smoothstep(.25,.6,n.y+.18*wolk(q*.8)); basis=mix(basis,C(250.,252.,255.),sn); nl=normalize(mix(nl,n,sn));
  }
  if(uSneeuw>.5){ float lum=dot(basis,vec3(.3,.5,.2)); basis=mix(basis,C(226.,222.,216.)*(.86+.2*lum),.9); }
  vec3 v=volume(p+n*1.3); float z=zonlicht(p,n,zonBias); vec3 k=basis*ao*schijn(nl,p,v,z);
  k+=uZonK*z*glans*pow(max(dot(reflect(V,nl),uZon),0.),24.)*.5+glans*.25*hemelBasis(reflect(V,nl))*pow(1.-max(-dot(V,nl),0.),3.);
  gl_FragColor=af(mist(k+gloed,p),p);
}`,
};
