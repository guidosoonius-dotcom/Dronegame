// De negen routes door Gouda, van makkelijk naar moeilijk, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230). In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from './baan';
import { kaart, LIJN } from './stad/bieb';
import { kaart as kerk, LIJN as KERKLIJN } from './stad/sintjan';
import { zeg } from './taal';

export type BaanId = 'gracht' | 'haven' | 'kleiweg' | 'turfmarkt' | 'daken' | 'groeneweg' | 'stegen' | 'sintjan' | 'chocola';
export const KORT: Record<BaanId, string> = { gracht: zeg('Gracht', 'Canal'), haven: zeg('Haven', 'Harbour'), kleiweg: 'Kleiweg', stegen: zeg('Stegen', 'Alleys'), turfmarkt: 'Turfmarkt', daken: zeg('Daken', 'Roofs'), groeneweg: zeg('Tuinen', 'Gardens'), sintjan: zeg('Sint-Jan', 'St John\'s'), chocola: zeg('Chocola', 'Cocoa') };
export type Baan = Basis<BaanId>;

/** Door de bibliotheek in de Chocoladefabriek: de maten staan bij het gebouw (src/stad/bieb.ts). */
const binnendoor = LIJN.map(([u, v, h]): [number, number, number] => { const [x, y] = kaart(u, v); return [x, y, h]; });
/** Door de Sint-Janskerk: naar binnen in de zuidbeuk, naar buiten onder de toren (src/stad/sintjan.ts). */
const kerkdoor = KERKLIJN.map(([u, v, h]): [number, number, number] => { const [x, y] = kerk(u, v); return [x, y, h]; });

