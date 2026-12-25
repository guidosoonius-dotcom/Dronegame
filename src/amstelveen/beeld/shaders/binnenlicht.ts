// Het licht binnen in Langerhuize. Er is geen kaart van gebakken: de rijen buislampen, de open ingang en het glazen dak worden per beeldpunt uitgerekend, voor de muren, de auto's, de mensen en je eigen toestel hetzelfde.
import { ATRIUM as A, GARAGE as G, INGANG, verdieping, VOORLIJN as VL } from '../../stad/ruimte';

const f = (v: number) => v.toFixed(4).replace(/0+$/, '');
const [[ax, ay], [bx, by]] = [INGANG.van, INGANG.tot], lang = Math.hypot(bx - ax, by - ay), langs = [(bx - ax) / lang, (by - ay) / lang], MIDDEN = [(ax + bx) / 2, (ay + by) / 2 - 0.2];
/** Waar de lampen hangen, in meters: de eerste rij, en hoe ver ze uit elkaar liggen. */
const RIJ = G.banen[0], LAMP = G.x0 + 2;

export const garageGlsl = /* glsl */ `
const vec3 BUISK=vec3(1.,.925,.80), IN_M=vec3(${f(MIDDEN[0])},${f(INGANG.hoog / 2)},${f(-MIDDEN[1])}), IN_N=vec3(${f(langs[1])},0.,${f(langs[0])}), IN_A=vec3(${f(langs[0])},0.,${f(-langs[1])});
float laagrand(float x){ float d=max(x+68.,0.); return x<${f(G.oostVoor + 0.1)}?31.4-.0081*d*d:-99.; } // ten zuiden hiervan hangt het plafond laag
float zuidmuur(float x){ return x<${f(G.oostVoor + 0.1)}?max(${f(VL.a)}+${f(VL.b)}*x,${f(VL.c)}+${f(VL.d)}*(x+76.)):x<${f(G.atrium + 0.1)}?${f(G.zuidOost)}:${f(G.voorAtrium)}; }
vec3 buitenlicht(){ return uHemelS*.8+uHemelZ*.55+uHemel*.35+uZonK*uZon.y*.10; }
vec3 noorderlicht(){ return uHemelS*.7+uHemelW*.5+uHemel*.4; }
// Elke rij buizen telt als een lange lijn van licht; dichtbij zie je de losse lampen terug.
vec3 garagelicht(vec3 p, vec3 n){ float N=-p.z, h=mix(${f(G.lamp)},${f(G.lampVoor)},step(N,laagrand(p.x)))-p.y; vec3 y=${f(RIJ)}-8.*(floor((${f(RIJ)}-N)*.125+.5)+vec3(-1.,0.,1.)), dy=y-N, d2=dy*dy+h*h+.03, i=inversesqrt(d2), d=d2*i;
  vec3 l=step(vec3(zuidmuur(p.x)+.5),y)*step(y,vec3(51.5))*(1.571*max(n.y*h-n.z*dy,0.)*i+.5*abs(n.x))*i*max(1.+1.568*cos(1.571*(p.x-${f(LAMP)}))*(1.+1.571*d)*exp(-1.571*d),.10+.5*smoothstep(.3,1.2,d));
  return BUISK*1.75*(l.x+l.y+l.z+.19+.07*max(-n.y,0.)); }
// Daglicht door de ingang, en in het noorden tussen de spijlen door.
vec3 garagedag(vec3 p, vec3 n){ vec3 m=IN_M-p, k=vec3(0.); float D=dot(m,IN_N); if(D>0.){ vec3 q=m-IN_A*clamp(dot(m,IN_A),-9.,9.); q.y*=.6; float r2=dot(q,q)+.4, r=sqrt(r2); k+=buitenlicht()*max(dot(n,q)/r*.8+.2,0.)*(D/r)*55./(3.14*r2+55.); }
  float dn=${f(G.noord)}+p.z; if(dn<16.) k+=noorderlicht()*.75*max((n.y*.12-n.z)*.7+.3,0.)/(dn+1.3); return k; }
// Wat er in lak, glas en metaal weerspiegelt. ruw: hoe snel het vervaagt met de afstand.
vec3 rondomGarage(vec3 p, vec3 r, float ruw){ float laag=step(-p.z,laagrand(p.x)), t=(r.y>0.?mix(${f(G.lamp)},${f(G.lampVoor)},laag)-p.y:p.y)/max(abs(r.y),.012), b=.05+ruw*t; t=max(t,0.); vec2 q=p.xz+r.xz*min(t,45.), ri=r.xz*r.xz/max(dot(r.xz,r.xz),1e-5), bl=vec2(b)*mix(vec2(1.),vec2(min(1./max(abs(r.y),.08),9.)),ri); vec3 k;
  if(r.y>0.){ float dy=mod(-q.y-${f(RIJ)}+4.,8.)-4., dx=abs(mod(q.x-${f(LAMP)}+2.,4.)-2.), bk=abs(mod(q.x-${f(G.x0)}+4.,8.)-4.); k=BUISK*mix(.22,.36,smoothstep(.27+b,.23-b,bk))*(.45+1.1*exp(-abs(dy)*1.2));
    k+=BUISK*45.*mix(min(1.,.0508/bl.y)*exp(-dy*dy/(bl.y*bl.y))*min(1.,.75/bl.x)*smoothstep(.75+bl.x,max(.75-bl.x,-.4),dx),.0042,smoothstep(1.2,3.4,max(bl.y,bl.x*.6))); }
  else k=mix(vec3(.10),vec3(.21,.205,.195),smoothstep(3.-b,3.+b,abs(mod(-q.y-3.+8.,16.)-8.)));
  k=mix(k,C(186.,176.,160.)*(.32+.42*ruis(vec2(atan(r.x,r.z)*5.+p.x*.12,p.z*.1)))*(.75+.5*smoothstep(-.1,.1,r.y)),exp(-abs(r.y)*13.)*.85);
  vec3 m=IN_M-p; float dn=dot(r,IN_N), te=dot(m,IN_N)/max(dn,1e-3); if(dn>.01&&te>0.){ vec3 h=r*te-m; float e=.08+ruw*te; k=mix(k,buitenlicht()*1.5,smoothstep(11.7+e,11.7-e,abs(dot(h,IN_A)))*smoothstep(1.18+e,1.18-e,abs(h.y))*exp(-te*.045)); }
  if(r.z<-.05){ float tb=(${f(G.noord)}+p.z)/-r.z, h=p.y+r.y*tb; k=mix(k,noorderlicht()*1.2,smoothstep(1.,1.2,h)*smoothstep(3.3,3.1,h)*.6*exp(-tb*.07)); } return k; }`;

