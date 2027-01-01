// De grond, het water en de verte van 1450. Geen klinkers: aangestampte aarde met karrensporen, stro en plassen, gras langs de erven, en veldkeien op de paar plekken die al bestraat waren.
import * as gewoon from '../../../beeld/shaders/omgeving';
import { wissel } from './wissel';
export const { STER, kaartGrootte } = gewoon;

/** Buiten de kaart loopt de Hollandse IJssel gewoon door: 1 in de rivier, 0 in het weiland. */
const rivier = /* glsl */ `float rivier(vec2 e){ vec2 a=e-vec2(-100.,-690.), b=e-vec2(600.,-535.); float w=dot(a,vec2(-.906,-.423))>0.?abs(dot(a,vec2(.423,-.906))):length(a), o=dot(b,vec2(.9988,.05))>0.?abs(dot(b,vec2(-.05,.9988))):length(b); return smoothstep(69.,63.,min(w,o)+(wolk(e*.03)-.5)*22.); }`;
const [kop] = gewoon.grond.fragmentShader.split('varying vec3 vP;');
export const grond = {
  vertexShader: gewoon.grond.vertexShader,
  fragmentShader: kop + rivier + /* glsl */ `
varying vec3 vP;
vec2 draai(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x+s*p.y,c*p.y-s*p.x); }
// veldkeien: rondachtige stenen van een handbreed, elk met een eigen kleur. xy: helling, z: hoogte, w: een vast getal per steen
vec4 keien(vec2 e){ vec2 i=floor(e), f=e-i, best=vec2(0.); float d1=9., d2=9., nr=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=vec2(float(x),float(y)), h=vec2(h2(i+c+3.7),h2(i+c+11.3)), r=c+.18+.64*h-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; best=r; nr=h.x*.37+h.y; } else d2=min(d2,d); } float rand=sqrt(d2)-sqrt(d1); return vec4(-best*1.5,smoothstep(.0,.30,rand),fract(nr*7.)); }
void main(){ vec3 p=vP; vec2 k=kaart(p), e=vec2(p.x,-p.z); vec3 m=texture(uGrond,k).rgb; vec2 bk=abs(k-.5); float zoom=max(bk.x,bk.y), buiten=smoothstep(.494,.4995,zoom); if(buiten>0.) m=mix(m,vec3(rivier(e),1.,0.),buiten);
  if(m.r>.5) discard;
  vec3 naar=p-uCam, OP=vec3(0.,1.,0.); float ver=length(naar); vec3 V=naar/ver; float px=fwidth(e.x)+fwidth(e.y), dicht=smoothstep(.22,.03,px), w=wolk(e*.09), wf=wolk(e*.7), ho; vec2 go;
  float groen=smoothstep(.42,.62,m.g+(wolk(e*.8+4.)-.5)*.42), kei=smoothstep(.10,.18,m.r)*smoothstep(.40,.30,m.r)*(1.-buiten), baan=m.b;
  // binnen de stad houdt gras het niet: varkens, karren en voeten lopen het kaal
  float stadG=(1.-buiten)*smoothstep(430.,330.,distance(e,vec2(110.,-250.))), kaal=smoothstep(.40,.56,wolk(e*.105+23.)*.62+wolk(e*.47+5.)*.38)*stadG; groen*=1.-.94*kaal;
  // aarde: droog lichtbruin op de bulten, donker waar gelopen en gereden wordt
  vec3 tx=stof(vec2(e.x,-e.y)*mix(1.,.8,step(.5,h1(floor(w*7.)))),6,ho,go); float rijdt=smoothstep(.12,.7,baan), spoor=smoothstep(.13,.03,abs(baan-.55-(wolk(e*.33)-.5)*.10))*dicht, rug=smoothstep(.16,.05,abs(baan-.36));
  float prut=smoothstep(.20,.47,wolk(e*.055+17.)*.62+wf*.20+rijdt*.26)*(1.-buiten*.7); // modder: waar veel gelopen wordt is de grond donker en week
  rijdt=max(rijdt,kaal*.45*smoothstep(.55,.1,baan)); vec3 b=mix(mix(C(140.,116.,88.),C(108.,87.,67.),rijdt*.7+.35*smoothstep(.35,.65,w)),C(66.,52.,41.),prut*.9)*tx*(.82+.36*wf); b*=1.+.14*rug*dicht; b=mix(b,b*vec3(.52,.47,.42),spoor*.85); vec3 n=normalize(vec3(go.x,1.,-go.y)*vec3(mix(.22,.62,wf),1.,mix(.22,.62,wf))); float vocht=.18+.6*spoor+.42*prut+.3*smoothstep(.45,.7,wolk(e*.15+2.));
  vec2 hg=vec2(dFdx(baan),dFdy(baan)); // schuine kanten van het spoor vangen het lage licht
  // hoefafdrukken en voetstappen in het natte deel
  if(px<.06&&max(rijdt,prut)>.1){ vec2 fc=e/.52, fl=fract(fc)-.5; float fh=h2(floor(fc)+3.1); if(fh<.62*max(rijdt,prut)){ float fa=fh*47.; fl=vec2(cos(fa)*fl.x+sin(fa)*fl.y,cos(fa)*fl.y-sin(fa)*fl.x)*vec2(2.3,1.5); float fd=length(fl), st=smoothstep(.42,.28,fd)*smoothstep(.06,.02,px); b*=1.-.34*st; n=normalize(n+vec3(fl.x,0.,-fl.y)*smoothstep(.22,.34,fd)*smoothstep(.48,.38,fd)*2.2*smoothstep(.06,.02,px)); } }
  // stro, vooral waar gelost en verkocht wordt
  float sh; vec2 sg; float veel=smoothstep(.47,.70,wolk(e*.21+9.)*.65+ruis(e*1.7)*.35)*(.62+.38*smoothstep(110.,40.,distance(e,vec2(30.,5.))))*(1.-groen)*(1.-spoor*.6); if(veel>.02){ vec3 s1=stof(draai(e,wolk(e*.13)*9.)*1.15,0,sh,sg); float ligt=smoothstep(.46,.66,sh)*smoothstep(.15,.75,veel); b=mix(b,C(204.,176.,112.)*s1*1.05,ligt*.85); vocht*=1.-ligt*.7; }
  // mest, as en keukenafval: overal waar mensen en beesten lopen blijft het liggen, in kleine hopen en platgereden vegen
  float vuil=(1.-groen)*(1.-buiten), vl=smoothstep(.50,.66,wolk(e*.31+40.)*.6+ruis(e*1.9+12.)*.4+rijdt*.05)*vuil*(1.-veel*.5); if(vl>.01){ float hm; vec2 gm; vec3 tm=stof(draai(e,.9)*1.6,6,hm,gm); float kl=smoothstep(.30,.62,hm+vl*.34-.12); b=mix(b,mix(C(58.,46.,30.),C(84.,72.,40.),wf)*tm*1.1,kl*vl*.88); n=normalize(n+vec3(gm.x,0.,-gm.y)*.5*vl); vocht=max(vocht,.62*kl*vl); }
  if(px<.05&&vuil>.3){ vec2 sc=e/.34, si=floor(sc), sf=fract(sc)-.5; float sr=h2(si+21.); if(sr<.13+.16*vl){ sf=draai(sf,sr*190.)+vec2(h2(si+5.)-.5,h2(si+8.)-.5)*.5; float ss=smoothstep(.05,.02,px), kort=h2(si+2.), d=max(abs(sf.x)*(kort>.5?1.:2.6),abs(sf.y)*3.4)-.20*kort-.06; vec3 sk=kort>.72?C(214.,202.,178.):kort>.42?C(166.,88.,56.):kort>.2?C(88.,102.,52.):C(46.,40.,36.); b=mix(b,sk*(.7+.5*wf),smoothstep(.04,-.02,d)*ss*.9); } } // botjes, scherven, koolblad en houtskool
  if(kei>.01){ vec4 s=keien(e*4.2); vec3 st=mix(C(150.,142.,130.),C(172.,140.,116.),step(.72,s.w))*(.62+.62*s.w)*(.86+.3*wf); st=mix(C(96.,78.,57.),st,mix(.74,s.z,dicht)*(1.-.5*prut)*(1.-.6*vl)); st*=1.-.22*smoothstep(.45,.62,wolk(e*.19+6.)); b=mix(b,st,kei); n=normalize(mix(n,normalize(vec3(s.x*dicht*s.z,1.25,-s.y*dicht*s.z)),kei)); ho=mix(ho,s.z,kei); vocht*=1.-kei*.5; }
  if(groen>.01){ float hg2; vec2 g2; vec3 tg=stof(vec2(e.x,-e.y),7,hg2,g2); vec3 gras=mix(C(92.,110.,46.),C(142.,136.,68.),smoothstep(.35,.7,wf*.6+w*.4))*tg*(.78+.44*w); gras=mix(gras,mix(vec3(dot(gras,vec3(.3,.5,.2))),gras,.62)*vec3(1.02,.90,.74),stadG*.8); gras=mix(gras,gras*vec3(.72,.86,.70),smoothstep(.45,.62,wolk(e*.021+3.))*buiten); b=mix(b,gras,groen); n=normalize(mix(n,normalize(vec3(g2.x,1.1,-g2.y)),groen)); vocht*=1.-groen*.7; }
  if(m.r>.02&&kei<.5){ float oever=smoothstep(.36,.50,m.r+(wolk(e*1.3)-.5)*.10); b=mix(b,C(84.,68.,50.)*tx,oever*.85); vocht=max(vocht,oever); } // natte rand langs het water
  // sloten in het land buiten de muur
  if(buiten>.5||(groen>.9&&length(e-vec2(-20.,-90.))>520.)){ vec2 z=draai(e,.42); float sl=abs(fract(z.x/46.)-.5)*46.; b*=1.-.55*smoothstep(1.6+px,.7,sl)*step(.12,fract(z.y/230.)); }
  // laagtes blijven nat; het water staat het eerst in de sporen
  float laag=wolk(e*.15+2.)*.72+ruis(e*1.1+7.)*.20+spoor*.15+rijdt*.05+prut*.055, droog=max(groen,kei*.6), plas=smoothstep(0.,.05,laag-.632+(ruis(e*3.1)-.5)*.06+(.55-ho)*.10*dicht)*(1.-droog)*smoothstep(.55,.18,px); vocht=clamp(vocht*(1.-droog*.6),0.,1.); b*=1.-.40*vocht*(1.-plas*.4); n=normalize(mix(n,OP,plas));
  // gevallen blad onder de bomen
  vec2 waai=(vec2(wolk(e*.37+3.),wolk(e*.37+19.))-.5)*5.5+vec2(-.9,.5); float kr=texture(uKaart,regio(vec3(p.x+waai.x,p.y,p.z-waai.y))).g, onder=smoothstep(.15,4.5,kr); if(onder>.02&&px<.3){ float hoop=wolk(e*.9+7.)*.55+ruis(e*3.1)*.45, blad=0.; vec3 bk=vec3(0.); for(int i=0;i<3;i++){ float s=float(i); vec4 bl=texture(uStof,vec3(draai(e+s*3.7,.6+s*2.1)/(.95+.34*s),10.)); vec2 ce=floor(draai(e+s*3.7,.6+s*2.1)/(.19+.068*s)); float lot=h2(ce+s*17.), ligt=smoothstep(.42,.60,bl.a)*smoothstep(.02,-.05,lot*1.15-onder*(.30+.85*hoop)); vec3 kl=uitFoto(bl.rgb); kl=mix(kl,mix(vec3(dot(kl,vec3(.3,.5,.2))),kl,.55)*vec3(.62,.48,.36),h2(ce+s*5.+3.)*.95); bk=mix(bk,kl*(.55+.55*h2(ce+9.)),ligt); blad=max(blad,ligt); } blad*=1.-.45*prut; b=mix(b,bk,blad); plas*=1.-blad*.85; vocht*=1.-blad*.7; } // de wind blaast ze op hoopjes, en wat langer ligt is bruin
  vec3 v=mix(volume(p+vec3(0.,1.,0.)),vec3(.92,.06,.0),buiten); float zon=zonlicht(p,vec3(0.),.06), open=clamp(v.x*1.5-.15,0.,1.); vec3 L=b*schijn(n,p,v,zon);
  float f=pow(1.-max(-V.y,0.),5.); vec3 rf=reflect(V,normalize(mix(OP,n,.55))), h=normalize(uZon-V); rf.y=abs(rf.y);
  L+=uZonK*zon*(1.-groen*.8)*(pow(max(dot(n,h),0.),46.)*mix(.05,.50,vocht)*(.25+f)*(1.-plas)); L+=hemelBasis(rf)*f*mix(.05,.40,vocht)*open*(1.-groen*.7)*(1.-plas);
  if(plas>.02){ vec2 rl=vec2(ruis(e*3.+uTijd*.5)-.5,ruis(e*3.-uTijd*.4+9.)-.5)*.02+vec2(ruis(e*11.+uTijd*.7)-.5,ruis(e*11.+40.)-.5)*.022; vec3 rp=reflect(V,normalize(vec3(rl.x,1.,rl.y))); rp.y=abs(rp.y)+.004; float fp=.05+.95*pow(1.-max(-V.y,0.),4.); float drab=smoothstep(.42,.62,wolk(e*1.3+5.))*.55; L=mix(L,mix(mix(L*.6,C(74.,62.,36.)*schijn(OP,p,v,zon)*.75,drab),spiegelbeeld(p+OP*.02,normalize(rp),12)*vec3(.80,.77,.70)*(1.-.30*drab),min(fp*1.15,.74)),plas); L+=uZonK*zon*pow(max(dot(rp,uZon),0.),900.)*9.*plas; }
  gl_FragColor=af(mist(L,p),p); }`,
};

