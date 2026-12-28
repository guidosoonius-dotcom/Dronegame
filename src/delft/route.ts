// De vijf routes door Delft, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (84750, 447300). In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'kanaalweg' | 'oostpoort' | 'markt' | 'oosteinde' | 'oversteek';
export const KORT: Record<BaanId, string> = { kanaalweg: 'Lab', oostpoort: 'Oostpoort', markt: zeg('Kerk', 'Church'), oosteinde: zeg('Poort', 'Gate'), oversteek: zeg('Oversteek', 'Crossing') };
export type Baan = Basis<BaanId>;
/** Punt in het stelsel van het oude laboratorium: u langs de Kanaalweg naar het oosten, v van het kanaal af. */
const lab = (u: number, v: number, h: number): [number, number, number] => [178 + u * 0.8545 + v * 0.5195, -240 + u * 0.5195 - v * 0.8545, h];

export const BANEN: Baan[] = [
  baan({
    id: 'kanaalweg', naam: zeg('Rond het laboratorium', 'Round the laboratory'), wat: zeg('Over de binnenplaats, om de sterrenwacht en door de steeg', 'Over the courtyard, round the observatory and through the alley'), zwaar: zeg('Rustig', 'Easy'), piloot: { x: 267.6, y: -300.6, kijkt: 2.12 }, klim: 3.2,
    punten: [
      [262.8, -295.6, 3], [260, -286.8, 3.6], [255.4, -278, 4.5], [251.4, -269, 5.4], [250, -258.5, 6.6], [251, -246, 8.6], [253.6, -233, 11.8], [258.6, -221.4, 15.6], [266.4, -211.6, 19], [277, -204, 21.2], [290, -198.4, 22],
      [304, -192, 22], [317.6, -183, 21.8], [330, -172, 21.6], [341, -159, 21.6], [349, -144, 21.8], [352.6, -128, 22.2], [349.6, -113, 23], [339, -103.6, 23.6], [326, -101.6, 24], [312, -107, 23.8], [296, -117, 23], [280, -128, 21.6], [264, -139.5, 19.8], [248, -150.5, 18], [232, -161.5, 16.6], [217, -174, 15.4], [206, -188, 14], [200, -201.5, 11.8],
      [190, -214.5, 9.6], [179.5, -223.5, 8], [171.5, -233, 6.6], lab(-5.6, 6, 5.4), lab(-5.6, 18, 4.8), lab(-5.6, 31, 4.6), lab(-5.6, 45, 4.6), lab(-5.6, 59, 4.6), lab(-5.2, 71, 4.6), lab(-1.5, 81.5, 4.4), lab(8, 89.8, 4), [243.4, -312.4, 3.6],
    ],
    terug: [[253.4, -310.2, 3.3], [260.6, -304.2, 3.1]],
    haltes: [['Oud laboratorium', 250, -258.5], ['Studentenhuis', 277, -204], ['Sterrenwacht', 326, -101.6], ['Dynamohal', ...plek(-5.6, 45)], ['Je piloot', 262.8, -295.6]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Oud laboratorium, het Studentenhuis en de Sterrenwacht', 'Film the Old Laboratory, the Student House and the Observatory'), doel: { wat: 'iconen', namen: ['Oud laboratorium', 'Studentenhuis', 'Sterrenwacht'] } },
      { soort: 'precies', tekst: zeg('Vlieg laag door de steeg langs de Dynamohal', 'Fly low down the alley by the Dynamo Hall'), kort: zeg('Langs de Dynamohal', 'By the Dynamo Hall'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Steeg langs de Dynamohal', 'Alley by the Dynamo Hall'), a: plek(-5.6, 14), b: plek(-5.6, 74) }] } },
      { soort: 'film', tekst: zeg('Stijg op voor het Oud laboratorium en houd het gebouw in beeld', 'Climb in front of the Old Laboratory and keep the building in shot'), merk: zeg('Stijg op', 'Climb'), doel: { wat: 'kraan', toon: 'Oud laboratorium', van: 4, tot: 12, sec: 8 } },
    ],
  }),
  baan({ // ruim een kilometer: vol gas over het water, om de Oostpoort heen en onder de brug door terug
    id: 'oostpoort', naam: zeg('Naar de Oostpoort', 'To the Eastern Gate'), wat: zeg('Hard over het kanaal en onder de Sebastiaansbrug door', 'Fast over the canal and under the Sebastiaansbrug'), zwaar: zeg('Snel', 'Fast'), piloot: { x: 234.6, y: -157.6, kijkt: 0.85 }, klim: 4.4, zicht: 0.6, gas: true, accu: 100,
    punten: [
      [238, -148, 2.8], [249, -137, 2.4], [264, -123.4, 2.3], [280, -109.5, 2.3], [298, -91.5, 2.3], [313, -71, 2.3], [325, -49, 2.3], [334, -27, 2.3], [341, -5, 2.4], [346, 17, 2.8], [350, 38, 3.6], [352.5, 56, 4.6], [353, 72, 5], [350, 88, 5.4], [342.5, 101.5, 7], [331, 110, 9.2], [317, 112, 9.8],
      [303, 106.5, 7.6], [287, 97, 4.6], [269, 85.5, 2.8], [248, 72.5, 2.3], [226, 59, 2.3], [204, 45.5, 2.3], [182, 32, 2.3], [160, 18.5, 2.4], [140, 6, 3], [122, -4.5, 4.8], [109.4, -11.8, 6.4], [102.6, -18.6, 7.4], [104.4, -28, 7.8], [112, -39.4, 7.8], [119.6, -50.8, 7.8], [125, -61.8, 7.8], [121.6, -71.8, 7.8], [111, -79.8, 7.8], [98, -87.6, 7.8], [82, -97, 7.8], [63, -110, 7.8], [40, -127, 7.8], [16, -145, 7.8], [-8, -164, 7.8], [-29, -184, 7.8], [-43, -206, 7.8], [-48, -230, 7.4], [-48, -254, 6.6], [-46, -276, 6],
      [-38, -294, 5], [-23, -303.5, 3.6], [-4, -300, 2.6], [16, -287.5, 2.2], [38, -271.5, 2.1], [60, -255.5, 2.1], [82, -239.5, 2], [102, -224.5, 1.9], [119, -212.4, 1.8], [132, -204.4, 2.2], [144, -199.6, 4.2], [155, -200, 7.6], [166, -204, 11.2], [177.4, -207.4, 13.6], [188.6, -205.6, 14], [198.6, -198.4, 13], [206.6, -188, 11], [214, -177, 8.6],
    ],
    terug: [[221.6, -166.4, 6], [229.6, -156.6, 4]],
    haltes: [['Sterrenwacht', 298, -91.5], ['Oostpoort', 331, 110], ['Zuidpoort', 63, -110], ['Sebastiaansbrug', 119, -212.4], ['Oud laboratorium', 177.4, -207.4], ['Je piloot', 238, -148]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Oostpoort, de Witte ophaalbrug en de Sebastiaansbrug', 'Film the Eastern Gate, the White Drawbridge and the Sebastiaansbrug'), doel: { wat: 'iconen', namen: ['Oostpoort', 'Witte ophaalbrug', 'Sebastiaansbrug'] } },
      { soort: 'precies', tekst: zeg('Vlieg 150 meter aan één stuk vol gas, laag over het kanaal', 'Fly 150 metres at full throttle in one go, low over the canal'), merk: ['Rijn-Schiekanaal'], doel: { wat: 'sprint', meters: 150, snel: 16, hoog: 5, breed: 13, langs: [[[238, -148], [298, -91.5], [334, -27], [350, 38]]] } },
      { soort: 'film', tekst: zeg('Duik onder de brug door en stijg tot het Oud laboratorium in beeld is', 'Fly under the bridge and climb until the Old Laboratory is in shot'), doel: { wat: 'onthulling', steeg: { naam: 'Sebastiaansbrug', a: [98, -227.4], b: [139, -198.2], hoe: 'onder' }, toon: 'Oud laboratorium', sec: 7 } },
    ],
  }),
  baan({
    id: 'markt', naam: zeg('Om de Nieuwe Kerk', 'Round the New Church'), wat: zeg('Van de Markt omhoog en tussen twee torenspitsen door', 'Up from the Markt and between two spires'), zwaar: zeg('Hoog', 'High'), piloot: { x: -297.5, y: 253, kijkt: 3.66 }, klim: 6, zicht: 0.7, accu: 90,
    punten: [
      [-303, 250, 3.6], [-315, 243.5, 5.4], [-328, 236.5, 8], [-341, 229.5, 11], [-351, 220.5, 14], [-354.5, 207.5, 17], [-355, 194, 20.4], [-363, 183.5, 24], [-377, 179.5, 28], [-392, 184, 32], [-403, 194, 35.6], [-408, 208, 38.6], [-404, 223, 41], [-392, 233.5, 43], [-376, 240, 44.8], [-358, 246, 46.6], [-339, 252, 48.6], [-320, 258, 50.6], [-301, 263.5, 52.6],
      [-284, 264, 54.8], [-269, 258.5, 57.4], [-253, 256.5, 60], [-239, 263, 62.6], [-231.5, 276, 65], [-233, 291, 67], [-243.5, 301.5, 68.6], [-258, 303.5, 69.6], [-271, 296.5, 69.4], [-277.5, 283, 67.6], [-274.5, 268, 64.6], [-263, 256, 60.8], [-248, 248, 56.4], [-233.5, 238.5, 52], [-220.5, 226, 48], [-207.5, 210, 44.6], [-194, 192.2, 41.6], [-182, 176, 38], [-169.5, 164.5, 33.8], [-155, 163, 29.4], [-143.5, 172, 25], [-139, 187, 20.8], [-139.5, 203, 16.8], [-141, 220, 13],
      [-142.5, 237, 9.8], [-145, 254, 7.4], [-151, 270, 6], [-163, 279, 5.4], [-178, 276.5, 5.2], [-193, 269, 5.2], [-208, 263.5, 5], [-224, 262.5, 4.8], [-240, 259.5, 4.6], [-256, 256.5, 4.4], [-272, 255, 4.2],
    ],
    terug: [[-288, 254.5, 3.9]],
    haltes: [['Stadhuis', -351, 220.5], ['Toren van de Nieuwe Kerk', -243.5, 301.5], ['Maria van Jesse', -194, 192.2], ['Het Blauwe Hart', -224, 262.5], ['Je piloot', -303, 250]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Stadhuis, de Maria van Jesse en Het Blauwe Hart', 'Film the Town Hall, the Maria van Jesse and the Blue Heart'), doel: { wat: 'iconen', namen: ['Stadhuis', 'Maria van Jesse', 'Het Blauwe Hart'] } },
      { soort: 'precies', tekst: zeg('Vlieg tussen de twee torens van de Maria van Jesse door', 'Fly between the two towers of the Maria van Jesse'), merk: zeg('Tussen de torens door', 'Between the towers'), hoog: 50, doel: { wat: 'onder', plek: 'Maria van Jesse', hoog: 64, meters: 6, vakken: [{ a: [-203.1, 188.9], b: [-188.7, 199.7], diep: 9 }, { a: [-203.1, 188.9], b: [-195.9, 194.3], diep: 9 }] } },
      { soort: 'film', tekst: zeg('Vlieg een rondje om de toren van de Nieuwe Kerk', 'Circle the tower of the New Church'), doel: { wat: 'rondje', om: 'Toren van de Nieuwe Kerk', x: -254.8, z: -279.8, straal: 31 }, hoog: 72 },
    ],
  }),
  baan({
    id: 'oosteinde', naam: zeg('Door de poort', 'Through the gate'), wat: zeg('De stad in door de landpoort en eruit door de waterpoort', 'Into town through the land gate, out through the water gate'), zwaar: zeg('Lastig', 'Hard'), piloot: { x: 338, y: 65, kijkt: 0.4 }, klim: 5.4, strak: true, accu: 90,
    punten: [
      [342.2, 69.1, 2.8], [336.2, 71.6, 2.5], [333.7, 78, 2.4], [333.2, 87, 2.4], [332.9, 96, 2.4], [331.8, 104.6, 2.4], [329.6, 112.8, 2.4], [327.9, 118.6, 2.3], [326.8, 123, 2.1], [324.8, 126.6, 2], [321.2, 128.5, 2], [317.2, 129.5, 2], [311, 130.9, 2.2], [303, 133.4, 2.5], [294, 137, 2.7], [284, 143, 3], [273, 148.6, 2.9], [260, 152, 2.6], [246, 154.6, 2.5], [230, 158.4, 2.5], [213, 162.9, 2.6], [196, 167.4, 2.6], [179, 173.9, 2.5], [162, 182.8, 2.5], [151, 190.2, 2.7], [143.6, 194.4, 2.9],
      [138.4, 196.4, 3], [133.8, 196.9, 3], [129.4, 196, 3], [125.2, 193.7, 3], [120, 190.1, 3], [112, 184.6, 3], [102, 177.4, 3], [92.4, 170.4, 3], [83.4, 163.6, 3], [80.4, 154.4, 3], [85.6, 143.6, 3], [94.6, 131.4, 2.9], [101.6, 119.4, 2.8], [108.4, 108.4, 2.8], [118, 103, 2.8], [130, 107.6, 2.6], [144, 116.8, 2.5], [159, 127.4, 2.5], [174, 138, 2.5], [188, 148.4, 2.6], [201, 156.6, 2.9], [214, 160.4, 2.9], [228, 158.6, 2.6], [243, 155.2, 2.5], [258, 152.2, 2.6], [270, 149.8, 2.7], [281, 147.6, 2.1], [291.4, 145.2, 1.3], [298, 143.5, 0.6], [304.4, 141.7, 0.3], [312, 139.9, 0.6], [322, 138.8, 1.6],
      [333, 140.4, 2.4], [344, 145.4, 3.4], [353.6, 153.4, 4.8], [356.6, 164, 6.8], [349, 172, 9.2], [338.6, 168.4, 11.8], [334, 157.6, 13.8], [334, 146, 14.4], [337, 134, 13.4], [342.6, 121.6, 11], [347.4, 108.6, 8.4], [350.4, 95.4, 6],
    ],
    terug: [[351.2, 86, 4.6], [350.6, 77.6, 3.8], [348.1, 71.6, 3.2]],
    haltes: [['Witte ophaalbrug', 329, 113.5], ['Oostpoort', 317.2, 129.5], ['Yperstraat', 99, 187], ['Gasthuislaan', 159, 127.4], ['Waterpoort', 303.6, 142], ['Je piloot', 342.2, 69.1]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film de Witte ophaalbrug, de Oostpoort en de Waterpoort', 'Film the White Drawbridge, the Eastern Gate and the Water Gate'), doel: { wat: 'iconen', namen: ['Witte ophaalbrug', 'Oostpoort', 'Waterpoort'] } },
      { soort: 'precies', tekst: zeg('Vlieg door de landpoort en door de waterpoort', 'Fly through the land gate and the water gate'), doel: { wat: 'stegen', stegen: [{ naam: zeg('Landpoort', 'Land gate'), a: [324.4, 127.8], b: [313.6, 130.2] }, { naam: zeg('Waterpoort', 'Water gate'), a: [298.4, 143.35], b: [311, 140] }] } },
      { soort: 'film', tekst: zeg('Draai boven het water om en stijg op tot je over de Oostpoort kijkt', 'Turn round above the water and climb until you look over the Eastern Gate'), merk: zeg('Stijg op bij de Oostpoort', 'Climb by the Eastern Gate'), doel: { wat: 'kraan', toon: 'Oostpoort', van: 4.5, tot: 12, sec: 10 } },
    ],
  }),
  baan({ // de grote ronde: van het laboratorium naar de Markt en terug, op een accu van drie minuten
    id: 'oversteek', naam: zeg('De grote oversteek', 'The grand crossing'), wat: zeg('Over de brug naar de Markt, en over het Oosteinde terug', 'Over the bridge to the Markt, and back along the Oosteinde'), zwaar: zeg('Lang', 'Long'), piloot: { x: 248, y: -249.4, kijkt: 0.9 }, klim: 4.4, zicht: 0.6, gas: true, accu: 180,
    punten: [
      [253.4, -241.6, 3.2], [249.8, -230, 4.2], [248.2, -217.6, 5.4], [245, -205, 7], [238.4, -194, 9.4], [229.6, -185.4, 11.8], [218.6, -183, 13], [208, -189.4, 13.2], [198, -199.4, 12.8], [187, -209.4, 12.4], [175, -218.4, 12.4], [161, -224.8, 13], [146, -227, 14.2], [132, -225, 14.8], [120.4, -217.6, 13.6], [112, -206.4, 11.8], [105.2, -194, 10.8], [98, -180.4, 10], [89.6, -165.6, 9.2], [80, -151.4, 8.4], [69, -139.6, 7.8], [55, -132.8, 7.8], [40, -133.4, 8.2],
      [22, -141, 8.6], [4, -150.6, 8.6], [-15, -162.4, 8.6], [-34, -174.6, 9], [-53, -186.6, 10], [-71, -198, 12], [-89, -208, 14.4], [-107, -211.6, 15], [-123, -206, 12.6], [-133, -193, 9], [-136.6, -176, 5.8], [-139.6, -157, 4.6], [-147, -138, 4.4], [-155, -119, 4.4], [-161, -100, 4.6], [-168, -81, 4.6], [-175.6, -62, 4.4], [-183, -43, 4.4], [-190, -24, 4.4], [-196.6, -5, 4.4], [-203.4, 14, 4.6], [-210.6, 32, 5.2], [-221.4, 47, 6], [-231.6, 62, 6.4], [-239, 78, 6.8],
      [-244.6, 94, 7], [-249.8, 109.6, 7], [-256.4, 125.6, 6.6], [-264.4, 141.4, 6.2], [-273.4, 157.6, 6], [-283.3, 175, 6], [-291.6, 189.6, 6], [-299, 201.4, 6], [-306, 210, 6], [-315, 214.4, 6], [-327, 211, 6], [-339, 209.6, 6.6], [-349, 214.6, 7.6], [-353, 224.6, 9.4], [-349.6, 235, 12], [-340, 241.6, 15.6], [-328, 247, 20], [-316, 254, 25.4], [-304.6, 262.4, 31.4], [-292, 268, 37], [-279, 264.6, 40.8],
      [-266, 257, 42], [-249, 256, 40.8], [-231, 263, 38.4], [-213, 272.8, 35], [-194, 283.4, 31], [-175, 293.6, 26.6], [-158, 302.8, 22.2], [-142, 311.4, 17.8], [-126, 319.4, 13.6], [-110, 323.4, 10], [-94, 320, 7.4], [-72, 310.4, 5.6], [-50, 300.2, 5], [-28, 289.9, 4.8], [-6, 279.7, 4.8], [16, 269, 4.8], [38, 257.4, 4.8], [59, 245.4, 4.8], [79, 233.4, 4.8], [98, 222, 4.8], [118, 210.4, 4.8], [138, 198.4, 4.8], [158, 186, 4.8], [179, 174, 4.8], [200, 166.4, 4.8], [221, 161, 4.8], [242, 156, 5], [262, 152, 6],
      [280, 148.6, 8], [296, 147, 10.8], [311, 146.5, 13], [326, 142.5, 13.6], [339, 132.5, 13], [348, 117, 11.4], [353, 99, 9.4], [354, 80, 7.6], [353, 60, 6.4], [350.5, 39, 5.4], [346.5, 17, 5], [341, -5, 5], [334, -27, 5], [325, -49, 5.2], [313, -71, 6], [297, -92, 8], [279, -110, 11], [260, -127.4, 15], [242, -145, 19], [227, -164, 22.8], [216, -184, 25.4], [211, -205, 26.8], [211.6, -226, 27], [217, -246, 26.8], [225.6, -262.4, 25.2], [237, -273.8, 21], [250.4, -277.4, 16.4], [261.4, -271.6, 12], [265, -260.6, 8.2],
    ],
    terug: [[261.2, -250, 5.2]],
    haltes: [['Oud laboratorium', 198, -199.4], ['Sebastiaansbrug', 105.2, -194], ['Zuidpoort', 4, -150.6], ['Brabantse Turfmarkt', -239, 78], ['Stadhuis', -353, 224.6], ['Toren van de Nieuwe Kerk', -249, 256], ['Oosteinde', 98, 222], ['Oostpoort', 339, 132.5], ['Je piloot', 253.4, -241.6]],
    opdrachten: [
      { soort: 'iconen', tekst: zeg('Film het Oud laboratorium, het Stadhuis, de Nieuwe Kerk en de Oostpoort', 'Film the Old Laboratory, the Town Hall, the New Church and the Eastern Gate'), doel: { wat: 'iconen', namen: ['Oud laboratorium', 'Stadhuis', 'Nieuwe Kerk', 'Oostpoort'] } },
      { soort: 'precies', tekst: zeg('Volg laag de gracht en houd de toren van de Nieuwe Kerk 90 meter in beeld', 'Follow the canal low and keep the New Church tower in shot for 90 metres'), merk: zeg('Houd de Nieuwe Kerk in beeld', 'Keep the New Church in shot'), kort: zeg('Nieuwe Kerk in beeld', 'New Church in shot'), doel: { wat: 'volg', toon: 'Toren van de Nieuwe Kerk', meters: 90, hoog: 8, ver: 520, langs: [[-139.6, -157], [-155, -119], [-168, -81], [-190, -24], [-203.4, 14], [-221.4, 47]], breed: 9 } },
      { soort: 'film', tekst: zeg('Kom uit de Jacob Gerritstraat de Markt op, met het Stadhuis in beeld', 'Come out of Jacob Gerritstraat onto the Markt with the Town Hall in shot'), doel: { wat: 'onthulling', steeg: { naam: 'Jacob Gerritstraat', a: [-271, 153.4], b: [-300.4, 203.4] }, toon: 'Stadhuis', sec: 6 } },
    ],
  }),
];
function plek(u: number, v: number): [number, number] { const [x, y] = lab(u, v, 0); return [x, y]; }
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
