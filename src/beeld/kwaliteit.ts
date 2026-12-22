// Kiest de scherpte die het toestel vol kan houden. Zuivere logica, los van three.js.
const DOEL = 1 / 60, TRAAG = 1.32, MIN = 0.75;

export class Kwaliteit {
  px: number;
  private som = 0; private n = 0; private wacht = 2; private voor = 0; private vast = false;
  private readonly max: number;
  constructor(max: number) { this.px = this.max = Math.min(max, 2); }

  /** Geef elke beeldtijd door. Geeft `true` als de scherpte is veranderd. */
  meet(dt: number): boolean {
    if (this.vast || dt > 0.25) return false;
    if (this.wacht > 0) { this.wacht -= dt; return false; }
    this.som += dt; this.n++;
    if (this.som < 1.5) return false;
    const gem = this.som / this.n; this.som = this.n = 0;
    if (this.voor && gem > this.voor * 0.93) { // minder scherp hielp niet: de rem zit ergens anders, bijvoorbeeld in de energiestand
      this.vast = true; this.px = this.max; return true;
    }
    if (gem < DOEL * TRAAG || this.px <= MIN) { this.voor = 0; return false; }
    this.voor = gem; this.px = Math.max(MIN, this.px * 0.8); this.wacht = 0.5;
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
