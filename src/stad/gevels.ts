// Geeft de kale 3DBAG-huizen hun gezicht: topgevels, kroonlijsten, dakkapellen, schoorstenen, luifels en uithangborden.
// Alles staat op de echte plek en volgt het echte dak; het bouwjaar bepaalt de vorm.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three';
import { BANEN } from '../route';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { boek } from './gevelboek';
import { isIcoon } from './iconen';
import { tekst, tekstBreed } from './letters';
import { RECLAME, WAREN, winkelkans } from './plattegrond';
import { BAKSTEEN, MUUR, PLEISTER, ramen, type Lijst, type Stijlkeuze, type Top } from './stijlen';
import { lagen } from './vrij';

const Q = 40;
export interface Gevel { x: number; y: number; tx: number; ty: number; w: number; links: number; rechts: number; piek: number; plek: number; achter: [number, number]; nr: number; straat: boolean; punt: boolean; recht: boolean; raster?: { van: number; breed: number; goot?: number } }

export function leesGevels(a: Int16Array): Gevel[] {
  return Array.from({ length: a.length / 12 }, (_, i) => {
    const [x, y, ex, ey, links, rechts, piek, plek, a1, a3] = Array.from(a.subarray(i * 12, i * 12 + 10), v => v / Q), nr = a[i * 12 + 10], v = a[i * 12 + 11], w = Math.hypot(ex - x, ey - y);
    return { x, y, tx: (ex - x) / w, ty: (ey - y) / w, w, links, rechts, piek, plek, achter: [a1, a3], nr, straat: !!(v & 1), punt: !!(v & 2), recht: !!(v & 4) };
  });
}

/** Vast toeval per pand, zodat Gouda elke keer hetzelfde is. */
export const kans = (nr: number, k: number) => { let h = Math.imul(nr + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Panden met een winkel eronder. Waar die zitten, staat in het gevelboek, en anders hoe vaak in plattegrond.ts. */
export function winkelpanden(gevels: Gevel[]): Set<number> {
  const uit = new Set<number>();
  for (const g of gevels) {
    if (!g.straat || isIcoon(g.nr) || g.w < 3.4 || Math.min(g.links, g.rechts) < 3.6) continue;
    const mx = g.x + (g.tx * g.w) / 2, my = g.y + (g.ty * g.w) / 2;
    if (boek ? boek.winkel(g.nr) : kans(g.nr, 1) < winkelkans(mx, my)) uit.add(g.nr);
  }
  return uit;
}

/** Wat er in de etalage ligt: kaas, brood, boeken, een café, bloemen of kleding. */
export const waar = (nr: number) => boek?.waar(nr, kans(nr, 12)) ?? Math.floor(kans(nr, 12) * 6);

/** Muurstukken die dezelfde shader gebruiken als de stad, dus met dezelfde steen en ramen als het huis eronder. */
class Muren {
  private pos: number[] = []; private nor: number[] = []; private muur: number[] = []; private pand: number[] = [];
  vlak(g: Gevel, goot: number, jaar: number, stijl: number, p: [number, number, number][]) { // plaatselijk: x langs de gevel, y omhoog, z naar buiten
    const w = p.map(([x, y, z]) => new Vector3(g.x + g.tx * x + g.ty * z, y, -(g.y + g.ty * x - g.tx * z))), n = new Vector3().subVectors(w[1], w[0]).cross(new Vector3().subVectors(w[2], w[0])).normalize();
    for (let i = 1; i < p.length - 1; i++) for (const k of [0, i, i + 1]) { this.pos.push(...w[k].toArray()); this.nor.push(n.x * 127, n.y * 127, n.z * 127, 0); this.muur.push(g.w - p[k][0], g.w, goot, jaar); this.pand.push(g.nr, stijl); }
  }
  bouw() {
    const b = new BufferGeometry(), n = this.pos.length / 3;
    b.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); b.setAttribute('normal', new BufferAttribute(Int8Array.from(this.nor), 4, true));
    b.setAttribute('aMuur', new BufferAttribute(new Float32Array(this.muur), 4)); b.setAttribute('aPand', new BufferAttribute(new Float32Array(this.pand), 2)); b.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1));
    return b;
  }
}

type Lijn = [number, number][];

