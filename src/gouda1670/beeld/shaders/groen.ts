// Het is eind mei: het blad is jong en fris groen, en de zon schijnt er geelgroen doorheen. De vorm van de bomen is die van 1450: niemand snoeit ze.
import { boom as toen } from '../../../gouda1450/beeld/shaders/groen';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';
export { boomSchaduw, boomVormVertex, uitTak } from '../../../gouda1450/beeld/shaders/groen';

export const boom = {
  vertexShader: toen.vertexShader,
  fragmentShader: wissel(toen.fragmentShader, [
    ['vec4 g=tak(vK,vZaad); vec3 b=uitFoto(g.rgb), rond=', 'vec4 g=tak(vK,vZaad); vec3 b=uitFoto(g.rgb); b=mix(b,vec3(dot(b,vec3(.34,.56,.10))),.78); vec3 rond='], // de foto is van herfstblad: eerst de kleur eruit, dan het groen erin
    [':vec3(.30,.70,1.25);', ':mix(vec3(.38,.80,.26),vec3(.66,1.06,.34),eigen*eigen);'],
    ['vec3(1.15,1.02,.72)', 'vec3(.84,1.14,.50)'],
  ]),
};
