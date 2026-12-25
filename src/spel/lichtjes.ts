import { Vector3 } from 'three';
import type { Baan } from '../baan';
import { BANEN } from '../route';
import type { Omgeving } from '../sim/vlucht';
import { tuning } from '../tuning';

/** Hangt de slinger op. Een lichtje dat te dicht bij een muur hangt, schuift daar stap voor stap vandaan. */
export function hangLichtjes(om: Omgeving, baan: Baan = BANEN[0]): Vector3[] {
  const L = tuning.lichtjes, uit: Vector3[] = [], weg = new Vector3(), opzij = new Vector3();
  for (let s = L.eerste; s < baan.lengte; s += baan.tussen) {
    const t = s / baan.lengte, midden = baan.lijn.getPointAt(t), raak = baan.lijn.getTangentAt(t);
    opzij.set(-raak.z, 0, raak.x).normalize();
    if (baan.strak) { uit.push(midden); continue; } // in de stegen hangt elk lichtje precies in het midden
    const zij = L.opzij * Math.sin((s / L.golfOpzij + L.fase) * Math.PI * 2), op = L.omhoog * Math.sin((s / L.golfOmhoog) * Math.PI * 2);
    const p = midden.clone().addScaledVector(opzij, zij); p.y += op;
    for (let k = 0; k < 16; k++) {
      const krap = L.vrij - om.afstand(p, weg);
      if (krap <= 0) break;
      p.addScaledVector(weg, krap * 0.6);
    }
    p.y = Math.max(1.6, p.y);
    uit.push(p);
  }
  if (baan.strak) return uit;
  // Een klim begint op tijd: van achter naar voren mag het hoogteverschil per lichtje niet te groot zijn.
  for (let i = uit.length - 1; i > 0; i--) uit[i - 1].y = Math.max(uit[i - 1].y, uit[i].y - baan.klim);
  // Spelers vliegen recht van lichtje naar lichtje, dus ook die lijn moet vrij van gevels lopen.
  const q = new Vector3();
  for (let ronde = 0; ronde < 12; ronde++) for (let i = 1; i < uit.length; i++) for (let s = 0.25; s < 1; s += 0.25) {
    const krap = L.lijnVrij - om.afstand(q.lerpVectors(uit[i - 1], uit[i], s), weg);
    if (krap > 0) { uit[i - 1].addScaledVector(weg, krap * 0.5 * (1 - s)); uit[i].addScaledVector(weg, krap * 0.5 * s); }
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
