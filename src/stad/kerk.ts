// Het kerklijf van de Sint-Janskerk, met de hand gebouwd op de maten uit de hoogtekaart en naar foto's: elke kapel één brede topgevel met één groot raam,
// een lichtbeuk erachter, leien daken met loden nokken, rood-witte luikjes, en aan de noordkant het Zakkendragershuisje en het Kraamvrouwenportaal.
// Assenstelsel: u loopt van de toren langs het schip naar het koor, v van noord naar zuid, y omhoog.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { anker, GOUD, IJZER, om, plak, venster, WIT, type Muur } from './gevelhulp';
import { boogLijn, wand, type Gat } from './landmarks';
import { bouwOost } from './oost';
import { verstop } from './verstopt';

type P = [number, number, number]; type UV = [number, number];
const KM = new Matrix4().makeRotationY(0.045).setPosition(49.3, 0, 84.9), M = new Matrix4();
const STEEN: Muur = [[160, 150, 130], MAT.steen], KOOR: Muur = [[176, 163, 138], MAT.steen], ROOD: Muur = [[128, 91, 79], MAT.baksteen], GEEL: Muur = [[152, 122, 94], MAT.baksteen];
const DEK: Kleur = [122, 115, 102], BAND: Kleur = [152, 134, 112], LOOD: Kleur = [126, 136, 150], LEI: Kleur = [80, 86, 97], LUIK: Kleur = [178, 30, 44], ZWART: Kleur = [28, 29, 33], TRACE: Kleur = [146, 128, 102], ROOM: Kleur = [198, 184, 146];

/** Raam met een spitse kop uit twee cirkelbogen (`boog` is de hoogte daarvan), `n` lichten breed. `vork` splitst de middenstijl in de kop. */
interface Raam { x: number; b: number; onder: number; top: number; boog: number; n: number; vork?: boolean; fijn?: number }

const vloer = (k: Bouwer) => k.matrix(KM);
/** Zet het assenstelsel op een muur van a naar b, van buiten gezien van links naar rechts. Geeft de breedte. */
function langs(k: Bouwer, a: UV, b: UV): number { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = (b[0] - a[0]) / w, s = (b[1] - a[1]) / w; k.matrix(M.set(t, 0, -s, a[0], 0, 1, 0, 0, s, 0, t, a[1], 0, 0, 0, 1).premultiply(KM)); return w; }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** De kop van een raam als lijn van links naar rechts, `d` meter naar buiten geschoven. */
function kap(r: Raam, d = 0): UV[] {
  const h = r.b / 2, R = (r.boog * r.boog + h * h) / (2 * h), c = R - h, Q = R + d, m = Math.acos(Math.min(1, c / Q)), n = r.fijn ?? 5, y = r.top - r.boog, half = Array.from({ length: n + 1 }, (_, i): UV => [Q * Math.cos((m * i) / n) - c, y + Q * Math.sin((m * i) / n)]);
  return [...half.map(([x, v]): UV => [r.x - x, v]), ...half.slice(0, -1).reverse().map(([x, v]): UV => [r.x + x, v])];
}
const opLijn = (L: UV[], x: number) => { for (let i = 0; i < L.length - 1; i++) if (x <= L[i + 1][0] + 1e-6) return lerp(L[i][1], L[i + 1][1], Math.max(0, Math.min(1, (x - L[i][0]) / Math.max(L[i + 1][0] - L[i][0], 1e-6)))); return L[L.length - 1][1]; };
const lint = (k: Bouwer, A: UV[], B: UV[], z: number) => { for (let i = 0; i < A.length - 1; i++) k.vlak([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z]); };

/** Schuine dagkanten, glas in lood, stenen stijlen die doorlopen tot in de boog, en brugstaven. */
function raamwerk(k: Bouwer, r: Raam, dag: Muur, rand: Muur, D = 0.55) {
  const d = Math.min(0.3, r.b * 0.09), A = kap(r), B = kap(r, -d), C = kap(r, 0.3), y0 = r.onder, y1 = y0 + 0.45, l = A[0][0], e = A[A.length - 1][0], L = B[0][0], E = B[B.length - 1][0], ys = A[0][1], z = -D;
  k.verf(...rand); lint(k, A, C, 0.035); k.verf([dag[0][0] * 0.86, dag[0][1] * 0.85, dag[0][2] * 0.84], dag[1]); for (let i = 0; i < A.length - 1; i++) k.vlak([B[i][0], B[i][1], z], [B[i + 1][0], B[i + 1][1], z], [A[i + 1][0], A[i + 1][1], 0], [A[i][0], A[i][1], 0]);
  k.vlak([L, y1, z], [l, y0, 0], [l, ys, 0], [L, ys, z]).vlak([e, y0, 0], [E, y1, z], [E, ys, z], [e, ys, 0]).vlak([l, y0, 0], [e, y0, 0], [E, y1, z], [L, y1, z]);
  k.verf(ZWART, MAT.lood).vlak([L, y1, z], [E, y1, z], ...[...B].reverse().map(([x, y]): P => [x, y, z]));
  const h = (E - L) / 2, stijl = (x: number, b: number, top: number, uit = 0.2) => k.vlak([x - b, y1, z + uit], [x + b, y1, z + uit], [x + b, top, z + uit], [x - b, top, z + uit]).vlak([x - b, y1, z], [x - b, y1, z + uit], [x - b, top, z + uit], [x - b, top, z]).vlak([x + b, y1, z + uit], [x + b, y1, z], [x + b, top, z], [x + b, top, z + uit]);
  k.verf(TRACE, MAT.steen); const sub = r.vork ? [-1, 1].map((s): Raam => ({ x: r.x + (s * h) / 2, b: h, onder: 0, top: ys + r.boog * 0.6, boog: r.boog * 0.6, n: 1, fijn: 4 })) : [];
  for (let i = 1; i < r.n; i++) { const x = L + (2 * h * i) / r.n, mid = i * 2 === r.n; stijl(x, mid ? 0.1 : 0.065, r.vork ? (mid ? ys + 0.1 : opLijn(kap(sub[i * 2 < r.n ? 0 : 1]), x)) : opLijn(B, x), mid ? 0.26 : 0.2); }
  for (const s of sub) lint(k, kap(s, -0.13), kap(s), z + 0.2); if (r.vork) { const y = ys + r.boog * 0.62, u = r.boog * 0.17; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2, p = (t: number, q: number): P => [r.x + Math.cos(t) * q, y + Math.sin(t) * q * 1.25, z + 0.2]; k.vlak(p(a, u), p(a, u + 0.12), p(b, u + 0.12), p(b, u)); } }
  k.verf([50, 52, 58]); const rij = Math.max(1, Math.round((ys - y1) / 1.15)); for (let i = 1; i <= rij; i++) { const y = lerp(y1, ys, i / (rij + 0.4)); k.vlak([L, y - 0.03, z + 0.05], [E, y - 0.03, z + 0.05], [E, y + 0.03, z + 0.05], [L, y + 0.03, z + 0.05]); }
}

/** Kruisbloem op een geveltop. */
const bloem = (k: Bouwer, x: number, y: number, m = 1, kleur: Kleur = DEK) => k.verf(kleur, MAT.steen).ring(x, -0.12, 0.26 * m, 0.13 * m, y - 0.1, y + 0.5 * m, 4).blok(x - 0.09 * m, y + 0.5 * m, -0.21, x + 0.09 * m, y + 1.45 * m, -0.03, 'o').blok(x - 0.36 * m, y + 0.82 * m, -0.2, x + 0.36 * m, y + 1.02 * m, -0.04).ring(x, -0.12, 0.16 * m, 0.16 * m, y + 0.62 * m, y + 0.74 * m, 5);

