// De dienstregeling: twee treinen, elk met drie bakken. Buiten het station ligt er één spoor, dus ze wachten op elkaar bij het perron. Komt er een drone langs het station gevlogen, dan vertrekt de trein naar het zuiden op dat moment, en blijft hij naast hem rijden tot over het viaduct.
import type { Doos } from './hef';
import { bijSpoorY, NAARNOORD, NAARZUID, opSpoor, OVERWEG_Y, type Spoor } from './spoorlijn';

/** Een bak is 21,4 meter; de trein bestaat uit drie. */
export const TREIN = { delen: 3, deel: 21.4 } as const;
export const HALF = (TREIN.delen * TREIN.deel) / 2;
/** Verder weg wordt een trein niet getekend; dan mag hij ook van plek wisselen. */
export const ZICHT = 430;
type Fase = 'weg' | 'komt' | 'staat' | 'gaat';
/** `s` is het midden van de trein op zijn spoor, `v` in meters per seconde, `deur` van 0 (dicht) tot 1 (open), `mee`: rijdt nu met een drone mee. */
export interface Trein { lijn: Spoor; s: number; v: number; a: number; fase: Fase; tijd: number; deur: number; mee: boolean }
const PERRON = 165, KALM = 21, TREK = 1.15, REM = 0.95;
const maak = (lijn: Spoor): Trein => ({ lijn, s: 0, v: 0, a: 0, fase: 'weg', tijd: 0, deur: 0, mee: false });
export const ZUID = maak(NAARZUID), NOORD = maak(NAARNOORD), TREINEN = [ZUID, NOORD] as const;
const STOP = [bijSpoorY(NAARZUID, PERRON), bijSpoorY(NAARNOORD, PERRON)] as const, EIND = [NAARZUID.lang - HALF - 1, NAARNOORD.lang - HALF - 1] as const;
/** De overweg: `boom` 0 is open en 1 is dicht; `rood` zolang de lichten knipperen. */
export const OVERWEG = { boom: 0, rood: false, tijd: 0 };
export const treinY = (t: Trein, langs = 0) => opSpoor(t.lijn, t.lijn.y, t.s + langs);
/** Waar een bak is: het midden, de draai om de as en de helling. `i`: 0 is de voorste. */
export function bak(t: Trein, i: number) { const l = t.lijn, m = t.s + (1 - i) * TREIN.deel, h = TREIN.deel / 2 - 2.6, op = (r: Float32Array, d: number) => opSpoor(l, r, m + d), xa = op(l.x, -h), ya = op(l.y, -h), ha = op(l.h, -h), xb = op(l.x, h), yb = op(l.y, h), hb = op(l.h, h); return { x: (xa + xb) / 2, y: (ya + yb) / 2, h: (ha + hb) / 2, w: Math.atan2(xb - xa, -(yb - ya)), helling: Math.atan2(hb - ha, 2 * h) }; }
/** De treinen als blokken, voor wie er in de buurt van `x`, `y` tegenaan zou kunnen vliegen. */
const BLOKKEN: Doos[] = [0, 1, 2, 3, 4, 5].map(() => ({ x: 0, y: 0, z: 0, c: 1, s: 0, lo: [-1.46, -0.85, -10.6], hi: [1.46, 3.95, 10.6] })), NIETS: Doos[] = [], bij: Doos[] = [];
export function treinDozen(x: number, y: number): readonly Doos[] {
  if (x > -400 || x < -640) return NIETS; bij.length = 0;
  TREINEN.forEach((t, n) => { if (t.fase === 'weg' || Math.abs(treinY(t) - y) > 90) return; for (let i = 0; i < TREIN.delen; i++) { const b = bak(t, i), d = BLOKKEN[n * TREIN.delen + i]; d.x = b.x; d.y = b.h; d.z = -b.y; d.c = Math.cos(b.w); d.s = Math.sin(b.w); bij.push(d); } }); return bij;
}

/** Terug naar het begin: de trein naar het zuiden staat bij het perron, de andere is onderweg. */
export function treinTerug() { Object.assign(ZUID, { s: STOP[0], v: 0, a: 0, fase: 'staat', tijd: 0, deur: 1, mee: false }); Object.assign(NOORD, { s: bijSpoorY(NAARNOORD, -420), v: KALM, a: 0, fase: 'komt', tijd: 0, deur: 0, mee: false }); Object.assign(OVERWEG, { boom: 0, rood: false, tijd: 0 }); }
treinTerug();

const oud = { x: 0, y: 0, ok: false }; let snelheid = 0; // hoe hard de drone naar het zuiden vliegt
const wissel = (t: Trein, f: Fase) => { t.fase = f; t.tijd = 0; };
/** Kan niemand de treinen nu zien? */
const buitenBeeld = (oog: { x: number; y: number }) => TREINEN.every(t => t.fase === 'weg' || [-HALF, HALF].every(d => Math.hypot(opSpoor(t.lijn, t.lijn.x, t.s + d) - oog.x, treinY(t, d) - oog.y) > ZICHT + 5));
let geroepen = false;

