// De parkeergarage en het atrium van binnen. Per materiaal (BIN in src/amstelveen/stad/ruimte.ts) een eigen stukje; het licht staat in binnenlicht.ts.
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { ATRIUM as A, BIN, GARAGE as G, GLAS, verdieping } from '../../stad/ruimte';
import { atriumGlsl, garageGlsl, noordGlsl } from './binnenlicht';

const f = (v: number) => v.toFixed(3), codes = (o: Record<string, number>, voor: string) => Object.entries(o).map(([n, v]) => `const int ${voor}_${n.toUpperCase()}=${v};`).join(' ');

/** Waar de lift is: hij doet drie verdiepingen aan en wacht daar even. */
export const liftGlsl = /* glsl */ `float kooihoogte(float t){ float u=mod(t,30.); return ${f(verdieping(0))}*smoothstep(4.,7.5,u)+${f(A.laag)}*smoothstep(12.,15.5,u)-${f(verdieping(1))}*smoothstep(20.,26.,u); }`;

const hulp = /* glsl */ `
float lijn(float d, float dik, float w){ return (1.-smoothstep(dik-w*.6,dik+w*.6+1e-4,abs(d)))*min(1.,dik*2.2/w); }
float raster(float u, float maat, float dik, float w){ return lijn((fract(u/maat+.5)-.5)*maat,dik,w); }
float vak(vec2 q, vec2 h, float w){ vec2 d=abs(q)-h; return 1.-smoothstep(-w,w,max(d.x,d.y)); }`;

const kop = (extra: string) => gedeeld + noordGlsl + garageGlsl + atriumGlsl + hulp + codes(BIN, 'B') + extra + /* glsl */ `
varying vec3 vP, vN; varying vec4 vK;`;

const vertexShader = (atrium: boolean) => /* glsl */ `
attribute vec4 aKleur; varying vec3 vP, vN; varying vec4 vK; uniform float uTijd; ${atrium ? liftGlsl : ''}
void main(){ vec3 p=position; vK=aKleur; ${atrium ? `float m=aKleur.a*255.; if(m>${BIN.kooilicht}.-.5||abs(m-${BIN.kooi}.)<.5) p.y+=kooihoogte(uTijd);` : ''} vP=p; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

/** Wat elk stuk nodig heeft: de blik, de weerspiegeling en langs welke kant een muur loopt. */
const begin = /* glsl */ `int m=int(vK.a*255.+.5); vec3 p=vP, n=normalize(vN), V=p-uCam, k, extra=vec3(0.); float ver=length(V); V/=ver; if(!gl_FrontFacing) n=-n; float nv=max(-dot(V,n),0.), fr=1.-nv, w=max(ver*.0011/max(nv,.14),.0008), sh; fr*=fr*fr*fr*fr; vec2 e=vec2(p.x,-p.z), sg; vec3 b=uitFoto(vK.rgb), R=reflect(V,n), T=abs(n.y)>.97?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)); float u=dot(p,T), dicht=smoothstep(26.,5.,ver);`;

/** De garage. uVakken: per parkeervak de kleur van de auto die er staat, en in de alfa of er een vak is (.5) en of het bezet is (1). */
export const garage = {
  vertexShader: vertexShader(false),
  fragmentShader: kop(/* glsl */ `