interface Op { rand?: Muur; banden?: boolean; nis?: 'spits' | 'spleet'; bloem?: boolean; y0?: number; dek?: Kleur; lijst?: number[]; steil?: boolean }
/** Een muur met een puntige top: goot links en rechts, de nok op (x, y), en één groot raam. */
function top(k: Bouwer, w: number, goot: UV, nok: UV, steen: Muur, raam?: Raam, { rand = [[142, 130, 108], MAT.steen], banden, nis, bloem: kruis, y0 = 0, dek = DEK, lijst = [], steil = true }: Op = {}) {
  const [nx, ny] = nok, lijn = (x: number) => (x < nx ? lerp(goot[0], ny, x / nx) : lerp(ny, goot[1], (x - nx) / (w - nx))), A = raam ? kap(raam) : [], l = raam ? A[0][0] : 0, e = raam ? A[A.length - 1][0] : 0, xs = [...new Set([0, nx, w, ...A.map(p => Math.round(p[0] * 1e4) / 1e4)])].sort((a, b) => a - b);
  k.verf(...steen); for (let i = 0; i < xs.length - 1; i++) { const [p, q] = [xs[i], xs[i + 1]], m = (p + q) / 2; if (q - p < 1e-3) continue; if (raam && m > l && m < e) { if (raam.onder > y0) k.vlak([p, y0, 0], [q, y0, 0], [q, raam.onder, 0], [p, raam.onder, 0]); k.vlak([p, opLijn(A, p), 0], [q, opLijn(A, q), 0], [q, lijn(q), 0], [p, lijn(p), 0]); } else k.vlak([p, y0, 0], [q, y0, 0], [q, lijn(q), 0], [p, lijn(p), 0]); }
  if (raam) raamwerk(k, raam, steen, rand);
  if (banden) { k.verf(BAND, MAT.steen); const C = raam ? kap(raam, 0.32) : []; for (let y = Math.max(0.9, y0 + 0.4); y < ny - 0.7; y += 0.62) { const a = y < goot[0] ? 0 : (nx * (y - goot[0])) / (ny - goot[0]), b = y < goot[1] ? w : w - ((w - nx) * (y - goot[1])) / (ny - goot[1]), t = (p: number, q: number) => { if (q - p > 0.15) k.vlak([p, y, 0.012], [q, y, 0.012], [q, y + 0.17, 0.012], [p, y + 0.17, 0.012]); }; let g = 0; if (raam && y > raam.onder - 0.2 && y < raam.top + 0.3) { const ys = raam.top - raam.boog; if (y < ys) g = raam.b / 2 + 0.05; else { let q = 0; for (const [cx, cy] of C) if (cy >= y) q = Math.max(q, Math.abs(cx - raam.x)); g = q + 0.12; } } if (g) { t(a + 0.1, raam!.x - g); t(raam!.x + g, b - 0.1); } else t(a + 0.1, b - 0.1); } }
  for (const y of lijst) k.verf(dek, MAT.steen).blok(0, y, 0, w, y + 0.16, 0.13, 'a');
  if (steil) for (const [a, b] of [[[0, goot[0]], [nx, ny]], [[nx, ny], [w, goot[1]]]] as [UV, UV][]) { const D: Kleur = [steen[0][0] * 0.66, steen[0][1] * 0.64, steen[0][2] * 0.62], N: P[] = [[0, 0, 1], [0, 0, 1], [0, 0, 1]], q: P[] = [[a[0], a[1] - 1.3, 0.006], [b[0], b[1] - 1.3, 0.006], [b[0], b[1], 0.006], [a[0], a[1], 0.006]]; k.verf(steen[0], steen[1]).drie(q[0], q[1], q[2], N, [steen[0], steen[0], D]).drie(q[0], q[2], q[3], N, [steen[0], D, D]); } // roet en mos onder de dekstenen
  if (steil) for (const [a, b] of [[[-0.12, goot[0]], [nx, ny]], [[nx, ny], [w + 0.12, goot[1]]]] as [UV, UV][]) { const Q: P[] = [[a[0], a[1], 0.16], [b[0], b[1], 0.16], [b[0], b[1], -0.36], [a[0], a[1], -0.36]], H = Q.map(([x, y, z]): P => [x, y + 0.3, z]); k.verf(dek, MAT.steen).vlak(Q[0], Q[1], H[1], H[0]).vlak(H[0], H[1], H[2], H[3]).vlak(Q[2], Q[3], H[3], H[2]).vlak(Q[1], Q[0], Q[3], Q[2]); }
  if (kruis) bloem(k, nx, ny + 0.25);
  if (nis === 'spleet') { const y = raam!.top + 1.35; k.verf(ZWART).vlak([nx - 0.11, y, 0.02], [nx + 0.11, y, 0.02], [nx + 0.11, y + 0.95, 0.02], [nx - 0.11, y + 0.95, 0.02]); }
  if (nis === 'spits') { const y = lerp(raam!.top, ny, 0.42), h = Math.min(0.95, (ny - raam!.top) * 0.3), b = h * 0.34; k.verf(rand[0], rand[1]); plak(k, [[nx - b - 0.13, y - 0.12], [nx + b + 0.13, y - 0.12], [nx + b + 0.13, y + h * 0.6], [nx, y + h + 0.28], [nx - b - 0.13, y + h * 0.6]], 0, 0.05); k.verf(ZWART).vlak([nx - b, y, 0.06], [nx + b, y, 0.06], [nx + b, y + h * 0.6, 0.06], [nx, y + h, 0.06], [nx - b, y + h * 0.6, 0.06]); }
}
/** Steunbeer: twee trappen met een schuine afzaat en een zadeldakje van steen. `diep` is hoe ver hij uitsteekt. */
function beer(k: Bouwer, x: number, b: number, diep: number, h: number, steen: Muur, z0 = 0) {
  const l = x - b / 2, r = x + b / 2, a = h * 0.52, d = diep * 0.7, D: Kleur = DEK; k.verf(...steen).blok(l, 0, z0, r, a, diep, 'abo').blok(l, a, z0, r, h, d, 'abo').verf(D, MAT.steen).vlak([l - 0.06, a, diep + 0.05], [r + 0.06, a, diep + 0.05], [r + 0.06, a + 0.55, d], [l - 0.06, a + 0.55, d]).drie([r, a, diep], [r, a, d], [r, a + 0.55, d]).drie([l, a, d], [l, a, diep], [l, a + 0.55, d]);
  const p = b * 0.62, t = h + b * 0.85, f = d + 0.16; k.vlak([x - p, h - 0.08, f], [x + p, h - 0.08, f], [x, t, f]).vlak([x + p, h - 0.08, f], [x + p, h - 0.08, z0], [x, t, z0], [x, t, f]).vlak([x - p, h - 0.08, z0], [x - p, h - 0.08, f], [x, t, f], [x, t, z0]).blok(l - 0.05, 1.1, z0, r + 0.05, 1.28, diep + 0.09, 'a');
}

