import { Vector3 } from 'three';
import { route, routeLengte } from '../route';
import type { Omgeving } from '../sim/vlucht';
import { tuning } from '../tuning';

/** Hangt de slinger op. Waar een muur te dichtbij komt, trekt het lichtje naar het midden van de straat. */
export function hangLichtjes(om: Omgeving): Vector3[] {
  const L = tuning.lichtjes, uit: Vector3[] = [], weg = new Vector3(), opzij = new Vector3();
  for (let s = L.eerste; s < routeLengte; s += L.afstand) {
    const t = s / routeLengte, midden = route.getPointAt(t), raak = route.getTangentAt(t);
    opzij.set(-raak.z, 0, raak.x).normalize();
    const zij = L.opzij * Math.sin((s / L.golfOpzij + L.fase) * Math.PI * 2), op = L.omhoog * Math.sin((s / L.golfOmhoog) * Math.PI * 2);
    let p = midden;
    for (let k = 1; k > 0; k -= 0.2) {
      p = midden.clone().addScaledVector(opzij, zij * k); p.y = Math.max(1.6, p.y + op * k);
      if (om.afstand(p, weg) >= L.vrij) break;
      p = midden;
    }
    uit.push(p);
  }
  return uit;
}

/** Houdt bij welke lichtjes gepakt zijn. */
export class Teller {
  gepakt = 0;
  aan: boolean[];
  readonly lichtjes: Vector3[];
  constructor(lichtjes: Vector3[]) { this.lichtjes = lichtjes; this.aan = lichtjes.map(() => true); }
  /** Geeft het nummer van een net gepakt lichtje, of -1. */
  kijk(p: Vector3): number {
    const r = tuning.lichtjes.straal;
    for (let i = 0; i < this.lichtjes.length; i++) if (this.aan[i] && this.lichtjes[i].distanceToSquared(p) < r * r) { this.aan[i] = false; this.gepakt++; return i; }
    return -1;
  }
  opnieuw() { this.gepakt = 0; this.aan.fill(true); }
}
