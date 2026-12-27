// De grond van Waddinxveen: die van Delft, met daarbij halfverharde paden en het spoor, slootkanten en hellingen, en de grote tegels van het Gouweplein. Water en lucht zijn dezelfde als in Gouda.
import { grond as delfts } from '../../../delft/beeld/shaders/omgeving';
import { vervang } from '../../../amstelveen/vervang';
import { FIJN } from '../../../kaart';
import { PLEINVLAK as M } from '../../stad/plattegrond';
export { lucht } from '../../../delft/beeld/shaders/omgeving';
import { water as gouds } from '../../../beeld/shaders/omgeving';
export { kaartGrootte } from '../../../beeld/shaders/omgeving';

const g = (v: number) => v.toFixed(3);
let f = delfts.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); }, tussen = (van: string, tot: string, nieuw: string) => { const i = f.indexOf(van), j = f.indexOf(tot, i); if (i < 0 || j < 0) throw new Error(`shader: ${van}`); f = f.slice(0, i) + nieuw + f.slice(j); };
zet('varying vec3 vP;', 'varying vec3 vP, vHel; flat varying float vSoort;'); // 0 de vlakke straat, 1 een helling, 2 een slootkant; vHel is de stand van de grond in de kuil achter het Gouweplein (stad/uitpakken.ts)
zet('if(m.r>.5) discard;', 'if(vSoort>1.5||(vSoort>.5&&m.r>.3)) m=vec3(0.,1.,0.); if(m.r>.5) discard;');
zet('OP=vec3(0.,1.,0.); float ver', 'OP=vec3(0.,1.,0.); if(vSoort>.5){ OP=vHel.y>.5?normalize(vHel):normalize(cross(dFdx(p),dFdy(p))); OP*=sign(OP.y); } float ver');
// grind staat met de rijweg in blauw; het vakje onder je voeten zegt of het er echt ligt, anders kreeg elke straat een randje grind
zet('fiets=smoothstep(.066,.084,m.r)*step(m.r,.2)*(1.-groen)*(1.-weg);', `fiets=smoothstep(.066,.084,m.r)*step(m.r,.2)*(1.-groen)*(1.-weg), grof=smoothstep(.20,.27,m.b)*step(abs(texelFetch(uGrond,ivec2(k*${FIJN.grond}.),0).b-.35),.07)*(1.-groen)*(1.-weg);`);
tussen('vec2 mk=mat2(', 'float ho=.5', `vec2 mk=e-vec2(${g(M.x)},${g(M.y)}), mr=abs(mk)-vec2(${g(M.lang)},${g(M.breed)}); float markt=smoothstep(.3,-.3,max(mr.x,mr.y))*(1.-groen); // mk: van west naar oost en van zuid naar noord over het plein\n  `);
// het plein: grote tegels in grijs en paarsbruin door elkaar, met gebogen banen van donkere steen
tussen('float baan=smoothstep(', 'else if(weg>.5||fiets>.5)', `vec2 tc=vec2(mk.x/.6,mk.y/.4+.0); tc.x+=.5*floor(mod(tc.y,2.)); vec2 tf=abs(fract(tc)-.5); float vt=smoothstep(.47-px,.492+px,max(tf.x,tf.y))*smoothstep(.12,.03,px), tw=h2(floor(tc)), ht; vec2 gt; vec3 tt=stof(vec2(mk.x,-mk.y)*.8,2,ht,gt);
      float br=length(mk-vec2(6.,-46.)), baan=smoothstep(.34+px,.34-px,abs(mod(br,5.6)-2.8)); vec3 tk=mix(C(136.,130.,126.),mix(C(112.,102.,100.),C(162.,156.,148.),step(.62,tw)),smoothstep(.25,.35,tw)); tk=mix(mix(C(138.,130.,126.),tk,smoothstep(.16,.05,px)),C(84.,78.,78.),baan*.8);
      b=mix(b,tk*(.84+.32*w)*(.9+.2*wf)*mix(vec3(1.),tt,.5)*(1.-.42*vt),markt); go=mix(go,gt*.35,markt); ho=mix(ho,1.-vt,markt); }
    // de Oranjelaan heeft lichte klinkers en het stuk voor de school grijze; de kaart zegt waar
    vec2 ol=abs(e-vec2(95.,377.)); if(klink>.5&&ol.x<51.&&ol.y<29.){ float vak=texelFetch(uGrond,ivec2(k*${FIJN.grond}.),0).b, geel=smoothstep(.675,.655,m.b)*step(abs(vak-.647),.016), grijs=smoothstep(.622,.602,m.b)*step(abs(vak-.588),.016), hs=dot(b,vec3(.3,.5,.2)); b=mix(b,mix(b,vec3(hs),.70)*vec3(2.35,2.02,1.62),geel); b=mix(b,vec3(hs)*vec3(1.92,1.90,1.86),grijs); }
    // de lage kant van het Gouweplein en de weg erlangs: grijze klinkers, met om de vijftien meter een roodbruine baan van vijf meter breed, precies zoals van boven te zien is; voor de garage liggen twee rode rijlopers
    if(klink>.5&&e.x>-478.&&e.x<-300.&&e.y>-308.&&e.y<(e.x<-455.?-90.:-214.)){ float u=abs(mod(e.x+358.875+.0345*(e.y+250.),14.95)-7.475), rood=smoothstep(2.5+px,2.5-px,u)*step(-446.,e.x)*step(e.x,-316.), l=abs(e.x+445.); if(l<4.5&&e.y>-267.) rood=step(.4,l)*step(l,3.3)*step(-266.4,e.y); b=mix(vec3(dot(b,vec3(.3,.5,.2)))*vec3(1.84,1.77,1.68),b*vec3(.90,.84,.88),rood); } }
  `);
