// De race: je eigen take als parcours. Elke 40 meter een poort, zo breed als de ruimte die je toen had.
import { Vector3 } from 'three';
import type { Baan } from '../route';
import { vooruit, type Omgeving, type Toestand } from '../sim/vlucht';
import { tuning } from '../tuning';
import type { Gids } from './gids';
import { Opname, type Houding } from './opname';

const R = tuning.race, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export interface Poort { pos: Vector3; yaw: number; straal: number; tijd: number } // tijd: wanneer je er in je take doorheen vloog
export interface Tegenstander { naam: string; deel: number; tijd: number } // deel: tijd ten opzichte van je eigen take

export const geschikt = (o: Opname | null): o is Opname => !!o && o.duur > 8 && o.lengte > R.poort * 2.5;

/** De route zelf als parcours, voor iedereen gelijk: de hele ronde in een rustig, vast tempo. */
export function rondeOpname(g: Gids, b: Baan): Opname {
  const o = new Opname(), h: Houding = { pos: new Vector3(), yaw: b.start.yaw, rol: 0, klim: 0 }, na = new Vector3(), V = tuning.vlucht.kruis;
  for (let t = 0; t * V <= g.lengte; t += 1 / Opname.hz) { const s = t * V; g.op(s, h.pos); if (s > 0.5) { g.op(Math.min(g.lengte - 0.01, s + 1), na).sub(h.pos); if (Math.hypot(na.x, na.z) > 1e-3) { const y = Math.atan2(-na.x, -na.z); h.yaw += Math.atan2(Math.sin(y - h.yaw), Math.cos(y - h.yaw)); } } o.voeg(h, t); }
  return o;
}

export class Race {
  readonly poorten: Poort[] = []; readonly tegen: Tegenstander[];
  readonly lijn: Opname; readonly lengte: number;
  /** De poorten die je miste, voor de kaart op de uitslag. */
  readonly misPlek: Poort[] = [];
  bij = 0; gemist = 0; straf = 0; tijd = 0;
  private readonly spoor = new Opname(); private readonly was = new Vector3(NaN); private readonly h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };

  /** `tegen`: de geesten op je eigen lijn. Vlieg je tegen echte mensen, dan zijn die er niet. */
  constructor(lijn: Opname, om: Omgeving, tegen: readonly { naam: string; deel: number }[] = R.tegen) {
    this.lijn = lijn; this.lengte = lijn.lengte;
    const weg = new Vector3(), vorige = new Vector3(), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; let af = 0; lijn.op(0, h); vorige.copy(h.pos);
    const zet = (t: number) => { this.poorten.push({ pos: h.pos.clone(), yaw: h.yaw, straal: klem(om.afstand(h.pos, weg) + 0.5, R.smal, R.breed), tijd: t }); af = 0; }; let totaal = 0, heel = 0;
    for (let t = 1 / 30; t <= lijn.duur + 1e-6; t += 1 / 30) { lijn.op(t, h); totaal += h.pos.distanceTo(vorige); vorige.copy(h.pos); } lijn.op(0, h); vorige.copy(h.pos);
    for (let t = 1 / 30; t <= lijn.duur + 1e-6; t += 1 / 30) { // de finish hangt net voor het eind, dan is er altijd ruimte om erdoorheen te vliegen
      lijn.op(t, h); const d = h.pos.distanceTo(vorige); af += d; heel += d; vorige.copy(h.pos); if (heel >= totaal - R.finish) { if (af < R.poort * 0.4) this.poorten.pop(); zet(t); break; } if (af >= R.poort) zet(t);
    }
    const snelst = this.lengte / (tuning.vlucht.top * 0.93) / lijn.duur; // harder dan het toestel kan, kan ook de Meester niet
    this.tegen = tegen.map(g => { const deel = g.naam === 'Je eigen take' ? 1 : Math.max(g.deel, snelst * (1 + (g.deel - 0.78) * 0.4)); return { naam: g.naam, deel, tijd: lijn.duur * deel }; }).sort((a, b) => b.tijd - a.tijd);
  }

  get eind() { return this.tijd + this.straf; }
  /** De eerstvolgende tegenstander die je nog niet verslagen hebt, gezien je beste tijd. */
  rivaal(beste: number) { return this.tegen.find(g => g.tijd < beste) ?? this.tegen.at(-1)!; }
  geest(g: Tegenstander, uit: Houding) { return this.lijn.op(Math.min(this.lijn.duur, this.tijd / g.deel), uit); }

  stap(t: Toestand, dt: number): 'door' | 'mis' | 'klaar' | null {
    this.tijd += dt; this.spoor.voeg(t, this.tijd);
    if (this.bij >= this.poorten.length) return 'klaar'; vorig.copy(this.was); this.was.copy(t.pos);
    for (let i = this.bij; i < Math.min(this.poorten.length, this.bij + 3); i++) { // wie een bocht afsnijdt, mist de poorten ertussen
      const p = this.poorten[i], neus = vooruit(p.yaw, weg), r = this.h.pos.copy(t.pos).sub(p.pos), langs = r.dot(neus);
      if (langs <= 0 || r.lengthSq() > R.mis * R.mis || !(naar.copy(vorig).sub(p.pos).dot(neus) <= 0)) continue; // alleen wie er in deze stap doorheen kwam: in een haarspeldbocht ligt een volgende poort soms al achter je
      const mis = i - this.bij + (Math.sqrt(Math.max(0, r.lengthSq() - langs * langs)) > p.straal + 0.2 ? 1 : 0); this.misPlek.push(...this.poorten.slice(this.bij, i), ...(mis > i - this.bij ? [p] : [])); this.bij = i + 1; this.gemist += mis; this.straf += mis * R.straf;
      return this.bij >= this.poorten.length ? 'klaar' : mis ? 'mis' : 'door';
    }
    return null;
  }

  /** Een botsing kost een seconde en je vaart. Je hangt weer op de lijn, tussen de vorige en de volgende poort: daar is altijd ruimte, ook als je net tegen een muur aan zat. */
  botsing(t: Toestand) {
    this.straf += R.botsing; const van = this.poorten[this.bij - 1]?.tijd ?? 0, tot = this.poorten[Math.min(this.bij, this.poorten.length - 1)].tijd; let d = Infinity, best = van;
    for (let x = van; x <= tot; x += 0.05) { const e = this.lijn.op(x, this.h).pos.distanceToSquared(t.pos); if (e < d) { d = e; best = x; } }
    this.lijn.op(Math.max(van, best - 0.4), this.h); t.pos.copy(this.h.pos); t.yaw = this.h.yaw; vooruit(t.yaw, t.vel).multiplyScalar(4); t.rol = t.bocht = t.klim = 0; this.was.set(NaN, NaN, NaN);
  }
  get herhaling() { return this.spoor; }
}
const weg = new Vector3(), vorig = new Vector3(), naar = new Vector3();
