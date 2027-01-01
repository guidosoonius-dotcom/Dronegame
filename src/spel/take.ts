// De take: één accu, meestal 75 seconden, voor één mooi shot. Terwijl hij leegloopt zakt ook de zon.
// Zuivere logica, zonder browser. Punten tellen per gevlogen meter, dus stilhangen levert niets op.
import { Vector3 } from 'three';
import type { Acties } from '../invoer/acties';
import { PLAATS } from '../plaats';
import { vooruit, type Omgeving, type Toestand } from '../sim/vlucht';
import { zeg } from '../taal';
import { tuning } from '../tuning';
import { Opname } from './opname';
import { nieuweStand, stapOpdracht, type Opdracht, type OpStand } from './opdrachten';
import { LANDMARKS, vind, type Landmark } from './panden';

export { LANDMARKS, type Landmark };

/** `thuis`: op tijd door de poort, in een vlucht met een klok. */
export type Reden = 'accu' | 'zelf' | 'crash' | 'thuis';
export type Gebeurtenis =
  | { soort: 'kader'; landmark: Landmark; punten: number }
  | { soort: 'doorgang'; naam: string; punten: number }
  | { soort: 'flow'; stap: number }
  | { soort: 'accu'; deel: number }
  | { soort: 'opdracht'; nummer: number; klaar: boolean; tekst: string };

/** Iets moois onderweg, voor de kaart op de uitslag. */
export interface Moment { soort: 'kader' | 'doorgang' | 'opdracht'; naam: string; punten: number; tijd: number }
interface Stand {
  punten: number; rakel: number; kader: number; doorgang: number; // punten per bron
  meters: number; dichtbij: number; // gevlogen meters, en meters binnen 3 m van een oppervlak
  flow: number; topFlow: number; dichtst: number; lagen: number; laag: number; klok: number;
  kaders: Record<string, number>; steeg: number; steegLengte: number; boom: number; piep: number; geweest: number[];
  momenten: Moment[]; dichtstOp: number;
  opdrachten: OpStand[]; bonus: number;
}
export interface Uitslag {
  reden: Reden; punten: number; rakel: number; kader: number; doorgang: number; slot: number; bonus: number; opdrachten: boolean[];
  meters: number; dichtst: number; topFlow: number; duur: number; keurmerken: string[]; kaartjes: string[];
}

const T = tuning.take, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const kijk = new Vector3(), naar = new Vector3(), zij = new Vector3();

/** Waar de camera naar kijkt; gelijk aan de camera in beeld.ts, zonder helling. */
export function kijkRichting(yaw: number, klim: number, uit: Vector3) { const h = klim * tuning.camera.neus - 0.06; return vooruit(yaw, uit).multiplyScalar(Math.cos(h)).setY(Math.sin(h)); }

export class Take {
  s: Stand = { punten: 0, rakel: 0, kader: 0, doorgang: 0, meters: 0, dichtbij: 0, flow: 1, topFlow: 1, dichtst: 99, lagen: 0, laag: 0, klok: 0, kaders: {}, steeg: 99, steegLengte: 0, boom: 0, piep: 0, geweest: [], momenten: [], dichtstOp: 0, opdrachten: [], bonus: 0 };
  readonly lijn = new Opname();
  tijd = 0;
  kansen: number = T.kansen;
  kaderNu: { landmark: Landmark; deel: number } | null = null;
  private readonly om: Omgeving; private readonly bomen: Float32Array; readonly opdrachten: Opdracht[];
  private film: { tijd: number; t: Toestand; s: Stand }[] = [];
  private tel = 0;
  private readonly begin = new Vector3(); private beginYaw = 0; private readonly duur: number;

  /** `bomen`: oost, -noord en straal per boom; `duur`: hoe lang de accu van deze route meegaat. */
  constructor(om: Omgeving, bomen: Float32Array, opdrachten: Opdracht[] = [], duur: number = T.duur) { this.duur = duur; this.om = om; this.bomen = bomen; this.opdrachten = opdrachten; this.s.opdrachten = opdrachten.map(nieuweStand); }

  /** 0 bij de start, 1 als de accu leeg is. */
  get avond() { return klem(this.s.klok / this.duur, 0, 1); }
  get over() { return Math.max(0, this.duur - this.s.klok); }