/** Dakvlak door drie of vier punten [u, y, v]; kijkt altijd omhoog. */
function dak(k: Bouwer, ...p: P[]) { const [a, b, c] = p, op = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; k.vlak(...(op ? p : [...p].reverse())); }
const loodlijn = (k: Bouwer, a: P, b: P, dik = 0.15) => { k.verf(LOOD, MAT.glans).staaf(a, b, dik, 3); };
/** Een rij dwarskappen tegen een doorgaande nok. C: hoekpunten tussen de gevels, G: de nokpunten op de gevels, N: waar die nok de doorgaande nok raakt, K: tot waar de kiel recht naar binnen loopt, B: het dak naar binnen, tot aan de lichtbeuk. */
function kappen(k: Bouwer, C: P[], G: P[], N: P[], K: P[], B: P[]) {
  for (let i = 0; i < G.length; i++) { k.verf(LEI, MAT.lei); dak(k, C[i], G[i], N[i], K[i]); dak(k, C[i + 1], G[i], N[i], K[i + 1]); loodlijn(k, G[i], N[i]); for (const j of [i, i + 1]) loodlijn(k, K[j], N[i], 0.1); if (i) { k.verf(LEI, MAT.lei); dak(k, K[i], N[i - 1], N[i]); } }
  k.verf(LEI, MAT.lei); for (let i = 0; i < N.length - 1; i++) { dak(k, N[i], N[i + 1], B[i + 1]); dak(k, N[i], B[i + 1], B[i]); } for (let i = 0; i < N.length - 1; i++) loodlijn(k, N[i], N[i + 1], 0.17);
  for (let i = 1; i < C.length - 1; i++) if (Math.hypot(C[i][0] - K[i][0], C[i][2] - K[i][2]) > 1) loodlijn(k, C[i], K[i], 0.12);
}

/** Dakkapelletje: een leien hokje met een luik, onder een loden puntkap met een piek. `m` zet het op het dak, `s` is de maat. */
function hokje(k: Bouwer, m: Matrix4, luik = true, s = 1) {
  const w = 0.52 * s, h = 1.55 * s; k.matrix(m.premultiply(KM)).verf(luik ? LEI : ZWART, MAT.lei).blok(-w, -0.2, -1.7 * s, w, h, 0, 'aob');
  if (luik) k.verf(LUIK).vlak([-w * 0.8, 0.06, 0.02], [w * 0.8, 0.06, 0.02], [w * 0.8, h - 0.08, 0.02], [-w * 0.8, h - 0.08, 0.02]).verf([250, 246, 238]).drie([-w * 0.76, 0.08, 0.035], [w * 0.76, 0.08, 0.035], [0, h / 2, 0.035]).drie([w * 0.76, h - 0.1, 0.035], [-w * 0.76, h - 0.1, 0.035], [0, h / 2, 0.035]);
  k.verf(LOOD, MAT.glans).ring(0, -0.42 * s, 0.7 * s, 0.34 * s, h - 0.04, h + 0.36 * s, 8).ring(0, -0.42 * s, 0.34 * s, 0.03, h + 0.36 * s, h + 1.25 * s, 8).staaf([0, h + 1.2 * s, -0.42 * s], [0, h + 1.85 * s, -0.42 * s], 0.03, 3);
}

/** De dakruiter op de kruising: een open lantaarn van geel zandsteen op een loden voet, met een tweede verdieping, een uitje en een vergulde haan. */
function dakruiter(k: Bouwer) {
  k.matrix(M.makeTranslation(73.4, 0, 0).premultiply(KM)); k.verf(LOOD, MAT.glans).ring(0, 0, 2.3, 1.75, 26.2, 28.9, 8).ring(0, 0, 1.75, 1.6, 28.9, 29.4, 8).verf(ROOM, MAT.steen).ring(0, 0, 1.72, 1.72, 29.4, 29.62, 8).schijf(0, 29.62, 0, 1.72);
  const krans = (r: number, y0: number, y1: number, d: number, b: number) => { for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, e = ((i + 1.5) / 8) * Math.PI * 2, p: P = [Math.cos(a) * r, 0, Math.sin(a) * r], q: P = [Math.cos(e) * r, 0, Math.sin(e) * r], t = (s: number, y: number): P => [lerp(p[0], q[0], s), y, lerp(p[2], q[2], s)]; k.verf(ROOM, MAT.steen).ring(p[0], p[2], d, d * 0.85, y0, y1, 4); const T = [0, 0.18, 0.5, 0.82, 1], Y = [y1 - b * 1.7, y1 - b * 0.75, y1 - b * 0.35, y1 - b * 0.75, y1 - b * 1.7]; for (let j = 0; j < 4; j++) k.vlak(t(T[j + 1], Y[j + 1]), t(T[j], Y[j]), t(T[j], y1), t(T[j + 1], y1)); } };
  krans(1.45, 29.62, 32.3, 0.2, 0.55); k.verf([58, 64, 66], MAT.glans).ring(0, 0, 0.5, 0.28, 30.6, 31.6, 8).verf(ROOM, MAT.steen).ring(0, 0, 1.85, 1.85, 32.3, 32.55, 8).schijf(0, 32.55, 0, 1.85); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; k.verf(ROOM, MAT.steen).ring(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.16, 0.02, 32.55, 33.7, 4); }
  k.verf(LOOD, MAT.glans).romp([[32.55, 1.4, 1.4], [33.0, 1.22, 1.22], [33.5, 0.85, 0.85], [33.9, 0.72, 0.72]], 8); krans(0.62, 33.9, 35.3, 0.11, 0.3); k.verf(ROOM, MAT.steen).ring(0, 0, 0.86, 0.86, 35.3, 35.46, 8).schijf(0, 35.46, 0, 0.86);
  k.verf(LOOD, MAT.glans).romp([[35.46, 0.5, 0.5], [35.85, 0.74, 0.74], [36.25, 0.66, 0.66], [36.7, 0.3, 0.3], [37.6, 0.1, 0.1]], 8).verf(GOUD, MAT.glans).romp([[37.5, 0.05, 0.05], [37.65, 0.19, 0.19], [37.85, 0.05, 0.05]], 7).verf(IJZER, MAT.glans).staaf([0, 37.8, 0], [0, 39.5, 0], 0.035).staaf([-0.5, 38.7, 0], [0.5, 38.7, 0], 0.03).verf(GOUD, MAT.glans).vlak([-0.34, 39.62, 0], [-0.05, 39.42, 0], [0.22, 39.5, 0], [0.32, 39.86, 0], [0.1, 39.7, 0], [-0.3, 39.9, 0]);
}