uniform sampler2D uVakken;
vec4 vakbij(float x, float rij, out float mid){ float sp=floor((x-${f(G.x0)})/${f(G.stap)}), di=clamp(floor((x-${f(G.x0 + 4)}-sp*8.)/2.5+.5),-1.,1.); mid=${f(G.x0 + 4)}+sp*8.+di*2.5; float kol=sp*3.+di+43.; return kol<0.||kol>50.||rij<0.||rij>7.?vec4(0.):texelFetch(uVakken,ivec2(int(kol+.5),int(rij+.5)),0); }
// Kolommen en geparkeerde auto's, zoals je ze ondersteboven in de gladde vloer ziet. d: de richting over de kaart, op: hoeveel de straal per meter stijgt
vec3 spiegelbeeld(vec2 e, vec2 d, float op, float ruw, vec3 k){ float ay=max(abs(d.y),.012), s=d.y<0.?-1.:1., r=mod(e.y+5.,16.)-8., a=mod(e.y+.6,16.);
  float ta=(3.32-r*s)/ay, h=op*ta; if(ta>0.&&h<1.6){ float mid, x=e.x+d.x*ta, b=.02+ruw*ta; vec4 vk=vakbij(x,floor((e.y+5.)/16.)*2.+step(0.,s),mid); if(vk.a>.9){ float q=abs(x-mid), lijf=smoothstep(.88+b,.88-b,q)*smoothstep(.93+b,.93-b,h), kap=smoothstep(.80-(h-.9)*.36+b,.80-(h-.9)*.36-b,q)*smoothstep(1.47+b,1.47-b,h); vec3 lak=vk.rgb*vk.rgb; float wit=smoothstep(.12+b,.10,abs(h-.68))*smoothstep(.20+b,.17,abs(q-.64)); k=mix(k,vec3(.045,.05,.055),kap*.92); k=mix(k,mix(vec3(.02),lak*.55+.02,smoothstep(.2,.34,h))+wit*.22,lijf*.92); } }
  vec2 t=(s>0.?vec2(mod(-a,16.),mod(7.2-a,16.)):vec2(a,mod(a-7.2,16.)))/ay; t=t.x>t.y?t:t.yx; for(int i=0;i<2;i++){ float ti=i==0?t.x:t.y, x=e.x+d.x*ti, dx=abs(mod(x-${f(G.x0)}+4.,8.)-4.)*ay, b=.015+ruw*ti; k=mix(k,vec3(.30,.29,.27)*(.75+.5*smoothstep(-.25,.25,(mod(x-${f(G.x0)}+4.,8.)-4.)*ay)),smoothstep(.25+b,.25-b,dx)*smoothstep(2.95+b,2.9,op*ti)*exp(-ti*.035)); } return k; }