/** Bovenrand van een topgevel. Altijd hoger dan het dak erachter. */
export function topLijn(soort: Top, w: number, el: number, er: number, piek: number, cx: number): Lijn {
  const dak = (x: number) => (x < cx ? el + ((piek - el) * x) / cx : er + ((piek - er) * (w - x)) / (w - cx)), uit: Lijn = [];
  if (soort === 'recht') return [[0, el + 0.12], [cx, piek + 0.14], [w, er + 0.12]];
  if (soort === 'tuit') { const h = 0.42; return [[0, el + 0.55], [0.45, el + 0.55], [0.45, dak(0.45) + 0.28], [cx - h, dak(cx - h) + 0.28], [cx - h, piek + 0.75], [cx + h, piek + 0.75], [cx + h, dak(cx + h) + 0.28], [w - 0.45, dak(w - 0.45) + 0.28], [w - 0.45, er + 0.55], [w, er + 0.55]]; }
  if (soort === 'trap') {
    const n = Math.max(3, Math.min(7, Math.round((piek - Math.min(el, er)) / 0.72))), kop = Math.min(0.5, w * 0.1);
    for (let i = 0; i < n; i++) { const x0 = ((cx - kop) * i) / n, x1 = ((cx - kop) * (i + 1)) / n, y = dak(x1) + 0.32; uit.push([x0, y], [x1, y]); }
    uit.push([cx - kop, piek + 0.95], [cx + kop, piek + 0.95]);
    for (let i = n - 1; i >= 0; i--) { const x0 = w - ((w - cx - kop) * (i + 1)) / n, x1 = w - ((w - cx - kop) * i) / n, y = dak(x0) + 0.32; uit.push([x0, y], [x1, y]); }
    return uit;
  }
  if (soort === 'sier') { // neorenaissance: drie treden met een kwartrond ertussen
    const n = 3, kop = Math.min(0.95, w * 0.17), half: Lijn = [], maak = (l: number, d: (x: number) => number) => { half.length = 0; let y = 0; for (let i = 0; i < n; i++) { const x0 = ((l - kop) * i) / n, x1 = ((l - kop) * (i + 1)) / n, h = d(x1) + 0.3, m = Math.min(0.42, (x1 - x0) * 0.45); if (i) for (let j = 1; j <= 4; j++) { const a = (j / 4) * (Math.PI / 2); half.push([x0 - m + m * Math.sin(a), y + Math.min(m * 1.2, h - y) * (1 - Math.cos(a))]); } half.push([x0, h], [x1 - (i < n - 1 ? Math.min(0.42, ((l - kop) / n) * 0.45) : 0), h]); y = h; } return half.map(([x, h]): [number, number] => [x, h]); };
    const l = maak(cx, dak), re = maak(w - cx, x => dak(w - x)).reverse().map(([x, y]): [number, number] => [w - x, y]); return [...l, [cx - kop, piek + 0.7], [cx + kop, piek + 0.7], ...re];
  }
  if (soort === 'klok') { // van brede schouders in één zwaai naar een smalle kop
    const h = Math.min(1.25, w * 0.21), kop = piek + 0.62, zwaai = (l: number, d: (x: number) => number) => Array.from({ length: 9 }, (_, i): [number, number] => { const s = i / 8, x = l * s; return [x, d(x) + 0.34 + Math.max(0, piek + 0.2 - d(l) - 0.34) * s ** 3.4 + 0.16 * Math.sin(s * Math.PI)]; });
    return [...zwaai(cx - h, dak), [cx - h, kop], [cx + h, kop], ...zwaai(w - cx - h, x => dak(w - x)).reverse().map(([x, y]): [number, number] => [w - x, y])];
  }
  const hals = w * 0.24, top = piek + 0.55; // hals: rechte kop, met een gebogen klauwstuk aan weerszijden
  const krul = (x: number, l: number) => { const s = x / l; return 0.3 + 1.15 * Math.sin(Math.min(1, s * 1.25) * Math.PI) * 0.35 + 0.9 * s * s * s; };
  for (let i = 0; i <= 6; i++) { const x = ((cx - hals) * i) / 6; uit.push([x, dak(x) + krul(x, cx - hals)]); }
  for (let i = 0; i <= 8; i++) { const s = (i / 8) * 2 - 1; uit.push([cx + s * hals, top + 0.55 * Math.sqrt(Math.max(0, 1 - s * s))]); }
  for (let i = 6; i >= 0; i--) { const x = ((w - cx - hals) * i) / 6; uit.push([w - x, dak(w - x) + krul(x, w - cx - hals)]); }
  return uit;
}

/** Klein werk als klossen, stoeppaaltjes en bloembakken komt er alleen langs de routes; verderop zie je het toch niet. */
const LANGS = BANEN.flatMap(b => Array.from({ length: Math.ceil(b.lengte / 8) }, (_, i) => { const p = b.lijn.getPointAt((i * 8) / b.lengte); return { x: p.x, z: p.z, f: b.zicht }; }));
/** Of een plek op de kaart binnen `m` meter van een van de routes ligt. */
export const nabij = (x: number, y: number, m: number) => LANGS.some(p => Math.abs(p.x - x) < m * p.f && Math.abs(p.z + y) < m * p.f && Math.hypot(p.x - x, p.z + y) < m * p.f);
export const langsRoute = (g: Gevel, m = 65) => nabij(g.x + (g.tx * g.w) / 2, g.y + (g.ty * g.w) / 2, m);
/** De winkels uit het gevelboek staan waar ze echt staan, dus soms pal langs een vlieglijn (ook langs de weg terug naar de start). Daar komt niets te hangen dat in de weg zit. */
const SPOOR = boek && BANEN.flatMap(b => { const n = Math.ceil(b.lengte / 1.5), p = Array.from({ length: n + 1 }, (_, i) => b.lijn.getPointAt(i / n)), om = [p[n], ...b.terug, p[0]]; return [...p, ...om.slice(1).flatMap((q, i) => { const m = Math.ceil(q.distanceTo(om[i]) / 1.5); return Array.from({ length: m }, (_, j) => om[i].clone().lerp(q, j / m)); })]; });
const inDeWeg = (g: Gevel, y: number, uit: number) => !!SPOOR?.some(p => { const dx = p.x - g.x, dy = -p.z - g.y, u = dx * g.tx + dy * g.ty, v = dx * g.ty - dy * g.tx; return v > 0 && Math.hypot(Math.max(0, -u, u - g.w), Math.max(0, v - uit), Math.max(0, Math.abs(p.y - y) - 0.6)) < 2.7; });

