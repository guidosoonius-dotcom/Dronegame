// Het verhaal van de vlucht door 1450: de poort gaat open, de kraan draait over je heen, in de Haven komt een schip recht op je af, daarna duik je de achtererven in, en op de Markt gaat de grote steen omhoog. Dan opent de tijdpoort. Die sluit bij de twaalfde slag.
// De klok is krap: wie alleen de lijn volgt komt er tijdens de slagen aan. Elke stunt draait de klok vijf minuten terug.
// Zuivere logica, zonder browser. De stad zelf is uit bronnen; dat dit allemaal gebeurt op het moment dat jij eraan komt, en dat er een tijdpoort is, is eigen keuze.
import { Vector3 } from 'three';
import type { Verloop as Vorm, Voorval } from '../../spel/verloop';
import type { Toestand } from '../../sim/vlucht';
import { zeg } from '../../taal';
import { BANEN, HAVEN } from '../route';
import { KERK } from '../stad/grotekerk';
import { BEDRIJVEN, giek, klem, krimp, MASTKRAAN, schipOp, SLAGEN, TEGENLIGGER, TIJDPOORT, TONEEL, zacht, type Bedrijf } from '../stad/toneel';
import { DIJKSPOORT } from '../stad/muren';
import { WASLIJNEN } from '../stad/erven';
import { TEKEN } from './feiten';
export type { Verloop, Voorval } from '../../spel/verloop';

/** De klok begint om zeven uur, als de zon opkomt, en de poort sluit om twaalf. */
export const UUR = { van: 7, tot: 12 } as const;
/** Op hoeveel meter langs de route een deel begint. */
export const BEGINT = { poort: 158, kade: 315, haven: 470, erf: 628, markt: 962, open: 1196 } as const;
const ACCU = BANEN[0].accu, SLAAT = 1 - SLAGEN / ACCU;
/** Zoveel minuten gaat de klok terug voor een stunt. */
export const MINUTEN = 5;
/** Hoe laat je bij een deel bent als je precies bij de eerste slag thuis wilt zijn. */
const SCHEMA: Partial<Record<Bedrijf, number>> = Object.fromEntries(Object.entries(BEGINT).filter(([b]) => b !== 'poort').map(([b, s]) => [b, (SLAAT * s) / BANEN[0].lengte]));
/** Zo laat gaat de poort open, ook voor wie nog niet rond is: dan haal je het nog. */
const OPEN_OM = 0.84, PAS = 0.25;

const VOORVAL: Partial<Record<Bedrijf, Voorval>> = {
  poort: { naam: 'poort', kop: zeg('De poort', 'The gate'), meld: zeg('Zeven uur geweest: de stad gaat open', 'Past seven: the town is opening') },
  kade: { naam: 'kade', kop: zeg('De kade', 'The quay'), meld: zeg('Kijk omhoog: daar draait een scheepsmast', 'Look up: a ship\'s mast is swinging over') },
  haven: { naam: 'haven', kop: zeg('De haven', 'The harbour'), meld: zeg('Schip recht vooruit. Houd rechts!', 'Ship dead ahead. Keep right!') },
  wijk: { naam: 'wijk' },
  erf: { naam: 'erf', kop: zeg('De achterkant', 'Round the back'), meld: zeg('Hier gooit de stad alles neer wat stinkt', 'Where the town dumps everything that smells'), kaart: [zeg('Achter de huizen', 'Behind the houses'), zeg(`In de grond vonden archeologen mestkuilen, leerafval en koeienhaar. ${TEKEN.zeker} Waar het lag, is hier gekozen. ${TEKEN.eigen}`, `Archaeologists dug up dung pits, leather scraps and cow hair. ${TEKEN.zeker} Where it lay is our choice. ${TEKEN.eigen}`)] },
  markt: { naam: 'markt', kop: zeg('De Markt', 'The Markt'), meld: zeg('Daar gaat de steen omhoog', 'Up goes the stone') },
  open: { naam: 'open', kop: zeg('Terug naar nu', 'Back to today'), meld: zeg('De tijdpoort is open', 'The time gate is open'), kaart: [zeg('De tijdpoort', 'The time gate'), zeg(`Vlieg erdoor voor de twaalfde slag, dan ben je weer thuis. ${TEKEN.eigen}`, `Fly through before the twelfth stroke and you are home again. ${TEKEN.eigen}`)] },
  twaalf: { naam: 'twaalf' }, // geen tekst: het cijfer van de slag staat groot in beeld en rechtsboven staat wat je moet doen
  dicht: { naam: 'dicht' },
};

