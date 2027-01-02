// De ring van de tijdpoort, met de Waag van nu erin. Die valt precies over de Waag van 1670: het is hetzelfde gebouw, op dezelfde plek.
import { lichtzuil, raam as toen } from '../../../gouda1450/beeld/shaders/tijdpoort';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';
import { TIJDPOORT } from '../../stad/toneel';

export { lichtzuil };
/** De voorgevel staat zo ver achter de ring. Elke blik door de ring gaat door naar die gevel, en daar wordt het beeld opgezocht: 60 bij 60 meter, met de straat op 16 meter van onderen. */
const DIEP = TIJDPOORT.diep.toFixed(1), R = TIJDPOORT.straal.toFixed(2);
export const raam = { ...toen, fragmentShader: wissel(toen.fragmentShader, [[
  `float ver=clamp((distance(uCam,uHart)-3.)/22.,0.,1.); vec2 o=q*${R}*mix(1.,3.6,ver)+vec2(0.,ver*5.)+vec2(dot(v,zij),v.y)/max(abs(voor),.25)*(voor>0.?30.:3.); o.y+=uHart.y; vec2 uv=vec2(.60+o.x/65.,(o.y+17.)/65.);`,
  `vec2 o=q*${R}+vec2(dot(v,zij),v.y)/max(abs(voor),.25)*(voor>0.?${DIEP}:3.); o.y+=uHart.y; vec2 uv=vec2(.5+o.x/60.,(o.y+16.)/60.);`]]) };
