// Pijpaarde: witte stad, sneeuw en kaarslicht. Alle kleur en licht zit in deze shaders, er zijn geen extra renderstappen.
export const KAART = { x: -396, y: -388, maat: 816 };

const gedeeld = /* glsl */ `
precision highp float;
uniform sampler2D uLicht, uGrond;
uniform vec3 uZon, uCam;
uniform float uTijd;
#define C(r,g,b) pow(vec3(r,g,b)/255., vec3(2.2))

float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ruis(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float wolk(vec2 p){ return ruis(p)*.55+ruis(p*2.3)*.3+ruis(p*5.1)*.15; }

vec3 hemel(vec3 d){ float h=max(d.y,0.), z=max(dot(d,uZon),0.);
  vec3 c=mix(C(214.,190.,190.),C(120.,143.,186.),smoothstep(0.,.25,h)); c=mix(c,C(38.,56.,98.),smoothstep(.15,.9,h));
  return c+vec3(.25,.12,.05)*pow(z,5.); }

// De lichtkaart is vooraf gebakken: r = hoogte van de schaduw, g = vervaagde hoogte, b = hoogte
vec2 kaart(vec3 p){ return vec2(p.x-(${KAART.x}.), -p.z-(${KAART.y}.))/${KAART.maat}.; }
vec2 licht(vec3 p, vec3 n){ float a=texture(uLicht,kaart(p+n*1.1)).r*255., b=texture(uLicht,kaart(p+n*2.5)).g*255./8.;
  return vec2(smoothstep(-1.,-.15,p.y-a/5.), 1.-.72*clamp((b-p.y)/9.,0.,1.)); }
vec3 belicht(vec3 basis, vec3 n, vec3 p){ vec2 l=licht(p,n); float z=max(dot(n,uZon),0.);
  vec3 sch=mix(C(96.,112.,150.),C(176.,196.,232.),n.y*.5+.5);
  return basis*(vec3(.30,.40,.66)*(z*.8+.2)*(.55+.45*l.x)+sch*1.15*l.y*l.y+vec3(.02,.025,.045)); }
vec3 mist(vec3 k, vec3 p){ vec3 v=p-uCam; float d=length(v), f=1.-exp(-pow(d*.0056,1.5));
  return mix(k,hemel(normalize(vec3(v.x/d,.03,v.z/d))),clamp(f,0.,1.)); }
vec4 af(vec3 k){ k=k*1.12; k=k*(1.+k*.22)/(1.+k*.72); return vec4(pow(max(k,0.),vec3(1./2.2)),1.); }
`;

