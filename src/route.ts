// De drie routes door Gouda, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230). In three.js is dat (x, z, -y).
import { CatmullRomCurve3, Vector3 } from 'three';
import type { Opdracht } from './spel/opdrachten';

type Punt = [number, number, number];
export type BaanId = 'gracht' | 'haven' | 'stegen';
export interface Baan {
  id: BaanId; naam: string; wat: string; zwaar: 'Rustig' | 'Pittig' | 'Lastig';
  piloot: { x: number; y: number; kijkt: number }; // vlak achter de startplek
  lijn: CatmullRomCurve3; lengte: number; terug: Vector3[]; // na de lijn vliegt de ronde langs `terug` weer naar de start
  start: { pos: Vector3; yaw: number };
  haltes: { naam: string; x: number; z: number }[]; // waar je onderweg langskomt; het spel noemt telkens het volgende punt
  klim: number; // zoveel meter mag een lichtje hoger hangen dan het vorige
  til: number; // zoveel hoger ligt het spoor vlak na de start
  strak: boolean; // de lichtjes hangen precies op de lijn, zonder te zwaaien
  opdrachten: Opdracht[];
}

const naar3 = ([x, y, z]: Punt) => new Vector3(x, z, -y);
function baan(b: Pick<Baan, 'id' | 'naam' | 'wat' | 'zwaar' | 'piloot' | 'opdrachten'> & { punten: Punt[]; terug?: Punt[]; haltes: [string, number, number][]; klim?: number; til?: number; strak?: boolean }): Baan {
  const lijn = new CatmullRomCurve3(b.punten.map(naar3), false, 'centripetal'); lijn.arcLengthDivisions = 600;
  const pos = lijn.getPointAt(0), t = lijn.getTangentAt(0);
  return { id: b.id, naam: b.naam, wat: b.wat, zwaar: b.zwaar, piloot: b.piloot, opdrachten: b.opdrachten, lijn, lengte: lijn.getLength(), terug: (b.terug ?? []).map(naar3), start: { pos, yaw: Math.atan2(-t.x, -t.z) }, haltes: b.haltes.map(([naam, x, y]) => ({ naam, x, z: -y })), klim: b.klim ?? 2.6, til: b.til ?? 0, strak: b.strak ?? false };
}

