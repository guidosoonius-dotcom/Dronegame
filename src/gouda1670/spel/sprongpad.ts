// De sprong naar 1670: hoe de camera vliegt en wanneer wat gebeurt. Je staat op de Markt van nu voor de Waag. Van alles wat je ziet is dat het gebouw dat blijft staan: vanaf de Waag rolt de tijd terug over het plein, en daarna trek je achteruit over de stad van 1670 naar het begin van de route.
// Zuivere rekenkunde, want het hulpmiddel dat de Markt van nu vastlegt (tools/gouda1450/nu.mjs) gebruikt hetzelfde pad.
import { CatmullRomCurve3, Vector3 } from 'three';

/** Het hart van de golf: net achter de voorgevel van de Waag (oost, noord). */
export const MIDDEN = { x: 68.1, y: 91.1 } as const;
/** Het jaar waar je uitkomt, en de dag erbij. */
export const JAAR = 1670, DATUM = ['Donderdag 29 mei', 'Thursday 29 May'] as const;
/** In 1450 gaat het stadhuis van nu steen voor steen uit elkaar; hier blijft alles heel. */
export const STENEN = false;
/** Wanneer wat gebeurt, in seconden. De golf is de grens van de tijd die over de Markt naar buiten loopt. */
export const TIJD = { stenen: 2.1, stenenAf: 6, golf: 3.1, golfAf: 9.2, weg: 9.3, eind: 16 } as const;
/** Hoe de lucht van nu wegbrandt: vanaf welke golf, hoeveel later hogerop, hoe grillig de rand is, en hoe snel. Hier samen met de buurhuizen, anders blijft er een rechte rand in de lucht staan waar zo'n huis stond. */
export const LUCHT = { van: 16, hoog: 0.34, grillig: 20, vaart: 1.15 } as const;
/** Zoveel keer is de Markt van nu vastgelegd, verdeeld over het rondje. */
export const SCHOTEN = { aantal: 16, tot: 9.3, hoek: 84, breed: 1280, hoog: 720 } as const;

const G = Math.PI / 180, zacht = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export interface Blik { pos: Vector3; naar: Vector3; hoek: number; rol: number }
/** Hoe ver de golf is. Hij kruipt eerst over het plein, zodat je elk huis ziet veranderen, en rolt dan de stad in. */
export const golf = (t: number) => (t < TIJD.golf ? 0 : 5 + 231 * ((t - TIJD.golf) / (TIJD.golfAf - TIJD.golf)) ** 2.4);

/** Het rondje voor de Waag langs: je begint laag op het plein, zwaait naar links en stijgt tot boven de daken. */
function rondje(t: number): Blik {
  const v = Math.min(1, Math.max(0, (t + 0.7) / (TIJD.weg + 0.6))), a = (264 - 42 * v * v * (3 - 2 * v)) * G, r = 31 + 8 * zacht(1.5, 9, t), h = 2.3 + 2.4 * zacht(0, 4, t) + 15.5 * zacht(3.6, 9.9, t);
  return { pos: new Vector3(MIDDEN.x + r * Math.cos(a), h, -(MIDDEN.y + r * Math.sin(a))), naar: new Vector3(MIDDEN.x - 2, 8.2 - 2.6 * zacht(3, 9, t), -MIDDEN.y), hoek: 78, rol: 0.035 * zacht(0.5, 2.5, t) * (1 - zacht(7, 9.3, t)) };
}

const START = { pos: new Vector3(), yaw: 0 };
let baan: CatmullRomCurve3 | null = null;
/** Waar de route begint; het laatste stuk van de sprong eindigt precies daar. Je vliegt achteruit, zodat de hele stad voor je openrolt: de daken, de muur, de gracht en de molens. */
export function naarStart(pos: Vector3, yaw: number) {
  START.pos.copy(pos); START.yaw = yaw;
  baan = new CatmullRomCurve3([rondje(TIJD.weg).pos, ...[[-20, 48, 31], [-130, 16, 42], [-270, -22, 46], [-400, -52, 40], [-505, -62, 25]].map(([x, y, h]) => new Vector3(x, h, -y)), pos.clone().add(new Vector3(-3, 9, 7)), pos.clone().add(new Vector3(-0.4, 2.6, 0.8)), pos.clone()], false, 'centripetal');
}
/** Waar de camera is op tijdstip t en waar hij naar kijkt. */
export function kijk(t: number): Blik {
  if (t <= TIJD.weg || !baan) return rondje(Math.min(t, TIJD.weg));
  const u = Math.min(1, (t - TIJD.weg) / (TIJD.eind - TIJD.weg)), a = 0.22, b = 0.36, e = Math.min(1, (u < a ? (u * u) / (2 * a) : u > 1 - b ? 1 - a / 2 - b / 2 - (1 - u) ** 2 / (2 * b) : u - a / 2) / (1 - a / 2 - b / 2));
  const pos = baan.getPointAt(e), oud = rondje(TIJD.weg), slot = new Vector3(-Math.sin(START.yaw), -0.03, -Math.cos(START.yaw)).normalize(), plein = new Vector3(MIDDEN.x, 2, -MIDDEN.y).sub(pos).normalize();
  const blik = oud.naar.clone().sub(oud.pos).normalize().lerp(plein, zacht(0, 0.25, u)).normalize().lerp(slot, zacht(0.35, 0.98, u)).normalize();
  return { pos, naar: pos.clone().addScaledVector(blik, 30), hoek: oud.hoek + 12 * zacht(0, 0.35, u), rol: 0 };
}
/** Op welk moment van het rondje opname i gemaakt is, en tussen welke twee opnamen je op tijdstip t zit. */
export const schotTijd = (i: number) => (SCHOTEN.tot * i) / (SCHOTEN.aantal - 1);
export const tussen = (t: number): [i: number, deel: number] => { const v = Math.min(SCHOTEN.aantal - 1.0001, Math.max(0, (t / SCHOTEN.tot) * (SCHOTEN.aantal - 1))), i = Math.floor(v); return [i, v - i]; };
/** Het jaartal: eerst nu, dan steeds sneller terug, en rustig uitlopen in 1670. */
export function jaar(t: number, nu: number): number { const v = Math.min(1, Math.max(0, (t - TIJD.stenen + 0.5) / (TIJD.golfAf - 0.3 - TIJD.stenen + 0.5))), s = v * v * v * (v * (6 * v - 15) + 10); return Math.round(nu - (nu - JAAR) * s); }
