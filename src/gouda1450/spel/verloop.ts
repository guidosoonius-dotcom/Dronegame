// Het verhaal van de vlucht door 1450, in vier delen: de poort gaat open, de kraan draait over je heen, in de Haven komt een schip recht op je af, en op de Markt gaat de grote steen omhoog. Daarna opent de tijdpoort, en die sluit als de klok twaalf slaat.
// Zuivere logica, zonder browser. De stad zelf is uit bronnen; dat dit allemaal gebeurt op het moment dat jij eraan komt, en dat er een tijdpoort is, is eigen keuze.
import { Vector3 } from 'three';
import type { Verloop as Vorm, Voorval } from '../../spel/verloop';
import type { Toestand } from '../../sim/vlucht';
import { zeg } from '../../taal';
import { BANEN, HAVEN } from '../route';
import { BEDRIJVEN, giek, klem, MASTKRAAN, schipOp, TEGENLIGGER, TIJDPOORT, TONEEL, zacht, type Bedrijf } from '../stad/toneel';
import { TEKEN } from './feiten';
export type { Verloop, Voorval } from '../../spel/verloop';

/** De klok begint om zeven uur, als de zon opkomt, en de poort sluit om twaalf. */
export const UUR = { van: 7, tot: 12 } as const;
/** Op hoeveel meter langs de route een deel begint. */
export const BEGINT = { poort: 104, kade: 300, haven: 478, markt: 872, open: 1052 } as const;
/** Zo laat gaat de poort open, ook voor wie nog niet rond is: dan haal je het nog. */
const OPEN_OM = 0.84, PAS = 0.25;

const VOORVAL: Partial<Record<Bedrijf, Voorval>> = {
  poort: { naam: 'poort', kop: zeg('De poort', 'The gate'), meld: zeg('Zeven uur geweest: de stad gaat open', 'Past seven: the town is opening') },
  kade: { naam: 'kade', kop: zeg('De kade', 'The quay'), meld: zeg('Kijk omhoog: daar draait een scheepsmast', 'Look up: a ship\'s mast is swinging over') },
  haven: { naam: 'haven', kop: zeg('De haven', 'The harbour'), meld: zeg('Schip recht vooruit. Houd rechts!', 'Ship dead ahead. Keep right!') },
  wijk: { naam: 'wijk' },
  markt: { naam: 'markt', kop: zeg('De Markt', 'The Markt'), meld: zeg('Daar gaat de steen omhoog', 'Up goes the stone') },
  open: { naam: 'open', kop: zeg('Terug naar nu', 'Back to today'), meld: zeg('De tijdpoort is open', 'The time gate is open'), kaart: [zeg('De tijdpoort', 'The time gate'), zeg(`Vlieg erdoor voor de klok twaalf slaat, dan ben je weer thuis. ${TEKEN.eigen}`, `Fly through before the clock strikes twelve and you are home again. ${TEKEN.eigen}`)] },
  dicht: { naam: 'dicht' },
};

