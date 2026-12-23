// Kiest de scherpte die het toestel vol kan houden. Zuivere logica, los van three.js.
const DOEL = 1 / 60, TRAAG = 1.32, MATIG = 1.11; // onder de 45 beelden grijpt hij meteen in, onder de 54 als het aanhoudt
export interface Trap { px: number; mooi: boolean; rijk: boolean } // mooi: met nagloed, zonnestralen en gladde randen. rijk: ook met de echte spiegel in de gracht en schaduw in de hoeken

/** Van mooi naar vlot. Eerst een tikje minder scherp, dan zonder spiegel en hoekschaduw, en pas daarna zonder nabewerking. */
export const trappen = (max: number): Trap[] => {
  const top = Math.min(max, 2), t: [number, boolean, boolean][] = [[1, true, true], [0.8, true, true], [0.8, true, false], [0.64, true, false], [0.8, false, false], [0.55, false, false]];
  return t.map(([deel, mooi, rijk]) => ({ px: Math.max(0.7, top * deel), mooi, rijk }));
};

export class Kwaliteit {
  private i = 0; private som = 0; private n = 0; private piek = [0, 0]; private twijfel = false; private wacht = 2; private voor = 0; private winst = 1; private eind = 0;
  private readonly t: Trap[];
  constructor(max: number) { this.t = trappen(max); this.eind = this.t.length - 1; }
  get trap(): Trap { return this.t[this.i]; }
  get px() { return this.trap.px; }
  /** De speler kiest `mooi` (altijd met alle effecten, hooguit iets minder scherp), `vlot` (altijd het lichtste beeld), of `auto`. */
  kies(k: 'auto' | 'mooi' | 'vlot') { const n = this.t.length - 1; this.eind = k === 'mooi' ? 1 : n; this.i = k === 'vlot' ? n : 0; this.voor = 0; this.winst = 1; this.leeg(); this.twijfel = false; this.wacht = 2; }
  private leeg() { this.som = this.n = 0; this.piek = [0, 0]; }

  /** Geef elke beeldtijd door. Geeft `true` als de trap is veranderd. */
  meet(dt: number): boolean {
    if (this.i > this.eind || (this.i === this.eind && !this.voor) || dt > 0.25) return false;
    if (this.wacht > 0) { this.wacht -= dt; return false; }
    this.som += dt; this.n++; if (dt > this.piek[0]) this.piek = [dt, this.piek[0]]; else if (dt > this.piek[1]) this.piek[1] = dt;
    if (this.som < 1.5) return false;
    const gem = (this.som - this.piek[0] - this.piek[1]) / Math.max(1, this.n - 2), traag = gem >= DOEL * MATIG, eind = this.i >= this.eind; this.leeg(); // twee losse haperingen tellen niet mee: dat is laden, geen traagheid
    if (traag && gem < DOEL * TRAAG && !this.twijfel) { this.twijfel = true; return false; } this.twijfel = false; // een tikje te traag: kijk eerst nog een keer
    if (this.voor) this.winst *= gem / this.voor; const hielp = !this.voor || this.winst < 0.93; this.voor = 0;
    if (traag && !hielp && (eind || Math.abs(gem * 30 - 1) < 0.05)) { // precies dertig beelden, hoe scherp ook: dat is de energiestand. Of alles is geprobeerd en niets hielp. Dan mag het net zo goed mooi zijn
      this.eind = -1; this.i = 0; return true;
    }
    if (!traag || eind) return false;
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