  /** Eén simulatiestap na de vlucht. `mens`: afstand over de grond tot de dichtstbijzijnde voorbijganger. */
  stap(t: Toestand, a: Acties, dt: number, mens: number): Gebeurtenis[] {
    const s = this.s, uit: Gebeurtenis[] = [], vaart = t.vel.length(), weg = vaart * dt, d = t.dichtst, hoog = t.pos.y - (this.om.grond?.(t.pos) ?? 0);
    if (this.tijd === 0) { this.begin.copy(t.pos); this.beginYaw = t.yaw; }
    this.tijd += dt;
    s.klok += dt; if (mens < T.mens && hoog < T.mensHoogte) s.laag += dt; // laag over mensen heen kost het keurmerk
    // rakel en flow
    const per = d < 0.6 ? 8 : d < 1.5 ? 3 : d < 3 ? 1 : 0, r = per * weg * s.flow;
    s.meters += weg; s.rakel += r; s.punten += r; if (d < 3) s.dichtbij += weg; if (d < s.dichtst) { s.dichtst = d; s.dichtstOp = this.tijd; }
    s.lagen |= hoog < 4 ? 1 : hoog < 12 ? 2 : 4;
    const ruk = Math.max(0, Math.abs(a.bocht - t.bocht) - 0.5), voor = Math.floor(s.flow);
    s.flow = klem(s.flow + ((per ? 0.28 : 0.05) * Math.min(1, vaart / 8) - ruk * 4) * dt, 1, 5); s.topFlow = Math.max(s.topFlow, s.flow);
    if (Math.floor(s.flow) > voor) uit.push({ soort: 'flow', stap: Math.floor(s.flow) });
    if ((this.tel++ & 7) === 0) { this.opening(t, hoog, weg * 8, uit); this.kader(t, dt * 8, uit); this.opdracht(t, weg * 8, uit); }
    if (s.piep < T.piep.length && 1 - this.avond <= T.piep[s.piep]) uit.push({ soort: 'accu', deel: T.piep[s.piep++] });
    this.lijn.voeg(t, this.tijd, s.punten);
    if (this.tel % 24 === 0) { this.film.push({ tijd: this.tijd, t: { ...t, pos: t.pos.clone(), vel: t.vel.clone() }, s: structuredClone(s) }); if (this.film.length > (T.terug + 1) * 5) this.film.shift(); }
    return uit;
  }

  private opening(t: Toestand, hoog: number, weg: number, uit: Gebeurtenis[]) {
    const s = this.s; zij.set(Math.cos(t.yaw), 0, -Math.sin(t.yaw)); const breed = this.om.kijk(t.pos, zij, 6) + this.om.kijk(t.pos, naar.copy(zij).negate(), 6);
    if (breed < T.steeg && hoog > 0.8) { s.steeg = Math.min(s.steeg, breed); s.steegLengte += weg; }
    else if (s.steegLengte) { if (s.steegLengte > T.steegLengte && this.nieuw(t)) this.beloon(PLAATS.smal, klem(Math.round((500 - (s.steeg - 2) * 100) / 50) * 50, 100, 500), uit); s.steeg = 99; s.steegLengte = 0; }
    let in_ = 0; for (let i = 0; i < this.bomen.length; i += 3) { const r = this.bomen[i + 2]; if (hoog > 3.4 && hoog < 3.4 + r * 2.1 && Math.hypot(t.pos.x - this.bomen[i], t.pos.z - this.bomen[i + 1]) < r * 0.85) { in_ = i + 1; break; } }
    if (s.boom && !in_ && !s.geweest.includes(-s.boom)) { s.geweest.push(-s.boom); this.beloon('Boomkruin', T.kruin, uit); } s.boom = in_;
  }
  /** Elke doorgang telt één keer per take: heen en weer vliegen levert niets op. Een plek is een vak van 12 bij 12 meter. */
  private nieuw(t: Toestand) { const x = Math.floor(t.pos.x / 12) + 500, z = Math.floor(t.pos.z / 12) + 500, g = this.s.geweest; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (g.includes((x + i) * 1000 + z + j)) return false; g.push(x * 1000 + z); return true; }
  private beloon(naam: string, basis: number, uit: Gebeurtenis[]) { const p = Math.round(basis * this.s.flow); this.s.doorgang += p; this.s.punten += p; this.s.momenten.push({ soort: 'doorgang', naam, punten: p, tijd: this.tijd }); uit.push({ soort: 'doorgang', naam, punten: p }); }

