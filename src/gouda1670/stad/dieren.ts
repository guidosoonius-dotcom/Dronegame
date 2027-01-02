// De dieren van 1670: dezelfde als in 1450, plus het paard dat de trekschuit naar Amsterdam trekt en de koeien op de koemarkt en in de wei.
import type { Groep } from '../../stad/aankleding';
import type { Wie } from '../../stad/dieren';
import { groep } from '../../stad/leven';
import type { Kist } from '../../stad/modellen';
import type { Ding } from '../../stad/straat';
import { Dieren as Vroeger, LOOPT, paarden } from '../../gouda1450/stad/dieren';
import { KOEIEN } from './dierplan';
import { jaagpaard } from './schepen';
import { koe } from './vee';

export class Dieren extends Vroeger {
  private readonly jager: Groep;
  constructor(k: Kist, dingen: Ding[] = []) {
    super(k, dingen); const [x, y, a] = jaagpaard(0); this.jager = paarden(k, [{ x, y, w: a + Math.PI / 2, tint: [206, 196, 180], maat: 1.04 + LOOPT }]); this.groepen.push(this.jager);
    for (const bont of [true, false]) for (const graast of [true, false]) { const l = KOEIEN.filter(q => q[3] === bont && q[4] === graast); if (l.length) this.groepen.push(groep(koe(bont, graast), l.map(([x, y, a], i) => ({ x, y, w: a + Math.PI / 2, tint: [255, 250 - 14 * (i % 3), 244 - 18 * (i % 3)], maat: 0.96 + 0.035 * (i % 3) })), { ver: 130, zacht: 16 })); }
  }
  override stap(tijd: number, wie: Wie): number { const [x, y, a] = jaagpaard(tijd); this.jager.plek.set([x, 0.02, -y, a + Math.PI / 2]); return super.stap(tijd, wie); }
}
