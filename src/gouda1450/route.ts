// De vlucht door 1450: van buiten de Dijkspoort langs de IJssel, de Haven in, onder de sluisdeur door en rond de Markt. Daarna over de daken en de stadsmuur terug.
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
    id: 'toen1450', naam: zeg('Donderdag, oktober 1450', 'Thursday, October 1450'), wat: zeg('Van de IJssel door de Haven naar de Markt', 'From the river IJssel through the harbour to the Markt'), zwaar: zeg('Rustig', 'Easy'), piloot: { x: -106, y: -562.5, kijkt: 1.25 }, klim: 3, accu: 135, zicht: 0.8,
    punten: [
      [-100, -561, 2.6], [-90, -558.4, 2.8], [-79, -555, 3], [-65, -550.5, 3.2], [-44, -543, 3.8], [-16, -533, 5], [16, -528, 7], [54, -526, 9], [92, -527, 10], [126, -529, 9.4], [158, -531, 8], [190, -531, 6.8], [218, -527, 5.6], [241, -520, 4.8], [254, -506, 4], [253, -490, 3.8], [249, -472, 3.8], [238, -451, 4.4],
      [221.5, -421, 5.2], [203, -390, 4.4], [186, -360, 3.8], [170.7, -330, 4], [158.5, -308.5, 5], [152, -298, 5.2], [144, -280, 4.4], [133, -260, 4], [122, -240, 3.8], [109, -220.5, 3.8], [92.5, -200, 4.2], [77, -185, 4.7], [65, -171.5, 4.8], [52, -158.6, 3.8], [40.5, -150, 3], [31, -143.8, 2.9], [23.5, -138, 3.1], [17.5, -130.5, 4], [15, -120, 4.6],
      [16, -107, 4.8], [18, -93, 4.7], [18, -78, 4.7], [18, -63, 4.8], [19.4, -50, 5.2], [23.5, -38, 6], [27.6, -25, 6.8], [27.2, -9, 7.6], [26.4, 8, 8], [28.4, 24, 8.6], [33, 40, 9.2], [41, 51, 10], [52, 55, 11], [63, 51, 12], [71, 40, 12.8], [74, 26, 12.8], [70, 10, 11.8], [63, -3, 10.6], [57, -12, 10], [49, -20, 9.5], [40, -27, 9], [31.5, -29, 8.7], [26.5, -23, 8.4], [26, -15, 8.3], [28.6, -7, 8.2],
    ],
    terug: [[28.5, 2, 9.4], [25, 12, 12.2], [16, 18, 16.5], [4, 14, 19.5], [-5, 0, 20.5], [-10, -40, 20.5], [-13, -95, 20.5], [-26, -146, 21.5], [-42, -190, 23.5], [-58, -240, 25], [-72, -310, 24.5], [-90, -380, 23.5], [-108, -440, 21.5], [-122, -490, 17.5], [-129, -528, 12], [-126, -552, 7.6], [-115, -563, 3.8]],
    haltes: [['Dijkspoort', 120, -527], ['Kasteel', 249, -476], ['Uiterste Brug', 217, -420], ['Noodgodskapel', 153, -296], ['Stadskraan', 77, -181], ['Donkere Sluis', 40.5, -150], ['Markt', 26.4, 8], ['Stadhuis in aanbouw', 74, 26], ['Je piloot', -100, -561]],
    opdrachten: [
      { soort: 'precies', tekst: zeg('Volg de masten: vlieg door de Haven zonder boven de schepen uit te komen', 'Follow the masts: fly through the harbour without rising above the ships'), kort: zeg('Volg de masten', 'Follow the masts'), merk: zeg('Onder de masten blijven', 'Stay below the masts'), hoog: 5, doel: { wat: 'volg', toon: 'Noodgodskapel', meters: 150, hoog: 9, ver: 400, langs: HAVEN, breed: 11 } },
      { soort: 'precies', tekst: zeg('Onder de sluisdeur door, tussen de twee loopraderen van de Donkere Sluis', 'Under the sluice gate, between the two treadwheels of the Donkere Sluis'), kort: zeg('Onder de sluisdeur', 'Under the sluice gate'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Donkere Sluis', 'Donkere Sluis'), a: [47.1, -154.4], b: [33.9, -145.6], top: 4.7 }] } },
      { soort: 'film', tekst: zeg('Haal de klok: film het stadhuis in aanbouw terwijl de raadklok luidt', 'Make the bell: film the unfinished town hall while the council bell rings'), kort: zeg('Haal de klok', 'Make the bell'), merk: zeg('Houd het stadhuis in beeld', 'Keep the town hall in shot'), hoog: 14, doel: { wat: 'kraan', toon: 'Stadhuis in aanbouw', van: 6, tot: 12, sec: 9 } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
