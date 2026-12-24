// Dezelfde gedeelde shaderstukken als in Gouda, met een andere kijk op de luchtfoto. In Gouda zie je tussen de huizen vooral de lucht boven je; hier ligt de horizon open.
// Daarom rekt de foto alleen rond de zon uit, zodat het licht daar op zijn plek staat. Aan de andere kant blijven de wolken laag en scherp, en is de nevel aan de horizon blauw in plaats van bruin.
import * as gouds from '../../../beeld/shaders/gedeeld';
import { vervang } from '../../vervang';

export const { KAART, toon } = gouds;
export const gedeeld = [
  ['vec2 opKoepel(vec3 d){', 'float naarZon(vec3 d){ return smoothstep(-.1,.97,dot(d.xz,uZon.xz)*inversesqrt((dot(d.xz,d.xz)+1e-5)*(dot(uZon.xz,uZon.xz)+1e-5))); }\nvec2 opKoepel(vec3 d){'],
  ['asin(clamp(d.y,0.,1.))*.63661977,uLuchtZ.y))', 'asin(clamp(d.y,0.,1.))*.63661977,mix(.82,uLuchtZ.y,naarZon(d)*naarZon(d))))'],
  ['return a*uLuchtK*(1.+3.2*m*m); }', 'float li=dot(a,vec3(.25,.6,.15)), nz=naarZon(d); a=max(mix(vec3(li),a,1.28),0.); a=mix(a,li*vec3(.90,1.,1.17)*1.15,(1.-nz)*(1.-uSneeuw)*smoothstep(.20,.0,d.y)*.8); return a*uLuchtK*(1.12-.12*nz+(3.2-1.2*nz*(1.-uSneeuw))*m*m); }'],
].reduce((s, [oud, nieuw]) => vervang(s, oud, nieuw), gouds.gedeeld);
