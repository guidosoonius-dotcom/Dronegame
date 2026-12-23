// Een race tegen echte mensen: waar de anderen vliegen, wie er voor ligt en de uitslag. Zuivere logica, zonder netwerk of scherm.
import { Vector3 } from 'three';
import type { Deelnemer } from '../online/kamer';
import { vooruit, type Omgeving } from '../sim/vlucht';
import { Opname, type Houding } from './opname';

const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), STAP = 7, VERST = 5000;
export interface Uitkomst extends Deelnemer { jij: boolean; poorten: number; laatste: number; eind: number | null; uit: boolean }

/** Een andere deelnemer. Zijn plekken komen met horten en stoten binnen; we tonen hem net zoveel later dat het vloeiend blijft. */
export class Ander {
  readonly wie: Deelnemer; readonly spoor = new Opname(); splits: number[] = []; eind: number | null = null; uit = false;
  private achter = 0.2; private nodig = 0.2; private toon = -1; private readonly h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };
  constructor(wie: Deelnemer) { this.wie = wie; }

  /** Zoveel seconden loopt het beeld van deze drone achter. */
  get vertraging() { return this.achter; }

  /** Een of meer plekken: tijd, x, y, z, neus, helling en klim. */
  plekken(d: ArrayLike<number>, nu: number) {
    const was = this.spoor.duur; let nieuw = false;
    for (let i = 0; i + STAP <= d.length; i += STAP) {
      const [t, x, y, z, yaw, rol, klim] = [d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6]]; if (![t, x, y, z, yaw, rol, klim].every(Number.isFinite) || Math.abs(x) > VERST || Math.abs(y) > VERST || Math.abs(z) > VERST || t < 0 || t > nu + 2) continue;
      if (this.spoor.aantal && t <= this.spoor.duur) continue; this.h.pos.set(x, y, z); this.h.yaw = yaw; this.h.rol = klem(rol, -2, 2); this.h.klim = klem(klim, -2, 2); this.spoor.voeg(this.h, t); nieuw = true;
    }
    if (nieuw && was > 0) this.nodig = klem(Math.max(nu - was + 0.03, this.nodig - 0.02), 0.08, 1.6); // het gat tussen de vorige en deze plek moet er nog tussen passen
  }

  /** Waar hij nu te zien is, of null als er nog niets bekend is. `dt` sinds de vorige keer. */
  op(nu: number, dt: number, uit: Houding): Houding | null {
    if (!this.spoor.aantal) return null; const v = this.nodig - this.achter; this.achter += klem(v, -0.15 * dt, 0.8 * dt); this.toon = klem(nu - this.achter, this.toon, this.spoor.duur); return this.spoor.op(this.toon, uit);
  }
}

export class Samenrace {
  readonly ik: Deelnemer; readonly anderen = new Map<string, Ander>(); readonly splits: number[] = []; eind: number | null = null; uit = false;
  constructor(wie: Deelnemer[], ik: string) { this.ik = wie.find(w => w.id === ik)!; for (const w of wie) if (w.id !== ik) this.anderen.set(w.id, new Ander(w)); }

  /** Je vloog door poort `bij`, of sneed er een paar af. Geeft terug of er iets veranderde. */
  poort(bij: number, tijd: number) { const was = this.splits.length; while (this.splits.length < bij) this.splits.push(tijd); return this.splits.length > was; }
  hoor(van: string, splits: number[], eind: number | null, uit: boolean) { const a = this.anderen.get(van); if (!a) return; if (splits.length >= a.splits.length) a.splits = splits; if (eind !== null && eind > 0) a.eind = eind; a.uit = uit && a.eind === null; }

  /** De stand: wie binnen is op tijd, dan wie vliegt op de laatste poort, en wie stopte achteraan. */
  get stand(): Uitkomst[] {
    const r = (w: Deelnemer, jij: boolean, s: number[], eind: number | null, uit: boolean): Uitkomst => ({ ...w, jij, poorten: s.length, laatste: s.at(-1) ?? 0, eind, uit }), rang = (u: Uitkomst) => (u.eind !== null ? 0 : u.uit ? 2 : 1);
    return [r(this.ik, true, this.splits, this.eind, this.uit), ...[...this.anderen.values()].map(a => r(a.wie, false, a.splits, a.eind, a.uit))].sort((a, b) => rang(a) - rang(b) || (a.eind !== null ? a.eind - b.eind! : b.poorten - a.poorten || a.laatste - b.laatste) || (a.id < b.id ? -1 : 1));
  }
  get plaats() { return this.stand.findIndex(u => u.jij) + 1; }
  get klaar() { return this.stand.every(u => u.eind !== null || u.uit); }

  /** Bij je laatste poort: hoeveel je achter de dichtste voorligger zit, of voor op wie daar ook al was. Null als je er als eerste bent. */
  verschil(): { naam: string; sec: number } | null {
    const i = this.splits.length - 1, ik = this.splits[i]; if (i < 0) return null;
    const d = [...this.anderen.values()].filter(a => a.splits[i] !== undefined).map(a => ({ naam: a.wie.naam, sec: ik - a.splits[i] })).sort((a, b) => a.sec - b.sec);
    return d.find(x => x.sec >= 0) ?? d.at(-1) ?? null;
  }
}

/** Je plek op de start: naast en boven elkaar, zodat niemand een voorsprong heeft. */
export function startplek(i: number, n: number, start: { pos: Vector3; yaw: number }, om: Omgeving): Vector3 {
  const rij = Math.min(4, Math.max(1, n)), breed = i < 4 ? rij : Math.max(1, n - 4), kolom = (i % 4) - (breed - 1) / 2, zij = vooruit(start.yaw - Math.PI / 2, new Vector3()).setY(0).normalize(), p = new Vector3(), weg = new Vector3();
  for (let k = 1; k > 0.1; k -= 0.15) { p.copy(start.pos).addScaledVector(zij, kolom * 0.8 * k).setY(start.pos.y + Math.floor(i / 4) * 0.65 * k); if (om.afstand(p, weg) > 0.55) return p; } return start.pos.clone();
}