const P = TIJDPOORT, HART = new Vector3(P.x, P.h, -P.y), NEUS = new Vector3(P.naar[0], 0, -P.naar[1]).normalize(), r1 = new Vector3(), r2 = new Vector3();
/** Waar het schip in de Haven is en hoe het ligt; `opzij` is de kant waar jij niet hoort te zijn. */
export interface Ligging { x: number; y: number; hoek: number; vaart: number }
const LIJN = (() => { const l = BANEN[0].lijn, n = Math.round(BANEN[0].lengte); return Array.from({ length: n + 1 }, (_, i) => l.getPointAt(i / n)); })();
/** Het midden van de Haven bij zoveel meter langs de route. */
function midden(s: number): [x: number, y: number, hoek: number] {
  const p = LIJN[Math.round(klem(s, 0, LIJN.length - 1))]; let best = 1e9, uit: [number, number, number] = [p.x, -p.z, 0];
  for (let i = 1; i < HAVEN.length; i++) { const [ax, ay] = HAVEN[i - 1], [bx, by] = HAVEN[i], vx = bx - ax, vy = by - ay, t = klem(((p.x - ax) * vx + (-p.z - ay) * vy) / (vx * vx + vy * vy)), d = Math.hypot(ax + vx * t - p.x, ay + vy * t + p.z); if (d < best) { best = d; uit = [ax + vx * t, ay + vy * t, Math.atan2(vy, vx)]; } }
  return uit;
}
export function schip(): Ligging | null {
  if (!TONEEL.aan || TONEEL.haven < -0.5) return TONEEL.aan ? legSchip(TEGENLIGGER.van, 0, 0) : null;
  const s = schipOp(TONEEL.haven), w = TONEEL.wijk, k = w < 0 ? 0 : zacht(0, 1.5, w); return legSchip(s, k, w < 0 ? 0 : Math.sin(Math.PI * klem(w / 1.5)));
}
/** Gemiddeld over een paar meter, zodat het schip niet knikt waar de lijn van de Haven knikt. */
function legSchip(s: number, k: number, draait: number): Ligging {
  let x = 0, y = 0, c = 0, d = 0; for (let i = -3; i <= 3; i++) { const [a, b, h] = midden(s + i * 3); x += a / 7; y += b / 7; c += Math.cos(h); d += Math.sin(h); }
  const h = Math.atan2(d, c), o = TEGENLIGGER.opzij * k; return { x: x - Math.sin(h) * o, y: y + Math.cos(h) * o, hoek: h + Math.PI - 0.2 * draait, vaart: 1 };
}

class Verhaal implements Vorm {
  /** Hoever je was, elk kwart van een seconde; loopt nooit terug. */
  private weg: number[] = [0]; private ver = 0; private duur = 1; private uur: number = UUR.van;
  private op: Record<Bedrijf, number> = { poort: 1e9, kade: 1e9, haven: 1e9, wijk: 1e9, markt: 1e9, open: 1e9, dicht: 1e9 };
  private gehad = new Set<string>();

  begin() { this.weg = [0]; this.ver = 0; this.uur = UUR.van; for (const b of BEDRIJVEN) this.op[b] = 1e9; this.gehad.clear(); TONEEL.aan = true; this.toon(0); }
  rust() { TONEEL.aan = false; }

  stap(s: number, tijd: number, deel: number): Voorval[] {
    const uit: Voorval[] = []; if (deel > 0.01) this.duur = tijd / deel; if (s > this.ver && s <= BANEN[0].lengte + 10 && (s < this.ver + 120 || tijd > 12))
      this.ver = s; // wie een stuk afsnijdt is er ook
    while (this.weg.length * PAS <= tijd) this.weg.push(this.ver);
    const begin = (b: Bedrijf) => { if (this.op[b] < 1e9) return; this.op[b] = tijd; const v = VOORVAL[b]; if (v) uit.push(v); };
    if (this.ver >= BEGINT.poort) begin('poort'); if (this.ver >= BEGINT.kade) begin('kade'); if (this.ver >= BEGINT.haven) begin('haven'); if (this.ver >= BEGINT.markt) begin('markt');
    if (this.op.haven < 1e9 && this.ver > schipOp(tijd - this.op.haven) - 31) begin('wijk');
    if (this.ver >= BEGINT.open || deel >= OPEN_OM) begin('open'); if (deel >= 1) begin('dicht');
    const u = Math.floor(UUR.van + (UUR.tot - UUR.van) * deel + 1e-6); if (u > this.uur && u < UUR.tot) uit.push({ naam: 'uur', slagen: u, meld: u === UUR.tot - 1 ? zeg('Elf uur. Om twaalf uur gaat de tijdpoort dicht', 'Eleven o\'clock. The time gate closes at twelve') : undefined }); this.uur = Math.max(this.uur, u);
    this.toon(tijd); return uit;
  }
  terug(tijd: number) {
    this.weg.length = Math.max(1, Math.floor(tijd / PAS) + 1); this.ver = this.weg.at(-1)!; for (const b of BEDRIJVEN) if (this.op[b] > tijd) this.op[b] = 1e9; this.uur = Math.floor(UUR.van + ((UUR.tot - UUR.van) * tijd) / this.duur); this.toon(tijd);
  }
  toon(tijd: number) { TONEEL.aan = true; TONEEL.tijd = tijd; for (const b of BEDRIJVEN) TONEEL[b] = this.op[b] <= tijd ? tijd - this.op[b] : -1; }

