// De drie stijlen als shader. Eén stad, alleen materiaal en licht wisselen.
// Stijl 0 = gouden uur, 1 = Goudse Glazen, 2 = pijpaarde.
export const KAART = { x: -396, y: -388, maat: 816 };

export const gedeeld = /* glsl */`
precision highp float;
uniform sampler2D uLicht, uGrond;
uniform vec3 uZon, uCam, uGolfPlek;
uniform float uGolf, uTijd;
uniform int uOud, uNieuw;
#define C(r,g,b) pow(vec3(r,g,b)/255., vec3(2.2))

float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec2 h22(vec2 p){ return vec2(h2(p), h2(p+17.3)); }
float ruis(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float wolk(vec2 p){ return ruis(p)*.55+ruis(p*2.3)*.3+ruis(p*5.1)*.15; }

// x = afstand tot de loodlijn, y = kleurnummer van het stukje glas
vec2 glas(vec2 p){ vec2 i=floor(p), f=fract(p); float a=9., b=9., id=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=h22(i+g)*.8+.1; float d=length(g+o-f);
    if(d<a){ b=a; a=d; id=h2(i+g+3.1); } else if(d<b) b=d; }
  return vec2(b-a, id); }

int stijlBij(vec3 p){ return distance(p.xz,uGolfPlek.xz)<uGolf ? uNieuw : uOud; }
float golfrand(vec3 p){ float d=distance(p.xz,uGolfPlek.xz)-uGolf; return uOud==uNieuw?0.:exp(-abs(d)*.35)*smoothstep(400.,40.,uGolf); }

vec3 zonkleur(int s){ return s==0?vec3(3.7,1.95,.76):s==1?vec3(2.2,1.6,1.1):vec3(.30,.40,.66); }
vec3 hemel(vec3 d, int s){
  float h=max(d.y,0.), z=max(dot(d,uZon),0.);
  if(s==0){ vec3 c=mix(C(255.,206.,132.),C(244.,176.,128.),smoothstep(0.,.2,h)); c=mix(c,C(96.,150.,176.),smoothstep(.12,.6,h));
    float w=wolk(d.xz/(d.y+.18)*1.3); c=mix(c,C(255.,196.,150.),smoothstep(.52,.8,w)*.55*smoothstep(.02,.2,h));
    return c+vec3(1.,.55,.2)*(pow(z,8.)*.35+pow(z,220.)*2.5); }
  if(s==1){ vec2 q=d.xz/(h+.42)*2.6+3.; vec2 g=glas(q); 
    vec3 c=mix(C(255.,176.,60.),C(214.,58.,92.),smoothstep(0.,.25,h)); c=mix(c,C(30.,66.,170.),smoothstep(.15,.55,h));
    c*=.65+g.y*.8; c+=vec3(.9,.5,.15)*pow(z,6.)*.7; return mix(C(12.,10.,20.),c,smoothstep(.02,.07,g.x)); }
  vec3 c=mix(C(214.,190.,190.),C(120.,143.,186.),smoothstep(0.,.25,h)); c=mix(c,C(38.,56.,98.),smoothstep(.15,.9,h));
  return c+vec3(.25,.12,.05)*pow(z,5.); }

vec2 kaart(vec3 p){ return vec2(p.x-(${KAART.x}.), -p.z-(${KAART.y}.))/${KAART.maat}.; }
// x = in de zon, y = open lucht
vec2 licht(vec3 p, vec3 n){ vec3 a=texture(uLicht,kaart(p+n*1.1)).rgb*255.;
  float b=texture(uLicht,kaart(p+n*2.5)).g*255./8.;
  return vec2(smoothstep(-1.,-.15,p.y-a.r/5.), 1.-.72*clamp((b-p.y)/9.,0.,1.)); }

vec3 belicht(vec3 basis, vec3 n, vec3 p, int s, float spul){
  vec2 l=licht(p,n); float z=max(dot(n,uZon),0.);
  if(s==0){ vec3 sch=mix(C(112.,120.,124.),C(140.,176.,192.),n.y*.5+.5);
    return basis*(zonkleur(0)*z*l.x + sch*1.45*l.y + vec3(.42,.21,.09)*(1.-l.y)*.6 + vec3(.55,.25,.08)*.3*l.y); }
  if(s==1){ float t=max(-dot(n,uZon),0.); return basis*(.42+.75*l.y+ z*l.x*1.1 + t*.9); }
  vec3 sch=mix(C(96.,112.,150.),C(176.,196.,232.),n.y*.5+.5);
  return basis*(zonkleur(2)*(z*.8+.2)*(.55+.45*l.x) + sch*1.15*l.y*l.y + vec3(.02,.025,.045)); }

vec3 mist(vec3 k, vec3 p, int s){ vec3 v=p-uCam; float d=length(v); vec3 r=v/d; r.y=max(r.y,.015);
  float f=1.-exp(-pow(d*(s==0?.0041:s==1?.0036:.0056),1.5)); f*=s==1?.7:1.;
  vec3 h=s==1?mix(C(255.,150.,70.),C(110.,60.,150.),.45):hemel(normalize(vec3(r.x,.03,r.z)),s);
  return mix(k,h,clamp(f,0.,1.)); }

vec4 af(vec3 k, vec3 p){ k+=golfrand(p)*vec3(1.6,1.1,.5);
  k=k*1.12; k=k*(1.+k*.22)/(1.+k*.72); return vec4(pow(max(k,0.),vec3(1./2.2)),1.); }

vec3 glaskleur(float i){ i=fract(i); 
  return i<.18?C(196.,28.,42.):i<.36?C(24.,78.,190.):i<.5?C(240.,176.,40.):i<.62?C(26.,140.,96.):i<.74?C(120.,44.,140.):i<.88?C(236.,220.,180.):C(230.,104.,36.); }
`;

