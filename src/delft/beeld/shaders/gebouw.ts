// De gevels van Delft: de Goudse shader, met zes soorten erbij voor de panden die geen grachtenhuis zijn (src/delft/stad/icoon.ts).
import { gebouw as gouds } from '../../../beeld/shaders/gebouw';
import { vervang } from '../../../amstelveen/vervang';

/** Hoe de ramen zitten, met dezelfde getallen als in src/stad/stijlen.ts: vak, boog, ruit, kozijn, rand en band. */
const kode = (vak: number, boog: number, ruit: number, kozijn: number, rand: number, band: number) => 1 + vak * 128 + boog * 1024 + ruit * 4096 + kozijn * 32768 + rand * 131072 + band * 4194304;
type Soort = { muur: string; dak: string; kode: number; laag: number; steen: 0 | 1; lei: 0 | 1 };
const SOORTEN: Soort[] = [
  { muur: 'C(142.,84.,54.)', dak: 'C(96.,92.,90.)', kode: kode(5, 0, 4, 2, 7, 0), laag: 3.1, steen: 0, lei: 0 }, // cortenstaal
  { muur: 'C(96.,108.,116.)', dak: 'C(110.,116.,120.)', kode: kode(3, 0, 4, 2, 7, 0), laag: 3.4, steen: 0, lei: 0 }, // glas
  { muur: 'C(150.,104.,82.)', dak: 'C(104.,86.,78.)', kode: kode(6, 0, 4, 0, 7, 0), laag: 2.95, steen: 1, lei: 0 }, // blok van baksteen
  { muur: 'C(186.,182.,172.)', dak: 'C(112.,110.,106.)', kode: kode(6, 0, 4, 2, 7, 2), laag: 3.3, steen: 0, lei: 0 }, // beton
  { muur: 'C(126.,86.,70.)', dak: 'C(84.,90.,100.)', kode: kode(5, 1, 1, 0, 5, 1), laag: 4.5, steen: 1, lei: 1 }, // universiteit van rond 1900
  { muur: 'C(136.,92.,72.)', dak: 'C(98.,98.,100.)', kode: kode(6, 1, 2, 2, 0, 0), laag: 4.2, steen: 1, lei: 1 }, // hal of werkplaats
];
const rij = (soort: string, f: (s: Soort) => string | number) => `${soort}[${SOORTEN.length}](${SOORTEN.map(f).join()})`, komma = (v: number) => v.toFixed(2);

let f = gouds.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); };
zet('iMuur=code&31', 'eigen=int(clamp(ik-8.5,0.,5.)), iMuur=code&31'); // welke van de zes, alleen geldig als ik groter is dan 8,5
zet(':4481,', `:ik>8.5?${rij('int', s => s.kode)}[int(clamp(ik-8.5,0.,5.))]:4481,`);
zet('float steen=icoon?(', `float steen=ik>8.5?${rij('float', s => komma(s.steen))}[eigen]:icoon?(`);
zet('||ik>6.5:iDak==3))', `||(ik>6.5&&ik<8.5)||(ik>8.5&&${rij('float', s => komma(s.lei))}[eigen]>.5):iDak==3))`);
zet('basis=icoon?(ik<.5?C(234.,229.,218.)', `basis=ik>8.5?${rij('vec3', s => s.muur)}[eigen]*(.90+.2*h1(zaad*3.1+7.)):icoon?(ik<.5?C(234.,229.,218.)`);
zet('if(icoon) basis=ik<.5?C(82.,88.,98.)', `if(ik>8.5) basis=${rij('vec3', s => s.dak)}[eigen]; else if(icoon) basis=ik<.5?C(82.,88.,98.)`);
zet('et=max(1.,floor(goot/3.05+.5))', `et=max(1.,floor(goot/(ik>8.5?${rij('float', s => komma(s.laag))}[eigen]:3.05)+.5))`);
// glazen en betonnen gebouwen hebben brede ramen van vloer tot plafond; de hoge ramen van een school lopen door tot vlak onder de band
zet('diepte=iRuit==4?.09:.17; q.y+=.02;', 'diepte=iRuit==4?.09:.17; q.y+=.02; if(ik>8.5){ if(eigen==1){ hs=vec2(kb*.5-.05,eh*.5-.09); diepte=.05; } else if(eigen==4) hs=vec2(min(.86,kb*.33),eh*.33); else if(eigen==3) hs.y=eh*.29; else if(eigen==0) hs=vec2(min(.78,kb*.3),eh*.34); }');
// naden tussen de stalen platen, met roest die naar beneden loopt
zet('ao*=1.-.45*smoothstep(.035,.0,min(u,w-u))*dicht;', `ao*=1.-.45*smoothstep(.035,.0,min(u,w-u))*dicht;
      if(ik>8.5&&eigen==0){ float na=max(lijn(mod(u,1.35)-.675,.018,fw.x),lijn(mod(p.y,1.55)-.775,.018,fw.y)); basis*=.72+.5*ruis(vec2(u*.9+zaad,p.y*.22))+.16*ruis(vec2(u*7.,p.y*3.)); basis*=mix(vec3(1.),vec3(.84,.9,1.02),h2(floor(vec2(u/1.35+.5,p.y/1.55+.5)))); ao*=1.-.6*na*(1.-smoothstep(.03,.12,px)); }`);
export const gebouw = { vertexShader: gouds.vertexShader, fragmentShader: f };