/** Kop van een klokgevel of neorenaissancegevel: een fronton, een ronde of een rechte lijst, met bollen en pieken. */
function kop(b: Bouwer, soort: Top, l: Lijn, cx: number, piek: number, v: number, a: number, jaar: number, fijn: boolean, ver: boolean, r: (k: number) => number) {
  const top = Math.max(...l.map(p => p[1])) + 0.09, breed = Math.max(...l.filter(p => p[1] > top - 0.12).map(p => p[0])) - cx, vorm = soort === 'sier' ? 0 : Math.floor(r(80) * 3), z0 = a - 0.08, z1 = v + 0.16; b.verf(soort === 'sier' ? ZAND : vorm === 2 ? [232, 216, 176] : WIT, soort === 'sier' ? MAT.steen : MAT.mat);
  b.blok(cx - breed - 0.12, top, z0, cx + breed + 0.12, top + 0.13, z1); const punt = (p: [number, number][]) => { b.vlak(...p.map(([x, y]): [number, number, number] => [cx + x, top + 0.13 + y, z1 - 0.05])).vlak(...p.slice().reverse().map(([x, y]): [number, number, number] => [cx + x, top + 0.13 + y, z0 + 0.04])); for (let i = 1; i < p.length; i++) { const [q, s] = [p[i - 1], p[i]]; b.vlak([cx + q[0], top + 0.13 + q[1], z1 - 0.05], [cx + q[0], top + 0.13 + q[1], z0 + 0.04], [cx + s[0], top + 0.13 + s[1], z0 + 0.04], [cx + s[0], top + 0.13 + s[1], z1 - 0.05]); } };
  const h = breed * 0.62; if (vorm === 0) punt([[breed + 0.1, 0], [0, h], [-breed - 0.1, 0]]); else if (vorm === 1) punt(Array.from({ length: 9 }, (_, i): [number, number] => { const t = (i / 8) * Math.PI; return [Math.cos(t) * (breed + 0.06), Math.sin(t) * breed * 0.6]; })); else b.blok(cx - breed - 0.3, top + 0.13, z0 - 0.06, cx + breed + 0.3, top + 0.32, z1 + 0.16);
  const m = (v + a) / 2, bol = (x: number, y: number, s: number) => b.ring(x, m, 0.1 * s, 0.07 * s, y, y + 0.16 * s, 5).ring(x, m, 0.08 * s, 0.15 * s, y + 0.16 * s, y + 0.3 * s, 6).ring(x, m, 0.15 * s, 0, y + 0.3 * s, y + 0.86 * s, 6); if (vorm < 2 && !ver) bol(cx, top + 0.1 + (vorm ? breed * 0.6 : h), 0.8);
  if (soort === 'sier' && fijn) { b.verf(ZAND, MAT.steen); for (const s of [-1, 1]) bol(cx + s * (breed + 0.02), top + 0.13, 0.62); for (let i = 1; i < l.length; i++) if (l[i][0] - l[i - 1][0] > 0.3 && l[i][1] === l[i - 1][1] && l[i][1] < top - 0.2) bol(l[i][0] < cx ? l[i - 1][0] + 0.14 : l[i][0] - 0.14, l[i][1] + 0.08, 0.7);
    b.blok(cx - 0.62, piek - 0.62, 0, cx + 0.62, piek - 0.22, v + 0.05, 'a').verf([96, 82, 62]); if (jaar > 1399) tekst(b, String(jaar), cx, piek - 0.54, v + 0.06, 0.23, 0.34); }
}

