// De lijn waar je in 1670 langs vliegt: oost, noord en hoog, in meters. De route (route.ts) gebruikt alle drie de getallen; de stad kijkt alleen van bovenaf, want wat er vlak langs staat krijgt het fijnste werk.
export const PUNTEN: [x: number, y: number, hoog: number][] = [
  // de Gouwe buiten de muur: achter de trekschuit aan, onder de Jan Kattenbrug door
  [-556, -34, 2.6], [-548, -24.5, 2.9], [-540, -14, 3.3], [-531, -2, 3.8], [-522, 9.5, 4.2], [-512, 21.5, 4.2], [-501.5, 33, 3.8], [-490.5, 42.5, 3], [-480, 48.8, 2.2], [-468.5, 52, 1.9], [-456.5, 54.5, 2.3], [-445.5, 54.5, 2.8], [-435, 50.5, 2.6],
  // door de boog in de stadsmuur, over het schip heen dat er ook door moet
  [-427, 45.8, 2.45], [-420.5, 40.8, 2.35], [-413.5, 35.6, 2.35], [-404, 29.5, 2.6], [-392, 21.5, 3.2], [-380, 12, 3.6], [-368, 1, 3.4], [-356, -9.5, 3.2], [-345, -19.5, 3.6],
  // over de Nonnenbrug het Nonnenwater in
  [-335, -29, 4.5], [-327, -38.5, 5.4], [-324, -48, 5.6], [-329, -56, 4.8], [-337.5, -63, 3.6], [-347, -71, 2.7], [-357, -80, 2.3], [-364.5, -89.5, 2.2], [-367, -100, 2.3], [-362.5, -110.5, 2.5],
  // het Raam
  [-354.5, -121, 2.8], [-345, -132.5, 3.4], [-335, -145, 4.2], [-325, -157.5, 4.8], [-315, -170, 4.6], [-305, -182.5, 3.8], [-295, -194.5, 3], [-284.5, -206.5, 2.6], [-274, -218.5, 2.6], [-263.5, -229.5, 3.2], [-253.5, -239, 4.4], [-243.5, -247, 5], [-234, -252, 4], [-226.5, -256.5, 2.6],
  // onder een huis door het erf van de pottenbakker op
  [-224.3, -262.5, 1.9], [-227.6, -268.8, 1.75], [-232.4, -275.1, 1.75], [-237.2, -281.4, 1.9], [-241, -289, 2.6], [-241.5, -298.5, 3.6], [-237.5, -308, 4.4], [-229.5, -315.5, 4.6], [-219.5, -318.8, 4], [-209, -316, 3.2], [-199, -309.9, 2.9], [-189.5, -304.2, 2.9], [-180, -299.5, 3.2],
  // over de Schoonbrug en door de Keizerstraat
  [-170, -301.5, 3.8], [-160.5, -308.5, 4.8], [-151.5, -315.5, 5.6], [-143.5, -318.8, 5.8], [-136.5, -315.9, 5.2], [-130.6, -309.6, 4.4], [-123, -303.1, 3.6], [-116, -296.6, 3.2], [-108, -289.2, 3.4], [-102, -283.2, 4.2], [-99, -277.4, 5.2], [-101.2, -271.8, 5.4], [-104.6, -266.2, 4.8], [-108.6, -257.6, 3.9], [-112.2, -250, 3.5], [-114.8, -242, 3.8], [-113.2, -232.6, 4.8], [-105, -226.4, 5.2],
  // tussen de visbanken door
  [-95.5, -222.4, 4.5], [-86, -219.4, 3.4], [-76.5, -215.8, 2.5], [-67.5, -210.9, 1.9], [-58.7, -204.7, 1.7], [-52.9, -199.95, 1.7], [-47.05, -195.2, 1.7], [-41.2, -190.45, 1.7], [-35.4, -185.7, 1.75], [-31.9, -183.9, 2.4], [-28.5, -181, 3.4], [-23.8, -175.6, 4.4], [-19.2, -169.6, 4.9], [-14.4, -163.3, 4.8], [-6, -154, 5], [1.5, -145.5, 5.2],
  // over de Hoornbrug en het gewelf van de Donkere Sluis in
  [10.5, -139, 5.2], [20, -136.2, 3.5], [28.5, -138.8, 1.2], [35.5, -144.95, 0.45], [42, -151, 0.4], [49, -157.5, 0.45], [55.5, -163.8, 1.2],
  // langs de stadskraan naar de Molenwerf
  [61.5, -172.5, 2.6], [69, -181.5, 4.2], [78, -189.5, 6], [88, -195, 7], [97.5, -196, 6.4], [106.6, -190.8, 5], [115, -183.1, 4], [123.4, -175.3, 3.6], [131.8, -167.4, 3.8], [138, -161, 4], [137.5, -153, 4.2],
  // achter de Sint-Jan langs
  [132, -145.5, 4.4], [128.6, -136.5, 4.8], [130.2, -126.5, 5.3], [133.4, -117.4, 5.9], [140, -110.2, 6.5], [149, -106.4, 7.1], [158.5, -103.9, 7.5], [167.3, -99.9, 7.4], [173.2, -91.4, 6.7], [175.2, -80, 5.7], [176, -68, 4.6], [181, -58.4, 3.4], [189.3, -51.4, 3.2], [197.5, -45.5, 3.6],
  // over en onder de bruggen van de Zeugstraat
  [199, -35.5, 3.5], [197, -24.5, 3.8], [194, -13.5, 4.5], [192.4, -2.5, 4.3], [188.5, 8.5, 4.2], [183, 19, 4.4], [177, 29.5, 3.6], [170.5, 40, 2], [164, 50.5, 0.9], [157.5, 61, 0.9], [151, 71.5, 2], [144, 82.5, 3.2], [137, 93.5, 3.8], [128.5, 105, 3.8], [118.5, 116, 3.8], [107, 126, 4.6], [95.5, 132.5, 4.8], [85, 135.4, 3.8],
  // van achteren de Waag in en er aan de voorkant weer uit
  [78.04, 130.83, 2.7], [73.24, 123.56, 2.2], [70.25, 116.65, 2.2], [69.27, 111.08, 2.3], [69.68, 106.52, 2.3], [70.3, 102.95, 2], [70.87, 99.56, 1.9], [71.17, 97.41, 1.9], [71.4, 95.65, 1.95], [71.21, 93.82, 1.95], [70.67, 92.1, 1.95], [69.86, 90.51, 1.9], [68.45, 88.94, 1.85], [66.8, 87.27, 1.9], [64.49, 84.86, 1.95], [61.26, 80.77, 2.1],
  // over de Markt, om het stadhuis heen omhoog naar de ooievaar
  [61, 71.5, 3], [55.5, 62.5, 4.4], [46.5, 55.5, 6.2], [36.5, 48.5, 8.6], [28.5, 39.5, 11.4], [24.6, 28.5, 14.6], [24.6, 16.5, 17.8], [28.2, 4.8, 20.6], [35.6, -4.2, 22.8], [45, -5, 24.4], [51.2, 2, 25.2], [52.6, 11, 25.5], [52.8, 19, 25.5], [51.6, 27, 25.3], [50.3, 34.6, 25.1],
  // en achter hem aan naar beneden, door de tijdpoort
  [51.4, 42, 23.6], [54.2, 50.5, 20], [57.5, 59, 15.9], [60.33, 67.29, 12.6], [62.3, 74, 11],
];
/** Dezelfde lijn van bovenaf, zonder de punten die toch al op een rechte liggen. */
export const BAANLIJN: [x: number, y: number][] = PUNTEN.filter(([x, y], i) => { const a = PUNTEN[i - 1], b = PUNTEN[i + 1]; if (!a || !b) return true; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l > 0.35; }).map(([x, y]) => [x, y]);
/** Hoe ver een plek van die lijn ligt, in meters. */
export function naastBaan(x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < BAANLIJN.length; i++) { const [ax, ay] = BAANLIJN[i - 1], [bx, by] = BAANLIJN[i], vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); best = Math.min(best, Math.hypot(x - ax - t * vx, y - ay - t * vy)); }
  return best;
}
const PUNT = BAANLIJN.slice(1).flatMap(([x, y], i) => { const [a, b] = BAANLIJN[i], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 4)); return Array.from({ length: n }, (_, k): [number, number] => [a + ((x - a) * (k + 0.5)) / n, b + ((y - b) * (k + 0.5)) / n]); });
/** Van hoe dichtbij je de voorkant van een huis ziet. (nx, ny) is de kant waar de gevel naar kijkt; oneindig als je er nooit voorlangs komt. */
export function zietVoor(x: number, y: number, nx: number, ny: number): number {
  let best = Infinity; for (const [px, py] of PUNT) { const u = px - x, v = py - y, voor = u * nx + v * ny; if (voor > 0.6) { const d = Math.hypot(u, v); if (voor > d * 0.08) best = Math.min(best, d); } } return best;
}