export const atriumGlsl = /* glsl */ `
const vec3 WARM=vec3(1.,.85,.64), STROOK=vec3(1.,.74,.42);
float kunst(){ return mix(.42,.66,uLampen); }
// Hoe ver iets achter de rand van de balkons staat; onder nul is het boven de open hal.
float achterrand(vec3 p){ float N=-p.z; return max(abs(p.x-${f(A.x)})-(N<24.?4.97+.0874*(N-9.92):6.2),${f(A.zuid)}-N); }
vec3 dakdag(){ return (uHemel*1.35+uHemelZ*.30+uHemelS*.40+uZonK*uZon.y*.05)*vec3(.88,.97,1.); }
vec3 atriumlicht(vec3 p, vec3 n){ float a=achterrand(p), d=max(a,0.), h=clamp(p.y/${f(A.dak)},0.,1.), open_=mix(.36,1.,h*h)*exp(-d*.62), op=n.y>0.?mix(.58,1.,n.y):mix(.58,.26,-n.y); vec2 naar=vec2(${f(A.x)}-p.x,(p.z<-24.?p.z:-19.)-p.z); naar*=inversesqrt(dot(naar,naar)+.5);
  float g=mix(1.,.72+.42*dot(n.xz,naar),smoothstep(-.6,1.2,a)); return dakdag()*1.3*open_*op*g+WARM*kunst()*(.74+.30*n.y+.34*smoothstep(-.3,1.4,a)*(.7+.4*n.y)); }
// De zon door het glazen dak: de spanten trekken strepen, en het glas houdt wat tegen.
vec3 atriumzon(vec3 p, vec3 n){ float z=dot(n,uZon); if(z<.02||achterrand(p)>2.5||uZonK.r<1.2) return vec3(0.); vec3 q=p+uZon*max(${f(A.dak + 0.8)}-p.y,0.)/max(uZon.y,.05); float N=-q.z; if(achterrand(q)>.1||N>40.6) return vec3(0.); float s=smoothstep(.05,.16,abs(mod(N-22.2+1.3,2.6)-1.3))*(.55+.45*smoothstep(.02,.06,abs(mod(q.x-${f(A.x)}+1.24,2.48)-1.24)));
  return uZonK*z*.62*mix(s,1.,step(${f(A.luik.y0)},N)*step(N,${f(A.luik.y1)})*step(abs(q.x-${f(A.x)}),${f(A.luik.x1 - A.x)})*.6)*zonlicht(p,n,.12); }
// De balkons aan de overkant, op hoogte h: witte banden met een streep licht, glas, en daarachter verlichte kamers.
vec3 balkons(float h, float u, float b, vec3 dag){ float y=mod(h-${f(verdieping(0) - 0.55 + A.laag)},${f(A.laag)}), wit=smoothstep(-b,b,y)*smoothstep(.87+b,.87-b,y), rail=smoothstep(.02+b,.02,abs(y-1.67))*.7; vec3 k=mix(C(96.,78.,60.),C(150.,126.,96.),step(.5,h1(floor(u/2.6)+floor(h/${f(A.laag)})*7.)))*WARM*kunst()*(.55+.5*smoothstep(1.,3.3,y));
  k=mix(k,C(150.,156.,160.)*(dag*.5+.3),rail); k=mix(k,C(238.,234.,226.)*(dag*.62+WARM*kunst()*.85),wit); return k+STROOK*(1.6+3.6*kunst())*min(1.,.13/(b+.05))*smoothstep(.10+b,max(.10-b,-.4),abs(y-.38)); }
// Wat er in glas en steen weerspiegelt: de hal als doos, met de balkons, de blauwe gevels en het dak met zijn spanten.
vec3 rondomAtrium(vec3 p, vec3 r, float ruw){ const vec3 lo=vec3(${f(A.west)},0.,${f(-A.noord)}), hi=vec3(${f(A.oost)},${f(A.dak)},${f(-A.zuid)}); vec3 q=clamp(p,lo+.05,hi-.05), s=mix(vec3(-1.),vec3(1.),step(0.,r))*max(abs(r),1e-4), t3=max((lo-q)/s,(hi-q)/s); float t=min(t3.x,min(t3.y,t3.z)), b=.01+ruw*t; vec3 h=q+s*t, dag=dakdag()*mix(.36,1.,h.y*h.y*.001);
  if(t3.y<=t+1e-3){ if(r.y<0.) return C(206.,184.,150.)*(dag*.9+WARM*kunst()*.95)*(.85+.25*ruis(h.xz*1.1));
    vec3 k=uitLucht(normalize(vec3(r.x,abs(r.y),r.z)),clamp(log2(ruw*60.+1.),0.,5.))*vec3(.74,.88,.98); float sp=max(smoothstep(.10+b,.07,abs(mod(-h.z-22.2+1.3,2.6)-1.3)),smoothstep(.05+b,.03,abs(mod(h.x-${f(A.x)}+1.24,2.48)-1.24))*.7); return mix(k,C(122.,138.,156.)*(dag*.35+WARM*kunst()*.5),sp/(1.+b*2.)); }
  if(t3.x<=t+1e-3&&h.z<-24.){ float ond=6.4+(-h.z-24.)*.2; if(h.y<ond) return C(150.,120.,90.)*WARM*kunst()*.7; float ro=max(smoothstep(.05+b,.02,abs(mod(-h.z-24.+.708,1.4167)-.708)),smoothstep(.05+b,.02,abs(mod(h.y-${f(verdieping(0) - 0.55)}+.45,${f(A.laag)})-.45)));
    float aan=step(.52,h2(floor(vec2(-h.z/2.8333,(h.y-2.6)/${f(A.laag)})))); return mix(C(24.,50.,88.)*(dag*.55+.12)+WARM*aan*kunst()*.16,C(170.,180.,190.)*(dag*.4+.25),ro/(1.+b*3.)); }
  if(h.z<-40.&&t3.z<=t+1e-3) return h.y>5.9?noorden(h,r)*.8:C(110.,84.,62.)*WARM*kunst()*.8;
  return balkons(h.y,t3.x<=t+1e-3?h.z:h.x,b,dag); }`;

