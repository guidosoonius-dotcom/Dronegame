// Wat er op straat geschilderd staat, nagemeten op de luchtfoto: de stroken, haaientanden en blokken op het kruispunt aan de voet van de hefbrug, de strepen op de Henegouwerweg en de oprit van de Kerkweg-Oost, en het gekleurde zebrapad.
import type { Bouwer, Kleur } from '../../stad/bouwer';
import { strepen, tekstBreed } from '../../stad/letters';
import { vanBrug } from './hefbrug';
import { wegHoogte } from './kruisen';
import { WEG } from './steen';

type P2 = readonly [number, number];
const VERF: Kleur = [228, 228, 222], ROOD: Kleur = [204, 92, 86], DIEP: Kleur = [66, 78, 128], LICHT: Kleur = [146, 192, 206];

export function wegverf(b: Bouwer) {
  const was = b.zweeft; b.zweeft = true; b.zet().verf(VERF, WEG); const H = 0.024, p3 = (x: number, y: number, h = H): [number, number, number] => [x, wegHoogte(x, y) + h, -y];
  /** Een streep van punt naar punt: `d` breed, met stukken van `aan` meter en gaten van `uit` meter ertussen. */
  const streep = (l: readonly P2[], d = 0.12, aan = 0, uit = 0) => { let over = 0; for (let i = 0; i < l.length - 1; i++) { const [[ax, ay], [bx, by]] = [l[i], l[i + 1]], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, stuk = (s: number, t: number) => { const n = Math.max(1, Math.ceil((t - s) / 6)); for (let j = 0; j < n; j++) { const u = s + ((t - s) * j) / n, v = s + ((t - s) * (j + 1)) / n, q = (m: number, r: number) => p3(ax + ux * m + uy * r, ay + uy * m - ux * r); b.vlak(q(u, d / 2), q(v, d / 2), q(v, -d / 2), q(u, -d / 2)); } }; if (!aan) stuk(0, L); else { let s = -over; for (; s < L; s += aan + uit) if (s + aan > 0) stuk(Math.max(0, s), Math.min(L, s + aan)); over = L - s + aan + uit; if (over >= aan + uit) over -= aan + uit; } } };
  /** Blokken of tanden naast elkaar langs een lijn; `punt` is de kant waar de tanden heen wijzen (in meters naar rechts). */
  const rij = (a: P2, z: P2, stap: number, maat: number, punt = 0) => { const L = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / L, uy = (z[1] - a[1]) / L, q = (m: number, r: number) => p3(a[0] + ux * m + uy * r, a[1] + uy * m - ux * r); for (let s = 0; s < L; s += stap) { if (punt) b.vlak(q(s, 0), q(s + maat, 0), q(s + maat / 2, punt)); else b.vlak(q(s, maat / 2), q(s + maat, maat / 2), q(s + maat, -maat / 2), q(s, -maat / 2)); } };
  // het kruispunt: de stroken uit het noorden en het zuiden, met hun stopstrepen
  streep([[235.75, 191], [233.9, 181.25]]); streep([[239.25, 192], [236.9, 180.9]], 0.14); streep([[242.5, 192], [239.75, 180.25]], 0.14); streep([[245.4, 192], [242.85, 180]], 0.2); streep([[248.6, 192], [245.6, 180.25]]); streep([[235.5, 187.4], [244.1, 185.65]], 0.34);
  streep([[226, 150], [223.6, 141.1]]); streep([[229, 148.5], [226.6, 140.25]], 0.2); streep([[231.75, 147.5], [229.6, 140.25]], 0.14); streep([[234.75, 146.75], [233, 140.25]]); streep([[228, 145.1], [234.1, 143.4]], 0.34);
  // de oversteken voor fietsers, en de lijnen die je over het kruispunt leiden
  for (const l of [[[233.9, 181.25], [245.75, 178.25]], [[234.1, 179], [243.75, 176.85]], [[226.5, 154.1], [235.75, 151]], [[226.4, 152.25], [235, 149.5]], [[226.75, 149.85], [234.75, 147.35]]] as P2[][]) streep(l, 0.12, 0.5, 0.5);
  streep([[232.85, 177], [232.2, 174.8], [230.7, 172.4], [228.25, 170.25]]); streep([[236.1, 178.25], [233.15, 169.5], [231.5, 164]], 0.12, 1.1, 0.9); streep([[239.15, 177.5], [236.1, 168.5], [234, 161]], 0.12, 1.1, 0.9); streep([[242.2, 176.75], [239.4, 168.4], [235.5, 158.5]], 0.12, 1.1, 0.9); for (const r of [-0.13, 0.13]) streep([[225.6, 165 + r], [230.75, 163.75 + r]], 0.1);
  // het fietspad langs de Henegouwerweg: blokken aan weerskanten, tanden voor wie voorrang geeft, en een streep in het midden
  rij([246.85, 171.85], [238.5, 153.5], 0.94, 0.46); rij([249.3, 170.75], [243, 157], 0.94, 0.46); rij([244.6, 175.2], [238.1, 154.6], 1, 0.62, 0.62); rij([247.2, 163.6], [249.7, 168.8], 1, 0.62, 0.62); streep([[250.75, 189], [250.25, 177.5]], 0.1); streep([[249.1, 174.4], [242, 156]], 0.1, 1.2, 1.5); streep([[240.25, 154.25], [237.2, 144.6]], 0.1); streep([[250.35, 182.9], [248.9, 183]], 0.26); streep([[238.1, 145.9], [239.6, 145.5]], 0.26);
  // de mond van de Brugweg, en de streep aan het eind van de brug
  streep([[246.9, 163.5], [258, 163.86]]); streep([[250, 166.25], [258.4, 166.35]], 0.12, 1.1, 1.35); streep([[248.5, 161], [258.4, 161.62]], 0.12, 1.1, 1.35); streep([[250.15, 163.75], [250.15, 166.2]], 0.34); streep([[253.2, 166.75], [253.4, 168.6]], 0.26); streep([vanBrug(24.6, 0.2), vanBrug(24.6, 2.9)], 0.34);
  // de Henegouwerweg verderop, en de oprit van de Kerkweg-Oost met zijn dubbele streep
  streep([[245.4, 192], [246.6, 208], [247.6, 222], [249, 244], [250, 268], [250.2, 292]], 0.14, 3, 3); streep([[239.25, 192], [240.7, 206], [241.2, 214]], 0.14, 1, 1.4); streep([[242.5, 192], [244.3, 206], [245, 212]], 0.14, 1, 1.4); streep([[235.75, 191], [236.5, 196], [239, 220], [241.3, 244], [243.4, 268], [244.3, 292]]); streep([[248.6, 192], [248.95, 196], [251.2, 220], [254.2, 244], [255.7, 268], [254, 292]]);
  streep([[226.6, 140.25], [223, 126], [217.2, 105], [214.8, 88], [212.7, 60], [211.5, 44]], 0.14, 3, 3); streep([[223.6, 141.1], [218.5, 124], [212.5, 100], [208.1, 60], [207.1, 44]]); streep([[233, 140.25], [228, 124], [222, 100], [217.2, 60], [215.9, 44]]);
  for (const r of [-0.12, 0.12]) streep([[173.8, 174.6], [155, 178.7], [136.5, 184.4], [117.4, 191.9], [101.7, 198.3], [83, 203.7], [66, 208.6], [52, 211.6], [42, 213.2]].map(([x, y]) => [x, y + r]), 0.1);
  // waar de Oranjelaan en de keerplek voorrang geven
  rij([-19.2, 233.4], [-14.6, 234.6], 0.9, 0.55, -0.6);
  // het gekleurde zebrapad op de Kerkweg-Oost: witte strepen op rood, donkerblauw en lichtblauw, met een plateau ervoor en erna
  const zebra = (cx: number, cy: number, l: number, d: number, kleur: Kleur, h = H) => { const [ux, uy] = [0.979, -0.205], q = (m: number, r: number) => p3(cx + ux * m + uy * r, cy + uy * m - ux * r, h); b.verf(kleur, WEG).vlak(q(-l / 2, d / 2), q(l / 2, d / 2), q(l / 2, -d / 2), q(-l / 2, -d / 2)); };
  for (const [x, y, k] of [[15.4, 221.5, ROOD], [15.14, 220.4, DIEP], [14.9, 219.3, ROOD], [14.7, 218.2, LICHT], [14.17, 215.7, LICHT], [13.9, 214.6, ROOD], [13.6, 213.5, DIEP]] as [number, number, Kleur][]) { zebra(x, y, 5, 1.02, k); zebra(x, y, 4, 0.5, VERF, H + 0.008); }
  b.verf(VERF, WEG); for (const [a, z, kant] of [[[12.2, 221.25], [11.6, 218.5], -1], [[20, 219.4], [19.58, 216.8], 1], [[11.2, 216.6], [10.8, 214.5], -1], [[19.17, 214.8], [18.7, 212.3], 1]] as [P2, P2, number][]) { streep([a, z], 0.16); for (let i = 0; i < 9; i++) { const t = (i + 0.2) / 8.6, x = a[0] + (z[0] - a[0]) * t, y = a[1] + (z[1] - a[1]) * t, l = i % 2 ? 1.1 : 2.3; streep([[x, y], [x + kant * l * 0.979, y - kant * l * 0.205]], 0.11); } }
  { const q = (x: number, y: number, h: number) => p3(x, y, h); b.verf(ROOD, WEG).vlak(q(24.6, 217.3, H), q(30, 215.3, H), q(30, 217.8, H)).verf(VERF, WEG).vlak(q(25.6, 217.2, H + 0.008), q(29.75, 215.7, H + 0.008), q(29.75, 217.5, H + 0.008)); }
  // de drempels op de Oranjelaan en de Noordkade: een dwarsstreep met om en om lange en korte toetsen, rechts van de looprichting. En bij de school drie strepen met de schoolzone erachter
  b.verf(VERF, WEG); for (const [a, z] of [[[-8.4, 268.3], [-2.9, 266.7]], [[8.1, 292.4], [3.1, 294.8]], [[50.6, 342.95], [53.2, 338.7]], [[59.25, 353.1], [54.5, 350.6]], [[141.75, 398.3], [138.25, 400.75]]] as [P2, P2][]) { const L = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / L, uy = (z[1] - a[1]) / L, n = Math.round(L / 0.31); streep([a, z], 0.16); for (let i = 0; i <= n; i++) { const x = a[0] + ((z[0] - a[0]) * i) / n, y = a[1] + ((z[1] - a[1]) * i) / n, l = i % 2 ? 1.35 : 2.8; streep([[x, y], [x + uy * l, y - ux * l]], 0.1); } }
  for (const s of [0, 0.32, 0.64]) streep([[32.6 + s * 0.72, 330.75 + s * 0.7], [35.9 + s * 0.72, 327.05 + s * 0.7]], 0.13);
  { const h = 0.8, t = 'SCHOOLZONE', l = tekstBreed(t, h, 0.16) / 2, [ux, uy] = [0.697, -0.717]; for (const [x0, y0, x1, y1] of strepen(t, h, 0.16)) { const q = (x: number, y: number): P2 => [35.4 + ux * (x - l) - uy * (y - h / 2) + 0.35, 329.75 + uy * (x - l) + ux * (y - h / 2) + 0.35]; streep([q(x0, y0), q(x1, y1)], 0.12); } }
  b.zweeft = was;
}
