// De winkelstraten van het Gouweplein: puien met een lichtbak en een uithangbord, balkons met een grijs hek, erkers van rode steen, en een lichte rand langs het dak. De blokken zelf komen uit tools/waddinxveen/gouweplein.py.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { opGevel, type Punt } from '../../stad/gevelhulp';
import { tekst, tekstBreed } from '../../stad/letters';
import { raam } from './bouwdoos';
import { balkon } from './kroon';

const kans = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const WAAR = { kaas: 5, brood: 6, boek: 7, koffie: 8, bloem: 9, mode: 10 } as const;
/** Verzonnen zaken, met wat er in de etalage ligt. Geen echte winkelnamen. */
const ZAKEN: [string, keyof typeof WAAR][] = [['MODE', 'mode'], ['BAKKER', 'brood'], ['KOFFIE', 'koffie'], ['BLOEMEN', 'bloem'], ['BOEKEN', 'boek'], ['SCHOENEN', 'mode'], ['KAAS', 'kaas'], ['THEEHUIS', 'koffie'], ['STRIPS', 'boek'], ['HEREN', 'mode'], ['PLANTEN', 'bloem'], ['BROODJES', 'brood'], ['STOFFEN', 'mode'], ['NOTEN', 'kaas'], ['PAPIER', 'boek'], ['LUNCH', 'koffie'], ['BRUID', 'mode'], ['TAART', 'brood'], ['KRANTEN', 'boek'], ['JASSEN', 'mode'], ['DELICATESSEN', 'kaas'], ['TUIN', 'bloem']];
const KOZIJN: Kleur[] = [[50, 53, 58], [64, 68, 74], [44, 48, 52], [112, 116, 120], [40, 54, 66], [206, 204, 196]], BAK: Kleur[] = [[34, 36, 42], [42, 46, 54], [232, 230, 222], [36, 58, 50], [118, 44, 42], [34, 52, 80], [196, 190, 178]], PIJLER: Kleur[] = [[150, 146, 138], [118, 112, 106], [96, 92, 90]], DOEK: Kleur[] = [[146, 58, 48], [58, 76, 66], [190, 180, 156], [70, 74, 80]];
let zaak = 0;

/** Een pui van x0 tot x1, los voor de gevel. Vol dicht, zodat de getekende pui erachter niet te zien is. */
function pui(los: Bouwer, x0: number, x1: number, H: number, nr: number) {
  const [naam, waar] = ZAKEN[zaak++ % ZAKEN.length], w = x1 - x0, hout = KOZIJN[Math.floor(kans(nr, 1) * KOZIJN.length)], bak = BAK[Math.floor(kans(nr, 2) * BAK.length)], licht = bak[0] + bak[1] > 330, T = H - 0.72, d = 0.055, z = 0.06;
  los.verf(PIJLER[Math.floor(kans(nr, 3) * 3)], MAT.steen).blok(x0 - 0.2, 0, 0, x0 + 0.2, H, 0.12, 'ao').blok(x1 - 0.2, 0, 0, x1 + 0.2, H, 0.12, 'ao');
  const a = x0 + 0.2, b = x1 - 0.2, deur = kans(nr, 4) < 0.5 ? a + 0.75 : kans(nr, 5) < 0.5 ? b - 0.75 : (a + b) / 2, glas = (p: number, q: number, y: number) => { if (q - p < 0.3) return; los.verf([0, 0, WAAR[waar]], MAT.etalage).vlak([p, y, z], [q, y, z], [q, T, z], [p, T, z]).verf(hout).blok(p, 0, 0, q, y, z + 0.05, 'ao').blok(p, T - 0.07, 0, q, T, z + d, 'a').blok(p, y, 0, p + 0.07, T, z + d, 'aob').blok(q - 0.07, y, 0, q, T, z + d, 'aob'); const n = Math.floor((q - p) / 2.3); for (let i = 1; i <= n; i++) { const x = p + ((q - p) * i) / (n + 1); los.blok(x - 0.03, y, 0, x + 0.03, T, z + d, 'aob'); } };
  glas(a, deur - 0.62, 0.32); glas(deur + 0.62, b, 0.32); glas(deur - 0.62, deur + 0.62, 0.06); los.verf(hout).blok(deur - 0.62, 2.25, 0, deur + 0.62, 2.33, z + d, 'a').verf([210, 212, 212], MAT.glans).blok(deur + 0.36, 0.95, z, deur + 0.4, 1.5, z + 0.1, 'a');
  los.verf(bak).blok(x0 + 0.2, T, 0, x1 - 0.2, H - 0.02, 0.2, 'a'); let h = 0.34; const m = tekstBreed(naam, h, 0.26); if (m > w - 1) h *= (w - 1) / m; los.verf(licht ? [44, 46, 52] : [240, 236, 224], licht ? MAT.mat : MAT.glans); tekst(los, naam, (x0 + x1) / 2, T + (0.7 - h) / 2, 0.21, h, 0.26, 0.1);
  // uithangbord dwars op de gevel
  const u = kans(nr, 6) < 0.5 ? x0 + 0.1 : x1 - 0.1; los.verf([48, 50, 54]).blok(u - 0.03, H + 0.32, 0, u + 0.03, H + 0.38, 0.95).verf(bak).blok(u - 0.07, H - 0.42, 0.22, u + 0.07, H + 0.3, 0.94).verf(licht ? [60, 62, 68] : [236, 232, 220]); for (const s of [1, -1]) { const X = u + s * 0.076, p = (q: number, y: number): [number, number, number] => [X, y, 0.58 - s * q]; los.vlak(p(-0.2, H - 0.22), p(0.2, H - 0.22), p(0.2, H + 0.1), p(-0.2, H + 0.1)); }
  if (kans(nr, 7) < 0.3) { const t = DOEK[Math.floor(kans(nr, 8) * 4)], y = T + 0.02, Z = 1.35; los.verf(t, MAT.doek).vlak([a, y - 0.62, Z], [b, y - 0.62, Z], [b, y, 0.2], [a, y, 0.2]).vlak([b, y - 0.625, Z], [a, y - 0.625, Z], [a, y - 0.005, 0.2], [b, y - 0.005, 0.2]).vlak([a, y - 0.8, Z], [b, y - 0.8, Z], [b, y - 0.62, Z], [a, y - 0.62, Z]).vlak([b, y - 0.8, Z - 0.01], [a, y - 0.8, Z - 0.01], [a, y - 0.62, Z - 0.01], [b, y - 0.62, Z - 0.01]); }
}

