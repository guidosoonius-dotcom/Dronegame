// De stand van de hefbrug en het schip dat erop wacht. Zuivere rekenkunde: het beeld (src/waddinxveen/beeld/hef.ts), het verkeer en de botsingen (src/waddinxveen/sim/botsing.ts) lezen allemaal deze ene stand.
import { BRUG, CONTRA, VAL } from './hefbrug';
import { HOOG } from './helling';

/** Midden van de Gouwe, van zuid naar noord. */
export const GOUWE: readonly (readonly [number, number])[] = [[111.5, -775], [105.2, -715], [104.8, -670], [107.8, -625], [114.2, -580], [121, -535], [126, -475], [128.5, -430], [129.2, -385], [128.5, -340], [133.2, -295], [140.8, -250], [148.5, -205], [156.5, -160], [164.2, -115], [171.5, -70], [181, -25], [187.8, 20], [191.4, 65], [194, 110], [196.6, 146], [198.8, 170], [204, 194], [212, 224], [218.6, 252], [220.6, 278], [218.4, 306], [211.5, 342], [209, 380], [210.4, 425], [219, 462], [232, 502], [239, 550], [244.5, 594], [250.8, 638], [257, 682], [265.8, 726], [273.8, 756], [283.8, 785]];
const LENGTES = GOUWE.reduce<number[]>((l, p, i) => { l.push(i ? l[i - 1] + Math.hypot(p[0] - GOUWE[i - 1][0], p[1] - GOUWE[i - 1][1]) : 0); return l; }, []);
export const GOUWELANG = LENGTES[LENGTES.length - 1];
/** Plek op de rivier: s meter vanaf het zuiden, `rechts` meter uit het midden, met de vaarrichting. */
export function opGouwe(s: number, rechts = 0): { x: number; y: number; hoek: number } {
  const v = Math.max(0, Math.min(GOUWELANG - 0.01, s)); let i = 1; while (LENGTES[i] < v) i++; const t = (v - LENGTES[i - 1]) / (LENGTES[i] - LENGTES[i - 1]), q = (j: number) => GOUWE[Math.max(0, Math.min(GOUWE.length - 1, j))], [a, b, c, d] = [q(i - 2), q(i - 1), q(i), q(i + 1)];
  const k = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3), r = (n: 0 | 1) => 0.5 * (c[n] - a[n] + 2 * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t + 3 * (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t), hoek = Math.atan2(r(1), r(0));
  return { x: k(0) + Math.sin(hoek) * rechts, y: k(1) - Math.cos(hoek) * rechts, hoek };
}
/** Hoe ver je op de rivier bent bij deze hoogte op de kaart. */
export function bijY(y: number): number { let i = 1; while (i < GOUWE.length - 1 && GOUWE[i][1] < y) i++; const t = (y - GOUWE[i - 1][1]) / (GOUWE[i][1] - GOUWE[i - 1][1]); return LENGTES[i - 1] + t * (LENGTES[i] - LENGTES[i - 1]); }

export type Fase = 'dicht' | 'bel' | 'sluit' | 'op' | 'open' | 'neer' | 'vrij';
/** `h`: hoeveel meter het dek omhoog staat. `bomen`: per slagboom (zie BOMEN in hefbrug.ts) 0 open en 1 dicht. `voor`: er komt een drone aan, er mag vast niemand meer de brug op.
 *  Het verkeer (verkeer.ts) vult in: `onder`, welke bomen nog niet kunnen zakken omdat er iemand onderdoor moet, en `bezet`, of er nog iemand op het val is. */
export const HEF = { h: 0, bomen: [0, 0, 0, 0], snel: 0, fase: 'dicht' as Fase, tijd: 0, rust: 9, voor: false, onder: [false, false, false, false], bezet: false };
const DOEL = 24, VAART = 3.7, TREK = 1.6, BRUGPLEK = bijY(BRUG.y);