export const gebouw = {
  vertex: /* glsl */`
attribute vec4 aMuur; attribute vec2 aPand;
varying vec3 vP, vN; varying vec4 vMuur; flat varying vec2 vPand;
void main(){ vP=position; vN=normal; vMuur=aMuur; vPand=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragment: gedeeld + /* glsl */`
varying vec3 vP, vN; varying vec4 vMuur; flat varying vec2 vPand;
// rechthoek met zachte rand
float vak(vec2 p, vec2 h, vec2 w){ vec2 d=abs(p)-h; return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y)); }
void main(){
  vec3 n=normalize(vN), p=vP; int s=stijlBij(p);
  float zaad=vPand.x, soort=vPand.y, r=h1(zaad), afst=distance(p,uCam);
  float u=vMuur.x, w=vMuur.y, goot=vMuur.z, jaar=vMuur.w; vec3 basis, gloed=vec3(0.); float lood=1.;
  if(w>.01){ // muur
    vec2 fw=max(fwidth(vec2(u,p.y)),vec2(.012));
    vec3 steen;
    if(soort>1.5) steen=s==2?C(206.,200.,190.):C(172.,154.,124.); else if(soort>.5) steen=C(168.,132.,104.);
    else steen=r<.42?mix(C(134.,66.,48.),C(168.,92.,64.),h1(zaad+3.)):r<.64?mix(C(112.,72.,54.),C(142.,98.,72.),h1(zaad+4.)):r<.86?mix(C(226.,214.,190.),C(240.,232.,216.),h1(zaad+5.)):r<.94?C(186.,150.,104.):C(120.,128.,122.);
    float laag=smoothstep(.0,.35,abs(fract(p.y/.13)-.5)*2.-.55)*smoothstep(.07,.015,fw.y); 
    steen*=1.-.12*laag; steen*=.88+.24*wolk(vec2(u*.7+zaad*9.,p.y*.7));
    float raam=0., rand=0., ruit=0., brandt=0., luik=0., wit=0.;
    if(soort<.5 && w>1.5){
      float et=max(1.,floor(goot/3.05+.5)), eh=goot/et, ko=max(1.,floor(w/1.95)), kb=w/ko;
      vec2 cel=vec2(floor(u/kb), floor(p.y/eh)); vec2 q=vec2(u-(cel.x+.5)*kb, p.y-(cel.y+.5)*eh);
      bool pui=cel.y<.5; vec2 hs=pui?vec2(kb*.40,eh*.37):vec2(min(.52,kb*.33),min(.86,eh*.31));
      if(!pui) q.y+=.05; else q.y+=eh*.06;
      float ok=step(cel.y+1.,et+.01)*step(cel.x+1.,ko+.01);
      if(p.y>goot && w>3.){ q=vec2(u-w*.5,p.y-goot-1.0); hs=vec2(.45,.65); ok=1.; cel=vec2(0.,9.); }
      raam=vak(q,hs,fw)*ok; rand=vak(q,hs+.1,fw)*ok-raam;
      ruit=raam*max(1.-smoothstep(.02,.02+fw.x*1.5,abs(q.x)), 1.-smoothstep(.02,.02+fw.y*1.5,abs(q.y-hs.y*.35)));
      brandt=step(pui?.55:.62,h2(cel+zaad*7.));
    } else if(soort>.5){ // kerk en Stadhuis: hoge vensters
      float kb=soort>1.5?3.1:5.2, on=soort>1.5?1.6:3., bo=soort>1.5?max(goot-1.6,6.):max(goot-1.5,8.);
      float ko=max(1.,floor(w/kb)); kb=w/ko; float x=u-(floor(u/kb)+.5)*kb, hb=soort>1.5?.7:1.25;
      if(soort>1.5){ float eh=(bo-on)/2.; float i=floor((p.y-on)/eh); vec2 q=vec2(x,p.y-on-(i+.5)*eh); raam=(w>2.4&&i>=0.&&i<2.5)?vak(q,vec2(hb,eh*.36),fw):0.; rand=(w>2.4&&i>=0.&&i<2.5)?vak(q,vec2(hb+.14,eh*.36+.14),fw)-raam:0.; if(w>12.&&i>=0.&&i<2.5){ vec2 l=vec2(abs(x)-hb-.42,q.y); luik=vak(l,vec2(.27,eh*.36),fw); wit=1.-smoothstep(.0,.05+fw.y,abs(l.y)/(eh*.36)+abs(l.x)/.27-.62); } ruit=raam*max(1.-smoothstep(.02,.02+fw.x*1.5,abs(abs(x)-.23)),1.-smoothstep(.02,.02+fw.y*1.5,abs(fract(q.y/.6)-.5)*.6)); brandt=1.; }
      else { float top=bo-max(abs(x)-.0,0.)*1.5; raam=w>3.?vak(vec2(x,0.),vec2(hb,1.),fw)*smoothstep(on-fw.y,on+fw.y,p.y)*(1.-smoothstep(top-fw.y,top+fw.y,p.y)):0.; ruit=raam*(1.-smoothstep(.04,.04+fw.x*1.5,abs(abs(x)-.42))); brandt=1.; }
    }
    steen=mix(steen,mix(C(190.,18.,44.),C(246.,240.,232.),wit),luik); float ver=smoothstep(140.,320.,afst);
    if(s==0){ basis=mix(steen,C(232.,224.,208.),rand*.85*(1.-ver)); vec3 rf=hemel(reflect(normalize(p-uCam),n)*vec3(1.,1.,1.)+vec3(0.,.12,0.),0);
      basis=mix(basis,C(26.,36.,42.),raam*(1.-ruit)); gloed+=raam*(1.-ruit)*(rf*(.05+.12*h1(zaad+floor(u)))+brandt*step(.72,soort>1.5?1.:h1(zaad+floor(p.y/3.)))*vec3(1.5,.72,.2)*(.55+.45*smoothstep(.9,-.5,fract(p.y/3.)))); }
    else if(s==1){ vec2 g=glas(vec2(u,p.y)*.62+zaad); basis=mix(glaskleur(r*.9+g.y*.22),glaskleur(g.y),.25)*.62; if(raam>.5) basis=C(255.,214.,120.)*1.25;
      lood=smoothstep(.02,.02+max(fw.x*.9,.03),g.x)*(1.-min(1.,rand*1.2+ruit)); lood*=smoothstep(.04,.05+fw.x,min(u,w-u)); lood=mix(lood,.82,smoothstep(50.,150.,afst)); gloed+=basis*.25; }
    else { basis=C(226.,222.,216.)*(.92+.12*wolk(vec2(u*1.3+zaad,p.y*1.3)))*(1.-.1*laag); basis*=1.-.18*rand; 
      gloed+=raam*(1.-ruit)*(brandt*vec3(2.1,.98,.30)*(.55+.45*smoothstep(.9,-.6,fract(p.y/3.)))+(1.-brandt)*vec3(.03,.04,.07)); basis=mix(basis,C(70.,78.,100.),raam); 
      gloed+=vec3(.55,.24,.07)*.22*smoothstep(4.5,0.,p.y)*step(soort,.5); basis=mix(basis,mix(C(176.,30.,50.),C(240.,238.,238.),wit),luik*.85); basis=mix(basis,C(248.,250.,255.),smoothstep(.35,.0,p.y)*.8); }
  } else { // dak, of kade
    vec3 t=abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)); vec3 b=cross(n,t); vec2 q=vec2(dot(p,t),dot(p,b)); vec2 fw=max(fwidth(q),vec2(.01));
    bool plat=n.y>.95; 
    vec3 pan=r<.62?mix(C(150.,70.,44.),C(186.,96.,58.),h1(zaad+2.)):mix(C(72.,74.,80.),C(98.,96.,96.),h1(zaad+2.));
    if(plat) pan=mix(C(92.,90.,88.),C(134.,128.,120.),r); if(soort>.5) pan=C(74.,90.,106.); if(soort>2.5) pan=C(112.,88.,72.);
    float rij=smoothstep(.1,.5,abs(fract(q.y/.32)-.5))*smoothstep(.14,.03,fw.y)+.5*smoothstep(.1,.5,abs(fract(q.x/.26)-.5))*smoothstep(.1,.03,fw.x);
    pan*=(plat?1.:1.-.2*rij)*(.85+.3*wolk(q*.5+zaad));
    if(s==0) basis=pan;
    else if(s==1){ vec2 g=glas(q*.42+zaad); basis=mix(glaskleur(h1(zaad+8.)),glaskleur(g.y),.3)*.8; lood=smoothstep(.02,.02+max(fw.x*.7,.03),g.x); lood=mix(lood,.85,smoothstep(50.,170.,afst)); gloed+=basis*.18; }
    else { float sn=smoothstep(.25,.6,n.y+.18*wolk(q*.8)); basis=mix(C(214.,208.,204.),C(250.,252.,255.),sn)*(1.-.07*rij*(1.-sn)); }
  }
  vec3 k=belicht(basis,n,p,s,0.)*lood+gloed*lood; gl_FragColor=af(mist(k,p,s),p);
}` };

export const grond = {
  vertex: /* glsl */`varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragment: gedeeld + /* glsl */`
varying vec3 vP;
void main(){ vec3 p=vP, n=vec3(0,1,0), m=texture(uGrond,kaart(p)).rgb; if(m.r>.5) discard; int s=stijlBij(p);
  float afst=distance(p,uCam), dicht=smoothstep(45.,8.,afst), w=wolk(p.xz*.35); vec3 b, gloed=vec3(0.); float lood=1.;
  float klinker=dicht*max(smoothstep(.82,.98,abs(fract(p.x*4.6+floor(p.z*9.)*.5)-.5)*2.),smoothstep(.8,.98,abs(fract(p.z*9.)-.5)*2.));
  float dak=texture(uLicht,kaart(p)).g*255./8.;
  if(s==0){ b=mix(C(176.,146.,122.),C(142.,96.,74.),smoothstep(.3,.7,m.b)); b*=1.-.22*klinker; b=mix(b,mix(C(94.,104.,46.),C(150.,128.,52.),w),smoothstep(.35,.65,m.g)); b*=.8+.4*w;
    float blad=step(.955,h2(floor(p.xz*8.)))*smoothstep(.42,.6,wolk(p.xz*.09+4.))*smoothstep(70.,20.,afst); b=mix(b,mix(C(222.,130.,30.),C(180.,60.,24.),h2(floor(p.xz*8.)+9.)),blad); }
  else if(s==1){ vec2 g=glas(p.xz*.3); b=mix(mix(C(70.,60.,120.),C(230.,190.,120.),g.y),glaskleur(g.y),.35)*.7; b=mix(b,C(40.,150.,80.)*(.6+g.y),smoothstep(.4,.6,m.g)); lood=smoothstep(.02,.06,g.x); lood=mix(lood,.85,smoothstep(40.,150.,afst)); }
  else { b=mix(C(236.,240.,250.),C(214.,220.,236.),smoothstep(.45,.75,wolk(p.xz*.8))*.8); b*=1.-.05*klinker-.1*m.b*w; gloed=vec3(1.,.44,.12)*.10*smoothstep(1.,5.,dak)*(.4+w); }
  gl_FragColor=af(mist(belicht(b,n,p,s,0.)*lood+gloed,p,s),p); }` };

