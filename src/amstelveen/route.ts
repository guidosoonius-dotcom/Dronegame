// De zes routes om Langerhuize, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (120150, 478745). In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'vinnen' | 'laan' | 'tuinen' | 'snelweg' | 'kernen' | 'garage';
export const KORT: Record<BaanId, string> = { vinnen: zeg('Vinnen', 'Fins'), laan: zeg('Laan', 'Avenue'), tuinen: zeg('Tuinen', 'Gardens'), snelweg: 'A9', kernen: zeg('Daken', 'Roofs'), garage: zeg('Garage', 'Car park') };
export type Baan = Basis<BaanId>;

export const BANEN: Baan[] = [
  baan({
    id: 'vinnen', naam: zeg('Langs de vinnen', 'Past the fins'), wat: zeg('Een ronde om het gebouw, over het voorplein en het water', 'A lap of the building, over the forecourt and the water'), zwaar: zeg('Rustig', 'Easy'), piloot: { x: -18, y: -17.5, kijkt: -0.6 }, klim: 3.4,
    punten: [
      [-12, -23, 4.6], [6, -36, 6], [26, -50, 8.6], [46, -63, 12.4], [64, -71.5, 16], [81, -71, 19], [93, -61, 21], [99, -45, 22.4], [105, -22, 23.4], [111, 2, 24.4], [118, 26, 26], [122.5, 44, 27.4], [118, 58, 28], [105, 65.5, 27],
      [86, 69, 24], [64, 72, 20.4], [42, 75.5, 16.6], [18, 81, 12.6], [-6, 88, 8.8], [-30, 97, 5.8], [-54, 102, 4.4], [-78, 107, 4.2], [-102, 114, 5], [-126, 121.5, 7.8], [-148, 127, 12.4], [-166, 126, 17.4], [-178, 116, 21.6], [-184, 100, 24],
      [-187, 80, 25], [-190, 60, 25], [-194.5, 42, 24], [-193, 27, 22], [-181, 18, 19], [-162, 14, 15.6], [-140, 12.5, 12.6], [-116, 12.5, 11], [-94, 14, 11],
    ],
    terug: [[-70, 12, 11], [-48, 4, 9.6], [-28, -9, 6.8]],
    haltes: [['Zuidvin', 86, -68], ['Noordoostvin', 120, 52], ['Zwevende vergaderzalen', 42, 75.5], ['Noordwestvin', -178, 116], ['Westvin', -194, 32], ['Je piloot', -12, -23]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Zuidvin, de Noordoostvin en de Westvin', 'Film the South Fin, the Northeast Fin and the West Fin'), doel: { wat: 'iconen', namen: ['Zuidvin', 'Noordoostvin', 'Westvin'] } },
      { soort: 'precies', tekst: zeg('Scheer 60 meter vlak langs de gevels', 'Skim the walls for 60 metres'), doel: { wat: 'rakel', meters: 60, binnen: 1.5 } },
      { soort: 'film', tekst: zeg('Vlieg laag langs het water met de Noordwestvin in beeld', 'Fly low along the water with the Northwest Fin in shot'), merk: zeg('Houd de Noordwestvin in beeld', 'Keep the Northwest Fin in shot'), doel: { wat: 'volg', toon: 'Noordwestvin', meters: 80, hoog: 12, ver: 260, langs: [[42, 75.5], [-6, 88], [-54, 102], [-102, 114], [-148, 127]], breed: 13 } },
    ],
  }),
  baan({
    id: 'laan', naam: 'Laan van Langerhuize', wat: zeg('Over de sloot, het ziekenhuis en de buren', 'Over the ditch, the hospital and the neighbours'), zwaar: zeg('Pittig', 'Tricky'), piloot: { x: 14, y: -96, kijkt: 1.2 }, klim: 3.6, zicht: 0.6,
    punten: [
      [8, -91, 3.4], [-8, -84, 3], [-26, -76.5, 2.6], [-44, -70.5, 2.2], [-64, -64, 2.1], [-86, -56, 2.1], [-108, -48.5, 2.1], [-130, -40.5, 2.1], [-150, -33, 2.2], [-167, -24.5, 2.9], [-179, -13, 4.8], [-187, 1, 7.8], [-195, 14, 11], [-207, 23, 13.8], [-222, 24, 15.8], [-236, 16, 17.2], [-245, 2, 18],
      [-249, -16, 18.4], [-250, -36, 18.6], [-249, -58, 18.8], [-245, -80, 19], [-238, -101, 19.2], [-226, -121, 19.3], [-208, -138, 19.2], [-186, -150, 19.2], [-160, -158, 19], [-134, -162, 18.4], [-108, -160, 17], [-84, -153, 14.8], [-62, -146, 11.8], [-40, -141, 8.6], [-18, -139, 5.8], [4, -139, 4.2], [22, -132, 3.6],
    ],
    terug: [[31, -119, 3.5], [27, -103, 3.5]],
    haltes: [['Glazen trap', -44, -70.5], ['Westvin', -191, 8], ['Groenelaan', -249, -20], ['Ziekenhuis Amstelland', -186, -150], ['Je piloot', 8, -91]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Ziekenhuis Amstelland, de Westvin en de Zuidvin', 'Film Amstelland Hospital, the West Fin and the South Fin'), doel: { wat: 'iconen', namen: ['Ziekenhuis Amstelland', 'Westvin', 'Zuidvin'] } },
      { soort: 'precies', tekst: zeg('Vlieg 100 meter aan één stuk vol gas, laag over de sloot', 'Fly 100 metres at full throttle in one go, low over the ditch'), merk: ['Laan van Langerhuize'], doel: { wat: 'sprint', meters: 100, snel: 16, hoog: 4.6, breed: 9, langs: [[[-8, -84], [-64, -64], [-130, -40.5], [-179, -20]]] } },
      { soort: 'film', tekst: zeg('Stijg op van het water met de Westvin in beeld', 'Climb from the water with the West Fin in shot'), merk: zeg('Stijg op bij de Westvin', 'Climb by the West Fin'), doel: { wat: 'kraan', toon: 'Westvin', van: 3.6, tot: 9.5, sec: 9 } },
    ],
  }),
  baan({
    id: 'tuinen', naam: zeg('Door de daktuinen', 'Through the roof gardens'), wat: zeg('Tussen de vleugels door en onder de vergaderzalen', 'Between the wings and under the meeting rooms'), zwaar: zeg('Lastig', 'Hard'), piloot: { x: 116, y: -47, kijkt: 1.5 }, klim: 5.4, strak: true,
    punten: [
      [109, -46, 3], [110.5, -34, 3], [112, -21, 3.6], [110, -9.5, 5.8], [104, 1, 8.4], [96, 10.5, 10.2], [87.5, 17.5, 11.2], [78.5, 21, 12.6], [68.5, 17.4, 15.2], [61, 9.5, 17.2], [57.6, -1, 17.6], [59.6, -11.5, 16.4], [67, -20.5, 13.8], [78, -24, 11.6], [89.5, -20, 10.8], [98.5, -11, 9.8], [105.6, -1, 7.8], [111, 9, 5.4], [116.5, 23, 3.4], [120.5, 38, 2.8], [119.5, 52, 2.8], [110, 61.5, 3], [96, 65.5, 4],
      [80, 65.5, 7], [64, 60.5, 10], [50, 54, 11.8], [38, 49.5, 12], [26, 50, 11.8], [12, 56, 11.4], [-4, 61.5, 11.8], [-20, 66, 12], [-36, 71, 14.8], [-50, 74.5, 20.6], [-63, 77.5, 26.4], [-75, 80, 31.8], [-86, 81, 35.4], [-96, 77, 37], [-102, 68, 37.6], [-103.5, 56.5, 38], [-100.5, 45, 38.4], [-92, 34.5, 38], [-81, 25.5, 32], [-67, 18, 25.6], [-50, 11, 19.6], [-32, 2, 15], [-14, -11, 11.8], [2, -25, 10], [15, -37, 9.2], [30, -48, 9], [50, -62, 9], [70, -70, 8.6], [88, -68, 7], [101, -59, 4.6],
    ],
    haltes: [['Daktuin oost', 77, 18.5], ['Noordoostvin', 119.5, 52], ['Zwevende vergaderzalen', 38, 49.5], ['Atrium', -103, 56], ['Zuidvin', 76, -70.5], ['Je piloot', 109, -46]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Daktuin oost, de Zwevende vergaderzalen en de Zuidvin', 'Film the East Roof Garden, the Floating Meeting Rooms and the South Fin'), doel: { wat: 'iconen', namen: ['Daktuin oost', 'Zwevende vergaderzalen', 'Zuidvin'] } },
      { soort: 'precies', tekst: zeg('Vlieg onder de zwevende vergaderzalen door', 'Fly under the floating meeting rooms'), merk: zeg('Onder de vergaderzalen door', 'Under the meeting rooms'), hoog: 14.5, doel: { wat: 'onder', plek: 'Zwevende vergaderzalen', hoog: 16.8, meters: 8, vakken: [{ a: [40.4, 52.6], b: [29.6, 52.6], diep: 8.4 }, { a: [40.4, 52.6], b: [35, 52.6], diep: 8.4 }] } },
      { soort: 'film', tekst: zeg('Stijg langs de gevel op tot je door het glas het Atrium in kijkt', 'Climb along the façade until you can look into the Atrium'), merk: zeg('Stijg op tot boven het Atrium', 'Climb above the Atrium'), doel: { wat: 'kraan', toon: 'Atrium', van: 14, tot: 33, sec: 10 } },
    ],
  }),
  baan({ // ruim een kilometer: zonder gas ben je niet voor het eind van je accu terug
    id: 'snelweg', naam: zeg('Langs de A9', 'Along the A9'), wat: zeg('Hard over het water en onder het viaduct door', 'Fast over the water and under the viaduct'), zwaar: zeg('Snel', 'Fast'), piloot: { x: 139, y: 50, kijkt: 2 }, klim: 4.8, zicht: 0.5, gas: true,
    punten: [
      [132, 55, 3.4], [118, 60, 2.8], [102, 65, 2.4], [84, 70.5, 2.3], [64, 76, 2.3], [42, 82, 2.3], [18, 89, 2.3], [-8, 96, 2.3], [-34, 102.5, 2.3], [-62, 109, 2.3], [-90, 117, 2.4], [-118, 126, 2.6], [-144, 135, 3.4], [-166, 143, 5.6], [-184, 153, 9.4], [-196, 167, 13.6], [-198, 184, 16.6],
      [-190, 202, 18], [-174, 214, 18], [-150, 219, 17], [-122, 217, 16], [-92, 212, 15.4], [-60, 205, 15.2], [-26, 198, 15.2], [10, 190.5, 15.2], [46, 183, 15.4], [80, 178, 15.8], [112, 177, 15.6], [142, 180, 13.8], [168, 184, 10.6], [188, 186, 7.4], [203, 182, 5.2], [209, 172, 4], [206.5, 160, 3.6],
      [202.5, 148, 3.5], [196, 129, 3.5], [189.5, 110, 3.5], [183.5, 92.5, 3.5], [178, 77, 3.7], [170, 64.5, 4.2], [157, 57.5, 4.4],
    ],
    terug: [],
    haltes: [['Zwevende vergaderzalen', 42, 82], ['Noordwestvin', -160, 141], ['Verkeer op de A9', -92, 212], ['Viaduct', 203, 150], ['Je piloot', 132, 55]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Viaduct, de Zwevende vergaderzalen en de Noordwestvin', 'Film the Viaduct, the Floating Meeting Rooms and the Northwest Fin'), doel: { wat: 'iconen', namen: ['Viaduct', 'Zwevende vergaderzalen', 'Noordwestvin'] } },
      { soort: 'precies', tekst: zeg('Vlieg 150 meter aan één stuk vol gas, laag over het water', 'Fly 150 metres at full throttle in one go, low over the water'), merk: ['Het water achter Langerhuize'], doel: { wat: 'sprint', meters: 150, snel: 16, hoog: 5, breed: 12, langs: [[[118, 60], [64, 76], [-8, 96], [-90, 117], [-166, 143]]] } },
      { soort: 'film', tekst: zeg('Kom onder het viaduct vandaan met de Noordoostvin in beeld', 'Come out from under the viaduct with the Northeast Fin in shot'), doel: { wat: 'onthulling', steeg: { naam: 'Viaduct', a: [202.5, 148], b: [183.5, 92.5], hoe: 'onder' }, toon: 'Noordoostvin', sec: 5 } },
    ],
  }),
  baan({
    id: 'kernen', naam: zeg('Over de daken', 'Over the rooftops'), wat: zeg('Tussen de liftkernen door en dan de tuin in', 'Between the lift towers, then down into the garden'), zwaar: zeg('Hoog', 'High'), piloot: { x: -58, y: 6, kijkt: -1 }, klim: 6, zicht: 0.6,
    punten: [
      [-50, 8, 6], [-34, 3, 9.4], [-18, -9, 14], [-4, -26, 19.4], [12, -44, 25], [30, -59, 30.6], [50, -72, 36], [70, -78, 40.4], [88, -70, 44], [98, -54, 47], [99, -36, 49], [91, -20, 50.6], [78, -7, 51.6], [62, 5, 52.4], [44, 12, 53], [28, 12.5, 52.4], [12, 20, 50.4],
      [-6, 32, 48.4], [-26, 41, 47.4], [-48, 47, 47], [-68, 52, 47.6], [-80, 55, 47.8], [-93, 56.6, 47], [-105, 56.4, 43.6], [-116.5, 57.4, 38], [-129, 61, 31.8], [-142, 66.5, 25.4], [-155, 71.5, 19.6], [-168, 72.5, 15.4], [-180, 68, 12.6], [-189, 59, 11], [-194, 46, 9.4], [-194.5, 31, 7.8], [-187, 18, 6.4], [-172, 10.5, 5.6], [-150, 7, 5], [-126, 5.6, 4.8], [-102, 6, 4.8], [-80, 8, 5.2],
    ],
    terug: [],
    haltes: [['Zuidvin', 84, -73], ['Liftkernen', 44, 12], ['Atrium', -105, 56.4], ['Daktuin west', -155, 71.5], ['Westvin', -194.5, 38], ['Je piloot', -50, 8]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Liftkernen, het Atrium en de Daktuin west', 'Film the Lift Towers, the Atrium and the West Roof Garden'), doel: { wat: 'iconen', namen: ['Liftkernen', 'Atrium', 'Daktuin west'] } },
      { soort: 'precies', tekst: zeg('Zweef met je rem ingedrukt vijf tellen tussen de liftkernen', 'Hold the brake and drift between the lift towers for five seconds'), merk: zeg('Rem af tussen de liftkernen', 'Brake between the lift towers'), hoog: 58, doel: { wat: 'zweef', om: 'Liftkernen', x: 36, z: -13, straal: 27, laag: 44, traag: 7.6, sec: 5 } },
      { soort: 'film', tekst: zeg('Duik van het dak de westelijke daktuin in', 'Dive from the roof into the west garden'), merk: zeg('Duik de daktuin in', 'Dive into the garden'), doel: { wat: 'duik', toon: 'Daktuin west', van: 38, tot: 25, sec: 7 } },
    ],
  }),
  baan({ // binnen is het plafond ruim drie meter hoog; elk lichtje hangt precies op de lijn, midden tussen de kolommen
    id: 'garage', naam: zeg('Door de garage', 'Through the car park'), wat: zeg('Tussen de auto\'s door, omhoog door het atrium en via het dak naar buiten', 'Between the cars, up through the atrium and out through the roof'), zwaar: zeg('Krap', 'Tight'), piloot: { x: -54.6, y: -15.6, kijkt: 1.2 }, klim: 5.6, strak: true, tussen: 6, zicht: 0.6,
    punten: [
      [-49.2, -20.8, 2.5], [-47.8, -11.5, 1.6], [-46.3, -3.6, 1.1], [-45.6, 4, 1.1], [-45.5, 12, 1.1], [-45.5, 21, 1.1], [-45.5, 29, 1.2], [-44, 33.3, 1.4], [-40, 35, 1.45], [-30, 35, 1.45], [-20.5, 35, 1.45], [-15.6, 36.8, 1.45], [-13.6, 41, 1.45], [-13.3, 45.6, 1.45], [-11.9, 49.4, 1.45], [-8, 51, 1.45], [2, 51, 1.45], [12, 51, 1.45], [22, 51, 1.45], [29.4, 50.8, 1.45], [33.4, 48.6, 1.45], [34.5, 44.6, 1.45],
      [34.5, 39.6, 1.7], [34.5, 35, 3.6], [34.6, 30, 5.8], [35.2, 25.5, 7.9], [36.8, 21.2, 9.8], [37.9, 17.4, 11.2], [37, 13.9, 12.5], [34.4, 12.4, 13.6], [31.9, 13.9, 14.7], [30.8, 17.4, 16], [30.5, 22, 18.1], [30.3, 27, 20.4], [30.5, 32, 22.6], [31.8, 36, 24.2], [34.5, 37.8, 25.3], [37.2, 36, 26.4], [38.3, 32, 27.7], [37.7, 27.6, 29.2], [36.4, 23.6, 30.5], [35.2, 19.4, 32.3], [34, 15, 34.5],
      [31, 10.4, 35.8], [24, 5.6, 35.4], [14, 0, 32.4], [5, -9, 28.4], [-2, -20, 24.3], [-10, -31, 19.9],
    ],
    terug: [[-22, -39, 15.2], [-35, -41, 10.9], [-45, -36, 7.2], [-49.5, -28.5, 4.2]], // ruim over de weg: ook met vol gas daalt de drone dan snel genoeg
    haltes: [['Parkeergarage', -46.3, -3.6], ['Mozaïekbar', 34.5, 34], ['Glazen lift', 34.4, 12.4], ['Dakluik', 35.2, 19.4], ['Je piloot', -49.2, -20.8]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Parkeergarage, de Mozaïekbar en de Glazen lift', 'Film the Car Park, the Mosaic Bar and the Glass Lift'), doel: { wat: 'iconen', namen: ['Parkeergarage', 'Mozaïekbar', 'Glazen lift'] } },
      { soort: 'precies', tekst: zeg('Vlieg drie gangen van de garage helemaal uit', 'Fly all the way down three lanes of the car park'), hoog: 1.9, kort: zeg('Drie gangen', 'Three lanes'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Gang A', 'Lane A'), a: [-45.5, 2], b: [-45.5, 29] }, { naam: zeg('Gang B', 'Lane B'), a: [-39, 35], b: [-20, 35] }, { naam: zeg('Gang C', 'Lane C'), a: [-7, 51], b: [29, 51] }] } },
      { soort: 'film', tekst: zeg('Vlieg de garage uit met de Glazen lift in beeld', 'Fly out of the car park with the Glass Lift in shot'), doel: { wat: 'onthulling', steeg: { naam: zeg('Gang C', 'Lane C'), a: [-7, 51], b: [29, 51] }, toon: 'Glazen lift', sec: 5 } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
