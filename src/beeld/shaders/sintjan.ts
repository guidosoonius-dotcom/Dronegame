// De Sint-Janskerk van binnen: per stof (SM in src/stad/sintjanstof.ts) een eigen stukje. Het licht staat in sintjanlicht.ts.
import { GLAS } from '../../stad/sintjan';
import { SM } from '../../stad/sintjanstof';
import { STAP } from '../../stad/zaalbouwer';
import { gedeeld } from './gedeeld';
import { kerkGlsl, VOL } from './sintjanlicht';

const f = (v: number) => (Number.isInteger(v) ? `${v}.` : `${v}`), codes = Object.entries(SM).map(([n, v]) => `const int S_${n.toUpperCase()}=${v};`).join(' '), G = GLAS;

/** De kleur van het glas op een laag, en wat erachter staat: de lucht, en in glas waar de zon op staat een gloed. */
const glasGlsl = /* glsl */ `
uniform sampler2DArray uGlas; uniform float uGlasK;
vec3 ontwerp(vec2 u, float l, float lod){ vec3 a=textureLod(uGlas,vec3(clamp(u,.004,.996),l),lod).rgb; a*=a; float g=dot(a,vec3(.3,.5,.2)); return max(mix(vec3(g),a,1.42),0.); }`;

const hulp = /* glsl */ `
float lijn(float d, float dik, float w){ return (1.-smoothstep(dik-w*.6,dik+w*.6+1e-4,abs(d)))*min(1.,dik*2.2/w); }
// Het raam dat je ziet als je vanaf q in richting r kijkt (alles in de maten van de kerk), vager naarmate het verder weg en het vlak ruwer is.
const float NOORD[4]=float[4](${[G.wapens, G.geboorte, G.koningin, G.tent].map(f)}), ZUID[4]=float[4](${[G.zegewagen, G.ontzet, G.doop, G.geboorte].map(f)});
vec3 raamlicht(vec3 q, vec3 r, float ruw){ float s=r.z<0.?-1.:1., wand=q.x<27.4?13.9:q.x<79.4?23.2:15.6, t=(wand-s*q.z)/max(abs(r.z),.02); if(t<0.||t>60.) return vec3(0.); vec3 h=q+r*t; float c, half_, laag, onder=4.7, top=15.5; vec2 u;
  if(q.x<27.4){ if(h.x>27.4||h.x<.8) return vec3(0.); float i=h.x<10.2?0.:h.x<18.8?1.:2.; c=5.65+i*8.6; half_=2.1; laag=i<.5?${f(G.zegewagen)}:i<1.5?${f(G.wapens)}:${f(G.licht)}; }
  else if(q.x<79.4){ if(h.x>68.5&&h.x<79.4){ c=74.05; half_=2.45; onder=6.2; top=22.2; laag=(s<0.?0.:2.)+step(h.y,14.2); } else if(h.x>27.4&&h.x<68.5){ float i=clamp(floor((h.x-27.45)/10.1),0.,3.); c=32.55+i*10.15; half_=2.45; laag=s<0.?NOORD[int(i)]:ZUID[int(i)]; } else return vec3(0.); }
  else { if(h.x<80.||h.x>107.6) return vec3(0.); float i=floor((h.x-80.)/6.9); c=83.4+i*6.9; half_=1.6; onder=7.; top=14.4; laag=mod(i,2.)<.5?${f(G.koningin)}:${f(G.wapens)}; }
  float b=t*ruw+.05, x=h.x-c, in_=smoothstep(half_+b,half_-b,abs(x))*smoothstep(onder-b,onder+b,h.y)*smoothstep(top+b*1.5,top-1.6-b*1.5,h.y+abs(x)*.5); if(in_<.01) return vec3(0.); u=vec2(x/half_*.5+.5,1.-(h.y-onder)/(top-onder)); if(laag<3.5) u.y=fract(u.y*2.);
  vec3 a=ontwerp(u,laag,max(log2(b*90.),0.)); return a*in_*uGlasK*(s<0.?mix(uHemelW,uHemelS,.6):uHemelZ*1.35+uZonK*.05)*2.2; }
// Wat er in glanzende dingen te zien is: de zaal, de ramen en de kaarsen
vec3 rondom(vec3 q, vec3 r, float ruw){ return kerklicht(clamp(q+r*2.5,vec3(-4.,.4,-23.),vec3(120.,23.,22.5)),r)*.42+raamlicht(q,r,ruw)*.8; }
vec3 kantel(vec3 n, vec2 g, float opx, float hoe){ vec3 T=opx>.5?vec3(0.,0.,n.x<0.?1.:-1.):vec3(n.z<0.?-1.:1.,0.,0.); return normalize(n+(T*-g.x+vec3(0.,-g.y,0.))*hoe); }`;