/** Een duwschip met zand. Het komt uit het zuiden, wacht voor de brug en vaart door als het dek hoog genoeg hangt. */
export const SCHIP = { lang: 58, breed: 8.2, rechts: 6.2, s: BRUGPLEK - 26 - 29, v: 0, wacht: 0 };
const WACHTPLEK = BRUGPLEK - 26 - SCHIP.lang / 2, BEGIN = WACHTPLEK - 330, EIND = GOUWELANG - 60;
const voorbij = () => SCHIP.s - SCHIP.lang / 2 > BRUGPLEK + 14, nadert = () => SCHIP.s + SCHIP.lang / 2 > BRUGPLEK - 60 && !voorbij();

/** Komt hier een drone laag over het water op de brug af? */
export function roept(x: number, y: number, h: number): boolean { if (h > 17 || Math.abs(y - BRUG.y) > 175) return false; const m = opGouwe(bijY(y)); return Math.abs(x - m.x) < 21; }

/** Komt er van verder weg een laag over de rivier aanvliegen? Dan is de brug op tijd leeg. */
let afstand = 0, nadert_ = 0;
function voorbode(dt: number, drone: { x: number; y: number; h: number } | null) {
  if (!drone || dt <= 0) { nadert_ = 0; afstand = 0; return false; } const d = Math.abs(drone.y - BRUG.y), v = afstand ? (afstand - d) / dt : 0; afstand = d; if (Math.abs(v) < 60) nadert_ += (v - nadert_) * Math.min(1, dt * 2.5);
  return d < 330 && d > 40 && drone.h < 26 && nadert_ > 3 && Math.abs(drone.x - opGouwe(bijY(drone.y)).x) < 27;
}

/** Zet de brug en het schip `dt` seconden verder. `drone`: waar de drone is (kaart), `oog`: waar de camera staat, zodat een schip nooit in beeld verdwijnt. */
export function hefStap(dt: number, drone: { x: number; y: number; h: number } | null, oog: { x: number; y: number }) {
  const B = HEF, S = SCHIP; B.tijd += dt; B.rust += dt; const naar = (f: Fase) => { B.fase = f; B.tijd = 0; }, vraag = !!drone && roept(drone.x, drone.y, drone.h), schip = S.v < 0.2 && nadert() ? (S.wacht += dt) > 40 : false; B.voor = voorbode(dt, drone);
  if (B.fase === 'dicht') { if ((vraag && B.rust > 4) || (schip && B.rust > 12)) naar('bel'); }
  else if (B.fase === 'bel') { if (B.tijd > 1.1) naar('sluit'); }
  else if (B.fase === 'sluit') { if (B.bomen[0] >= 1 && B.bomen[3] >= 1 && !B.bezet) naar('op'); }
  else if (B.fase === 'open') { if (B.tijd > 7 && !vraag && !(nadert() && S.v > 0.05)) naar('neer'); }
  else if (B.fase === 'neer' && vraag && B.h > 3) naar('op');
  else if (B.fase === 'vrij' && B.bomen.every(b => b <= 0)) { naar('dicht'); B.rust = 0; }
  for (let i = 0; i < 4; i++) if (B.fase === 'vrij') B.bomen[i] = Math.max(0, B.bomen[i] - dt / 2.6); else if (B.fase !== 'dicht' && B.fase !== 'bel' && !B.onder[i]) B.bomen[i] = Math.min(1, B.bomen[i] + dt / 2.2); // een boom zakt pas als er niemand onder staat
  if (B.fase === 'op' || B.fase === 'neer') {
    const doel = B.fase === 'op' ? DOEL : 0, rest = Math.abs(doel - B.h), wil = Math.sign(doel - B.h) * Math.min(VAART, Math.sqrt(2 * TREK * rest) + 0.05); B.snel += Math.max(-TREK * dt * 1.6, Math.min(TREK * dt * 1.6, wil - B.snel)); B.h = Math.max(0, Math.min(DOEL, B.h + B.snel * dt));
    if (rest < 0.03) { B.h = doel; B.snel = 0; naar(doel ? 'open' : 'vrij'); }
  } else B.snel = 0;
  // het schip
  const mag = voorbij() || S.s < WACHTPLEK - 0.5 || (B.h > 9 && B.fase !== 'neer') || S.s > WACHTPLEK + 24, rem = S.s < WACHTPLEK && !(B.h > 9 && B.fase !== 'neer') ? Math.sqrt(2 * 0.22 * Math.max(0, WACHTPLEK - S.s)) : 9, doel = mag ? Math.min(voorbij() ? 4.4 : 3.6, rem) : 0;
  S.v += Math.max(-0.5 * dt, Math.min(0.42 * dt, doel - S.v)); S.v = Math.max(0, S.v); S.s += S.v * dt; if (S.v > 0.3) S.wacht = 0;
  const p = opGouwe(S.s), weg = Math.hypot(p.x - oog.x, p.y - oog.y); if (S.s > EIND || (S.s > BRUGPLEK + 260 && weg > 420)) { const q = opGouwe(BEGIN); if (S.s > EIND || Math.hypot(q.x - oog.x, q.y - oog.y) > 260) { S.s = BEGIN; S.v = 3.2; S.wacht = 0; } }
}
/** Terug naar het begin: de brug dicht en het schip voor de brug. */
export function hefTerug() { Object.assign(HEF, { h: 0, bomen: [0, 0, 0, 0], snel: 0, fase: 'dicht', tijd: 0, rust: 9, voor: false, onder: [false, false, false, false], bezet: false }); Object.assign(SCHIP, { s: WACHTPLEK, v: 0, wacht: 0 }); }