float pijl(vec2 q, float w){ return max(vak(q-vec2(0.,-.45),vec2(.075,.85),w),(1.-smoothstep(-w,w,abs(q.x)-(1.15-q.y)*.40))*step(.35,q.y)*step(q.y,1.15)); }
// De vloer: een baan van donker asfalt, vakken van licht beton, witte lijnen, en alles glimt.
vec3 vloer(vec3 p, vec2 e, vec3 V, float nv, float fr, float w, float dicht, vec3 E){
  float r=mod(e.y+5.,16.)-8., ar=abs(r), rij=floor((e.y+5.)/16.), mid; vec4 vk=vakbij(e.x,rij*2.+step(0.,r),mid); vec2 q=vec2(e.x-mid,ar-5.5);
  bool dwars=abs(e.x+45.5)<3.72&&e.y<35.||abs(e.x+13.5)<3.72&&e.y>35.&&e.y<51.||abs(e.x-34.5)<3.72&&e.y>43.&&e.y<51.; float vlak=dwars?0.:smoothstep(2.98-w,2.98+w,ar), lijst=vk.a>.25?1.:0.; if(e.y<-5.||e.x<-73.6) vlak=1.; if(e.y<0.&&e.x>-61.&&e.x<-38.2) vlak=0.;
  float sh; vec2 sg; vec3 tx=stof(e,2,sh,sg); float wo=wolk(e*.33), vuil=ruis(e*vec2(.9,1.3)+7.); vec3 beton=vec3(.285,.278,.262)*(.74+.44*wo)*mix(vec3(1.),tx,.8), as=vec3(.060,.062,.066)*(.70+.62*wolk(e*.6+3.))*mix(vec3(1.),tx,.9)*(.86+.3*ruis(e*37.));
  vec3 b=mix(as,beton,vlak); float barst=lijn(ruis(e*.55+3.)-.5+.03*(ruis(e*6.)-.5),.0011,.0022)*dicht*smoothstep(.50,.62,ruis(e*.21)); b*=1.-.34*barst-.30*lijn(mod(e.x-${f(G.x0)}+4.,8.)-4.,.006,w)*vlak;
  if(!dwars) b*=1.-.35*smoothstep(.42,.05,abs(abs(r)-.82))*ruis(vec2(e.x*.22,r*2.6))*(1.-vlak); b=mix(b,b*.42,smoothstep(.64,.80,vuil*.6+ruis(e*3.1)*.4)*vlak*smoothstep(1.4,.3,abs(q.x))*.6); // olie onder de auto's
  // verf: vakken, pijlen, het groene looppad en het zebrapad naar de deur
  float slijt=.82-.42*smoothstep(.45,.72,ruis(e*8.)*.55+ruis(e*2.3)*.45), wit=0., groen=0.; if(vk.a>.25){ float in_=step(3.,ar)*step(ar,8.05); wit=max(lijn(abs(q.x)-1.25,.05,w)*in_,lijn(ar-8.,.05,w)); if(e.x>${f(G.atrium)}&&abs(rij*2.+step(0.,r)-6.)<.5) groen=max(wit,vak(q+vec2(0.,1.55),vec2(.5,.42),w)); }
  if(rij>1.5&&r>1.98&&r<3.02&&(rij>2.5?e.x>-73.&&e.x<32.6:e.x>-41.6&&e.x<-17.4)){ groen=max(groen,smoothstep(.46+w,.46-w,abs(r-2.5))); wit=max(wit*step(r,2.),lijn(abs(r-2.5)-.48,.035,w)); }
  if(rij>2.5&&abs(e.x-34.5)<1.9){ if(e.y>48.&&e.y<54.) wit=max(wit,vak(vec2(e.x-34.5,mod(e.y,1.)-.5),vec2(1.6,.25),w)); else if(e.y<=48.){ groen=max(groen,smoothstep(1.55+w,1.55-w,abs(e.x-34.5))); wit=max(wit,lijn(abs(e.x-34.5)-1.6,.045,w)); } }
  if(dwars){ if(e.y<40.) wit=max(wit,pijl(vec2(e.x+45.5,mod(e.y+1.5,14.)-6.),w)*step(e.y,31.)); else if(e.x<0.) wit=max(wit,pijl(vec2(e.x+13.5,e.y-43.5),w)); } else if(ar<1.) wit=max(wit,pijl(vec2(r*(rij>1.5?-1.:1.),(mod(e.x+(rij>1.5?5.5:13.5),24.)-12.)*(rij>1.5?1.:-1.)),w));
  b=mix(b,vec3(.022,.205,.075),groen*slijt); b=mix(b,vec3(.56,.55,.52),wit*slijt); if(groen>.5&&vk.a>.25&&e.x>${f(G.atrium)}&&rij>2.5&&r<0.){ vec2 z=(q+vec2(0.,1.55))*vec2(1.,-1.); float bl=max((1.-smoothstep(-w,w,max(abs(z.x-z.y*.35+.05)-.075+z.y*.12,abs(z.y-.12)-.2))),(1.-smoothstep(-w,w,max(abs(z.x-z.y*.35-.05)-.075-z.y*.12,abs(z.y+.12)-.2)))); b=mix(b,vec3(.6),bl*.9); }
  if(abs(mid-34.5)<.1&&rij>2.5&&r>3.&&vk.a>.25){ b=mix(b,vec3(.018,.045,.15)*(.8+.4*wo),vak(q,vec2(1.12,2.3),w)*.94); } // het vak voor drones
  float poort=-e.y+zuidmuur(e.x), buiten=smoothstep(-13.,1.,poort)*step(e.x,-36.)*step(-62.,e.x), nat=buiten*smoothstep(.40,.62,wolk(e*.42+1.)+.12*uSneeuw); b=mix(b,b*.55,nat); // binnengereden regen
  if(uSneeuw>.5){ float sl=smoothstep(.5,.75,ruis(e*2.4)*.5+wolk(e*.7)*.5)*smoothstep(-6.,1.,poort)*step(e.x,-36.); b=mix(b,vec3(.55,.58,.63),sl*.7); }
  else if(buiten>.05&&ver_(p)<16.){ vec2 g=e*2.1, c=floor(g), z=fract(g)-.5; float l0=h2(c), a=l0*40., cs=cos(a), sn=sin(a); z+=vec2(h1(l0*17.)-.5,h1(l0*23.)-.5)*.5; z=vec2(cs*z.x-sn*z.y,sn*z.x+cs*z.y); if(l0<.34*buiten*buiten) b=mix(b,mix(vec3(.42,.14,.02),vec3(.44,.28,.03),h1(l0*31.))*(.7+.6*step(0.,z.x)),1.-smoothstep(-.02,.02,length(z*vec2(1.,1.9+abs(z.x)*2.))-.13)); } // blaadjes die naar binnen zijn gewaaid
  float ao=1.; if(vk.a>.9){ vec2 a=abs(q)-vec2(.74,2.02); ao=mix(.13,1.,smoothstep(-.12,.48,length(max(a,0.))+min(max(a.x,a.y),0.))); } { vec2 z=vec2(mod(e.x-${f(G.x0)}+4.,8.)-4.,ar-3.6); ao*=mix(.45,1.,smoothstep(.18,.75,length(z))); }
  vec2 rim=(vec2(ruis(e*1.3)-.5,ruis(e*1.3+31.)-.5)*.010+sg*.03*dicht)*clamp(nv*3.,.12,1.); vec3 R=reflect(V,normalize(vec3(rim.x,1.,rim.y))); R.y=max(abs(R.y),.004); float ruw=mix(mix(.030,.042,vlak),.008,nat)+.012*wo, ld=length(R.xz); vec3 s=rondomGarage(p,R,ruw); s=spiegelbeeld(e,vec2(R.x,-R.z)/ld,R.y/ld,ruw,s);
  float F=mix(.045,.075,nat)+.93*fr; F*=mix(1.,.62,vlak)*mix(1.,.7,wit); return mix(b*E*ao,s*mix(ao,1.,.35),clamp(F,0.,1.)); }