  /** Het licht hoort bij de plek: wie doorvliegt ziet de zon sneller opkomen. Wie blijft hangen wacht op de klok. */
  licht(tijd: number): number {
    const op = (t: number) => { const i = klem(t / PAS, 0, this.weg.length - 1), a = Math.floor(i), b = Math.min(this.weg.length - 1, a + 1); return this.weg[a] + (this.weg[b] - this.weg[a]) * (i - a); };
    let p = 0; for (let i = 0; i < 6; i++) p += op(tijd - i * 0.4) / 6; return klem(Math.max(p / BANEN[0].lengte, (tijd / this.duur) * 0.85));
  }
  klok(deel: number) { const m = Math.min(UUR.tot * 60, Math.floor(UUR.van * 60 + (UUR.tot - UUR.van) * 60 * deel)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }

  door(was: Vector3, nu: Vector3) {
    if (TONEEL.open < 0.5 || TONEEL.dicht >= 0) return false; const a = r1.copy(was).sub(HART).dot(NEUS), b = r2.copy(nu).sub(HART).dot(NEUS); if (a === b || a > 0 === b > 0) return false; // van beide kanten goed
    return r1.copy(was).lerp(nu, a / (a - b)).distanceTo(HART) < P.straal + 0.3;
  }
  doel(pos: Vector3) { return TONEEL.open >= 0 && TONEEL.dicht < 0 ? { doe: zeg('Voor twaalf uur door', 'Before twelve, through'), wat: zeg('De tijdpoort', 'The time gate'), ver: pos.distanceTo(HART) } : null; }
  duw(t: Toestand) {
    const q = schip(); if (!q || t.pos.y > 8.6) return false; const c = Math.cos(q.hoek), d = Math.sin(q.hoek), dx = t.pos.x - q.x, dy = -t.pos.z - q.y, l = dx * c + dy * d, z = -dx * d + dy * c, half = TEGENLIGGER.lang / 2 + 0.7, breed = 1.55 + 0.45; if (Math.abs(l) > half || Math.abs(z) > breed) return false;
    const k = z < 0 ? -1 : 1, uit = (breed - Math.abs(z)) * k, v = (t.vel.x * -d - t.vel.z * c) * k; t.pos.x += -d * uit; t.pos.z -= c * uit; if (v < 2.5) { t.vel.x += -d * k * (2.5 - v); t.vel.z -= c * k * (2.5 - v); } return true;
  }
  knap(t: Toestand) {
    if (!this.gehad.has('schip') && TONEEL.haven > 0) { const q = schip()!, dx = t.pos.x - q.x, dy = -t.pos.z - q.y, l = dx * Math.cos(q.hoek) + dy * Math.sin(q.hoek), z = -dx * Math.sin(q.hoek) + dy * Math.cos(q.hoek); if (l < -TEGENLIGGER.lang * 0.3 && l > -TEGENLIGGER.lang) { this.gehad.add('schip'); if (Math.abs(z) < 4.2 && t.pos.y < 8) return { naam: zeg('Rakelings langs het zeil', 'Right past the sail'), punten: 300 }; } }
    if (!this.gehad.has('mast') && TONEEL.kade > 0) { const g = giek(), a = g.hoek + g.slinger, x = MASTKRAAN.x + Math.cos(a) * MASTKRAAN.reik, y = MASTKRAAN.y + Math.sin(a) * MASTKRAAN.reik, d = Math.hypot(t.pos.x - x, -t.pos.z - y); if (d < 5 && t.pos.y < g.last) { this.gehad.add('mast'); return { naam: zeg('Onder de mast door', 'Under the mast'), punten: 200 }; } }
    return null;
  }
  readonly kop = { thuis: zeg('Op tijd thuis', 'Home in time'), accu: zeg('Te laat', 'Too late') };
  readonly tekst = { bijna: zeg('Bijna twaalf uur. Naar de tijdpoort!', 'Almost twelve. To the time gate!'), over: zeg('De klok slaat twaalf. De poort is dicht', 'The clock strikes twelve. The gate has closed'), opnieuw: zeg('Probeer het nog eens', 'Try again'), slot: zeg('Tijdpoort', 'Time gate'), merk: zeg('Op tijd', 'On time') };
}
export const VERLOOP = new Verhaal();