export const gebouw = {
  vertexShader: /* glsl */ `
attribute vec4 aMuur; attribute vec2 aPand;
varying vec3 vP, vN; varying vec4 vMuur; flat varying vec2 vPand;
void main(){ vP=position; vN=normal; vMuur=aMuur; vPand=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP, vN; varying vec4 vMuur; flat varying vec2 vPand;
float vak(vec2 p, vec2 h, vec2 w){ vec2 d=abs(p)-h; return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y)); }
void main(){
  vec3 n=normalize(vN), p=vP, basis, gloed=vec3(0.);
  float zaad=vPand.x, soort=vPand.y, u=vMuur.x, w=vMuur.y, goot=vMuur.z;
  if(w>.01){ // muur
    vec2 fw=max(fwidth(vec2(u,p.y)),vec2(.012));
    float laag=smoothstep(.0,.35,abs(fract(p.y/.13)-.5)*2.-.55)*smoothstep(.07,.015,fw.y);
    float raam=0., rand=0., ruit=0., brandt=0., luik=0., wit=0.;
    if(soort<.5 && w>1.5){ // huis: verdiepingen en ramen volgen uit goothoogte en gevelbreedte
      float et=max(1.,floor(goot/3.05+.5)), eh=goot/et, ko=max(1.,floor(w/1.95)), kb=w/ko;
      vec2 cel=vec2(floor(u/kb), floor(p.y/eh)), q=vec2(u-(cel.x+.5)*kb, p.y-(cel.y+.5)*eh);
      bool pui=cel.y<.5; vec2 hs=pui?vec2(kb*.40,eh*.37):vec2(min(.52,kb*.33),min(.86,eh*.31));
      q.y+=pui?eh*.06:.05;
      float ok=step(cel.y+1.,et+.01)*step(cel.x+1.,ko+.01);
      if(p.y>goot && w>3.){ q=vec2(u-w*.5,p.y-goot-1.); hs=vec2(.45,.65); ok=1.; cel=vec2(0.,9.); }
      raam=vak(q,hs,fw)*ok; rand=vak(q,hs+.1,fw)*ok-raam;
      ruit=raam*max(1.-smoothstep(.02,.02+fw.x*1.5,abs(q.x)), 1.-smoothstep(.02,.02+fw.y*1.5,abs(q.y-hs.y*.35)));
      brandt=step(pui?.55:.62,h2(cel+zaad*7.));
    } else if(soort>1.5 && soort<2.5){ // Stadhuis: drie rijen hoge vensters met rood-witte luiken
      float on=1.6, bo=max(goot-1.6,6.), ko=max(1.,floor(w/3.1)), kb=w/ko, x=u-(floor(u/kb)+.5)*kb, eh=(bo-on)/2., i=floor((p.y-on)/eh);
      vec2 q=vec2(x,p.y-on-(i+.5)*eh); float ok=(w>2.4&&i>=0.&&i<2.5)?1.:0.;
      raam=vak(q,vec2(.7,eh*.36),fw)*ok; rand=vak(q,vec2(.84,eh*.36+.14),fw)*ok-raam;
      if(w>12.){ vec2 l=vec2(abs(x)-1.12,q.y); luik=vak(l,vec2(.27,eh*.36),fw)*ok; wit=1.-smoothstep(0.,.05+fw.y,abs(l.y)/(eh*.36)+abs(l.x)/.27-.62); }
      ruit=raam*max(1.-smoothstep(.02,.02+fw.x*1.5,abs(abs(x)-.23)),1.-smoothstep(.02,.02+fw.y*1.5,abs(fract(q.y/.6)-.5)*.6)); brandt=1.;
    } else if(soort>.5 && soort<1.5){ // kerk: spitse vensters
      float bo=max(goot-1.5,8.), ko=max(1.,floor(w/5.2)), kb=w/ko, x=u-(floor(u/kb)+.5)*kb, top=bo-abs(x)*1.5;
      raam=w>3.?vak(vec2(x,0.),vec2(1.25,1.),fw)*smoothstep(3.-fw.y,3.+fw.y,p.y)*(1.-smoothstep(top-fw.y,top+fw.y,p.y)):0.;
      ruit=raam*(1.-smoothstep(.04,.04+fw.x*1.5,abs(abs(x)-.42))); brandt=1.;
    }
    basis=C(226.,222.,216.)*(.92+.12*wolk(vec2(u*1.3+zaad,p.y*1.3)))*(1.-.1*laag)*(1.-.18*rand);
    gloed+=raam*(1.-ruit)*mix(vec3(.03,.04,.07),vec3(2.1,.98,.30)*(.55+.45*smoothstep(.9,-.6,fract(p.y/3.))),brandt);
    basis=mix(basis,C(70.,78.,100.),raam);
    gloed+=vec3(.55,.24,.07)*.22*smoothstep(4.5,0.,p.y)*step(soort,.5);
    basis=mix(basis,mix(C(176.,30.,50.),C(240.,238.,238.),wit),luik*.85);
    basis=mix(basis,C(248.,250.,255.),smoothstep(.35,.0,p.y)*.8);
  } else { // dak of kade, met sneeuw waar het plat genoeg is
    vec3 t=abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), b=cross(n,t); vec2 q=vec2(dot(p,t),dot(p,b)), fw=max(fwidth(q),vec2(.01));
    float rij=smoothstep(.1,.5,abs(fract(q.y/.32)-.5))*smoothstep(.14,.03,fw.y)+.5*smoothstep(.1,.5,abs(fract(q.x/.26)-.5))*smoothstep(.1,.03,fw.x);
    float sn=smoothstep(.25,.6,n.y+.18*wolk(q*.8));
    basis=mix(C(214.,208.,204.),C(250.,252.,255.),sn)*(1.-.07*rij*(1.-sn));
  }
  gl_FragColor=af(mist(belicht(basis,n,p)+gloed,p));
}`,
};