`).replace('vec3 vloer(', 'float ver_(vec3 p){ return distance(p,uCam); }\nvec3 vloer(') + /* glsl */ `
void main(){ ${begin} vec3 E=garagelicht(p,n)+garagedag(p,n); if(uEffen>.5){ gl_FragColor=af(vec3(.70,.68,.67)*E,p); return; }
  if(m==B_VLOER) k=vloer(p,e,V,nv,fr,w,dicht,E);
  else if(m==B_BUIS){ float punt=smoothstep(.75,.70,abs(mod(p.x-${f(G.x0 + 2)}+2.,4.)-2.)); k=BUISK*mix(1.2,17.,punt*smoothstep(.05,.45,nv+.12)); }
  else if(m==B_SPIJL){ // spijlen met de buitenlucht erachter
    float st=1.-smoothstep(.014-w*.5,.014+w*.5,abs(mod(p.x,.125)-.0625)); st*=min(1.,.03/w); st=max(st,max(lijn(p.y-1.13,.03,w),lijn(p.y-2.2,.022,w))); st=max(st,lijn(mod(p.x-${f(G.x0)}+4.,8.)-4.,.08,w)); k=mix(noorden(vec3(-60.,6.,p.z),V)*1.05,b*(E*.8+.03),clamp(st,0.,1.)); }
  else { vec3 tx=stof(abs(n.y)>.6?e:vec2(u,-p.y),2,sh,sg); float vuil=wolk(vec2(abs(n.y)>.6?e.x:u,abs(n.y)>.6?e.y:p.y)*.45+2.), F=0., ruw=.2;
    if(m==B_BETON){ float nd=max(raster(u,2.4,.007,w),lijn(p.y-1.22,.007,w)); vec2 g=vec2(mod(u+.6,1.2)-.6,mod(p.y-.61,1.22)-.61); b*=mix(vec3(1.),tx,.75)*(.70+.50*vuil)*(1.-.42*nd)*(1.-.55*(1.-smoothstep(.012,.022+w,length(g)))*dicht); b*=1.-.20*smoothstep(.5,.8,ruis(vec2(u*1.7,p.y*.35))); b=mix(b*vec3(.60,.58,.56),b,smoothstep(.02,.30+.18*ruis(vec2(u*1.9,3.)),p.y)); F=.03+.25*fr; ruw=.35; }
    else if(m==B_PLAFOND){ b*=mix(vec3(1.),tx,.8)*(.62+.52*vuil)*(1.-.45*max(raster(e.y,1.2,.006,w),raster(e.x-2.5,4.,.008,w))); b=mix(b,b*.7,smoothstep(.55,.8,ruis(e*vec2(.5,1.7)))*.5); E*=.62; }
    else if(m==B_BALK) b*=mix(vec3(1.),tx,.7)*(.80+.34*vuil);
    else if(m==B_KOLOM){ b*=mix(vec3(1.),tx,.45)*(.86+.24*ruis(vec2(atan(n.x,n.z)*1.6,p.y*1.3))); b=mix(b*.62,b,smoothstep(.02,.22,p.y)); b*=1.-.25*lijn(p.y-1.65,.004,w); F=.035+.45*fr; ruw=.10; }
    else if(m==B_GOOT){ float ga=smoothstep(.30,.36,abs(fract(p.x*9.)-.5))*step(.35,abs(n.y)); b*=mix(1.,.25,(1.-ga)*smoothstep(.06,.02,w)); F=.12+.5*fr; ruw=.18; }
    else if(m==B_BORD){ extra=b*.34; F=.03+.4*fr; ruw=.06; }
    else { F=.045+.8*fr; ruw=.045; }
    k=b*E+extra; if(F>.032) k=mix(k,rondomGarage(p,R,ruw)*mix(1.,.6,smoothstep(.2,.9,ruw)),F); }
  gl_FragColor=af(k,p); }`,
};

/** De potten, de lift en de bar: waar ze de vloer raken is het donkerder, en je ziet ze erin weerspiegeld. */
const VOETEN = [...A.bomen.map(([x, y]) => [x, y, 0.72, 1.55]), [A.bar.x, A.bar.y, A.bar.r, 2.62], [A.lift.x, A.lift.y, A.lift.r + 0.35, 0.08]];
export const atrium = {
  vertexShader: vertexShader(true),
  fragmentShader: kop(/* glsl */ `