/** De glaswand in het noorden: buiten hangt een kantoor als een doos boven de tuin, met de lucht ernaast. */
export const noordGlsl = /* glsl */ `
vec3 noorden(vec3 p, vec3 r){ vec3 d=vec3(r.x,r.y,-max(abs(r.z),.05)); float t=(42.4+p.z)/-d.z; vec3 h=p+d*max(t,0.); if(h.x>29.6&&h.x<40.4&&h.y>17.3&&h.y<32.2){ float y=mod(h.y-17.3,3.55), u=mod(h.x-29.6,1.8); float ruit=step(.35,y)*step(y,3.25)*step(.05,u); return mix(C(176.,186.,186.),C(70.,96.,104.)+vec3(.35,.28,.18)*step(.4,h2(floor(vec2(h.x/3.6,h.y/3.55))))*(.4+uLampen),ruit)*(uHemelS*.9+.10); }
  vec3 e=normalize(d); if(d.y<-.01&&h.y>5.8){ float tg=(5.8-h.y)/d.y; vec2 g=h.xz+d.xz*tg; if(g.y>-86.){ float st=smoothstep(.45,.75,ruis(g*vec2(.22,.5)+3.)); vec3 gr=mix(C(98.,108.,50.),C(66.,80.,38.),st)*(.8+.35*ruis(g*1.7)); gr=mix(gr,C(168.,158.,142.)*(.85+.2*ruis(g*3.)),smoothstep(.95,.85,abs(mod(g.x-34.5+9.,18.)-9.))+smoothstep(1.05,.95,abs(g.y+56.5))); gr=mix(gr,C(226.,232.,244.),uSneeuw*(.9-.15*st)); return gr*(uHemel*.75+uHemelS*.35+uZonK*uZon.y*.35); } } vec3 k=uitLucht(vec3(e.x,max(e.y,.015),e.z),1.); float top=.05+.13*ruis(vec2(atan(e.x,-e.z)*9.,3.))+.04*ruis(vec2(atan(e.x,-e.z)*40.,9.)); return mix(k,mix(C(84.,92.,50.),C(120.,84.,40.),ruis(vec2(e.x*14.,e.y*20.)))*uHemelS*mix(1.1,.8,uSneeuw)+uSneeuw*.05,smoothstep(top+.02,top-.02,e.y)); }`;