export interface Wand { a: Punt; b: Punt; hoog: number; laag?: number; winkels?: boolean; balkons?: number; diep?: number; rand?: Kleur | null }
/** Eén gevel van a naar b, met buiten aan de rechterkant. `hoog` is de goot, `laag` het aantal lagen, `balkons` hoeveel kolommen balkons. */
export function wandkleed(k: Bouwer, los: Bouwer, { a, b, hoog, laag = Math.max(1, Math.floor(hoog / 3.15 + 0.5)), winkels = true, balkons = 0, diep = 1.35, rand = [204, 200, 190] }: Wand, nr: number) {
  const w = opGevel(k, a, b); opGevel(los, a, b); const eh = hoog / laag; if (rand) los.verf(rand, MAT.steen).blok(0, hoog - 0.06, -0.3, w, hoog + 0.2, 0.09, '');
  if (winkels && w > 2.4) { const n = Math.max(1, Math.round(w / (5.4 + kans(nr, 11) * 1.8))), s = w / n; for (let i = 0; i < n; i++) pui(los, i * s, (i + 1) * s, eh - 0.05, nr * 13 + i); }
  for (let i = 0; i < balkons; i++) { const c = ((i + 0.5) / balkons) * w, br = Math.min(3.5, w / balkons - 0.8); for (let e = 1; e < laag; e++) balkon(k, los, c - br / 2, c + br / 2, e * eh + 0.06, diep, { stap: 0.24 }); }
}
/** Een uitgebouwde erker van oranjerode steen over alle lagen boven de winkels. */
export function erker(k: Bouwer, los: Bouwer, a: Punt, b: Punt, hoog: number, eh: number) {
  const w = opGevel(k, a, b), D = 0.75; opGevel(los, a, b); k.verf([164, 82, 62], MAT.baksteen).blok(0, eh + 0.1, 0, w, hoog + 0.35, D, 'a').verf([206, 200, 188], MAT.steen).blok(-0.06, hoog + 0.35, -0.2, w + 0.06, hoog + 0.47, D + 0.07, ''); const n = Math.max(1, Math.round(w / 3)), s = w / n;
  for (let y = eh; y < hoog - 1.5; y += eh) for (let i = 0; i < n; i++) { const x = (i + 0.5) * s, p = [Math.min(1.05, s / 2 - 0.4), 0.62, 2.55] as const; los.zet(); opGevel(los, [a[0] + ((b[1] - a[1]) / w) * D, a[1] - ((b[0] - a[0]) / w) * D], [b[0] + ((b[1] - a[1]) / w) * D, b[1] - ((b[0] - a[0]) / w) * D]); raam(los, x - p[0], y + p[1], x + p[0], y + p[2], [232, 230, 224], 3, 1); }
}
