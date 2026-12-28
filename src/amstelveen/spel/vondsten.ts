// De verstopte KPMG-grapjes. Waar ze staan: src/amstelveen/stad/verstopt.ts. De namen en jaartallen kloppen: KPMG ontstond in 1987 uit Klynveld Main Goerdeler en Peat Marwick International.
import type { Vondst } from '../../spel/vondsten';
import goud from '../scherm/maker/goud.webp?url';
import pijpaarde from '../scherm/maker/pijpaarde.webp?url';
import { zeg } from '../../taal';
import { DRONEVAK } from '../stad/garage';
import { GEZICHT, type Plaats } from '../stad/maker';
import { TERRAS } from '../stad/terras';
import { EENDEN, VERSTOPT as V } from '../stad/verstopt';

/** Wat beweegt: src/amstelveen/beeld houdt bij waar het is. */
export const PLEK: Record<'eenden' | 'bus', [number, number, number]> = { eenden: [V.eenden.x, -1, -V.eenden.y], bus: [0, -99, 0] };
const op = (p: { x: number; y: number; h: number }, hoger: number): [number, number, number] => [p.x, p.h + hoger, -p.y];

export const ZOEK = zeg('Kijk op het dak, in de tuin, in de garage, op het water en op de weg.', 'Look on the roof, in the garden, in the car park, on the water and on the road.');
export const VONDSTEN: Vondst[] = [
  { id: 'eenden', kop: zeg('Vier op een rij', 'Four in a row'), tekst: zeg('Klynveld, Peat, Marwick en Goerdeler. Sinds 1987 zwemmen ze samen. Kwak.', 'Klynveld, Peat, Marwick and Goerdeler. Swimming together since 1987. Quack.'), pos: PLEK.eenden, straal: 13 },
  { id: 'kabouter', kop: zeg('Interne controle', 'Internal control'), tekst: zeg('Telt elke avond de daktuin na. Er ontbreekt nooit een spriet.', 'Recounts the roof garden every evening. Not one blade of grass is ever missing.'), pos: op(V.kabouter, 0.5), straal: 15, van: 150 },
  { id: 'balans', kop: zeg('In balans', 'Perfectly balanced'), tekst: zeg('Links goud, rechts papier. Hij klopt. Natuurlijk klopt hij.', 'Gold on the left, paper on the right. It adds up. Of course it does.'), pos: op(V.balans, 1.6), straal: 24 },
  { id: 'som', kop: zeg('=SOM(A1:A9)', '=SUM(A1:A9)'), tekst: zeg('Alle snelwegen van de A1 tot en met de A9, bij elkaar opgeteld. De laatste ligt hiernaast.', 'Every motorway from the A1 to the A9, added up. The last one is right next door.'), pos: op(V.som, 0), straal: 34, van: 115 },
  { id: 'bus', kop: zeg('Lijn 87: Jaarafsluiting', 'Bus 87: Year-end close'), tekst: zeg('Vertrekt elk jaar in januari. Loopt altijd uit.', 'Departs every January. Always runs late.'), pos: PLEK.bus, straal: 30 },
  { id: 'kenteken', kop: 'KP-MG-87', tekst: zeg('Zes tekens, nul toeval. Staat al sinds 1987 op de beste plek.', 'Six characters, zero coincidence. In the best parking spot since 1987.'), pos: op(V.auto, 0.7), straal: 12 },
  { id: 'telling', kop: zeg('Voorraadtelling', 'Stocktake'), tekst: zeg(`${EENDEN} eenden, waarvan vier op een rij. De steekproef is materieel juist.`, `${EENDEN} ducks, four of them in a row. The sample is materially correct.`), pos: op(V.teller, 1.4), straal: 14 },
  { id: 'bezoeker', kop: zeg('Bezoeker', 'Visitor'), tekst: zeg('Netjes aangemeld bij de receptie. Wacht al sinds dinsdag op een gastheer.', 'Signed in at reception, as one should. Has been waiting for a host since Tuesday.'), pos: op(V.bezoeker, 1.2), straal: 10 },
  { id: 'borrel', kop: zeg('Vrijdagmiddagborrel', 'Friday drinks'), tekst: zeg('Vrijdag, 17.04 uur. De uren zijn geschreven, de bitterballen zijn warm.', 'Friday, 5:04 pm. Timesheets are in, the bitterballen are hot.'), pos: op(V.borrel, 1.4), straal: 26 },
  { id: 'schaak', kop: zeg('Vier-ogenprincipe', 'Four-eyes principle'), tekst: zeg('Elke zet wordt door een tweede paar ogen nagekeken. Het stond al mat.', 'Every move is reviewed by a second pair of eyes. It was already checkmate.'), pos: op(TERRAS.schaak, 0.6), straal: 16 },
  { id: 'pingpong', kop: zeg('Reviewronde 4', 'Review round 4'), tekst: zeg('Het stuk komt altijd terug. Met effect.', 'It always comes back. With spin.'), pos: op(TERRAS.tafeltennis, 1), straal: 14 },
  { id: 'leasedrone', kop: zeg('De nieuwe leaseauto', 'The new company car'), tekst: zeg('Nul procent bijtelling en altijd een vak vrij. Alleen de tankpas past niet.', 'No tax on private use and always a free bay. Shame the fuel card doesn\'t fit.'), pos: op({ x: DRONEVAK[0], y: DRONEVAK[1] + 0.5, h: 0 }, 0.2), straal: 13 },
  { id: 'busyseason', kop: 'Busy season', tekst: zeg('Binnen werkt iedereen over. Buiten houdt hij het hoofd koel.', 'Everyone inside is working late. Out here he keeps a cool head.'), pos: op(V.sneeuwpop, 1.2), straal: 20, stijl: 'pijpaarde' },
];

const zelf = (waar: Plaats, straal: number, nl: string, en: string): Vondst => ({ id: `maker-${waar}`, kop: zeg('De maker van dit spel', 'The maker of this game'), tekst: zeg(nl, en), pos: GEZICHT[waar], straal, beeld: { goud, pijpaarde } });
/** De maker duikt op elke route één keer op, steeds in hetzelfde pak. Waar: src/amstelveen/stad/maker.ts. */
export const MAKERS: Vondst[] = [
  zelf('vinnen', 24, 'Transparantie begint bij een schone lens.', 'Transparency starts with a clean lens.'),
  zelf('laan', 22, 'Elke vlucht heeft een controller nodig.', 'Every flight needs a controller.'),
  zelf('tuinen', 24, 'Zo blijf je liquide.', 'This is how you stay liquid.'),
  zelf('snelweg', 32, 'Kijk, een stijgende lijn. Schiphol is op de hoogte.', 'Look, an upward trend. Schiphol has been told.'),
  zelf('kernen', 30, 'Lunchpauze op hoog niveau.', 'A high-level lunch break.'),
  zelf('garage', 27, 'Ik zit in de lift.', 'Things are looking up.'),
];
export const MAKER = { zoek: zeg('Duikt op elke route één keer op.', 'Turns up once on every route.'), klaar: zeg('Zes van de zes. Goed gecontroleerd.', 'Six out of six. Thorough audit.') };