const vec4 VOET[${VOETEN.length}]=vec4[${VOETEN.length}](${VOETEN.map(v => `vec4(${v.map(f).join(',')})`).join(',')});
// Een kantoor achter glas: q is waar je erdoorheen kijkt, d je blik (langs, omhoog, naar binnen)
vec3 werkplek(vec2 q, vec3 d, vec3 maat, float lot, float aan){ vec3 t=vec3(d.x>0.?maat.x-q.x:q.x,d.y>0.?maat.y-q.y:q.y,maat.z)/max(abs(d),1e-3); float s=min(t.x,min(t.y,t.z)); vec3 h=vec3(q,0.)+d*s, L=dakdag()*.16*exp(-h.z*.3)+WARM*aan*kunst()*.85, b;
  if(t.y<=s+1e-4) b=d.y>0.?vec3(.62)+WARM*aan*9.*smoothstep(.10,.07,abs(fract(h.x/1.42)-.5)*1.42)*step(.3,fract(h.z*.5)):vec3(.10,.09,.085); else if(t.z<=s+1e-4){ b=mix(vec3(.55,.52,.46),vec3(.16,.26,.36),step(.72,h1(lot*3.7))); b=mix(b,vec3(.20,.11,.05),step(h.y,1.25)*step(.5,h1(lot*5.+floor(h.x*1.1)))); } else b=vec3(.46,.45,.42);
  float tb=(maat.z*.4)/max(d.z,.05); if(tb<s){ vec3 g=vec3(q,0.)+d*tb; float x=mod(g.x+lot*3.,1.7)-.85, wie=h1(lot*7.+floor((g.x+lot*3.)/1.7)); if(g.y<.75&&wie<.8&&abs(x)<.74) b=g.y>.70?vec3(.62,.58,.52):g.y>.12?mix(vec3(.30,.19,.10),vec3(.42,.42,.41),step(.5,h1(lot*11.)))*(.75+.4*g.y):b*.4; if(wie<.6&&abs(x)<.28&&abs(g.y-1.02)<.17){ b=vec3(.02,.03,.04); L+=aan*vec3(.3,.5,.8)*.3; } if(wie<.42&&length(vec2((x-.05)*1.1,(g.y-1.24)))<.11) b=vec3(.32,.2,.15); if(wie<.42&&abs(x-.05)<.2&&g.y<1.14&&g.y>.75) b=mix(vec3(.03,.04,.08),vec3(.5),step(.5,h1(wie*91.))); } return b*L; }
