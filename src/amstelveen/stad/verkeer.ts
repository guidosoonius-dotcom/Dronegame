// Het verkeer: de A9 rijdt door, in de straten houdt iedereen afstand, remt voor de bocht en stopt voor rood. Zuivere rekenkunde, los van three.js.
import verkeer from './data/verkeer.json';
import { HALF, kans, maakBaan, maakWagen, op, rijTik, SOORT, TIK, zet, zetRijder, type Baan, type Rijder as Basis, type Wagen } from '../../stad/rijden';
import { licht, richting, STOPPEN } from './kruisen';

export { HALF, LAKKEN, maakWagen, SOORT, type Lak, type Wagen } from '../../stad/rijden';

interface Rijder extends Basis { lijn: number; ophang?: Wagen }
const KINGPIN = 1.75, OPLEGGERAS = 7.7; // de oplegger hangt anderhalve meter achter het midden van de trekker en rijdt op zijn drie achterassen

/** Hoeveel er in de straten bij komen, bovenop wie in verkeer.json staat: [rondje, opzij, hoeveel]. Zo staat er bij elk rood licht wel een rijtje. */
const ERBIJ: [number, number, number][] = [[1, 0, 32], [2, 0, 10], [4, 0, 34]];

export class Verkeer {
  readonly wagens: Wagen[] = [];
  private readonly snel: Rijder[] = []; private readonly stad: Rijder[] = [];
  private klok = 0; private rest = 0; private laatst = 0;

  /** `hoogte` geeft de hoogte van de weg; `staat` zijn de geparkeerde auto's. */
  constructor(hoogte: (x: number, y: number) => number, staat: Wagen[]) {
    const banen = new Map<string, Baan>(), baan = (l: number, zij: number) => { const k = `${l},${zij}`; let b = banen.get(k); if (!b) banen.set(k, (b = maakBaan(verkeer.lijnen[l], zij / 10, l ? 20 : 4, l ? () => 0.03 : (x, y) => hoogte(x, y) + 0.05))); return b; };
    (verkeer.wie as number[][]).forEach(([l, zij, start, soort], n) => {
      const w = maakWagen([0, SOORT.bestel, SOORT.trekker, SOORT.lijnbus][soort], n, { lampen: true }), b = baan(l, zij), r: Rijder = { w, b, lijn: l, s: start, v: l ? 8 : [29, 25.5, 22][zij < 0 ? 2 : zij > 0 ? 0 : 1], a: 0, half: HALF[w.soort], hard: 0.9 + 0.2 * kans(n, 11), halte: l ? this.haltes(b) : [] };
      if (l) while (this.bezet(b, r.s)) r.s += 12;
      if (l === 2 && !this.wagens.some(q => q.zwaai)) { Object.assign(w, maakWagen(SOORT.ambulance, n, { lampen: true, zwaai: true })); r.half = HALF[w.soort]; r.hard = 1.12; }
      if (soort === 3 && !this.wagens.some(q => q.soort === SOORT.lijnbus)) w.plaat = 4; // één bus rijdt lijn 87
      this.wagens.push(w); if (soort === 2) { r.ophang = maakWagen(SOORT.oplegger, n + 7, { lampen: true }); this.wagens.push(r.ophang); } (l ? this.stad : this.snel).push(r);
    });
    ERBIJ.forEach(([l, zij, aantal], k) => { const b = baan(l, zij); for (let i = 0, n = 0; n < aantal && i < 400; i++) { // op een plek waar niemand in de buurt rijdt
      const nr = 900 + k * 100 + n, s = (i * 0.61803 * b.lang) % b.lang; if (this.bezet(b, s)) continue;
      const w = maakWagen(kans(nr, 3) < 0.12 ? SOORT.bestel : 0, nr, { lampen: true }); this.wagens.push(w); this.stad.push({ w, b, lijn: l, s, v: 8, a: 0, half: HALF[w.soort], hard: 0.88 + 0.2 * kans(nr, 11), halte: this.haltes(b) }); n++; } });
    this.wagens.push(...staat); for (let i = 0; i < 500; i++) this.tik(); this.zetNeer(0);
  }

  /** Rijdt er op die plek al iemand? */
  private bezet(b: Baan, s: number) { const x = op(b, b.x, s), z = op(b, b.z, s); return this.stad.some(r => Math.hypot(op(r.b, r.b.x, r.s) - x, op(r.b, r.b.z, r.s) - z) < 17); }
  /** Waar op dit rondje een stopstreep ligt voor wie die kant op rijdt. */
  private haltes(b: Baan) {
    const uit: Rijder['halte'] = []; for (const q of STOPPEN) { const [rx, ry] = richting(q), [ax, ay] = q.a, [bx, by] = q.b, l = Math.hypot(bx - ax, by - ay);
      for (let i = 0; i < b.n; i++) { const j = (i + 1) % b.n, d0 = (b.x[i] - ax) * rx + (-b.z[i] - ay) * ry, d1 = (b.x[j] - ax) * rx + (-b.z[j] - ay) * ry; if (d0 > 0 || d1 <= 0) continue; const u = ((b.x[i] - ax) * (bx - ax) + (-b.z[i] - ay) * (by - ay)) / l; if (u > -1.5 && u < l + 1.5) uit.push({ s: (i + -d0 / (d1 - d0)) * b.stap, kruis: q.kruis, fase: q.fase }); } } return uit.sort((p, q) => p.s - q.s);
  }

  /** Eén tel van een twintigste seconde voor iedereen in de straten. */
  private tik() {
    this.klok += TIK; rijTik(this.stad, h => licht(h.kruis, h.fase, this.klok));
  }

  /** Zet iedereen op zijn plek, `t` seconden na de laatste tel. */
  private zetNeer(t: number) {
    for (const r of this.stad) zetRijder(r, t);
    for (const r of this.snel) { const s = r.s + r.v * (this.laatst % (r.b.lang / r.v)); zet(r.w, r.b, s); r.w.weg = s; r.w.vaart = r.v; const o = r.ophang; if (!o) continue;
      const sn = Math.sin(r.w.w), cs = Math.cos(r.w.w), kx = r.w.x - sn * KINGPIN, kz = r.w.z - cs * KINGPIN, ax = op(r.b, r.b.x, s - KINGPIN - OPLEGGERAS), az = op(r.b, r.b.z, s - KINGPIN - OPLEGGERAS), ah = op(r.b, r.b.h, s - KINGPIN - OPLEGGERAS); o.w = Math.atan2(kx - ax, kz - az); o.x = kx - Math.sin(o.w) * 5.15; o.z = kz - Math.cos(o.w) * 5.15; o.helling = Math.atan2(r.w.h - ah, OPLEGGERAS); o.h = r.w.h + (ah - r.w.h) * (5.15 / OPLEGGERAS); o.weg = s; o.vaart = r.v; }
  }

  /** Zet de klok op `tijd`. Loopt die terug of springt hij, dan gaat het verkeer gewoon door. */
  stap(tijd: number) { const dt = tijd - this.laatst; this.laatst = tijd; if (dt > 0 && dt < 60) { this.rest = Math.min(this.rest + dt, 0.3); while (this.rest >= TIK) { this.rest -= TIK; this.tik(); } } this.zetNeer(this.rest); }
  /** Zo laat is het voor de lichten. */
  get lichtklok() { return this.klok; }
}