/** Het Zakkendragershuisje (1622): rode steen met speklagen, twee waterlijsten, zwarte luiken en deuren, lelieankers en drie dakkapellen met een krultopje. */
function zakkendragers(k: Bouwer) {
  const w = langs(k, [15, -17.4], [1.4, -17.4]), S: Muur = [[122, 74, 62], MAT.baksteen], laag: Gat[] = [{ x: 1.75, b: 0.95, onder: 1.15, top: 2.35, leeg: true }, { x: 2.75, b: 1.05, onder: 0.02, top: 2.4, dicht: ZWART, kruis: false }, { x: 6.35, b: 1, onder: 1.05, top: 2.35, leeg: true }, { x: 7.3, b: 0.85, onder: 0.02, top: 2.35, dicht: ZWART, kruis: false }, { x: 8.25, b: 1, onder: 1.05, top: 2.35, leeg: true }, { x: 11.75, b: 2, onder: 1.1, top: 2.3, leeg: true }], hoog: Gat[] = [{ x: 2.2, b: 1.5, onder: 3.45, top: 4.6, leeg: true }, { x: 7.1, b: 1.75, onder: 3.4, top: 4.6, leeg: true }, { x: 11.75, b: 1.7, onder: 3.4, top: 4.55, leeg: true }];
  wand(k, 0, w, 0, 2.85, laag, S, 0.16); wand(k, 0, w, 2.85, 5.3, hoog, S, 0.16);
  for (const g of [laag[0], laag[2], laag[4]]) venster(k, g, 0.13, { dwars: 0, nx: 3, ny: [4, 0], p: 0.08 }); for (const g of [laag[5], ...hoog]) for (const s of [-1, 0, 1]) venster(k, { ...g, x: g.x + (s * g.b) / 3, b: g.b / 3 }, 0.13, { dwars: 0, nx: 2, ny: [4, 0], p: 0.06 });
  k.verf(WIT); for (const [a, b, y] of [[1.2, 3.35, 2.4], [5.75, 8.85, 2.35], [10.65, 12.85, 2.3]]) k.blok(a, y, 0, b, y + 0.12, 0.05, 'a'); k.verf([24, 25, 28], MAT.glans); for (const [a, b, y0, y1] of [[1.3, 2.2, 1.15, 2.32], [4.9, 5.8, 1, 2.35], [8.8, 9.75, 0.95, 2.3], [10.0, 10.7, 1.1, 2.3], [12.8, 13.5, 1.1, 2.3]]) k.blok(a, y0, 0.03, b, y1, 0.09, 'a');
  k.verf([160, 132, 106], MAT.steen); const G = [...laag, ...hoog]; for (const y of [1.55, 2.12, 3.5, 4.1, 4.68]) { let x = 0; for (const g of G.filter(g => g.onder - 0.1 < y + 0.12 && g.top + 0.05 > y).sort((a, b) => a.x - b.x)) { if (g.x - g.b / 2 - 0.08 > x) k.vlak([x, y, 0.012], [g.x - g.b / 2 - 0.08, y, 0.012], [g.x - g.b / 2 - 0.08, y + 0.13, 0.012], [x, y + 0.13, 0.012]); x = Math.max(x, g.x + g.b / 2 + 0.08); } if (w > x) k.vlak([x, y, 0.012], [w, y, 0.012], [w, y + 0.13, 0.012], [x, y + 0.13, 0.012]); }
  k.verf(DEK, MAT.steen).blok(0, 2.78, 0, w, 2.96, 0.13, 'a').blok(0, 5.2, 0, w, 5.42, 0.16, 'a'); for (const x of [0.75, 3.9, 5.3, 9.1, 10.2, 13.1]) { anker(k, x, 4.3, 0.95); anker(k, x, 3.0, 0.8); }
  k.verf([150, 130, 106], MAT.steen); plak(k, [[6.62, 3.05], [7.58, 3.05], [7.7, 3.3], [7.5, 3.38], [6.7, 3.38], [6.5, 3.3]], 0, 0.09);
  for (const [i, x] of [2.3, 7.1, 11.8].entries()) { // dakkapel met een gemetselde top: twee krullen en een kroontje
    const m = i === 0 ? 1.12 : 1, b = 0.88 * m, y = 5.42, h = 1.35 * m, g: Gat = { x, b: 1.2 * m, onder: y + 0.2, top: y + h - 0.12, leeg: true }; wand(k, x - b, x + b, y, y + h, [g], S, 0.12); for (const s of [-1, 1]) venster(k, { ...g, x: g.x + (s * g.b) / 4, b: g.b / 2 }, 0.1, { dwars: 0, nx: 2, ny: [3, 0], p: 0.06 }); k.verf([44, 54, 78]).blok(x + (i === 1 ? -0.55 : 0.02) * m, g.onder, 0.02, x + (i === 1 ? -0.02 : 0.55) * m, g.top, 0.06, 'a');
    k.verf(...S).blok(x - b, y, -2.1, x + b, y + h, 0, 'vaob').verf(DEK, MAT.steen).blok(x - b - 0.1, y + h, -0.3, x + b + 0.1, y + h + 0.14, 0.14, 'a').verf(...S); const t = y + h + 0.14; plak(k, [[x - 0.72 * m, t], [x + 0.72 * m, t], [x + 0.6 * m, t + 0.3], [x + 0.32 * m, t + 0.42], [x + 0.3 * m, t + 0.72], [x + 0.14, t + 0.86], [x - 0.14, t + 0.86], [x - 0.3 * m, t + 0.72], [x - 0.32 * m, t + 0.42], [x - 0.6 * m, t + 0.3]], -0.28, 0.05); k.verf(DEK, MAT.steen); for (const s of [-1, 1]) for (const [px, py, r] of [[0.56, 0.22, 0.17], [0.27, 0.62, 0.11]]) k.rondel(x + s * px * m, t + py, 0.075, r, 8); k.rondel(x, t + 0.36, 0.08, 0.17, 8).ring(x, -0.1, 0.13, 0.13, t + 0.84, t + 0.96, 6).ring(x, -0.1, 0.16, 0.02, t + 0.96, t + 1.3, 6);
    k.verf(LEI, MAT.lei).vlak([x - b - 0.05, y + h, -0.28], [x, y + h + 0.5, -0.28], [x, y + h + 0.5, -2.2], [x - b - 0.05, y + h, -2.2]).vlak([x + b + 0.05, y + h, -2.2], [x, y + h + 0.5, -2.2], [x, y + h + 0.5, -0.28], [x + b + 0.05, y + h, -0.28]);
  }
  k.verf(LEI, MAT.lei).vlak([0, 5.42, 0.05], [w, 5.42, 0.05], [w, 7.5, -2.6], [0, 7.5, -2.6]); langs(k, [1.4, -17.4], [1.4, -14.8]); k.verf(...S).vlak([0, 0, 0], [2.6, 0, 0], [2.6, 7.5, 0], [0, 5.42, 0]).verf(BAND, MAT.steen); for (const y of [0.9, 1.55, 2.12, 3.5, 4.1, 4.68]) k.vlak([0, y, 0.012], [2.6, y, 0.012], [2.6, y + 0.13, 0.012], [0, y + 0.13, 0.012]);
}

/** Het Kraamvrouwenportaal: een vierkant torentje van baksteen en speklagen, met een zware deur, een raampje met maaswerk en een ingezwenkt leien puntdak. */
function kraamvrouwen(k: Bouwer) {
  const u0 = 15, u1 = 19.8, v0 = -20, v1 = -14.8, h = 6.3, B: Muur = ROOD, plint = (w: number) => k.verf(DEK, MAT.steen).blok(0, 0, 0, w, 0.7, 0.1, 'ao').blok(0, h - 0.2, 0, w, h, 0.14, 'a');
  let w = langs(k, [u0, v0], [u0, v1]); top(k, w, [h, h], [w / 2, h], B, { x: 1.35, b: 1.25, onder: 3.7, top: 5.6, boog: 0.95, n: 2, vork: true, fijn: 3 }, { banden: true, steil: false }); plint(w); const deur: Gat = { x: 1.35, b: 1.95, onder: 0.05, top: 2.95, boog: 0.97, rond: true }; k.verf([150, 134, 112], MAT.steen); om(k, deur, 0.28, 0.16); k.verf([74, 34, 30]); plak(k, [[0.38, 0.05], [2.32, 0.05], [2.32, 2], [2.1, 2.55], [1.35, 2.95], [0.6, 2.55], [0.38, 2]], 0, 0.05, [1.35, 1.4]); k.verf([52, 24, 22]); for (let i = 1; i < 7; i++) k.vlak([0.4 + i * 0.275, 0.1, 0.06], [0.43 + i * 0.275, 0.1, 0.06], [0.43 + i * 0.275, 2.3, 0.06], [0.4 + i * 0.275, 2.3, 0.06]);
  w = langs(k, [u1, v0], [u0, v0]); top(k, w, [h, h], [w / 2, h], B, undefined, { banden: true, steil: false }); plint(w); for (const x of [1.3, 3.5]) for (const [y0, y1] of [[1, 2.9], [3.5, 5.6]]) { k.verf(BAND, MAT.steen); plak(k, [[x - 0.32, y0], [x + 0.32, y0], [x + 0.32, y1 - 0.4], [x, y1], [x - 0.32, y1 - 0.4]], 0, 0.04); k.verf([70, 48, 42]).vlak([x - 0.2, y0 + 0.1, 0.05], [x + 0.2, y0 + 0.1, 0.05], [x + 0.2, y1 - 0.42, 0.05], [x, y1 - 0.18, 0.05], [x - 0.2, y1 - 0.42, 0.05]); }
  w = langs(k, [u1, v1], [u1, v0]); top(k, w, [h, h], [w / 2, h], B, undefined, { banden: true, steil: false }); plint(w);
  k.matrix(M.makeTranslation((u0 + u1) / 2, 0, (v0 + v1) / 2).premultiply(KM)); const R = 3.85; k.verf(LEI, MAT.lei); for (const [r0, r1, y0, y1] of [[R, 2.5, h, 7.3], [2.5, 1.35, 7.3, 8.8], [1.35, 0.12, 8.8, 10.9]]) k.ring(0, 0, r0, r1, y0, y1, 4); k.verf(LOOD, MAT.glans).ring(0, 0, 0.2, 0.14, 10.7, 11.2, 6).ring(0, 0, 0.26, 0.26, 11.2, 11.32, 6).ring(0, 0, 0.12, 0.02, 11.32, 11.95, 6);
}