export const water = {
  vertex: grond.vertex,
  fragment: gedeeld + /* glsl */`
varying vec3 vP;
void main(){ vec3 p=vP; int s=stijlBij(p); vec3 v=normalize(p-uCam); float t=uTijd*.5, afst=distance(p,uCam);
  vec2 g=vec2(ruis(p.xz*1.1+vec2(t,t*.6))-.5,ruis(p.xz*1.1+vec2(-t*.7,t)+40.)-.5)+.5*vec2(ruis(p.xz*3.7+t*1.3)-.5,ruis(p.xz*3.7-t+9.)-.5);
  vec3 n=normalize(vec3(g.x*.10,1.,g.y*.10)*vec3(1.,1.,1.)); vec3 r=reflect(v,n); r.y=abs(r.y)+.02; r=normalize(r);
  // spiegeling: loop over de hoogtekaart tot de straal een gebouw raakt
  float st=.8, d=.8, raak=0.; vec3 q=p; for(int i=0;i<16;i++){ q=p+r*d; float h=texture(uLicht,kaart(q)).b*255./5.; if(h>q.y&&h>1.5){ raak=1.; break; } d+=st; st*=1.17; }
  vec3 lucht=hemel(r,s), gevel; if(s==0) lucht=mix(lucht,C(250.,196.,140.),.45); float cel=h2(floor(vec2(q.x+q.z,q.y)*vec2(.55,.35)));
  if(s==0) gevel=mix(C(128.,78.,56.),C(200.,170.,136.),h2(floor(q.xz*.14)))*(.35+.5*smoothstep(0.,12.,q.y)); else if(s==1) gevel=glaskleur(cel)*.7; else gevel=C(120.,134.,170.)*.55+step(.6,cel)*vec3(1.4,.6,.16)*.7;
  vec3 diep=s==0?C(46.,62.,54.):s==1?C(16.,50.,120.):C(28.,40.,66.); float f=.12+.88*pow(1.-max(dot(-v,n),0.),3.5);
  vec3 k=mix(diep,mix(lucht,gevel,raak),clamp(f*1.05+.12,0.,1.)); 
  if(s==1){ vec2 o=glas(p.xz*.35+g*.3); k*=smoothstep(.02,.07,o.x)*(.7+o.y*.6); }
  if(s==2) k=mix(k,C(190.,206.,232.),smoothstep(.62,.72,wolk(p.xz*.22+3.))*.55);
  gl_FragColor=af(mist(k,p,s),p); }` };

