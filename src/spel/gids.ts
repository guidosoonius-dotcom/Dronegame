// De gids weet waar je op de route bent, waar je heen moet en of je verdwaald bent. Zuivere logica, zonder browser.
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import type { Houding, Opname } from './opname';
import type { Baan } from '../baan';
import { BANEN } from '../route';
import { tuning } from '../tuning';
import type { Hef } from './verloop';

export interface Halte { naam: string; s: number }
const STAP = 1; // één punt per meter

/** De lijn van lichtje naar lichtje en dan weer terug naar de start. Waar de lichtjes dicht op elkaar hangen zitten haarspeldbochten; daar volgt het spoor de lijn zelf. */
export function rondeLijn(lichtjes: Vector3[], baan: Baan = BANEN[0]): Gids {
  const heen = baan.tussen < tuning.lichtjes.afstand ? Array.from({ length: Math.floor(baan.lengte / 3) }, (_, i) => baan.lijn.getPointAt((i * 3 + 3) / baan.lengte)) : [baan.lijn.getPointAt(8 / baan.lengte).add(new Vector3(0, baan.til, 0)), ...lichtjes], g = new Gids([baan.start.pos, ...heen, ...baan.terug], true);
  g.haltes = baan.haltes.map(h => ({ naam: h.naam, s: g.dichtstOver(h.x, h.z) })); const thuis = g.haltes.at(-1)!; thuis.s = g.lengte; g.haltes.sort((a, b) => a.s - b.s); // de laatste halte is altijd je piloot
  return g;
}

/** De lijn van een eigen vlucht, voor de race. */
export function vluchtLijn(o: Opname): Gids {
  const h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }, p: Vector3[] = [];
  for (let t = 0; t <= o.duur; t += 0.05) { o.op(t, h); if (!p.length || p[p.length - 1].distanceTo(h.pos) > 3) p.push(h.pos.clone()); }
  return new Gids(p, false);
}

export class Gids {
  readonly lengte: number; readonly rond: boolean; haltes: Halte[] = [];
  /** Hoe ver je op de lijn bent, en hoe ver ernaast. */
  s = 0; naast = 0;
  /** Zo vaak ben je de start weer voorbij gekomen. */
  ronden = 0;
  private readonly p: Vector3[] = [];
  /** Hier loopt de lijn nu hoger, omdat je er niet onderdoor kunt. */
  hef: Hef | null = null;

  constructor(punten: Vector3[], rond: boolean) {
    this.rond = rond; const lijn = new CatmullRomCurve3(punten, rond, 'centripetal'); lijn.arcLengthDivisions = punten.length * 24;
    const n = Math.max(2, Math.round(lijn.getLength() / STAP)); for (let i = 0; i <= n; i++) this.p.push(lijn.getPointAt(i / n)); this.lengte = n * STAP;
  }

  /** Brengt een afstand terug naar de lijn: rond loopt door, een open lijn stopt aan het eind. */
  private eerlijk(s: number) { return this.rond ? ((s % this.lengte) + this.lengte) % this.lengte : Math.min(this.lengte, Math.max(0, s)); }
  op(s: number, uit: Vector3): Vector3 {
    const e = this.eerlijk(s) / STAP, i = Math.min(this.p.length - 2, Math.floor(e)), h = this.hef; uit.lerpVectors(this.p[i], this.p[i + 1], e - i);
    if (h && uit.y < h.h && e > h.van && e < h.tot) uit.y += (h.h - uit.y) * h.deel * MathUtils.smoothstep(e, h.van, h.van + 20) * (1 - MathUtils.smoothstep(e, h.tot - 20, h.tot)); return uit;
  }
  dichtstOver(x: number, z: number): number { let best = 0, d = 1e9; this.p.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; best = i; } }); return best * STAP; }
  opnieuw(s = 0) { this.s = s; this.naast = this.ronden = 0; }

  /** Volgt de speler. Eerst dicht bij waar hij was; pas wie echt weg is, mag ergens anders weer aanhaken. */
  volg(pos: Vector3) {
    const zoek = (van: number, tot: number, straf: number) => { let b = this.s, d = 1e9; for (let s = van; s <= tot; s += STAP) { if (!this.rond && (s < 0 || s > this.lengte)) continue; const w = this.op(s, punt).distanceTo(pos), k = w + Math.abs(s - this.s) * straf; if (k < d) { d = k; b = s; this.naast = w; } } return b; };
    let b = zoek(this.s - 25, this.s + 40, 0.05);
    if (this.naast > 22) b = zoek(this.s - this.lengte / 2, this.s + this.lengte / 2, 0.04);
    if (this.rond) this.ronden += Math.floor(b / this.lengte); this.s = this.eerlijk(b);
  }

  /** De eerstvolgende plek op de route, met de afstand langs de lijn. */
  get volgende(): { naam: string; ver: number } | null {
    if (!this.haltes.length) return null; const h = this.haltes.find(x => x.s > this.s + 4) ?? this.haltes[0];
    return { naam: h.naam, ver: h.s > this.s + 4 ? h.s - this.s : h.s + this.lengte - this.s };
  }
}
const punt = new Vector3();

export interface Wijzer { hoek: number; ver: number }
/**
 * De pijl aan de rand van het beeld: alleen voor wie de route kwijt is. `doel` is een punt verderop op de lijn, in
 * camerarichtingen (x rechts, y boven, z naar je toe). `naast` is hoe ver je van de lijn bent.
 */
export function wijs(doel: Vector3, naast: number, was: boolean): Wijzer | null {
  const zij = Math.atan2(Math.abs(doel.x), -doel.z), ruim = was ? 0.8 : 1; // eenmaal in beeld blijft hij iets langer staan, anders knippert hij
  const op = Math.atan2(doel.y, Math.hypot(doel.x, doel.z)); if (zij < 0.72 * ruim && Math.abs(op) < 0.6 * ruim && naast < 15 * ruim) return null;
  return { hoek: doel.z > 0 && Math.abs(doel.y) < Math.abs(doel.x) * 4 ? (doel.x < 0 ? Math.PI : 0) : Math.atan2(doel.y, doel.x), ver: naast };
}