/** Voor wie overal kan zijn: je toestel en de mensen. Buiten geldt het gewone licht van de stad; hoe verder je de garage in gaat, hoe minder daarvan overblijft. Daarna heten de gewone functies anders, zodat de shader erachter niets hoeft te weten. */
export const overalGlsl = noordGlsl + garageGlsl + atriumGlsl + /* glsl */ `
vec2 gBinnen=vec2(-1.);
// x: hoe ver in de garage, y: in het atrium
vec2 binnenin(vec3 p){ if(gBinnen.x>=0.) return gBinnen; float N=-p.z; gBinnen=vec2(0.); if(p.x>${f(A.vloer[4][0])}&&p.x<48.7&&N>4.5&&N<${f(G.voorAtrium)}&&p.y<${f(A.dak)}) gBinnen.y=1.; else if(p.x>${f(G.west)}&&p.x<${f(G.oost)}&&N<${f(G.noord)}&&p.y<(N<laagrand(p.x)?2.45:3.35)) gBinnen.x=smoothstep(-.5,4.5,N-zuidmuur(p.x)); return gBinnen; }
uniform float uKooi; uniform vec4 uBijlicht;
// Je toestel schijnt de maker bij zodra je er dichtbij komt: zo is het gezicht ook in de schemering en in de schaduw te herkennen. Waar de zon al op valt, komt er bijna niets bij
vec3 bijlicht(vec3 p, vec3 n){ vec3 d=uBijlicht.xyz-p; float q=dot(d,d); return q<9.?vec3(1.,.87,.70)*uBijlicht.w*max(dot(n,d)*inversesqrt(q)*.75+.25,0.)*(1.-q/9.)/(q+.6):vec3(0.); }
// De lampen in het plafond van de glazen lift
vec3 kooilicht(vec3 p, vec3 n){ vec3 d=vec3(${f(A.lift.x)},uKooi+2.3,${f(-A.lift.y)})-p; return dot(d.xz,d.xz)<1.3&&d.y>-.1&&d.y<2.4?WARM*(.72+.5*n.y+.25*n.z)*1.25:vec3(0.); }
vec3 schijnB(vec3 n, vec3 p, vec3 v, float zon){ vec2 w=binnenin(p); if(w.y>.5) return atriumlicht(p,n)+atriumzon(p,n)+kooilicht(p,n)+bijlicht(p,n); vec3 k=w.x<.999?schijn(n,p,v,zon)+bijlicht(p,n)/(1.+uZonK.r*zon*max(dot(n,uZon),0.)*1.6):vec3(0.); return w.x>0.?mix(k,garagelicht(p,n)+garagedag(p,n),w.x):k; }
float zonlichtB(vec3 p, vec3 n, float bias){ vec2 w=binnenin(p); return w.y>.5||w.x>.999?0.:zonlicht(p,n,bias)*(1.-w.x); }
// Vaak gevraagd voor een plek iets naast en boven het beeldpunt: daarom ruimer, en zonder te onthouden
vec3 volumeB(vec3 p){ float N=-p.z; return p.x>${f(G.west)}&&p.x<${f(G.oost)}&&N<${f(G.noord + 1)}&&N>zuidmuur(p.x)+1.&&p.y<4.4||p.x>${f(A.vloer[4][0])}&&p.x<48.7&&N>4.&&N<${f(G.voorAtrium)}&&p.y<${f(A.dak)}?vec3(.5,.1,.3):volume(p); }
vec3 mistB(vec3 k, vec3 p){ vec2 w=binnenin(p); return w.x+w.y>.5?k:mist(k,p); }
#define schijn schijnB
#define zonlicht zonlichtB
#define volume volumeB
#define mist mistB
`;
