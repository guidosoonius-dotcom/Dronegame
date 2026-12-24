// Dezelfde bomen als in Gouda, maar hier kunnen ze ook hoger staan dan de straat (VOET in stad/tuin.ts). Hun blad zit losser: je ziet de lucht en de takken erdoorheen (tools/amstelveen/groen.py).
import * as gouds from '../../../beeld/shaders/groen';
import { VOET } from '../../stad/tuin';
import { vervang } from '../../vervang';

const hoger = (s: string) => vervang(vervang(s.replaceAll('aBoom.w', 'sw'), 'void main(){ float z=h(', `void main(){ float tr=floor(aBoom.w*.1+.01), sw=aBoom.w-tr*10., voet=${VOET.map((v, i) => (i < VOET.length - 1 ? `tr<${i}.5?${v.toFixed(2)}:` : v.toFixed(2))).join('')}; float z=h(`), 'vec3(aBoom.x,0.,-aBoom.y);', 'vec3(aBoom.x,voet,-aBoom.y);');
const losser = (s: string) => vervang(s, ':pow(deel,-.40)', ':1.16*pow(deel,-.42)'); // een losse tak vult minder, dus hij mag groter zijn
export const uitTak = vervang(gouds.uitTak, 'mix(.22,.75,uSneeuw)', 'mix(.36,.75,uSneeuw)');

const blad = [
  ['?vec3(1.18,1.12,.95):k<.66?vec3(1.12,.80,.62):k<.76?vec3(1.02,.62,.40):vec3(.80,1.06,1.05)', '?mix(vec3(1.10,1.16,1.),vec3(.62,1.06,1.3),eigen*eigen*.8):k<.60?vec3(1.12,.78,.60):k<.68?vec3(1.02,.50,.40):k<.84?mix(vec3(.34,.86,1.5),vec3(.86,1.10,1.1),eigen*eigen):vec3(.30,.70,1.25)'], // goud, oranje, rood, en wat nog groen is of net verkleurt
  ['diep=mix(.30,1.,vDiep)', 'diep=mix(.46,1.,vDiep)'], ['mix(.55,1.,vDiep)+omgeving(n)*v.x*diep*(.9+.1*n.y)', 'mix(.62,1.,vDiep)+omgeving(n)*(v.x*1.12+.05)*diep*(.9+.1*n.y)'],
  ['(.14+.85*tegen*tegen*tegen)', '(.20+1.15*tegen*tegen*tegen)'], ['n=normalize(rond*.62+vlak*.5+(g.rgb-.5).gbr*.35)', 'n=normalize(rond*.86+vlak*.20+(g.rgb-vec3(.62,.44,.16)).gbr*.7)'], // zacht en rond als geheel, met licht en donker per blaadje in plaats van per tak
].reduce((s, [oud, nieuw]) => vervang(s, oud, nieuw), gouds.boom.fragmentShader.replace(gouds.uitTak, uitTak));

export const boom = { vertexShader: losser(hoger(gouds.boom.vertexShader)), fragmentShader: blad };
export const boomSchaduw = { vertexShader: losser(hoger(gouds.boomSchaduw.vertexShader)), fragmentShader: gouds.boomSchaduw.fragmentShader.replace(gouds.uitTak, uitTak) };
export const boomVormVertex = hoger(gouds.boomVormVertex);
