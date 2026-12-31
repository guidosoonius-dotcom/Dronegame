// Je vlucht begint in het Gouda van nu: een steeg op een grijze dag, met aan het eind een poort. Daar vlieg je doorheen en dan is het 1450.
// De steeg is een doos om je heen, met de poort als enige opening. Alleen wie erin begint ziet hem; ben je eruit, dan is hij weg, ook als je er later langs komt.
import { Matrix4, type BufferGeometry } from 'three';
import { MAT, type Kleur } from '../../stad/bouwer';
import { fiets, kat } from '../../stad/grapvormen';
import { DAK, H, STEEN, tint, Timmer } from './hout';
import { schrift } from './verstopt';

/** Begin van de vlucht en de richting van de steeg. Vandaar loopt `u` naar de poort toe en `z` naar rechts. */
export const STEEG = { x: -100, y: -561, hoek: 0.2705, achter: -9.6, voor: 17, eind: 18.3, breed: 2.3, hoog: 8.6 } as const;
/** De opening: halve breedte, en hoe hoog de boog begint. */
export const BOOG = { breed: 1.78, voet: 2.9 } as const;
/** Stoffen die alleen hier bestaan; src/gouda1450/beeld/poort.ts tekent ze. */
export const NU = { straat: 24, lucht: 25 } as const;
const c = Math.cos(STEEG.hoek), s = Math.sin(STEEG.hoek);
/** Van three.js naar de steeg: hoe ver erin, en hoe ver naar rechts. */
export const inSteeg = (x: number, z: number): [u: number, z: number] => { const a = x - STEEG.x, b = z + STEEG.y; return [a * c - b * s, a * s + b * c]; };

/** Of je nog in het Gouda van nu bent. Beide kijkers (beeld en geluid) houden hun eigen stand bij. */
export class Drempel {
  nu = false; private x = 1e9; private y = 0; private z = 0;
  /** Geeft waar als je net door de poort ging, en niet als het beeld gewoon ergens anders heen sprong. */
  stap(p: { x: number; y: number; z: number }): boolean {
    const sprong = Math.hypot(p.x - this.x, p.y - this.y, p.z - this.z) > 3; this.x = p.x; this.y = p.y; this.z = p.z; const [u, z] = inSteeg(p.x, p.z), was = this.nu;
    this.nu = (was || sprong) && u > STEEG.achter && u < STEEG.eind && Math.abs(z) < STEEG.breed && p.y > 0 && p.y < STEEG.hoog; return was && !this.nu && !sprong;
  }
}