const [voorKroos, naKroos] = gewoon.water.fragmentShader.split('    float veld=');
export const water = {
  vertexShader: gewoon.water.vertexShader,
  // Getijdewater: bruin van het slib, zonder kroos (dat houdt het bij eb en vloed niet uit), en de rivier rimpelt meer dan een gracht.
  fragmentShader: wissel(`${voorKroos}}\n  ${naKroos.slice(naKroos.indexOf('else if(ijs>.01)'))}`, [['C(48.,58.,40.)', 'C(88.,74.,44.)'], ['  gl_FragColor=af(k,p); }', /* glsl */ `  // wat de stad in het water gooit: stro, schuim en vet drijven samen langs de kant
  { vec2 vd=e+vec2(t*.10,t*.05), vq=vec2(ruis(vd*.5),ruis(vd*.5+30.))*1.6; float baanv=smoothstep(.42,.64,wolk(vd*vec2(.20,.13)+vq*.25+13.)*.72+min(land*.5,1.)*.34), hv; vec2 gv; vec3 st=stof((vd+vq*.3)*.95,0,hv,gv); float stro=smoothstep(.50,.66,hv)*smoothstep(.25,.85,baanv)*smoothstep(95.,35.,ver); k=mix(k,mist(C(150.,126.,76.)*st*licht,p),stro*.85);
    k=mix(k,k*vec3(.86,.76,.56),.55+.3*baanv); float schuim=smoothstep(.035,.0,abs(wolk(vd*1.3+vq)-.5))*baanv*smoothstep(.45,.7,ruis(vd*2.3+4.)); k=mix(k,mist(C(176.,166.,138.)*licht*.8,p),schuim*.45*smoothstep(80.,20.,ver)); k=mix(k,mist(C(70.,58.,34.)*licht,p),baanv*.30*(1.-stro)); }
  gl_FragColor=af(k,p); }`], ['smoothstep(.5,3.,kr)*.36+min(land*.5,1.)*.30+smoothstep(.55,.75,wolk(be*.21+4.))*.25', 'smoothstep(.5,3.,kr)*.36+min(land*.5,1.)*.12']]),
};

export const lucht = {
  vertexShader: gewoon.lucht.vertexShader,
  // Aan de horizon alleen polder: lage bosjes, een rij knotwilgen en heel af en toe de toren van een dorp.
  fragmentShader: wissel(gewoon.lucht.fragmentShader, [
    ['r=h1(c*1.7); if(r<.16) h=max(h,(.25+r*3.6)*step(abs(fract(a*1.6)-.5),.18+r));', 'r=h1(c*1.7); if(r<.22) h=max(h,(.16+r*.9)*smoothstep(.5,.2,abs(fract(a*1.6)-.5)));'],
    ['floor(a/9.)*3.3', 'floor(a/23.)*3.3'], ['abs(fract(a/9.)-.2-.6*s)*9.', 'abs(fract(a/23.)-.2-.6*s)*23.'], ['(.95+.5*s)*(1.-smoothstep(0.,.16,sa))*step(s,.6)', '(.62+.4*s)*(1.-smoothstep(0.,.11,sa))*step(s,.5)'],
    ['C(120.,96.,62.)', 'C(104.,104.,66.)'],
  ]),
};