/** Alles wat dicht is. De punten staan in stapjes (zaalbouwer.ts) in de maten van de kerk; de plaatsing in de wereld zit in de matrix van de mesh. uKerkV: hoe diep elk stukje vloer tussen de stoelen en banken ligt. */
export const kerk = {
  vertexShader: /* glsl */ `attribute vec4 aKleur; varying vec3 vP, vQ, vN; varying vec4 vK; void main(){ vQ=position*${STAP.toFixed(8)}; vN=normal; vK=aKleur; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: gedeeld + kerkGlsl + glasGlsl + hulp + codes + /* glsl */ `
varying vec3 vP, vQ, vN; varying vec4 vK; uniform sampler2D uKerkV;
void main(){ int m=int(vK.a*255.+.5); vec3 p=vP, q=vQ, n=normalize(vN), V=p-uCam, k, extra=vec3(0.); float ver=length(V); V/=ver; vec3 v=kr(V); if(!gl_FrontFacing) n=-n; float nv=max(-dot(v,n),0.), fr=1.-nv, w=max(ver*.0011/max(nv,.14),.0008), sh=1., F=0., ruw=.3, ao=1.; fr*=fr*fr*fr*fr;
  if(m==S_VLAM){ float a=sin(uTijd*8.7+q.x*17.+q.z*9.)*sin(uTijd*13.1+q.x*5.+q.y*3.); gl_FragColor=af(mix(vec3(1.,.60,.20),vec3(1.,.80,.48),.5+.3*a)*mix(3.6,8.5,uSneeuw)*(.88+.16*a),p); return; }
  vec3 b=uitFoto(binnen1(vK.rgb)), tx=vec3(1.), nn=n; vec2 sg=vec2(0.); float ligt=abs(n.y), opx=step(abs(n.z),abs(n.x)), u=opx>.5?q.z:q.x, dicht=smoothstep(30.,6.,ver); vec2 vl=ligt>.7?q.xz:vec2(u,q.y);
  if(m==S_VLOER){ // blauwgrijze zerken en plavuizen, uitgesleten door vijf eeuwen voeten; hier en daar een rozet of een rand
    vec2 e=q.xz; float soort=floor(vK.r*255.+.5); if(soort>1.5) e=e.yx; float breed=1.04, rij=floor(e.y/breed), lot0=h1(rij*3.71+2.), lang=lot0>.82?.70:lot0>.45?1.30:2.12, x=(e.x+lot0*7.)/lang, kol=floor(x), lot=h2(vec2(kol,rij*1.7+3.)), lot2=h1(lot*37.3); vec2 z=vec2((fract(x)-.5)*lang,(fract(e.y/breed)-.5)*breed), r=vec2(lang,breed)*.5-abs(z); float rand_=min(r.x,r.y);
    tx=stof(e*.55+lot*3.,2,sh,sg); float wo=wolk(e*.42), wo2=wolk(e*2.1+9.), korrel=ruis(e*55.); vec3 a=lot2<.70?vec3(.150,.160,.170):lot2<.86?vec3(.185,.175,.155):vec3(.105,.115,.130); b=a*(.72+.52*lot)*(.80+.40*wo2)*mix(vec3(1.),tx,.45*dicht)*(.94+.12*korrel*dicht); b*=mix(.86,1.18,wo);
    float voeg=1.-smoothstep(.006,.011+w,rand_); b=mix(b,vec3(.052,.052,.050),voeg*.85*smoothstep(.09,.012,w)); b*=mix(1.,.84+.16*smoothstep(.0,.05,rand_),dicht);
    if(lang>1.2&&lot2>.30&&w<.05){ // een rand, een rozet en vervaagde regels: gehakt, en bijna weggesleten
      float vaag=(.35+.65*wo2)*smoothstep(.045,.008,w), g=lijn(rand_-.085,.008,w)+lijn(rand_-.115,.004,w); if(lang>2.&&lot2>.55){ vec2 c=vec2(abs(z.x)-.78,abs(z.y)-.30); float l=length(c), h=atan(c.y,c.x); g+=lijn(l-.115,.007,w)+lijn(l-.075-.028*cos(h*4.),.006,w); } if(lot2>.66){ float l=length(z), h=atan(z.y,z.x); g+=lijn(l-.33,.010,w)+lijn(l-.28,.005,w)+lijn(l-.16-.07*cos(h*6.),.008,w)*step(l,.27); } else { float rg=z.y/.098, y=fract(rg); g+=smoothstep(.42,.62,ruis(vec2(z.x*34.+floor(rg)*13.,floor(rg)*5.)))*smoothstep(.22,.34,y)*smoothstep(.80,.66,y)*step(abs(z.x),lang*.5-.24)*step(abs(z.y),.30)*.8; }
      b*=1.-.50*min(g,1.)*vaag; }
    vec2 uv=(q.xz-vec2(${f(VOL.o[0])},${f(VOL.o[2])}))/vec2(${f(VOL.vloer[0] * VOL.vloer[2])},${f(VOL.vloer[1] * VOL.vloer[2])}); ao=1.-.92*texture(uKerkV,uv).r; nn=normalize(vec3((ruis(e*1.3)-.5)*.014+(lot-.5)*.010+sg.x*.035*dicht,1.,(ruis(e*1.3+31.)-.5)*.014+(lot2-.5)*.010+sg.y*.035*dicht));
    vec3 E=kerklicht(q+vec3(0.,.55,0.),nn)+uZonK*kzon(q)*max(uZon.y,0.)*kerkzon(p,q,vec3(0.,1.,0.)), R=reflect(v,nn); R.y=max(abs(R.y),.004); ruw=.030+.055*wo2; vec3 s=rondom(q,R,ruw); k=mix(b*E*ao,s*mix(ao,1.,.35),clamp((.048+.74*fr)*(1.-.6*voeg)*mix(.75,1.15,wo),0.,1.)); gl_FragColor=af(k,p); return; }
  if(m==S_GEWELF){ // smalle eiken planken in olijfgroen, met geprofileerde ribben en een knop waar ze elkaar kruisen
    float a=vK.g*1.0625, l=vK.r*1.0625, soort=floor(vK.b*255.+.5), boog=soort<1.5?12.6:14.2, pl=a*62., r=(fract(l*8.)-.5)*1.24, nk=(a-.5)*boog; float plank=floor(pl), lot=h1(plank*1.73+floor(l*3.+h1(plank)*5.)*7.1+soort*3.); b=C(104.,110.,91.)*(.74+.40*lot)*(.82+.30*ruis(vec2(l*38.+lot*50.,pl*2.3)))*(.80+.36*wolk(vec2(l*5.,a*5.)+soort*9.+q.xz*.05));
    b*=1.-.62*lijn((fract(pl)-.5)*.2,.010,w)*smoothstep(.09,.02,w); float rib=soort>2.5?1.:1.-smoothstep(.062,.070+w,abs(r)), nok=1.-smoothstep(.075,.083+w,abs(nk)), op_=max(rib,nok); if(soort>2.5){ rib=0.; op_=nok; } float schad=max(smoothstep(.17,.07,abs(r)),smoothstep(.20,.08,abs(nk)))*(1.-op_); b*=1.-.42*schad*smoothstep(.12,.03,w);
    float kn=length(vec2(r,nk)), knop=1.-smoothstep(.15,.16+w,kn); vec3 rk=C(158.,156.,128.)*(.86+.2*ruis(vec2(l*60.,a*90.)))*(1.-.35*max(lijn(abs(r)-.032,.006,w)*rib,lijn(abs(nk)-.04,.006,w)*nok)); b=mix(b,rk,op_); b=mix(b,mix(C(150.,112.,48.),C(92.,38.,30.),step(.09,kn))*(.7+.6*smoothstep(.13,.05,abs(kn-.07))),knop*step(soort,2.5)); }
  else if(m==S_MUUR){ // kalk op steen: niet helemaal wit, met vegen, vochtplekken en onderaan wat grauwer
    tx=stof(vl*.85,2,sh,sg); float wo=wolk(vl*.30+q.xz*.02), vlek=smoothstep(.54,.78,wolk(vl*vec2(.75,.38)+17.)), streep=smoothstep(.58,.92,ruis(vec2(u*2.1,q.y*.13)))*smoothstep(.40,.65,wo); b=vec3(.740,.722,.672)*mix(vec3(1.),tx,.42)*(.90+.14*wo); b*=mix(vec3(1.),vec3(.885,.850,.770),vlek*.75); b*=1.-.10*streep; b*=mix(vec3(.74,.71,.64),vec3(1.),smoothstep(-.1,1.5,q.y+.7*(wolk(vl*1.1)-.5))); float sch=abs(ruis(vl*1.7+3.)-.5); b*=1.-.16*smoothstep(.012,.0,sch)*dicht*step(.62,wolk(vl*.5+40.)); nn=kantel(n,sg,opx,.16*dicht); }
  else if(m==S_STEEN||m==S_STIJL||m==S_ZERK){ // natuursteen in lagen; bij een ronde zuil lopen de stootvoegen mee met de ronding
    float ron=mod(floor(vK.b*255.+.5),2.), rij=floor(q.y/.445), x=(ron>.5?atan(n.z,n.x)*1.1141:u/.68)+.5*mod(rij,2.)+h1(rij*7.3)*.24, lot=h2(vec2(floor(x)+rij*.37,rij+(ron>.5?floor(q.x/6.):0.))); vec2 z=vec2((fract(x)-.5)*.62,(fract(q.y/.445)-.5)*.445); tx=stof(vl*.8+lot*2.,3,sh,sg); b=mix(vec3(dot(b,vec3(.3,.5,.2))),b,.62)*1.10; b*=mix(vec3(1.),tx,.45)*(.88+.17*lot)*(.88+.22*wolk(vl*1.4+lot)); b*=mix(vec3(1.),vec3(1.03,.99,.93),h1(lot*9.)*.6); b*=1.-.20*smoothstep(.60,.80,wolk(vl*vec2(1.1,.5)+60.));
    if(m==S_STEEN&&ligt<.6){ float vg=max(1.-smoothstep(.005,.009+w,.2225-abs(z.y)),1.-smoothstep(.005,.009+w,.31-abs(z.x))); b=mix(b,b*vec3(.74,.71,.66),vg*smoothstep(.07,.008,w)*(.45+.55*ruis(vl*2.7+9.))); b*=1.+.05*smoothstep(.03,.0,.2225-z.y)*dicht-.07*smoothstep(.03,.0,.2225+z.y)*dicht; } b*=mix(vec3(.72,.70,.64),vec3(1.),smoothstep(-.1,1.3,q.y+.4*(wolk(vl*1.7)-.5))); nn=kantel(n,sg,opx,(ron>.5?.0:.20)*dicht); if(m==S_ZERK){ F=.04+.4*fr; ruw=.12; } }
  else if(m==S_BOOG){ float x=vK.r*1.0625*28., g=vK.g*1.0625, c=floor(x), lot=h1(c*3.1+floor(q.x*.2)*5.); tx=stof(vl*.8+lot*3.,3,sh,sg); b=C(204.,192.,168.); b=mix(vec3(dot(b,vec3(.3,.5,.2))),b,.62)*1.10*mix(vec3(1.),tx,.45)*(.88+.17*lot)*(.90+.18*wolk(vl*1.3)); float vg=lijn((fract(x)-.5)*.40-.2,.006,w)+lijn((fract(x)-.5)*.40+.2,.006,w); b*=1.-.26*min(vg,1.)*smoothstep(.07,.008,w); b*=1.-.34*lijn((g-.30)*.42,.012,w)-.26*lijn((g-.72)*.42,.010,w); b*=.90+.14*smoothstep(.0,.2,g); }
  else if(m==S_EIKEN||m==S_STOEL){ vec2 z=ligt>.6?q.xz:vec2(q.y,u); if(m==S_STOEL) z=q.xz+q.y; float pl=floor(z.y/.155), lot=h1(pl*3.7+floor(z.x/2.1+h1(pl)*5.)*1.3), nerf=ruis(vec2(z.x*2.1+lot*40.,z.y*52.)), jaar=ruis(vec2(z.x*.6+lot*17.,z.y*14.)); b=mix(vec3(dot(b,vec3(.3,.5,.2))),b,m==S_STOEL?.40:.80)*(m==S_STOEL?.46:1.); b*=(.80+.30*lot)*(.78+.30*nerf*dicht+.15*(1.-dicht)+.24*(jaar-.5)); if(m==S_EIKEN) b*=1.-.30*lijn((fract(z.y/.155)-.5)*.155-.0775,.0022,w)-.30*lijn((fract(z.y/.155)-.5)*.155+.0775,.0022,w); F=.035+.30*fr; ruw=.16; }
  else if(m==S_GOUD||m==S_MESSING){ b=m==S_GOUD?vec3(.95,.66,.24):vec3(.80,.58,.26); b*=.80+.3*ruis(vl*17.); vec3 E=kerklicht(q+n*.4,n); k=b*(E*.30+rondom(q,reflect(v,n),.10)*1.55*mix(1.,1.3,fr)); vec3 zz=kerkzon(p,q,uitkr(n)); k+=uZonK*zz*b*(pow(max(dot(uitkr(reflect(v,n)),uZon),0.),40.)*5.+.5*max(dot(uitkr(n),uZon),0.)); gl_FragColor=af(k,p); return; }
  else if(m==S_TIN){ b=vec3(.62,.63,.62)*(.82+.25*ruis(vec2(u*9.,q.y*.6))); F=.42+.4*fr; ruw=.09; }
  else if(m==S_IJZER){ b*=.8+.4*ruis(vl*30.); F=.05+.35*fr; ruw=.25; }
  else if(m==S_MARMER){ float bont=smoothstep(.06,.16,vK.r-vK.b), a=wolk(vl*1.4+q.xz*.6), a2=ruis(vl*5.3+a*6.+3.), ader=smoothstep(.060,.0,abs(ruis(vl*2.3+a*3.)-.5))*.55+smoothstep(.040,.0,abs(ruis(vl*6.1+a*5.+7.)-.5))*.35; vec3 r=b*(.30+.95*smoothstep(.25,.85,a*.55+a2*.55))*vec3(1.,.86,.84); r=mix(r,vec3(.42,.34,.30),ader*.75); b*=.86+.26*a; b=mix(mix(b,b*.55+vec3(.05),ader*.6),r,bont); F=.045+.5*fr; ruw=.07; }
  else if(m==S_DOEK){ b*=.86+.24*ruis(vl*70.)*dicht+.12*(1.-dicht); extra=b*pow(1.-nv,3.)*.3; }
  else if(m==S_WAS){ extra=vec3(1.,.58,.22)*.10*mix(1.,3.5,uSneeuw); }
  else if(m==S_BORD){ vec2 t=vK.rg*1.0625; float licht=vK.b, rg=t.y*17., y=fract(rg), r=floor(rg), in_=step(.10,t.x)*step(t.x,.90)*step(.07,t.y)*step(t.y,.93), lengte=.62+.28*h1(r*3.3+q.x), tk=smoothstep(.40,.62,ruis(vec2(t.x*62.+r*17.,r*9.+q.x)))*smoothstep(.20,.32,y)*smoothstep(.82,.70,y)*step(t.x,lengte)*in_; tk=mix(tk,.30*in_*step(t.x,lengte)*step(.2,y)*step(y,.8),smoothstep(.010,.030,w)); b=licht>.5?mix(vec3(.62,.56,.42)*(.85+.2*wolk(t*4.)),mix(vec3(.05,.04,.035),vec3(.42,.05,.03),step(h1(r*5.1),.18)*step(t.x,.18)),tk):mix(vec3(.018,.018,.020),vec3(.62,.44,.15),tk); F=.03+.2*fr; ruw=.2; }
  else if(m==S_BAKSTEEN){ tx=stofRij(vec2(u,-q.y),1,sh,sg); b=b*tx*(.85+.25*wolk(vl)); nn=kantel(n,sg,opx,.5*dicht); }
  else if(m==S_GROEN){ b*=.55+.95*ruis(vl*37.+q.xz*11.); extra=b*.15; }
  else { b*=.92+.14*ruis(vl*9.); F=.03+.18*fr; ruw=.25; }
  vec3 W=uitkr(nn), E=kerklicht(q+n*.55,nn)+uZonK*kzon(q)*max(dot(W,uZon),0.)*kerkzon(p,q,uitkr(n)); k=b*E*ao+extra*E; if(F>.032) k=mix(k,rondom(q+n*.1,reflect(v,nn),ruw),F); gl_FragColor=af(uEffen>.5?vec3(.8):k,p); }`,
};

/** De glazen zelf, van binnen gezien. Achter elk stukje glas staat de avondlucht; loodlijnen en brugstaven worden erbij getekend zodra je er dichtbij komt. */
export const kerkglas = {
  vertexShader: /* glsl */ `attribute float aLaag; varying vec3 vP, vQ, vN; varying vec2 vU; varying float vL; void main(){ vQ=position; vN=normal; vU=uv; vL=aLaag; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: gedeeld + kerkGlsl + glasGlsl + /* glsl */ `
varying vec3 vP, vQ, vN; varying vec2 vU; varying float vL;
void main(){ vec3 V=vP-uCam; float ver=length(V); V/=ver; vec3 n=normalize(uitkr(vN)), q=vQ; float l=floor(vL+.5), nv=max(-dot(V,n),.02), w=ver*.0011/max(nv,.2); vec3 a=texture(uGlas,vec3(clamp(vU,.004,.996),l)).rgb; a*=a; float g=dot(a,vec3(.3,.5,.2)); a=max(mix(vec3(g),a,1.42),0.);
  float x=abs(vN.x)>abs(vN.z)?q.z:q.x; vec2 r=vec2(x/.118,q.y/.150), c=floor(r), f=fract(r)-.5; float lot=h2(c+l*3.), lood=max(smoothstep(.5-.030-w*7.,.5-w*2.,abs(f.x)),smoothstep(.5-.024-w*6.,.5-w*2.,abs(f.y)))*smoothstep(.016,.005,w), staaf=1.-smoothstep(.012,.018+w,abs(mod(q.y-.1,.74)-.37)); a*=mix(1.,.80+.42*lot,smoothstep(.05,.012,w))*(1.-.80*lood)*(1.-.75*staaf*smoothstep(.05,.02,w));
  float zon=max(-dot(n,uZon),0.), z=max(dot(V,uZon),0.); vec3 D=normalize(vec3(V.x,abs(V.y)*.9+.10+(lot-.5)*.05,V.z)), achter=uitLucht(D,5.)*mix(.92,.62,uSneeuw)+uZonK*zon*.26+uGloed*(pow(z,10.)*1.1+pow(z,90.)*3.); // glas verstrooit een deel van de zon: een raam op het zuiden gloeit zelf
  vec3 k=a*achter*uGlasK+vec3(.004,.004,.005)*uKerkK+uKaars*.010*(1.-g); gl_FragColor=af(k,vP); }`,
};

/** Van de zon uit gezien: hoe ver alles ligt. De stijlen in de ramen tellen niet mee; die staan op de kleurkaart, want daar kan hun schaduw vervagen. */
export const zondiepte = { vertexShader: /* glsl */ `attribute vec4 aKleur; void main(){ int m=int(aKleur.a*255.+.5); gl_Position=m==${SM.stijl}||m==${SM.vlam}?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' };
/** En welke kleur licht er door elk raam valt. KLEUR: het glas; anders alleen de stijlen, in zwart. Wat al in de schaduw van iets anders ligt doet niet mee. */
export const zonkleur = {
  vertexShader: /* glsl */ `
#ifdef KLEUR
attribute float aLaag; varying vec2 vU; flat varying float vL;
#else
attribute vec4 aKleur;
#endif
varying vec3 vS; uniform float uVoor; void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); vS=gl_Position.xyz*.5+.5; vS.z-=uVoor;
#ifdef KLEUR
  vU=uv; vL=aLaag;
#else
  gl_Position.z-=uVoor*4.; if(int(aKleur.a*255.+.5)!=${SM.stijl}) gl_Position=vec4(2.,2.,2.,1.);
#endif
}`,
  fragmentShader: /* glsl */ `precision highp float; precision highp sampler2DArray; uniform highp sampler2DShadow uKerkD; varying vec3 vS;
