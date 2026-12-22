// Kiest de scherpte die het toestel vol kan houden. Zuivere logica, los van three.js.
const DOEL = 1 / 60, TRAAG = 1.32;
export interface Trap { px: number; mooi: boolean } // mooi: met nagloed, zonnestralen en gladde randen

/** Van mooi naar vlot. Eerst minder scherp, dan pas zonder nabewerking. */
export const trappen = (max: number): Trap[] => {
  const top = Math.min(max, 2), t: Trap[] = [[top, true], [top * 0.8, true], [top * 0.64, true], [top * 0.8, false], [top * 0.55, false]].map(([px, mooi]) => ({ px: Math.max(0.7, px as number), mooi: mooi as boolean }));
  return t;
};

export class Kwaliteit {
  private i = 0; private som = 0; private n = 0; private wacht = 2; private voor = 0; private vast = false;
  private readonly t: Trap[];
  constructor(max: number) { this.t = trappen(max); }
  get trap(): Trap { return this.t[this.i]; }
  get px() { return this.trap.px; }
  /** Vaste keuze van de speler, of `auto`. */
  kies(k: 'auto' | 'mooi' | 'vlot') { this.vast = k !== 'auto'; this.i = k === 'vlot' ? this.t.length - 1 : 0; this.voor = 0; this.som = this.n = 0; this.wacht = 2; }

  /** Geef elke beeldtijd door. Geeft `true` als de scherpte is veranderd. */
  meet(dt: number): boolean {
    if (this.vast || dt > 0.25) return false;
    if (this.wacht > 0) { this.wacht -= dt; return false; }
    this.som += dt; this.n++;
    if (this.som < 1.5) return false;
    const gem = this.som / this.n; this.som = this.n = 0;
    if (this.voor && gem > this.voor * 0.93) { // minder scherp hielp niet: de rem zit ergens anders, bijvoorbeeld in de energiestand
      this.vast = true; this.i = 0; return true;
    }
    if (gem < DOEL * TRAAG || this.i >= this.t.length - 1) { this.voor = 0; return false; }
    this.voor = gem; this.i++; this.wacht = 0.7;
    return true;
  }
}

/** Beeldsnelheid en haperingen over een vlucht. */
export class Beeldtijden {
  private readonly t: number[] = [];
  voeg(dt: number) { if (dt > 0 && dt < 1) { this.t.push(dt); if (this.t.length > 7200) this.t.shift(); } }
  leeg() { this.t.length = 0; }
  get uitslag() {
    if (!this.t.length) return { fps: 0, traagste: 0 };
    const s = [...this.t].sort((a, b) => b - a), som = s.reduce((a, b) => a + b, 0), k = Math.max(1, Math.ceil(s.length / 100));
    return { fps: s.length / som, traagste: k / s.slice(0, k).reduce((a, b) => a + b, 0) }; // traagste = beeldsnelheid in de traagste 1 procent
  }
}
