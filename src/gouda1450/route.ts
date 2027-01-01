// De vlucht door 1450: van buiten de stad recht de Dijkspoort door, langs de binnenkant van de muur, de Haven in, over de achtererven, over de daken, onder de sluisdeur door, om de toren van de Sint-Jan en de Markt op. Daarna over de daken en de stadsmuur terug.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230), net als in het Gouda van nu. In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'toen1450';
export const KORT: Record<BaanId, string> = { toen1450: '1450' };
export type Baan = Basis<BaanId>;

/** De lijn over het midden van de Haven, van de havenmond tot vlak voor de sluis. */
export const HAVEN: [x: number, y: number][] = [[250, -482], [249, -470], [237.5, -450], [221.5, -420], [202.7, -390], [186, -360], [170.7, -330], [152.5, -300], [138.7, -270], [122.5, -240], [109, -220], [92, -200], [72, -180], [40.5, -150], [32, -144.5]];
export const BANEN: Baan[] = [
  baan({
    id: 'toen1450', naam: zeg('Donderdag, oktober 1450', 'Thursday, October 1450'), wat: zeg('Van de IJssel door de Haven naar de Markt', 'From the river IJssel through the harbour to the Markt'), zwaar: zeg('Pittig', 'Spicy'), piloot: { x: -106, y: -562.5, kijkt: 1.25 }, klim: 3, accu: 118, zicht: 0.8,
    punten: [
      // de voorstad, dan een duik de Dijkspoort door
      [-100, -561, 2.6], [-90, -558.4, 2.8], [-79, -555, 3], [-65, -550.5, 3.2], [-46, -544, 3.6], [-28, -537, 4.4], [-10, -530.5, 5.8], [8, -526.5, 7], [26, -523.5, 7.2], [44, -519, 6.2], [60, -515, 4.8], [76, -510.8, 3.8], [92, -506.6, 3.3], [105, -503.3, 3.1], [118, -500, 3.1], [127, -497.7, 3.2],
      // langs de binnenkant van de muur, door het gat weer naar de kade, onder de mastkraan
      [140, -494.8, 4], [154, -493, 4.8], [167, -493.6, 5], [177, -497, 4.4], [184.5, -502.5, 3.8], [190.5, -509, 3.7], [199, -514.5, 4], [211, -518, 4.6], [225, -520.5, 5], [239, -519, 4.8], [250, -511.5, 4.2], [254.5, -500, 3.8], [253, -487, 3.6], [248.5, -471, 3.6],
      // de Haven in: over de brug, laag tussen de masten door, en scherp om de toren van de kapel
      [239, -451.5, 4], [230.5, -436, 5], [221.5, -421, 5.4], [212, -405.5, 4.2], [202.5, -389.5, 2.8], [193.5, -373, 2.4], [186, -357.5, 2.8], [179.5, -344, 3.6], [173, -330, 4.4], [166, -316, 5.2], [159.5, -304, 5.8], [152.7, -294.9, 5.8], [144.4, -291.6, 5.5], [135.7, -293.9, 5.2],
      // de achtererven op, tussen schuren en mesthopen door
      [125.7, -299.5, 4.6], [115, -302, 3.6], [104, -298, 3.6], [95, -289, 3.6], [87.5, -277, 3.6], [82.5, -264, 3.6], [76, -251, 3.8], [69.5, -240, 4.8],
      // over de daken, en met een duik weer de Haven in
      [66.5, -229, 7.6], [70, -219.5, 10.8], [79, -213.9, 12], [89.3, -208.4, 12], [92.8, -200.3, 8.2], [86.4, -191.6, 6], [78, -186.2, 4.8],
      // onder de sluisdeur door
      [65, -171.5, 4.8], [52, -158.6, 3.8], [40.5, -150, 3], [31, -143.8, 2.9], [23.5, -138, 3.1], [17.5, -130.5, 4], [15.5, -121, 5], [18, -112.5, 6.6], [25, -107, 8.6],
      // omhoog langs de toren van de Sint-Jan
      [33, -101.5, 10.8], [38.5, -94, 13], [40.5, -84, 15.4], [41.5, -74, 17.4], [45, -64.5, 18.4], [52, -57, 17.4],
      // en met een duik de Markt op, laag over de kramen
      [57.5, -48.5, 14.6], [58, -39, 11.4], [52, -31.5, 8.8], [42.5, -28, 6.8], [33, -25, 5.6], [27.5, -16.5, 5.2], [26, -5, 5], [24.5, 8, 4.8], [20, 21, 4.7], [15.5, 33, 4.7], [13.5, 46, 4.7], [13.5, 58, 4.8], [16.5, 69, 5.2], [24.5, 76, 5.8], [35, 76, 6.6], [45.5, 70.5, 7.6], [55, 62, 8.8],
      // om het stadhuis, boven de steigers uit, naar de tijdpoort
      [64, 51.5, 10.2], [71, 39.5, 11.8], [74, 26, 12.6], [71, 11.5, 12], [64, -2, 10.8], [57, -12, 10], [49, -20, 9.5], [39.3, -30.1, 9.2], [31.8, -31.2, 8.2], [25.7, -27.7, 8.4], [22.7, -21.3, 8.8], [24.3, -13.3, 8.4], [28.6, -7, 8.2],
    ],
    terug: [[28.5, 2, 9.4], [25, 12, 12.2], [16, 18, 16.5], [4, 14, 19.5], [-5, 0, 20.5], [-10, -40, 20.5], [-13, -95, 20.5], [-26, -146, 21.5], [-42, -190, 23.5], [-58, -240, 25], [-72, -310, 24.5], [-90, -380, 23.5], [-108, -440, 21.5], [-122, -490, 17.5], [-129, -528, 12], [-126, -552, 7.6], [-115, -563, 3.8]],
    haltes: [['Dijkspoort', 118, -500], ['Kasteel', 249, -476], ['Uiterste Brug', 217, -420], ['Noodgodskapel', 153, -296], ['Stadskraan', 77, -181], ['Donkere Sluis', 40.5, -150], ['Markt', 13.5, 52], ['Stadhuis in aanbouw', 74, 26], ['Je piloot', -100, -561]],
    opdrachten: [
      { soort: 'precies', tekst: zeg('Volg de masten: vlieg door de Haven zonder boven de schepen uit te komen', 'Follow the masts: fly through the harbour without rising above the ships'), kort: zeg('Volg de masten', 'Follow the masts'), merk: zeg('Onder de masten blijven', 'Stay below the masts'), hoog: 5, doel: { wat: 'volg', toon: 'Noodgodskapel', meters: 150, hoog: 9, ver: 400, langs: HAVEN, breed: 11 } },
      { soort: 'precies', tekst: zeg('Onder de sluisdeur door, tussen de twee loopraderen van de Donkere Sluis', 'Under the sluice gate, between the two treadwheels of the Donkere Sluis'), kort: zeg('Onder de sluisdeur', 'Under the sluice gate'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Donkere Sluis', 'Donkere Sluis'), a: [47.1, -154.4], b: [33.9, -145.6], top: 4.7 }] } },
      { soort: 'film', tekst: zeg('Haal de klok: film het stadhuis in aanbouw terwijl de raadklok luidt', 'Make the bell: film the unfinished town hall while the council bell rings'), kort: zeg('Haal de klok', 'Make the bell'), merk: zeg('Houd het stadhuis in beeld', 'Keep the town hall in shot'), hoog: 14, doel: { wat: 'kraan', toon: 'Stadhuis in aanbouw', van: 6, tot: 12, sec: 9 } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
