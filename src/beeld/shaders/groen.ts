import { PLAATS } from '../../plaats';
import { gedeeld } from './gedeeld';

const [GOUD, ORANJE, ROOD, KEER] = PLAATS.herfst.map(v => v.toFixed(3));
const HASH = 'float h(float n){ return fract(sin(n*12.9898)*43758.5453); }';
// aBoom: oost, noord, straal, soort. Elke boom krijgt een eigen draai, hoogte en kleur uit zijn plek. Soort -1 is een gewone boom met een hoge kruin: daar vlieg je onderdoor (tools/stad/kruinen.py).
const boomMaat = /* glsl */ `float z=h(aBoom.x*.37+aBoom.y*.71), rr=aBoom.z*1.12, ds=mod(aBoom.w,2.), stam=aBoom.w<.5||ds>.5?2.5+z*1.3:.12, hoog=rr*(1.08+z*.3), dr=z*6.2831; if(aBoom.w<-.5) stam+=4.2; mat2 R=mat2(cos(dr),sin(dr),-sin(dr),cos(dr));`;
/** Hoeveel takken er op een afstand staan en hoe groot ze zijn. De maten horen bij deelOp en GRENS in bomen.ts. uDun: de spiegel en de schaduw doen het met minder, grotere takken. */
const plaats = (schaduw: boolean) => /* glsl */ `
attribute vec4 aBoom, aDeel; attribute vec3 aHoek; varying vec3 vP,vN; varying vec2 vK; flat varying vec3 vSoort; flat varying float vZaad,vDiep; uniform float uTijd, uSneeuw, uDun; uniform vec3 uCam;
${HASH}
void main(){ ${boomMaat} float soort=aDeel.w, lot=fract(aDeel.z), ver=distance(vec2(aBoom.x,-aBoom.y),uCam.xz), maat=1.; vec3 p=position, o=aHoek, n=normal;
  if(soort>1.5&&soort<3.5){ float deel=clamp(pow(28./max(ver,1.),1.35),.032,1.2)*(soort>2.5?1.:uDun); maat=smoothstep(deel,deel*.82,lot)*(soort>2.5?pow(deel,-.30):1.16*pow(deel,-.42)${schaduw ? '*.80' : ''})*(.92+.16*h(aDeel.z*7.+z*31.)); }${schaduw ? ' // iets kleiner, dan vallen er zonnevlekken tussen de bladeren door' : ''}
  else if(soort<1.5){ if(aBoom.w>1.5) maat=0.; } // een heester en een zijkruin hebben geen eigen stam
  else if(soort>3.5) maat=uSneeuw*step(z,.82)*(1.-smoothstep(92.,114.,ver)); // lampje
  if(aBoom.w>1.5&&soort>1.5&&soort<3.5) maat*=ds>.5?step(lot,.7)*1.15:step(lot,.45)*1.4; // heesters en zijkruinen doen het met minder, grotere takken
  vSoort=vec3(soort,z,h(z*77.)*.999+aBoom.w); vK=aDeel.xy; vZaad=aDeel.z; vDiep=smoothstep(.15,1.02,length(p*vec3(1.,.95,1.)))*(.72+.28*smoothstep(-.7,.5,p.y));
  p.xz=R*p.xz; o.xz=R*o.xz; n.xz=R*n.xz; p=vec3(p.x*rr,p.y*hoog+stam+hoog*.78,p.z*rr); if(soort<1.5){ if(soort>.5) p.y=0.; else if(position.y<-.6) p.y=.34; p+=o*(.62+rr*.10)*(aBoom.w>.5&&aBoom.w<1.5&&soort<.5?1.9:1.); } else if(soort<3.5){${schaduw ? '' : ' maat*=smoothstep(1.5,4.4,distance(p+vec3(aBoom.x,0.,-aBoom.y),uCam));'} p+=o*rr*1.05*maat; }${schaduw ? '' : ' // blad vlak bij de drone wijkt uit: ook midden in een kruin zie je waar je heen vliegt'}
  float wieg=p.y*p.y*.0011, w=uTijd*1.1+z*20.; p.x+=sin(w+p.y*.35)*wieg; p.z+=cos(w*.83+p.y*.3)*wieg*.7; if(soort>1.5&&soort<2.5){ float t=uTijd*(2.2+lot)+lot*60.; p+=o*rr*(sin(t)*.045+sin(t*2.3+aDeel.x*2.)*.03)+vec3(sin(t*.7),0.,cos(t*.8))*.018*(aDeel.y+1.); }
  p*=1.-smoothstep(400.,455.,ver); p+=vec3(aBoom.x,0.,-aBoom.y); vP=p; vN=n; vec4 oog=viewMatrix*vec4(p,1.);
  ${schaduw ? '' : 'if(soort>3.5) oog.xy+=aDeel.xy*max(.042,ver*.0017)*maat;'}
  gl_Position=maat<.02${schaduw ? '||soort>3.5' : ''}?vec4(2.,2.,2.,1.):projectionMatrix*oog; }`;

