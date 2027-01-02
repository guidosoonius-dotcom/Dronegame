// De vlucht door 1670: over de Gouwe naar de stadsmuur, door de boog voor de schepen, langs het Nonnenwater en het Raam, onder het huis van een pottenbakker door, onder het dak van de Visbanken en onder de Donkere Sluis, om de Sint-Jan heen, dwars door de Waag en ten slotte om het stadhuis.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230), net als in het Gouda van nu. In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'toen1670';
export const KORT: Record<BaanId, string> = { toen1670: '1670' };
export type Baan = Basis<BaanId>;

/** Het midden van het Raam: daar loopt de pijpmaker met zijn pot naar de oven. */
export const RAAM: [x: number, y: number][] = [[-354.5, -121], [-335, -145], [-315, -170], [-295, -194.5], [-274, -218.5], [-253.5, -239], [-240, -250]];
export const BANEN: Baan[] = [
  baan({
    id: 'toen1670', naam: zeg('Donderdag, mei 1670', 'Thursday, May 1670'), wat: zeg('Van de Gouwe door de Waag naar het ooievaarsnest', 'From the Gouwe through the Weigh House to the stork\'s nest'), zwaar: zeg('Pittig', 'Spicy'), piloot: { x: -561, y: -40, kijkt: 0.87 }, klim: 3, accu: 178, zicht: 0.8, strak: true,
    punten: [
      // de Gouwe buiten de muur: achter de trekschuit aan, onder de Jan Kattenbrug door
      [-556, -34, 2.6], [-548, -24.5, 2.9], [-540, -14, 3.3], [-531, -2, 3.8], [-522, 9.5, 4.2], [-512, 21.5, 4.2], [-501.5, 33, 3.8], [-490.5, 42.5, 3], [-480, 48.8, 2.2], [-468.5, 52, 1.9], [-456.5, 54.5, 2.3], [-445.5, 54.5, 2.8], [-435, 50.5, 2.6],
      // door de boog in de stadsmuur
      [-427, 45.8, 2.1], [-420.5, 40.8, 1.9], [-413.5, 35.6, 2], [-404, 29.5, 2.5], [-392, 21.5, 3.2], [-380, 12, 3.6], [-368, 1, 3.4], [-356, -9.5, 3.2], [-345, -19.5, 3.6],
      // over de Nonnenbrug het Nonnenwater in
      [-335, -29, 4.5], [-327, -38.5, 5.4], [-324, -48, 5.6], [-329, -56, 4.8], [-337.5, -63, 3.6], [-347, -71, 2.7], [-357, -80, 2.3], [-364.5, -89.5, 2.2], [-367, -100, 2.3], [-362.5, -110.5, 2.5],
      // het Raam
      [-354.5, -121, 2.8], [-345, -132.5, 3.4], [-335, -145, 4.2], [-325, -157.5, 4.8], [-315, -170, 4.6], [-305, -182.5, 3.8], [-295, -194.5, 3], [-284.5, -206.5, 2.6], [-274, -218.5, 2.6], [-263.5, -229.5, 3.2], [-253.5, -239, 4.4], [-243.5, -247, 5], [-234, -252, 4], [-226.5, -256.5, 2.6],
      // onder een huis door het erf van de pottenbakker op
      [-224.3, -262.5, 1.9], [-227.6, -268.8, 1.75], [-232.4, -275.1, 1.75], [-237.2, -281.4, 1.9], [-241, -289, 2.6], [-241.5, -298.5, 3.6], [-237.5, -308, 4.4], [-229.5, -315.5, 4.6], [-219.5, -318.8, 4], [-209, -316, 3.2], [-199, -309.9, 2.9], [-189.5, -304.2, 2.9], [-180, -299.5, 3.2],
      // over de Schoonbrug en door de Keizerstraat
      [-170, -301.5, 3.8], [-160.5, -308.5, 4.8], [-151.5, -315.5, 5.6], [-143.5, -318.8, 5.8], [-136.5, -315.9, 5.2], [-130.6, -309.6, 4.4], [-123, -303.1, 3.6], [-116, -296.6, 3.2], [-108, -289.2, 3.4], [-102, -283.2, 4.2], [-99, -277.4, 5.2], [-101.2, -271.8, 5.4], [-104.6, -266.2, 4.8], [-108.6, -257.6, 3.9], [-112.2, -250, 3.5], [-114.8, -242, 3.8], [-113.2, -232.6, 4.8], [-105, -226.4, 5.2],
      // tussen de visbanken door
      [-95, -224, 4.4], [-85, -224, 3.2], [-75.8, -221.6, 2.3], [-68, -219, 1.9], [-60.5, -214, 1.8], [-52.5, -207.75, 1.8], [-44.5, -201.5, 1.8], [-36.5, -195.25, 1.8], [-28.5, -189, 2], [-23.5, -182.2, 3], [-19.6, -173.2, 4.2], [-14.4, -163.3, 4.8], [-6, -154, 5], [1.5, -145.5, 5.2],
      // over de Hoornbrug en het gewelf van de Donkere Sluis in
      [10.5, -139, 4.6], [20, -136.2, 2.6], [28.5, -138.8, 1], [35.5, -144.8, 0.6], [42, -150.9, 0.6], [48.5, -157, 0.7], [55.5, -163.6, 1.4],
      // langs de stadskraan naar de Molenwerf
      [63, -171, 2.6], [71, -179.5, 4.2], [79.5, -187.5, 6], [88.5, -194, 7], [97.5, -196, 6.4], [106.6, -190.8, 5], [115, -183.1, 4], [123.4, -175.3, 3.6], [131.8, -167.4, 3.8], [138, -161, 4], [137.5, -153, 4.2],
      // achter de Sint-Jan langs
      [132, -145.5, 4.4], [128.6, -136.5, 4.8], [130.5, -126.5, 5.6], [138, -119.5, 6.8], [148.5, -114.5, 8.2], [159.5, -109, 9.4], [168, -101, 9.6], [171.5, -90, 8.4], [171.8, -78, 6.4], [173, -66.5, 4.6], [179.5, -57.5, 3.4], [189.3, -51.4, 3], [197.5, -45.5, 3],
      // over en onder de bruggen van de Zeugstraat
      [199, -35.5, 3.2], [197, -24.5, 3.8], [194, -13.5, 4.5], [192.4, -2.5, 4.3], [188.5, 8.5, 4.2], [183, 19, 4.4], [177, 29.5, 3.6], [170.5, 40, 2], [164, 50.5, 0.9], [157.5, 61, 0.9], [151, 71.5, 2], [144, 82.5, 3.2], [137, 93.5, 3.8], [128.5, 105, 3.8], [118.5, 116, 3.8], [107, 126, 4.6], [95.5, 132.5, 4.8], [85, 135.4, 3.8],
      // van achteren de Waag in en er aan de voorkant weer uit
      [77.2, 131, 2.8], [73.9, 121.5, 2.1], [72.1, 112.5, 1.95], [70.95, 106.5, 1.9], [70.15, 101.2, 1.9], [70.5, 96.9, 1.95], [71, 93.9, 2], [69.6, 91.3, 1.95], [67.6, 88.9, 1.9], [66.3, 85.6, 1.9], [64.3, 79.8, 2.1],
      // over de Markt, om de achterkant van het stadhuis omhoog naar de ooievaar
      [61, 71.5, 3], [55.5, 62.5, 4.4], [46.5, 55.5, 6.2], [36.5, 48.5, 8.6], [28.5, 39.5, 11.4], [24.6, 28.5, 14.6], [24.6, 16.5, 17.8], [28.2, 4.8, 20.6], [35.6, -4.2, 22.8], [45, -5, 24.4], [50.6, 2, 25.2], [49.2, 11, 25.4], [47.6, 19, 25.2], [48.2, 27, 25.2], [49.9, 34.6, 25.3],
    ],
    terug: [[50, 43, 26], [43, 50, 26.5], [20, 52, 26], [-30, 44, 25], [-100, 30, 25], [-180, 14, 25], [-260, -2, 25], [-340, -14, 25], [-420, -30, 24], [-490, -40, 19], [-535, -62, 13], [-566, -74, 8.6], [-576, -66, 5.6], [-568, -49, 3.6]],
    haltes: [['Stadsmuur', -420, 41], ['Nonnenwater', -357, -80], ['Raam', -305, -182], ['Pottenbakker', -232, -275], ['Keizerstraat', -116, -297], ['Visbanken', -44, -200], ['Donkere Sluis', 42, -151], ['Stadskraan', 88, -194], ['Sint-Jan', 168, -101], ['Waag', 70, 97], ['Stadhuis', 50, 35], ['Je piloot', -556, -34]],
    opdrachten: [
      { soort: 'precies', tekst: zeg('De mast moet plat: vlieg vlak achter het schip aan door de boog in de stadsmuur', 'Mast down: follow close behind the ship through the arch in the town wall'), kort: zeg('De mast moet plat', 'Mast down'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Boog in de stadsmuur', 'Arch in the town wall'), a: [-427.5, 46.5], b: [-411, 33.5], top: 5.6 }] } },
      { soort: 'film', tekst: zeg('Volg de pijpen: blijf laag achter de dragers op het Raam', 'Follow the pipes: stay low behind the carriers on the Raam'), kort: zeg('Volg de pijpen', 'Follow the pipes'), merk: zeg('Laag over het water van het Raam', 'Low over the water of the Raam'), hoog: 5, doel: { wat: 'volg', toon: 'Raam', meters: 90, hoog: 7, ver: 400, langs: RAAM, breed: 11 } },
      { soort: 'precies', tekst: zeg('Tussen de schalen door: vlieg door de Waag zonder een touw te raken', 'Between the scales: fly through the Weigh House without touching a rope'), kort: zeg('Tussen de schalen door', 'Between the scales'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Waag', 'Weigh House'), a: [71.2, 100.6], b: [66.5, 86.3], top: 5 }] } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