/** Iets wat beweegt en waar je tegenaan kunt vliegen: een blok met een eigen draai. Middelpunt en hoeken in meters, x naar het oosten en z naar het zuiden. */
export interface Doos { x: number; y: number; z: number; c: number; s: number; lo: readonly [number, number, number]; hi: readonly [number, number, number] }
const doos = (lo: Doos['lo'], hi: Doos['hi'], x: number = BRUG.x, y: number = HOOG, z: number = -BRUG.y, hoek: number = BRUG.hoek): Doos => ({ x, y, z, c: Math.cos(hoek), s: Math.sin(hoek), lo, hi });
const L = VAL.lang, W = VAL.breed, T = 4.74, DEK = [doos([-9, VAL.onder, -7.2], [9, 0.03, 7.2]), ...[-1, 1].flatMap(f => [doos(f < 0 ? [-L, VAL.onder, -W] : [9, VAL.onder, -W], f < 0 ? [-9, 0.03, W] : [L, 0.03, W]), doos([-8.9, 0, f * T - 0.2], [8.9, VAL.vak + 0.2, f * T + 0.2]), doos([-L, 0, f * T - 0.2], [-8.9, VAL.vak * 0.6, f * T + 0.2]), doos([8.9, 0, f * T - 0.2], [L, VAL.vak * 0.6, f * T + 0.2]), doos([-9, 0, f * 6.98 - 0.12], [9, 1.18, f * 6.98 + 0.12]), doos([-L, 0, f * 7.5 - 0.3], [-9, 1.18, f * 7.5 + 0.3]), doos([9, 0, f * 7.5 - 0.3], [L, 1.18, f * 7.5 + 0.3])])];
const GEWICHT = [-1, 1].map(e => doos([e * CONTRA.u - CONTRA.dik - 0.07, -CONTRA.hoog, -CONTRA.breed], [e * CONTRA.u + CONTRA.dik + 0.07, CONTRA.hoog + 0.1, CONTRA.breed]));
const ROMP = [doos([-29, -1, -4.1], [29, 1.9, 4.1]), doos([-27, 1.9, -2.6], [-21, 6.1, 2.6]), doos([-18.5, 1.9, -3], [19.5, 2.8, 3])], ALLES = [...DEK, ...GEWICHT, ...ROMP];
/** Alle bewegende blokken, op de plek waar ze nu zijn. */
export function dozen(): readonly Doos[] {
  for (const d of DEK) d.y = HOOG + HEF.h; for (const d of GEWICHT) d.y = HOOG + CONTRA.h - HEF.h; const p = opGouwe(SCHIP.s, SCHIP.rechts); for (const d of ROMP) { d.x = p.x; d.y = -1.1; d.z = -p.y; d.c = Math.cos(p.hoek); d.s = Math.sin(p.hoek); } return ALLES;
}
