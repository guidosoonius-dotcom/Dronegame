// Waar water ligt, in grove vakken, en wat je daarin terug kunt zien. Zuivere rekenkunde, los van three.js.
const RUIM = 8; // zoveel meter schuiven de rimpels een spiegelbeeld hooguit opzij

export class Waterkaart {
  private readonly tel: Uint32Array; private readonly n: number; private readonly vak: number; private readonly x: number; private readonly y: number;

  /** Een vierkant van n bij n vakken met de linksonderhoek op (x, y), in meters oost en noord. */
  constructor(n: number, vak: number, x: number, y: number, nat: (kolom: number, rij: number) => boolean) {
    this.n = n; this.vak = vak; this.x = x; this.y = y; this.tel = new Uint32Array((n + 1) * (n + 1)); this.hertel(nat);
  }

  /** Telt opnieuw welke vakken meedoen: per hoekpunt het aantal natte vakken linksonder. Met vier getallen weet je dan of er in een rechthoek water ligt. */
  hertel(nat: (kolom: number, rij: number) => boolean) { const { n, tel: t } = this; for (let j = 1; j <= n; j++) for (let i = 1, som = 0; i <= n; i++) { if (nat(i - 1, j - 1)) som++; t[j * (n + 1) + i] = t[(j - 1) * (n + 1) + i] + som; } }

  private nat(x0: number, z0: number, x1: number, z1: number) {
    const t = this.tel, m = this.n - 1, q = m + 2, s = 1 / this.vak; let a = ((x0 - RUIM - this.x) * s) | 0, b = ((x1 + RUIM - this.x) * s) | 0, c = ((-z1 - RUIM - this.y) * s) | 0, d = ((-z0 + RUIM - this.y) * s) | 0; // dit draait honderden keren per beeld, dus zonder hulpfuncties
    a = a < 0 ? 0 : a > m ? m : a; b = (b < 0 ? 0 : b > m ? m : b) + 1; c = (c < 0 ? 0 : c > m ? m : c) * q; d = ((d < 0 ? 0 : d > m ? m : d) + 1) * q; return t[d + b] - t[c + b] - t[d + a] + t[c + a] > 0;
  }

  /** Of iets met deze omtrek en deze top in het water te zien kan zijn, gezien vanaf (ox, oz). Hoogtes zijn boven het water. Een punt vlak boven het water spiegelt aan zijn voet, en hoe hoger het zit, hoe dichter bij jou: het hele ding ligt dus op een strook, en alleen als daar water is telt het. Bij twijfel ja. */
  raakt(ox: number, oog: number, oz: number, x0: number, z0: number, x1: number, z1: number, top: number): boolean {
    const H = Math.max(oog, 0.1), t0 = H / (H + Math.max(top, 0)), n = Math.ceil(((1 - t0) * Math.hypot((x0 + x1) / 2 - ox, (z0 + z1) / 2 - oz)) / (2 * RUIM + Math.min(x1 - x0, z1 - z0) * t0));
    for (let i = 0; i <= n; i++) { const t = 1 - (n ? ((1 - t0) * i) / n : 0); if (this.nat(ox + (x0 - ox) * t, oz + (z0 - oz) * t, ox + (x1 - ox) * t, oz + (z1 - oz) * t)) return true; } return false;
  }
}
