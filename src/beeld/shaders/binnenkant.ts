// Voor wie ergens naar binnen kan: je toestel en de mensen. Buiten geldt het gewone licht van de stad, in de bibliotheek van de Chocoladefabriek het licht van bieblicht.ts. Daarna heten de gewone functies anders, zodat de shader erachter niets hoeft te weten.
import { BLOK, HOEK, OORSPRONG, STROOK } from '../../stad/bieb';
import { biebGlsl } from './bieblicht';

const f = (v: number) => v.toFixed(4);
/** Voor een vallend blad of een sneeuwvlok op plek p: binnen waait en sneeuwt het niet, wat daar terecht zou komen wordt overgeslagen. */
export const droog = `{ vec2 e=vec2(p.x-${f(OORSPRONG[0])},-p.z-${f(OORSPRONG[1])}), q=vec2(dot(e,vec2(${f(Math.cos(HOEK))},${f(Math.sin(HOEK))})),dot(e,vec2(${f(-Math.sin(HOEK))},${f(Math.cos(HOEK))}))); if(q.x>0.&&q.x<${f(STROOK.u1)}&&q.y>0.&&q.y<${f(STROOK.v1)}&&p.y<(q.x<${f(BLOK.u1)}&&q.y>${f(BLOK.v0)}&&q.y<${f(BLOK.v1)}?${f(BLOK.dak)}:${f(STROOK.dak)})) weg=0.; } `;

export const binnenGlsl = biebGlsl + /* glsl */ `
float gIn=-1.;
// Hoe ver je binnen bent: bij de deur en op het terras loopt het licht in elkaar over
float inBieb(vec3 p){ if(gIn>=0.) return gIn; vec3 q=bq(p); gIn=0.; if(q.x<-1.||q.x>23.2||q.y<.1||q.y>63.3||q.z>13.) return 0.; float dak=q.y>57.1||q.x>18.6||q.y<4.9?8.9:13.; if(q.z>dak) return 0.; gIn=smoothstep(-.6,2.2,q.x); if(q.z>8.72) gIn*=smoothstep(57.6,55.,q.y); return gIn; }
vec3 schijnB(vec3 n, vec3 p, vec3 v, float zon){ float w=inBieb(p); if(w<=0.) return schijn(n,p,v,zon); vec3 q=bq(p); q.x=max(q.x,.4); vec3 k=bieblicht(q,br(n))+uZonK*max(dot(n,uZon),0.)*biebzon(p,q,n); return w<1.?mix(schijn(n,p,v,zon),k,w):k; }
float zonlichtB(vec3 p, vec3 n, float bias){ float w=inBieb(p); return w>=1.?0.:zonlicht(p,n,bias); }
// Vaak gevraagd voor een plek iets naast en boven het beeldpunt: daarom ruimer, en zonder te onthouden
vec3 volumeB(vec3 p){ vec3 q=bq(p); return q.x>.2&&q.x<23.&&q.y>.2&&q.y<63.2&&q.z<(q.y>57.1||q.x>18.6?9.:13.)?vec3(.5,.1,.3):volume(p); }
vec3 mistB(vec3 k, vec3 p){ return inBieb(p)>.5?k:mist(k,p); }
#define schijn schijnB
#define zonlicht zonlichtB
#define volume volumeB
#define mist mistB
`;