#ifdef KLEUR
${glasGlsl} varying vec2 vU; flat varying float vL;
#endif
void main(){ if(texture(uKerkD,vS)<.5) discard;
#ifdef KLEUR
  gl_FragColor=vec4(clamp(ontwerp(vU,vL,2.5),0.,1.),1.);
#else
  gl_FragColor=vec4(0.,0.,0.,1.);
#endif
}`,
};

/** Zonnestralen in de zaal, in de kleur van het glas waar ze doorheen vielen: vanuit de camera een stuk of twintig plekken in de lucht, en op elke plek kijken of de zon er komt. Hoort bij Nabewerking.voegStralen, die de rest invult. */
export const kerkstralen = /* glsl */ `
uniform highp sampler2DShadow uKerkD; uniform sampler2D uKerkG; uniform mat4 uKerkM; uniform vec4 uKerkT; uniform vec3 uCam, uZon, uZonK, uX, uY, uZ; varying vec2 vUv;
void main(){ vec2 s=vUv*2.-1.; vec3 r=uZ+uX*s.x+uY*s.y; float l=length(r); r/=l; float ver=min(ver(vUv)*l,62.), ruis=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 som=vec3(0.); float stap=ver/20.;
  for(int i=0;i<20;i++){ vec3 t=(uKerkM*vec4(uCam+r*stap*(float(i)+ruis),1.)).xyz; vec3 k=textureLod(uKerkG,t.xy,2.6).rgb; if(k.r+k.g+k.b>.004) som+=k*texture(uKerkD,t)*step(0.,min(t.x,t.y))*step(max(t.x,t.y),1.); }
  float h=max(dot(r,uZon),0.), g=dot(som,vec3(.3,.5,.2)); som=max(mix(vec3(g),som,1.35),0.); gl_FragColor=vec4(som*stap*(.075+.22*pow(h,4.)+.40*pow(h,18.)),1.); }`;

/** Een open deur van ver: van buiten een donker gat, van binnen een baan daglicht. uDeur: hoe dicht dat vlak is, per deur. */
export const kerkdeur = {
  vertexShader: /* glsl */ `varying vec3 vP; varying vec2 vU; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; varying vec2 vU; uniform vec4 uDeur;
void main(){ float dicht=NR==0?uDeur.x:uDeur.y; bool in_=dot(uCam-vP,vec3(.999,0.,-.045))>0.; vec3 k=in_?mix(uHemelZ*1.6+uZonK*.10,uHemelS*2.2,smoothstep(.25,.9,vU.y))*mix(1.,.8,uSneeuw):mix(vec3(.05,.042,.034),vec3(.16,.10,.05),.35*vU.y); vec2 e=min(vU,1.-vU); if(uEffen>.5) k=vec3(.7); gl_FragColor=vec4(min(k,vec3(40.)),dicht); }`,
};
