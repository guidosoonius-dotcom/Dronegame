// De race: je eigen take als parcours. Elke 40 meter een poort, zo breed als de ruimte die je toen had.
import { Vector3 } from 'three';
import { vooruit, type Omgeving, type Toestand } from '../sim/vlucht';
import { tuning } from '../tuning';
import { Opname, type Houding } from './opname';

const R = tuning.race, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export interface Poort { pos: Vector3; yaw: number; straal: number; tijd: number } // tijd: wanneer je er in je take doorheen vloog
export interface Tegenstander { naam: string; deel: number; tijd: number } // deel: tijd ten opzichte van je eigen take

export const geschikt = (o: Opname | null): o is Opname => !!o && o.duur > 8 && o.lengte > R.poort * 2.5;

export class Race {
  readonly poorten: Poort[] = []; readonly tegen: Tegenstander[];
  readonly lijn: Opname; readonly lengte: number;
  /** De poorten die je miste, voor de kaart op de uitslag. */
  readonly misPlek: Poort[] = [];
  bij = 0; gemist = 0; straf = 0; tijd = 0;
  private readonly spoor = new Opname(); private readonly h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };

  constructor(lijn: Opname, om: Omgeving) {
    this.lijn = lijn; this.lengte = lijn.lengte;
    const weg = new Vector3(), vorige = new Vector3(), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; let af = 0; lijn.op(0, h); vorige.copy(h.pos);
    for (let t = 1 / 30; t <= lijn.duur + 1e-6; t += 1 / 30) { lijn.op(t, h); af += h.pos.distanceTo(vorige); vorige.copy(h.pos); if (af >= R.poort || t + 1 / 30 > lijn.duur) { if (af < R.poort * 0.4) continue; af = 0; this.poorten.push({ pos: h.pos.clone(), yaw: h.yaw, straal: klem(om.afstand(h.pos, weg) + 0.5, R.smal, R.breed), tijd: Math.min(t, lijn.duur) }); } }
    const snelst = this.lengte / (tuning.vlucht.top * 0.93) / lijn.duur; // harder dan het toestel kan, kan ook de Meester niet
    this.tegen = R.tegen.map(g => { const deel = g.naam === 'Je eigen take' ? 1 : Math.max(g.deel, snelst * (1 + (g.deel - 0.78) * 0.4)); return { naam: g.naam, deel, tijd: lijn.duur * deel }; }).sort((a, b) => b.tijd - a.tijd);
  }

  get eind() { return this.tijd + this.straf; }
  /** De eerstvolgende tegenstander die je nog niet verslagen hebt, gezien je beste tijd. */
  rivaal(beste: number) { return this.tegen.find(g => g.tijd < beste) ?? this.tegen.at(-1)!; }
  geest(g: Tegenstander, uit: Houding) { return this.lijn.op(Math.min(this.lijn.duur, this.tijd / g.deel), uit); }

  stap(t: Toestand, dt: number): 'door' | 'mis' | 'klaar' | null {
    this.tijd += dt; this.spoor.voeg(t, this.tijd);
    if (this.bij >= this.poorten.length) return 'klaar';
    for (let i = this.bij; i < Math.min(this.poorten.length, this.bij + 3); i++) { // wie een bocht afsnijdt, mist de poorten ertussen
      const p = this.poorten[i], r = this.h.pos.copy(t.pos).sub(p.pos), langs = r.dot(vooruit(p.yaw, weg)); if (langs <= 0 || r.lengthSq() > R.mis * R.mis) continue;
      const mis = i - this.bij + (Math.sqrt(Math.max(0, r.lengthSq() - langs * langs)) > p.straal + 0.2 ? 1 : 0); this.misPlek.push(...this.poorten.slice(this.bij, i), ...(mis > i - this.bij ? [p] : [])); this.bij = i + 1; this.gemist += mis; this.straf += mis * R.straf;
      return this.bij >= this.poorten.length ? 'klaar' : mis ? 'mis' : 'door';
    }
    return null;
  }

  /** Een botsing kost een seconde en je vaart: je hangt weer waar je net nog was. */
  botsing(t: Toestand) { this.straf += R.botsing; this.spoor.op(Math.max(0, this.tijd - 1), this.h); t.pos.copy(this.h.pos); t.yaw = this.h.yaw; vooruit(t.yaw, t.vel).multiplyScalar(4); t.rol = t.bocht = t.klim = 0; }
  get herhaling() { return this.spoor; }
}
const weg = new Vector3();