/** Hoe laat het is. Om twaalf uur blijft de wijzer staan en begint de klok te slaan. */
const uurOp = (deel: number) => UUR.van + (UUR.tot - UUR.van) * klem(deel / SLAAT);
const schema = (v: number): [string, boolean] => { const m = Math.round((v / SLAAT) * 60 * (UUR.tot - UUR.van)); return m >= 0 ? [m ? zeg(`${m} min voor`, `${m} min ahead`) : zeg('Precies op tijd', 'Right on time'), true] : [zeg(`${-m} min achter`, `${-m} min behind`), false]; };
/** Waar je bent in de doorgang van de Dijkspoort: `u` langs de weg de stad in is negatief, `z` opzij. */
const inPoort = (x: number, y: number): [u: number, z: number] => { const c = Math.cos(DIJKSPOORT.hoek), d = Math.sin(DIJKSPOORT.hoek), dx = x - DIJKSPOORT.x, dy = y - DIJKSPOORT.y; return [dx * c + dy * d, dx * d - dy * c]; };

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
  private weg: number[] = [0]; private ver = 0; private uur: number = UUR.van; private tel = 0; private nu = 0;
  private op: Record<Bedrijf, number> = { poort: 1e9, kade: 1e9, haven: 1e9, wijk: 1e9, erf: 1e9, markt: 1e9, open: 1e9, twaalf: 1e9, dicht: 1e9 };
  private gehad = new Set<string>(); private tik = -1;

  begin() { this.weg = [0]; this.ver = 0; this.uur = UUR.van; this.tel = this.nu = 0; for (const b of BEDRIJVEN) this.op[b] = 1e9; this.gehad.clear(); this.tik = -1; TONEEL.aan = true; this.toon(0); }
  rust() { TONEEL.aan = false; }

  stap(s: number, tijd: number, deel: number): Voorval[] {
    const uit: Voorval[] = []; this.nu = deel; if (s > this.ver && s <= BANEN[0].lengte + 10 && (s < this.ver + 120 || tijd > 12))
      this.ver = s; // wie een stuk afsnijdt is er ook
    while (this.weg.length * PAS <= tijd) this.weg.push(this.ver);
    const begin = (b: Bedrijf) => { if (this.op[b] < 1e9) return; this.op[b] = tijd; const v = VOORVAL[b], p = SCHEMA[b]; if (v) uit.push(p === undefined ? v : { ...v, briefje: schema(p - deel) }); };
    if (this.ver >= BEGINT.poort) begin('poort'); if (this.ver >= BEGINT.kade) begin('kade'); if (this.ver >= BEGINT.haven) begin('haven'); if (this.ver >= BEGINT.erf) begin('erf'); if (this.ver >= BEGINT.markt) begin('markt');
    if (this.op.haven < 1e9 && this.ver > schipOp(tijd - this.op.haven) - 31) begin('wijk');
    if (this.ver >= BEGINT.open || deel >= OPEN_OM) begin('open'); if (deel >= SLAAT) begin('twaalf'); if (deel >= 1) begin('dicht');
    if (this.op.twaalf < 1e9) { const n = Math.min(SLAGEN, Math.floor((deel - SLAAT) * ACCU + 1e-6) + 1); if (n > this.tel) { this.tel = n; uit.push({ naam: 'slag', slagen: n, tel: n }); } } else if (this.haast(deel) === 1 && tijd - this.tik >= 1) { this.tik = tijd; uit.push({ naam: 'tik' }); }
    const u = Math.floor(uurOp(deel) + 1e-6); if (u > this.uur && u < UUR.tot) uit.push({ naam: 'uur', slagen: u, meld: u === UUR.tot - 1 ? zeg('Elf uur. Nog één uur', 'Eleven o\'clock. One hour left') : undefined }); this.uur = Math.max(this.uur, u);
    this.toon(tijd); return uit;
  }
  terug(tijd: number, deel: number) {
    this.weg.length = Math.max(1, Math.floor(tijd / PAS) + 1); this.ver = this.weg.at(-1)!; for (const b of BEDRIJVEN) if (this.op[b] > tijd) this.op[b] = 1e9; this.nu = deel; this.uur = Math.floor(uurOp(deel)); this.tel = Math.max(0, Math.floor((deel - SLAAT) * ACCU) + 1); this.tik = -1; this.toon(tijd);
  }
  toon(tijd: number) { TONEEL.aan = true; TONEEL.tijd = tijd; for (const b of BEDRIJVEN) TONEEL[b] = this.op[b] <= tijd ? tijd - this.op[b] : -1; }

  /** Het licht hoort bij de plek: wie doorvliegt ziet de zon sneller opkomen. Wie blijft hangen wacht op de klok. */
  licht(tijd: number): number {
    const op = (t: number) => { const i = klem(t / PAS, 0, this.weg.length - 1), a = Math.floor(i), b = Math.min(this.weg.length - 1, a + 1); return this.weg[a] + (this.weg[b] - this.weg[a]) * (i - a); };
    let p = 0; for (let i = 0; i < 6; i++) p += op(tijd - i * 0.4) / 6; return klem(Math.max(p / BANEN[0].lengte, (tijd / ACCU) * 0.85));
  }
  klok(deel: number) { const m = Math.floor(uurOp(deel) * 60 + 1e-6); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }

  door(was: Vector3, nu: Vector3) {
    if (TONEEL.open < 0.5 || TONEEL.dicht >= 0) return false; const a = r1.copy(was).sub(HART).dot(NEUS), b = r2.copy(nu).sub(HART).dot(NEUS); if (a === b || a > 0 === b > 0) return false; // van beide kanten goed
    return r1.copy(was).lerp(nu, a / (a - b)).distanceTo(HART) < P.straal * krimp() + 0.45;
  }
  doel(pos: Vector3) { return TONEEL.open >= 0 && TONEEL.dicht < 0 ? { doe: TONEEL.twaalf >= 0 ? zeg('Nu! Nog voor de twaalfde slag door', 'Now! Through before the twelfth stroke') : zeg('Voor twaalf uur door', 'Before twelve, through'), wat: zeg('De tijdpoort', 'The time gate'), ver: pos.distanceTo(HART) } : null; }
  duw(t: Toestand) {
    const q = schip(); if (!q || t.pos.y > 8.6) return false; const c = Math.cos(q.hoek), d = Math.sin(q.hoek), dx = t.pos.x - q.x, dy = -t.pos.z - q.y, l = dx * c + dy * d, z = -dx * d + dy * c, half = TEGENLIGGER.lang / 2 + 0.7, breed = 1.55 + 0.45; if (Math.abs(l) > half || Math.abs(z) > breed) return false;
    const k = z < 0 ? -1 : 1, uit = (breed - Math.abs(z)) * k, v = (t.vel.x * -d - t.vel.z * c) * k; t.pos.x += -d * uit; t.pos.z -= c * uit; if (v < 2.5) { t.vel.x += -d * k * (2.5 - v); t.vel.z -= c * k * (2.5 - v); } return true;
  }
  knap(t: Toestand) {
    const x = t.pos.x, y = -t.pos.z, h = t.pos.y, doe = (id: string, naam: string, punten: number) => { this.gehad.add(id); return { naam, punten }; }, mag = (id: string) => !this.gehad.has(id);
    if (mag('poort') && TONEEL.poort > 0) { const [u, z] = inPoort(x, y); if (u < -6.5 && u > -14 && Math.abs(z) < 2.6 && h < 6) return doe('poort', zeg('Onder het valhek door', 'Under the portcullis'), 200); }
    if (mag('mast') && TONEEL.kade > 0) { const g = giek(), a = g.hoek + g.slinger, d = Math.hypot(x - MASTKRAAN.x - Math.cos(a) * MASTKRAAN.reik, y - MASTKRAAN.y - Math.sin(a) * MASTKRAAN.reik); if (d < 5 && h < g.last) return doe('mast', zeg('Onder de mast door', 'Under the mast'), 200); }
    if (mag('schip') && TONEEL.haven > 0) { const q = schip()!, dx = x - q.x, dy = y - q.y, l = dx * Math.cos(q.hoek) + dy * Math.sin(q.hoek), z = -dx * Math.sin(q.hoek) + dy * Math.cos(q.hoek); if (l < -TEGENLIGGER.lang * 0.3 && l > -TEGENLIGGER.lang) { this.gehad.add('schip'); if (Math.abs(z) < 4.2 && h < 8) return doe('schip', zeg('Rakelings langs het zeil', 'Right past the sail'), 300); } }
    for (const w of WASLIJNEN) if (mag('was') && h < w.h - 0.2 && Math.abs((x - w.x) * Math.cos(w.a) + (y - w.y) * Math.sin(w.a)) < w.b && Math.abs(-(x - w.x) * Math.sin(w.a) + (y - w.y) * Math.cos(w.a)) < 0.6) return doe('was', zeg('Onder de was door', 'Under the washing'), 200);
    if (mag('sluis') && h < 4.7 && Math.hypot(x - 40.5, y + 150) < 2.5) return doe('sluis', zeg('Onder de sluisdeur', 'Under the sluice gate'), 200);
    if (mag('kerk') && h > 12 && h < 27 && Math.hypot(x - KERK.x, y - KERK.y) < 9.6) return doe('kerk', zeg('Rakelings langs de Sint-Jan', 'Right past the Sint-Jan'), 300);
    return null;
  }
  get winst() { return this.nu >= SLAAT || TONEEL.twaalf >= 0 ? 0 : (MINUTEN / 60 / (UUR.tot - UUR.van)) * (ACCU - SLAGEN); }
  haast(deel: number): 0 | 1 | 2 { return deel >= SLAAT ? 2 : uurOp(deel) >= UUR.tot - 1 ? 1 : 0; }
  readonly kop = { thuis: zeg('Op tijd thuis', 'Home in time'), accu: zeg('Te laat', 'Too late') };
  readonly tekst = { winst: zeg(`${MINUTEN} min terug`, `${MINUTEN} min back`), bijna: zeg('Bijna twaalf uur. Naar de tijdpoort!', 'Almost twelve. To the time gate!'), over: zeg('De twaalfde slag. De poort is dicht', 'The twelfth stroke. The gate has closed'), opnieuw: zeg('Probeer het nog eens', 'Try again'), slot: zeg('Tijdpoort', 'Time gate'), merk: zeg('Op tijd', 'On time') };
}
export const VERLOOP = new Verhaal();
