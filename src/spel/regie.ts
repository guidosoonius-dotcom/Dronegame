// De regisseur van de herhaling: kiest bij elke paar seconden een camerastandpunt dat vrij zicht heeft op de drone.
import { Vector3 } from 'three';
import { vooruit, type Omgeving } from '../sim/vlucht';
import type { Houding, Opname } from './opname';

type Soort = 'eigen' | 'volg' | 'statief' | 'kraan';
interface Shot { van: number; tot: number; soort: Soort; pos: Vector3 }
const houding = (): Houding => ({ pos: new Vector3(), yaw: 0, rol: 0, klim: 0 });
const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export interface Cameraman { eigen: boolean; pos: Vector3; naar: Vector3; hoek: number; rol: number }

export class Regie {
  readonly shots: Shot[] = [];
  private readonly o: Opname; private readonly om: Omgeving;
  private readonly nu = houding(); private readonly straks = houding(); private readonly uit: Cameraman = { eigen: false, pos: new Vector3(), naar: new Vector3(), hoek: 60, rol: 0 };
  private vorig = -1;

  constructor(o: Opname, om: Omgeving) {
    this.o = o; this.om = om; const D = o.duur, volgorde: Soort[] = ['volg', 'statief', 'eigen', 'statief', 'kraan', 'eigen', 'statief', 'volg']; let t = 0, i = 0;
    while (t < D - 0.3) {
      let soort = volgorde[i % volgorde.length]; const lang = soort === 'eigen' ? 4 : soort === 'statief' ? 2.8 : 3.4; let tot = Math.min(D, t + lang); if (D - tot < 1.4) tot = D;
      let pos = new Vector3(); if (soort === 'statief' || soort === 'kraan') { const p = this.plek(t, tot, soort, i); if (p) pos = p; else soort = 'eigen'; }
      const v = this.shots.at(-1); if (v && v.soort === 'eigen' && soort === 'eigen') v.tot = tot; else this.shots.push({ van: t, tot, soort, pos }); t = tot; i++;
    }
  }

  private grond(p: Vector3) { return this.om.grond?.(p) ?? 0; }
  /** Zoekt naast de lijn een plek met ruimte om zich heen en vrij zicht op begin, midden en eind van het shot. */
  private plek(van: number, tot: number, soort: Soort, k: number): Vector3 | null {
    const m = this.o.op((van + tot) / 2 + 0.25, houding()), weg = new Vector3(), r = new Vector3(); let beste: Vector3 | null = null, cijfer = 0;
    for (let i = 0; i < 14; i++) {
      const kant = (i + k) % 2 ? 1 : -1, ver = soort === 'kraan' ? 7 + i * 0.7 : 2.2 + (i >> 1) * 1.1, langs = ((i % 3) - 1) * 3, f = vooruit(m.yaw, new Vector3());
      const p = m.pos.clone().addScaledVector(f, langs); p.x += Math.cos(m.yaw) * ver * kant; p.z -= Math.sin(m.yaw) * ver * kant; p.y = soort === 'kraan' ? m.pos.y + 6 + (i % 4) * 2 : Math.max(0.5 + this.grond(p), m.pos.y - 1.6 + (i % 5) * 0.7);
      const ruimte = this.om.afstand(p, weg); if (ruimte < 0.7 || (p.y < 0.4 + this.grond(p))) continue;
      let zicht = 0; for (let s = 0; s <= 6; s++) { const h = this.o.op(van + ((tot - van) * s) / 6, houding()), d = r.copy(h.pos).sub(p).length(); if (d < 0.8) { zicht -= 2; continue; } if (this.om.kijk(p, r.divideScalar(d), Math.min(d, 60)) >= Math.min(d, 60) - 0.4) zicht++; }
      const c = zicht + Math.min(ruimte, 3) * 0.2; if (zicht >= 5 && c > cijfer) { cijfer = c; beste = p; }
    }
    return beste;
  }

  /** Een plek achter de drone: op zijn eigen lijn van net, want daar is altijd ruimte. */
  private achter(t: number, los: number, terug: number, op: number) { this.o.op(Math.max(0, t - los), this.straks); const p = this.straks.pos.clone().addScaledVector(vooruit(this.straks.yaw, new Vector3()), -terug); p.y += op; const weg = new Vector3(), d = this.om.afstand(p, weg); if (d < 0.45) p.addScaledVector(weg, 0.45 - d); return p; }
  /**
   * De camera bij het moment van een opdracht: vlak achter de drone, zodat je hem ziet en ook waar hij heen vliegt. Draait het moment om een toren, dan staat de camera aan de andere kant en is de toren de achtergrond.
   * `nieuw` springt er meteen heen, voor een foto of het begin van een stukje film.
   */
  bij(t: number, dt: number, om: Vector3 | null, nieuw: boolean): Cameraman {
    const h = this.o.op(t, this.nu), u = this.uit, k = nieuw ? 1 : 1 - Math.exp(-9 * dt), naar = h.pos.clone().addScaledVector(vooruit(h.yaw, new Vector3()), 2.4); let p = this.achter(t, 0.1, 1.1, 0.5); u.eigen = false; this.vorig = -1;
    if (om) { const r = h.pos.clone().sub(om).setY(0).setLength(2.6), q = h.pos.clone().add(r), weg = new Vector3(); q.y += 0.75; if (this.om.afstand(q, weg) > 0.6 && this.om.kijk(q, weg.copy(h.pos).sub(q).normalize(), 2.7) > 2.3) { p = q; naar.copy(h.pos).addScaledVector(r, -1).setY(h.pos.y + 0.1); } }
    u.pos.lerp(p, k); u.naar.lerp(naar, k); u.hoek = 66; u.rol = om ? 0 : -h.rol * 0.35; return u;
  }

  /** De camera op tijdstip `t`. Bij `eigen` kijk je weer door de lens van de drone. */
  op(t: number, dt: number): Cameraman {
    const n = this.shots.findIndex(s => t < s.tot), i = n < 0 ? this.shots.length - 1 : n, s = this.shots[i], u = this.uit, nieuw = i !== this.vorig; this.vorig = i; this.o.op(t, this.nu); u.eigen = !s || s.soort === 'eigen'; if (u.eigen) return u;
    const h = this.nu, f = vooruit(h.yaw, new Vector3()), v = klem((t - s.van) / (s.tot - s.van), 0, 1), k = nieuw ? 1 : 1 - Math.exp(-7 * dt);
    if (s.soort === 'volg') {
      u.pos.lerp(this.achter(t, 0.32, 1.5, 0.5), nieuw ? 1 : 1 - Math.exp(-14 * dt)); u.naar.copy(h.pos).addScaledVector(f, 3); u.hoek = 88; u.rol = -h.rol * 0.35;
    } else {
      u.pos.copy(s.pos); if (s.soort === 'kraan') u.pos.y += (v - 0.5) * 3; u.naar.lerp(h.pos, k); const d = u.pos.distanceTo(h.pos); u.hoek = nieuw ? klem(420 / d, 24, 84) : u.hoek + (klem(420 / d, 24, 84) - u.hoek) * (1 - Math.exp(-5 * dt)); u.rol = 0;
    }
    return u;
  }
}