zet('laag-.69-.07*asf+', 'laag-.72-.07*asf-.02*markt+'); zet('(.55-ho)*.10*dicht', '(.55-ho)*.05*dicht'); zet('inRuit(p+OP*.02,normalize(rp),1.),min(fp*1.25,1.)*plas)', 'inRuit(p+OP*.02,normalize(rp),1.)*.62,min(fp,.75)*plas)'); // kleine, doffe plassen
zet('veel=onder*.60+', 'veel=onder*.60*(1.-.76*smoothstep(32.,24.,length(e-vec2(113.,388.))))+'); // langs de Oranjelaan wordt het blad geveegd
zet('else { // stoeptegels', `else if(grof>.5){ // grind en puin
    float st=ruis(e*7.)*.5+ruis(e*17.)*.5; b=mix(C(142.,130.,110.),C(172.,162.,142.),wf*.6+w*.4)*(.70+.62*mix(.5,st,fijn))*(.92+.16*korrel); b=mix(b,C(112.,118.,72.),smoothstep(.56,.72,wolk(e*.33+17.))*.6); go=(vec2(ruis(e*17.),ruis(e*17.+7.))-.5)*.9*fijn; ho=st; }
  else { // stoeptegels`);
/** De spiegel tekent water tot 150 m ver. De Gouwe is zo breed dat je veel verder kijkt: daar gaat het over in het gerekende spiegelbeeld. */
export const water = {
  vertexShader: gouds.vertexShader,
  fragmentShader: vervang(vervang(gouds.fragmentShader, 'vec3 beeld; if(uSpiegelAan>.5){', 'vec3 beeld=vec3(0.); float einder=uSpiegelAan>.5?smoothstep(112.,146.,ver):1.; if(einder<1.){'),
    'else { beeld=spiegelbeeld(p,r,24); beeld+=uZonK*zon*pow(max(dot(r,uZon),0.),420.)*5.; }', 'if(einder>0.){ vec3 gerekend=spiegelbeeld(p,r,24)+uZonK*zon*pow(max(dot(r,uZon),0.),420.)*5.; beeld=mix(beeld,gerekend,einder); }'),
};

export const grond = {
  vertexShader: /* glsl */ `attribute vec2 aPand; varying vec3 vP, vHel; flat varying float vSoort; void main(){ vSoort=aPand.x; vHel=aPand.y>.5?vec3(-(floor(aPand.y-1.)/64.-2.),1.,fract(aPand.y)*-4.+2.):vec3(0.); vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: f,
};
