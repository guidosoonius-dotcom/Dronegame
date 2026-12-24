// Dezelfde bomen als in Gouda, maar hier kunnen ze ook hoger staan dan de straat (VOET in stad/tuin.ts).
import * as gouds from '../../../beeld/shaders/groen';
import { VOET } from '../../stad/tuin';
import { vervang } from '../../vervang';

const hoger = (s: string) => vervang(vervang(s.replaceAll('aBoom.w', 'sw'), 'void main(){ float z=h(', `void main(){ float tr=floor(aBoom.w*.1+.01), sw=aBoom.w-tr*10., voet=${VOET.map((v, i) => (i < VOET.length - 1 ? `tr<${i}.5?${v.toFixed(2)}:` : v.toFixed(2))).join('')}; float z=h(`), 'vec3(aBoom.x,0.,-aBoom.y);', 'vec3(aBoom.x,voet,-aBoom.y);');
export const uitTak = gouds.uitTak;
export const boom = { ...gouds.boom, vertexShader: hoger(gouds.boom.vertexShader) };
export const boomSchaduw = { ...gouds.boomSchaduw, vertexShader: hoger(gouds.boomSchaduw.vertexShader) };
export const boomVormVertex = hoger(gouds.boomVormVertex);
