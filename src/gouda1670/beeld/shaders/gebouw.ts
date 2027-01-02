// De kant van het water in 1670. In de stad staat een gemetselde kade: geen twee stukken gelijk, want elke eigenaar onderhield zijn eigen stuk (Bronnenboek 1670, 'Kades'). Langs de Haven komt het tij, dus daar is de muur dieper en groen tot aan de vloedlijn. Hout en zachte oevers zijn nog als in 1450.
import { gebouw as toen } from '../../../beeld/shaders/gebouw';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';

/** Zo hoog staat het water in de stad, en zo hoog komt het bij vloed in de Haven. */
const PEIL = '-1.10', VLOED = '-.20';
/** Het nummer van een stuk muur niet mengen tussen de hoeken: een afrondfout wordt anders een vlek van losse spikkels. */
const VAST: [string, string] = ['varying vec2 vS;', 'flat varying vec2 vS;'];
const bron = wissel(toen.fragmentShader, [VAST,
  ['nat=smoothstep(-.10,-.55,', 'nat=smoothstep(-.78,-1.02,'], ['smoothstep(-.02,-.34,p.y', 'smoothstep(-.80,-1.0,p.y'], ['hemelBasis(r)*(vS.y<.5?', 'hemelBasis(r)*(vS.y<.5||vS.y>1.5?'], ['smoothstep(-.50,-.05,p.y', 'smoothstep(-1.0,-.45,p.y'],
  ['float x=vM.x;\n  if(vS.y<.5){', /* glsl */ `float x=dot(p,t); bool haven=vS.y>3.5;
  if(vS.y<.5||haven||(vS.y>1.5&&vS.y<2.5)){ // 0 kade, 2 voet van de stadsmuur, 4 kade in de Haven
    float lijn=haven?${VLOED}:${PEIL}, lot=h1(vS.x*1.7+.3), oud=wolk(vec2(x*.21,3.)+p.xz*.03); vec3 tx=stofRij(vec2(x+lot*3.,-p.y),1,sh,sg);
    b=mix(C(146.,104.,82.),C(112.,80.,66.),lot*.7+.4*oud); b=mix(b,C(158.,138.,104.),step(.84,h1(vS.x*3.1))*.75)*tx*(.70+.55*wolk(vec2(x*.8,p.y*1.4)));
    b=mix(b,C(196.,186.,164.)*(.6+.5*sh),smoothstep(.60,.78,wolk(vec2(x*.55+9.,p.y*1.1)))*.34); // kalk die uit de voegen loopt
    float rol=smoothstep(-.155,-.14,p.y)*step(vS.y,1.5)+smoothstep(-.155,-.14,p.y)*float(haven); b=mix(b,C(146.,96.,74.)*(.62+.5*h1(floor(x/.07)))*(1.-.5*smoothstep(.36,.5,abs(fract(x/.07)-.5))*smoothstep(.06,.015,fwidth(x))),rol); // bovenop liggen stenen op hun kant
    float gat=smoothstep(.70,.76,wolk(vec2(x*.7+lot*9.,p.y*.9)+21.)); b=mix(b,C(74.,58.,46.)*(.5+.8*sh),gat*.7); // waar stenen ontbreken
    float ruw=(wolk(vec2(x*1.3,2.))-.5)*.30; nat=smoothstep(lijn+.16,lijn-.10,p.y+ruw); float slijm=smoothstep(lijn+.05,lijn-.35,p.y+ruw*1.3);
    b=mix(b,b*vec3(.40,.38,.32),nat); b=mix(b,C(60.,64.,36.)*(.45+.9*sh),slijm*(.30+.45*smoothstep(.35,.6,wolk(vec2(x*1.9,p.y*2.6))))); if(haven) b=mix(b,C(88.,74.,54.)*(.55+.6*sh),smoothstep(-1.75,-2.35,p.y+ruw*.8)*.85); // slib dat bij eb droogvalt
    float plant=smoothstep(.69,.74,wolk(vec2(x*1.7+lot*5.,p.y*2.3)+40.))*smoothstep(lijn,lijn+.4,p.y); b=mix(b,C(92.,112.,48.)*(.5+.8*ruis(vec2(x*31.,p.y*29.))),plant*.85);
    n=normalize(n+t*(sg.x*.9)*(1.-.6*slijm)+vec3(0.,sg.y*.6,0.)); }
  else if(vS.y>2.5){`],
]);
export const gebouw = { vertexShader: wissel(toen.vertexShader, [VAST]), fragmentShader: bron };