export const BANEN: Baan[] = [
  baan({
    id: 'gracht', naam: zeg('Gracht en Markt', 'Canal and Markt'), wat: zeg('Over het water, om de toren en over de Markt', 'Over the water, around the tower and across the Markt'), niveau: 0, piloot: { x: 97.4, y: 126.4, kijkt: -0.25 }, til: 0.75, // over de leuning van het eerste bruggetje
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
      { soort: 'iconen', tekst: zeg('Film het Stadhuis, De Waag en De Zalm', 'Film the Town Hall, the Weigh House and De Zalm'), doel: { wat: 'iconen', namen: ['Stadhuis', 'De Waag', 'De Zalm'] } },
      { soort: 'precies', tekst: zeg('Scheer 80 meter vlak langs gevels of water', 'Skim walls or water for 80 metres'), doel: { wat: 'rakel', meters: 80, binnen: 1.5 } },
      { soort: 'film', tekst: zeg('Vlieg een rondje om de toren van de Sint-Jan', 'Fly a circle around St John\'s Tower'), doel: { wat: 'rondje', om: 'Toren van de Sint-Jan', x: 49.3, z: 84.9, straal: 34 } },
    ],
  }),
  baan({
    id: 'haven', naam: zeg('Haven', 'Harbour'), wat: zeg('Langs de Visbanken en om de hoogste toren', 'Past the Fish Market and around the tallest tower'), niveau: 0, piloot: { x: 41.2, y: -155, kijkt: 2.4 }, klim: 4.6,
    punten: [
      [36, -150.5, 2.9], [24, -143.5, 3.1], [12, -139.5, 3.4], [2, -144, 3], [-10, -154.5, 2.6], [-22, -165, 2.8], [-35.4, -176.3, 3.2], [-48.8, -189, 2.8], [-60, -198, 2.4], [-72, -207, 2.4],
      [-86, -213.5, 2.8], [-97, -219.5, 5], [-102, -230, 9.5], [-97, -244, 15], [-86, -259, 21], [-75, -272, 26], [-66, -281, 29], [-55, -286, 31.5], [-44, -282, 32.5], [-36, -271, 32.5], [-28, -255, 31],
      [0, -238, 27], [30, -232, 22.5], [58, -227, 18.5], [84, -228, 19.4], [102, -232, 16.4], [121, -242, 9.8], [137, -254, 5.4], [144, -267, 5], [140, -278, 5], [130, -278, 5.2], [124.5, -267, 5.2], [119, -252, 4.8],
      [110, -236, 4.2], [97, -217, 3.8], [81, -197, 3.6], [66, -177, 3.8], [54.5, -163, 4.4], [45, -156, 3.8],
    ],
    haltes: [['Hoornbrug', 13, -139.5], ['Visbanken', -42, -182], ['Gouwekerk', -86, -254], ['De Moriaan', 131, -277], ['Museum Gouda', 78, -193], ['Je piloot', 36, -150.5]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Gouwekerk, De Moriaan en Museum Gouda', 'Film the Gouwe Church, De Moriaan and Museum Gouda'), doel: { wat: 'iconen', namen: ['Gouwekerk', 'De Moriaan', 'Museum Gouda'] } },
      { soort: 'precies', tekst: zeg('Vlieg onder het dak van de Visbanken door', 'Fly under the roof of the Fish Market'), kort: zeg('Onder de Visbanken', 'Under the Fish Market'), doel: { wat: 'onder', plek: 'Visbanken', hoog: 2.72, meters: 10, vakken: [{ a: [-39.2, -170.3], b: [-53.7, -183.3], diep: 3.75 }, { a: [-43.9, -194.4], b: [-31.6, -182.1], diep: 3.6 }] } },
      { soort: 'film', tekst: zeg('Stijg van het water tot boven de daken, met de Gouwekerk in beeld', 'Climb from the water to above the rooftops, with the Gouwe Church in shot'), doel: { wat: 'kraan', toon: 'Gouwekerk', van: 4.5, tot: 24, sec: 10 } },
    ],
  }),
  baan({ // de winkelstraat uit, langs de toren en de hofjes, over de daken naar de Turfmarkt en tussen de huizen door over het water terug
    id: 'kleiweg', naam: zeg('Kleiweg en hofjes', 'Kleiweg and almshouses'), wat: zeg('Door de winkelstraat naar de Vrouwetoren en twee oude hofjes', 'Up the shopping street to an old tower and two almshouses'), niveau: 0, piloot: { x: 67.9, y: 145, kijkt: 1.2 }, klim: 4.6, accu: 120,
    punten: [
      [70, 150.4, 3.1], [77.4, 157, 3.2], [85.6, 162.4, 3.2], [94.2, 168.7, 3.3], [101, 175.4, 3.4], [102.4, 183.6, 3.6], [97.6, 191.6, 3.8], [89, 194.9, 3.9], [80.6, 191.2, 3.8], [73.4, 184, 3.6], [69, 175.6, 3.5],
      [66.4, 168.2, 3.4], [62, 162.6, 3.4], [55.6, 161.6, 3.4], [48.3, 164.7, 3.4], [39.4, 168.8, 3.4], [30.2, 172.9, 3.4], [20.9, 176.4, 3.4], [12, 178.6, 3.5], [4.6, 182.6, 3.5], [1.2, 190.4, 3.5], [0.2, 201, 3.4],
      [-0.4, 213, 3.3], [-1.3, 226, 3.2], [-2.2, 238, 3.2], [-3.1, 250, 3.2], [-4.1, 262, 3.2], [-4.6, 274, 3.2], [-4.8, 287, 3.3], [-4.5, 298.5, 3.5], [-4.5, 307, 3.6], [-5.7, 311.4, 3.6], [-8.1, 313.8, 3.6],
      [-11.4, 314.6, 3.6], [-15.5, 313, 3.6], [-21, 308.8, 3.6], [-30, 301.3, 3.6], [-42.1, 290.6, 3.6], [-53.8, 280.9, 3.6], [-62.5, 274.5, 3.6], [-71, 269.2, 3.7], [-80.4, 263, 3.8], [-92, 257.4, 4], [-105, 252.2, 4.1],
      [-117, 247.4, 4], [-129.3, 241.3, 3.9], [-143.2, 228.7, 3.7], [-158.7, 216, 3.6], [-174.1, 203.1, 3.5], [-189.2, 190.1, 3.4], [-204.3, 176.9, 3.3], [-220, 164.4, 3.2], [-235.6, 152.1, 3.2], [-251.2, 139.6, 3.2], [-265.9, 125.7, 3.2],
      [-273.4, 119.3, 3.3], [-281.2, 112.9, 3.6], [-290, 106.8, 4.6], [-297.8, 99.8, 6.4], [-302, 91.4, 8.8], [-301.4, 82.6, 11.2], [-296, 74, 13.2], [-287, 65, 14.6], [-276, 56, 15.4], [-263, 46.5, 15.8], [-250, 36, 16],
      [-238, 24.5, 16.6], [-228, 13.5, 17], [-219, 5, 16.8], [-210, 0.6, 14], [-200.5, 2.6, 10], [-190, 10.3, 6.6], [-176, 21.5, 4.3], [-161, 33.4, 4], [-148, 43.4, 3.2], [-135, 52.6, 2.6], [-121, 63.4, 2.5],
      [-107, 74.4, 2.5], [-94, 84.4, 2.9], [-82, 94, 3.7], [-72, 102.4, 4.1], [-62, 110.4, 3.8], [-52, 117.6, 3.1], [-40, 126.6, 2.8], [-27, 136.4, 3], [-14, 146.6, 3.6], [-4, 153.2, 4.2], [5, 156.6, 4.5],
    ],
    terug: [[13, 156.4, 4.1], [21, 155.4, 3.7], [28.5, 154.2, 3.6], [36, 152.6, 3.7], [43, 150, 3.3], [49.5, 148.2, 3], [56.5, 146.3, 2.9], [63.5, 146.3, 3]],
    haltes: [['Agnietenkapel', 94.2, 168.7], ['Kleiweg', -1.3, 226], ['Kleiwegstraat', -42.1, 290.6], ['Vrouwetoren', -129.3, 241.3], ['Hofje van Cincq', -265.9, 125.7], ['Hofje van Letmaet', -281.2, 112.9], ['Turfmarkt', -190, 10.3], ['Vrouwebrug', -72, 102.4], ['Je piloot', 70, 150.4]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Vrouwetoren en de hofjes van Cincq en Letmaet', 'Film Our Lady\'s Tower and the Cincq and Letmaet almshouses'), doel: { wat: 'iconen', namen: ['Vrouwetoren', 'Hofje van Cincq', 'Hofje van Letmaet'] } },
      { soort: 'precies', tekst: zeg('Vlieg het smalle water achter de huizen helemaal uit', 'Fly all the way along the narrow canal behind the houses'), kort: zeg('Het smalle water', 'The narrow canal'), doel: { wat: 'stegen', stegen: [{ naam: 'Smalle water', a: [10, 156.4], b: [62, 146.6], top: 5.4, bord: 6.4, hoe: 'over' }] } },
      { soort: 'film', tekst: zeg('Stijg na de hofjes tot boven de daken, met de Sint-Jan in beeld', 'Climb past the almshouses to above the rooftops, with St John\'s in shot'), merk: zeg('Stijg tot boven de daken', 'Climb above the rooftops'), hoog: 12, kort: zeg('Stijgshot Sint-Jan', 'Rising shot, St John\'s'), doel: { wat: 'kraan', toon: 'Toren van de Sint-Jan', van: 5, tot: 14.4, sec: 10, ver: 420, bij: [-297, 78] } },
    ],
  }),
  baan({ // ruim een kilometer: zonder gas ben je niet voor het eind van je accu terug
    id: 'turfmarkt', naam: zeg('Turfmarkt en Gouwe', 'Turfmarkt and Gouwe'), wat: zeg('Laag en hard over de lange grachten', 'Low and fast along the great canals'), niveau: 1, piloot: { x: -9.6, y: 152.6, kijkt: -2.38 }, klim: 4.6, zicht: 0.26, gas: true,
    punten: [
      [-16, 146.5, 3.4], [-27, 136.5, 3], [-40, 126.5, 2.8], [-53, 117, 3.1], [-63, 110, 3.8], [-72, 102.5, 4.1], [-82, 94, 3.7], [-94, 84.5, 2.8], [-107, 74.5, 2.4], [-121, 65, 2.4], [-135, 54, 2.5], [-148, 43.5, 3], [-161, 34, 3.9],
      [-175, 22.5, 2.9], [-189, 11.5, 2.4], [-203, 1, 2.4], [-217, -9, 2.4], [-231, -19.5, 2.4], [-245, -30, 2.6], [-257, -40, 3], [-266, -50, 3.7], [-270.5, -61, 4], [-269, -73, 3.4], [-264.5, -85, 2.9],
      [-256, -97, 2.5], [-245, -109, 2.4], [-233, -121.5, 2.5], [-222, -134, 3], [-213, -146, 3.8], [-205, -156, 3.8], [-194, -167.5, 2.8], [-181, -179.5, 2.4], [-167, -191, 2.4], [-152, -202, 2.4], [-136, -210.5, 2.5], [-119, -216.5, 2.5], [-102, -217, 2.6],
      [-86, -212.5, 2.6], [-72, -206, 2.5], [-60, -198, 2.5], [-48.8, -189, 2.8], [-35.4, -176.3, 3.2], [-22, -165, 2.8], [-10, -154.5, 2.7], [1, -145, 3.2], [8.5, -136, 4.2], [12.5, -125, 5.2],
      [16.5, -112, 6], [17.5, -100, 6.2], [16.4, -84, 6], [16.4, -68, 6], [17.3, -54, 6.3], [20, -42, 7], [23, -28, 8], [22.5, -14, 8.5], [19.5, 0, 8], [18.6, 14, 7.6], [19.5, 28, 7.4], [23, 42, 8.2],
    ],
    // Van de Markt over de daken van de Hoogstraat terug naar het begin van de gracht.
    terug: [[28, 56, 11.5], [34, 72, 16], [37, 90, 19.8], [34, 110, 21.2], [29, 130, 20.6], [22, 146, 18.2], [13, 157, 14.6], [2, 160, 10.6], [-8, 153.5, 6.2]],
    haltes: [['Vrouwebrug', -72, 102.5], ['Trappenbrug', -161, 34], ['Turfbrug', -270.5, -61], ['Sint-Joostkapel', -207, -153.5], ['Visbanken', -42, -182], ['Markt', 19.5, 0], ['Je piloot', -16, 146.5]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Sint-Joostkapel, de Oud-Katholieke kerk en de Visbanken', 'Film St Joost\'s Chapel, the Old Catholic Church and the Fish Market'), doel: { wat: 'iconen', namen: ['Sint-Joostkapel', 'Oud-Katholieke kerk', 'Visbanken'] } },
      { soort: 'precies', tekst: zeg('Vlieg 150 meter aan één stuk vol gas, laag over het water', 'Fly 150 metres at full throttle in one go, low over the water'), doel: { wat: 'sprint', meters: 150, snel: 16, hoog: 5, breed: 11, langs: [[[-10, 151], [-72, 102.5], [-161, 34], [-262, -46]], [[-270, -61], [-264, -86], [-213, -146], [-152, -202], [-119, -216.5], [-86, -212.5], [-48.8, -189], [1, -145]]] } },
      { soort: 'film', tekst: zeg('Volg de Gouwe met de toren van de Gouwekerk in beeld', 'Follow the Gouwe with the tower of the Gouwe Church in shot'), doel: { wat: 'volg', toon: 'Gouwekerk', meters: 80, hoog: 7, ver: 280, langs: [[-270, -61], [-264, -86], [-213, -146], [-152, -202], [-119, -216.5]], breed: 12 } },
    ],
  }),
  baan({
    id: 'daken', naam: zeg('Daken en torens', 'Rooftops and towers'), wat: zeg('Met een duik op de Markt en over de Sint-Jan', 'With a dive onto the Markt and a pass over St John\'s'), niveau: 1, piloot: { x: 101.8, y: 130.4, kijkt: 2.5 }, klim: 5.6, zicht: 0.2,
    punten: [
      [95, 133, 3.6], [84.5, 138.6, 6.4], [75, 137, 11], [69, 128, 15.5], [66.5, 116, 19.5], [66, 103, 22.8], [64, 91, 23.8], [61.5, 81, 20.7], [57.6, 71, 16.5], [54.2, 61.5, 12.2], [53.2, 53, 8.9], [58.5, 45.8, 7.2], [66.4, 38, 6.8],
      [71, 20, 8], [67.5, 6, 11.8], [59.5, -7, 16.6], [48.5, -18.5, 21.8], [38, -31, 27], [30, -45, 31.6], [24.5, -60, 35.2], [23, -76, 37.6], [26, -92, 38.2], [35, -105, 38.2], [49, -111, 38], [63, -107, 37.6], [76, -99, 36.8],
      [89, -92, 35.4], [102, -85, 34.2], [116, -77.5, 33.2], [130, -75.5, 32.4], [145, -78, 31.6], [158, -81.5, 30], [168, -83.5, 26.6], [178, -84, 22.6], [189, -81.6, 18], [198, -75.5, 12.6], [202.6, -65.5, 8.2], [203, -54, 5.6],
      [201.2, -40, 4.8], [200.3, -26, 4.4], [199, -12, 4.1], [195, 1.5, 3.8], [189.5, 13, 3.6], [180, 25, 3.5], [167, 46, 3.5], [153, 71, 3.5], [138, 93, 3.5], [122, 111, 3.5], [112.6, 119, 3.5], [103.6, 126.4, 3.5],
    ],
    haltes: [['Markt', 58, 55], ['Toren van de Sint-Jan', 23.5, -80], ['Sint-Janskerk', 116, -77.5], ['Bostelbrug', 194, 4], ['Je piloot', 95, 133]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Agnietenkapel, Arti Legi en de Sint-Janskerk', 'Film St Agnes Chapel, Arti Legi and St John\'s Church'), doel: { wat: 'iconen', namen: ['Agnietenkapel', 'Arti Legi', 'Sint-Janskerk'] } },
      { soort: 'precies', tekst: zeg('Zweef met je rem ingedrukt vijf tellen langs het carillon', 'Hold the brake and drift past the carillon for five seconds'), doel: { wat: 'zweef', om: 'Toren van de Sint-Jan', x: 49.3, z: 84.9, straal: 34, laag: 28, traag: 7.6, sec: 5 } },
      { soort: 'film', tekst: zeg('Duik van boven de daken de Markt op, met het Stadhuis in beeld', 'Dive from above the rooftops onto the Markt, with the Town Hall in shot'), doel: { wat: 'duik', toon: 'Stadhuis', van: 21, tot: 10, sec: 5 } },
    ],
  }),
  baan({ // om het plantsoen de Groeneweg in, over het hofje en de daken, en door de stille museumtuin langs de kerk terug
    id: 'groeneweg', naam: zeg('Tuinen achter de kerk', 'Gardens behind the church'), wat: zeg('Over een hofje uit 1692 en door de stille museumtuin', 'Over an almshouse from 1692 and through the quiet museum garden'), niveau: 1, piloot: { x: 166.4, y: -97.4, kijkt: -0.55 }, klim: 4.6,
    punten: [
      [172, -100.8, 3.2], [182, -102.7, 4.35], [192, -101.7, 4.6], [200.4, -96.4, 4.6], [206.4, -88.2, 4.6], [210.4, -79, 4.5], [214.8, -70, 4.2], [221.6, -62, 4.2], [230.4, -54.6, 4.2], [240.8, -49.6, 4.1], [251.6, -48.2, 3.8],
      [261, -49.6, 3.7], [267.4, -54.6, 3.6], [270.2, -63, 3.6], [270.9, -74, 3.5], [272, -85.4, 3.6], [274.4, -96.4, 3.6], [276.2, -108, 3.7], [277.2, -119, 4], [276.9, -129, 5.4], [273.6, -137.6, 7.8], [267, -143, 8.3],
      [259, -144.8, 6.4], [251, -145, 5.4], [243.5, -145.8, 6.4], [236, -147.6, 9.4], [229.4, -149.6, 12.2], [222, -151, 14], [213.5, -151, 14.8], [204, -150, 14.2], [195, -147.8, 13.6], [185.5, -143.8, 13], [176, -138.6, 12],
      [167.4, -133.4, 9.8], [159.4, -128.6, 7], [151.5, -124.2, 4.8], [144.2, -120.4, 3.8], [136.6, -118, 3.5], [131.7, -121.4, 3.4], [122.9, -122.2, 3.4], [117.9, -125.2, 3.4], [108.2, -128.3, 3.4], [97.3, -129.4, 3.4], [89.8, -126.4, 3.4],
      [85.1, -120.3, 3.4], [82.1, -118.9, 3.4], [86.9, -115.4, 3.4], [93.5, -111, 3.4], [104, -111.2, 3.4], [112, -111.2, 3.4], [120, -111.3, 3.4],
    ],
    terug: [[128.4, -110, 3.4], [138, -107.6, 3.3], [149, -105.2, 3.2], [160.6, -102.4, 3.2]],
    haltes: [['Willem Vroesentuin', 200.6, -95.8], ['Raoul Wallenbergplantsoen', 230.4, -54.6], ['Latijnse School', 276.2, -108], ['Swanenburghshofje', 259, -144.8], ['Spieringstraat', 222, -151], ['Museumtuin', 116, -127.4], ['Lazaruspoortje', 120, -111.3], ['Je piloot', 172, -100.8]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Latijnse School, het Swanenburghshofje en het Lazaruspoortje', 'Film the Latin School, the Swanenburgh almshouses and the Lazarus Gate'), doel: { wat: 'iconen', namen: ['Latijnse School', 'Swanenburghshofje', 'Lazaruspoortje'] } },
      { soort: 'precies', tekst: zeg('Vlieg laag door de museumtuin en door het straatje achter de kerk', 'Fly low through the museum garden and the lane behind the church'), kort: zeg('Museumtuin en straatje', 'Museum garden and lane'), doel: { wat: 'stegen', stegen: [{ naam: 'Museumtuin', a: [121.5, -126.2], b: [95, -126.8], top: 6, bord: 5.6 }, { naam: 'Achter de Kerk', a: [93, -110.6], b: [126, -110.8], top: 6, bord: 5.6 }] } },
      { soort: 'film', tekst: zeg('Duik van de daken de tuinen in, met de Sint-Jan in beeld', 'Dive from the rooftops into the gardens, with St John\'s in shot'), merk: zeg('Duik de tuinen in', 'Dive into the gardens'), hoog: 14, doel: { wat: 'duik', toon: 'Sint-Janskerk', van: 10.5, tot: 5, sec: 7, bij: [162, -130] } },
    ],
  }),
  baan({
    id: 'stegen', naam: zeg('Stegen', 'Alleys'), wat: zeg('Krap tussen de gevels, langs kapel en poortjes', 'A tight squeeze between the walls, past a chapel and old gates'), niveau: 2, piloot: { x: 97.6, y: 29.8, kijkt: -0.48 }, strak: true,
    punten: [
      [103, 27, 3.2], [111, 21.5, 3], [117, 20, 2.8], [121.5, 22.4, 2.7], [127.4, 27.2, 2.6], [135.2, 32.2, 2.5], [147, 41.7, 2.5], [158.6, 50.9, 2.6], [163.6, 55.2, 3], [168.2, 55.4, 3.2], [170.8, 51.6, 3.2], [172.4, 45.5, 3], [176.8, 34, 2.9], [184, 22, 2.9], [193, 9, 3], [197.5, -4, 3.3],
      [200.5, -17, 3.5], [203.6, -34, 3.9], [205, -50, 4.2], [206.5, -66, 4.4], [208.5, -82, 4.6], [210.5, -95, 4.6], [208.5, -104.5, 4.7], [200.5, -108, 4.8], [190, -104.5, 4.8], [178, -100.5, 4.4], [165, -101, 4], [150, -104.2, 3.8],
      [136, -108.2, 3.6], [122, -110.2, 3.5], [113, -110.4, 3.5], [104, -110, 3.5], [92.5, -110.4, 3.7], [84.5, -111.8, 3.8], [79.4, -111.7, 3.8], [77, -111.1, 3.9], [75.4, -110.3, 3.9], [73.6, -108.8, 3.9], [69.5, -106.3, 3.9], [54, -104.2, 4], [48.6, -102.8, 4.1], [45, -98.5, 4.1], [41.6, -91, 4.2], [41.2, -83.5, 4.2], [43.3, -77.2, 4.2], [45.2, -71.5, 4.1], [46, -66, 4], [43.2, -61, 4],
      [38.4, -55.1, 4], [32.4, -48.5, 4.1], [26, -40.5, 4.4], [21.5, -30, 5.2], [25, -18.5, 6.8], [37, -13, 8.2], [56, -11, 9.2], [73, -1, 9], [82, 14, 7.8], [92, 26, 5],
    ],
    haltes: [['Stoofsteeg', 140, 36], ['Bostelbrug', 194, 6], ['Jeruzalemkapel', 209, -86], ['Lazaruspoortje', 122, -109], ['Kerksteeg', 34.4, -51], ['Stadhuis', 40, -12], ['Je piloot', 103, 27]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Weeshuis, de Jeruzalemkapel en het Lazaruspoortje', 'Film the Orphanage, the Jerusalem Chapel and the Lazarus Gate'), doel: { wat: 'iconen', namen: ['Weeshuis', 'Jeruzalemkapel', 'Lazaruspoortje'] } },
      { soort: 'precies', tekst: zeg('Vlieg de Stoofsteeg en de Kerksteeg helemaal uit', 'Fly all the way through Stoofsteeg and Kerksteeg'), doel: { wat: 'stegen', stegen: [{ naam: 'Stoofsteeg', a: [120.7, 19.8], b: [159, 52] }, { naam: 'Kerksteeg', a: [42.2, -59.8], b: [26.6, -42.1] }] } },
      { soort: 'film', tekst: zeg('Kom de Kerksteeg uit met het Stadhuis in beeld', 'Leave Kerksteeg with the Town Hall in shot'), doel: { wat: 'onthulling', steeg: { naam: 'Kerksteeg', a: [42.2, -59.8], b: [26.6, -42.1] }, toon: 'Stadhuis', sec: 5 } },
    ],
  }),
  baan({ // de Wijdstraat uit, de kerk door, en door de Kerksteeg terug naar de Markt
    id: 'sintjan', naam: zeg('Door de Sint-Jan', 'Through St John\'s'), wat: zeg('De kerk in, langs de Goudse Glazen en onder het orgel door', 'Into the church, past the Gouda Windows and out beneath the organ'), niveau: 2, piloot: { x: 20.9, y: -48.4, kijkt: -2.72 }, klim: 4.6, strak: true, tussen: 9, accu: 90,
    punten: [
      [17.3, -50, 3], [16.7, -58, 2.9], [16.4, -68, 2.8], [16.3, -79, 2.7], [16.3, -90, 2.6], [17, -99, 2.6], [19.6, -105, 2.6], [24.4, -107.2, 2.5], [30.2, -105.8, 2.4], [35.8, -103.6, 2.3], [40.9, -101.1, 2.2], [44.4, -99.9, 2.15], [46.2, -95.5, 2.05], // ruim om de hoek, zodat je recht voor de deur uitkomt
      ...kerkdoor,
      [42.9, -84.3, 2.05], [41.4, -82.6, 2.2], [40.9, -80.2, 2.4], [41.7, -77.5, 2.7], [43.4, -74.7, 3], [45.2, -71.5, 3.3], [46.2, -68, 3.5], [46, -64.8, 3.6], [43.6, -61.5, 3.6], [40.2, -57.2, 3.6], [36.8, -53, 3.7], [32.6, -48.4, 3.8], [27.4, -44.6, 3.9], [22.4, -44, 3.7], [18.8, -46.2, 3.3],
    ],
    haltes: [['Wijdstraat', 16.4, -68], ['Torenstraat', 33, -104.6], ['Zuidbeuk', ...kerk(20, 10.3)], ['Goudse Glazen', ...kerk(74, 4)], ['Kooromgang', ...kerk(98, -9.9)], ['Koorhek', ...kerk(79.5, 0)], ['Orgel', ...kerk(10.5, 0)], ['Kerksteeg', 41, -58.2], ['Je piloot', 17.3, -50]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Goudse Glazen, het koorhek en het orgel', 'Film the Gouda Windows, the choir screen and the organ'), doel: { wat: 'iconen', namen: ['Goudse Glazen', 'Koorhek', 'Orgel'] } },
      { soort: 'precies', tekst: zeg('Vlieg door het koorhek en onder het orgel door naar buiten', 'Fly through the choir screen, then out beneath the organ'), kort: zeg('Door koorhek en orgel', 'Choir screen and organ'), doel: { wat: 'stegen', stegen: [{ naam: 'Koorhek', a: kerk(86.5, 0), b: kerk(73.5, 0), top: 3.75, bord: 5.9 }, { naam: 'Onder het orgel', a: kerk(14, 0), b: kerk(-3.8, 0), top: 4.6, bord: 5 }] } },
      { soort: 'film', tekst: zeg('Stijg na het koorhek op, met het orgel in beeld', 'Climb after the choir screen, with the organ in shot'), merk: zeg('Stijg op naar het orgel', 'Climb towards the organ'), hoog: 11, doel: { wat: 'kraan', toon: 'Orgel', van: 3.4, tot: 7.6, sec: 9 } },
    ],
  }),
  baan({ // de stad uit over de Lange Tiendeweg, door de bibliotheek heen, en laag over de singel terug
    id: 'chocola', naam: zeg('Chocoladefabriek', 'Chocolate Factory'), wat: zeg('Dwars door de bibliotheek in de oude chocoladefabriek', 'Right through the library in the old chocolate factory'), niveau: 2, piloot: { x: 206.4, y: -4.7, kijkt: 0.8 }, klim: 4.6, strak: true, tussen: 9, accu: 100,
    punten: [
      [212, 1.4, 3], [220, 5.6, 2.9], [228.5, 10.4, 2.8], [237, 16.2, 2.8], [245, 22, 2.8], [255.5, 30, 2.9], [265.5, 38.4, 3], [278, 47.6, 3], [290, 57, 3], [301, 65.2, 3], [313, 74.4, 3], [320, 79.4, 3.1], [331, 86, 3.4], [343, 92.6, 3.7], [353.5, 98, 3.7], [363, 102.2, 3.6], [372, 104.3, 3.4], [380, 103.2, 3.1], [388, 99, 2.9], [397.5, 93.2, 2.7], [409, 87.8, 2.5], [421, 85.2, 2.3],
      ...binnendoor,
      [426, 94.4, 11.8], [412, 90, 14], [398, 82, 14.6], [385, 71.5, 12.2], [374.5, 60, 8.4], [367, 47, 4.8], [364, 33, 3], [364.5, 18, 2.5], [366.5, 3, 2.4], [368.4, -12, 2.4], [369.6, -25, 2.6], [366.8, -36, 3.2], [359, -43.4, 3.7], [348.5, -45.6, 3.8], [336, -45.2, 3.8], [323, -43, 3.8],
      [310, -40, 3.8], [296, -39, 3.8], [281, -40, 3.7], [266, -41.4, 3.6], [250, -40.6, 3.2], [236, -40.2, 3], [225, -41, 3.8], [215, -41.6, 5.4], [207.4, -39, 6], [202.8, -32, 5.7], [201, -23, 4.8], [199.5, -13.5, 4], [200.6, -6.6, 3.4], [205, -1.8, 3.1],
    ],
    haltes: [['Lange Tiendeweg', 255.5, 30], ['Tiendewegbrug', 343, 92.6], ['Chocoladefabriek', 433.7, 84.8], ['Kruim', 453.4, 87.5], ['Dakterras', 436.3, 95.1], ['Houtmansplantsoen', 366.5, 3], ['Raoul Wallenbergplantsoen', 234, -40.2], ['Je piloot', 212, 1.4]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film De Doelen, het regenboogpad en de Chocoladefabriek', 'Film De Doelen, the rainbow crossing and the Chocolate Factory'), doel: { wat: 'iconen', namen: ['De Doelen', 'Regenboogpad', 'Chocoladefabriek'] } },
      { soort: 'precies', tekst: zeg('Vlieg de grote trap op en onder de pergola door naar buiten', 'Fly up the big stairs, then out underneath the pergola'), kort: zeg('Trap en pergola', 'Stairs and pergola'), doel: { wat: 'stegen', stegen: [{ naam: 'Grote trap', a: kaart(17.5, 46.4), b: kaart(17.5, 33.2), bord: 3.1, hoe: 'over' }, { naam: 'Pergola', a: kaart(7, 56), b: kaart(-4, 60.6), top: 12.6, bord: 11.7, hoe: 'onder' }] } },
      { soort: 'film', tekst: zeg('Verlaat het dakterras met de Sint-Jan recht voor je neus', 'Leave the roof terrace with St John\'s Church straight ahead'), merk: zeg('Dakterras', 'Roof terrace'), kort: zeg('Sint-Jan onthuld', 'St John\'s revealed'), doel: { wat: 'onthulling', toon: 'Toren van de Sint-Jan', ver: 470, sec: 7, steeg: { naam: 'Dakterras', a: kaart(7.5, 38), b: kaart(7.5, 57), top: 13, hoe: 'over' } } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