/** Zet de treinen `dt` seconden verder. `drone`: waar de drone is op de kaart, `oog`: waar de camera staat. */
export function treinStap(dt: number, drone: { x: number; y: number; h: number } | null, oog: { x: number; y: number }) {
  if (drone && oud.ok && dt > 0) { const v = (oud.y - drone.y) / dt; if (Math.abs(v) < 60) snelheid += (v - snelheid) * Math.min(1, dt * 3); } else snelheid = 0; oud.ok = !!drone;
  // komt de drone over de Kerkweg-Oost naar het station, dan zorgt de verkeersleiding dat er straks een trein klaarstaat
  if (drone && drone.x < -60 && oud.x >= -60 && drone.y > 150 && drone.y < 340 && buitenBeeld(oog)) { Object.assign(ZUID, { s: bijSpoorY(NAARZUID, 470), v: 17, a: 0, fase: 'komt', tijd: 0, deur: 0, mee: false }); Object.assign(NOORD, { s: bijSpoorY(NAARNOORD, -400), v: KALM, a: 0, fase: 'komt', tijd: 0, deur: 0, mee: false }); geroepen = true; }
  if (drone) { oud.x = drone.x; oud.y = drone.y; if (drone.x > 0 || drone.y < -420) geroepen = false; }
  const langs = !!drone && Math.abs(opSpoor(NAARZUID, NAARZUID.x, bijSpoorY(NAARZUID, drone.y)) - drone.x) < 62 && drone.h < 60;
  TREINEN.forEach((t, i) => {
    t.tijd += dt; t.a = 0; const ander = TREINEN[1 - i], zuid = i === 0;
    if (t.fase === 'weg') { // het enkele spoor moet vrij zijn; de trein naar het noorden komt pas als de andere er is
      const vrij = zuid ? ander.fase === 'weg' || (ander.fase === 'staat' && t.tijd > 99) : ander.fase === 'staat' || ander.fase === 'komt'; if (vrij && t.tijd > (zuid ? 7 : 34)) { t.s = HALF + 1; t.v = KALM; wissel(t, 'komt'); }
    } else if (t.fase === 'komt') {
      const rest = STOP[i] - t.s, mag = Math.sqrt(2 * REM * Math.max(0, rest)); t.a = Math.max(-1.3, Math.min(TREK, (Math.min(KALM, mag) - t.v) / Math.max(dt, 0.02))); if (rest < 0.25 && t.v < 0.8) { t.v = 0; t.a = 0; wissel(t, 'staat'); }
    } else if (t.fase === 'staat') {
      t.deur = Math.min(1, Math.max(0, t.deur + (t.tijd > 0.8 ? dt / 1.4 : 0)));
      const vrij = zuid ? ander.fase === 'staat' || (ander.fase === 'komt' && treinY(ander, -HALF) > -228) : ander.fase !== 'komt';
      const nu = zuid ? (langs && drone!.y < 262 && drone!.y > 40 && snelheid > 2 ? t.tijd > 2.5 : !geroepen && t.tijd > 26 && ander.fase === 'staat' && ander.tijd > 6) : t.tijd > 19; if (vrij && nu) { wissel(t, 'gaat'); t.mee = zuid && langs; }
    } else {
      t.deur = Math.max(0, t.deur - dt / 1.1); let doel = KALM; if (t.mee) { const dy = treinY(t, HALF) - (drone ? drone.y : 1e3); if (!langs || snelheid < 3 || dy > 230 || dy < -90 || treinY(t) < -520) t.mee = false; else doel = Math.min(28, Math.max(4, snelheid + 0.42 * (dy + 12))); } // de neus blijft een meter of twaalf voor de drone uit
      t.a = t.deur > 0.25 ? 0 : Math.max(-REM, Math.min(t.mee ? 1.75 : TREK, (doel - t.v) * 1.4)); if (t.s >= EIND[i]) { t.v = 0; wissel(t, 'weg'); }
    }
    if (t.fase !== 'weg' && t.fase !== 'staat') { t.v = Math.max(0, t.v + t.a * dt); t.s = Math.min(EIND[i], t.s + t.v * dt); }
  });
  // de overweg gaat dicht als er een trein binnen een seconde of negen komt, en open zodra de laatste bak voorbij is
  const dicht = TREINEN.some(t => { if (t.fase === 'weg') return false; const w = bijSpoorY(t.lijn, OVERWEG_Y), tot = w - t.s - HALF; return tot < 0 ? t.s - HALF < w + 4 : t.fase === 'staat' ? t === NOORD && t.tijd > 11 && ZUID.fase !== 'komt' : tot < Math.max(60, t.v * 9.5) && !(t === ZUID ? false : t.fase === 'komt'); });
  if (dicht !== OVERWEG.rood) { OVERWEG.rood = dicht; OVERWEG.tijd = 0; } OVERWEG.tijd += dt; OVERWEG.boom = dicht ? (OVERWEG.tijd > 2.2 ? Math.min(1, OVERWEG.boom + dt / 3.6) : OVERWEG.boom) : Math.max(0, OVERWEG.boom - dt / 3);
}