// De dekking wordt met de afstand iets ruimer genomen, anders verdampt een boom in de verte. Bij gladde randen (vier monsters) loopt de rand zacht uit.
export const uitTak = /* glsl */ `uniform sampler2D uTak; uniform float uHard;
vec4 takOp(vec2 u){ vec2 d=fwidth(u)*1024.; float fijn=max(0.,log2(max(max(d.x,d.y),1e-4))); vec4 t=texture(uTak,u); t.a*=1.+fijn*mix(.36,.75,uSneeuw); t.a=uHard>.5?step(.42,t.a):clamp((t.a-.42)/max(fwidth(t.a),.02)+.5,0.,1.); return t; }
vec4 tak(vec2 k, float zaad){ float i=floor(zaad); if(uSneeuw>.5&&i>1.5){ i-=2.; k.x=-k.x; } return takOp((vec2(mod(i,2.),floor(i*.5))+vec2(k.x*.5+.5,.5-k.y*.5))*.5); }`; // 's winters staan er twee kale takken op het blad; de onderste helft is sparrengroen

export const boom = {
  vertexShader: plaats(false),
  fragmentShader: gedeeld + uitTak + /* glsl */ `
varying vec3 vP,vN; varying vec2 vK; flat varying vec3 vSoort; flat varying float vZaad,vDiep;
void main(){ vec3 p=vP, naar=p-uCam; float a=length(naar); vec3 V=naar/a;
  if(vSoort.x>3.5){ float r=length(vK); if(r>1.) discard; vec4 u=af(mist(mix(C(255.,232.,180.),C(255.,186.,96.),smoothstep(.2,1.,r))*(.45+4.5*uLampen)*(.8+.2*sin(uTijd*(1.+vZaad*2.)+vZaad*40.)),p),p); gl_FragColor=vec4(u.rgb,1.); return; }
  if(vSoort.x<1.5){ vec3 n=normalize(vN), t=normalize(vec3(-n.z,0.,n.x)+vec3(1e-4)), op=cross(n,t); float ho; vec2 go; vec3 b=C(134.,116.,98.)*stof(vec2(vK.x*.9+vSoort.y*3.,-vK.y),8,ho,go); n=normalize(n+(t*go.x+op*go.y)*.75); b*=mix(.45,1.,ho); b=mix(b,C(96.,112.,72.)*.9,smoothstep(.45,.75,wolk(p.xz*2.+p.y*.7))*.35*(1.-uSneeuw));
    b=mix(b,C(240.,244.,252.),uSneeuw*smoothstep(.15,.6,normalize(vN).y+go.y*.25+(ho-.5)*.4)); vec3 v=volume(p+n*.8+vec3(0.,.4,0.)); vec4 u=af(mist(b*schijn(n,p,v,zonlicht(p,normalize(vN),.2))*(vK.y>3.?.62:1.),p),p); gl_FragColor=vec4(u.rgb,1.); return; }
  vec4 g=tak(vK,vZaad); vec3 b=uitFoto(g.rgb), rond=normalize(vN), vlak=normalize(cross(dFdx(p),dFdy(p))); if(dot(vlak,V)>0.) vlak=-vlak; g.a*=smoothstep(.10,.38,-dot(vlak,V)); if(g.a<.03) discard; else { // een vlak dat je van opzij ziet verdwijnt, anders wordt het een streep. Tussen de blaadjes door hoeft er niets uitgerekend te worden
  if(vSoort.x>2.5){ vec3 n=normalize(rond*.6+vlak*.4+vec3(0.,.35,0.)), v=volume(p+rond*.8); float wit=smoothstep(.07,.34,b.g+(rond.y*.5+.1)*.10); b=mix(mix(vec3(dot(b,vec3(.33))),b,.7)*1.25,vec3(.86,.89,.96),wit*.92); vec4 u=af(mist(b*schijn(n,p,v,zonOp(p+uZon*.25,vec3(0.),p+uZon*.8,.2))*mix(.72,1.,vDiep),p),p); gl_FragColor=vec4(u.rgb,uHard>.5?1.:g.a); return; }
  // kleur: goud, oranje, rood, en wat nog groen is of net verkleurt; binnen een boom verschilt het per tak
  float k=fract(vSoort.z), wat=floor(vSoort.z), eigen=h1(vZaad*3.7); vec3 tint=k<${GOUD}?mix(vec3(1.10,1.16,1.),vec3(.62,1.06,1.3),eigen*eigen*.8):k<${ORANJE}?vec3(1.12,.78,.60):k<${ROOD}?vec3(1.02,.50,.40):k<${KEER}?mix(vec3(.34,.86,1.5),vec3(.86,1.10,1.1),eigen*eigen):vec3(.30,.70,1.25); if(wat>.5) tint=mod(wat,2.)>.5?vec3(.46,.25,.40):wat<3.?vec3(.34,.74,1.15):vec3(.86,.44,.62); tint=mix(tint,vec3(.92,.95,.9),.25*eigen)*(.86+.28*h1(vZaad*9.1+k)); b*=tint*.80; b=max(mix(vec3(dot(b,vec3(.3,.6,.1))),b,1.10),0.)*mix(vec3(.66,.98,.80),vec3(1.),smoothstep(.15,.85,vDiep)); // binnenin is het blad nog groener
  if(uEffen>.5) b=vec3(.70,.68,.67)*(.62+1.3*dot(b,vec3(.3,.6,.1)));
  float licht=dot(b,vec3(.3,.6,.1)), tegen=max(dot(V,uZon),0.), kant=dot(rond,uZon); vec3 n=normalize(rond*.86+vlak*.20+(g.rgb-vec3(.62,.44,.16)).gbr*.7), v=volume(p+rond*1.5+vec3(0.,.5,0.)); float zon=zonOp(p+uZon*.30,vec3(0.),p+uZon*1.1,.2), diep=mix(.46,1.,vDiep);
  vec3 L=b*(uZonK*zon*(max(dot(n,uZon),0.)*.72+.28*smoothstep(-.3,.7,kant))*mix(.62,1.,vDiep)+omgeving(n)*(v.x*1.12+.05)*diep*(.9+.1*n.y)+uKaats*v.y*.6*diep+uKaars*v.z*.5+lampOp(n,p)*1.3);
  vec3 door=b*mix(vec3(1.),b/max(licht,.02),.55)*vec3(1.15,1.02,.72); L+=door*uZonK*zon*(.20+1.15*tegen*tegen*tegen)*smoothstep(.75,-.6,kant)*mix(.5,1.,vDiep); // blad laat licht door en gloeit als de zon erachter staat
  vec4 u=af(mist(L,p),p); gl_FragColor=vec4(u.rgb,uHard>.5?1.:g.a); } }`,
};

/** Dezelfde boom voor de zonneschaduw: alleen de vorm en de gaten tussen het blad. */
export const boomSchaduw = {
  vertexShader: plaats(true),
  fragmentShader: /* glsl */ `precision highp float; uniform float uSneeuw; ${uitTak} varying vec2 vK; flat varying vec3 vSoort; flat varying float vZaad; void main(){ if(vSoort.x>1.5&&tak(vK,vZaad).a<.5) discard; gl_FragColor=vec4(1.); }`,
};

/** Alleen de bollen, voor de kaart van bovenaf. */
export const boomVormVertex = `attribute vec4 aBoom; varying vec3 vP; ${HASH} void main(){ ${boomMaat} vec3 p=position; p.xz=R*p.xz; p=vec3(p.x*rr,p.y*hoog+stam+hoog*.78,p.z*rr)+vec3(aBoom.x,0.,-aBoom.y); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
