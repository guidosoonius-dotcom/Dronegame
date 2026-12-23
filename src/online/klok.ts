// Een klok die nooit terugloopt en ook blijft kloppen als het toestel even heeft geslapen.
let basis = Date.now() - performance.now();
export function nu() { const p = basis + performance.now(), d = Date.now(); if (Math.abs(d - p) > 1500) basis += d - p; return basis + performance.now(); }

/** Het verschil met de klok van een ander toestel. De snelste heen-en-weer is de eerlijkste meting. */
export class Verschil {
  private metingen: { rtt: number; v: number }[] = []; private grof = -Infinity;
  /** `t0` verstuurd, `t1` ontvangen (eigen klok), `daar` de klok van de ander halverwege. */
  meet(t0: number, daar: number, t1: number) { this.metingen.push({ rtt: t1 - t0, v: daar - (t0 + t1) / 2 }); if (this.metingen.length > 12) this.metingen.shift(); }
  /** Een los bericht met de klok van de ander erin: grover, maar beter dan niets. */
  hoor(daar: number, hier: number) { this.grof = Math.max(this.grof, daar - hier); }
  get aantal() { return this.metingen.length; }
  get ms() { return this.metingen.length ? this.metingen.reduce((a, b) => (b.rtt < a.rtt ? b : a)).v : Number.isFinite(this.grof) ? this.grof : 0; }
}
