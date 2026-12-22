import { gedeeld } from './gedeeld';

const HASH = 'float h(float n){ return fract(sin(n*12.9898)*43758.5453); }';
// aBoom: oost, noord, straal, soort. De kruin bestaat uit bollen; dichtbij komen er losse bladeren omheen.
// Blad groeit en krimpt met de afstand, en verre bollen worden vanzelf hoekig. Wisselt een boom van laag, dan is aan
// beide kanten van de grens precies hetzelfde te zien. De maten horen bij GRENS in bomen.ts.
const plaats = /* glsl */ `
attribute vec4 aBoom; attribute vec4 aDeel; varying vec3 vP,vN; varying vec2 vK; flat varying vec3 vSoort; flat varying float vZaad,vMaat; uniform float uTijd, uSneeuw; uniform vec3 uCam;
${HASH}
void main(){ float z=h(aBoom.x*.37+aBoom.y*.71), rr=aBoom.z*1.12, stam=2.5+z*1.3, hoog=rr*(1.08+z*.3); vec3 p=position; float dr=z*6.2831; mat2 R=mat2(cos(dr),sin(dr),-sin(dr),cos(dr));
  vSoort=vec3(aDeel.w,z,h(z*77.)); vK=aDeel.xy; vZaad=aDeel.z; vMaat=1.;
#ifndef KAART
  float ver=distance(vec2(aBoom.x,-aBoom.y),uCam.xz);
  if(aDeel.w>3.5) vMaat=uSneeuw*step(z,.82)*(1.-smoothstep(92.,114.,ver)); // lampje
  else if(aDeel.w>2.5) vMaat=1.-smoothstep(0.,6.,ver-22.-aDeel.z*14.); else if(aDeel.w>1.5) vMaat=1.-smoothstep(0.,8.,ver-78.-aDeel.z*32.);
  else if(aDeel.w>.5){ float hoekig=smoothstep(122.,160.,ver); p+=normal*aDeel.z*(mix(.8,1.,smoothstep(80.,118.,ver))*mix(1.,aDeel.x>.5?0.:1.12,hoekig)*mix(1.,aDeel.y>.5?.8507:1.,hoekig)-1.); }
#endif
  if(aDeel.w>.5){ p.xz=R*p.xz; vec3 o=normalize(p*vec3(1.,.9,1.)); vec3 nn=normal; nn.xz=R*nn.xz; vN=normalize(mix(o,nn,.55));
    p=vec3(p.x*rr,p.y*hoog+stam+hoog*.78,p.z*rr); float wind=sin(uTijd*1.1+z*20.+p.y*.7)*.05+sin(uTijd*2.7+position.x*9.+position.z*7.)*(aDeel.w>1.5?.035:.012); p.x+=wind*(p.y*.18); p.z+=wind*.6*(p.y*.18); }
  else { p=vec3(p.x*(.07+rr*.028),p.y*(stam+hoog*.9),p.z*(.07+rr*.028)); p.xz=R*p.xz; vec3 nn=normal; nn.xz=R*nn.xz; vN=nn; }
  #ifndef KAART
  p*=1.-smoothstep(400.,455.,ver);
#endif
  p+=vec3(aBoom.x,0.,-aBoom.y); vP=p; vec4 oog=viewMatrix*vec4(p,1.);
#ifndef KAART
  if(aDeel.w>3.5) oog.xy+=aDeel.xy*max(.042,ver*.0017)*vMaat;
#endif
  gl_Position=vMaat<.02?vec4(2.,2.,2.,1.):projectionMatrix*oog; }`;

