// De vlucht door 1670: over de Gouwe naar de stadsmuur, door de boog voor de schepen, langs het Nonnenwater en het Raam, onder het huis van een pottenbakker door, onder het dak van de Visbanken en onder de Donkere Sluis, om de Sint-Jan heen, dwars door de Waag, om het stadhuis omhoog en achter de ooievaar aan door de tijdpoort.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230), net als in het Gouda van nu. In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import type { Steeg } from '../spel/opdrachten';
import { zeg } from '../taal';
import { PUNTEN } from './baanlijn';
import { ACCU } from './tuning';

export type BaanId = 'toen1670';
export const KORT: Record<BaanId, string> = { toen1670: '1670' };
export type Baan = Basis<BaanId>;

/** Onder de balk van een weegschaal in de Waag door, met aan elke kant een schaal aan touwen. `v` is hoe ver die balk van de voorgevel hangt; er zijn er twee op de lijn van poort naar poort. */
const TUSSEN = (v: number): Steeg => { const p = (d: number): [number, number] => [66.85 + d * 0.3106, 87.25 + d * 0.9505]; return { naam: zeg('Weegschaal', 'Scales'), a: p(v + 1.65), b: p(v - 1.65), half: 0.86, laag: 0.7, top: 3.2, bord: 4.6 }; };
export const BANEN: Baan[] = [
  baan({
    id: 'toen1670', naam: zeg('Donderdag, mei 1670', 'Thursday, May 1670'), wat: zeg('Van de Gouwe dwars door de Waag, voor het vloed is', 'From the Gouwe right through the Weigh House, before high tide'), zwaar: zeg('Pittig', 'Spicy'), piloot: { x: -545, y: -36.6, kijkt: 0.87 }, klim: 3, accu: ACCU, zicht: 0.8, strak: true, tussen: 11,
    punten: PUNTEN,
    terug: [[61, 79, 11.6], [56, 82, 13.4], [47, 80, 16.4], [30, 72, 21], [5, 60, 24], [-30, 48, 25], [-100, 30, 25], [-180, 14, 25], [-260, -2, 25], [-340, -14, 25], [-420, -30, 24], [-490, -40, 19], [-535, -62, 13], [-566, -74, 8.6], [-576, -66, 5.6], [-568, -49, 3.6]],
    haltes: [['Stadsmuur', -420, 41], ['Nonnenwater', -357, -80], ['Raam', -305, -182], ['Pottenbakker', -232, -275], ['Keizerstraat', -116, -297], ['Visbanken', -47, -195], ['Donkere Sluis', 42, -151], ['Stadskraan', 88, -194], ['Sint-Jan', 167.3, -99.9], ['Waag', 70, 97], ['Ooievaarsnest', 50.3, 34.6], ['Tijdpoort', 60.33, 67.29], ['Je piloot', -556, -34]],
    opdrachten: [
      { soort: 'precies', tekst: zeg('De mast moet plat: ga met het schip mee door de boog in de stadsmuur', 'Mast down: go through the arch in the town wall along with the ship'), kort: zeg('De mast moet plat', 'Mast down'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Boog in de stadsmuur', 'Arch in the town wall'), a: [-427.5, 46.5], b: [-411, 33.5], top: 4.2 }] } },
      { soort: 'iconen', tekst: zeg('Volg de pijpen: film hun weg van de klei tot het vuur', 'Follow the pipes: film their way from the clay to the fire'), kort: zeg('Volg de pijpen', 'Follow the pipes'), doel: { wat: 'iconen', namen: ['Kleischuit', 'Pijpmaker', 'Pijpenpot', 'Pottenoven'] } },
      { soort: 'precies', tekst: zeg('Tussen de schalen door: vlieg in de Waag onder een balk door, tussen de touwen', 'Between the scales: in the Weigh House, fly under a beam, between its ropes'), kort: zeg('Tussen de schalen door', 'Between the scales'), merk: zeg('Onder de balk door', 'Under the beam'), doel: { wat: 'stegen', nodig: 1, stegen: [TUSSEN(9.27), TUSSEN(4.03)] } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
