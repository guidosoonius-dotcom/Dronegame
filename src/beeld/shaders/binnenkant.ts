// Voor wie ergens naar binnen kan: je toestel en de mensen. Buiten geldt het gewone licht van de stad, in de bibliotheek van de Chocoladefabriek het licht van bieblicht.ts en in de Sint-Janskerk dat van sintjanlicht.ts. Daarna heten de gewone functies anders, zodat de shader erachter niets hoeft te weten.
import { BLOK, HOEK, OORSPRONG, STROOK } from '../../stad/bieb';
import { DRAAI, OORSPRONG as KERK } from '../../stad/sintjan';
import { biebGlsl } from './bieblicht';
import { inKerkGlsl, kerkGlsl } from './sintjanlicht';

const f = (v: number) => v.toFixed(4);
/** Voor een vallend blad of een sneeuwvlok op plek p: binnen waait en sneeuwt het niet, wat daar terecht zou komen wordt overgeslagen. */
export const droog = `{ vec2 e=vec2(p.x-${f(OORSPRONG[0])},-p.z-${f(OORSPRONG[1])}), q=vec2(dot(e,vec2(${f(Math.cos(HOEK))},${f(Math.sin(HOEK))})),dot(e,vec2(${f(-Math.sin(HOEK))},${f(Math.cos(HOEK))}))); if(q.x>0.&&q.x<${f(STROOK.u1)}&&q.y>0.&&q.y<${f(STROOK.v1)}&&p.y<(q.x<${f(BLOK.u1)}&&q.y>${f(BLOK.v0)}&&q.y<${f(BLOK.v1)}?${f(BLOK.dak)}:${f(STROOK.dak)})) weg=0.; } { vec2 e=p.xz-vec2(${f(KERK[0])},${f(KERK[1])}), q=vec2(e.x*${f(Math.cos(DRAAI))}-e.y*${f(Math.sin(DRAAI))},abs(e.x*${f(Math.sin(DRAAI))}+e.y*${f(Math.cos(DRAAI))})); if(q.x>-.4&&q.x<119.&&q.y<(q.x<27.4?14.2:q.x<79.6?23.4:15.6)&&p.y<(q.y<6.||(q.x>69.&&q.x<79.)?23.:14.)) weg=0.; } `;

export const binnenGlsl = biebGlsl + kerkGlsl + inKerkGlsl + /* glsl */ `
float gIn=-1.;
// Hoe ver je binnen bent: bij de deur en op het terras loopt het licht in elkaar over
float inBieb(vec3 p){ if(gIn>=0.) return gIn; vec3 q=bq(p); gIn=0.; if(q.x<-1.||q.x>23.2||q.y<.1||q.y>63.3||q.z>13.) return 0.; float dak=q.y>57.1||q.x>18.6||q.y<4.9?8.9:13.; if(q.z>dak) return 0.; gIn=smoothstep(-.6,2.2,q.x); if(q.z>8.72) gIn*=smoothstep(57.6,55.,q.y); return gIn; }
vec3 schijnB(vec3 n, vec3 p, vec3 v, float zon){ float w=inKerk(p); if(w>0.){ vec3 q=kq(p), k; q.x=max(q.x,-4.); k=kerkschijn(p,q,kr(n),n); return w<1.?mix(schijn(n,p,v,zon),k,w):k; } w=inBieb(p); if(w<=0.) return schijn(n,p,v,zon); vec3 q=bq(p); q.x=max(q.x,.4); vec3 k=bieblicht(q,br(n))+uZonK*max(dot(n,uZon),0.)*biebzon(p,q,n); return w<1.?mix(schijn(n,p,v,zon),k,w):k; }
float zonlichtB(vec3 p, vec3 n, float bias){ float w=max(inBieb(p),inKerk(p)); return w>=1.?0.:zonlicht(p,n,bias); }
// Vaak gevraagd voor een plek iets naast en boven het beeldpunt: daarom ruimer, en zonder te onthouden
vec3 volumeB(vec3 p){ if(inKerk(p)>.5) return vec3(.45,.12,.25); vec3 q=bq(p); return q.x>.2&&q.x<23.&&q.y>.2&&q.y<63.2&&q.z<(q.y>57.1||q.x>18.6?9.:13.)?vec3(.5,.1,.3):volume(p); }
vec3 mistB(vec3 k, vec3 p){ return inBieb(p)>.5||inKerk(p)>.5?k:mist(k,p); }
#define schijn schijnB
#define zonlicht zonlichtB
#define volume volumeB
#define mist mistB
`;