export const lucht = {
  vertex: /* glsl */`varying vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }`,
  fragment: gedeeld + /* glsl */`varying vec3 vD; void main(){ vec3 d=normalize(vD); float m=uOud==uNieuw?1.:smoothstep(120.,330.,uGolf);
    gl_FragColor=af(mix(hemel(d,uOud),hemel(d,uNieuw),m),vec3(1e5)); }` };

export const boom = {
  vertex: /* glsl */`
attribute vec4 aBoom; attribute float aKruin; varying vec3 vP,vN; varying float vK,vZ;
uniform float uTijd;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ float z=h(aBoom.x*.37+aBoom.y*.71), rr=aBoom.z, stam=2.6+z*1.6, hoog=rr*(1.05+z*.35); vec3 p=position; vZ=z; vK=aKruin;
  if(aKruin>.5){ float b=.82+.42*h(dot(floor(p*2.6+.5),vec3(1.7,9.2,3.1))+z*50.); p*=b; p=vec3(p.x*rr,p.y*hoog+stam+hoog*.8,p.z*rr); p.xz+=sin(uTijd*1.3+z*20.+p.y)*.05; vN=normalize(position*vec3(1.,.8,1.)); }
  else { p=vec3(p.x*.14,p.y*(stam+hoog*.6),p.z*.14); vN=vec3(position.x,0.,position.z); }
  p+=vec3(aBoom.x,0.,-aBoom.y); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragment: gedeeld + /* glsl */`
varying vec3 vP,vN; varying float vK,vZ;
void main(){ vec3 p=vP,n=normalize(vN),b; int s=stijlBij(p); float a=distance(p,uCam); if(!gl_FrontFacing) n=-n;
  if(vK<.5) b=s==1?C(20.,16.,30.):s==2?C(150.,146.,150.):C(74.,58.,46.);
  else { float g=ruis(vec2(p.x*4.+p.y*2.7,p.z*4.-p.y*3.1))*.5+ruis(vec2(p.x*8.3-p.y*7.1,p.z*8.9+p.y*6.3))*.5, rk=1.-abs(dot(n,normalize(p-uCam))); float gat=(s==2?.50:.30)+.42*smoothstep(.35,1.,rk)+.55*smoothstep(5.,1.2,a); if(g<gat*mix(.55,1.,smoothstep(120.,20.,a))) discard;
    n=normalize(n+(vec3(ruis(p.yz*7.),ruis(p.xz*7.),ruis(p.xy*7.))-.5)*1.5);
    b=s==0?mix(vZ<.35?C(120.,120.,48.):vZ<.7?C(206.,128.,38.):C(178.,70.,32.),C(232.,170.,60.),g*.5):s==1?glaskleur(.40+.2*fract(vZ*3.+floor(g*5.)*.21))*.62:mix(C(168.,166.,176.),C(250.,252.,255.),smoothstep(-.2,.7,n.y+g*.4));
    if(s==0) b*=1.15; }
  vec3 k=belicht(b,n,p,s,0.); if(vK>.5&&s==0) k+=b*zonkleur(0)*.22*max(dot(normalize(p-uCam),uZon),0.);
  gl_FragColor=af(mist(k,p,s),p); }` };

export const vlok = { // sneeuw, blad of lichtstof rond de camera
  vertex: /* glsl */`
attribute vec3 aV; uniform vec3 uCam; uniform float uTijd,uPx; uniform int uNieuw; varying float vA; varying float vH;
void main(){ float B=26.; vec3 val=uNieuw==2?vec3(.6,-1.6,.3):uNieuw==0?vec3(1.1,-.7,.5):vec3(.1,.15,.1);
  vec3 p=aV*B+val*uTijd+sin(uTijd*(.6+aV.x)+aV.yzx*30.)*.4; p=uCam+mod(p-uCam+B*.5,B)-B*.5; vec4 v=viewMatrix*vec4(p,1.); float d=-v.z;
  vH=aV.y; vA=smoothstep(.4,1.6,d)*smoothstep(B*.5,B*.25,d)*(uNieuw==2?.9:step(aV.z,uNieuw==0?.18:.3)*.85);
  gl_Position=projectionMatrix*v; gl_PointSize=min(uPx*(uNieuw==0?.09:.05)/max(d,.3),uPx*.03); }`,
  fragment: /* glsl */`precision highp float; uniform int uNieuw; varying float vA,vH;
void main(){ vec2 q=gl_PointCoord-.5; float r=uNieuw==0?length(q*vec2(1.,1.9)):length(q); float a=smoothstep(.5,.25,r)*vA; if(a<.02) discard;
  gl_FragColor=vec4(uNieuw==2?vec3(1.):uNieuw==0?mix(vec3(.86,.5,.12),vec3(.7,.24,.1),vH):vec3(1.,.86,.5),a); }` };
