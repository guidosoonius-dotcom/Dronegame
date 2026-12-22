// In welke straat vlieg je? Zuivere logica, zonder browser. De lijnen komen uit het NWB (tools/stad/straten.py).
import { Vector3 } from 'three';
import type { Omgeving } from '../sim/vlucht';
import data from './data/straten.json';

const BREED = 26; // zo ver van de lijn hoor je nog bij de straat; de Markt is het breedst
const HOOG = 20; // daarboven vlieg je over de stad, niet door de straat
const RAAK = 0.35; // zo lang moet je er zijn, dan telt een zijstraat die je kruist niet mee
const RUST = 2; // zo lang blijft een naam minstens staan
const WEER = 25; // pas na zoveel seconden noemt hij dezelfde straat opnieuw

interface Stuk { naam: string; x: number; z: number; dx: number; dz: number; l: number }
const stukken: Stuk[] = Object.entries(data as Record<string, number[][]>).flatMap(([naam, lijnen]) => lijnen.flatMap(p => {
  const uit: Stuk[] = []; for (let i = 0; i + 3 < p.length; i += 2) { const x = p[i] / 10, z = -p[i + 1] / 10, bx = p[i + 2] / 10 - x, bz = -p[i + 3] / 10 - z, l = Math.hypot(bx, bz); if (l > 0.05) uit.push({ naam, x, z, dx: bx / l, dz: bz / l, l }); } return uit;
}));

const plek = new Vector3(), naar = new Vector3();
/** De straat die het best past bij waar je bent en welke kant je op gaat. `plek` wordt het dichtstbijzijnde punt op de straat. */
function zoek(pos: Vector3, vel: Vector3, nu: string | null): string | null {
  const v = Math.hypot(vel.x, vel.z), mee = Math.min(1, v / 4) * 4; let best: string | null = null, prijs = 1e9;
  for (const s of stukken) {
    const rx = pos.x - s.x, rz = pos.z - s.z, t = Math.min(s.l, Math.max(0, rx * s.dx + rz * s.dz)), d = Math.hypot(rx - t * s.dx, rz - t * s.dz); if (d > BREED) continue;
    const p = d + (v > 0.1 ? mee * (1 - Math.abs(vel.x * s.dx + vel.z * s.dz) / v) : 0) - (s.naam === nu ? 1.5 : 0); if (p < prijs) { prijs = p; best = s.naam; plek.set(s.x + t * s.dx, pos.y, s.z + t * s.dz); }
  }
  return best;
}

/** Staat er geen huis tussen jou en de straat? Anders vlieg je in een tuin of hof erachter. */
function open(pos: Vector3, om: Omgeving) { const ver = naar.subVectors(plek, pos).length(); return ver < 1 || om.kijk(pos, naar.divideScalar(ver), ver) > ver - 0.1; }

export class Straatnaam {
  /** De straat waar je nu in vliegt. */
  naam: string | null = null;
  private wie: string | null = null; private sinds = 0; private klok = 0;
  private getoond: string | null = null; private op = -99; private hier = -99;

  /** Begint een nieuwe vlucht: ook de eerste straat wordt weer genoemd. */
  opnieuw() { this.naam = this.wie = this.getoond = null; this.sinds = 0; this.op = this.hier = -99; }

  /** Geeft een naam terug op het moment dat die in beeld mag komen, en anders niets. */
  stap(pos: Vector3, vel: Vector3, om: Omgeving, dt: number): string | null {
    this.klok += dt; const w = pos.y > HOOG ? null : zoek(pos, vel, this.naam); this.sinds = w === this.wie ? this.sinds + dt : 0; this.wie = w;
    if (!w) this.naam = null; else if (w !== this.naam && this.sinds >= RAAK && open(pos, om)) this.naam = w;
    if (!this.naam) return null;
    if (this.naam === this.getoond) { const lang = this.klok - this.hier > WEER; this.hier = this.klok; if (!lang) return null; } else if (this.klok - this.op < RUST) return null;
    this.getoond = this.naam; this.op = this.hier = this.klok; return this.naam;
  }
}
