// Dezelfde gedeelde shaderstukken als in Gouda, met een andere kijk op de luchtfoto. In Gouda zie je tussen de huizen vooral de lucht boven je; hier ligt de horizon open.
// Daarom rekt de foto alleen rond de zon uit, zodat het licht daar op zijn plek staat. Aan de andere kant blijven de wolken laag en scherp, en is de nevel aan de horizon blauw in plaats van bruin.
import * as gouds from '../../../beeld/shaders/gedeeld';
import { vervang } from '../../vervang';

export const { KAART, toon } = gouds;
/** Hoe ver de horizon van het midden ligt op een helft van het nevelkaartje (nevel.ts). */
export const STRAAL = '.4921875';
export const gedeeld = [
  ['vec2 opKoepel(vec3 d){', 'float naarZon(vec3 d){ return smoothstep(-.1,.97,dot(d.xz,uZon.xz)*inversesqrt((dot(d.xz,d.xz)+1e-5)*(dot(uZon.xz,uZon.xz)+1e-5))); }\nvec2 opKoepel(vec3 d){'],
  ['asin(clamp(d.y,0.,1.))*.63661977,uLuchtZ.y))', 'asin(clamp(d.y,0.,1.))*.63661977,mix(.82,uLuchtZ.y,naarZon(d)*naarZon(d))))'],
  ['return a*uLuchtK*(1.+3.2*m*m); }', 'float li=dot(a,vec3(.25,.6,.15)), nz=naarZon(d); a=max(mix(vec3(li),a,1.28),0.); a=mix(a,li*vec3(.90,1.,1.17)*1.15,(1.-nz)*(1.-uSneeuw)*smoothstep(.20,.0,d.y)*.8); return a*uLuchtK*(1.12-.12*nz+(3.2-1.2*nz*(1.-uSneeuw))*m*m); }'],
  // de vage lucht staat voorgetekend klaar: dat scheelt een tiende van het hele beeld
  ['vec3 hemelBasis(vec3 d){ return uitLucht(vec3(d.x,max(d.y,.03),d.z),4.); }', `uniform sampler2D uNevel;
vec3 vaag(vec2 q, float deel){ return textureLod(uNevel,vec2((q.x*${STRAAL}+.5+deel)*.5,q.y*${STRAAL}+.5),0.).rgb; }
vec3 hemelBasis(vec3 d){ return vaag(d.xz*(d.y<.03?.97044*inversesqrt(dot(d.xz,d.xz)+1e-6):1./(1.+d.y)),0.); }
vec3 nevelkleur(vec3 v){ vec3 w=vec3(v.x,max(v.y,0.)+.05,v.z); w*=inversesqrt(dot(w,w)); return vaag(w.xz/(1.+w.y),1.); }`],
  ['float z=max(dot(v,uZon),0.); return mix(k,uitLucht(normalize(vec3(v.x,max(v.y,0.)+.05,v.z)),5.5)*.94+uGloed*(pow(z,8.)*.06+pow(z,40.)*.14),min(f,.97)); }', 'float z=max(dot(v,uZon),0.); z*=z; z*=z; z*=z; float z2=z*z; return mix(k,nevelkleur(v)+uGloed*(z*.06+z2*z2*z*.14),min(f,.97)); }'],
].reduce((s, [oud, nieuw]) => vervang(s, oud, nieuw), gouds.gedeeld);
