// Route 1: Zeugstraat, Bostelbrug, Lange Tiendeweg, Achter de Kerk, toren, Markt, rond het Stadhuis.
// Meters oost, noord en hoog ten opzichte van RD (108500, 447230). In three.js is dat (x, z, -y).
import { CatmullRomCurve3, Vector3 } from 'three';

const PUNTEN: [number, number, number][] = [
  [104, 125, 3.2], [122, 111, 2.6], [138, 93, 2.4], [153, 71, 2.6], [167, 46, 2.6], [180, 24, 2.8], [193, 9, 3], [194, -4, 3.1],
  [188, -14, 3.4], [176, -19.5, 3.6], [164, -26, 4], [153.5, -34, 5.5], [146.5, -42, 8.5], [136, -48.5, 13], [118, -51, 18],
  [92, -53, 23], [64, -54, 25.5], [40, -53, 26], [24, -44, 24], [17, -29, 19], [16, -10, 12.5], [18, 10, 7.5], [23, 32, 5.2],
  [36, 51, 5], [54, 55, 6], [66, 42, 7], [69, 22, 8.5], [63, 0, 10], [48, -14, 12],
];

export const route = new CatmullRomCurve3(PUNTEN.map(([x, y, z]) => new Vector3(x, z, -y)), false, 'centripetal');
route.arcLengthDivisions = 600;
export const routeLengte = route.getLength();

export const start = (() => {
  const pos = route.getPointAt(0), t = route.getTangentAt(0);
  return { pos, yaw: Math.atan2(-t.x, -t.z) };
})();