/** De lijst onder een recht dak. Elke soort hoort bij een tijd: van een houten goot tot consoles met een fronton. */
function daklijst(b: Bouwer, s: Stijlkeuze, w: number, y: number, jaar: number, fijn: boolean, ver: boolean, r: (k: number) => number) {
  const muur = MUUR[s.muur], mat = s.muur < PLEISTER ? MAT.baksteen : MAT.pleister, licht: Kleur = r(3) < 0.6 ? WIT : [232, 218, 184]; let soort: Lijst = s.lijst; if (soort === 'fronton' && (w < 4.4 || w > 12)) soort = 'console'; if (soort === 'console' && w > 15) soort = 'tand';
  if (soort === 'plat') { b.verf(r(3) < 0.5 ? WIT : ANTRACIET).blok(0, y - 0.12, -0.02, w, y + 0.06, 0.16, 'a'); return; }
  if (soort === 'goot') { b.verf(r(3) < 0.55 ? WIT : GROEN).blok(-0.03, y - 0.14, -0.05, w + 0.03, y + 0.1, 0.34, 'a').blok(0, y - 0.3, -0.02, w, y - 0.14, 0.1, 'ab'); const n = Math.max(2, Math.round(w / 1.3)); if (fijn) for (let i = 0; i <= n; i++) { const x = 0.1 + ((w - 0.2) * i) / n; b.blok(x - 0.05, y - 0.32, 0.1, x + 0.05, y - 0.14, 0.27, 'ab'); } return; }
  if (soort === 'steen') { // gemetselde muizentand met een donkere dekrand
    const d: Kleur = s.muur < BAKSTEEN ? [muur[0] * 0.86, muur[1] * 0.84, muur[2] * 0.84] : muur; b.verf(d, mat).blok(0, y - 0.2, -0.05, w, y + 0.1, 0.1, 'a').blok(0, y - 0.62, -0.02, w, y - 0.54, 0.06, 'a'); const n = Math.min(40, Math.round(w / 0.3)); if (fijn) for (let i = 0; i < n; i++) { const x = (w * (i + 0.5)) / n; b.blok(x - 0.06, y - 0.42, 0, x + 0.06, y - 0.2, 0.08, 'ab'); }
    b.verf(r(3) < 0.4 ? GROEN : ANTRACIET).blok(-0.03, y + 0.1, -0.1, w + 0.03, y + 0.2, 0.2, 'a'); return;
  }
  if (ver && soort !== 'fronton') { b.verf(licht).blok(-0.08, y - 0.3, -0.12, w + 0.08, y + 0.16, 0.36, 'a'); return; } // verderop is een lijst alleen nog een lichte streep
  const zwaar = soort === 'console' || soort === 'fronton', h = zwaar ? 0.74 : 0.5, k = soort === 'wit' && r(3) > 0.72 ? GROEN : licht, uit = zwaar ? 0.48 : 0.4;
  b.verf(k).blok(-0.05, y - 0.16, -0.05, w + 0.05, y + 0.02, uit * 0.72, 'a').blok(-0.1, y + 0.02, -0.12, w + 0.1, y + 0.16, uit, 'a').blok(0, y - h, -0.02, w, y - 0.16, 0.1, 'ab').blok(-0.03, y - h - 0.02, 0, w + 0.03, y - h + 0.07, 0.16, 'a');
  if (!fijn) { if (soort !== 'fronton') return; } else if (soort === 'tand') { const n = Math.min(44, Math.round(w / 0.26)); for (let i = 0; i < n; i++) { const x = (w * (i + 0.5)) / n; b.blok(x - 0.065, y - 0.3, 0.1, x + 0.065, y - 0.16, 0.22, 'ab'); } }
  else if (soort === 'wit') { const n = Math.round(w / 0.9); for (let i = 0; i <= n; i++) { const x = 0.12 + ((w - 0.24) * i) / n; b.blok(x - 0.06, y - 0.4, 0.1, x + 0.06, y - 0.16, 0.3, 'ab'); } }
  if (zwaar) { // gesneden consoles, soms verguld
    const n = Math.max(2, Math.min(9, Math.round(w / 1.55))), goud = r(82) < 0.3; b.verf(goud ? [222, 180, 100] : licht, goud ? MAT.glans : MAT.mat); if (fijn) for (let i = 0; i <= n; i++) { const x = 0.2 + ((w - 0.4) * i) / n; b.blok(x - 0.1, y - 0.36, 0.1, x + 0.1, y - 0.16, uit * 0.78, 'ab').blok(x - 0.08, y - h + 0.1, 0.1, x + 0.08, y - 0.36, 0.2, 'ab').ring(x, uit * 0.55, 0.08, 0.04, y - 0.46, y - 0.36, 5); }
    if (soort === 'fronton') { const c = w / 2, m = Math.min(2.1, w * 0.3), t = y + 0.16, hoog = m * 0.5, z = 0.2; b.verf(muur, mat).blok(c - m, t, -0.3, c + m, t + 0.62, z - 0.04, 'o').verf(licht).blok(c - m - 0.14, t + 0.62, -0.34, c + m + 0.14, t + 0.76, z + 0.14); // opgemetseld middenstuk met het jaartal
      if (ver) return; if (r(83) < 0.55) b.drie([c - m - 0.1, t + 0.76, z + 0.08], [c + m + 0.1, t + 0.76, z + 0.08], [c, t + 0.76 + hoog, z + 0.08]).drie([c + m + 0.1, t + 0.76, -0.3], [c - m - 0.1, t + 0.76, -0.3], [c, t + 0.76 + hoog, -0.3]).vlak([c + m + 0.1, t + 0.76, z + 0.08], [c + m + 0.1, t + 0.76, -0.3], [c, t + 0.76 + hoog, -0.3], [c, t + 0.76 + hoog, z + 0.08]).vlak([c, t + 0.76 + hoog, z + 0.08], [c, t + 0.76 + hoog, -0.3], [c - m - 0.1, t + 0.76, -0.3], [c - m - 0.1, t + 0.76, z + 0.08]);
      else for (const x of [c - m, c + m]) b.ring(x, -0.06, 0.11, 0.07, t + 0.76, t + 0.92, 6).ring(x, -0.06, 0.08, 0.16, t + 0.92, t + 1.06, 6).ring(x, -0.06, 0.16, 0.02, t + 1.06, t + 1.36, 6);
      b.verf(s.muur < BAKSTEEN ? [236, 226, 200] : [92, 78, 60]); if (jaar > 1399 && !ver) tekst(b, `ANNO ${jaar}`, c, t + 0.2, z - 0.025, Math.min(0.28, m * 0.22), 0.34); }
  }
}

const BORD: [Kleur, Kleur][] = [[[28, 62, 50], [232, 196, 112]], [[96, 30, 36], [240, 222, 180]], [[30, 44, 72], [232, 196, 112]], [[36, 36, 40], [238, 232, 216]], [[240, 232, 212], [92, 40, 36]], [[240, 232, 212], [32, 62, 54]], [[176, 92, 44], [250, 240, 216]]];
/** Een bord met wat er te koop is, boven de pui. Verzonnen, dus geen echte winkelnamen. */
function naambord(b: Bouwer, g: Gevel, w: number, y: number, r: (k: number) => number) {
  if (r(84) > 0.78) return; const l = WAREN[waar(g.nr)], s = l[Math.floor(r(85) * l.length)], [k, t] = BORD[Math.floor(r(86) * BORD.length)], h = Math.min(0.26, (w - 1) / (s.length * 0.98)), m = Math.min(w / 2 - 0.12, tekstBreed(s, h, 0.36) / 2 + 0.28); if (h < 0.15) return;
  b.verf(k).blok(w / 2 - m, y, 0, w / 2 + m, y + h + 0.2, 0.09, 'a').verf(t); tekst(b, s, w / 2, y + 0.1, 0.1, h, 0.36, 0.11);
}

const EFFEN: Kleur[] = [[30, 70, 142], [150, 154, 150], [118, 34, 38], [36, 80, 62], [222, 206, 170], [206, 150, 62], [58, 60, 66]];
const ZAND: Kleur = [226, 210, 180], WIT: Kleur = [244, 240, 230], GROEN: Kleur = [34, 66, 54], ANTRACIET: Kleur = [58, 60, 66];
const DOEK: Kleur[] = [[176, 40, 44], [38, 84, 74], [214, 158, 60], [44, 66, 112], [204, 92, 44]];

export interface Pand { jaar: number; goot: number; soort: number; stijl?: Stijlkeuze }