const WIT: Kleur = [226, 224, 214], ANTRA: Kleur = [52, 56, 62], ZINK: Kleur = [128, 134, 138], GLAS: Kleur = [60, 66, 72], LICHT: Kleur = [255, 214, 150];
interface Huis { b: number; steen: Kleur; mat: number; deur: Kleur; ramen: [x: number, y: number, b: number, h: number][]; deurX?: number; goot: number; /** Achter welke ramen licht brandt. */ thuis?: number[] }
/** Een gevel van nu in het vlak z = 0, van x 0 tot b, met schuiframen, een voordeur en een goot. */
function huis(t: Timmer, o: Huis) {
  const gaten = o.ramen.map(([x, y, b, h]) => ({ x0: x, x1: x + b, y0: y, y1: y + h })); if (o.deurX !== undefined) gaten.push({ x0: o.deurX, x1: o.deurX + 0.95, y0: 0.16, y1: 2.75 });
  const banen = gaten.sort((a, b) => a.x0 - b.x0 || a.y0 - b.y0), kolom: typeof gaten[] = []; for (const g of banen) { const k = kolom.at(-1); if (k && g.x0 < k[0].x1) k.push(g); else kolom.push([g]); } // ramen boven elkaar staan in dezelfde strook
  t.verf(o.steen, o.mat); let x = 0; for (const k of kolom) { const a = Math.min(...k.map(g => g.x0)), b = Math.max(...k.map(g => g.x1)); t.wand(x, a, 0, STEEG.hoog, 0); let y = 0; for (const g of k.sort((p, q) => p.y0 - q.y0)) { t.wand(a, b, y, g.y0, 0).wand(a, b, g.y0, g.y1, 0, [g], 0.13); y = g.y1; } t.wand(a, b, y, STEEG.hoog, 0); x = b; } t.wand(x, o.b, 0, STEEG.hoog, 0);
  t.verf(tint(ANTRA, 1.15), 0).blok(0, 0, 0, o.deurX ?? o.b, 0.42, 0.025, 'aol'); if (o.deurX !== undefined) t.blok(o.deurX + 0.95, 0, 0, o.b, 0.42, 0.025, 'aor');
  for (const [i, [a, y, b, h]] of o.ramen.entries()) {
    t.verf(o.thuis?.includes(i) ? LICHT : GLAS, MAT.glas).vlak([a, y, -0.11], [a + b, y, -0.11], [a + b, y + h, -0.11], [a, y + h, -0.11]).verf(WIT, 0); for (const [p, q] of [[a, 0.07], [a + b - 0.07, 0.07]]) t.blok(p, y, -0.12, p + q, y + h, -0.05, 'ao'); t.blok(a, y + h - 0.07, -0.12, a + b, y + h, -0.05, 'ab').blok(a, y, -0.12, a + b, y + 0.07, -0.05, 'ao').blok(a, y + h * 0.55, -0.11, a + b, y + h * 0.55 + 0.05, -0.06, 'a');
    if (b > 0.9) t.blok(a + b / 2 - 0.02, y + h * 0.55, -0.11, a + b / 2 + 0.02, y + h, -0.07, 'aob'); t.verf([146, 150, 148], MAT.steen).blok(a - 0.06, y - 0.08, -0.1, a + b + 0.06, y, 0.07, 'a').verf(tint(o.steen, 0.86), o.mat).blok(a - 0.08, y + h, 0, a + b + 0.08, y + h + 0.2, 0.015, 'ao');
  }
  if (o.deurX !== undefined) { const d = o.deurX; t.verf(o.deur, MAT.glans).blok(d + 0.06, 0.16, -0.12, d + 0.89, 2.2, -0.07, 'ao').verf(tint(o.deur, 0.78), 0); for (const [p, q] of [[0.32, 0.95], [1.1, 1.98]]) for (const e of [0.15, 0.51]) t.blok(d + e, p, -0.07, d + e + 0.29, q, -0.06, 'a'); t.verf([206, 176, 96], MAT.glans).blok(d + 0.3, 1.0, -0.065, d + 0.65, 1.06, -0.05).blok(d + 0.78, 1.12, -0.07, d + 0.82, 1.24, -0.02); t.verf(GLAS, MAT.glas).vlak([d + 0.06, 2.28, -0.1], [d + 0.89, 2.28, -0.1], [d + 0.89, 2.7, -0.1], [d + 0.06, 2.7, -0.1]).verf(WIT, 0).blok(d, 2.2, -0.12, d + 0.95, 2.28, -0.04, 'a').verf([122, 124, 122], MAT.steen).blok(d - 0.12, 0, -0.1, d + 1.07, 0.16, 0.3, 'ao'); }
  t.verf(WIT, 0).blok(0, o.goot - 0.3, 0, o.b, o.goot, 0.12, 'a').blok(0, o.goot, 0, o.b, o.goot + 0.14, 0.24, 'a').verf(tint(DAK[2], 0.7), H.tegel).vlak([0, o.goot + 0.14, 0.24], [o.b, o.goot + 0.14, 0.24], [o.b, STEEG.hoog, -0.02], [0, STEEG.hoog, -0.02]); // het dak begint boven de goot
}
const buis = (t: Timmer, x: number, h: number) => { t.verf(ZINK, MAT.glans).staaf([x, 0.05, 0.08], [x, h, 0.08], 0.045, 7); for (let y = 0.8; y < h; y += 1.9) t.blok(x - 0.07, y, 0, x + 0.07, y + 0.05, 0.13); };
const lamp = (t: Timmer, x: number, y: number) => { t.verf(ANTRA, MAT.glans).blok(x - 0.05, y - 0.15, 0, x + 0.05, y + 0.15, 0.04).staaf([x, y + 0.05, 0.02], [x, y + 0.16, 0.24], 0.016, 5).ring(x, 0.24, 0.15, 0.05, y + 0.02, y + 0.16, 8).verf([255, 214, 150], MAT.glans).ring(x, 0.24, 0.05, 0.075, y - 0.13, y + 0.02, 8); };
const kliko = (t: Timmer, x: number, z: number, draai: number, deksel: Kleur) => t.even(x, 0, z, draai, () => { t.verf(ANTRA, 0).vlak([-0.24, 0.08, 0.22], [0.24, 0.08, 0.22], [0.29, 1, 0.3], [-0.29, 1, 0.3]).vlak([0.24, 0.08, 0.22], [0.24, 0.08, -0.22], [0.29, 1, -0.3], [0.29, 1, 0.3]).vlak([-0.24, 0.08, -0.22], [-0.24, 0.08, 0.22], [-0.29, 1, 0.3], [-0.29, 1, -0.3]).vlak([0.24, 0.08, -0.22], [-0.24, 0.08, -0.22], [-0.29, 1, -0.3], [0.29, 1, -0.3]).verf(deksel, MAT.glans).blok(-0.31, 1, -0.32, 0.31, 1.07, 0.34).verf(ANTRA, MAT.glans).staaf([-0.26, 1, -0.38], [0.26, 1, -0.38], 0.02, 5).verf([24, 24, 26], 0); for (const p of [-0.27, 0.22]) t.even(p, 0.1, -0.24, 0, () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832, b = ((i + 1) / 10) * 6.2832; t.vlak([0, Math.sin(a) * 0.1, Math.cos(a) * 0.1], [0.05, Math.sin(a) * 0.1, Math.cos(a) * 0.1], [0.05, Math.sin(b) * 0.1, Math.cos(b) * 0.1], [0, Math.sin(b) * 0.1, Math.cos(b) * 0.1]).vlak([0.05, 0, 0], [0.05, Math.sin(b) * 0.1, Math.cos(b) * 0.1], [0.05, Math.sin(a) * 0.1, Math.cos(a) * 0.1]).vlak([0, 0, 0], [0, Math.sin(a) * 0.1, Math.cos(a) * 0.1], [0, Math.sin(b) * 0.1, Math.cos(b) * 0.1]); } }); });