const vlakVertex = /* glsl */ `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;

export const grond = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP;
void main(){ vec3 p=vP, m=texture(uGrond,kaart(p)).rgb; if(m.r>.5) discard;
  float dicht=smoothstep(45.,8.,distance(p,uCam)), w=wolk(p.xz*.35);
  float klinker=dicht*max(smoothstep(.82,.98,abs(fract(p.x*4.6+floor(p.z*9.)*.5)-.5)*2.),smoothstep(.8,.98,abs(fract(p.z*9.)-.5)*2.));
  float dak=texture(uLicht,kaart(p)).g*255./8.;
  vec3 b=mix(C(236.,240.,250.),C(214.,220.,236.),smoothstep(.45,.75,wolk(p.xz*.8))*.8)*(1.-.05*klinker-.1*m.b*w);
  vec3 gloed=vec3(1.,.44,.12)*.10*smoothstep(1.,5.,dak)*(.4+w);
  gl_FragColor=af(mist(belicht(b,vec3(0,1,0),p)+gloed,p)); }`,
};

export const water = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP;
void main(){ vec3 p=vP, v=normalize(p-uCam); float t=uTijd*.5;
  vec2 g=vec2(ruis(p.xz*1.1+vec2(t,t*.6))-.5,ruis(p.xz*1.1+vec2(-t*.7,t)+40.)-.5)+.5*vec2(ruis(p.xz*3.7+t*1.3)-.5,ruis(p.xz*3.7-t+9.)-.5);
  vec3 n=normalize(vec3(g.x*.10,1.,g.y*.10)), r=reflect(v,n); r.y=abs(r.y)+.02; r=normalize(r);
  // spiegeling: loop over de hoogtekaart tot de straal een gebouw raakt
  float st=.8, d=.8, raak=0.; vec3 q=p;
  for(int i=0;i<16;i++){ q=p+r*d; float h=texture(uLicht,kaart(q)).b*255./5.; if(h>q.y&&h>1.5){ raak=1.; break; } d+=st; st*=1.17; }
  float cel=h2(floor(vec2(q.x+q.z,q.y)*vec2(.55,.35)));
  vec3 gevel=C(120.,134.,170.)*.55+step(.6,cel)*vec3(1.4,.6,.16)*.7;
  float f=.12+.88*pow(1.-max(dot(-v,n),0.),3.5);
  vec3 k=mix(C(28.,40.,66.),mix(hemel(r),gevel,raak),clamp(f*1.05+.12,0.,1.));
  k=mix(k,C(190.,206.,232.),smoothstep(.62,.72,wolk(p.xz*.22+3.))*.55);
  gl_FragColor=af(mist(k,p)); }`,
};

export const lucht = {
  vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vD; void main(){ gl_FragColor=af(hemel(normalize(vD))); }`,
};

