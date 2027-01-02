// De vlucht door 1670: over de Gouwe naar de stadsmuur, door de boog voor de schepen, langs het Nonnenwater en het Raam, onder het huis van een pottenbakker door, onder het dak van de Visbanken en onder de Donkere Sluis, om de Sint-Jan heen, dwars door de Waag en ten slotte om het stadhuis.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230), net als in het Gouda van nu. In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';
import { PUNTEN } from './baanlijn';

export type BaanId = 'toen1670';
export const KORT: Record<BaanId, string> = { toen1670: '1670' };
export type Baan = Basis<BaanId>;

/** Het midden van het Raam: daar loopt de pijpmaker met zijn pot naar de oven. */
export const RAAM: [x: number, y: number][] = [[-354.5, -121], [-335, -145], [-315, -170], [-295, -194.5], [-274, -218.5], [-253.5, -239], [-240, -250]];
export const BANEN: Baan[] = [
  baan({
    id: 'toen1670', naam: zeg('Donderdag, mei 1670', 'Thursday, May 1670'), wat: zeg('Van de Gouwe door de Waag naar het ooievaarsnest', 'From the Gouwe through the Weigh House to the stork\'s nest'), zwaar: zeg('Pittig', 'Spicy'), piloot: { x: -545, y: -36.6, kijkt: 0.87 }, klim: 3, accu: 178, zicht: 0.8, strak: true, tussen: 11,
    punten: PUNTEN,
    terug: [[50, 43, 26], [43, 50, 26.5], [20, 52, 26], [-30, 44, 25], [-100, 30, 25], [-180, 14, 25], [-260, -2, 25], [-340, -14, 25], [-420, -30, 24], [-490, -40, 19], [-535, -62, 13], [-566, -74, 8.6], [-576, -66, 5.6], [-568, -49, 3.6]],
    haltes: [['Stadsmuur', -420, 41], ['Nonnenwater', -357, -80], ['Raam', -305, -182], ['Pottenbakker', -232, -275], ['Keizerstraat', -116, -297], ['Visbanken', -47, -195], ['Donkere Sluis', 42, -151], ['Stadskraan', 88, -194], ['Sint-Jan', 167.3, -99.9], ['Waag', 70, 97], ['Stadhuis', 50, 35], ['Je piloot', -556, -34]],
    opdrachten: [
      { soort: 'precies', tekst: zeg('De mast moet plat: vlieg vlak achter het schip aan door de boog in de stadsmuur', 'Mast down: follow close behind the ship through the arch in the town wall'), kort: zeg('De mast moet plat', 'Mast down'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Boog in de stadsmuur', 'Arch in the town wall'), a: [-427.5, 46.5], b: [-411, 33.5], top: 5.6 }] } },
      { soort: 'film', tekst: zeg('Volg de pijpen: blijf laag achter de dragers op het Raam', 'Follow the pipes: stay low behind the carriers on the Raam'), kort: zeg('Volg de pijpen', 'Follow the pipes'), merk: zeg('Laag over het water van het Raam', 'Low over the water of the Raam'), hoog: 5, doel: { wat: 'volg', toon: 'Raam', meters: 90, hoog: 7, ver: 400, langs: RAAM, breed: 11 } },
      { soort: 'precies', tekst: zeg('Tussen de schalen door: vlieg door de Waag zonder een touw te raken', 'Between the scales: fly through the Weigh House without touching a rope'), kort: zeg('Tussen de schalen door', 'Between the scales'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Waag', 'Weigh House'), a: [71.2, 100.6], b: [66.5, 86.3], top: 5 }] } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
