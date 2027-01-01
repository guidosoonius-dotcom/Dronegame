// De lijn waar je in 1450 langs vliegt, van bovenaf: van de voorstad door de Dijkspoort, over het Veerstal de Haven in, achterlangs over de erven, onder de Donkere Sluis door, langs de Sint-Jan en rond de Markt. Wat er vlak langs staat krijgt het fijnste werk.
export const BAANLIJN: [x: number, y: number][] = [[-104, -561], [-100, -561], [-9, -530], [146, -494], [172, -495], [197, -514], [220, -520], [238, -519], [250, -512], [255, -497], [247, -468], [197, -379], [156, -299], [143, -292], [121, -301], [108, -300], [90, -281], [67, -231], [69, -220], [90, -208], [92, -198], [52, -159], [23, -138], [16, -124], [18, -113], [38, -95], [43, -68], [56, -51], [58, -42], [53, -32], [33, -25], [28, -17], [24, 9], [14, 39], [16, 67], [25, 76], [41, 74], [61, 55], [73, 34], [74, 22], [69, 7], [42, -28], [34, -31], [25, -27], [23, -20], [27, -9]];
/** Hoe ver een plek van die lijn ligt, in meters. */
export function naastBaan(x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < BAANLIJN.length; i++) { const [ax, ay] = BAANLIJN[i - 1], [bx, by] = BAANLIJN[i], vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); best = Math.min(best, Math.hypot(x - ax - t * vx, y - ay - t * vy)); }
  return best;
}
