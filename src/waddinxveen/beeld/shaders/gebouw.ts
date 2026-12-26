// De gevels van Waddinxveen: de Goudse shader, met acht soorten erbij voor wat geen woonhuis is (src/waddinxveen/stad/icoon.ts). Huizen uit dezelfde rij hebben dezelfde steen, en de kades zijn van damwand.
import { gebouw as gouds } from '../../../beeld/shaders/gebouw';
import { vervang } from '../../../amstelveen/vervang';

/** Hoe de ramen zitten, met dezelfde getallen als in src/stad/stijlen.ts: vak, boog, ruit, kozijn, rand en band. */
const kode = (vak: number, boog: number, ruit: number, kozijn: number, rand: number, band: number) => 1 + vak * 128 + boog * 1024 + ruit * 4096 + kozijn * 32768 + rand * 131072 + band * 4194304;
type Soort = { muur: string; dak: string; kode: number; laag: number; steen: 0 | 1 };
const SOORTEN: Soort[] = [
  { muur: 'C(192.,176.,150.)', dak: 'C(116.,114.,110.)', kode: kode(7, 0, 4, 0, 7, 2), laag: 2.85, steen: 1 }, // galerijflat
  { muur: 'C(150.,98.,78.)', dak: 'C(96.,94.,94.)', kode: kode(6, 0, 4, 0, 7, 0), laag: 2.95, steen: 1 }, // appartementen van nu
  { muur: 'C(168.,172.,172.)', dak: 'C(126.,126.,124.)', kode: kode(7, 0, 4, 2, 7, 0), laag: 4.6, steen: 0 }, // bedrijfshal
  { muur: 'C(166.,114.,86.)', dak: 'C(112.,108.,104.)', kode: kode(6, 0, 4, 0, 7, 2), laag: 3.3, steen: 1 }, // school
  { muur: 'C(186.,200.,200.)', dak: 'C(150.,176.,180.)', kode: kode(3, 0, 4, 0, 7, 0), laag: 2.6, steen: 0 }, // kas
  { muur: 'C(172.,90.,62.)', dak: 'C(104.,98.,96.)', kode: kode(5, 0, 4, 0, 7, 0), laag: 3.15, steen: 1 }, // Gouweplein, rode steen
  { muur: 'C(120.,82.,72.)', dak: 'C(96.,94.,96.)', kode: kode(5, 0, 4, 0, 7, 0), laag: 3.15, steen: 1 }, // Gouweplein, paarsbruine steen
  { muur: 'C(222.,216.,204.)', dak: 'C(104.,102.,102.)', kode: kode(5, 0, 4, 2, 7, 0), laag: 3.15, steen: 0 }, // Gouweplein, licht pleister
];
const rij = (soort: string, f: (s: Soort) => string | number) => `${soort}[${SOORTEN.length}](${SOORTEN.map(f).join()})`, komma = (v: number) => v.toFixed(2);