export const BANEN: Baan[] = [
  baan({
    id: 'gracht', naam: 'Gracht en Markt', wat: 'Over het water, om de toren en over de Markt', zwaar: 'Rustig', piloot: { x: 97.4, y: 126.4, kijkt: -0.25 }, til: 0.75, // over de leuning van het eerste bruggetje
    punten: [
      [104, 125, 3.2], [122, 111, 2.6], [138, 93, 2.4], [153, 71, 2.6], [167, 46, 2.6], [180, 24, 2.8], [193, 9, 3], [194, -4, 3.1],
      [188, -14, 3.4], [176, -19.5, 3.6], [164, -26, 4], [153.5, -34, 5.5], [146.5, -42, 8.5], [136, -48.5, 13], [118, -51, 18],
      [92, -53, 23], [64, -54, 25.5], [40, -53, 26], [24, -44, 24], [17, -29, 19], [16, -10, 12.5], [18, 10, 7.5], [23, 32, 5.2],
      [36, 51, 5], [54, 55, 6], [66, 42, 7], [69, 22, 8.5], [63, 0, 10], [48, -14, 12],
    ],
    // Na het Stadhuis klimt de route over de daken terug naar de piloot.
    terug: [[33, -14, 15], [22, 2, 19], [23, 28, 22], [38, 56, 23.5], [54, 82, 22.5], [66, 106, 18.5], [76, 127, 13.5], [85, 137, 8.5], [94, 134, 4.8]],
    haltes: [['Bostelbrug', 193, 6], ['Lange Tiendeweg', 174, -20.5], ['Achter de Kerk', 134, -49], ['Toren van de Sint-Jan', 50, -53.5], ['Markt', 17, -10], ['Stadhuis', 54, 55], ['Je piloot', 104, 125]],
    opdrachten: [
      { soort: 'iconen', tekst: 'Film het Stadhuis, De Waag en De Zalm', doel: { wat: 'iconen', namen: ['Stadhuis', 'De Waag', 'De Zalm'] } },
      { soort: 'precies', tekst: 'Scheer 80 meter vlak langs gevels of water', doel: { wat: 'rakel', meters: 80, binnen: 1.5 } },
      { soort: 'film', tekst: 'Vlieg een rondje om de toren van de Sint-Jan', doel: { wat: 'rondje', om: 'Toren van de Sint-Jan', x: 49.3, z: 84.9, straal: 34 } },
    ],
  }),
  baan({
    id: 'haven', naam: 'Haven', wat: 'Langs de Visbanken en om de hoogste toren', zwaar: 'Pittig', piloot: { x: 41.2, y: -155, kijkt: 2.4 }, klim: 4.6,
    punten: [
      [36, -150.5, 2.9], [24, -143.5, 3.1], [12, -139.5, 3.4], [2, -144, 3], [-10, -154.5, 2.6], [-22, -165, 2.8], [-35.4, -176.3, 3.2], [-48.8, -189, 2.8], [-60, -198, 2.4], [-72, -207, 2.4],
      [-86, -213.5, 2.8], [-97, -219.5, 5], [-102, -230, 9.5], [-97, -244, 15], [-86, -259, 21], [-75, -272, 26], [-66, -281, 29], [-55, -286, 31.5], [-44, -282, 32.5], [-36, -271, 32.5], [-28, -255, 31],
      [0, -238, 27], [30, -232, 22.5], [58, -227, 18.5], [84, -228, 19.4], [102, -232, 16.4], [121, -242, 9.8], [137, -254, 5.4], [144, -267, 5], [140, -278, 5], [130, -278, 5.2], [124.5, -267, 5.2], [119, -252, 4.8],
      [110, -236, 4.2], [97, -217, 3.8], [81, -197, 3.6], [66, -177, 3.8], [54.5, -163, 4.4], [45, -156, 3.8],
    ],
    haltes: [['Hoornbrug', 13, -139.5], ['Visbanken', -42, -182], ['Gouwekerk', -86, -254], ['De Moriaan', 131, -277], ['Museum Gouda', 78, -193], ['Je piloot', 36, -150.5]],
    opdrachten: [
      { soort: 'iconen', tekst: 'Film de Gouwekerk, De Moriaan en Museum Gouda', doel: { wat: 'iconen', namen: ['Gouwekerk', 'De Moriaan', 'Museum Gouda'] } },
      { soort: 'precies', tekst: 'Vlieg onder het dak van de Visbanken door', doel: { wat: 'onder', plek: 'Visbanken', hoog: 2.72, meters: 10, vakken: [{ a: [-39.2, -170.3], b: [-53.7, -183.3], diep: 3.75 }, { a: [-43.9, -194.4], b: [-31.6, -182.1], diep: 3.6 }] } },
      { soort: 'film', tekst: 'Stijg van het water tot boven de daken, met de Gouwekerk in beeld', doel: { wat: 'kraan', toon: 'Gouwekerk', van: 4.5, tot: 24, sec: 10 } },
    ],
  }),
  baan({
    id: 'stegen', naam: 'Stegen', wat: 'Krap tussen de gevels, langs kapel en poortjes', zwaar: 'Lastig', piloot: { x: 97.6, y: 29.8, kijkt: -0.48 }, strak: true,
    punten: [
      [103, 27, 3.2], [111, 21.5, 3], [117, 20, 2.8], [121.5, 22.4, 2.7], [127.4, 27.2, 2.6], [135.2, 32.2, 2.5], [147, 41.7, 2.5], [158.6, 50.9, 2.6], [163.6, 55.2, 3], [168.2, 55.4, 3.2], [170.8, 51.6, 3.2], [172.4, 45.5, 3], [176.8, 34, 2.9], [184, 22, 2.9], [193, 9, 3], [197.5, -4, 3.3],
      [200.5, -17, 3.5], [203.6, -34, 3.9], [205, -50, 4.2], [206.5, -66, 4.4], [208.5, -82, 4.6], [210.5, -95, 4.6], [208.5, -104.5, 4.7], [200.5, -108, 4.8], [190, -104.5, 4.8], [178, -100.5, 4.4], [165, -101, 4], [150, -104.2, 3.8],
      [136, -108.2, 3.6], [122, -110.2, 3.5], [113, -110.4, 3.5], [104, -110, 3.5], [92.5, -110.4, 3.7], [84.5, -111.8, 3.8], [79.4, -111.7, 3.8], [77, -111.1, 3.9], [75.4, -110.3, 3.9], [73.6, -108.8, 3.9], [69.5, -106.3, 3.9], [54, -104.2, 4], [48.6, -102.8, 4.1], [45, -98.5, 4.1], [41.6, -91, 4.2], [41.2, -83.5, 4.2], [43.3, -77.2, 4.2], [45.2, -71.5, 4.1], [46, -66, 4], [43.2, -61, 4],
      [38.4, -55.1, 4], [32.4, -48.5, 4.1], [26, -40.5, 4.4], [21.5, -30, 5.2], [25, -18.5, 6.8], [37, -13, 8.2], [56, -11, 9.2], [73, -1, 9], [82, 14, 7.8], [92, 26, 5],
    ],
    haltes: [['Stoofsteeg', 140, 36], ['Bostelbrug', 194, 6], ['Jeruzalemkapel', 209, -86], ['Lazaruspoortje', 122, -109], ['Kerksteeg', 34.4, -51], ['Stadhuis', 40, -12], ['Je piloot', 103, 27]],
    opdrachten: [
      { soort: 'iconen', tekst: 'Film het Weeshuis, de Jeruzalemkapel en het Lazaruspoortje', doel: { wat: 'iconen', namen: ['Weeshuis', 'Jeruzalemkapel', 'Lazaruspoortje'] } },
      { soort: 'precies', tekst: 'Vlieg de Stoofsteeg en de Kerksteeg helemaal uit', doel: { wat: 'stegen', stegen: [{ naam: 'Stoofsteeg', a: [120.7, 19.8], b: [159, 52] }, { naam: 'Kerksteeg', a: [42.2, -59.8], b: [26.6, -42.1] }] } },
      { soort: 'film', tekst: 'Kom de Kerksteeg uit met het Stadhuis in beeld', doel: { wat: 'onthulling', steeg: { naam: 'Kerksteeg', a: [42.2, -59.8], b: [26.6, -42.1] }, toon: 'Stadhuis', sec: 5 } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