// Wat in de gladde tegels ondersteboven te zien is van wat er op de vloer staat
vec3 opdevloer(vec2 e, vec2 d, float op, float ruw, vec3 k){ for(int i=0;i<7;i++){ vec4 z=VOET[i]; vec2 a=z.xy-e; float t=dot(a,d), mis=abs(a.x*d.y-a.y*d.x), b=.01+ruw*max(t,0.); if(t<z.z*.2) continue; float raak=smoothstep(z.z+b,z.z-b,mis)*smoothstep(z.w+b,z.w-b,op*max(t-sqrt(max(z.z*z.z-mis*mis,0.)),0.)); k=mix(k,i<5?vec3(.030,.032,.036):vec3(.42,.38,.31),raak*.9); } return k; }
`) + /* glsl */ `
void main(){ ${begin} vec3 E=atriumlicht(p,n)+atriumzon(p,n); float g=vK.r, verd=(p.y-${f(verdieping(0))})/${f(A.laag)}, laag=floor(verd+.16), hy=p.y-${f(verdieping(0))}-laag*${f(A.laag)}, F=0., ruw=.05, aan; if(uEffen>.5){ gl_FragColor=af(vec3(.70,.68,.67)*E,p); return; }
  if(m==B_TEGEL){ // travertijn in halfsteensverband
    float ry=floor(e.y/.45), x=e.x+mod(ry,2.)*.45+h1(ry)*.06; vec2 c=vec2(floor(x/.9),ry), z=vec2(mod(x,.9),mod(e.y,.45)); float lot=h2(c), l2=fract(lot*7.3); z=min(z,vec2(.9,.45)-z); b*=(.84+.20*lot)*mix(vec3(1.),l2>.80?vec3(1.,.86,.66):l2>.55?vec3(1.02,.96,.86):vec3(.98,1.,1.02),.9); vec2 d=e*vec2(2.6,4.6)+lot*vec2(30.,70.)+l2*9.; float ad=ruis(d+1.6*ruis(d*.7+5.)); b*=.90+.14*ad+.07*(ruis(d*4.3)-.5)+.06*(wolk(e*.8)-.5); b=mix(b,b*vec3(.74,.68,.60),smoothstep(.70,.84,ruis(d*vec2(4.,5.)))*dicht*.6); b=mix(b,b*.52+.05,lijn(min(z.x,z.y),.004,w));
    float ao=1.; for(int i=0;i<7;i++){ float d2=distance(e,VOET[i].xy)-VOET[i].z+(i<5?.16:0.); ao*=mix(.42,1.,smoothstep(-.05,.60,d2)); } ao*=mix(.66,1.,smoothstep(0.,1.1,abs(e.y-19.2)+max(abs(e.x-${f(A.x)})-3.1,0.)));
    vec3 nn=normalize(vec3((lot-.5)*.007+(ruis(e*2.1)-.5)*.004,1.,(l2-.5)*.007)); R=reflect(V,nn); R.y=max(abs(R.y),.004); float ld=length(R.xz); ruw=.022; vec3 s=rondomAtrium(p,R,ruw); s=opdevloer(e,vec2(R.x,-R.z)/ld,R.y/ld,ruw,s); k=mix(b*E*ao,s,clamp(.05+.86*fr,0.,1.)*mix(ao,1.,.4)); }
  else if(m==B_STRIP) k=b*(2.4+5.2*kunst());
  else if(m==B_KOOILICHT) k=b*(1.6+3.*kunst());
  else if(m==B_GEVEL){ // blauw glas: kantoren aan weerskanten, met de hal erin weerspiegeld
    vec3 d=vec3(dot(V,T),V.y,max(-dot(V,n),.03)); float vb=e.y-24., pan=floor(vb/1.41667), lo2=floor((vb+(laag>2.5?1.41667:0.))/2.8333), lot=h2(vec2(lo2+step(0.,n.x)*17.,laag)); bool rug=hy>2.98||hy<.30; aan=step(.34,lot);
    if(rug) k=mix(vec3(.020,.042,.085),vec3(.03,.07,.13),h2(vec2(pan,laag)))*(E+.1); else k=werkplek(vec2(mod((vb+(laag>2.5?1.41667:0.))*(n.x>0.?1.:-1.),2.8333),hy-.02),d,vec3(2.8333,3.,4.6),lot*9.+laag,aan)*vec3(.34,.52,.80);
    vec3 nn=normalize(n+vec3(0.,h2(vec2(pan,laag*2.+(rug?1.:0.)))-.5,h2(vec2(pan+9.,laag))-.5)*.022); R=reflect(V,nn); k=mix(k,rondomAtrium(p,R,.006)*vec3(.80,.94,1.08),clamp(.17+.83*pow(1.-nv,4.),0.,1.)); }
  else if(m==B_KANTOOR||m==B_HOUT){ // glazen wanden achter de balkons, met houten kozijnen op de eerste lagen en witte daarboven
    bool hout=m==B_HOUT; float maat=hout?1.5:1.8, c=floor(u/maat), x=u-c*maat, lot=h2(vec2(c,laag)+floor(T.xz*4.)*3.), y=p.y-${f(verdieping(0))}-max(laag,0.)*${f(A.laag)}, deur=step(hout?.55:.70,h1(lot*13.)); aan=step(.18,h1(lot*7.)); vec3 d=vec3(dot(V,T),V.y,max(-dot(V,n),.03));
    float koz=max(max(lijn(min(x,maat-x),.045,w),lijn(y-2.35,.04,w)),max(step(y,.12),step(2.9,y))); if(deur>.5) koz=max(koz,lijn(x-.98,.04,w)); k=werkplek(vec2(x+maat*step(.5,h1(lot*3.)),max(y,.02)),d,vec3(maat*2.,3.,5.),lot*7.,aan); if(deur>.5&&x<.98&&y<2.35) k=mix(k,(hout?vec3(.105,.048,.020):vec3(.16,.080,.036))*(.8+.4*ruis(vec2(x*23.,y*1.4)))*E,.96);
    F=.05+.85*fr; k=mix(k,rondomAtrium(p,R,.008),F); k=mix(k,(hout?vec3(.115,.050,.022)*(.75+.5*ruis(vec2(u*31.,p.y*1.7))):vec3(.72,.70,.66))*E,koz); }
  else { vec3 tx=stof(abs(n.y)>.6?e:vec2(u,-p.y),2,sh,sg); float gl=0.;
    if(m==B_BAND){ float bij=smoothstep(.35,.0,abs(achterrand(p))); b*=mix(vec3(1.),tx,.10); extra=STROOK*b*(.10+.9*kunst())*bij*(exp(-pow((mod(p.y-${f(verdieping(0) - 0.55 + A.laag)},${f(A.laag)})-.38)/.19,2.))*1.25+.22*smoothstep(.3,-.3,n.y)); F=.03+.35*fr; ruw=.12; }
    else if(m==B_SOFFIET){ vec2 q=mod(e+vec2(.35,.1),1.7)-.85; float r=length(q); extra=WARM*(kunst()*22.*(1.-smoothstep(.045,.045+w+.004,r))+b*kunst()*.55*exp(-r*r*7.)); b*=.95; b*=1.-.5*(1.-smoothstep(.07,.07+w,abs(r-.062))); }
    else if(m==B_STEEN){ b*=mix(vec3(1.),tx,.5)*(.88+.22*ruis(e*3.+p.y*5.)); if(abs(n.y)<.5) b*=(1.-.30*raster(u,.15,.003,w))*(.88+.2*h1(floor(u/.15)*3.1+floor(p.y*5.6))); F=.04+.7*fr; ruw=.06; }
    else if(m==B_LEI){ float a=atan(n.x,n.z)*.72, ry=floor(p.y/.034), x=a+h1(ry*1.7)*.6, c=floor(x/.24), lot=h2(vec2(c,ry)); b*=.55+.95*lot; b*=1.-.7*lijn(min(mod(p.y,.034),.034-mod(p.y,.034)),.004,w)*smoothstep(.02,.006,w); b*=.72+.5*smoothstep(0.,1.4,p.y); n=normalize(n+vec3(0.,(lot-.5)*.5,0.)); extra=vec3(.05)*E*pow(1.-nv,3.); }
    else if(m==B_MOZAIEK){ float a=atan(n.x,n.z)*2.85, r1=floor(p.y/.15), x=a; vec2 c=vec2(floor(x/.052),r1); float lot=h2(c), l2=h2(floor(c*vec2(.22,.34))+5.), kl=fract(lot*.55+l2*.75); b=kl<.34?vec3(.008,.085,.105):kl<.50?vec3(.020,.19,.215):kl<.76?vec3(.009,.020,.085):kl<.89?vec3(.060,.018,.110):kl<.955?vec3(.40,.075,.17):vec3(.05,.34,.36); b*=.75+.5*h1(lot*31.); vec2 z=vec2(mod(x,.052),mod(p.y,.15)); z=min(z,vec2(.052,.15)-z); gl=lijn(min(z.x,z.y),.0026,w)*smoothstep(.03,.008,w); b=mix(b,vec3(.42,.40,.37),gl); n=normalize(n+T*(lot-.5)*.10+vec3(0.,h1(lot*9.)-.5,0.)*.08); R=reflect(V,n); F=(.07+.8*fr)*(1.-gl); ruw=.02; E*=1.25; }
    else if(m==B_LAMEL){ float d2=u/.115, c=floor(d2), x=fract(d2), diep=smoothstep(.60,.60+w*9.,x)*smoothstep(1.,1.-w*9.,x)*smoothstep(.09,.02,w), l=h1(c*3.7); b*=(.65+.8*l)*(.82+.3*ruis(vec2(u*40.,p.y*2.+l*9.))); b=mix(b,vec3(.0022),diep); b*=mix(1.,.72,smoothstep(.02,.09,w)); extra=b*WARM*kunst()*1.5*exp(-max(2.7-p.y,0.)*1.5); F=(.035+.35*fr)*(1.-diep); ruw=.18; }
    else if(m==B_TAPIJT) b*=.72+.5*ruis(e*23.)+.22*(ruis(e*61.)-.5);
    else if(m==B_STOF) b*=(.78+.40*ruis(vec2(u+p.x*.3,p.y+p.z*.7)*38.)), extra=b*pow(1.-nv,3.)*.35*E;
    else if(m==B_AARDE) b*=.5+1.1*ruis(e*31.);
    else if(m==B_WIT&&p.y<2.72&&abs(n.y)<.5){ float x=mod(u+.4,1.7)-.85, y=2.7-p.y; b*=mix(vec3(1.),tx,.25); if(p.y<.33){ b=C(206.,186.,154.)*(.8+.35*h1(floor(u/.6)))*(1.-.5*max(raster(u,.6,.004,w),lijn(p.y-.325,.006,w))); } extra=b*WARM*vec3(1.,.92,.74)*kunst()*(.55*exp(-y*.55)+.95*exp(-pow(x/(.16+.34*y),2.))*exp(-y*.75)*smoothstep(-.02,.15,y)); }
    else if(m==B_WIT||m==B_KOLOM) b*=mix(vec3(1.),tx,.16)*mix(.80,1.,smoothstep(.0,.35,p.y)), F=m==B_KOLOM?.03+.4*fr:0., ruw=.12;
    else F=.06+.75*fr; // staal en lak
    k=b*E+extra; if(F>.032) k=mix(k,rondomAtrium(p,R,ruw),F); }
  gl_FragColor=af(k,p); }`,
};

/** Alles waar je doorheen kijkt: balustrades, de lift, het raam naar de garage en het glazen dak. Van ver weg is het dak dicht: dan wordt wat eronder zit niet getekend. */
export const glas = {
  vertexShader: /* glsl */ `attribute vec4 aKleur; varying vec3 vP, vN; varying float vM; void main(){ vP=position; vN=normal; vM=aKleur.a*255.; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + noordGlsl + garageGlsl + atriumGlsl + hulp + codes(GLAS, 'G') + /* glsl */ `
varying vec3 vP, vN; varying float vM; uniform float uDakdicht;
void main(){ int m=int(vM+.5); vec3 p=vP, n=normalize(vN), V=p-uCam; float ver=length(V); V/=ver; if(dot(n,V)>0.) n=-n; float nv=max(-dot(V,n),0.), fr=pow(1.-nv,5.), F, a=0.; vec3 tint=vec3(0.), R=reflect(V,n), s;
  if(m==G_KAP){ bool boven=uCam.y>p.y-.3; vec3 v=volume(p+vec3(0.,1.6,0.)); float z=boven?zonlicht(p,n,.2):1.;
    if(uEffen>.5){ gl_FragColor=vec4(vec3(.70,.68,.67)*schijn(n,p,v,z),1.); return; }
    float pl=wolk(p.xz*.5)*.6+ruis(p.xz*1.7)*.4, sn=uSneeuw*smoothstep(.42,.62,pl);
    if(boven){ F=.07+.88*fr; s=hemelBasis(R)*v.x+uGloed*pow(max(dot(R,uZon),0.),300.)*8.*z; a=mix(.12,1.,uDakdicht); tint=vec3(.030,.058,.095)*(omgeving(n)+.15)+WARM*kunst()*.05; vec3 wit=vec3(.80,.84,.92)*schijn(n,p,v,z); float al=F+a*(1.-F); vec3 k=(s*F+tint*a*(1.-F))/max(al,.01); k=mix(k,wit,sn*.9); al=max(al,sn*.9); gl_FragColor=vec4(af(mist(k,p),p).rgb,al); return; }
    F=.04+.6*fr; s=rondomAtrium(p,vec3(R.x,-abs(R.y),R.z),.02); a=.17+sn*.55; tint=mix(vec3(.10,.20,.32)*dakdag()*.5,vec3(.70,.78,.92)*dakdag()*.8,sn); }
  else if(m==G_LIFT){ F=.12+.72*fr; s=rondomAtrium(p,R,.006); a=.10; tint=vec3(.22,.34,.34)*(dakdag()*.4+WARM*kunst()*.35); }
  else if(m==G_NOORD){ vec2 q=vec2(p.x-${f(A.west)},p.y-5.9); float w=max(ver*.0011/max(nv,.14),.0008), ro=max(max(raster(q.x,1.24,.028,w),raster(q.y,1.775,.024,w)),raster(q.y,3.55,.06,w)); if(uEffen>.5) discard; F=.05+.75*fr; s=rondomAtrium(p,R,.004); a=.06; tint=vec3(.05,.10,.14); vec3 k=(s*F+tint*a*(1.-F))/max(F+a*(1.-F),.01); float al=F+a*(1.-F); vec3 ko=vec3(.12,.14,.17)*(atriumlicht(p,vec3(0.,.3,.95))); gl_FragColor=vec4(af(mix(k,ko,ro/max(ro+al*(1.-ro),.01)),p).rgb,ro+al*(1.-ro)); return; }
  else if(m==G_RAAM){ bool ga=p.x<21.&&uCam.x<p.x; F=.07+.85*fr; s=ga?rondomGarage(p,R,.004):rondomAtrium(p,R,.004); a=.34; tint=vec3(.004); }
  else { bool ga=p.z<-41.5; F=.045+.62*fr; s=ga?rondomGarage(p,R,.004):rondomAtrium(p,R,.006); a=.045; tint=vec3(.34,.52,.48)*(dakdag()*.35+WARM*kunst()*.4); }
  if(uEffen>.5){ gl_FragColor=vec4(vec3(.6),.12); return; }
  float al=F+a*(1.-F); gl_FragColor=vec4(af((s*F+tint*a*(1.-F))/max(al,.01),p).rgb,al); }`,
};
