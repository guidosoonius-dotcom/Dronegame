// De vijf routes door Waddinxveen, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (104890, 450700). In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'brugweg' | 'oranjelaan' | 'gouweplein' | 'hefbrug' | 'wokkels';
export const KORT: Record<BaanId, string> = { brugweg: 'Brugweg', oranjelaan: 'School', gouweplein: zeg('Plein', 'Square'), hefbrug: zeg('Hefbrug', 'Bridge'), wokkels: 'Wokkels' };
export type Baan = Basis<BaanId>;

export const BANEN: Baan[] = [
  baan({ // de hele Brugweg af tot Villa De Stoof, en achter de tuinen over de sloot terug
    id: 'brugweg', naam: zeg('De Brugweg', 'The Brugweg'), wat: zeg('Langs de huizen naar Villa De Stoof, en laag over de sloot terug', 'Past the houses to Villa De Stoof, and back low over the ditch'), zwaar: zeg('Rustig', 'Easy'), piloot: { x: 281.5, y: 177.4, kijkt: 0 }, klim: 3, accu: 115,
    punten: [
      [286, 176.2, 2.8], [300, 175.6, 3.2], [316, 174.4, 3.6], [332, 172.6, 3.8], [348, 170.8, 3.8], [364, 169.6, 3.6], [378, 169.8, 3.4], [391, 171.6, 3.2], [404, 174, 3.2], [418, 174.8, 3.4], [434, 175, 3.6], [452, 176.4, 3.8], [472, 177.6, 4], [492, 178.6, 4], [512, 179.6, 4], [532, 180.6, 4], [552, 181.6, 4], [572, 182.6, 4], [592, 183.6, 4], [612, 184.4, 4], [632, 185.2, 4], [652, 186.2, 4], [670, 187.4, 4], [686, 189, 4], [700, 190.6, 4.2], [714, 192, 4.8],
      [727, 191, 5.6], [735, 184.4, 5.8], [736.4, 174, 5.2], [735.6, 162, 4.6], [733.8, 151, 4.2], [728, 142.6, 3.8], [717, 139.4, 3.4], [702, 138.4, 3.2], [686, 137.8, 3.2], [668, 137, 3.2], [650, 136, 3.2], [632, 135, 3.2], [614, 134, 3.2], [596, 132.6, 3.2], [578, 131.2, 3.2], [560, 130.2, 3.2], [540, 129.6, 3.2], [520, 128.8, 3.2], [500, 127.8, 3.2], [480, 126.4, 3.2], [460, 124.6, 3.2], [440, 122.4, 3.2], [420, 120.8, 3.2], [400, 120, 3.2], [380, 119.2, 3.2], [360, 118.6, 3.2], [340, 117.4, 3.2], [320, 116.2, 3.2], [302, 115.6, 3.2], [286, 115.6, 3.4],
      [271, 117.4, 4], [258, 122, 4.8], [249.6, 131, 5.4], [247.6, 143, 6], [250.6, 155, 6.6], [255.4, 166.6, 6.6], [262, 175.4, 5.2],
    ],
    terug: [[271.4, 178.6, 3.8]],
    haltes: [['Huis met de gele banden', 404, 174], ['Villa De Stoof', 700, 190.6], ['Dwarssloot', 735.6, 162], ['Tunneltje', 255.4, 166.6], ['Je piloot', 286, 176.2]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Huis met de gele banden, Villa De Stoof en De Eendracht', 'Film the House with the yellow bands, Villa De Stoof and De Eendracht'), doel: { wat: 'iconen', namen: ['Huis met de gele banden', 'Villa De Stoof', 'De Eendracht'] } },
      { soort: 'precies', tekst: zeg('Vlieg door het voetgangerstunneltje onder de Brugweg door', 'Fly through the little pedestrian tunnel under the Brugweg'), doel: { wat: 'stegen', stegen: [{ naam: 'Tunneltje', a: [267.55, 157.6], b: [267.55, 171] }] } },
      { soort: 'film', tekst: zeg('Volg laag de sloot en houd de Hefbrug 120 meter in beeld', 'Follow the ditch low and keep the Lift Bridge in shot for 120 metres'), merk: zeg('Houd de Hefbrug in beeld', 'Keep the Lift Bridge in shot'), doel: { wat: 'volg', toon: 'Hefbrug', meters: 120, hoog: 6, ver: 560, langs: [[702, 138.4], [614, 134], [520, 128.8], [440, 122.4], [360, 118.6], [286, 115.6]], breed: 9 } },
    ],
  }),
  baan({ // tussen de school en de onderwijzerswoning door, laag over de Gouwe en langs drie gebouwen van dezelfde architect
    id: 'oranjelaan', naam: zeg('Rond de Oranjelaan', 'Round the Oranjelaan'), wat: zeg('Tussen de school en het huis van de meester door, en om de Brugkerk', 'Between the school and the teacher\'s house, and round the Brugkerk'), zwaar: zeg('Speels', 'Playful'), piloot: { x: 58, y: 366.6, kijkt: 0.5 }, klim: 4, accu: 90,
    punten: [
      [62.4, 369, 2.8], [71, 372.6, 3.4], [80.6, 374.4, 3.8], [89.6, 375.8, 4], [96.6, 379.6, 4.4], [100.2, 387, 5], [101.4, 396, 6], [103.6, 406, 7.4], [109, 417, 9], [118, 427, 10.8], [130, 433, 12], [143.6, 434.6, 11.6], [157, 433, 9.6], [170, 429, 7.2], [182, 421.6, 4.8], [190.6, 410, 3], [194.6, 396, 2.2], [195.4, 380, 2], [195.6, 362, 2], [196.6, 344, 2], [199.4, 326, 2], [203.4, 308, 2], [206.4, 290, 2.2], [206.6, 272, 2.6], [203, 256, 3.4], [195, 243.6, 4.6], [186, 234.6, 6],
      [182.4, 223.6, 8], [179.4, 212.6, 10.4], [171, 205, 12.8], [158.6, 203.6, 14.2], [145, 206.8, 14], [131.6, 208.4, 12.4], [118, 206.6, 10], [104, 204.4, 8], [90, 205.6, 6.8], [76, 210.4, 6], [62, 214.8, 5.4], [47, 217.4, 5.2], [31, 217.6, 5.2], [15, 218.4, 5.4], [0, 223.6, 5.6], [-10.6, 234, 5.8], [-14.6, 247, 5.8], [-11, 261, 5.6], [-4.6, 275, 5.4], [3, 289, 5.2], [11.4, 303, 5], [21, 316, 5], [32.8, 327, 4.8], [44.6, 335.6, 4.4],
    ],
    terug: [[54.6, 344, 4], [59.6, 355.4, 3.4]],
    haltes: [['De Stuurman', 80.6, 374.4], ['Oranjelaan 1', 100.2, 387], ['Herenhuis aan de Nesse', 186, 234.6], ['Brugkerk', 104, 204.4], ['Theo Thijssenschool', 47, 220.8], ['Je piloot', 62.4, 369]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film drie keer Stuurman: De Stuurman, Oranjelaan 1 en de Theo Thijssenschool', 'Film three Stuurman designs: De Stuurman, Oranjelaan 1, Theo Thijssenschool'), doel: { wat: 'iconen', namen: ['De Stuurman', 'Oranjelaan 1', 'Theo Thijssenschool'] } },
      { soort: 'precies', tekst: zeg('Vlieg laag tussen de school en Oranjelaan 1 door', 'Fly low between the school and Oranjelaan 1'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Tussen school en huis', 'Between school and house'), a: [98.6, 379.4], b: [102.6, 402] }] } },
      { soort: 'film', tekst: zeg('Stijg op voor de Brugkerk en houd de toren in beeld', 'Climb in front of the Brugkerk and keep the tower in shot'), merk: zeg('Stijg op', 'Climb'), doel: { wat: 'kraan', toon: 'Brugkerk', van: 8, tot: 17, sec: 8 } },
    ],
  }),
  baan({ // de winkelstraten in, door de hal en de poortjes, de trap op en over de daken terug
    id: 'gouweplein', naam: zeg('Over het Gouweplein', 'Across the Gouweplein'), wat: zeg('Door de winkelstraten, de grote trap op en over de daktuin terug', 'Through the shopping streets, up the grand stairs and back over the roof park'), zwaar: zeg('Lastig', 'Hard'), piloot: { x: -344.4, y: -79.4, kijkt: 3.14 }, klim: 6, strak: true, accu: 125,
    punten: [
      [-349, -79.4, 2.6], [-358, -79.2, 2.8], [-367, -79, 3], [-376, -79.2, 3], [-385, -79.8, 3], [-393, -81.8, 3], [-398.4, -87.6, 2.9], [-400, -96, 2.8], [-399.2, -106.6, 2.8], [-396.8, -117.6, 2.8], [-395.8, -132, 2.8], [-395.4, -146, 2.8], [-395.2, -160, 2.8], [-395, -174, 2.8], [-394.8, -188, 2.8], [-394.8, -201, 2.8], [-392.6, -209, 2.8], [-384.6, -211.8, 2.8], [-374.8, -211, 2.7], [-369.4, -214.8, 2.5], [-368, -222, 2.4], [-368, -232, 2.4], [-368, -244, 2.4], [-368, -256, 2.4], [-367, -264, 2.8], [-361.6, -270, 3.6], [-353, -271, 4.4], [-344.6, -266, 5], [-340, -257, 5], [-338.6, -246, 4.6], [-338.4, -234, 4], [-338, -222, 3.6], [-336.4, -211, 3.4], [-335, -200, 3.2], [-334.8, -188, 3], [-334.5, -176, 2.9], [-334, -165, 2.8],
      [-334.4, -157, 2.7], [-337.6, -152.2, 2.6], [-343.4, -150.9, 2.6], [-350, -150.9, 2.6], [-359, -150.9, 2.6], [-368, -150.9, 2.6], [-377, -150.9, 2.6], [-386, -150.9, 2.6], [-392.6, -149, 2.7], [-396, -142.4, 2.8], [-396.4, -132, 3.4], [-397, -119, 4.4], [-399.2, -108, 5.2], [-400, -97, 6], [-398, -87.4, 6.6], [-391, -81.4, 7], [-380.4, -79.2, 7], [-368, -77.4, 6.6], [-356.4, -72.6, 5.8], [-348.6, -65, 5], [-346.4, -55, 5], [-346, -45, 5], [-343.4, -35.6, 4.4], [-336.4, -29.4, 3.8], [-328, -28.6, 4], [-322.4, -33.4, 4.6], [-320.8, -41, 5.6], [-320.6, -49, 6.8], [-320, -58, 7.8], [-318.4, -68, 7.8], [-317, -80, 7.4], [-316.4, -94, 7.2], [-315.8, -108, 7.2], [-315, -122, 7.4], [-314.2, -136, 8.6], [-313.4, -149, 11.2], [-312, -162, 14.4], [-309.4, -175, 17], [-307.4, -188, 18], [-310, -200, 18], [-319, -206.6, 17.8],
      [-329, -203.6, 17.2], [-334.6, -194, 16.2], [-336, -181, 14.6], [-336.8, -167, 12.6], [-337.8, -152, 10.4], [-338.8, -137, 8.2], [-339.8, -122, 6.2], [-340.8, -108, 4.8], [-341.4, -96, 3.8],
    ],
    terug: [[-341.6, -86.6, 3.1], [-344, -81.4, 2.8]],
    haltes: [['Woonblok met de kantelen', -376, -79.2], ['Gouweplein', -368, -256], ['Smalle doorgang', -368, -150.9], ['De Kroon', -356.4, -72.6], ['Grote trap', -320.6, -49], ['Daktuin', -315.8, -108], ['Je piloot', -349, -79.4]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film De Kroon, het Woonblok met de kantelen en de hal van het Gouweplein', 'Film The Crown, the Battlement Block and the hall of the Gouweplein'), doel: { wat: 'iconen', namen: ['De Kroon', 'Woonblok met de kantelen', 'Gouweplein'] } },
      { soort: 'precies', tekst: zeg('Vlieg door de hal met de klok en door de smalle doorgang tussen de poorten', 'Fly through the hall with the clock and the narrow passage between the gates'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Hal met de klok', 'Hall with the clock'), a: [-368, -214], b: [-368, -258] }, { naam: zeg('Smalle doorgang', 'Narrow passage'), a: [-342.6, -150.9], b: [-391, -150.9] }] } },
      { soort: 'film', tekst: zeg('Duik van de daken de winkelstraat in, tot De Kroon in beeld is', 'Dive from the roofs into the shopping street until The Crown is in shot'), merk: zeg('Duik de straat in', 'Dive into the street'), hoog: 14, doel: { wat: 'duik', toon: 'De Kroon', van: 13, tot: 6, sec: 13 } },
    ],
  }),
  baan({ // onder het brugdek door, langs de torens omhoog, eroverheen en over de Gouwe terug
    id: 'hefbrug', naam: zeg('Om de hefbrug', 'Round the lift bridge'), wat: zeg('Onder het brugdek door en langs de torens naar vijftig meter hoogte', 'Under the deck and up along the towers to fifty metres'), zwaar: zeg('Hoog', 'High'), piloot: { x: 172, y: 84, kijkt: 1.5 }, klim: 6, zicht: 0.7, accu: 100,
    punten: [
      [173, 89, 2.8], [175.4, 99, 3.2], [178, 110, 3.4], [180, 122, 3.2], [182, 134, 2.8], [184.4, 146, 2.2], [187.6, 157, 1.4], [190.6, 167, 0.9], [193.4, 177, 0.9], [196.4, 188, 1.6], [200.4, 200, 3.6], [205.4, 212, 7], [207.6, 225, 11.4], [202.4, 236.4, 16], [191.4, 241.6, 20.6], [179.4, 238.4, 25], [170.6, 229, 29.4], [166.4, 216.6, 33.6], [167, 203.4, 37.8], [172, 191.4, 42], [180, 181.6, 45.6], [190.6, 174, 48], [201.6, 166.4, 49], [210.4, 156.4, 48.4], [214, 143.4, 46], [211.4, 130, 42.4], [204.6, 117, 38.4],
      [196.6, 103, 34], [189.6, 88, 29.6], [184, 72, 25.2], [179.4, 55, 21], [175, 38, 17.2], [170, 21, 13.8], [164.6, 4, 10.8], [158.6, -13, 8.2], [152, -30, 6.2], [147.4, -47, 4.8], [146.4, -64, 4], [146.6, -80, 3.6], [145.6, -96, 3.4], [144.4, -111, 3.4], [146.4, -124, 3.4], [154, -132.6, 3.4], [163.6, -131, 3], [169.4, -121.6, 2.6], [171.4, -109, 2.4], [170.6, -94, 2.2], [169.6, -78, 2.2], [170, -61, 2.2], [172, -44, 2.2], [175.4, -27, 2.2], [178.4, -10, 2.2], [180.6, 7, 2.2], [181.6, 24, 2.2], [182.2, 41, 2.4],
    ],
    terug: [[181, 57, 2.8], [176.6, 70, 3], [173.2, 80, 2.8]],
    haltes: [['Raadhuis', 173, 89], ['Onder de brug', 190.6, 167], ['Boven de torens', 201.6, 166.4], ['Zuidkade 33 en 34', 145.6, -96], ['Je piloot', 173, 89]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Raadhuis, de Hefbrug en de tweeling Zuidkade 33 en 34', 'Film the Old Town Hall, the Lift Bridge and the twins at Zuidkade 33 and 34'), doel: { wat: 'iconen', namen: ['Raadhuis', 'Hefbrug', 'Zuidkade 33 en 34'] } },
      { soort: 'precies', tekst: zeg('Vlieg laag over het water onder de hefbrug door', 'Fly low over the water under the lift bridge'), merk: zeg('Onder de brug door', 'Under the bridge'), hoog: 9, doel: { wat: 'onder', plek: 'Hefbrug', hoog: 3.2, meters: 10, vakken: [{ a: [184.5, 164], b: [211, 159.3], diep: 15.6 }, { a: [184.5, 164], b: [197.9, 161.6], diep: 15.6 }] } },
      { soort: 'film', tekst: zeg('Stijg in tien tellen van het water tot boven de torens, met de Hefbrug in beeld', 'Climb from the water to above the towers in ten seconds, with the Lift Bridge in shot'), merk: zeg('Stijg op langs de torens', 'Climb along the towers'), doel: { wat: 'kraan', toon: 'Hefbrug', van: 8, tot: 40, sec: 10 } },
    ],
  }),
  baan({ // ruim drie kilometer: van de Wokkels langs de polder en de Gouwe, onder de hefbrug door en langs het spoor terug
    id: 'wokkels', naam: zeg('De ronde van Waddinxveen', 'The tour of Waddinxveen'), wat: zeg('Van de Wokkels langs de Gouwe en het spoor, ruim drie kilometer', 'From the Wokkels along the Gouwe and the railway, over three kilometres'), zwaar: zeg('Lang', 'Long'), piloot: { x: -752, y: -444.4, kijkt: 0 }, klim: 4.4, zicht: 0.6, gas: true, accu: 250,
    punten: [
      [-746, -444.2, 3], [-736, -444, 3.6], [-727, -444, 4.2], [-717, -442, 4.8], [-706, -435, 5.4], [-694, -424.4, 5.8], [-680, -412.4, 6], [-664, -398.6, 6], [-648, -385.4, 6], [-632, -375.6, 6], [-616, -373.4, 6], [-602, -380.6, 5.6], [-589, -394, 5.2], [-575, -408.4, 5.2], [-561, -422, 6.6], [-546, -434.6, 9.8], [-530, -444.6, 13], [-512, -451.6, 15.2], [-492, -455.6, 15.6], [-470, -459, 14.6], [-448, -463, 13], [-426, -468.4, 11.8], [-405, -476, 10.4], [-385, -484.4, 8.4], [-366, -490, 6.4], [-347, -492.6, 5.4], [-328, -493.4, 5.4], [-309, -492.4, 5.8], [-290, -488, 6], [-273, -479, 5.6], [-261, -464, 5.2], [-254.6, -446, 5], [-250.6, -428, 5], [-245, -412, 5], [-234, -401.6, 5.4], [-219, -396, 6],
      [-200, -392.6, 6.4], [-181, -393.6, 6.4], [-164, -395.8, 6.4], [-147, -396.3, 6.4], [-130, -395, 6.4], [-114, -392.8, 6.4], [-98, -391.8, 6.4], [-80, -392, 6.4], [-60, -393.6, 6.4], [-40, -395.4, 6.4], [-20, -397.4, 6.4], [0, -399.4, 6.4], [20, -402.4, 6.4], [35, -406.4, 6.4], [48.3, -410.5, 6.4], [62, -412.8, 6.2], [79, -414, 6], [94, -413.4, 5.6], [103.4, -406.4, 5], [106.4, -394, 4.7], [106.8, -380, 4.4], [107.4, -364, 4], [109.6, -348, 3.6], [114, -331, 3], [119, -313, 2.4], [123.6, -295, 2.2], [128, -275, 2.2], [132.4, -254, 2.2], [136.8, -232, 2.2], [141, -210, 2.2], [145.2, -188, 2.2], [149.4, -166, 2.2], [153.4, -144, 2.2], [157, -122, 2.2], [160.4, -100, 2.2], [163.8, -78, 2.2], [167.6, -56, 2.2], [172, -34, 2.2], [176, -12, 2.2], [178.6, 10, 2.2], [180.4, 32, 2.2], [181.2, 54, 2.2], [181.8, 76, 2.2], [182.6, 98, 2.2], [183.6, 119, 2], [185.2, 138, 1.6], [188, 155, 1.2], [191.4, 169, 1], [193.6, 182, 1.8],
      [192.4, 195, 4.4], [186, 206, 8], [175.6, 213.4, 11.4], [162, 217, 13.8], [147, 217, 14.6], [132, 213.4, 13.6], [117, 208, 11.8], [102, 204.6, 10], [86, 206.4, 8.4], [70, 211.4, 7.2], [53, 216.6, 6.4], [35, 219.6, 6], [16, 223, 6], [-3, 227.4, 6], [-22, 232, 6], [-41, 236.6, 6], [-60, 241.2, 5.8], [-79, 245.6, 5.6], [-98, 249.4, 5.8], [-117, 253, 6.2], [-135, 257.6, 6.4], [-149, 266.6, 6.4], [-157, 280, 6.4], [-168, 290.4, 6.4], [-183, 289.6, 6.4], [-198, 283.4, 6.4], [-215, 282.6, 6.4], [-234, 284.4, 6.2], [-254, 286.4, 6], [-274, 289, 6], [-294, 293, 6], [-314, 298.8, 6], [-334, 304.6, 6], [-354, 310.4, 6], [-374, 316.6, 6], [-393, 323, 6], [-411, 328.6, 6], [-427, 328.6, 6], [-441.4, 322.4, 5.8], [-451.4, 310, 5.6], [-456.4, 294, 5.6],
      [-458, 274, 5.6], [-458.4, 252, 5.6], [-458.6, 230, 5.6], [-458.8, 208, 5.6], [-459.4, 186, 5.6], [-460.2, 164, 5.6], [-461, 142, 5.6], [-461.8, 120, 5.6], [-462.6, 98, 5.6], [-463.4, 76, 5.6], [-464.2, 54, 5.6], [-465, 32, 5.6], [-465.8, 10, 5.6], [-466.8, -12, 5.7], [-467.8, -34, 5.8], [-469, -56, 5.9], [-470.2, -78, 6], [-471.8, -100, 6.1], [-473.6, -122, 6.2], [-475.6, -144, 6.3], [-477.8, -166, 6.4], [-479.4, -188, 6.5], [-480, -209, 6.4], [-479, -229, 6], [-476.6, -247, 5.2], [-474, -263, 4.3], [-473, -277, 3.6], [-476, -287.4, 3.2], [-484, -294.2, 3.1], [-494.6, -296.6, 3.1], [-505, -297, 3.1], [-516, -297.6, 3.5], [-528, -299.4, 4.2], [-541, -302.2, 5],
      [-555, -306.4, 6], [-571, -313.6, 6.8], [-587, -325, 7.4], [-602, -338.6, 7.8], [-617, -353.6, 8], [-632, -368.8, 8.2], [-647, -383.8, 8.4], [-662, -397, 8.6], [-678, -406.6, 8.8], [-695, -411.4, 8.8], [-712, -413.4, 8.4], [-728, -416.2, 7.6], [-742.6, -421.6, 6.6],
    ],
    terug: [[-753.4, -430, 5.2], [-755.4, -440, 3.8]],
    haltes: [['De Wokkels', -727, -444], ['Gemaal Van der Breggen', -347, -492.6], ['Boerderij aan de Kanaaldijk', -245, -412], ['Remonstrantse kerk', 107.4, -364], ['Hefbrug', 191.4, 169], ['Brugkerk', 102, 204.6], ['Oude pastorie', -79, 245.6], ['Station', -459, 324], ['Je piloot', -746, -444.2]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film De Wokkels, het Gemaal, de Remonstrantse kerk en de Oude pastorie', 'Film the Wokkels, the Pumping Station, the Remonstrant Church and the Vicarage'), doel: { wat: 'iconen', namen: ['De Wokkels', 'Gemaal Van der Breggen', 'Remonstrantse kerk', 'Oude pastorie'] } },
      { soort: 'precies', tekst: zeg('Vlieg tussen de twee Wokkels door', 'Fly between the two Wokkels'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Tussen de Wokkels', 'Between the Wokkels'), a: [-734, -444], b: [-720, -444] }] } },
      { soort: 'film', tekst: zeg('Duik onder de hefbrug door en stijg tot de Brugkerk in beeld is', 'Fly under the lift bridge and climb until the Brugkerk is in shot'), doel: { wat: 'onthulling', steeg: { naam: 'Hefbrug', a: [188, 155], b: [193.6, 182] }, toon: 'Brugkerk', sec: 9 } },
    ],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
