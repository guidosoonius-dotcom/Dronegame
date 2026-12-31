// De lijn waar je in 1450 langs vliegt, van bovenaf: van de voorstad buiten de Dijkspoort, over het Veerstal, de Haven in, onder de Donkere Sluis door naar de Markt. Wat er vlak langs staat krijgt het fijnste werk.
export const BAANLIJN: [x: number, y: number][] = [[-104, -561], [-65, -550], [-40, -541], [4, -528], [60, -524], [120, -526], [178, -526], [222, -522], [250, -508], [250, -480], [221, -420], [186, -360], [159, -309], [144, -280], [122, -240], [92, -200], [65, -172], [40.5, -150], [23, -138], [15, -120], [18, -93], [18, -60], [27, -26], [26.5, 8], [33, 40], [52, 55], [71, 40], [70, 10], [49, -13]];
/** Hoe ver een plek van die lijn ligt, in meters. */
export function naastBaan(x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < BAANLIJN.length; i++) { const [ax, ay] = BAANLIJN[i - 1], [bx, by] = BAANLIJN[i], vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); best = Math.min(best, Math.hypot(x - ax - t * vx, y - ay - t * vy)); }
  return best;
}
