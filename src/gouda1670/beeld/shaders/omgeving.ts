// De grond, het water en de verte van 1670. Zelfde opbouw als in 1450, maar de straten langs het water zijn nu bestraat, rond de Waag liggen splinternieuwe klinkers, de Markt is verder zand, en het is mei: nergens gevallen blad, wel bloemen in het gras.
import * as toen from '../../../beeld/shaders/omgeving';
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';
import { HAVENAS, SLUIS, SP } from '../../stad/sluis';
export const { STER, kaartGrootte, lucht } = toen;

/** De klinkers van nu, maar uit een andere laag van de bouwstoffen: op hun oude plek ligt in de tijdreizen aarde. */
const van = gedeeld.indexOf('vec3 klinker('), klinker = gedeeld.slice(van, gedeeld.indexOf('\n\n', van)).replace('klinker(', 'steentjes(').replace('STOFMAAT[6]', 'STOFMAAT[11]').replace('vec3(u,6.)', 'vec3(u,11.)');
const g = toen.grond.fragmentShader, blad = g.indexOf('  // gevallen blad onder de bomen'), einde = g.indexOf('\n', g.indexOf('vec2 waai=', blad)) + 1;
const zonderBlad = g.slice(0, blad) + /* glsl */ `  // mei: paardenbloemen, boterbloemen en madeliefjes
  if(groen>.3){ float veld=smoothstep(.44,.64,wolk(e*.05+31.))*(.35+.65*smoothstep(.40,.62,wolk(e*.31+3.))); if(px<.16){ vec2 bl=e/.34, bi=floor(bl), bf=fract(bl)-.5; float br=h2(bi+31.), bd=length(bf+vec2(h2(bi+3.)-.5,h2(bi+7.)-.5)*.6); b=mix(b,mix(C(232.,196.,44.),C(236.,234.,220.),step(.5,fract(br*53.)))*(.7+.5*wf),smoothstep(.15,.08,bd)*step(br,.34*veld)*groen*smoothstep(.16,.05,px)); } b=mix(b,C(176.,168.,70.),veld*.16*groen*smoothstep(.05,.2,px)); }
` + g.slice(einde);
export const grond = {
  vertexShader: toen.grond.vertexShader,
  fragmentShader: wissel(zonderBlad, [
    ['// veldkeien: rondachtige stenen', `${klinker}\n// veldkeien: rondachtige stenen`],
    ['smoothstep(430.,330.,distance(e,vec2(110.,-250.)))', 'smoothstep(500.,430.,distance(e,vec2(-30.,-40.)))'],
    ['float prut=smoothstep(.20,.47,', 'float markt=smoothstep(88.,60.,distance(e*vec2(1.,.92),vec2(46.,10.)))*(1.-buiten), prut=(1.-.72*markt)*smoothstep(.27,.60,'],
    ['mix(C(140.,116.,88.),C(108.,87.,67.),rijdt*.7+.35*smoothstep(.35,.65,w))', 'mix(mix(C(146.,124.,96.),C(146.,124.,97.),markt),mix(C(116.,95.,74.),C(122.,101.,78.),markt),rijdt*.7+.35*smoothstep(.35,.65,w))'],
    ['(.62+.38*smoothstep(110.,40.,distance(e,vec2(30.,5.))))', '(.28+.2*smoothstep(30.,12.,distance(e,vec2(70.,92.))))'],
    ['if(kei>.01){ vec4 s=keien(e*4.2);', /* glsl */ `float nieuw=smoothstep(36.,34.5,distance(e,vec2(62.,92.))+(wolk(e*.6)-.5)*3.)*kei;
  if(nieuw>.01){ float hk, nr; vec2 gk; vec3 tk=steentjes(draai(vec2(e.x,-e.y),.31),hk,gk,nr)*mix(.84,1.16,nr); tk=mix(mix(C(152.,104.,76.),C(170.,142.,98.),step(.70,fract(nr*9.3)))*tk,C(170.,146.,108.),.06+.46*smoothstep(.56,.76,wolk(e*.42+8.))); b=mix(b,tk*(.90+.2*wf),nieuw); n=normalize(mix(n,normalize(vec3(gk.x*.5,1.,-gk.y*.5)),nieuw)); ho=mix(ho,hk,nieuw); vocht*=1.-nieuw*.7; } // nog niet vastgereden, met zand in de voegen
  kei*=1.-nieuw; if(kei>.01){ vec4 s=keien(e*4.2);`],
    ['wolk(e*.31+40.)*.6+ruis(e*1.9+12.)*.4+rijdt*.05)*vuil*(1.-veel*.5)', 'wolk(e*.31+40.)*.6+ruis(e*1.9+12.)*.4+rijdt*.05)*vuil*(1.-veel*.5)*(1.-.8*markt)'],
    ['mix(C(92.,110.,46.),C(142.,136.,68.),', 'mix(C(80.,110.,44.),C(128.,140.,62.),'], ['gras,.62)*vec3(1.02,.90,.74),stadG*.8)', 'gras,.80)*vec3(1.02,.96,.86),stadG*.6)'],
    ['droog=max(groen,kei*.6)', 'droog=max(groen,max(kei,nieuw)*.5)'], ['laag-.632+', 'laag-.612+'], // de nacht was nat
    // het water in de plassen is troebel: lucht en gevels spiegelen erin, maar niet feller dan ze zelf zijn
    ['spiegelbeeld(p+OP*.02,normalize(rp),12)*vec3(.80,.77,.70)', 'sp'], ['float drab=smoothstep(.42,.62,wolk(e*1.3+5.))*.55;', 'float drab=smoothstep(.36,.60,wolk(e*1.3+5.))*.62; vec3 sp=spiegelbeeld(p+OP*.02,normalize(rp),12); sp=mix(vec3(dot(sp,vec3(.3,.5,.2))),sp,.36)*vec3(.80,.755,.67);'],
    // botjes en scherven: kleiner en ronder dan in 1450, en minder wit
    ['if(sr<.13+.16*vl)', 'if(sr<.05+.13*vl)'], ['d=max(abs(sf.x)*(kort>.5?1.:2.6),abs(sf.y)*3.4)-.20*kort-.06', 'd=length(vec2(sf.x*(kort>.5?1.5:3.2),sf.y*4.4))-.17*kort-.05'], ['C(214.,202.,178.)', 'C(172.,156.,128.)'],
  ]),
};
const basis = wissel(toen.water.fragmentShader, [['C(88.,74.,44.)', 'C(70.,72.,50.)'], ['k=mix(k,mist(C(150.,126.,76.)*st*licht,p),stro*.85);', 'k=mix(k,mist(C(150.,132.,84.)*st*licht,p),stro*.45);'], ['k=mix(k,k*vec3(.86,.76,.56),.55+.3*baanv);', 'k=mix(k,k*vec3(.90,.86,.72),.40+.3*baanv);']]);
const g3 = (n: number) => n.toFixed(3), punt = ([x, y]: readonly [number, number]) => `vec2(${g3(x)},${g3(-y)})`, AS = [SP(SLUIS.half, 0), ...HAVENAS];
/** In welk water je bent: langs (x) en naast (y) de as van de Donkere Sluis, en of een punt bij de Haven hoort. Daar beweegt het water met het tij mee, dus daar tekent het stille water niets (src/gouda1670/beeld/getij.ts). */
const haven = /* glsl */ `
vec2 inSluis(vec3 p){ vec2 d=p.xz-${punt([SLUIS.x, SLUIS.y])}; return vec2(d.x*${g3(Math.cos(SLUIS.hoek))}-d.y*${g3(Math.sin(SLUIS.hoek))},d.x*${g3(Math.sin(SLUIS.hoek))}+d.y*${g3(Math.cos(SLUIS.hoek))}); }
float naarLijn(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return distance(p,a+d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
bool inHaven(vec3 p){ if(p.x<30.||p.z<140.) return false; vec2 s=inSluis(p); if(s.x<${g3(SLUIS.half)}) return s.x>${g3(-SLUIS.half)}&&abs(s.y)<2.75; vec2 q=p.xz; return ${AS.slice(1).map((b, i) => `naarLijn(q,${punt(AS[i])},${punt(b)})<12.5`).join('||')}; }
`;
const metHaven = (bron: string, wissels: [string, string][]) => wissel(bron, [['void main(){ vec3 p=vP', `${haven}void main(){ vec3 p=vP`], ...wissels]);
export const water = { vertexShader: toen.water.vertexShader, fragmentShader: metHaven(basis, [['void main(){ vec3 p=vP', 'void main(){ if(inHaven(vP)) discard; vec3 p=vP']]) };
/** Het water van de Haven. uHaven: het peil. uDeur: hoe ver de sluisdeuren dicht zijn. uStroom: hoe hard het stroomt, naar de Haven toe positief. */
export const getijwater = {
  vertexShader: /* glsl */ `attribute float aKant; uniform float uHaven, uDeur; varying vec3 vP; ${haven}
void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; float u=inSluis(p).x; p.y=mix(mix(-1.1,uHaven,smoothstep(-3.,8.,u)),mix(-1.1,uHaven,aKant),uDeur); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: metHaven(`uniform float uStroom;
${basis}`, [['  gl_FragColor=af(k,p); }', /* glsl */ `  // zolang de deuren open staan, stroomt het schuimend door het gewelf
  { vec2 s=inSluis(p); float kracht=abs(uStroom)*smoothstep(-6.,2.,s.x)*smoothstep(26.,7.,s.x)*smoothstep(1.,0.,abs(s.y)-2.4-max(0.,s.x-8.)*.22);
    if(kracht>.01){ float r=sign(uStroom), loopt=uTijd*r, slinger=(ruis(vec2(s.x*.5-loopt*1.2,s.y*.8))-.5)*1.1, v=s.y+slinger*.5, m=wolk(vec2(s.x*.34-loopt*1.3,v*1.7))*.5+ruis(vec2(s.x*1.1-loopt*3.,v*6.5))*.3+ruis(vec2(s.x*4.2-loopt*7.,v*17.))*.2, rand=smoothstep(1.1,2.3,abs(s.y))*smoothstep(9.,6.,s.x)*.10, schuimt=smoothstep(.53,.74,m+rand+kracht*.07)*kracht; k=mix(k,k*.82+C(150.,144.,120.)*licht*.10,kracht*.6); k=mix(k,mist(C(196.,190.,168.)*licht,p),schuimt*.66); } }
  gl_FragColor=af(k,p); }`]]),
};
