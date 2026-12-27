// Dezelfde bomen als in Gouda, maar hier kunnen ze ook hoger staan dan de straat (VOET in stad/tuin.ts). De hoge kruin van soort -1 komt hier niet voor.
import * as gouds from '../../../beeld/shaders/groen';
import { VOET } from '../../stad/tuin';
import { vervang } from '../../vervang';

const hoger = (s: string) => vervang(vervang(vervang(s, ' if(aBoom.w<-.5) stam+=4.2;', '').replaceAll('aBoom.w', 'sw'), 'void main(){ float z=h(', `void main(){ float tr=floor(aBoom.w*.1+.01), sw=aBoom.w-tr*10., voet=${VOET.map((v, i) => (i < VOET.length - 1 ? `tr<${i}.5?${v.toFixed(2)}:` : v.toFixed(2))).join('')}; float z=h(`), 'vec3(aBoom.x,0.,-aBoom.y);', 'vec3(aBoom.x,voet,-aBoom.y);');

export const { uitTak } = gouds;
export const boom = { vertexShader: hoger(gouds.boom.vertexShader), fragmentShader: gouds.boom.fragmentShader };
export const boomSchaduw = { vertexShader: hoger(gouds.boomSchaduw.vertexShader), fragmentShader: gouds.boomSchaduw.fragmentShader };
export const boomVormVertex = hoger(gouds.boomVormVertex);
