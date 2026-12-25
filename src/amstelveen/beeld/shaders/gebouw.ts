// De gevels van Amstelveen. Langerhuize heeft eigen stoffen: baksteen met diepe ramen, een groene vliesgevel, blauwe trappenhuizen en natuursteen.
// De gebouwen eromheen krijgen ramen naar hun soort. Achter elk raam zit een echte kamer: de shader volgt je blik tot op de achterwand.
import { SOORT } from '../../stad/schil';
import { gedeeld } from '../../../beeld/shaders/gedeeld';

const K = Object.entries(SOORT).map(([n, v]) => `const int S_${n.toUpperCase()}=${v};`).join(' ');

export const gebouw = {
  vertexShader: /* glsl */ `
attribute vec4 aMuur; attribute vec2 aPand; varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat; flat varying vec2 vPand; uniform vec3 uCam;
void main(){ vP=position; vN=normal; vU=aMuur.x; vMaat=aMuur.yzw; vPand=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  if(uCam.z>-41.&&normal.z<-.99&&abs(position.z+41.)<.02&&abs(position.x-34.4)<7.&&position.y>5.) gl_Position=vec4(2.,2.,2.,1.); }`, // wie in het atrium vliegt, kijkt door de glaswand naar buiten; die tekent src/amstelveen/beeld/binnen.ts
  fragmentShader: gedeeld + /* glsl */ `
${K}
varying vec3 vP, vN; varying float vU; flat varying vec3 vMaat; flat varying vec2 vPand; uniform sampler2D uTak;
/** Bodembedekkers van echt blad: vijf lagen takken over elkaar, elk met een eigen draai. Van boven naar beneden: waar het dicht is, hoeft de rest niet meer. De kleur loopt in banen van groen via goud naar rood. Alfa is hoe hoog het blad ligt; 0 is aarde. */
vec4 loof(vec2 e, vec2 dx, vec2 dy, out vec2 helt){
  vec4 uit=vec4(0.); helt=vec2(0.); float open_=1.; vec2 w=(e+vec2(sin(e.y*.31+2.)*1.7,sin(e.x*.27)*1.7))*mat2(.8,.6,-.6,.8)*2.1, wi=floor(w), wf=w-wi; float baan=textureLod(uRuis,(wi+wf*wf*(3.-2.*wf)+.5)/1024.,0.).r;
  for(int i=4;i>=0;i--){ float f=float(i); vec2 g=e/1.15+vec2(.37,.61)*f, c=floor(g), q=fract(g)-.5; float a=h2(c+f*17.3)*6.2832, l1=h2(c*1.3+f*5.1+3.), l2=fract(l1*7.); mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a)); q=m*q*.98; float zoom=max(abs(q.x),abs(q.y)); if(zoom>.495) continue;
    vec4 t=textureGrad(uTak,(q+.5+vec2(step(.5,l1),step(uSneeuw>.5?.25:.5,l2)))*.5,m*dx/2.3,m*dy/2.3); float dek=open_*smoothstep(.22,.62,t.a*smoothstep(.5,.43,zoom)); if(dek<.01) continue;
    float s=baan+(l1-.5)*.12; vec3 k=uitFoto(t.rgb), toon=mix(mix(C(92.,112.,50.),C(186.,136.,54.),smoothstep(.46,.52,s)),C(168.,62.,44.),smoothstep(.56,.62,s)); if(uSneeuw>.5) toon=mix(C(70.,86.,54.),C(116.,92.,66.),smoothstep(.5,.6,s));
    uit+=vec4(toon*(.35+2.5*dot(k,vec3(.3,.6,.1)))*(.86+.3*l2),.4+.12*(f+1.))*dek; helt+=((vec2(l2,fract(l1*13.))-.5)*.8+q*.5*m)*dek; open_-=dek; if(open_<.02) break; }
  return uit+vec4(C(66.,66.,42.),.16)*open_; }
float vak(vec2 p, vec2 h, vec2 w){ vec2 d=abs(p)-h; return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y)); }
float lijn(float a, float dik, float w){ return (1.-smoothstep(dik-w,dik+w,abs(a)))*min(1.,dik/max(w,1e-4)*1.6); } // wat smaller is dan een beeldpunt vervaagt, anders gaat het kruipen
float raster(float u, float maat, float dik, float w){ return lijn((fract(u/maat+.5)-.5)*maat,dik,w); }
vec3 klei(vec3 b){ return uEffen>.5?mix(b*1.12+.02,C(226.,222.,216.)*(.80+.34*dot(b,vec3(.3,.5,.2))),.62):b; }

// Een kamer van W breed, H hoog en D diep. q: waar je door het glas kijkt, d: je blik (langs, omhoog, naar binnen).
vec3 kamer(vec2 q, vec3 d, vec3 maat, float lot, float aan, vec3 dag){
  vec3 t=vec3(d.x>0.?maat.x-q.x:-q.x,d.y>0.?maat.y-q.y:-q.y,maat.z)/(abs(d)+1e-4)*vec3(d.x>0.?1.:-1.,d.y>0.?1.:-1.,1.); float s=min(t.x,min(t.y,t.z)); vec3 h=vec3(q,0.)+d*s, b; float gloei=0., k=h1(lot*13.7);
  vec3 wand=mix(C(214.,210.,200.),k<.5?C(196.,200.,204.):k<.75?C(206.,186.,150.):C(120.,150.,166.),.6);
  if(t.y<=s+1e-3){ if(d.y>0.){ b=C(214.,214.,210.); gloei=smoothstep(.085,.065,abs(fract(h.x/maat.x*2.)-.5)*maat.x*.5)*step(.35,fract(h.z*.42)); } else b=mix(C(92.,98.,104.),C(120.,104.,88.),h1(lot*3.1)); }
  else if(t.z<=s+1e-3){ b=wand; float kast=step(h.y,.8+1.3*h1(lot*5.9+floor(h.x*1.1))); b=mix(b,mix(C(150.,122.,90.),C(96.,100.,106.),h1(lot*2.7)),kast*.8); b=mix(b,C(74.,66.,58.),step(abs(h.x-maat.x*(.3+.4*k)),.45)*step(h.y,2.2)*step(.5,h1(lot*9.1))); }
  else b=wand*.92;
  // een bureau met een scherm, iets voor de achterwand
  float tb=(maat.z*.45)/max(d.z,.05); vec3 g=vec3(q,0.)+d*tb; if(tb<s){ float bx=fract(g.x/1.8)*1.8-.9, wie=h1(lot*7.3+floor(g.x/1.8)); if(wie<.7){ float blad=step(abs(g.y-.72),.035)*step(abs(bx),.8), sch=step(abs(g.y-1.02),.20)*step(abs(bx-.1),.30); if(blad>.5) b=C(196.,188.,172.)*.8; if(sch>.5){ b=C(24.,28.,34.); gloei=max(gloei,aan*.10); } } }
  float in_=exp(-h.z*.42); return b*(dag*in_+aan*(.16+1.25*uLampen)*C(255.,226.,184.)*(.55+.45*h.y/maat.y))+gloei*aan*(.5+4.2*uLampen)*C(255.,232.,196.); }

// Glas op vlak: spiegelt de lucht en laat de kamer erachter zien.
vec3 ruitje(vec3 kamerK, vec3 p, vec3 n, vec3 V, float lot, float px, float zs, vec3 toon_, float spiegel){
  vec3 r=normalize(reflect(V,n)+(vec3(h1(lot*91.),h1(lot*47.),h1(lot*33.))-.5)*.030); float f=spiegel+(1.-spiegel)*pow(1.-max(-dot(V,n),0.),4.2);
  vec3 s=inRuit(p,r,clamp(log2(px*46.),1.,4.)); s+=uGloed*pow(max(dot(r,uZon),0.),260.)*9.*zs; return mix(kamerK*toon_,s,clamp(f,0.,1.)); }

void main(){
  vec3 n=normalize(vN), p=vP; if(!gl_FrontFacing) n=-n; vec3 naar=p-uCam; float ver=length(naar); vec3 V=naar/ver;
  int s=int(vPand.y+.5); float nr=vPand.x, u=vU, ao=1., glans=0., bias=.05; vec3 basis=vec3(.5), gloed=vec3(0.), nl=n; bool muur=abs(n.y)<.6;
  vec3 T=abs(vN.y)>.97?vec3(1.,0.,0.):normalize(vec3(vN.z,0.,-vN.x)), B=cross(n,T); if(B.y<0.) B=-B; vec2 e=vec2(p.x,-p.z), fw=max(fwidth(vec2(muur?u:p.x,muur?p.y:p.z)),vec2(.003)); float px=max(fw.x,fw.y), dicht=smoothstep(30.,6.,ver);
  vec3 blik=vec3(dot(V,T),V.y,max(-dot(V,n),.03)); vec2 kijk=blik.xy/max(blik.z,.12);
  // stof lezen: één keer, buiten alle takken om
  int bs=s==S_STEEN||s==S_RIJ||(s<=S_TOREN&&h1(nr*3.7)<.62)?0:2; vec2 mt=muur?vec2(u+floor(h1(nr)*40.)*.217,-p.y):vec2(dot(p,T),-dot(p,B))+nr*.37; if(!muur){ bs=n.y>.96?(s==S_GRAS||s==S_PERK||s==S_OEVER?7:2):s==S_OEVER?7:5; } if(s==S_GRAS||s==S_PERK||s==S_OEVER) mt=vec2(e.x,-e.y);
  float sh; vec2 sg; vec3 tx; if(bs==2||bs==7) tx=stof(mt,bs,sh,sg); else tx=stofRij(mt,bs,sh,sg); float txl=dot(tx,vec3(.3,.5,.2)), wv=wolk(vec2(muur?u:e.x,muur?p.y:e.y)*.31+nr*3.);
  vec3 raamK=vec3(0.); float raam=0.; vec3 v=volume(p+n*1.7); float zs=dot(n,uZon)<-.05?0.:zonOp(p,n,p+n*.7,.05)*smoothstep(-.05,.10,dot(n,uZon)); vec3 dag=(uHemelS*.5+uHemel*.35)*v.x*.55+uKaats*v.y*.16;
  const float VL=10.25, LG=3.55;

  if(muur){
    if(s==S_STEEN){ // warme baksteen met om en om twee vierkante en twee smalle ramen
      basis=C(194.,140.,104.)*mix(vec3(1.),mix(vec3(txl),tx,.55),1.)*mix(.66,1.,smoothstep(.10,.60,sh))*(.86+.26*wv); nl=normalize(n+(T*sg.x+B*sg.y)*.9); basis*=1.-.16*smoothstep(.5,.8,ruis(vec2(u*1.1,p.y*.30))); 
      float laag=floor((p.y-VL)/LG), y=p.y-VL-laag*LG, w=mod(u,7.2), per=u-w; vec4 c=vec4(1.2,3.,4.9,5.83); vec4 dw=abs(w-c); int i=dw.x<dw.y?0:dw.y<dw.z?1:dw.z<dw.w?2:3; float cx=i==0?c.x:i==1?c.y:i==2?c.z:c.w, hw=i<2?.61:.30; vec2 q=vec2(w-cx,y-1.86), hs=vec2(hw,.88);
      float ok=step(vMaat.x+.95,per+cx-hw)*step(per+cx+hw,vMaat.y-.95)*step(.5,laag+1.); float lot=h2(vec2(floor(u/7.2)*4.+float(i),laag)+nr);
      float d=max(abs(q.x)-hs.x,abs(q.y)-hs.y); basis*=mix(1.,1.-.5*step(q.y,-hs.y)*smoothstep(.55,.0,-q.y-hs.y)*step(abs(q.x),hs.x+.05)*smoothstep(.45,.75,ruis(vec2(q.x*9.+lot*9.,q.y*.6))),ok*dicht); basis=mix(basis,C(206.,190.,160.)*(.75+.25*txl),ok*vak(q+vec2(0.,hs.y+.05),vec2(hs.x+.04,.05),fw)); // een dorpel van steen
      float in_=vak(q,hs,fw)*ok; if(in_>.001){ float D=.30*smoothstep(.16,.04,px); vec2 g=q+kijk*D; float bin=vak(g,hs,fw); vec2 over=abs(g)-hs; vec3 dn=over.x>over.y?-sign(g.x)*T:vec3(0.,g.y>0.?-1.:1.,0.);
        float koz=1.-vak(g,hs-.055,fw*.7); vec2 kq=vec2(i<2?g.x+.9+(i==0?0.:1.8)-0.:g.x+.6+float(i-2)*1.4,g.y+1.86); vec3 kk=kamer(kq,blik,vec3(3.6,2.9,5.2),h2(vec2(floor(u/7.2)*2.+(i<2?0.:1.),laag)+nr*3.),step(.46,lot+.35*step(fract(lot*17.),.5)),dag);
        float zak=hs.y-hs.y*2.*(fract(lot*31.)<.62?.15+.55*floor(fract(lot*57.)*4.)/3.:0.), dk=smoothstep(-fw.y,fw.y,g.y-zak); kk=mix(kk,C(158.,196.,216.)*(dag*1.5+uZonK*zs*.20+(.05+.32*uLampen)*step(.5,lot)),dk*.94); // lichtblauwe zonwering
        vec3 gl=ruitje(kk,p,n,V,lot,px,zs,vec3(.80,.92,1.),.25); vec3 kz=klei(C(74.,82.,84.))*schijn(n,p,v,zs*.8); vec3 dagk=klei(basis*.7)*schijn(dn,p,v,zs*.7); raamK=mix(dagk,mix(gl,kz,koz),bin); raam=in_; }
    }
    else if(s==S_VLIES||s==S_BEGANE||s==S_DOOS){ // de groene vliesgevel; op de begane grond en in de zwevende doos vrijwel helemaal glas
      bool dicht_=s==S_VLIES; float y0=dicht_?VL:vMaat.x, lh=dicht_?LG:s==S_BEGANE?max(LG,1.):LG, laag=floor((p.y-y0)/lh), y=p.y-y0-laag*lh, mb=dicht_?1.2:1.8, cx=floor(u/mb), x=u-(cx+.5)*mb, lot=h2(vec2(cx,laag)+nr*7.), paar=h2(vec2(floor(cx/2.),laag)+nr*3.1), kap=dicht_?step(p.y,vMaat.y<1.?1e4:vMaat.y):1.;
      bool ruit_=dicht_?(paar<.66||lot<.22)&&y>.92&&y<2.80&&laag>-.5:y>.35&&y<3.25; vec3 pan=dicht_?C(76.,114.,108.)*(.90+.16*h2(vec2(cx,laag*2.+step(1.86,y)))):s==S_DOOS?C(190.,200.,200.):C(70.,96.,86.);
      float st=raster(u,mb,.028,fw.x*.7), re=dicht_?max(lijn(y-.92,.028,fw.y*.7),max(lijn(y-2.80,.028,fw.y*.7),lijn(min(y,lh-y),.02,fw.y*.7))):max(lijn(y-.35,.03,fw.y*.7),max(lijn(y-3.25,.03,fw.y*.7),lijn(min(y,lh-y),.03,fw.y*.7))); float rooster=max(st,re); basis=mix(pan,C(134.,146.,146.),rooster*.8); glans=.55; ao*=1.-.18*smoothstep(.10,.0,abs(x)-mb*.5+.10)*dicht;
      vec3 r=normalize(reflect(V,n)+(vec3(h1(lot*9.),h1(lot*5.),h1(lot*3.))-.5)*.02); float f=.05+.6*pow(1.-max(-dot(V,n),0.),4.); gloed+=(hemelBasis(r)*f*.8*v.x+uGloed*pow(max(dot(r,uZon),0.),90.)*1.1*zs)*(1.-rooster);
      if(ruit_){ float W=dicht_?2.4:9.; vec2 kq=vec2(mod(u,W),y); float kr=floor(u/W), kl=h2(vec2(kr,laag)+nr*11.), aan=dicht_?step(.44,kl):step(.12,kl); vec3 kk=kamer(kq,blik,vec3(W,3.1,dicht_?5.:8.),kl,aan,dag*(dicht_?.85:.75)); if(dicht_){ float zk=2.80-1.88*(fract(lot*31.)<.55?.18+.6*floor(fract(lot*57.)*4.)/3.:0.); kk=mix(kk,C(150.,192.,212.)*(dag*1.5+uZonK*zs*.20+(.05+.32*uLampen)*aan),smoothstep(-fw.y,fw.y,y-zk)*.94); }
        else if(s==S_DOOS) kk=mix(kk,C(226.,226.,220.)*(dag*1.2+.3*uLampen),step(.93,fract(u/3.6+.03))*.9);
        raamK=mix(ruitje(kk,p,n,V,lot,px,zs,dicht_?vec3(.70,.88,.96):vec3(.80,.92,.90),dicht_?.27:.20),klei(basis)*schijn(n,p,v,zs),rooster); raam=1.; gloed=vec3(0.); }
    }
    else if(s==S_TRAP){ // blauw glas met de witte trap erachter, of een hoge hal
      float gx=1.2, gy=1.78, cx=floor(u/gx), cy=floor(p.y/gy), lot=h2(vec2(cx,cy)+nr*5.), rooster=max(raster(u+.6,gx,.024,fw.x*.7),raster(p.y+gy*.5,gy,.024,fw.y*.7)); bool hal=vMaat.x>.5; float D=hal?6.:1.5; vec2 q=vec2(u,p.y)+kijk*D; float y=mod(q.y-VL,LG), zz=0.;
      vec3 kk=C(120.,136.,148.)*(dag*.8+.10+.55*uLampen); if(hal){ float vl=smoothstep(.22,.18,abs(y-.1)); kk=kamer(vec2(mod(u,7.2),mod(p.y-VL,LG*2.)),blik,vec3(7.2,LG*2.-.3,9.),h2(vec2(floor(u/7.2),floor((p.y-VL)/(LG*2.)))),1.,dag*1.6)*1.1; kk=mix(kk,C(230.,230.,226.)*(dag+.2+.5*uLampen),vl*.6); }
      else { float x=q.x-floor(q.x/7.)*7.-3.5, vl=vak(vec2(x,y-.12),vec2(3.1,.13),fw), op=x/3.1, tr1=smoothstep(.12+fw.y,.10,abs(y-(op*.5+.5)*LG*.5)*.9)*step(abs(x),2.2), tr2=smoothstep(.12+fw.y,.10,abs(y-LG*.5-(.5-op*.5)*LG*.5)*.9)*step(abs(x),2.2), hek=max(lijn(y-1.15,.03,fw.y),raster(q.x,.6,.012,fw.x)*step(y,1.15))*step(abs(x),3.1)*step(.25,y)*.55; zz=max(max(vl,hek),max(tr1,tr2)); kk=mix(kk,C(206.,214.,218.)*(dag*1.2+.08+uZonK*zs*.10+.55*uLampen),zz*.62); kk+=C(255.,236.,204.)*lijn(y-LG+.22,.05,fw.y)*step(abs(x),1.4)*(.3+3.*uLampen); }
      basis=C(150.,164.,172.); raamK=mix(ruitje(kk,p,n,V,lot,px,zs,vec3(.50,.72,1.),.27),klei(basis)*schijn(n,p,v,zs),rooster); raam=1.; }
    else if(s==S_RUIT){ float ro=max(raster(u,1.,.022,fw.x*.7),raster(p.y,1.4,.022,fw.y*.7)); basis=C(156.,168.,176.); raamK=mix(ruitje(C(70.,110.,146.)*(dag*1.3+.05+.45*uLampen),p,n,V,h2(floor(vec2(u,p.y/1.4))),px,zs,vec3(.8,.92,1.),.26),basis*schijn(n,p,v,zs),ro); raam=1.; }
    else if(s==S_NATUUR){ // geelwitte kalksteen in grote platen
      float rij=floor(p.y/.62), x=u+h1(rij)*1.4, vg=max(raster(p.y+.31,.62,.010,fw.y*.8),raster(x,1.24,.010,fw.x*.8)); basis=C(204.,190.,156.)*mix(vec3(1.),tx,.70)*(.90+.16*h2(vec2(floor(x/1.24),rij)))*(.86+.24*wv); basis*=1.-.45*vg; basis=mix(basis,basis*vec3(.72,.72,.68),smoothstep(.55,.85,ruis(vec2(u*.8,p.y*.16)))*.45*smoothstep(2.,14.,p.y)); nl=normalize(n+(T*sg.x+B*sg.y)*.5); }
    else if(s==S_PLANKEN){ // de parkeergarage: liggende donkere planken met spleten, hier en daar een open vak
      float m=.36, y=mod(p.y,m), sp=smoothstep(.065+fw.y,.055,abs(y-.05)); bool open_=vMaat.x<2.5&&h2(vec2(floor(u/11.),vMaat.x)+3.)<.30&&fract(u/11.)>.2&&fract(u/11.)<.85&&(vMaat.x<1.5?p.y>1.&&p.y<2.2:p.y>3.9&&p.y<5.2); basis=mix(C(90.,95.,102.),C(116.,118.,122.),h1(floor(p.y/m)*3.1+floor(u/4.8)*7.))*mix(vec3(1.),tx,.5)*(.8+.3*wv); basis*=1.-.5*raster(u,4.8,.012,fw.x); 
      vec3 in_=C(60.,62.,66.)*(dag*.25+.02)+C(255.,232.,196.)*smoothstep(.92,.98,sin(u*1.3+kijk.x*2.6)*.5+.5)*step(.5,fract(p.y*.36))*(.04+.55*uLampen); if(open_){ raamK=in_+C(150.,154.,158.)*lijn(mod(p.y,.6)-.3,.03,fw.y)*dag*.6; raam=1.; } else { basis*=1.-.9*sp*smoothstep(.2,.03,fw.y); gloed+=in_*sp*.6*smoothstep(.2,.03,fw.y); nl=normalize(n+vec3(0.,(y-.2)*1.4,0.)*smoothstep(.12,.03,fw.y)); } }
    else if(s==S_METAAL){ float x=mod(u,.42)-.21, pl=raster(p.y,2.4,.012,fw.y); basis=C(176.,180.,186.)*(.90+.14*h1(floor(u/.42)*2.3))*(.9+.18*wv)*(1.-.4*lijn(x,.02,fw.x))*(1.-.3*pl); glans=.7; if(h1(floor(u/6.)+nr*3.)<.28){ float lv=vak(vec2(mod(u,6.)-3.,p.y-floor(p.y/4.)*4.-2.),vec2(2.1,.85),fw); basis=mix(basis,C(52.,56.,62.)*(.6+.6*smoothstep(.05,.10,abs(mod(p.y,.2)-.1))),lv); } }
    else if(s==S_LUIFEL){ basis=C(74.,80.,88.)*(.9+.15*wv)*(1.-.4*raster(u,2.4,.012,fw.x)); glans=.8; }
    else if(s==S_BETON){ basis=(vMaat.x>.5?C(214.,212.,204.):C(176.,172.,162.))*mix(vec3(1.),tx,.6)*(.84+.28*wv); basis=mix(basis,basis*.66,smoothstep(.55,.85,ruis(vec2(u*1.4,p.y*.3)))*.5); nl=normalize(n+(T*sg.x+B*sg.y)*.4); }
    else if(s==S_DONKER){ // de dichte hekken van de garage: witte spijlen, met de verlichte garage erachter
      float ta=blik.y>0.?(2.75-p.y)/max(blik.y,1e-3):max(p.y,.01)/max(-blik.y,1e-3), tz=16./blik.z; bool op_=ta<tz; vec3 h=vec3(u,p.y,0.)+blik*min(ta,tz), k=C(150.,147.,138.)*.42;
      if(op_&&blik.y>0.){ vec2 l=vec2(mod(h.x,4.2)-2.1,mod(h.z,5.)-2.5); k=C(128.,126.,120.)*.40+C(255.,248.,230.)*smoothstep(.8+px,.8-px,abs(l.x))*smoothstep(.14+px,.14-px,abs(l.y))*2.4; }
      else if(op_){ vec2 l=vec2(mod(h.x,4.2)-2.1,mod(h.z,5.)-2.5); k=C(104.,106.,108.)*.44+C(255.,248.,230.)*exp(-dot(l*vec2(.8,1.6),l*vec2(.8,1.6)))*.10; }
      vec2 q=vec2(u,p.y)+kijk*5.; float vk=floor(q.x/2.55), w=abs(fract(q.x/2.55)-.5)*2.55, lt=h1(vk*3.7+nr), wa=step(.2,lt)*step(q.y,1.5)*step(w,q.y>.86?.62+(1.5-q.y)*.35:.88)*step(q.y<.3?.55:0.,w); if(5./blik.z<min(ta,tz)) k=mix(k,(lt<.45?C(196.,198.,200.):lt<.65?C(60.,64.,72.):lt<.8?C(40.,74.,128.):C(150.,34.,32.))*(q.y>.92&&q.y<1.38?.10:.30+.16*q.y),wa);
      vec2 z=vec2(u,p.y)+kijk*3.; if(3./blik.z<min(ta,tz)) k=mix(k,C(208.,206.,198.)*(.40+.12*sin(mod(z.x,7.6))),smoothstep(.2,.17,abs(mod(z.x,7.6)-3.8)));
      float hek=max(raster(u,.13,.016,fw.x),max(raster(u,3.1,.05,fw.x),max(lijn(p.y-.13,.045,fw.y),lijn(p.y-2.08,.05,fw.y)))); raamK=mix(k*vec3(1.,.985,.95)*.9,C(214.,214.,208.)*schijn(n,p,v,zs),hek); raam=1.; }
    else if(s==S_GRAS||s==S_PERK||s==S_OEVER){ basis=C(112.,118.,56.)*tx*(.8+.4*wv); if(s==S_OEVER) basis=mix(basis,C(92.,80.,56.),smoothstep(-.55,-1.,p.y)); }
    else { // ---- de gebouwen uit de omgeving
      float w=max(vMaat.x,.5), goot=max(vMaat.y,2.), h=h1(nr*3.7), et, eh, mb, br, ho, D=.14; vec3 st, koz=C(222.,220.,212.); bool lint=false, balkon=false; float zij=step(w,s==S_RIJ?0.:3.);
      vec3 rood=C(166.,104.,80.), geel=C(196.,172.,128.), bruin=C(134.,96.,78.), licht=C(206.,202.,192.); st=h<.30?rood:h<.50?bruin:h<.62?geel:h<.85?licht:C(152.,156.,158.);
      if(s==S_RIJ||s==S_SCHUUR){ eh=2.75; mb=1.9; br=.68; ho=.62; st=h<.45?bruin:h<.8?rood:geel; if(h>.62) st*=1.05; zij=step(w,4.)+step(9.,w)*step(h1(nr*7.),.6); if(s==S_SCHUUR){ st=h<.5?bruin:C(108.,84.,62.); zij=1.; } }
      else if(s==S_FLAT||s==S_TOREN){ eh=2.85; mb=3.6; br=1.35; ho=.72; balkon=w>14.; koz=C(230.,228.,222.); }
      else if(s==S_KANTOOR){ eh=3.45; lint=h1(nr*5.3)<.6; mb=1.8; br=lint?.86:.62; ho=.80; D=.10; koz=C(70.,76.,82.); if(h>.5&&h<.62) st=licht; }
      else if(s==S_GLAS){ eh=3.6; mb=1.35; br=.65; ho=1.45; D=.02; koz=C(150.,160.,166.); st=C(96.,120.,128.); }
      else if(s==S_ZORG){ eh=3.5; mb=2.4; br=.95; ho=.74; st=h1(nr*9.1)<.55?C(216.,212.,202.):C(188.,156.,122.); lint=h1(nr*5.3)<.35; }
      else { eh=4.2; mb=4.8; br=1.6; ho=.55; st=h<.4?rood:C(182.,186.,188.); }
      et=max(1.,floor(goot/eh+.35)); eh=goot/et; if(s!=S_RIJ&&s!=S_SCHUUR){ if(s==S_ZORG) eh=3.5; goot=vMaat.z; et=max(1.,floor((goot+.4)/eh)); } float kn=max(1.,floor(w/mb+.3)), kb=w/kn, laag=floor(p.y/eh), cx=floor(u/kb); vec2 q=vec2(u-(cx+.5)*kb,p.y-(laag+.5)*eh-.05); float lot=h2(vec2(cx,laag)+nr*1.7);
      basis=st*mix(vec3(1.),tx,bs==0?.9:.5)*(bs==0?mix(.68,1.,smoothstep(.10,.60,sh)):1.)*(.82+.32*wv); basis*=1.-.22*smoothstep(.52,.85,ruis(vec2(u*1.2+nr,p.y*.28))); nl=normalize(n+(T*sg.x+B*sg.y)*(bs==0?.9:.4)); basis=mix(basis,basis*.62,smoothstep(.45,.30,p.y));
      if(s==S_HAL&&bs!=0){ basis*=1.-.3*lijn(mod(u,.5)-.25,.02,fw.x); glans=.3; } vec2 hs=vec2(lint?kb*.5+.01:min(br,kb*.43),ho*eh/3.); float ok=step(laag+1.,et+.01)*(1.-clamp(zij,0.,1.));
      if(balkon&&laag>.5){ float bl=smoothstep(.36,.33,abs(p.y-laag*eh-.45)); basis=mix(basis,(h<.5?C(222.,220.,212.):mix(C(120.,150.,164.),C(196.,120.,70.),step(.5,h1(nr*2.9))))*(.85+.2*txl)*(1.-.35*raster(u,kb,.05,fw.x)),bl*.92); ao*=1.-.45*smoothstep(.0,.9,p.y-laag*eh-.8)*step(.8,p.y-laag*eh)*(1.-raam); D=1.1; q.y-=.22; }
      if(s==S_KANTOOR&&!lint) basis=mix(basis,basis*.72,lijn(p.y-laag*eh-.12,.10,fw.y)*.6); if(p.y>goot-.35&&s!=S_RIJ&&s!=S_SCHUUR) basis=mix(basis,C(190.,188.,182.)*(.8+.2*txl),.8);
      bool deur=s==S_RIJ&&laag<.5&&cx==floor(h1(nr*4.3)*kn); if(deur){ hs=vec2(.48,1.05); q.y=p.y-1.1; } if(ok>.5&&(s==S_RIJ||s==S_ZORG||s==S_FLAT)&&!deur) basis=mix(basis,C(196.,190.,178.)*.9,vak(q+vec2(0.,hs.y+.05),vec2(hs.x+.05,.045),fw));
      float in_=vak(q,hs,fw)*ok; if(in_>.001){ vec2 g=q+kijk*D*smoothstep(.2,.05,px); float bin=vak(g,hs,fw); vec2 over=abs(g)-hs; vec3 dn=over.x>over.y?-sign(g.x)*T:vec3(0.,g.y>0.?-1.:1.,0.); float kz=lint?max(lijn(abs(g.y)-hs.y+.03,.05,fw.y),raster(u,kb,.05,fw.x)):1.-vak(g,hs-.07,fw*.7); if(s==S_RIJ||s==S_FLAT||s==S_TOREN||s==S_ZORG) kz=max(kz,lijn(g.x-hs.x*.28,.035,fw.x)); 
        float kn2=h2(vec2(floor((u)/(kb*2.)),laag)+nr*5.), thuis=s==S_RIJ||s==S_FLAT||s==S_TOREN?1.:0., aan=step(thuis>.5?.40:.50,lot); vec3 kk=kamer(vec2(clamp(mod(u,kb*2.),.02,kb*2.-.02),clamp(p.y-laag*eh,.02,2.7)),blik,vec3(kb*2.,2.75,4.5),kn2+lot*thuis,aan,dag); if(thuis>.5){ float gd=h1(lot*21.), dk=gd<.35?smoothstep(.45,.62,abs(g.x)/hs.x):gd<.6?.55:0.; kk=mix(kk,C(210.,200.,184.)*(dag+aan*(.10+.6*uLampen)*C(255.,214.,160.)),dk); }
        vec3 gl=ruitje(kk,p,n,V,lot,px,zs,s==S_GLAS?vec3(.6,.82,.92):vec3(.94,.98,1.),s==S_GLAS?.24:s==S_KANTOOR?.14:.07); vec3 kk2=klei(deur?mix(C(52.,86.,72.),C(120.,48.,42.),h1(nr*8.3)):koz)*schijn(n,p,v,zs*.8); raamK=mix(klei(basis*.75)*schijn(dn,p,v,zs*.7),mix(gl,kk2,deur?step(g.y,.45)*.98+.02:kz),bin); raam=in_; }
      if(s==S_RIJ&&uSneeuw>.5&&h1(nr*6.1)<.5&&zij<.5){ vec2 l=vec2(u/.2,(goot-.25-p.y)/.16); float r=max(.021,px*.55), a=smoothstep(r,r*.25,length((fract(l)-.5)*vec2(.2,.16)))*min(1.,.0011/(r*r)); gloed+=C(255.,200.,118.)*(.35+5.*uLampen)*a*step(0.,l.y)*step(l.y,1.+floor(h1(floor(l.x)*1.37+nr)*3.)); }
    }
    ao*=.74+.26*smoothstep(-.2,.9,p.y); if(uSneeuw>.5&&s!=S_OEVER&&s!=S_GRAS){ float hv=.04+.30*pow(wolk(vec2(u*.8,nr*3.)),1.5); basis=mix(basis,C(240.,244.,252.),smoothstep(hv,hv-.05,p.y)*(1.-uEffen)); }
    if(uSneeuw>.5&&(s==S_OEVER||s==S_GRAS)) basis=mix(basis,C(238.,243.,252.),.75);
    vec3 M=klei(basis)*ao*schijn(nl,p,v,zs)+gloed; if(glans>0.){ vec3 rd=reflect(V,nl); M+=glans*(uZonK*zs*pow(max(dot(rd,uZon),0.),28.)*.5+hemelBasis(rd)*.32*v.x*pow(1.-max(-dot(V,nl),0.),3.)); } gl_FragColor=af(mist(mix(M,raamK,raam),p),p); return;
  }
  // ---- alles wat ligt: daken, vloeren, tuinen en wegen
  vec2 ex=dFdx(e), ey=dFdy(e);
  float korrel=ruis(e*19.)*.6+ruis(e*41.)*.4, fijn=smoothstep(.12,.03,px); bias=.12; bool groen=s==S_GRAS||s==S_PERK||s==S_OEVER, weg=false;
  if(s==S_GRAS||s==S_OEVER){ basis=mix(C(92.,112.,46.),C(128.,128.,62.),smoothstep(.35,.7,wolk(e*.7)*.6+wolk(e*.09)*.4))*tx*(.8+.4*wolk(e*.12)); if(s==S_GRAS) basis*=1.+.10*(step(.5,fract((e.x*.6+e.y*.8)/3.2))-.5); nl=normalize(vec3(sg.x,1.1,-sg.y)); if(s==S_OEVER) basis=mix(basis,C(86.,74.,50.),smoothstep(-.5,-1.,p.y)); }
  else if(s==S_PERK){ vec2 helt; vec4 l=loof(e,ex,ey,helt); basis=l.rgb; nl=normalize(vec3(helt.x,1.,-helt.y)); ao=.42+.58*l.a; }
  else if(s==S_STREEP){ basis=C(226.,226.,220.)*(.82+.24*korrel*fijn); basis*=1.-.45*smoothstep(.52,.72,ruis(e*7.)*.6+ruis(e*23.)*.4)*fijn; weg=true; bias=.3; }
  else if(s==S_TEGELS){ vec2 c=e/vec2(.6,.6), f=abs(fract(c)-.5); float vg=smoothstep(.485-px,.49+px*.4,max(f.x,f.y))*fijn; basis=mix(C(158.,154.,146.),C(136.,134.,130.),h2(floor(c)))*mix(vec3(1.),tx,.5)*(.84+.3*wv)*(1.-.45*vg); nl=normalize(n+vec3(sg.x,0.,-sg.y)*.25); weg=true; }
  else if(s==S_ASFALT&&vMaat.x>.5){ float kh, knr; vec2 kg; vec3 kt=klinker(vec2(e.x,-e.y),kh,kg,knr); kt=mix(vec3(dot(kt,vec3(.3,.5,.2))),kt,.35)*mix(1.,.78+.44*h1(knr*57.),dicht); basis=C(116.,114.,116.)*kt*(.80+.36*wv)*(.90+.20*wolk(e*1.1)); basis=mix(basis,C(92.,92.,64.)*txl,smoothstep(.62,.80,wolk(e*.9+7.))*smoothstep(.45,.2,kh)*.6); nl=normalize(n+vec3(kg.x,0.,-kg.y)*.45*fijn); weg=true; } // keien in keperverband op de oprit, met wat mos in de voegen
  else if(s==S_ASFALT){ basis=C(96.,97.,100.)*(.86+.24*wolk(e*.2))*mix(1.,.55+.9*korrel,fijn*.6); weg=true; }
  else if(s==S_ZINK){ float nd=raster(dot(e,vec2(.8,.6)),.5,.02,px); basis=C(168.,174.,180.)*(.86+.22*wolk(e*.3))*(1.-.35*nd); glans=.8; nl=normalize(n+vec3(ruis(e*.8)-.5,0.,ruis(e*.8+5.)-.5)*.06); }
  else if(s==S_RUIT){ float ro=max(raster(e.x,1.2,.03,px),raster(e.y,1.6,.03,px)); vec3 kk=C(64.,104.,140.)*(uHemel*v.x*.35+.05+.5*uLampen); vec3 r=reflect(V,n); r.y=abs(r.y)+.01; float f=.16+.84*pow(1.-max(-dot(V,n),0.),4.); vec3 gl=mix(kk,hemel(normalize(r)),f); float z=zonlicht(p,n,bias); gl_FragColor=af(mist(mix(mix(gl,C(172.,182.,188.)*schijn(n,p,v,z),ro),C(238.,243.,252.)*schijn(n,p,v,z),uSneeuw*.55),p),p); return; }
  else if(s==S_BETON){ basis=(vMaat.x>.5?C(214.,212.,204.):C(182.,178.,168.))*mix(vec3(1.),tx,.6)*(.84+.28*wv); }
  else if(s==S_LUIFEL||s==S_METAAL){ basis=C(96.,102.,110.)*(.9+.2*wv); glans=.6; }
  else if(s==S_PANEEL){ // zonnepanelen: donkerblauwe cellen in een lijst, met de lucht en soms de zon erin
    float a=(p.y-vMaat.x)/.39, lot=h2(vec2(floor(u/1.675),nr+floor(vMaat.x*9.))), cel=max(raster(u,.1675,.004,px*.7),raster(a*1.03,.17,.004,px*.7))*fijn, rand=max(raster(u,1.675,.024,px*.7),step(.49,abs(a-.5))*.6); vec3 r=reflect(V,n); r.y=abs(r.y)+.01; float z=zonlicht(p,n,bias), f=.05+.80*pow(1.-max(-dot(V,n),0.),4.5); vec3 v=volume(p+n*1.2), k=mix(mix(C(20.,34.,70.),C(12.,20.,40.),lot),C(96.,110.,140.),cel*.55)*schijn(n,p,v,z)*.75; k=mix(k,hemel(normalize(r)),f)+uGloed*pow(max(dot(r,uZon),0.),420.)*7.*z; k=mix(k,C(176.,184.,192.)*schijn(n,p,v,z),rand);
    gl_FragColor=af(mist(mix(uEffen>.5?C(206.,206.,210.)*schijn(n,p,v,z):k,C(238.,243.,252.)*schijn(n,p,v,z),uSneeuw*smoothstep(.30,.55,wolk(e*.7)+.12*(.5-a))*.9),p),p); return; }
  else { // dak van een gewoon gebouw, of grind met een rand van tegels
    bool schuin=n.y<.95&&s<=S_TOREN; if(schuin&&(s==S_RIJ||s==S_SCHUUR)){ float h=h1(nr*3.3); basis=(h<.4?C(150.,82.,60.):h<.75?C(88.,86.,88.):C(122.,84.,68.))*tx*mix(.55,1.,smoothstep(.05,.55,sh))*(.82+.34*wv); nl=normalize(n+(T*sg.x+B*sg.y)*.34); glans=.15; bias=.2; }
    else if(schuin){ basis=C(150.,156.,160.)*(.85+.25*wv)*(1.-.3*raster(dot(p,T),.6,.02,px)); glans=.5; }
    else { float h=h1(nr*2.9), gr=s==S_GRIND||h>.4?1.:0.; basis=mix(C(92.,92.,94.),mix(C(168.,162.,150.),C(150.,144.,134.),wolk(e*.16+nr)),gr)*mix(1.,.62+.76*korrel,(.35+.65*gr)*fijn)*(.86+.28*wolk(e*.5+nr*3.)); float kr=wolk(e*.16+nr*3.); basis*=1.-.25*smoothstep(.50,.62,kr);
      if(s<=S_TOREN){ float c=cos(vMaat.z), d=sin(vMaat.z); vec2 b=vec2(e.x*c+e.y*d,e.y*c-e.x*d); float baan=floor(b.y), dw=(b.x+h1(baan+nr)*7.)/7.; if(gr<.5) basis*=(.90+.20*h2(vec2(baan,floor(dw))+nr))*(1.-.42*max(raster(b.y+.5,1.,.022,px),raster(dw+.5,1.,.004,px*.15)*.8)); // banen dakleer
        float pad=lijn(b.y-(floor(b.y/13.)+.5)*13.,.31,px), tg=max(raster(b.x,.6,.016,px),0.)*fijn; if(gr>.5) basis=mix(basis,C(176.,174.,168.)*(.86+.2*h1(floor(b.x/.6)+nr))*(1.-.4*tg),pad*.85); } // een looppad van tegels over het grind
      if(s!=S_GRIND&&s!=S_ZORG&&h>.82) basis=mix(basis,mix(C(100.,116.,62.),C(136.,96.,70.),smoothstep(.45,.75,wolk(e*.5)))*tx,.8); } } // hier en daar een sedumdak
  if(uSneeuw>.5&&s!=S_ASFALT&&s!=S_STREEP){ float dik=uEffen>.5?1.:smoothstep(.10,.36,.60+(wolk(e*.55+nr)-.5)*1.1-(s==S_TEGELS?.22:0.)+(s==S_PERK?-.14*korrel:0.)), sn=smoothstep(.25,.6,n.y)*dik; basis=mix(basis,C(240.,244.,252.)*(.92+.12*wolk(e*2.1)),sn); nl=normalize(mix(nl,n,sn*.7)); glans*=1.-sn; }
  else if(uSneeuw>.5){ float sn=uEffen>.5?.9:smoothstep(.46,.66,wolk(e*.24+4.)*.7+wolk(e*1.1)*.3)*.75; basis=mix(basis*.75,C(224.,229.,238.),sn); }
  vec3 vv=volume(p+n*1.2); float z=zonlicht(p,n,bias)*smoothstep(-.03,.15,dot(n,uZon)); vec3 k=klei(basis)*ao*schijn(nl,p,vv,z); vec3 rd=reflect(V,nl); rd.y=abs(rd.y)+.01; if(weg) k+=hemelBasis(rd)*pow(1.-max(-V.y,0.),5.)*.14*vv.x;
  k+=uZonK*z*glans*pow(max(dot(rd,uZon),0.),24.)*.5+glans*.3*hemelBasis(rd)*pow(1.-max(-dot(V,nl),0.),3.); gl_FragColor=af(mist(k+gloed,p),p);
}`,
};
