// De lijn waar je in 1670 langs vliegt, van bovenaf: van de Gouwe buiten de muur door de boog, over het Nonnenwater en het Raam, langs de Visbanken, onder de Donkere Sluis door, achter de Sint-Jan langs, door de Waag en om het stadhuis. Wat er vlak langs staat krijgt het fijnste werk.
export const BAANLIJN: [x: number, y: number][] = [[-556, -34], [-512, 22], [-490, 42], [-480, 49], [-456, 54], [-446, 54], [-427, 46], [-380, 12], [-327, -38], [-324, -48], [-329, -56], [-357, -80], [-364, -90], [-367, -100], [-362, -110], [-354, -121], [-274, -218], [-244, -247], [-226, -256], [-224, -262], [-241, -289], [-242, -298], [-238, -308], [-230, -316], [-220, -319], [-209, -316], [-180, -300], [-170, -302], [-152, -316], [-144, -319], [-136, -316], [-102, -283], [-99, -277], [-115, -242], [-113, -233], [-105, -226], [-76, -222], [-60, -213], [-29, -188], [-24, -182], [-14, -163], [2, -146], [10, -139], [20, -136], [28, -139], [80, -188], [88, -194], [98, -196], [107, -191], [138, -161], [138, -153], [129, -136], [130, -126], [138, -120], [160, -109], [168, -101], [172, -90], [173, -66], [180, -58], [198, -46], [199, -36], [188, 8], [128, 105], [107, 126], [85, 135], [77, 131], [71, 106], [71, 94], [61, 72], [56, 62], [36, 48], [28, 40], [25, 28], [25, 16], [28, 5], [36, -4], [45, -5], [51, 2], [49, 11], [48, 19], [50, 35]];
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
