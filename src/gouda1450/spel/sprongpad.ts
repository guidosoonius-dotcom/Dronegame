// De sprong naar 1450: hoe de camera vliegt en wanneer wat gebeurt. Je draait over de Markt van nu om het stadhuis, dat steen voor steen verdwijnt tot de steigers overblijven; daarna vlieg je over de stad van 1450 naar het begin van de route.
// Zuivere rekenkunde, want het hulpmiddel dat de Markt van nu vastlegt (tools/gouda1450/nu.mjs) gebruikt hetzelfde pad.
import { CatmullRomCurve3, Vector3 } from 'three';

/** Het midden van het stadhuis (oost, noord). */
export const MIDDEN = { x: 44.6, y: 18.4 } as const;
/** Het jaar waar je uitkomt, en de dag erbij. */
export const JAAR = 1450, DATUM = ['Donderdag 15 oktober', 'Thursday 15 October'] as const;
/** Het stadhuis van nu gaat steen voor steen uit elkaar, tot de bouwplaats van toen overblijft. */
export const STENEN = true;
/** Wanneer wat gebeurt, in seconden. De golf is de grens van de tijd die over de Markt naar buiten loopt. */
export const TIJD = { stenen: 3.1, stenenAf: 8.4, golf: 6.9, golfAf: 9.3, weg: 9.3, eind: 15.4 } as const;
/** Zoveel keer is de Markt van nu vastgelegd, verdeeld over het rondje. */
export const SCHOTEN = { aantal: 16, tot: 9.4, hoek: 84, breed: 1280, hoog: 720 } as const;

const G = Math.PI / 180, zacht = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export interface Blik { pos: Vector3; naar: Vector3; hoek: number; rol: number }
/** Hoe de lucht van nu wegbrandt: vanaf welke golf, hoeveel later hogerop, hoe grillig de rand is, en hoe snel. */
export const LUCHT = { van: 14, hoog: 0.55, grillig: 26, vaart: 0.9 } as const;
/** Hoe ver de golf is, in meters vanaf het midden. */
export const golf = (t: number) => (t < TIJD.golf ? 0 : 6 + 230 * ((t - TIJD.golf) / (TIJD.golfAf - TIJD.golf)) ** 1.7);

/** Het rondje om het stadhuis. Je begint laag voor de voorgevel, zwaait langs de zonkant naar achteren en stijgt; aan het eind hang je bijna stil boven de bouwplaats. */
function rondje(t: number): Blik {
  const v = Math.min(1, Math.max(0, (t + 0.6) / (TIJD.weg + 0.5))), a = (240 - 116 * v * v * (3 - 2 * v)) * G, r = 46 - 13 * zacht(0, 3.2, t) + 4 * zacht(6, 9.3, t), h = 3.6 + 2.8 * zacht(0, 4, t) + 12.6 * zacht(3.6, 9.8, t);
  return { pos: new Vector3(MIDDEN.x + r * Math.cos(a), h, -(MIDDEN.y + r * Math.sin(a))), naar: new Vector3(MIDDEN.x, 13 - 7 * zacht(2.5, 9, t), -MIDDEN.y), hoek: 80 - 4 * zacht(0, 5, t), rol: -0.045 * zacht(0.5, 2.5, t) * (1 - zacht(7, 9.3, t)) };
}

const START = { pos: new Vector3(), yaw: 0 }, KASTEEL = new Vector3(205, 4, 440);
let baan: CatmullRomCurve3 | null = null;
/** Waar de route begint; het laatste stuk van de sprong eindigt precies daar. Je kijkt onderweg naar de Haven en het kasteel, en zakt zo de straat in. */
export function naarStart(pos: Vector3, yaw: number) {
  START.pos.copy(pos); START.yaw = yaw;
  baan = new CatmullRomCurve3([rondje(TIJD.weg).pos, ...[[40, 22, 27], [47, -45, 30], [40, -160, 32], [6, -300, 31], [-48, -430, 27], [-84, -515, 20]].map(([x, y, h]) => new Vector3(x, h, -y)), pos.clone().add(new Vector3(3, 11, -9)), pos.clone().add(new Vector3(0, 3.5, -0.6)), pos.clone()], false, 'centripetal');
}
/** Waar de camera is op tijdstip t en waar hij naar kijkt. */
export function kijk(t: number): Blik {
  if (t <= TIJD.weg || !baan) return rondje(Math.min(t, TIJD.weg));
  const u = Math.min(1, (t - TIJD.weg) / (TIJD.eind - TIJD.weg)), a = 0.2, b = 0.34, e = Math.min(1, (u < a ? (u * u) / (2 * a) : u > 1 - b ? 1 - a / 2 - b / 2 - (1 - u) ** 2 / (2 * b) : u - a / 2) / (1 - a / 2 - b / 2));
  const pos = baan.getPointAt(e), oud = rondje(TIJD.weg), richting = (q: Vector3) => q.clone().sub(pos).normalize(), slot = new Vector3(-Math.sin(START.yaw), -0.03, -Math.cos(START.yaw)).normalize();
  const blik = oud.naar.clone().sub(oud.pos).normalize().lerp(richting(KASTEEL), zacht(0, 0.3, u)).normalize().lerp(slot, zacht(0.5, 1, u)).normalize();
  return { pos, naar: pos.clone().addScaledVector(blik, 30), hoek: oud.hoek + 14 * zacht(0, 0.35, u), rol: 0 };
}
/** Op welk moment van het rondje opname i gemaakt is, en tussen welke twee opnamen je op tijdstip t zit. */
export const schotTijd = (i: number) => (SCHOTEN.tot * i) / (SCHOTEN.aantal - 1);
export const tussen = (t: number): [i: number, deel: number] => { const v = Math.min(SCHOTEN.aantal - 1.0001, Math.max(0, (t / SCHOTEN.tot) * (SCHOTEN.aantal - 1))), i = Math.floor(v); return [i, v - i]; };
/** Het jaartal: eerst 2027, dan steeds sneller terug, en rustig uitlopen in 1450. */
export function jaar(t: number, nu: number): number { const v = Math.min(1, Math.max(0, (t - TIJD.stenen + 0.5) / (TIJD.golfAf - 0.3 - TIJD.stenen + 0.5))), s = v * v * v * (v * (6 * v - 15) + 10); return Math.round(nu - (nu - JAAR) * s); }
