// Binnen in Langerhuize sneeuwt het niet en waait er geen blad: wat daar terecht zou komen wordt overgeslagen.
import * as gewoon from '../../../beeld/shaders/deeltjes';
import { ATRIUM as A, GARAGE as G, VOORLIJN as VL } from '../../stad/ruimte';
import { vervang } from '../../vervang';

export * from '../../../beeld/shaders/deeltjes';
const f = (v: number) => v.toFixed(4);
export const vlok = {
  ...gewoon.vlok,
  vertexShader: vervang(gewoon.vlok.vertexShader, 'gl_PointSize=weg*', `{ float N=-p.z, zuid=p.x<${f(G.oostVoor)}?max(${f(VL.a)}+${f(VL.b)}*p.x,${f(VL.c)}+${f(VL.d)}*(p.x+76.)):${f(G.zuidOost)}; if(p.x>${f(G.west)}&&p.x<${f(G.oost)}&&N>zuid&&N<${f(G.noord)}&&p.y<3.6||p.x>${f(A.vloer[4][0])}&&p.x<48.7&&N>4.5&&N<${f(G.voorAtrium)}&&p.y<${f(A.dak + 0.4)}) weg=0.; } gl_PointSize=weg*`),
};
