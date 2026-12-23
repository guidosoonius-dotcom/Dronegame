import { mensGlsl } from '../../stad/mensen';
import { HANGT } from '../../stad/straat';
import { gedeeld } from './gedeeld';
import { uitTak } from './groen';

// Handgebouwde onderdelen: kleur per hoekpunt, en in de alfa welk materiaal het is (zie MAT in src/stad/bouwer.ts).
export const model = {
  vertexShader: /* glsl */ `
attribute vec4 aKleur; varying vec3 vP,vN; varying vec4 vK;
#ifdef INSTANTIE
attribute vec4 aPlek, aTint; varying vec4 vL;
${mensGlsl}
#endif
uniform float uTijd; uniform vec3 uCam;
void main(){ vec3 p=position, n=normal; vK=aKleur; float code=aKleur.a*255.;
#ifdef INSTANTIE
  vL=vec4(position,aKleur.b>.999&&aKleur.r<.05?floor(aKleur.r*255.+.5):-1.); // de plek op het lijf zelf en welk kledingstuk: zo loopt de stof mee
#endif
  if(code>37.5&&code<39.5){ float d=clamp((code<38.5?${HANGT.was}:${HANGT.vlag})-p.y,0.,1.2); p.xz+=vec2(sin(uTijd*1.7+p.x*.9+p.z*.6),cos(uTijd*1.3+p.x*.7-p.z*1.1))*d*.13; } // was en vlaggetjes wapperen
#ifdef INSTANTIE
  float c=cos(aPlek.w), s=sin(aPlek.w); mat2 R=mat2(c,-s,s,c); float maat=aTint.a, m=code; beweeg(p,n,m,aPlek,maat,uTijd,uCam); p*=maat; p.xz=R*p.xz; n.xz=R*n.xz; p+=aPlek.xyz; vK.rgb=kleedAan(aKleur.rgb,m,maat,aTint.rgb);
#endif
#ifdef LOS
  p=(modelMatrix*vec4(p,1.)).xyz; n=mat3(modelMatrix)*n;
#endif
#ifdef INSTANTIE
  if(code>44.5){ vec2 u=vec2(aKleur.r-.5,aKleur.g); float h=aKleur.b*2.55*maat; vec3 zij=normalize(vec3(p.z-uCam.z,0.,uCam.x-p.x)+1e-4); vP=vec3(u.x,u.y,p.x+p.z); p+=zij*u.x*h*.85+vec3(0.,u.y*h,0.); vN=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); return; } // een vlam blijft rechtop staan
#endif
  vP=p; vN=n; vec4 oog=viewMatrix*vec4(p,1.);
#ifdef INSTANTIE
  if(code>42.5){ float k=aKleur.b*255., r=(code<43.5?max(k*.002,-oog.z*.0009):mod(k+.5,64.)*.005)*maat*smoothstep(0.,.4,maat); oog.xy+=(aKleur.rg*2.-1.)*r; } // lampjes en kerstballen staan altijd naar je toe
#endif
  gl_Position=projectionMatrix*oog; }`,
  fragmentShader: gedeeld + '\n#ifdef GAT\n' + uitTak + '\n#endif\n' + /* glsl */ `
varying vec3 vP,vN; varying vec4 vK;
#if defined(INSTANTIE) && !defined(GAT)
varying vec4 vL;
float bij(float x, float m, float w){ x=(x-m)/w; return exp(-x*x); }
float kreuk(vec2 u){ float a=ruis(u); return .55-abs(a-.5)*2.2+(ruis(u*2.1+7.)-.5)*.35; } // een plooi is een smalle kam met een breed dal ernaast
// Hoe ver de stof opbolt, in meters: bij knie, enkel, elleboog en middel dwars, langs jaspanden en broekspijpen in lange plooien.
float vouw(int m, vec2 u, float y){
  if(m<32) return kreuk(vec2(u.x*13.+y*9.,y*19.))*(.010*bij(y,.47,.12)+.014*smoothstep(.26,.07,y))+kreuk(vec2(u.x*11.-y*6.,y*3.4))*.010*smoothstep(.08,.50,y);
  if(m<34) return kreuk(vec2(u.x*15.+y*13.,y*19.))*(.013*bij(y,1.13,.11)+.003)+kreuk(vec2(u.x*10.-y*15.,y*5.))*.009;
  return kreuk(vec2(u.x*7.+y*5.,y*15.))*.012*bij(y,1.05,.11)+kreuk(vec2(u.x*12.+ruis(u*5.)*1.2,y*2.1))*.020*smoothstep(1.06,.66,y)+kreuk(vec2(u.x*8.-y*12.,y*6.))*.009; }
// Kleding, huid en haar: een weefsel van dichtbij, plooien waar een lijf buigt, en donkere plekken onder een jas en tussen de benen. sneeuw: hoe goed die blijft liggen.
void lijf(int m, inout vec3 b, inout vec3 n, vec3 t, vec3 op, inout float glans, out float ao, out float huid, out float sneeuw){ vec3 l=vL.xyz; float d=vL.w, x=abs(l.x), y=l.y, as=m<32?.087:m<34?.235:0., h=atan(m<34?x-as:l.x,l.z), px=fwidth(l.y)+fwidth(l.x)+fwidth(l.z), fijn=smoothstep(.012,.002,px), grof=smoothstep(.05,.012,px); huid=0.; ao=1.; sneeuw=smoothstep(.35,.75,n.y)*.55;
  if(d<-.5||abs(d-floor(d+.5))>.01) return; int deel=int(d+.5); vec2 u=vec2(h*(m<32?.075:m<34?.05:.17),y)+float(m)*.31;
  if(m<32) ao=(1.-.42*smoothstep(.045,.0,x)*smoothstep(.30,.80,y))*(1.-.45*smoothstep(.62,.84,y))*mix(.72,1.,smoothstep(0.,.10,y)); else if(m<34) ao=1.-.30*smoothstep(1.24,1.38,y)*smoothstep(.0,-.05,x-as); else if(y<1.47) ao=1.-.34*bij(y,1.28,.11)*smoothstep(.13,.19,x);
  if(deel==3||deel==7){ huid=1.; sneeuw=0.; b*=vec3(.74,.70,.68)*(.93+.14*ruis(u*90.)); if(m==34&&y>1.5&&l.z>.03) b*=mix(vec3(1.),vec3(1.04,.74,.68),bij(x,.043,.020)*bij(y,1.615,.020)*.8+bij(x,0.,.016)*bij(y,1.612,.014)*.5)*(1.-.30*bij(x,.031,.017)*bij(y,1.662,.013))*(1.-.22*bij(y,1.572,.006)*bij(x,0.,.03)); return; }
  if(deel==2||deel==8&&y>1.6){ float s=ruis(vec2(h*34.,y*5.+h*2.)); b*=mix(1.,.55+.95*s*s+.25*ruis(vec2(h*80.,y*9.)),grof); glans=.10+.25*s; sneeuw*=.3; return; }
  if(deel==6||deel==10){ glans=.35; b*=.80+.30*ruis(u*40.); sneeuw*=.35; return; }
  if(deel==9) return;
  float w=0.; vec2 g=vec2(0.); if(deel==1){ w=ruis(vec2(u.x*520.,y*60.))-.5; b*=1.+.30*(bij(y,.62,.20)*max(cos(h),0.)-.35); } // spijkerstof, op de dijen lichter
  else if(deel==4){ vec2 k=u*150.; w=.6*sin(k.x*6.2832)+.5*(ruis(k*vec2(1.,2.))-.5); g.x=.9*cos(k.x*6.2832)*fijn; } // gebreid
  else w=(ruis(u*430.)-.5)*.8+(ruis(u*vec2(130.,170.))-.5)*.7;
  b*=(1.+.38*w*fijn)*(.90+.20*wolk(u*2.6+3.));
  if(deel!=4&&grof>.01){ const float e=.005; float a=vouw(m,u,y); g=vec2(vouw(m,u+vec2(e,0.),y)-a,vouw(m,u+vec2(0.,e),y+e)-a)/e*grof; ao*=mix(1.,clamp(.80+a*30.,.52,1.10),grof); }
  n=normalize(n+t*g.x-op*g.y); }
#endif
// GAT: er zitten uitgeknipte vormen tussen. Alles wat dicht is gaat daarbuiten om: dan hoeft de grafische chip niet te rekenen aan wat erachter ligt
void main(){ int m=int(vK.a*255.+.5);
#ifdef GAT
  if(m==45){ // vuur: ruis die omhoog trekt, onder breed en geel, aan de punt rood en rafelig
    vec2 u=vec2(vP.x*2.,vP.y); float t=uTijd*1.5+vP.z, g=ruis(vec2(u.x*1.7+vP.z,u.y*2.3-t*1.9))*.6+ruis(vec2(u.x*3.9-vP.z,u.y*5.1-t*3.4))*.4; u.x+=(g-.5)*1.1*u.y;
    float d=.66*pow(max(1.-u.y,0.),.62)*smoothstep(-.02,.20,u.y)-abs(u.x)-(g-.42)*.62*u.y, a=smoothstep(0.,.10,d); if(a<.03) discard; vec3 k=mix(C(255.,74.,10.),C(255.,168.,52.),smoothstep(.02,.26,d)); k=mix(k,C(255.,232.,164.),smoothstep(.16,.46,d)*(1.-u.y*.7));
    vec4 w=af(mist(k*(2.5+4.5*smoothstep(0.,.3,d)),vN),vN); gl_FragColor=vec4(w.rgb,uHard>.5?1.:a); return; }
#endif
  vec3 p=vP, n=normalize(vN), V=normalize(p-uCam); if(!gl_FrontFacing) n=-n; float ver=distance(p,uCam); vec3 b=uitFoto(vK.rgb), extra=vec3(0.); float glans=0., bias=.2;
  vec3 t=abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), op=cross(n,t); if(op.y<0.) op=-op; vec2 q=vec2(dot(p,t),dot(p,op)), fw=max(fwidth(q),vec2(.003)); float dicht=smoothstep(.12,.02,max(fw.x,fw.y));
#ifdef GAT
  if(m==8){ // plant: uitgeknipt plaatje, zacht belicht en een beetje doorschijnend
    float w=floor(vK.b*2.55+.5); if(w<.5&&uSneeuw>.5) discard; // geen geraniums in de winter: daar hangen dan slingers
    vec4 g=texture(uPlaat,vec3((vec2(mod(w,2.),floor(w*.5))*256.+4.+vK.rg*248.)/512.,14.)); if(g.a<mix(.5,.22,smoothstep(6.,50.,ver))) discard; vec3 k=uitFoto(g.rgb); k=mix(k,mix(vec3(dot(k,vec3(.3,.5,.2)))*vec3(.62,.66,.58),vec3(.80,.84,.92),smoothstep(.10,.34,dot(k,vec3(.3,.5,.2)))*.75),uSneeuw*.85); // rijp op de lichte puntjes
    n=normalize(n*.5+vec3(0.,.8,0.)); vec3 v=volume(p+vec3(0.,.6,0.)+n*.6); float z=zonlicht(p,n,.35); k=k*(schijn(n,p,v,z)+uZonK*z*.22); gl_FragColor=af(mist(k,p),p); return; }
  if(m==43){ vec2 u=vK.rg*2.-1.; float r=length(u); if(r>1.||uEffen>.5) discard; float w=h2(floor(p.xz*7.)+floor(p.y*7.)); vec3 k=mix(C(255.,236.,190.),C(255.,176.,84.),smoothstep(.15,1.,r))*(.40+7.5*uLampen)*(.78+.22*sin(uTijd*(1.+w*2.)+w*40.)); gl_FragColor=af(mist(k,p),p); return; } // lampje
  if(m==44){ // kerstbal: een spiegelend bolletje, met de lucht, de sneeuw en de lampjes van de Markt erin
    vec2 u=vK.rg*2.-1.; float r=dot(u,u); if(r>1.||uEffen>.5) discard; vec3 bn=transpose(mat3(viewMatrix))*vec3(u,sqrt(1.-r)), w=reflect(V,bn); int soort=int(vK.b*255.+.5)/64; vec3 k=soort==0?vec3(.80,.045,.05):soort==1?vec3(.95,.56,.16):soort==2?vec3(.80,.82,.88):vec3(.42,.015,.05);
    vec3 om=w.y>0.?hemelBasis(w):mix(hemelBasis(vec3(w.x,.05,w.z)),omgeving(vec3(0.,1.,0.))*.8,smoothstep(0.,-.35,w.y)); float vonk=smoothstep(.80,.97,ruis(w.xz*9.+w.y*7.)*.55+ruis(w.zy*17.)*.5); om+=vonk*C(255.,196.,110.)*uLampen*9.; vec3 v=volume(p);
    gl_FragColor=af(mist(k*om*(.55+.45*v.x)+k*.10*schijn(bn,p,v,1.)+om*.10*pow(1.-max(-dot(V,bn),0.),4.),p),p); return; }
  if(m==42){ // sparrentak: een foto. Binnenin de boom donker, aan de buitenkant sneeuw, en warm licht waar de lampjes hangen
    vec4 g=takOp(vec2(vK.r,.5+.5*vK.g)); vec3 vlak=normalize(cross(dFdx(p),dFdy(p))); if(dot(vlak,V)>0.) vlak=-vlak; g.a*=smoothstep(.05,.26,-dot(vlak,V)); if(g.a<.03) discard;
    vec3 k=uitFoto(g.rgb); float l=dot(k,vec3(.3,.6,.1)), wit=smoothstep(.16,.42,l)*smoothstep(.55,.25,(max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)))/max(max(k.r,k.g),.01)), diep=vK.b; vec3 bn=normalize(n*.75+vlak*.45+(g.rgb-.5).gbr*.3);
    float dek=clamp(wit+smoothstep(.45,.75,wolk(p.xz*2.1+p.y*1.7)*.8+bn.y*.35+(l-.12)*.8)*smoothstep(.45,.95,diep)*.55,0.,1.); k=mix(mix(vec3(l),k,.9)*vec3(.62,.80,.74),vec3(.83,.87,.95),dek); if(uEffen>.5) k=vec3(.70,.68,.67)*(.75+.5*l); // de naalden iets koeler en dieper dan op de foto
    vec3 v=volume(p+n*.8); float z=zonlicht(p,n,.2), warm=smoothstep(.42,.78,ruis(p.xz*3.1+p.y*2.3)*.6+ruis(p.zy*4.7-p.x*1.9)*.45); vec3 u=k*(schijn(bn,p,v,z)+C(255.,178.,92.)*uLampen*(.12+1.25*warm)*smoothstep(.2,.9,diep))*mix(.16,1.,smoothstep(.05,.95,diep)); vec4 w=af(mist(u,p),p); gl_FragColor=vec4(w.rgb,uHard>.5?1.:g.a); return; }
#endif
#if defined(INSTANTIE) && !defined(GAT)
  float ao=1., huid=0., sneeuw=0.; if(m>=30&&m<=34) lijf(m,b,n,t,op,glans,ao,huid,sneeuw); else if(m==14||m==35||m==36) b*=mix(1.,.72+.56*ruis(vec2(vL.x*70.+vL.z*22.,vL.y*30.+vL.z*24.)),smoothstep(.02,.004,fw.x)); // vacht en veren
#endif
  float sh; vec2 sg; vec2 mt=vec2(q.x,-q.y)+floor(p.xz*.02).x*.37; vec3 tx; if(m==11) tx=stof(mt,2,sh,sg); else tx=stofRij(mt,m==3?4:m==6?0:3,sh,sg); vec3 nr=normalize(n+t*sg.x+op*sg.y);
  if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; }
  else if(m==4){ b*=mix(vec3(1.),tx,.85)*(.78+.40*wolk(q*.45+3.))*(.8+.3*wolk(vec2(q.x*1.9,q.y*.14)+9.)); n=nr; }
  else if(m==11) b*=mix(vec3(1.),tx,.8)*(.84+.26*wolk(q*.4+5.))*(.86+.22*wolk(vec2(q.x*2.3,q.y*.13))), n=nr;
  else if(m==6) b*=tx*(.82+.34*wolk(q*.5))*mix(.62,1.,smoothstep(.10,.60,sh)), n=nr;
  else if(m==2) glans=.5; else if(m==40) glans=.8;
  else if(m==7||m==38||m==39) extra=b*uZonK*max(-dot(n,uZon),0.)*zonlicht(p,-n,.05)*.45; // doek laat licht door
  float mx=max(b.r,max(b.g,b.b)), vol=(mx-min(b.r,min(b.g,b.b)))/max(mx,.01); b=mix(b,vec3(dot(b,vec3(.3,.5,.2))),.10*vol)*(1.-.48*smoothstep(.55,.95,vol)*smoothstep(.08,.35,mx)); b=min(b,vec3(.74)); // verf in volle kleur is in het echt donkerder dan je denkt, en wit is nooit helemaal wit
  float sn=uSneeuw*smoothstep(.3,.7,n.y);
#if defined(INSTANTIE) && !defined(GAT)
  if(m>=30&&m<=34) sn=uSneeuw*sneeuw;
#endif
#ifdef LOS
  sn=0.; // een toestel in de lucht blijft vrij van sneeuw, anders valt het weg tegen de witte stad
#else
  if(m==40){ float kr=0.; for(int i=0;i<3;i++){ float a=float(i)*1.9+.4; vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz; kr=max(kr,smoothstep(.022,.004,abs(ruis(u*vec2(.55,.35)+float(i)*7.)-.5))*(.5+.5*ruis(u*3.))); } b=mix(mix(b,C(206.,224.,238.),.45)*(.80+.3*wolk(p.xz*.7)),C(240.,246.,252.),kr*.75); } else if(m!=1&&m!=5&&m!=9&&m!=10&&m!=12&&m!=13&&(m!=14||uEffen>.5)) b=mix(mix(b,vec3(dot(b,vec3(.3,.5,.2))*.6+.35),uSneeuw*mix(.04,m==41?.12:.5,uEffen)),C(240.,244.,252.),m==41?sn*.45:sn); // de kerstboom blijft groen onder de sneeuw, en een dier schudt zich uit
#endif
  vec3 v=volume(p+n*1.1);
#if defined(INSTANTIE) || defined(LOS)
  float z=zonlicht(p,n,bias);
#else
  float z=zonOp(p,n,abs(n.y)<.5&&m!=2?p+n*.6:p,bias); // lijsten steken uit; kijk daar voorbij, anders krijgt de grove schaduw tandjes
#endif
  vec3 k=b*schijn(n,p,v,z)+extra; vec3 r=reflect(V,n);
  k+=glans*(uZonK*z*pow(max(dot(r,uZon),0.),28.)*.6+hemelBasis(r)*.3*pow(1.-max(-dot(V,n),0.),3.));
#if defined(INSTANTIE) && !defined(GAT)
  if(m>=30&&m<=34){ float l=dot(n,uZon); k=k*mix(vec3(ao),vec3(1.),.12)+b*(uZonK*z*.5+v)*pow(1.-max(-dot(V,n),0.),3.)*.35*(1.-huid*.6)+huid*b*vec3(.42,.10,.04)*uZonK*z*smoothstep(-.35,.10,l)*smoothstep(.50,.05,l); } // stof en haar vangen licht langs de rand, en door de huid schijnt het rood
#endif
  if(m==40) k=mix(k,inRuit(p,normalize(r+(vec3(ruis(p.xz*2.3),.5,ruis(p.xz*2.1+7.))-.5)*.05),2.5),.14+.70*pow(1.-max(-dot(V,n),0.),3.)); // ijs spiegelt de huizen eromheen, met krassen van de schaatsen
  if(m==1) k=b*(.35+7.*uLampen);
  if(m==10){ vec2 kq=vec2(q.x,-q.y)*.17+h2(floor(p.xz*.2)); vec3 g=plaatFijn(kq,12.+step(.5,h2(floor(p.xz*.1))),fw.x*.17); float f=.05+.6*pow(1.-max(-dot(V,n),0.),4.); k=mix(g*(.16+2.1*uLampen),inRuit(p,r,2.),f); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*4.*z; } // glas in lood
  if(m==12){ float f=.05+.9*pow(1.-max(-dot(V,n),0.),4.5); vec2 kq=(q+dot(q,vec2(.13,.07)))*vec2(.36,-.36); kq.y=clamp(-(p.y-.35)/2.9,-.98,-.02); vec3 g=plaatFijn(kq,floor(vK.b*255.+.5),fw.x*.36)*(.40+2.4*uLampen)*vec3(1.1,.95,.76); k=mix(g,inRuit(p,r,1.5),clamp(f,0.,1.)*.9); } // etalage: verlicht, met de waren erin
  if(m==5||m==9||m==13){ float f=.06+.94*pow(1.-max(-dot(V,n),0.),4.); vec2 kq=q*vec2(.23,-.23)+(m==13?vK.r*3.:h2(floor(p.xz*.4))*3.); vec3 bin=plaatFijn(kq*2.,floor(h2(floor(p.xz*.13))*3.99),fw.x*.46)*(m==13?.07+1.9*uLampen*vK.g:.16+1.9*uLampen); vec2 rt=abs(fract(vec2(q.x*1.35+q.y,q.x*1.35-q.y)*3.1)-.5); float lood=smoothstep(.055,.02,min(rt.x,rt.y))*smoothstep(.03,.008,fw.x); if(m==5) bin*=1.-.75*lood; k=mix(bin,inRuit(p,normalize(r+(vec3(h2(floor(p.xz*1.7)),h1(floor(p.y*1.4)),.5)-.5)*.04),1.5),clamp(f+.10*(1.-uLampen),0.,1.)); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*6.*z; }
  gl_FragColor=af(mist(k,p),p); }`,
};

/** Dezelfde vorm, plat op straat gelegd langs de zonnestralen: de lange schaduw. */
export const plak = {
  vertexShader: /* glsl */ `
attribute vec4 aKleur, aPlek, aTint; uniform float uTijd; uniform vec3 uZon; varying vec3 vP; varying float vH;
${mensGlsl}
void main(){ vec3 p=position, n=vec3(0.,1.,0.); float c=cos(aPlek.w), s=sin(aPlek.w), maat=aTint.a; beweeg(p,n,aKleur.a*255.,aPlek,maat,uTijd,vec3(1e4)); p*=maat; p.xz=mat2(c,-s,s,c)*p.xz; p+=aPlek.xyz;
  vH=max(p.y,0.); p.xz-=uZon.xz/max(uZon.y,.12)*vH; p.y=.02; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; varying float vH;
void main(){ float a=zonlicht(vP,vec3(0.),.06)*(1.-uSneeuw*.6)*smoothstep(7.,1.5,vH)*exp(-pow(distance(vP,uCam)*uMist.x,uMist.y)); if(a<.03) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.34,.36,.46),a),1.); }`,
};