let f = gouds.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); };
zet('iMuur=code&31', 'eigen=int(clamp(ik-8.5,0.,7.)), iMuur=code&31'); // welke van de acht, alleen geldig als ik groter is dan 8,5
zet(':4481,', `:ik>8.5?${rij('int', s => s.kode)}[int(clamp(ik-8.5,0.,7.))]:4481,`);
zet('float steen=icoon?(', `float kz=jaar>1944.5&&vPand.y<0.?floor(jaar)*.731:zaad, steen=ik>8.5?${rij('float', s => komma(s.steen))}[eigen]:icoon?(`); // kz: huizen uit hetzelfde jaar komen uit dezelfde oven
zet('||ik>6.5:iDak==3))', '||(ik>6.5&&ik<8.5):iDak==3))');
zet('basis=icoon?(ik<.5?C(234.,229.,218.)', `basis=ik>8.5?${rij('vec3', s => s.muur)}[eigen]*(.90+.2*h1(zaad*3.1+7.)):icoon?(ik<.5?C(234.,229.,218.)`);
zet('vVerf*(.90+.22*h1(zaad*3.1+7.))', 'vVerf*(.90+.22*h1(kz*3.1+7.))');
zet('vec3(.94,1.,1.05),h1(zaad*8.7))*(.88+.24*h1(zaad*4.9))', 'vec3(.94,1.,1.05),h1(kz*8.7))*(.88+.24*h1(kz*4.9))');
zet('basis=lei?mix(C(82.,87.,95.),C(104.,106.,108.),h1(zaad)):iDak==1?mix(C(82.,82.,84.),C(104.,102.,100.),h1(zaad)):iDak==2?mix(C(116.,74.,58.),C(134.,92.,74.),h1(zaad)):mix(C(156.,74.,50.),C(178.,92.,62.),h1(zaad));', 'float dz=h1(kz); basis=lei?mix(C(82.,87.,95.),C(104.,106.,108.),dz):iDak==1?mix(C(78.,78.,80.),C(100.,98.,97.),dz):iDak==2?mix(C(116.,74.,58.),C(134.,92.,74.),dz):mix(C(156.,74.,50.),C(178.,92.,62.),dz);');
zet('if(icoon) basis=ik<.5?C(82.,88.,98.)', `if(ik>8.5) basis=${rij('vec3', s => s.dak)}[eigen]; else if(icoon) basis=ik<.5?C(82.,88.,98.)`);
zet('et=max(1.,floor(goot/3.05+.5))', `et=max(1.,floor(goot/(ik>8.5?${rij('float', s => komma(s.laag))}[eigen]:kz!=zaad?2.75:3.05)+.5))`);
// winkels van nu: brede ruiten in donkere kozijnen, elke pui een andere zaak
zet('floor(w/2.1))', 'floor(w/(ik>13.5?3.7:2.1)))');
zet('if(h1(zaad*6.3)<.34) houtk=C(236.,229.,212.);', 'if(ik>13.5) houtk=mix(C(54.,56.,60.),C(92.,94.,98.),step(.6,h1(floor(cel.x/2.)+zaad))); else if(h1(zaad*6.3)<.34) houtk=C(236.,229.,212.);');
zet('5.+floor((fract(jaar)-.26)/.08)', '(ik>13.5?5.+floor(h1(floor(cel.x/2.)*3.7+zaad*1.3)*5.99):5.+floor((fract(jaar)-.26)/.08))');
zet('diepte=iRuit==4?.09:.17; q.y+=.02;', `diepte=iRuit==4?.09:.17; q.y+=.02; if(ik>8.5){ if(eigen==4){ hs=vec2(kb*.5-.035,eh*.5-.05); diepte=.03; } else if(eigen==2){ ok*=step(.70,h2(cel+zaad*1.7)); hs.y=eh*.18; q.y-=eh*.12; } else if(eigen==0){ hs=vec2(kb*.5-.16,eh*(mod(cel.x,3.)<1.?.37:.27)); q.y+=mod(cel.x,3.)<1.?eh*.07:-.06; }
        else if(eigen>4&&h1(cel.x*1.9+zaad)<.42){ hs=vec2(min(.95,kb*.36),eh*.385); q.y+=eh*.085; } }`);
// damwandprofiel op de hallen
zet('ao*=1.-.45*smoothstep(.035,.0,min(u,w-u))*dicht;', `ao*=1.-.45*smoothstep(.035,.0,min(u,w-u))*dicht;
      if(ik>8.5&&eigen==2){ float pr=smoothstep(.09,.03,px); rel.x+=cos(u*25.13)*.34*pr; basis*=1.-.13*step(.5,fract(u/.25))*pr; }`);
zet('basis=lei?mix', 'if(ik>8.5&&eigen==4) lei=false; basis=lei?mix');
zet('float mos=smoothstep(.56,.82,', `if(ik>8.5&&eigen==4){ float gl=max(lijn(mod(dq.x,.75)-.375,.028,fw.x),lijn(mod(dq.y,1.65)-.82,.03,fw.y)); basis=mix(C(128.,156.,158.)*(.8+.4*h2(floor(dq/vec2(.75,1.65))+zaad)),C(232.,236.,234.),gl); nl=n; glans=.6*(1.-gl); }
      float mos=(ik>8.5?0.:1.)*smoothstep(.56,.82,`);
// de kades: stalen damwand met een betonnen kap
zet('basis=mix(C(134.,104.,90.)*tx,C(156.,150.,138.)*(.7+.3*txl),step(-.16,p.y))*(.75+.4*alg);', 'float gw=abs(fract(u/1.1)-.5)*4.-1., kp=step(-.2,p.y); rel=mix(vec2(sign(fract(u/1.1)-.5)*.62*step(abs(gw),.55),0.),vec2(0.),kp); basis=mix(mix(C(96.,82.,70.),C(74.,70.,66.),step(0.,gw))*(.75+.5*ruis(vec2(u*2.,p.y*.7)))*(1.-.35*step(abs(gw),.55)),C(170.,166.,156.)*(.7+.3*txl),kp)*(.75+.4*alg);');
export const gebouw = { vertexShader: gouds.vertexShader, fragmentShader: f };
