// Het verkeer in Delft: auto's over de Sebastiaansbrug en langs de campus, en een paar die het plein bij het kantoor op en weer af rijden. De Kanaalweg is van de fietsers. Zuivere rekenkunde, los van three.js.
import { HALF, kans, maakWagen, op, rijTik, SOORT, TIK, zetRijder, type Rijder, type Wagen } from '../../stad/rijden';
import { BANEN, dichtst, KRUISEN, licht } from './kruisen';

/** Voorbij de rand van de kaart keren auto's en trams om; daar zie je ze niet. */
export const RAND = 446;
/** Hoeveel er rijden: [rondje, aantal]. */
const WIE: [number, number][] = [[0, 34], [1, 5]];

export class Verkeer {
  readonly wagens: Wagen[] = []; private readonly rijders: (Rijder & { lijn: number })[] = []; private klok = 0; private rest = 0; private laatst = 0;
  /** `staat` zijn de geparkeerde auto's. */
  constructor(staat: Wagen[]) {
    for (const [lijn, aantal] of WIE) { const b = BANEN[lijn], halte = KRUISEN.flatMap((k, kruis) => k.stop.filter(s => s[0] === lijn).map(([, x, y]) => ({ s: dichtst(b, x, y), kruis, fase: 0 })));
      for (let i = 0, n = 0; n < aantal && i < 300; i++) { const nr = 40 + lijn * 300 + i, s = (i * 0.61803 * b.lang) % b.lang, x = op(b, b.x, s), z = op(b, b.z, s); if (this.rijders.some(r => Math.hypot(op(r.b, r.b.x, r.s) - x, op(r.b, r.b.z, r.s) - z) < 17)) continue;
        const w = maakWagen(kans(nr, 3) < 0.14 ? SOORT.bestel : 0, nr, { lampen: true }); this.wagens.push(w); this.rijders.push({ w, b, lijn, s, v: 8, a: 0, half: HALF[w.soort], hard: 0.84 + 0.2 * kans(nr, 11), halte }); n++; } }
    this.wagens.push(...staat); for (let i = 0; i < 400; i++) this.tik(); this.zetNeer(0);
  }
  /** Van het plein af wacht je tot er op de hoofdweg niemand aankomt. */
  private vrij(kruis: number) { const b = BANEN[0]; return KRUISEN[kruis].voorrang!.every(([x, y]) => { const S = dichtst(b, x, y); return !this.rijders.some(o => { if (o.lijn) return false; const d = (((S - o.s) % b.lang) + b.lang) % b.lang; return d < 60 || d > b.lang - 10; }); }); }
  private tik() { this.klok += TIK; rijTik(this.rijders, h => (KRUISEN[h.kruis].voorrang ? { kleur: this.vrij(h.kruis) ? 2 : 0, rest: 9 } : licht(h.kruis, this.klok))); }
  private zetNeer(t: number) { for (const r of this.rijders) { zetRijder(r, t); if (Math.max(Math.abs(r.w.x), Math.abs(r.w.z)) > RAND) r.w.h = -60; } }
  /** Zet de klok op `tijd`. Loopt die terug of springt hij, dan gaat het verkeer gewoon door. */
  stap(tijd: number) { const dt = tijd - this.laatst; this.laatst = tijd; if (dt > 0 && dt < 60) { this.rest = Math.min(this.rest + dt, 0.3); while (this.rest >= TIK) { this.rest -= TIK; this.tik(); } } this.zetNeer(this.rest); }
  /** Zo laat is het voor de lichten en de trams. */
  get lichtklok() { return this.klok + this.rest; }
}