export const boom = {
  vertexShader: plaats,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP,vN; varying vec2 vK; flat varying vec3 vSoort; flat varying float vZaad,vMaat;
void main(){ vec3 p=vP, n=normalize(vN), naar=p-uCam; float a=length(naar); vec3 V=naar/a; vec3 b;
  if(vSoort.x>3.5){ float r=length(vK); if(r>1.) discard; gl_FragColor=af(mist(mix(C(255.,232.,180.),C(255.,186.,96.),smoothstep(.2,1.,r))*(.45+4.5*uLampen)*(.8+.2*sin(uTijd*(1.+vZaad*2.)+vZaad*40.)),p),p); return; }
  if(vSoort.x<.5){ b=C(92.,74.,62.)*(.7+.5*ruis(vec2(p.x*9.+p.z*9.,p.y*2.5))); b=mix(b,C(200.,200.,206.),uSneeuw*.5); gl_FragColor=af(mist(belicht(b,n,p),p),p); return; }
  float fijn=smoothstep(55.,8.,a), diep=vSoort.x>1.5?1.:mix(1.,.62,smoothstep(130.,30.,a));
  float tint=0.;
  if(vSoort.x>1.5){ if(uSneeuw>.5&&vZaad>.55) discard; float raak=0.; // acht blaadjes per pluk, elk met een eigen draai en tint
    for(int i=0;i<8;i++){ float f=float(i)+vZaad*37.; vec2 m=(vec2(h1(f),h1(f+.37))-.5)*1.36, q=vK.xy-m; float w=h1(f+.71)*6.283; q=mat2(cos(w),sin(w),-sin(w),cos(w))*q; float s=(.30+.12*h1(f+.13))*(.15+.85*smoothstep(.5,3.4,a))*vMaat; q/=s; float r=abs(q.y)*1.9+q.x*q.x*.9; if(r<.85*(1.-.25*q.x)){ raak=1.; tint=h1(f+.53); n=normalize(n+V*-.0+vec3(q.y*.5,.0,q.x*.3)+(h1(f+.9)-.5)*.7); } }
    if(raak<.5) discard; }
  else { float g=ruis(p.xy*3.1+p.z*2.3)*.6+ruis(p.zy*7.3+p.x*5.1)*.4, rk=abs(dot(n,V)); if(g>.42+rk*1.5+(1.-smoothstep(70.,20.,a))*.6-(1.-smoothstep(1.,4.5,a))*.55) discard;
    n=normalize(n+(vec3(ruis(p.yz*5.1),ruis(p.xz*5.1),ruis(p.xy*5.1))-.5)*1.1*fijn+(vec3(ruis(p.yz*13.),ruis(p.xz*13.),ruis(p.xy*13.))-.5)*.9*fijn); }
  float k=vSoort.z; vec3 k1=k<.34?C(238.,166.,44.):k<.62?C(224.,112.,36.):k<.8?C(212.,96.,46.):C(168.,156.,54.); vec3 k2=k<.34?C(214.,120.,30.):k<.62?C(196.,84.,36.):k<.8?C(176.,70.,44.):C(116.,122.,44.);
  float t=vSoort.x>1.5?tint:.55*ruis(p.xz*2.1+p.y*2.7); b=mix(k2,k1,t); b=mix(b,mix(C(168.,166.,176.),C(250.,252.,255.),smoothstep(-.2,.6,n.y+t*.4)),uSneeuw*.95);
  float binnen=smoothstep(-1.,.75,vN.y)*.5+.5; vec3 v=volume(p+normalize(vN)*1.5+vec3(0.,.5,0.)); vec2 zz=texture(uSchaduw,regio(p+uZon*2.4)).rg; float zon=smoothstep(-.3,.5,p.y+2.4*uZon.y-zz.r)*mix(.55,1.,smoothstep(-2.5,1.,p.y+2.4*uZon.y+1.-zz.g));
  vec3 L=b*diep*(schijn(n,p,v,zon)*binnen+uZonK*zon*(.16+.55*pow(max(dot(V,uZon),0.),3.))*(1.-uSneeuw)*smoothstep(-.4,.6,dot(normalize(vN),uZon)+.5)*vec3(1.1,.85,.4));
  gl_FragColor=af(mist(L,p),p); }`,
};

/** Alleen de vorm, voor de kaart van bovenaf. */
export const boomVormVertex = `#define KAART\n${plaats}`;