export const boom = {
  vertexShader: /* glsl */ `
attribute vec4 aBoom; attribute float aKruin; varying vec3 vP,vN; varying float vK;
uniform float uTijd;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ float z=h(aBoom.x*.37+aBoom.y*.71), rr=aBoom.z, stam=2.6+z*1.6, hoog=rr*(1.05+z*.35); vec3 p=position; vK=aKruin;
  if(aKruin>.5){ float b=.82+.42*h(dot(floor(p*2.6+.5),vec3(1.7,9.2,3.1))+z*50.); p*=b; p=vec3(p.x*rr,p.y*hoog+stam+hoog*.8,p.z*rr); p.xz+=sin(uTijd*1.3+z*20.+p.y)*.05; vN=normalize(position*vec3(1.,.8,1.)); }
  else { p=vec3(p.x*.14,p.y*(stam+hoog*.6),p.z*.14); vN=vec3(position.x,0.,position.z); }
  p+=vec3(aBoom.x,0.,-aBoom.y); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP,vN; varying float vK;
void main(){ vec3 p=vP,n=normalize(vN),b=C(150.,146.,150.); float a=distance(p,uCam); if(!gl_FrontFacing) n=-n;
  if(vK>.5){ float g=ruis(vec2(p.x*4.+p.y*2.7,p.z*4.-p.y*3.1))*.5+ruis(vec2(p.x*8.3-p.y*7.1,p.z*8.9+p.y*6.3))*.5, rk=1.-abs(dot(n,normalize(p-uCam)));
    float gat=.50+.42*smoothstep(.35,1.,rk)+.55*smoothstep(5.,1.2,a); if(g<gat*mix(.55,1.,smoothstep(120.,20.,a))) discard;
    n=normalize(n+(vec3(ruis(p.yz*7.),ruis(p.xz*7.),ruis(p.xy*7.))-.5)*1.5);
    b=mix(C(168.,166.,176.),C(250.,252.,255.),smoothstep(-.2,.7,n.y+g*.4)); }
  gl_FragColor=af(mist(belicht(b,n,p),p)); }`,
};

export const sneeuw = {
  vertexShader: /* glsl */ `
attribute vec3 aV; uniform vec3 uCam; uniform float uTijd,uPx; varying float vA;
void main(){ float B=26.; vec3 p=aV*B+vec3(.6,-1.6,.3)*uTijd+sin(uTijd*(.6+aV.x)+aV.yzx*30.)*.4; p=uCam+mod(p-uCam+B*.5,B)-B*.5;
  vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; vA=smoothstep(.4,1.6,d)*smoothstep(B*.5,B*.25,d)*.9;
  gl_Position=projectionMatrix*v; gl_PointSize=min(uPx*.05/max(d,.3),uPx*.03); }`,
  fragmentShader: /* glsl */ `precision highp float; varying float vA;
void main(){ float a=smoothstep(.5,.25,length(gl_PointCoord-.5))*vA; if(a<.02) discard; gl_FragColor=vec4(1.,1.,1.,a); }`,
};

export const lichtje = {
  vertexShader: /* glsl */ `
attribute vec2 aStaat; uniform vec3 uCam; uniform float uTijd,uPx; varying float vA, vEerst;
void main(){ vec3 p=position; p.y+=sin(uTijd*1.7+p.x)*.08; vec4 v=viewMatrix*vec4(p,1.); float d=max(-v.z,.1); vEerst=aStaat.y;
  vA=aStaat.x*smoothstep(170.,60.,d); float maat=mix(1.9,2.7+.35*sin(uTijd*5.),aStaat.y);
  gl_Position=projectionMatrix*v; gl_PointSize=aStaat.x<.01?0.:clamp(uPx*maat*.62/d,uPx*.022,uPx*.5); }`,
  fragmentShader: /* glsl */ `precision highp float; varying float vA, vEerst;
void main(){ float r=length(gl_PointCoord-.5)*2.; float kern=smoothstep(.26,.18,r), halo=pow(max(1.-r,0.),2.2);
  vec3 k=mix(vec3(1.,.56,.12),vec3(1.,.95,.76),kern); gl_FragColor=vec4(k,(kern+halo*(.55+.25*vEerst))*vA); }`,
};
