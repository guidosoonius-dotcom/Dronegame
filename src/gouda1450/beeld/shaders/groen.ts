// Geen gesnoeide laanbomen in 1450: elke kruin groeit scheef naar het licht, met bulten, gaten en takken die lager hangen dan de rest.
import { boom as gewoon, boomSchaduw as schaduw } from '../../../beeld/shaders/groen';
import { wissel } from './wissel';
export { boomVormVertex, uitTak } from '../../../beeld/shaders/groen';

const wild = (bron: string) => wissel(bron, [['p.xz=R*p.xz; o.xz=R*o.xz;', /* glsl */ `if(soort>1.5&&soort<3.5){ vec3 d=normalize(p+vec3(1e-4)); float bult=sin(d.x*3.1+z*41.)*sin(d.y*2.7+z*23.)+sin(d.z*3.7+z*67.)*sin(d.x*2.3-d.y*3.1+z*11.); p*=.97+.27*bult; p.y*=1.+.30*(h(z*19.)-.35); p.x+=(h(z*53.)-.5)*.34*(p.y+.6); p.y-=.30*max(0.,sin(d.x*2.9+d.z*2.3+z*31.))*smoothstep(.35,-.5,d.y); } p.xz=R*p.xz; o.xz=R*o.xz;`]]);
export const boom = { ...gewoon, vertexShader: wild(gewoon.vertexShader) };
export const boomSchaduw = { ...schaduw, vertexShader: wild(schaduw.vertexShader) };