const BREED = STEEG.voor - STEEG.achter, ROOD: Kleur = [150, 92, 74], BRUIN: Kleur = [122, 84, 68], GEEL: Kleur = [186, 158, 118], KALK: Kleur = [204, 202, 194];
/** Links en rechts elk een rij gevels, van achteren naar de poort toe. */
const LINKS: Huis[] = [
  { b: 6.4, steen: ROOD, mat: MAT.baksteen, deur: [34, 70, 60], deurX: 4.6, goot: 7.2, thuis: [3], ramen: [[0.7, 0.95, 1.25, 1.75], [2.7, 0.95, 1.25, 1.75], [0.7, 4, 1.25, 1.8], [2.7, 4, 1.25, 1.8], [4.7, 4, 0.8, 1.8]] },
  { b: 5.6, steen: KALK, mat: MAT.pleister, deur: [40, 62, 96], deurX: 0.6, goot: 6.7, ramen: [[2.1, 0.9, 1.3, 1.8], [3.9, 0.9, 1.1, 1.8], [0.6, 3.9, 0.95, 1.7], [2.1, 3.9, 1.3, 1.7], [3.9, 3.9, 1.1, 1.7]] },
  { b: 7, steen: BRUIN, mat: MAT.baksteen, deur: [120, 40, 38], deurX: 3.1, goot: 7.5, thuis: [0], ramen: [[0.8, 1, 1.5, 1.8], [4.7, 1, 1.5, 1.8], [0.8, 4.2, 1.5, 1.9], [3.1, 4.2, 0.95, 1.9], [4.7, 4.2, 1.5, 1.9]] },
  { b: 7.6, steen: GEEL, mat: MAT.baksteen, deur: ANTRA, deurX: 1, goot: 7, ramen: [[2.7, 0.95, 1.4, 1.8], [5.1, 0.95, 1.4, 1.8], [1, 4.1, 0.95, 1.8], [2.7, 4.1, 1.4, 1.8], [5.1, 4.1, 1.4, 1.8]] },
];
const RECHTS: Huis[] = [ // hier loopt x van de poort terug naar achteren
  { b: 5.8, steen: BRUIN, mat: MAT.baksteen, deur: [38, 52, 44], deurX: 3.9, goot: 6.9, ramen: [[0.9, 1, 1.3, 1.75], [0.9, 4, 1.3, 1.75], [2.6, 4, 0.8, 1.75], [3.95, 4, 0.9, 1.75]] },
  { b: 7.2, steen: ROOD, mat: MAT.baksteen, deur: [66, 92, 120], deurX: 0.8, goot: 7.6, thuis: [1, 3], ramen: [[2.5, 0.95, 1.5, 1.85], [4.9, 0.95, 1.5, 1.85], [0.8, 4.2, 0.95, 1.9], [2.5, 4.2, 1.5, 1.9], [4.9, 4.2, 1.5, 1.9]] },
  { b: 6.6, steen: GEEL, mat: MAT.baksteen, deur: [96, 44, 52], deurX: 4.7, goot: 7, ramen: [[0.8, 1, 1.4, 1.75], [2.7, 1, 1.2, 1.75], [0.8, 4, 1.4, 1.8], [2.7, 4, 1.2, 1.8], [4.7, 4, 0.95, 1.8]] },
  { b: 7, steen: KALK, mat: MAT.pleister, deur: [36, 66, 58], deurX: 3, goot: 6.6, thuis: [4], ramen: [[0.9, 0.95, 1.4, 1.8], [4.7, 0.95, 1.4, 1.8], [0.9, 3.8, 1.4, 1.7], [3, 3.8, 0.95, 1.7], [4.7, 3.8, 1.4, 1.7]] },
];