export function bouwGevels(gevels: Gevel[], nokken: Int16Array, panden: Pand[], winkels: Set<number>, b: Bouwer, los: Bouwer, blind: Gevel[] = []) {
  const muren = new Muren(), as = new Matrix4();
  const plaats = (g: Gevel, k: Bouwer) => k.matrix(as.set(g.tx, 0, g.ty, g.x, 0, 1, 0, 0, -g.ty, 0, g.tx, -g.y, 0, 0, 0, 1));
  const metLuifel = new Set<number>(), hoogte = (g: Gevel) => g.raster?.goot ?? panden[g.nr].goot; // een rechte muur die boven de rest van zijn pand uitsteekt, heeft zijn eigen goot
  for (const g of gevels) {
    const { jaar } = panden[g.nr], vol = hoogte(g), goot = vol % 100, w = g.w, r = (k: number) => kans(g.nr, k); if ((!g.straat && !g.punt) || isIcoon(g.nr)) continue; const fijn = langsRoute(g), ver = !fijn && !langsRoute(g, 120);
    plaats(g, b); plaats(g, los); b.nr = g.nr;
    if (g.punt) {
      const soort = w < 3.4 || w > 13 ? 'recht' : panden[g.nr].stijl!.top;
      const l = topLijn(soort, w, g.links, g.rechts, g.piek, g.plek * w), voet = Math.min(g.links - 0.25, g.rechts - 0.25, goot + 0.1), v = 0.07, a = soort === 'recht' ? -0.12 : -0.34, J = jaar + (winkels.has(g.nr) ? 0.3 + 0.08 * waar(g.nr) : 0), K = panden[g.nr].stijl!.code;
      for (let i = 0; i < l.length - 1; i++) {
        const [x0, y0] = l[i], [x1, y1] = l[i + 1];
        if (x1 - x0 > 1e-3) {
          muren.vlak(g, goot, J, K, [[x0, voet, v], [x1, voet, v], [x1, y1, v], [x0, y0, v]]); if (a < -0.2) muren.vlak(g, goot, J, K, [[x1, voet, a], [x0, voet, a], [x0, y0, a], [x1, y1, a]]);
          b.verf(ZAND, MAT.steen); const d = 0.09, V = v + 0.06, A = a - 0.04; // dekstenen
          b.vlak([x0, y0, V], [x1, y1, V], [x1, y1 + d, V], [x0, y0 + d, V]).vlak([x0, y0 + d, V], [x1, y1 + d, V], [x1, y1 + d, A], [x0, y0 + d, A]); if (!ver) b.vlak([x1, y1, A], [x0, y0, A], [x0, y0 + d, A], [x1, y1 + d, A]);
        } else { const [lo, hi] = y0 < y1 ? [y0, y1] : [y1, y0], op = y1 > y0; muren.vlak(g, goot, J, K, op ? [[x0, lo, a], [x0, lo, v], [x0, hi, v], [x0, hi, a]] : [[x0, lo, v], [x0, lo, a], [x0, hi, a], [x0, hi, v]]); }
      }
      // de top begint net boven de goot, zodat het zolderraam er in zijn geheel in valt; de smalle zijkanten gaan mee tot waar het dak begint
      if (g.links - voet > 0.3) muren.vlak(g, goot, J, K, [[0, voet, 0], [0, voet, v], [0, g.links, v], [0, g.links, 0]]); if (g.rechts - voet > 0.3) muren.vlak(g, goot, J, K, [[w, voet, v], [w, voet, 0], [w, g.rechts, 0], [w, g.rechts, v]]);
      if (soort === 'klok' || soort === 'sier') kop(b, soort, l, g.plek * w, g.piek, v, a, jaar, fijn, ver, r);
      if (soort === 'trap' && !ver) { b.verf(ZAND, MAT.steen); for (let i = 1; i < l.length; i++) if (l[i][0] - l[i - 1][0] > 0.3) for (const x of [l[i - 1][0], l[i][0] - 0.2]) b.vlak([x, l[i][1] - 0.2, v + 0.012], [x + 0.2, l[i][1] - 0.2, v + 0.012], [x + 0.2, l[i][1], v + 0.012], [x, l[i][1], v + 0.012]); } // hoekblokken op de treden
      if (soort === 'trap' || soort === 'hals') { const cx = g.plek * w, top = Math.max(...l.map(p => p[1])) + 0.09; b.verf(ZAND, MAT.steen); if (!ver) b.ring(cx, (v + a) / 2, 0.13, 0.09, top, top + 0.3, 4); b.ring(cx, (v + a) / 2, 0.17, 0, top + (ver ? 0 : 0.3), top + 0.72, ver ? 4 : 6); }
      if (soort !== 'recht') { b.verf(ZAND, MAT.steen).blok(0, voet - 0.02, 0, w, voet + 0.14, v + 0.07, ver ? 'aolrb' : 'ao'); }
    } else if (g.recht && w > 2.8) {
      const y = Math.min(g.links, g.rechts); daklijst(b, panden[g.nr].stijl!, w, y, jaar, langsRoute(g, 42), ver, r); // de tandjes en klossen onder de goot zijn verderop kleiner dan een beeldpunt
      const helling = (g.achter[1] - g.achter[0]) / 2;
      if (helling > 0.45 && helling < 2 && g.achter[0] - y > helling * 0.4 && g.achter[0] < y + 1.6 && r(4) < 0.42 && w > 3.4 && w < 16) { // dakkapel
        const n = w > 8 ? 2 : 1; for (let i = 0; i < n; i++) { const c = (w * (i + 0.5)) / n, y0 = g.achter[0] - 0.1, y1 = y0 + 1.55, z0 = -0.95, d = z0 - 1.6 / helling; b.verf(jaar < 1935 ? WIT : ANTRACIET).blok(c - 0.68, y0 - 0.3, d, c + 0.68, y1, z0, 'ao').blok(c - 0.8, y1, d - 0.1, c + 0.8, y1 + 0.13, z0 + 0.14, 'a'); b.verf([40, 44, 52], MAT.ruit).vlak([c - 0.52, y0 + 0.22, z0 + 0.012], [c - 0.03, y0 + 0.22, z0 + 0.012], [c - 0.03, y1 - 0.14, z0 + 0.012], [c - 0.52, y1 - 0.14, z0 + 0.012]).vlak([c + 0.03, y0 + 0.22, z0 + 0.012], [c + 0.52, y0 + 0.22, z0 + 0.012], [c + 0.52, y1 - 0.14, z0 + 0.012], [c + 0.03, y1 - 0.14, z0 + 0.012]); }
      }
    }
    if (g.straat && winkels.has(g.nr) && w > 3.2 && !metLuifel.has(g.nr)) {
      metLuifel.add(g.nr); const eh = goot / lagen(vol), y = Math.min(3.1, eh * 0.9 - 0.2); if (fijn) naambord(b, g, w, y + 0.1, r); if (inDeWeg(g, y, 1.3)) continue;
      if (r(5) < 0.26) { // scherm van één kleur, met dichte zijkanten
        const k = EFFEN[Math.floor(r(6) * EFFEN.length)], d = 0.9 + 0.4 * r(7), y1 = y - 0.55, x0 = 0.2, x1 = w - 0.2, k2: Kleur = [k[0] * 0.84, k[1] * 0.84, k[2] * 0.84]; b.verf(k, MAT.doek).vlak([x0, y1, d], [x1, y1, d], [x1, y, 0.06], [x0, y, 0.06]).verf(k2, MAT.doek).vlak([x0, y1 - 0.22, d], [x1, y1 - 0.22, d], [x1, y1, d], [x0, y1, d]).drie([x0, y1, 0.06], [x0, y1, d], [x0, y, 0.06]).drie([x1, y1, d], [x1, y1, 0.06], [x1, y, 0.06]);
      } else if (r(5) < 0.55) { // gestreepte luifel
        const k = DOEK[Math.floor(r(6) * DOEK.length)], n = Math.max(4, Math.round((w - 0.5) / 0.45)), diep = 1.05 + 0.4 * r(7), y1 = y - 0.42;
        for (let i = 0; i < n; i++) { const x0 = 0.25 + ((w - 0.5) * i) / n, x1 = 0.25 + ((w - 0.5) * (i + 1)) / n; b.verf(i % 2 ? WIT : k, MAT.doek).vlak([x0, y1, diep], [x1, y1, diep], [x1, y, 0.06], [x0, y, 0.06]).vlak([x0, y1 - 0.2, diep], [x1, y1 - 0.2, diep], [x1, y1, diep], [x0, y1, diep]); }
      } else if (r(5) < 0.85) { // uithangbord aan een smeedijzeren arm
        const x = w * (0.15 + 0.7 * r(8)), h = y + 0.55, k = DOEK[Math.floor(r(9) * DOEK.length)];
        b.verf([30, 30, 34], MAT.glans).staaf([x, h, 0.05], [x, h, 1.1], 0.022).staaf([x, h - 0.4, 0.05], [x, h, 0.6], 0.016);
        if (r(10) < 0.5) b.verf(k).blok(x - 0.03, h - 0.78, 0.35, x + 0.03, h - 0.1, 1.02).verf([236, 206, 120], MAT.glans).blok(x - 0.04, h - 0.6, 0.52, x + 0.04, h - 0.28, 0.85);
        else { b.verf(k); b.staaf([x - 0.035, h - 0.46, 0.7], [x + 0.035, h - 0.46, 0.7], 0.36, 14); b.verf([236, 206, 120], MAT.glans).staaf([x - 0.045, h - 0.46, 0.7], [x + 0.045, h - 0.46, 0.7], 0.2, 10); }
      }
      if (r(11) < 0.16) { const x = w / 2, h = y + 1.2; los.verf([220, 220, 220], MAT.glans).staaf([x, h, 0.05], [x, h + 1.1, 1.25], 0.025); const p = (s: number, d: number): [number, number, number] => [x + 0.02 + 0.06 * Math.sin(s * 5), h + 0.15 + 0.95 * s - d, 0.22 + 1.02 * s]; ([[200, 30, 44], [244, 240, 232], [40, 70, 140]] as Kleur[]).forEach((k, i) => { los.verf(k, MAT.doek); for (let j = 0; j < 4; j++) los.vlak(p(0.15 + j * 0.2, 0.36 * (i + 1)), p(0.35 + j * 0.2, 0.36 * (i + 1)), p(0.35 + j * 0.2, 0.36 * i), p(0.15 + j * 0.2, 0.36 * i)); }); }
    }
  }
  const STEEN: Kleur[] = [[172, 44, 40], [52, 86, 130], [212, 168, 74], [70, 108, 74], [120, 74, 48]], IJZER: Kleur = [24, 24, 26], stoep = new Set<number>();
  for (const g of gevels) { // jaartalankers, een hijsbalk, een gevelsteen en een hardstenen stoep met paaltjes: wat je aan bijna elke Goudse gevel ziet
    const { jaar } = panden[g.nr], vol = hoogte(g), goot = vol % 100, w = g.w, r = (k: number) => kans(g.nr, k); if (!g.straat || isIcoon(g.nr) || w < 3.2 || !langsRoute(g)) continue;
    plaats(g, b); plaats(g, los); b.nr = g.nr; const et = lagen(vol), eh = goot / et, uit = g.punt ? 0.075 : 0.012;
    if (g.punt && w <= 13 && g.piek - goot > 2.2 && jaar < 1935) {
      const cx = g.plek * w;
      if (jaar < 1790 && r(50) < 0.6) { b.verf(IJZER); [...String(jaar)].forEach((c, i) => tekst(b, c, w / 2 + (i - 1.5) * Math.min(1.15, w * 0.17) + (i < 2 ? -0.32 : 0.32), goot + 0.62, uit + 0.03, 0.62, 0.3, 0.075)); }
      if (jaar < 1900 && r(51) < 0.5) { const y = g.piek - 0.15; b.verf([92, 66, 46]).blok(cx - 0.09, y, 0, cx + 0.09, y + 0.2, 1.05, 'a').verf(IJZER, MAT.glans).staaf([cx, y, 0.9], [cx, y - 0.32, 0.9], 0.02).ring(cx, 0.9, 0.07, 0.07, y - 0.45, y - 0.32, 6); }
    }
    if (jaar < 1860 && et > 1.5 && w > 4 && r(52) < 0.34) { // gevelsteen tussen de verdiepingen
      const k = STEEN[Math.floor(r(53) * 5)], x = w * (0.3 + 0.4 * r(54)), y = eh - 0.04, s = Math.floor(r(55) * 4); b.verf([206, 194, 168], MAT.steen).blok(x - 0.44, y - 0.3, 0, x + 0.44, y + 0.3, uit + 0.05, 'a').verf(k).blok(x - 0.36, y - 0.22, 0, x + 0.36, y + 0.22, uit + 0.06, 'abolr').verf(s % 2 ? [240, 226, 190] : [232, 190, 92], MAT.glans); const z = uit + 0.08;
      if (s === 0) b.rondel(x, y, z, 0.15, 10); else if (s === 1) b.romp([[y - 0.18, 0.05, 0.02, z, x], [y - 0.05, 0.15, 0.03, z, x], [y + 0.08, 0.1, 0.03, z, x], [y + 0.18, 0.02, 0.01, z, x]], 6); else if (s === 2) b.drie([x - 0.24, y - 0.12, z], [x + 0.24, y - 0.12, z], [x, y + 0.17, z]); else b.staaf([x - 0.22, y - 0.1, z], [x + 0.22, y + 0.1, z], 0.03).staaf([x - 0.22, y + 0.1, z], [x + 0.22, y - 0.1, z], 0.03);
    }
    if (!winkels.has(g.nr) && !stoep.has(g.nr) && jaar < 1940 && r(56) < 0.5) { // de stoep hoort bij het huis: twee paaltjes en een stang aan de kant van de buren
      stoep.add(g.nr); const d = 0.62; b.verf([150, 150, 148], MAT.steen).blok(0.05, 0, 0, w - 0.05, 0.07, d, 'ao'); if (r(57) < 0.6) for (const x of [0.12, w - 0.12]) { b.verf([136, 138, 138], MAT.steen).ring(x, d - 0.1, 0.09, 0.075, 0.07, 0.72, 6).ring(x, d - 0.1, 0.1, 0.02, 0.72, 0.84, 6).verf(IJZER, MAT.glans).staaf([x, 0.6, 0], [x, 0.6, d - 0.1], 0.016, 4); }
      if (r(58) < 0.55) { const n = 1 + Math.floor(r(59) * 2); for (let i = 0; i < n; i++) { const x = r(60) < 0.5 ? 0.45 + i * 0.62 : w - 0.45 - i * 0.62, m = 0.17 + 0.05 * r(61 + i); b.verf(i % 2 ? [92, 98, 100] : [178, 96, 62]).ring(x, 0.3, m * 0.75, m, 0.07, 0.42, 8); const h = 0.5 + 0.55 * r(63 + i); los.plant([[x - 0.36, 0.38, 0.3], [x + 0.36, 0.38, 0.3], [x + 0.36, 0.38 + h, 0.32], [x - 0.36, 0.38 + h, 0.32]], 1, i > 0).plant([[x, 0.38, 0], [x, 0.38, 0.62], [x, 0.38 + h * 0.9, 0.62], [x, 0.38 + h * 0.9, 0]], r(65) < 0.5 ? 0 : 1); } }
    }
    if (r(66) < 0.16 && et > 1.5) { const x = r(67) < 0.5 ? 0.3 : w - 0.3, y = Math.min(2.7, eh * 0.86); b.verf(IJZER, MAT.glans).staaf([x, y + 0.25, 0], [x, y + 0.25, 0.4], 0.018).ring(x, 0.4, 0.1, 0.13, y - 0.12, y + 0.14, 4).ring(x, 0.4, 0.16, 0.02, y + 0.14, y + 0.27, 4).verf([255, 214, 140], MAT.lamp).ring(x, 0.4, 0.075, 0.095, y - 0.1, y + 0.13, 4, 0); } // gevellantaarn
  }
  for (const g of gevels) { // echte kapjes boven de ramen, en bloembakken op de vensterbank
    const s = panden[g.nr].stijl!, r = (k: number) => kans(g.nr, k), w = g.w; if (!g.straat || isIcoon(g.nr) || w < 3 || w > 20 || !langsRoute(g)) continue;
    plaats(g, b); plaats(g, los); b.nr = g.nr; const winkel = winkels.has(g.nr), bak = !winkel && r(90) < 0.2 || winkel && r(90) < 0.14, uit = g.punt ? 0.07 : 0; if (s.rand !== 4 && !bak) continue;
    const ra = g.raster ?? { van: 0, breed: w }; for (let i = winkel ? 1 : 0; i < ramen(s, w, hoogte(g), 0).et; i++) { const m = ramen(s, ra.breed, hoogte(g), i); m.x = m.x.map(x => x + ra.van).filter(x => x > m.b && x < w - m.b); if (s.rand === 4) { b.verf(WIT); for (const x of m.x) if (i || r(91) < 0.5) b.blok(x - m.b - 0.27, m.top + 0.2, uit, x + m.b + 0.27, m.top + 0.34, uit + 0.2, 'a'); }
      if (bak && i === 1) for (const x of m.x) los.plant([[x - m.b - 0.06, m.onder - 0.16, uit + 0.2], [x + m.b + 0.06, m.onder - 0.16, uit + 0.2], [x + m.b + 0.06, m.onder + 0.52, uit + 0.24], [x - m.b - 0.06, m.onder + 0.52, uit + 0.24]], 0, (x * 10) % 2 < 1); }
  }
  for (const g of gevels) { // klimop tegen een deel van de woonhuizen, aan één kant van de gevel
    const r = (k: number) => kans(g.nr, k), w = g.w; if (!g.straat || isIcoon(g.nr) || winkels.has(g.nr) || w < 3 || r(30) > 0.15) continue;
    const h = Math.min(panden[g.nr].goot * 0.9, 2.6 + 3.4 * r(31)), b2 = Math.min(w * 0.42, 1.3 + 1.2 * r(32)), x = r(33) < 0.5 ? -0.04 : w - b2 + 0.04; plaats(g, los); los.plant([[x, 0, 0.05], [x + b2, 0, 0.05], [x + b2, h, 0.09], [x, h, 0.09]], 2, r(34) < 0.5);
  }
  // verweerde muurreclames op grote zijmuren
  let beurt = 0;
  for (const g of blind) {
    plaats(g, los);
    const t = RECLAME[beurt++ % RECLAME.length], c = g.w / 2, h = Math.min(0.95, (g.w - 1.4) / 7.2), top = Math.min(g.links, g.rechts) - 1, vlak: Kleur = kans(g.nr, 71) < 0.5 ? [58, 84, 92] : [150, 60, 48], b2 = Math.min(g.w * 0.46, h * 3.9), y0 = top - t.length * h * 1.5 - 0.35;
    los.verf(vlak, MAT.pleister).vlak([c - b2, y0, 0.02], [c + b2, y0, 0.02], [c + b2, top, 0.02], [c - b2, top, 0.02]).verf([226, 208, 168], MAT.pleister); for (const [a, e] of [[y0 + 0.08, y0 + 0.14], [top - 0.14, top - 0.08]]) los.vlak([c - b2 + 0.08, a, 0.03], [c + b2 - 0.08, a, 0.03], [c + b2 - 0.08, e, 0.03], [c - b2 + 0.08, e, 0.03]);
    if (langsRoute(g, 120)) t.forEach((s, i) => tekst(los, s, c, top - 0.3 - (i + 1) * h * 1.45 + h * 0.35, 0.03, h, 0.26, 0.085));
  }
  // schoorstenen op de uiteinden van de nok, altijd achter de voorgevel: bij een plat dak ligt de nok soms precies op de rand
  b.zet(); const wanden = new Map<number, Gevel[]>(); for (const g of gevels) { const rij = wanden.get(g.nr); if (rij) rij.push(g); else wanden.set(g.nr, [g]); }
  for (let i = 0; i < nokken.length; i += 6) {
    const [x0, y0, x1, y1, z] = Array.from(nokken.subarray(i, i + 5), v => v / Q), nr = nokken[i + 5], l = Math.hypot(x1 - x0, y1 - y0), r = (k: number) => kans(nr, k), hoek = Math.atan2(y1 - y0, x1 - x0);
    b.nr = nr; if (panden[nr].jaar > 1965 || isIcoon(nr) || r(20) < 0.2) continue;
    for (const kant of l > 7 && r(21) < 0.6 ? [0, 1] : [r(22) < 0.5 ? 0 : 1]) {
      const s = kant ? l - 0.7 : 0.7, d = 0.36 + 0.14 * r(23 + kant), h = 0.95 + 0.5 * r(25 + kant), ly = d * 1.35, tx = (x1 - x0) / l, ty = (y1 - y0) / l; let x = x0 + tx * s, y = y0 + ty * s;
      for (const g of wanden.get(nr) ?? []) {
        const u = (x - g.x) * g.tx + (y - g.y) * g.ty, om = (d + 0.06) * Math.abs(tx * g.ty - ty * g.tx) + (ly + 0.06) * Math.abs(tx * g.tx + ty * g.ty), uit = (x - g.x) * g.ty - (y - g.y) * g.tx + om + 0.25; // hoe ver hij door deze muur steekt
        if (uit > 0 && uit < 1.6 && u > -0.4 && u < g.w + 0.4 && Math.max(g.links, g.rechts, g.piek) > z - 1) { x -= g.ty * uit; y += g.tx * uit; }
      }
      const dicht = nabij(x, y, 60);
      b.zet(x, z, -y, hoek).verf(r(27) < 0.7 ? [150, 78, 56] : [196, 176, 150], MAT.baksteen).blok(-d, -0.9, -ly, d, h, ly, 'o'); if (!dicht && !nabij(x, y, 110)) continue; // verderop is een schoorsteen alleen een blok
      b.verf([120, 108, 98], MAT.steen).blok(-d - 0.06, h, -ly - 0.06, d + 0.06, h + 0.1, ly + 0.06, 'o'); if (!dicht) continue; b.verf([186, 96, 62]); for (const o of [-0.45, 0.45]) b.ring(0, o * ly * 1.1, 0.13, 0.1, h + 0.1, h + 0.48, 6);
    }
  }
  return muren.bouw();
}
