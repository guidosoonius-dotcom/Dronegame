// De grond van Delft: klinkers in de binnenstad, asfalt en rode fietspaden langs het kanaal, tegels, gras, en de banen natuursteen op de Markt. Water en lucht zijn dezelfde als in Gouda.
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { lucht as hemel } from '../../../beeld/shaders/omgeving';
import { vervang } from '../../../amstelveen/vervang';
import { FIJN } from '../../../kaart';
import { BANEN_MARKT as B, MARKTVLAK as M, ROOS } from '../../stad/plattegrond';
export { kaartGrootte, water } from '../../../beeld/shaders/omgeving';

/** Vanaf de toren kijk je over de rand van de kaart heen: daar lost het land op in de nevel. */
export const lucht = { ...hemel, fragmentShader: vervang(hemel.fragmentShader, '-.25*smoothstep(.0,-1.6,t)', '+.22*smoothstep(.0,-1.6,t)') };

const g = (v: number) => v.toFixed(3);

export const grond = {
  vertexShader: /* glsl */ `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP;
vec2 draai(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x+s*p.y,c*p.y-s*p.x); }
/** De kaart heeft vakjes van veertig centimeter. Dichtbij lees je er zestien tegelijk, met vloeiende gewichten: zo worden de stoepranden recht in plaats van golvend. */
vec3 grondOp(vec2 k){ vec2 u=k*${FIJN.grond}.-.5, i=floor(u), f=u-i, g=1.-f, w0=g*g*g/6., w1=(4.-6.*f*f+3.*f*f*f)/6., w3=f*f*f/6., s0=w0+w1, s1=1.-s0, a=(i-.5+w1/s0)/${FIJN.grond}., b=(i+1.5+w3/s1)/${FIJN.grond}.;
  return s0.y*(s0.x*textureLod(uGrond,a,0.).rgb+s1.x*textureLod(uGrond,vec2(b.x,a.y),0.).rgb)+s1.y*(s0.x*textureLod(uGrond,vec2(a.x,b.y),0.).rgb+s1.x*textureLod(uGrond,b,0.).rgb); }
void main(){ vec3 p=vP; vec2 k=kaart(p), e=vec2(p.x,-p.z); vec2 bk=abs(k-.5); float buiten=smoothstep(.497,.503,max(bk.x,bk.y)), px=fwidth(e.x)+fwidth(e.y); vec3 m=texture(uGrond,k).rgb; if(px<.2) m=mix(grondOp(k),m,smoothstep(.08,.2,px));
  if(buiten>0.) m=mix(m,vec3(0.,smoothstep(.36,.50,wolk(e*.055)),1.),buiten); // buiten de kaart: tuinen en straten door elkaar
  if(m.r>.5) discard;
  vec3 naar=p-uCam, OP=vec3(0.,1.,0.); float ver=length(naar); vec3 V=naar/ver; float dicht=smoothstep(.16,.03,px), w=wolk(e*.09), wf=wolk(e*.7);
  float weg=smoothstep(.42,.58,m.b), groen=smoothstep(.45,.6,m.g), naad=abs(m.b-.5), rand=smoothstep(.10,.03,naad)*(1.-groen), klink=smoothstep(.90,.82,m.b)*weg, asf=weg*(1.-klink), fiets=smoothstep(.066,.084,m.r)*step(m.r,.2)*(1.-groen)*(1.-weg);
  float stoepk=smoothstep(.022,.040,m.r)*step(m.r,.2)*(1.-groen)*(1.-weg)*(1.-fiets); vec2 mk=mat2(${g(M.c)},${g(-M.s)},${g(M.s)},${g(M.c)})*(e-vec2(${g(M.x)},${g(M.y)})), mr=abs(mk)-vec2(${g(M.lang)},${g(M.breed)}); float markt=smoothstep(.3,-.3,max(mr.x,mr.y))*(1.-groen); // mk: langs de Markt en dwars erop
  float ho=.5, nr=.5; vec2 go=vec2(0.); vec3 tx=vec3(1.), b; float korrel=ruis(e*19.)*.6+ruis(e*41.)*.4, fijn=smoothstep(.12,.03,px);
  if(groen>.5){ tx=stof(vec2(e.x,-e.y),7,ho,go); float maai=step(.5,fract((e.x*.55+e.y*.83)/3.1))-.5; b=mix(C(88.,108.,44.),C(126.,126.,60.),smoothstep(.35,.7,wf*.6+w*.4))*tx*(.80+.4*w)*(1.+.07*maai*smoothstep(.52,.44,w));
    b=mix(b,b*vec3(.62,.82,.60),smoothstep(.50,.64,wolk(e*.21+13.))*.55); // klaver, donkerder dan het gras
    if(px<.05){ vec2 bc=e/.21, bi=floor(bc); float bh=h2(bi), bm=smoothstep(.50,.62,wolk(e*.12+21.)); vec2 bo=fract(bc)-.5-(vec2(fract(bh*17.),fract(bh*41.))-.5)*.7; float bd=length(bo)*.21; b=mix(b,mix(C(250.,250.,244.),C(246.,206.,40.),step(bd,.008)+step(.9,fract(bh*7.))),smoothstep(.026,.020,bd)*step(1.-.34*bm,bh)*smoothstep(.05,.018,px)); } } // madeliefjes, en een enkele paardenbloem
  else if(klink>.5||stoepk>.5||markt>.5){ // klinkers in keperverband, op de stoep een halve slag gedraaid en iets grijzer
    float dr=klink>.5?0.:.7853982; vec2 ed=draai(e,dr); tx=klinker(vec2(ed.x,-ed.y),ho,go,nr); go=draai(go,-dr); tx=mix(vec3(dot(tx,vec3(.3,.5,.2))),tx,.72)*mix(1.,.80+.40*h1(nr*57.),dicht); b=mix(C(156.,136.,120.),C(146.,110.,94.),klink)*(.80+.40*w)*(.88+.24*wf)*tx;
    if(markt>.01){ // op de Markt liggen banen van lichte steen dwars op de lengte, en vooraan een ronde steen met een roos
      float baan=smoothstep(${g(B.breed / 2)}+px,${g(B.breed / 2)}-px,abs(mod(mk.x-(${g(B.eerste)}),${g(B.stap)})-${g(B.stap / 2)})), hb; vec2 gb; vec3 tb=stof(vec2(mk.x,-mk.y)*.9,2,hb,gb); vec2 tc=vec2(mk.x/.975,mk.y/.62+.5*floor(mk.x/.975)); tc=abs(fract(tc)-.5); float vb=smoothstep(.485-px,.497+px,max(tc.x,tc.y))*smoothstep(.12,.03,px);
      b=mix(b,C(158.,140.,120.)*(.84+.32*w)*(.9+.2*wf)*tx,markt*.8); b=mix(b,C(182.,174.,160.)*(.84+.3*w)*(.9+.2*wf)*mix(vec3(1.),tb,.55)*(1.-.4*vb),baan*markt); go=mix(go,gb*.35,baan*markt);
      vec2 z=e-vec2(${g(ROOS.x)},${g(ROOS.y)}); float rr=length(z); if(rr<3.2){ float hk=atan(z.y,z.x)+${g(ROOS.draai)}, a8=mod(hk,.7853982)-.3926991, a4=mod(hk+.3926991,1.5707963)-.7853982, r0=${g(ROOS.straal)}, kort=rr*cos(a8)+rr*abs(sin(a8))*2.6, lang=rr*cos(a4)+rr*abs(sin(a4))*4.2; b=mix(b,C(196.,188.,172.)*(.9+.2*wf),smoothstep(r0+px,r0-px,rr)); b=mix(b,C(98.,116.,142.)*(.9+.2*wf),smoothstep(r0*.62+px,r0*.62-px,kort)); b=mix(b,C(58.,76.,110.)*(.9+.2*wf),smoothstep(r0*.94+px,r0*.94-px,lang)); b=mix(b,C(92.,92.,96.),smoothstep(.13+px,.13-px*.5,abs(rr-r0))); go*=.4; } } }
  else if(weg>.5||fiets>.5){ // asfalt met korrel, lapwerk en een wielspoor dat blinkt; het fietspad is rood
    ho=korrel; float lap=smoothstep(.515,.525,wolk(floor(e*.18)*3.7)), scheur=smoothstep(.016,.004,abs(ruis(e*.42+3.)-.5))*smoothstep(.45,.65,wolk(e*.05+9.))*fijn; b=mix(C(88.,89.,93.),C(108.,107.,107.),w)*(.84+.30*wf)*mix(1.,.50+korrel,fijn*.6); b*=1.-.08*lap; b*=1.-.45*scheur; b=mix(b,C(134.,84.,72.)*(.78+.30*w)*(.86+.2*wf)*mix(1.,.62+.76*korrel,fijn*.5),fiets); go=(vec2(ruis(e*31.),ruis(e*31.+7.))-.5)*.5*fijn; }
  else { // stoeptegels van dertig bij dertig, in halfsteensverband
    vec2 c=e/.3; c.x+=.5*floor(mod(c.y,2.)); vec2 f=abs(fract(c)-.5); float vg=smoothstep(.47-px,.49+px,max(f.x,f.y))*smoothstep(.09,.02,px), tg=h2(floor(c)); tx=stof(vec2(e.x,-e.y),2,ho,go); go*=.35; ho=1.-vg; b=C(150.,146.,138.)*(.82+.28*w)*(.90+.2*wf)*mix(1.,.86+.28*tg,smoothstep(.12,.03,px))*mix(vec3(1.),tx,.5)*(1.-.45*vg); b=mix(b,b*vec3(.66,.80,.44),vg*smoothstep(.5,.7,wolk(e*.31+5.))*.9); }
  b=mix(b,C(170.,167.,160.)*(.8+.35*wf),rand*.85*(1.-markt)); vec3 n=normalize(vec3(go.x,1.15,-go.y)); n=normalize(mix(n,OP,rand*.7));
  float laag=wolk(e*.15+2.)*.78+ruis(e*1.1+7.)*.22, droog=max(groen,uSneeuw), vocht=smoothstep(.46,.74,laag)*(1.-droog), plas=smoothstep(0.,.05,laag-.69-.07*asf+(ruis(e*3.1)-.5)*.07+(.55-ho)*.10*dicht)*(1.-droog)*(1.-rand)*smoothstep(.55,.18,px);
  b*=1.-.38*vocht*(1.-plas*.4); n=normalize(mix(n,OP,plas));
  float kr=texture(uKaart,regio(p+vec3(ruis(e*.9)-.5,0.,ruis(e*.9+9.)-.5)*3.4)).g, onder=smoothstep(.5,3.,kr), veel=onder*.60+smoothstep(.32,.10,naad)*.16*(1.-groen)+smoothstep(.52,.78,wolk(e*.19+11.))*.34*(1.-asf), aan=smoothstep(0.,.14,veel*(1.-asf*.45)-ruis(e*4.7)*.42-ruis(e*1.3+3.)*.40)*(1.-uSneeuw);
  vec4 bl=vec4(0.); if(aan>.01){ bl=texture(uStof,vec3(draai(e,.6)/1.7,10.)); if(onder>.3){ vec4 b2=texture(uStof,vec3(draai(e,2.3)/1.45+.37,10.)); bl=mix(bl,b2,smoothstep(.4,.6,b2.a)*(1.-smoothstep(.4,.6,bl.a))); } }
  float blad=smoothstep(.40,.60,bl.a)*aan; b*=1.-.35*smoothstep(.05,.45,bl.a)*aan*(1.-blad); b=mix(b,uitFoto(bl.rgb)*(.95+.4*h2(floor(e*3.))),blad); n=normalize(mix(n,normalize(vec3(ruis(e*11.)-.5,1.6,ruis(e*11.+5.)-.5)),blad*.8)); plas*=1.-blad; vocht*=1.-blad*.8;
  float glim=0.; if(uSneeuw>.5){ // sneeuw: dik op het gras, op de rijbaan geveegd tot twee sporen, platgelopen op de stoep
    float hs; vec2 gs; vec3 sx=stof(vec2(e.x,-e.y),9,hs,gs)*.8; vec2 ew=e+(vec2(ruis(e*.8+3.),ruis(e*.8+17.))-.5)*2.6; float berm=1.-smoothstep(.0,.42,abs(m.b-.62)), loop=smoothstep(.40,.68,wolk(ew*.24+4.)*.68+wolk(ew*.9)*.32), pad=uEffen>.5?0.:(1.-groen)*max(asf*mix(1.02,.62,berm)*(.80+.3*wolk(ew*.10)),(1.-asf)*mix(.5,.95,min(fiets+klink+markt,1.))*loop), dek=smoothstep(-.10,.42,1.08-pad*1.16-(ho-.55)*mix(1.6,.5,asf)*pad*dicht);
    b=mix(b*.55,mix(C(240.,244.,252.),C(198.,202.,212.),pad)*mix(vec3(1.),sx,.85),dek); n=normalize(mix(n,normalize(vec3(gs.x*.8,1.,-gs.y*.8)),dek)); glim=dek*(1.-uEffen); vocht=(1.-dek)*(1.-groen); }
  b*=1.-.35*buiten*groen*smoothstep(.35,.6,wolk(e*.045+9.)); vec3 v=mix(volume(p+vec3(0.,1.,0.)),vec3(.66,.16,.07),buiten); float zon=zonlicht(p,vec3(0.),.06), open=clamp(v.x*1.5-.15,0.,1.); vec3 L=b*schijn(n,p,v,zon);
  float f=pow(1.-max(-V.y,0.),5.); vec3 rf=reflect(V,normalize(mix(OP,n,.55))), h=normalize(uZon-V); rf.y=abs(rf.y);
  L+=uZonK*zon*(1.-uSneeuw)*(1.-groen*.8)*(pow(max(dot(n,h),0.),46.)*mix(mix(.10,.05,asf),.55,vocht)*(.25+f)*(1.-plas)); L+=hemelBasis(rf)*f*mix(mix(.10,.16,asf),.42,vocht)*open*(1.-uSneeuw*.8*glim)*(1.-groen*.7)*(1.-plas);
  if(gLamp.w>.0005){ float g=max(dot(rf,gLamp.xyz),0.); L+=uLampK*gLamp.w*(pow(g,14.)*.10+pow(g,70.)*.9)*(.03+.97*f)*mix(.35,2.6,vocht)*(1.-groen)*(1.-plas)*(1.-glim*.9); }
  if(plas>.02){ vec2 rl=vec2(ruis(e*3.+uTijd*.5)-.5,ruis(e*3.-uTijd*.4+9.)-.5)*.014; vec3 rp=reflect(V,normalize(vec3(rl.x,1.,rl.y))); rp.y=abs(rp.y)+.004; float fp=.04+.96*pow(1.-max(-V.y,0.),4.); L=mix(L,inRuit(p+OP*.02,normalize(rp),1.),min(fp*1.25,1.)*plas); L+=uZonK*zon*pow(max(dot(rp,uZon),0.),900.)*9.*plas; }
  if(glim>.3){ vec2 c=floor(e*70.); float s=h2(c+floor(V.xz*26.)); L+=vec3(1.1,1.1,1.25)*step(.9965,s)*smoothstep(12.,3.,ver)*(uHemel*.9+uZonK*zon*2.); }
  gl_FragColor=af(mist(L,p),p); }`,
};