/** De hele steeg, in meters op zijn plek in de wereld. */
export function steegVorm(): BufferGeometry {
  const t = new Timmer(), { breed: B, voor: U, eind: E, achter: A, hoog: T } = STEEG; t.langs(STEEG.x, STEEG.y, 0, STEEG.hoek);
  t.verf([120, 110, 104], NU.straat).vlak([A, 0.05, B], [E + 0.4, 0.05, B], [E + 0.4, 0.05, -B], [A, 0.05, -B]).verf([150, 158, 166], NU.lucht).vlak([A, T, -B - 0.3], [E, T, -B - 0.3], [E, T, B + 0.3], [A, T, B + 0.3]);
  const rij = (huizen: Huis[], x: number, z: number, draai: number) => t.even(x, 0, z, draai, () => { let a = 0; for (const h of huizen) { t.even(a, 0, 0, 0, () => huis(t, h)); buis(t, a + 0.12, h.goot); a += h.b; } }); rij(LINKS, A, -B, 0); rij(RECHTS, U, B, Math.PI);
  t.even(A, 0, 0, Math.PI / 2, () => t.verf(tint(ROOD, 0.8), MAT.baksteen).wand(-B - 0.2, B + 0.2, 0, T, 0)); // achter je loopt de steeg dood
  // de poort: een oude boog in een muur van handvormstenen, met een lijst van zandsteen en een bordje
  t.even(U, 0, 0, -Math.PI / 2, () => { // van hieruit is x naar rechts en kijkt z naar je toe
    const n = 14, w = BOOG.breed, v = BOOG.voet, D = -(E - U), R = w + 0.34, P = (i: number, r: number, z: number): [number, number, number] => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, v + Math.sin(a) * r, z]; }, ST: Kleur = [206, 194, 168], OUD = STEEN[1];
    t.verf(OUD, MAT.baksteen).wand(-B - 0.2, -w, 0, v, 0).wand(w, B + 0.2, 0, v, 0); for (let i = 0; i < n; i++) { const p = P(i, w, 0), q = P(i + 1, w, 0); t.vlak(p, q, [q[0], T, 0], [p[0], T, 0]); } t.wand(-B - 0.2, -w, v, T, 0).wand(w, B + 0.2, v, T, 0);
    t.verf(tint(OUD, 0.9), MAT.baksteen).vlak([-w, 0, 0], [-w, 0, D], [-w, v, D], [-w, v, 0]).vlak([w, 0, D], [w, 0, 0], [w, v, 0], [w, v, D]); for (let i = 0; i < n; i++) t.vlak(P(i, w, D), P(i + 1, w, D), P(i + 1, w, 0), P(i, w, 0));
    for (let i = 0; i < n; i++) { const k = tint(ST, i % 2 ? 0.94 : 1.04); t.verf(k, MAT.steen).vlak(P(i, w, 0.06), P(i + 1, w, 0.06), P(i + 1, R, 0.06), P(i, R, 0.06)).vlak(P(i, R, 0.06), P(i + 1, R, 0.06), P(i + 1, R, 0), P(i, R, 0)).vlak(P(i, w, 0), P(i + 1, w, 0), P(i + 1, w, 0.06), P(i, w, 0.06)); }
    for (const z of [-1, 1]) for (let i = 0; i < 5; i++) { const b = i % 2 ? 0.26 : 0.38, x0 = z > 0 ? w : -w - b; t.verf(tint(ST, 0.92 + 0.04 * (i % 3)), MAT.steen).blok(x0, i * 0.58, 0, x0 + b, i * 0.58 + 0.56, 0.06, 'ao'); }
    t.verf(ST, MAT.steen).blok(-0.2, v + w - 0.02, 0, 0.2, v + w + 0.52, 0.12, 'a').blok(-1.05, 5.75, 0, 1.05, 6.65, 0.08, 'a').verf([120, 96, 66], 0); // sluitsteen en gevelsteen met het jaartal
    const cijfer: Record<string, [number, number, number, number][]> = { '1': [[0.3, 0, 0.3, 1], [0.12, 0.8, 0.3, 1]], '4': [[0.45, 0, 0.45, 1], [0.45, 1, 0, 0.35], [0, 0.35, 0.65, 0.35]], '5': [[0.6, 1, 0.05, 1], [0.05, 1, 0.05, 0.55], [0.05, 0.55, 0.45, 0.55], [0.45, 0.55, 0.6, 0.4], [0.6, 0.4, 0.6, 0.15], [0.6, 0.15, 0.45, 0], [0.45, 0, 0, 0]], '0': [[0, 0.15, 0, 0.85], [0, 0.85, 0.15, 1], [0.15, 1, 0.45, 1], [0.45, 1, 0.6, 0.85], [0.6, 0.85, 0.6, 0.15], [0.6, 0.15, 0.45, 0], [0.45, 0, 0.15, 0], [0.15, 0, 0, 0.15]] };
    let x = -0.83; for (const l of '1450') { for (const [a, b, d, e] of cijfer[l]) t.balk([x + a * 0.5, 5.95 + b * 0.5, 0.09], [x + d * 0.5, 5.95 + e * 0.5, 0.09], 0.08, 0.05, false); x += 0.45; }
  });
  t.even(U - 2.2, 0, -B, 0, () => { t.verf([22, 56, 128], MAT.glans).blok(-1.35, 3.05, 0, 0.35, 3.4, 0.03, 'a').verf([240, 242, 244], 0); schrift(t, 'TIJDSTEEG', -1.24, 3.13, 0.035, 0.19); });
  t.even(0, 0, -B, 0, () => { lamp(t, -4.1, 3.3); lamp(t, 9.2, 3.2); }); t.even(0, 0, B, Math.PI, () => { lamp(t, -10.9, 3.25); lamp(t, 3.4, 3.3); });
  kliko(t, 5.35, -B + 0.42, 0.12, [226, 112, 36]); kliko(t, 6.05, -B + 0.4, -0.05, [70, 132, 62]); kliko(t, -3.2, B - 0.42, Math.PI + 0.1, [58, 92, 150]);
  const plek = (u: number, h: number, z: number, draai: number, kantel = 0, maat = 1) => new Matrix4().makeRotationY(STEEG.hoek).setPosition(STEEG.x, 0, -STEEG.y).multiply(new Matrix4().makeRotationY(draai).setPosition(u, h, z)).multiply(new Matrix4().makeRotationZ(kantel)).multiply(new Matrix4().makeScale(maat, maat, maat));
  fiets(t, [150, 40, 44], plek(8.4, 0.05, B - 0.42, Math.PI / 2, 0.12)); fiets(t, [40, 84, 92], plek(1.4, 0.05, -B + 0.42, -Math.PI / 2, 0.12)); fiets(t, [40, 42, 46], plek(-5.2, 0.05, B - 0.42, Math.PI / 2 + 0.05, 0.13)); kat(t, plek(12.7, 0.3, B - 0.3, -2.2, 0, 0.36));
  t.langs(STEEG.x, STEEG.y, 0, STEEG.hoek); for (const [u, z, r] of [[2.9, 1, 0.2], [3.5, 1, 0.16], [-6.4, -1, 0.2], [13.9, -1, 0.18]] as const) t.verf([168, 92, 66], 0).ring(u, z * (B - 0.3), r * 0.75, r, 0.05, 0.42, 9).verf([62, 84, 44], 0).romp([[0.38, r * 0.9, r * 0.9, z * (B - 0.3), u], [0.62, r * 1.5, r * 1.4, z * (B - 0.3), u], [0.85, r * 1.1, r * 1.2, z * (B - 0.3), u], [0.98, r * 0.4, r * 0.4, z * (B - 0.3), u]], 8);
  return t.bouw();
}
/** Hoe lang de steeg is; de test kijkt of de huizen hem precies vullen. */
export const STEEGMATEN = { lang: BREED, links: LINKS.reduce((v, h) => v + h.b, 0), rechts: RECHTS.reduce((v, h) => v + h.b, 0) };
