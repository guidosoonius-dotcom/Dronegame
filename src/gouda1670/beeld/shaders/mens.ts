// De mensen van 1670 zijn getekend als die van 1450. Alleen het paard krijgt iets extra's: een schimmel is wit tot en met zijn manen, zijn staart en zijn benen, zoals op het schilderij van Berckheyde uit 1672.
import * as toen from '../../../gouda1450/beeld/shaders/mens';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';
export const { mensSchaduw, voetvlek, fiets, fietsSchaduw } = toen;
export const mens = {
  vertexShader: wissel(toen.mens.vertexShader, [['flat varying vec4 vStof;', 'flat varying vec4 vStof; flat varying float vPaard;'], ['vStof=vec4(aStof.rgb,step(0.,aStof.w));', 'vStof=vec4(aStof.rgb,step(0.,aStof.w)); vPaard=step(abs(abs(aStof.w)-9.),.5);']]),
  fragmentShader: wissel(toen.mens.fragmentShader, [['flat varying vec4 vStof;', 'flat varying vec4 vStof; flat varying float vPaard;'], ['vec3 b=uitFoto(t.rgb);', /* glsl */ `vec3 b=uitFoto(t.rgb); bool wit=false;
  if(vPaard>.5){ float haar=smoothstep(.06,.20,t.a), l=dot(b,vec3(.3,.55,.15)); t.a=smoothstep(.36,.62,t.a); wit=vStof.a>.5&&vStof.b>4.;
    if(wit){ b=mix(b,vec3(.345,.325,.285)*(.60+4.*min(l,.14)),haar); b=mix(b,vec3(.395,.380,.350)*(.70+2.6*min(l,.16)),t.a); } }`], ['b=mix(b,min(b*vStof.rgb,vec3(.8)),t.a*vStof.a);', 'if(!wit) b=mix(b,min(b*vStof.rgb,vec3(.8)),t.a*vStof.a);']]),
};