  /** Hoe ver een icoon is als het in beeld staat, anders 0. Met `ver` kijkt hij van veraf naar de top, die boven de daken uitsteekt. */
  private zicht(t: Toestand, l: Landmark, ver?: number) {
    naar.copy(l.pos); const ruim = ver ? 0.8 : 0.88; if (ver) naar.y *= 1.35; ver ??= l.straal * 1.6 + 45; naar.sub(t.pos); const d = naar.length(); naar.divideScalar(d); kijkRichting(t.yaw, t.klim, kijk);
    return d > l.straal * 0.7 && d < ver && naar.dot(kijk) > ruim && this.om.kijk(t.pos, naar, d) > Math.min(d - l.straal * 1.15, d * 0.96) ? d : 0;
  }
  private kader(t: Toestand, dt: number, uit: Gebeurtenis[]) {
    this.kaderNu = null;
    for (const l of LANDMARKS) {
      if (this.s.kaders[l.naam] >= 1) continue;
      const v = this.zicht(t, l) ? (this.s.kaders[l.naam] ?? 0) + dt : 0; this.s.kaders[l.naam] = v;
      if (v >= 1) { const p = Math.round(250 * this.s.flow); this.s.kader += p; this.s.punten += p; this.s.momenten.push({ soort: 'kader', naam: l.naam, punten: p, tijd: this.tijd }); uit.push({ soort: 'kader', landmark: l, punten: p }); }
      else if (v > 0 && !this.kaderNu) this.kaderNu = { landmark: l, deel: v };
    }
  }

  private opdracht(t: Toestand, weg: number, uit: Gebeurtenis[]) {
    const s = this.s, k = { t, tijd: this.tijd, weg, gefilmd: (n: string) => s.kaders[n] >= 1, inBeeld: (n: string, ver?: number) => this.zicht(t, vind(n), ver) > 0 };
    this.opdrachten.forEach((o, nummer) => {
      const st = s.opdrachten[nummer], tekst = stapOpdracht(o, st, k); if (tekst === null) return;
      if (st.klaar) { s.bonus += T.opdracht; s.punten += T.opdracht; s.momenten.push({ soort: 'opdracht', naam: o.soort, punten: T.opdracht, tijd: this.tijd }); } uit.push({ soort: 'opdracht', nummer, klaar: st.klaar, tekst });
    });
  }

  /** Iets knaps dat deze plek apart beloont, zoals vlak langs een varend schip. */
  extra(naam: string, basis: number): Gebeurtenis[] { const uit: Gebeurtenis[] = []; this.beloon(naam, basis, uit); return uit; }

  /** Spoelt drie seconden terug. Geeft `false` als dat niet meer kan. */
  terug(t: Toestand): boolean {
    if (this.kansen <= 0 || !this.film.length) return false;
    const doel = this.tijd - T.terug; let f = this.film[0]; for (const x of this.film) if (x.tijd <= doel) f = x;
    this.kansen--; Object.assign(t, f.t, { pos: t.pos.copy(f.t.pos), vel: t.vel.copy(f.t.vel) }); this.s = { ...structuredClone(f.s), flow: 1 }; this.tijd = f.tijd; this.lijn.kort(f.tijd); this.film = [f]; this.kaderNu = null;
    return true;
  }

  /** Sluit de take af. Een landmark netjes in beeld op het laatste moment is het eindshot. */
  klaar(t: Toestand, reden: Reden): Uitslag {
    const s = this.s, slot = reden !== 'crash' && this.tijd > 10 && LANDMARKS.some(l => this.zicht(t, l)) ? Math.round(500 * s.flow) : 0;
    const lang = this.tijd > T.keur, draai = Math.atan2(Math.sin(t.yaw - this.beginYaw), Math.cos(t.yaw - this.beginYaw)), k: string[] = [];
    if (lang && reden !== 'crash' && this.kansen === T.kansen) k.push(zeg('Eén take', 'One take'));
    if (lang && t.pos.distanceTo(this.begin) < 2 && Math.abs(draai) < 0.262) k.push('Loop');
    if (lang && s.lagen === 7) k.push(zeg('Drie hoogtes', 'Three heights'));
    if (lang && s.laag < 0.05) k.push(zeg('Nette piloot', 'Considerate pilot'));
    return { reden, punten: Math.round(s.punten + slot), rakel: Math.round(s.rakel), kader: s.kader, doorgang: s.doorgang, slot, bonus: s.bonus, opdrachten: s.opdrachten.map(o => o.klaar), meters: Math.round(s.meters), dichtst: s.dichtst, topFlow: s.topFlow, duur: this.tijd, keurmerken: k, kaartjes: LANDMARKS.filter(l => s.kaders[l.naam] >= 1).map(l => l.naam) };
  }
}