/** Een zware kerkdeur die een boog precies vult: planken, smeedijzeren gehengen en een trekring; een brede deur heeft twee helften. `lijst`: zo breed is de steen eromheen, met een stoep ervoor. */
function kerkdeur(k: Bouwer, g: Gat, z: number, kleur: Kleur, lijst = 0) {
  const h = g.b / 2, L = boogLijn(g, 16), dubbel = g.b > 1.3, P = Math.max(5, Math.round(g.b / 0.2)), b = g.b / P, tint = (m: number): Kleur => [kleur[0] * m, kleur[1] * m, kleur[2] * m], top = (x: number) => opLijn(L, x);
  if (lijst) { k.verf([150, 138, 114], MAT.steen); om(k, g, lijst, z + 0.1); k.blok(g.x - h - lijst - 0.08, 0, 0, g.x + h + lijst + 0.08, 0.09, 0.44, 'a'); }
  k.verf(tint(0.42)); plak(k, [[g.x - h, g.onder], [g.x + h, g.onder], ...[...L].reverse()], 0, z, [g.x, (g.onder + g.top) / 2]);
  for (let i = 0; i < P; i++) { const x0 = g.x - h + i * b + 0.012, x1 = x0 + b - 0.024; k.verf(tint(0.88 + 0.06 * ((i * 3) % 5))).vlak([x0, g.onder, z + 0.02], [x1, g.onder, z + 0.02], [x1, top(x1), z + 0.02], [x0, top(x0), z + 0.02]); }
  const y0 = g.onder + (g.top - g.onder) * 0.2, y1 = g.top - (g.boog ?? 0) - 0.12, kanten = dubbel ? [-1, 1] : [-1]; if (dubbel) k.verf(tint(1.12)).blok(g.x - 0.035, g.onder, z + 0.02, g.x + 0.035, g.top - 0.02, z + 0.05, 'a');
  k.verf(IJZER, MAT.glans); for (const s of kanten) { const l = dubbel ? h * 0.74 : g.b * 0.8, x = g.x + s * h; for (const y of [y0, y1]) { const e = x - s * l; k.blok(Math.min(x, e), y, z + 0.02, Math.max(x, e), y + 0.065, z + 0.045, 'a').rondel(e, y + 0.033, z + 0.047, 0.07, 8); for (const d of [-1, 1]) k.vlak(...([[0.34, 0.02], [0.26, 0.02], [0.2, 0.17], [0.28, 0.17]].map(([q, v]): P => [x - s * l * (1 - q), y + 0.033 + d * v, z + 0.046]) as [P, P, P, P])); } const r = g.x + (dubbel ? s * 0.15 : h * 0.62), y = (y0 + y1) / 2; k.rondel(r, y, z + 0.05, 0.085, 10); }
  k.verf(kleur); for (const s of kanten) k.rondel(g.x + (dubbel ? s * 0.15 : h * 0.62), (y0 + y1) / 2, z + 0.054, 0.055, 10);
}

/** De vier deuren aan de straat. Ze liggen op de vorm waar je tegenaan botst, en veranderen daar niets aan. */
function deuren(k: Bouwer) {
  langs(k, [96.8, 18.9], [107, 18.9]); kerkdeur(k, { x: 9.05, b: 1.12, onder: 0.02, top: 2.8, boog: 0.8, punt: true }, 0.06, [92, 60, 42], 0.2);
  langs(k, [22, 18.3], [25.8, 18.3]); kerkdeur(k, { x: 1.9, b: 1.5, onder: 0.02, top: 3.1, boog: 1.1 }, 0.06, [96, 58, 42]);
  langs(k, [86.8, -18.6], [82, -18.6]); kerkdeur(k, { x: 2.4, b: 1.8, onder: 0.02, top: 3.6, boog: 1.4 }, 0.06, [96, 58, 42]);
  langs(k, [15, -20], [15, -14.8]); kerkdeur(k, { x: 1.35, b: 1.95, onder: 0.02, top: 2.95, boog: 0.97, rond: true }, 0.12, [90, 54, 42]);
}

/** `los`: wat er alleen voor het oog bij komt. */
export function bouwKerk(k: Bouwer, los: Bouwer) {
  const NOK = 27.8, GOOT = 20.8, spit = (x: number, b: number, onder: number, t: number, boog: number, n: number, vork = true): Raam => ({ x, b, onder, top: t, boog, n, vork });
  // ---- schip, dwarspand en koor
  const ruit = (a: UV, b: UV, n: number, y0: number, steen: Muur, breed: number, onder: number) => { for (let i = 0; i < n; i++) { const w = langs(k, [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)]); top(k, w, [GOOT, GOOT], [w / 2, GOOT], steen, { x: w / 2, b: breed, onder, top: 19.7, boog: breed * 0.56, n: 3, fijn: 3 }, { steil: false, y0 }); } const w = langs(k, a, b); k.verf([176, 172, 162]).blok(0, GOOT - 0.3, 0, w, GOOT + 0.06, 0.34, 'a'); };
  ruit([68, -5.9], [0, -5.9], 7, 12.5, GEEL, 2.9, 14.6); ruit([0, 5.9], [68, 5.9], 7, 12.5, GEEL, 2.9, 14.6); ruit([105.1, -6.1], [80, -6.1], 4, 12, KOOR, 2.7, 15.6); ruit([80, 6.1], [105.1, 6.1], 4, 12, KOOR, 2.7, 15.6);
  const abs = (i: number, r = 6.4): UV => [105.1 + Math.cos((i * Math.PI) / 5 - Math.PI / 2) * r, Math.sin((i * Math.PI) / 5 - Math.PI / 2) * r]; for (let i = 4; i >= 0; i--) ruit(abs(i + 1), abs(i), 1, 12, KOOR, 2.1, 15.6);
  vloer(k); k.verf(LEI, MAT.lei); for (const s of [-1, 1]) { const g = s * 6.15; dak(k, [0, GOOT, g], [68, GOOT, g], [73.8, NOK, 0], [0, NOK, 0]); dak(k, [80, GOOT, g], [105.1, GOOT, s * 6.6], [105.1, NOK, 0], [73.8, NOK, 0]); const e = s < 0 ? -24.9 : 23.9; dak(k, [68, GOOT + 0.2, g], [68, GOOT + 0.2, e], [73.8, NOK, e], [73.8, NOK, 0]); dak(k, [80, GOOT + 0.2, g], [80, GOOT + 0.2, e], [73.8, NOK, e], [73.8, NOK, 0]); }
  for (let i = 0; i < 5; i++) { const [a, b] = [abs(i, 6.7), abs(i + 1, 6.7)]; k.verf(LEI, MAT.lei); dak(k, [a[0], GOOT, a[1]], [b[0], GOOT, b[1]], [105.1, NOK, 0]); } for (let i = 0; i <= 5; i++) { const a = abs(i, 6.7); loodlijn(k, [a[0], GOOT, a[1]], [105.1, NOK, 0], 0.13); }
  loodlijn(k, [0, NOK, 0], [105.1, NOK, 0], 0.2); loodlijn(k, [73.8, NOK, -24.9], [73.8, NOK, 23.9], 0.2); for (const u of [68, 80]) for (const s of [-1, 1]) loodlijn(k, [u, GOOT + 0.1, s * 6.15], [73.8, NOK, 0], 0.14);
  langs(k, [0, -5.9], [0, 5.9]); top(k, 11.8, [GOOT, GOOT], [5.9, NOK], ROOD, undefined, { banden: true });
  for (const [s, van, tot] of [[-1, 4.5, 67], [1, 4.5, 67], [-1, 81, 105], [1, 81, 105]]) { const z = s * 6.25, n = Math.round((tot - van) / 2.6); vloer(k); k.verf([44, 46, 52], MAT.glans).vlak([van, 21.72, z], [tot, 21.72, z], [tot, 21.77, z], [van, 21.77, z]); for (let i = 0; i <= n; i++) { const u = lerp(van, tot, i / n); k.vlak([u - 0.025, 20.8, z], [u + 0.025, 20.8, z], [u + 0.025, 21.77, z], [u - 0.025, 21.77, z]); } } // hekje langs de goot
  // dwarspand: twee hoge gevels, en hoog licht aan de zijkanten
  let w = langs(k, [68, 23.9], [80, 23.9]); top(k, w, [GOOT + 0.2, GOOT + 0.2], [5.8, NOK], KOOR, spit(5.9, 4.9, 6.2, 23.6, 4.1, 6), { nis: 'spits', bloem: true, lijst: [1.1, 5.9] }); w = langs(k, [80, -24.9], [68, -24.9]); top(k, w, [GOOT + 0.2, GOOT + 0.2], [6.2, NOK], STEEN, spit(6.1, 4.9, 6.2, 23.6, 4.1, 6), { nis: 'spits', bloem: true, lijst: [1.1, 5.9] });
  for (const [a, b] of [[[80, 23.9], [80, 15]], [[80, -15], [80, -24.9]]] as [UV, UV][]) { w = langs(k, a, b); top(k, w, [GOOT + 0.2, GOOT + 0.2], [w / 2, GOOT + 0.2], KOOR, spit(a[1] > 0 ? 4.6 : 4.2, 4.2, 8.9, 17.6, 3.1, 4), { steil: false }); }
  for (const [a, b] of [[[80, 15], [80, 6]], [[80, -6], [80, -15]], [[68, -24.9], [68, -6]], [[68, 6], [68, 23.9]]] as [UV, UV][]) { const n = a[0] === 80 ? 2 : 3; for (let i = 0; i < n; i++) { w = langs(k, [a[0], lerp(a[1], b[1], i / n)], [a[0], lerp(a[1], b[1], (i + 1) / n)]); top(k, w, [GOOT + 0.2, GOOT + 0.2], [w / 2, GOOT + 0.2], a[0] === 80 ? KOOR : STEEN, { x: w / 2, b: 2.3, onder: 16.4, top: 19.9, boog: 1.25, n: 3, fijn: 3 }, { steil: false, y0: 11 }); } }
  for (const [u, v, s] of [[68.7, 23.9, 1], [79.3, 23.9, 1], [68.7, -24.9, -1], [79.3, -24.9, -1]]) { langs(k, [u - s, v], [u + s, v]); beer(k, 1, 1.5, 2.1, 17.6, STEEN); }
  // ---- zijbeuken en kapellen: [breuklijnen], [nokken]
  const rij = (s: 1 | -1, uit: number, in_: number, k0: number, C: number[], G: number[], yC: number, yG: number, yN: number, wand_: (i: number, w: number, nx: number) => void, muur: number) => {
    const T = (u: number, v: number, y: number): P => [u, y, s * v]; vloer(k); kappen(k, C.map(u => T(u, uit, yC)), G.map(u => T(u, uit, yG)), G.map(u => T(u, in_, yN)), C.map(u => T(u, k0, yC)), G.map(u => T(u, muur, 14)));
    for (const [a, b] of [[C[0], 0], [C[C.length - 1], G.length - 1]]) { k.verf(LEI, MAT.lei); dak(k, T(a, in_, yN), T(G[b], in_, yN), T(G[b], muur, 14), T(a, muur, 14)); dak(k, T(C[b ? C.length - 1 : 0], k0, yC), T(G[b], in_, yN), T(a, in_, yN)); loodlijn(k, T(a, in_, yN), T(G[b], in_, yN), 0.17); }
    for (let i = 0; i < G.length; i++) { const b = langs(k, s > 0 ? [C[i], uit] : [C[i + 1], -uit], s > 0 ? [C[i + 1], uit] : [C[i], -uit]); wand_(i, b, s > 0 ? G[i] - C[i] : C[i + 1] - G[i]); }
  };
  const wijd = (steen: Muur) => (i: number, b: number, nx: number) => { top(k, b, [13.4, 13.4], [nx, 20.2], steen, spit(nx, 4.9, 4.7, 15.7, 3.7, i % 2 ? 4 : 6), { nis: 'spits', bloem: true, lijst: [1.1, 4.4] }); };
  rij(-1, 24.3, 9.9, 14.8, [27, 38, 48.2, 58.3, 68], [32.5, 43, 53.2, 63.4], 13.4, 20.2, 19.8, wijd(STEEN), 5.8); rij(1, 24, 9.9, 14.6, [26.4, 37, 47.4, 57.5, 68], [31.8, 42.1, 52.4, 62.7], 13.4, 20.1, 19.2, wijd(KOOR), 5.8);
  rij(-1, 14.8, 9.9, 14.8, [-0.3, 11, 18.7, 27], [5.8, 15, 23], 13.6, 20, 19.8, (i, b, nx) => top(k, b, [13.6, 13.6], [nx, 20], ROOD, spit(nx, i === 2 ? 5.7 : 4.8, i === 2 ? 7.9 : 7.6, 15.5, 3.5, 6, false), { banden: true, nis: 'spleet', bloem: true, dek: [112, 100, 84], rand: [[120, 66, 52], MAT.baksteen] }), 5.8);
  rij(1, 15, 9.9, 15, [-0.5, 10.8, 18.5, 26.4], [5.4, 14.6, 22.6], 13.4, 20, 19.2, (i, b, nx) => top(k, b, [13.4, 13.4], [nx, 20], KOOR, spit(nx, i ? 4 : 4.8, 5.4, 15.4, 3.3, 4), { nis: 'spits', bloem: true, lijst: [1.1] }), 5.8);
  for (const [u, v] of [[0.4, 15], [10.8, 15], [18.5, 15], [27, 24], [37, 24], [47.4, 24], [57.5, 24]]) { langs(k, [u - 1, v], [u + 1, v]); beer(k, 1, v > 20 ? 1.15 : 0.9, v > 20 ? 1.9 : 1, v > 20 ? 11.4 : 9.6, KOOR); } for (const [u, v, h] of [[27.7, 24.3, 9.4], [38, 24.3, 12.2], [48.2, 24.3, 12.2], [58.3, 24.3, 12.2], [11, 14.8, 11.6]]) { langs(k, [u + 1, -v], [u - 1, -v]); beer(k, 1, 1.2, v > 20 ? 1.9 : 0.8, h, v > 20 ? STEEN : ROOD); }
  // de westkant: dwarse topgevels op de vier hoeken
  for (const [u, a, b, n, yn, steen, r] of [[27, -24.3, -14.8, -19.2, 19.6, STEEN, 4.2], [26.4, 15, 24, 19, 19.4, KOOR, 4]] as [number, number, number, number, number, Muur, number][]) { w = langs(k, [u, a], [u, b]); top(k, w, [13.4, 13.4], [n - a, yn], steen, spit(n - a + (a < 0 ? -0.5 : 0.6), r, a < 0 ? 9.8 : 6.6, 15.4, 3, 4), { nis: 'spits', bloem: true }); vloer(k); const g = a < 0 ? 32.5 : 31.8; k.verf(LEI, MAT.lei); dak(k, [u, 13.4, a], [u, yn, n], [g, yn + 0.3, n]); dak(k, [u, 13.4, b], [u, yn, n], [g, yn + 0.3, n]); loodlijn(k, [u, yn, n], [g, yn + 0.3, n]); }
  for (const [a, b, n, yn, steen, d] of [[-14.8, -5.8, -9.9, 19.8, ROOD, [112, 100, 84]], [5.8, 15, 9.9, 19.2, ROOD, DEK]] as [number, number, number, number, Muur, Kleur][]) { const u = a < 0 ? -0.3 : -0.5; w = langs(k, [u, a], [u, b]); top(k, w, [13.6, 14], [n - a, yn], steen, spit(n - a, 3.8, 5, 15, 2.8, 4), { banden: true, nis: 'spleet', bloem: true, dek: d, rand: [[120, 66, 52], MAT.baksteen] }); }
  k.matrix(M.makeTranslation(-0.7, 0, -5.4).premultiply(KM)); k.verf(...ROOD).ring(0, 0, 1.25, 1.25, 0, 17.4, 8).verf(DEK, MAT.steen).ring(0, 0, 1.4, 1.4, 17.4, 17.7, 8).verf(LEI, MAT.lei).ring(0, 0, 1.5, 0.05, 17.7, 21.4, 8).verf(LOOD, MAT.glans).ring(0, 0, 0.12, 0.02, 21.2, 22.2, 5); // traptorentje
  // ---- kooromgang: kapellen langs de rechte stukken en vijf in een krans
  const H: [UV, number][] = [[[80, -14.6], 0], [[86.4, -14.6], 0], [[93.1, -14.6], 0], [[100, -14.6], 0], [[107.7, -14.6], 1], [[114.4, -11.6], 1], [[119.3, -4.8], 1], [[119.4, 4.6], 1], [[115.2, 10.4], 1], [[107.6, 14.6], 0], [[100, 14.6], 0], [[93.4, 14.6], 0], [[86.4, 14.6], 0], [[80, 14.6], 0]], n = H.length - 1, mid = H.slice(0, n).map(([a], i): UV => [(a[0] + H[i + 1][0][0]) / 2, (a[1] + H[i + 1][0][1]) / 2]), krans = (i: number) => i >= 4 && i <= 8, straal = (i: number, r: number): UV => { const [u, v] = mid[i]; if (!krans(i)) return [u, Math.sign(v) * r]; const l = Math.hypot(u - 105.1, v); return [105.1 + ((u - 105.1) / l) * r, (v / l) * r]; };
  const hoogte = (i: number) => (krans(i) ? 18.4 : 18.1), pt = ([u, v]: UV, y: number): P => [u, y, v]; vloer(k); kappen(k, H.map(([c]) => pt(c, 13.4)), mid.map((c, i) => pt(c, hoogte(i))), mid.map((_, i) => pt(straal(i, 9.6), 17.8)), H.map(([c]) => pt(c, 13.4)), mid.map((_, i) => pt(straal(i, 5.9), 14)));
  k.verf(LEI, MAT.lei); for (const s of [-1, 1]) { dak(k, [80, 17.8, s * 9.6], [83.2, 17.8, s * 9.6], [83.2, 14, s * 5.9], [80, 14, s * 5.9]); dak(k, [80, 13.4, s * 14.6], [83.2, 17.8, s * 9.6], [80, 17.8, s * 9.6]); }
  for (let i = 0; i < n; i++) { w = langs(k, H[i + 1][0], H[i][0]); const groot = krans(i); top(k, w, [13.4, 13.4], [w / 2, hoogte(i)], KOOR, spit(w / 2, groot ? 4.1 : 3.3, groot ? 4.8 : 7.6, groot ? 15 : 14.5, groot ? 3.1 : 2.5, 4), { nis: 'spits', bloem: true, lijst: groot ? [1.1, 4.5] : [1.1, 7.3] }); }
  for (let i = 1; i < n; i++) { const [c, vol] = H[i], [a, b] = [H[i - 1][0], H[i + 1][0]], nu = -(b[1] - a[1]), nv = b[0] - a[0], l = -Math.hypot(nu, nv), e: UV = [-nv / l, nu / l]; langs(k, [c[0] - e[0], c[1] - e[1]], [c[0] + e[0], c[1] + e[1]]); beer(k, 1, vol ? 1.2 : 0.9, vol ? 1.9 : 1.1, vol ? 12.2 : 10.8, KOOR, -0.4); }
  // zwarte trekstangen tussen de lichtbeuk en de zijbeuken
  vloer(k); k.verf([34, 35, 40], MAT.glans); for (const s of [-1, 1]) for (const u of [11, 18.7, 27, 38, 48.2, 58.3, 86.4, 93.1, 100]) { const y = u > 80 ? 17.7 : s < 0 ? 19.6 : 19; k.staaf([u, y + 0.35, s * 6], [u, y + 0.1, s * 9.7], 0.09, 4); }
  // luikjes op het dak, een rij hoog en een paar donkere laag
  const helling = (NOK - GOOT) / 6.15, plaats = (hoek: number, u: number, v: number, uit: number) => M.makeRotationY(hoek).setPosition(u, NOK - uit * helling - 0.25, v), kant = (s: number) => (s > 0 ? 0 : Math.PI);
  for (const s of [-1, 1]) { for (const u of [9.5, 22, 34.5, 47, 59.5, 85.5, 91.5, 97.5, 103.3]) hokje(k, plaats(kant(s), u, s * 3, 3)); for (const u of [15.5, 41]) hokje(k, plaats(kant(s), u, s * 5.1, 5.1), false, 0.9); for (const v of [-15.5, 15.5]) hokje(k, plaats((s * Math.PI) / 2, 73.8 + s * 3, v, 3)); }
  dakruiter(k);
  // ---- aanbouwen aan de zuidkant: sacristie en librije met twee topgeveltjes, en lage dienstruimten
  vloer(k); kappen(k, [[84, 7, 19.8], [90, 7, 19.8], [96.6, 7, 19.8]], [[87, 10.3, 19.8], [93.2, 10.3, 19.8]], [[87, 10.3, 17.2], [93.2, 10.3, 17.2]], [[84, 7, 19.8], [90, 7, 19.8], [96.6, 7, 19.8]], [[87, 8.6, 14.7], [93.2, 8.6, 14.7]]); k.verf(LEI, MAT.lei); for (const [a, b] of [[84, 87], [96.6, 93.2]]) { dak(k, [a, 10.3, 17.2], [b, 10.3, 17.2], [b, 8.6, 14.7], [a, 8.6, 14.7]); dak(k, [a, 7, 19.8], [b, 10.3, 17.2], [a, 10.3, 17.2]); }
  for (const [a, b, m] of [[84, 90, 87], [90, 96.6, 93.2]]) { w = langs(k, [a, 19.8], [b, 19.8]); top(k, w, [7, 7], [m - a, 10.3], KOOR, spit(m - a, 1.7, 2.6, 6.6, 1.3, 2), { bloem: true, lijst: [1] }); } for (const u of [84.3, 90, 96.3]) { langs(k, [u - 1, 19.8], [u + 1, 19.8]); beer(k, 1, 0.6, 0.7, 5.2, KOOR); }
  langs(k, [96.6, 19.8], [96.6, 14.7]); k.verf(...KOOR).vlak([0, 0, 0], [5.1, 0, 0], [5.1, 8.6, 0], [2.6, 10.3, 0], [0, 7, 0]);
  const blok = (u0: number, u1: number, v0: number, v1: number, h: number, t: number, steen: Muur, dakkleur: Kleur = LOOD) => { vloer(k); k.verf(...steen).blok(u0, 0, v0, u1, h, v1, 'ob').verf(DEK, MAT.steen).blok(u0 - 0.12, h - 0.2, v0 - 0.12, u1 + 0.12, h, v1 + 0.12, 'o').verf(dakkleur, dakkleur === LOOD ? MAT.glans : MAT.lei); const hier = v0 > 0 ? [v1, v0] : [v0, v1]; dak(k, [u0 - 0.1, h, hier[0]], [u1 + 0.1, h, hier[0]], [u1 + 0.1, t, hier[1]], [u0 - 0.1, t, hier[1]]); for (const u of [u0 - 0.02, u1 + 0.02]) k.verf(...steen).vlak([u, h, hier[0]], [u, h, hier[1]], [u, t, hier[1]]); };
  blok(80.1, 84, 14.7, 23.7, 7.6, 8.4, KOOR); blok(96.8, 107, 14.6, 18.9, 5.2, 6.6, KOOR); w = langs(k, [96.8, 18.9], [107, 18.9]); for (const x of [2, 4.4, 6.8]) { const g: Gat = { x, b: 0.9, onder: 1.9, top: 4, boog: 0.7 }; k.verf([142, 130, 108], MAT.steen); om(k, g, 0.16, 0.06); k.verf(ZWART, MAT.lood).vlak([x - 0.45, 1.9, 0.03], [x + 0.45, 1.9, 0.03], [x + 0.45, 3.3, 0.03], [x, 4, 0.03], [x - 0.45, 3.3, 0.03]); } k.verf([60, 34, 28]); plak(k, [[8.5, 0.05], [9.6, 0.05], [9.6, 2], [9.05, 2.7], [8.5, 2]], 0, 0.05);
  // zuidportaal: een veelhoekig portaal van zandsteen
  k.matrix(M.makeTranslation(23.9, 0, 15.6).premultiply(KM)); k.verf(...KOOR).ring(0, 0, 2.9, 2.9, 0, 4.7, 8).verf(DEK, MAT.steen).ring(0, 0, 3.05, 3.05, 4.5, 4.78, 8).verf(LEI, MAT.lei).ring(0, 0, 3.05, 0.1, 4.78, 7.4, 8).verf(LOOD, MAT.glans).ring(0, 0, 0.14, 0.02, 7.2, 8.1, 5); langs(k, [22, 18.3], [25.8, 18.3]); { const g: Gat = { x: 1.9, b: 1.5, onder: 0.05, top: 3.1, boog: 1.1 }; k.verf([142, 130, 108], MAT.steen); om(k, g, 0.24, 0.16); k.verf([74, 38, 30]); plak(k, [[1.15, 0.05], [2.65, 0.05], [2.65, 2.1], [1.9, 3.05], [1.15, 2.1]], -0.1, 0.05, [1.9, 1.4]); }
  // noordkant van het koor: portaal en een laag gebouwtje
  blok(82, 86.8, -18.6, -14.6, 5.4, 6.3, STEEN, LEI); blok(93, 100, -17.4, -14.6, 5.9, 7, STEEN, LEI); w = langs(k, [86.8, -18.6], [82, -18.6]); { const g: Gat = { x: 2.4, b: 1.8, onder: 0.05, top: 3.6, boog: 1.4 }; k.verf([142, 130, 108], MAT.steen); om(k, g, 0.3, 0.14); k.verf([74, 38, 30]); plak(k, [[1.5, 0.05], [3.3, 0.05], [3.3, 2.3], [2.4, 3.55], [1.5, 2.3]], 0, 0.05, [2.4, 1.6]); } w = langs(k, [100, -17.4], [93, -17.4]); for (const x of [1.6, 3.5, 5.4]) { const g: Gat = { x, b: 1, onder: 1.8, top: 4.4, boog: 0.8 }; k.verf([142, 130, 108], MAT.steen); om(k, g, 0.16, 0.06); k.verf(ZWART, MAT.lood).vlak([x - 0.5, 1.8, 0.03], [x + 0.5, 1.8, 0.03], [x + 0.5, 3.6, 0.03], [x, 4.4, 0.03], [x - 0.5, 3.6, 0.03]); }
  blok(20, 27, -19.3, -14.8, 4.6, 7.6, ROOD, LEI); vloer(k); k.verf(...STEEN).blok(80, 0, -24.7, 82, 19.6, -21.4, 'ob').verf(LEI, MAT.lei); { const y = 19.6, m: P = [81, 22, -23.05]; dak(k, [79.8, y, -24.9], [82.2, y, -24.9], m); dak(k, [82.2, y, -24.9], [82.2, y, -21.2], m); dak(k, [82.2, y, -21.2], [79.8, y, -21.2], m); }
  zakkendragers(k); kraamvrouwen(k); vormkapel(k); deuren(los);
  bouwOost(k, los); // en wat er in het oosten met de hand is neergezet
  verstop(k, los); // en wat je zelf moet vinden
}
/** De Van der Vormkapel uit 1934 in de tuin, met een lage gang naar de kerk. */
function vormkapel(k: Bouwer) {
  const R: UV[] = [[129.4, -14.8], [135.4, -14.8], [137, -13.1], [137, -9.8], [135.4, -8.1], [129.6, -8.1], [127.6, -9.8], [127.6, -13.1]], Y = 8.6, N = 12.8, A: P = [131, N, -11.45], B: P = [133.9, N, -11.45], S: Muur = KOOR;
  R.forEach((a, i) => { const b = R[(i + 1) % R.length], w = langs(k, b, a); if (i !== 6) top(k, w, [Y, Y], [w / 2, Y], S, { x: w / 2, b: Math.min(1.7, w * 0.62), onder: 2.6, top: 7.4, boog: 1.3, n: 2, vork: true, fijn: 3 }, { steil: false }); else k.verf(...S).vlak([0, 0, 0], [w, 0, 0], [w, Y, 0], [0, Y, 0]); k.verf(DEK, MAT.steen).blok(-0.05, Y - 0.25, 0, w + 0.05, Y, 0.2, 'a'); vloer(k); k.verf(LEI, MAT.lei); const p: P = [a[0], Y, a[1]], q: P = [b[0], Y, b[1]], links = (u: number) => (u < 132.4 ? A : B); if (links(a[0]) === links(b[0])) dak(k, p, q, links(a[0])); else dak(k, p, q, links(b[0]), links(a[0])); loodlijn(k, p, links(a[0]), 0.09); });
  vloer(k); loodlijn(k, A, B, 0.14); k.verf(...S).blok(117.2, 0, -12.9, 127.8, 4.6, -10.1, 'ob').verf(LEI, MAT.lei); dak(k, [117, 4.6, -13.1], [127.8, 4.6, -13.1], [127.8, 6.3, -11.5], [117, 6.3, -11.5]); dak(k, [117, 4.6, -9.9], [127.8, 4.6, -9.9], [127.8, 6.3, -11.5], [117, 6.3, -11.5]); loodlijn(k, [117, 6.3, -11.5], [127.8, 6.3, -11.5], 0.1); w4(k, [127.6, -12.9], [117.2, -12.9]); w4(k, [117.2, -10.1], [127.6, -10.1]);
}
const w4 = (k: Bouwer, a: UV, b: UV) => { langs(k, a, b); for (const x of [1.6, 3.9, 6.2, 8.5]) { k.verf([142, 130, 108], MAT.steen).blok(x - 0.55, 1.5, 0, x + 0.55, 3.7, 0.05, 'a').verf(ZWART, MAT.lood).vlak([x - 0.42, 1.65, 0.06], [x + 0.42, 1.65, 0.06], [x + 0.42, 3.55, 0.06], [x - 0.42, 3.55, 0.06]); } };
