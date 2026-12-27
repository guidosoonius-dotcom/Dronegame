// De lage kant van het Gouweplein: de keermuren met hun hekken, de brede trap met de grijze stenen helling ernaast, twee plantenbakken met een wit puntdak, de liftschacht, en de twee ingangen van de parkeergarage.
// Tussen de lage grond en het plein zit drieënhalve meter; de vorm van de grond staat in laagte.ts. Wat hier `y` heet is noord op de kaart, tenzij het over hoogte gaat.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { opGevel, type P } from '../../stad/gevelhulp';
import { strepen, tekst, tekstBreed } from '../../stad/letters';
import { bankHoogte, DIEP, HAL, hoogte, MUUR, ONDER, TRAP, trapOost, trapWest, trede, TREDEN, type XY } from './laagte';
import { schijf } from './rondje';
import { HAAG } from './steen';

const L = -DIEP, DEK = 4.6, STEEN: Kleur = [108, 80, 71], RAND: Kleur = [150, 147, 141], STAAL: Kleur = [96, 102, 108], WIT: Kleur = [238, 236, 228], GEEL: Kleur = [232, 188, 40], LICHT: Kleur = [255, 240, 206];
/** Een punt op de kaart als plek in de wereld. */
const W = ([x, y]: XY, h: number): P => [x, h, -y], meng = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Een plat vlak op hoogte `h`, of een schuin vlak met per hoek een hoogte; de goede kant komt vanzelf boven. */
function vloer(b: Bouwer, rand: XY[], h: number | number[]) { const op = rand.reduce((s, [x, y], i) => { const [p, q] = rand[(i + 1) % rand.length]; return s + x * q - p * y; }, 0) > 0, v = rand.map((p, i) => W(p, typeof h === 'number' ? h : h[i])); b.vlak(...(op ? v : v.reverse())); }

/** Een muur van paarsbruine steen met een grijze dekrand; de lage kant is rechts als je van `a` naar `b` loopt. */
function keermuur(k: Bouwer, a: XY, b: XY, van = L - 0.1, tot = 0, dek = true) { const w = opGevel(k, a, b); k.verf(STEEN, MAT.baksteen).vlak([0, van, 0], [w, van, 0], [w, tot, 0], [0, tot, 0]); if (dek) k.verf(RAND, MAT.steen).blok(-0.03, tot - 0.03, -0.42, w + 0.03, tot + 0.1, 0.06); k.zet(); return w; }
function keermuren(k: Bouwer) {
  const poort = ONDER.plein; keermuur(k, MUUR[0], MUUR[1]); keermuur(k, [-414.3, -258], [-413.35, -257.9], L - 0.1, 0.05, false); for (const i of [6, 7, 8, 9, 10, 11, 15, 16, 17, 19, 20]) keermuur(k, MUUR[i], i === 11 ? [-376.5, -233.62] : MUUR[i + 1]);
  const a = MUUR[18], b = MUUR[19], t = (x: number) => meng(a, b, (x - a[0]) / (b[0] - a[0])); keermuur(k, a, t(poort[0])); keermuur(k, t(poort[2]), b); keermuur(k, t(poort[0]), t(poort[2]), -0.72);
}
/** Een open hek: palen, een bovenleuning en vier dunne regels. */
function hek(k: Bouwer, los: Bouwer, lijn: XY[]) {
  k.zet(); los.zet(); for (let i = 0; i < lijn.length - 1; i++) { const [a, b] = [lijn[i], lijn[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6)); k.verf(STAAL).staaf(W(a, 1.06), W(b, 1.06), 0.032, 5); los.verf(STAAL); for (const h of [0.2, 0.42, 0.64, 0.86]) los.staaf(W(a, h), W(b, h), 0.012, 3); for (let j = i ? 1 : 0; j <= n; j++) k.staaf(W(meng(a, b, j / n), 0), W(meng(a, b, j / n), 1.06), 0.026, 4); }
}

/** Een plantenbak met schuine wanden om een punt: de rand loopt tegen de klok in. Op het eind ligt een plat wit puntdak, waar licht en lucht door naar beneden gaat. */
function bak(k: Bouwer, los: Bouwer, rand: XY[], kap: XY[], top: number) {
  rand.forEach((a, i) => { const b = rand[(i + 1) % rand.length]; keermuur(k, a, b, L - 0.1, 1); }); k.verf([98, 76, 58], HAAG); vloer(k, rand, 0.98); const c = kap.reduce((s, p) => [s[0] + p[0] / kap.length, s[1] + p[1] / kap.length], [0, 0]) as XY; k.verf([236, 238, 240], MAT.glans);
  kap.forEach((a, i) => { const b = kap[(i + 1) % kap.length], w = opGevel(k, a, b); k.vlak([0, 0.96, 0], [w, 0.96, 0], [w, 1.3, 0], [0, 1.3, 0]); k.zet().drie(W(a, 1.3), W(b, 1.3), W(c, top)); }); los.zet();
}

/** Verf op de tegels en de treden: korte stukjes, elk op de hoogte van de trede waar het op ligt. */
function kalk(los: Bouwer, a: XY, b: XY, breed: number, kleur: Kleur) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 0.24)), nx = (-(b[1] - a[1]) / l) * breed / 2, ny = ((b[0] - a[0]) / l) * breed / 2; los.verf(kleur);
  for (let i = 0; i < n; i++) { const p = meng(a, b, i / n), q = meng(a, b, (i + 1) / n), h = hoogte(...meng(p, q, 0.5), trede); if (Math.abs(hoogte(...p, trede) - h) + Math.abs(hoogte(...q, trede) - h) > 0.05 && l > 0.24) continue; vloer(los, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], h + 0.014); }
}
const SCHUIN = Math.atan(-TRAP.scheef), draai = ([x, y]: XY, u: number, v: number): XY => [x + u * Math.cos(SCHUIN) - v * Math.sin(SCHUIN), y + u * Math.sin(SCHUIN) + v * Math.cos(SCHUIN)];
/** Een plek op de trap: `d` treden vanaf boven, en `f` van west (0) naar oost (1). */
const opTrap = (d: number, f: number): XY => meng(trapWest(d), trapOost(d, -TRAP.op * Math.max(0, Math.min(TRAP.treden, d + 0.5))), f);
function schrijf(los: Bouwer, s: string, d: number, f: number, h: number, kleur: Kleur = WIT) { const m = opTrap(d + 0.5, f), b = tekstBreed(s, h, 0.3); for (const [x1, y1, x2, y2] of strepen(s, h, 0.3)) kalk(los, draai(m, x1 - b / 2, y1 - h / 2), draai(m, x2 - b / 2, y2 - h / 2), 0.1, kleur); }

function trap(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); const top = (j: number) => -TRAP.op * j;
  for (let j = 0; j < TRAP.treden; j++) { const a = trapWest(j), b = trapOost(j, top(j)), c = trapOost(j, top(j + 1)); k.verf([132, 88, 76], MAT.baksteen).vlak(W(a, top(j + 1)), W(c, top(j + 1)), W(b, top(j)), W(a, top(j))); const n = 0.13 / TRAP.diep; los.verf([186, 181, 172], MAT.steen); vloer(los, [trapWest(j - n), trapWest(j), trapOost(j, top(j)), trapOost(j - n, top(j))], top(j) + 0.009); }
  // de zijmuur in het westen loopt met de trap mee omlaag
  { const a = trapWest(0), b = trapWest(17.4), w = opGevel(k, a, b), e = top(17.4) + 0.42; k.verf(STEEN, MAT.baksteen).vlak([0, L - 0.1, 0.02], [w, L - 0.1, 0.02], [w, e, 0.02], [0, 0.42, 0.02]).vlak([w, L - 0.1, -0.3], [0, L - 0.1, -0.3], [0, 0.42, -0.3], [w, e, -0.3]).vlak([w, L - 0.1, 0.02], [w, L - 0.1, -0.3], [w, e, -0.3], [w, e, 0.02]).verf(RAND, MAT.steen).vlak([-0.05, 0.5, 0.07], [w + 0.05, e + 0.08, 0.07], [w + 0.05, e + 0.08, -0.35], [-0.05, 0.5, -0.35]).vlak([-0.05, 0.38, 0.07], [w + 0.05, e - 0.04, 0.07], [w + 0.05, e + 0.08, 0.07], [-0.05, 0.5, 0.07]).vlak([w + 0.05, e - 0.04, -0.35], [-0.05, 0.38, -0.35], [-0.05, 0.5, -0.35], [w + 0.05, e + 0.08, -0.35]); k.zet(); }
  // de grijze stenen helling: elke trede eindigt waar hij de helling raakt, dus de rand loopt in zigzag
  const zig: [XY, number][] = [[[-395.26, -256], 0], [trapOost(0, 0), 0]]; for (const { h, rand } of TREDEN) zig.push([rand[3], h], [rand[2], h]); zig.push([trapOost(17, L), L]); const hoek: XY = [-387.65, -256]; k.verf([150, 154, 150], MAT.steen); for (let i = 0; i < zig.length - 1; i++) vloer(k, [hoek, zig[i][0], zig[i + 1][0]], [L, zig[i][1], zig[i + 1][1]]);
  los.verf([112, 116, 113]); for (let y = -256.4; y > -276; y -= 0.42) { const d = (TRAP.boven(-396) - y) / TRAP.diep, j = Math.floor(d), van = d < 0 ? -396 + (-0.6 + 0.235 * (y + 260)) / 0.46 : trapOost(d, -TRAP.op * (j + 1))[0], tot = -396 + (2.9 + 0.235 * (y + 260)) / 0.46; if (tot - van < 0.3) continue; const r: XY[] = [[van + 0.03, y - 0.016], [tot, y - 0.016], [tot, y + 0.016], [van + 0.03, y + 0.016]]; vloer(los, r, r.map(p => bankHoogte(...p) + 0.007)); }
  const buis = (p: P[], n: number) => { k.verf([128, 134, 138], MAT.glans); for (const h of [0.95, 0.62]) for (let i = 0; i < p.length - 1; i++) k.staaf([p[i][0], p[i][1] + h, p[i][2]], [p[i + 1][0], p[i + 1][1] + h, p[i + 1][2]], 0.026, 5); for (let i = 0; i <= n; i++) { const t = (i / n) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(t)), u = t - j, q = p[j].map((v, m) => v + (p[j + 1][m] - v) * u) as P; k.staaf([q[0], q[1] - 0.12, q[2]], [q[0], q[1] + 0.95, q[2]], 0.026, 5); } };
  for (const [f, d0, d1] of [[0.44, -0.7, 8.4], [0.5, 7.8, 17.8]]) { const h = (d: number) => Math.max(L, Math.min(0, -TRAP.op * (d + 0.5))); buis([W(opTrap(d0, f), h(d0)), ...(d0 < 0 ? [W(opTrap(0, f), 0)] : []), ...(d1 > 17 ? [W(opTrap(17, f), L)] : []), W(opTrap(d1, f), h(d1))], 4); }
  for (const [x, y] of [[-393.9, -258], [-391.7, -257.1], [-393.6, -263.4], [-391.2, -261.4]]) buis([W([x, y], bankHoogte(x, y)), W([x, y - 3], bankHoogte(x, y - 3))], 2);
  // het speelparcours: rennen, huppelen en springen
  const ROOD: Kleur = [204, 84, 62]; schrijf(los, 'START', 15, 0.27, 0.56); kalk(los, opTrap(14.35, 0.1), opTrap(14.35, 0.42), 0.13, WIT); for (const [f, s] of [[0.13, 0], [0.24, 0], [0.66, 1], [0.8, 1]]) for (let d = 5; d < 13; d++) kalk(los, opTrap(d + 0.16, f), opTrap(d + 0.84, f), 0.12, s && d % 2 ? ROOD : WIT);
  schrijf(los, 'REN', 3, 0.18, 0.6); schrijf(los, 'REN', 3, 0.74, 0.6); schrijf(los, 'HUPPEL', 6, 0.33, 0.44); schrijf(los, 'HUPPEL', 7, 0.6, 0.36, ROOD); schrijf(los, 'SPRING', 1, 0.24, 0.5); schrijf(los, 'SPRING', 1, 0.72, 0.5); for (let d = 9; d < 13; d++) for (const v of [0.25, 0.7]) kalk(los, opTrap(d + v, 0.31), opTrap(d + v, 0.38), 0.1, ROOD);
  for (const f of [0.24, 0.72]) { const m = opTrap(-1.5, f), boog = (i: number): XY => [m[0] + Math.cos((i / 12) * Math.PI) * 0.8, m[1] + Math.sin((i / 12) * Math.PI) * 0.9]; for (let i = 0; i < 12; i++) kalk(los, boog(i), boog(i + 1), 0.1, [226, 184, 88]); }
}

/** De lift naast de hal: een lichte schacht met een plat wit puntdak, en deuren op allebei de hoogtes. */
function lift(k: Bouwer, los: Bouwer) {
  const x0 = -376.5, x1 = HAL.x0 - 0.02, z0 = 231.5, z1 = 236.8, m = (x0 + x1) / 2; k.zet(); los.zet(); k.verf([230, 224, 206], MAT.pleister).blok(x0, 0, z0, x1, 5.6, z1, 'ob').blok(x0, L + 1.8, 233.6, x1, 0, z1, 'oba').verf(RAND, MAT.steen).blok(x0 - 0.03, L, 233.6, x1, L + 1.8, z1 + 0.03, 'oa').verf([236, 238, 240], MAT.glans).blok(x0 - 0.3, 5.6, z0 - 0.3, x1 + 0.1, 5.86, z1 + 0.3, 'b');
  const T: P = [m, 6.7, (z0 + z1) / 2], H: P[] = [[x0 - 0.3, 5.86, z1 + 0.3], [x1 + 0.1, 5.86, z1 + 0.3], [x1 + 0.1, 5.86, z0 - 0.3], [x0 - 0.3, 5.86, z0 - 0.3]]; H.forEach((p, i) => k.drie(p, H[(i + 1) % 4], T));
  for (const [a, b, h] of [[[x1, -z0], [x0, -z0], 0], [[x0, -z1], [x1, -z1], L]] as [XY, XY, number][]) { const w = opGevel(k, a, b), c = w / 2; opGevel(los, a, b); k.verf([150, 156, 160], MAT.glans).blok(c - 0.75, h, 0, c + 0.75, h + 2.4, 0.06, 'oa'); los.verf([112, 118, 124], MAT.glans).blok(c - 0.6, h + 0.02, 0.06, c - 0.01, h + 2.2, 0.08, 'oa').blok(c + 0.01, h + 0.02, 0.06, c + 0.6, h + 2.2, 0.08, 'oa').verf([255, 190, 96], MAT.lamp).blok(c + 0.95, h + 1.1, 0, c + 1.03, h + 1.25, 0.04, 'oa').verf([32, 84, 160]).blok(c - 1.55, h + 1.7, 0, c - 1.05, h + 2.2, 0.04, 'oa').verf(WIT, MAT.glans); tekst(los, 'P', c - 1.3, h + 1.8, 0.05, 0.3, 0.3, 0.09); }
  const w = opGevel(k, [x0, -233.8], [x0, -z1]); k.verf([66, 78, 84], MAT.ruit).blok(w - 1.7, L + 2.1, 0, w - 0.7, 5.1, 0.03, 'oa').verf([120, 126, 130]); for (let y = L + 2.1; y < 5.2; y += 1.2) k.blok(w - 1.74, y - 0.03, 0, w - 0.66, y + 0.03, 0.06, 'a'); k.zet(); los.zet();
}

/** Een ingang van de garage: een donkere ruimte onder het plein met buislampen, een gele hoogtebalk en rood-witte palen. */
function garage(k: Bouwer, los: Bouwer, [x0, y0, x1, y1]: readonly [number, number, number, number], voor: number, top: number) {
  const z = -voor, d = -y1; void y0; k.zet(); los.zet(); k.verf([92, 88, 83], MAT.pleister).vlak([x0, L + 0.012, z], [x1, L + 0.012, z], [x1, L + 0.012, d], [x0, L + 0.012, d]).verf([70, 67, 64], MAT.pleister).vlak([x0, top, d], [x1, top, d], [x1, top, z], [x0, top, z]).vlak([x0, L, z], [x0, L, d], [x0, top, d], [x0, top, z]).vlak([x1, L, d], [x1, L, z], [x1, top, z], [x1, top, d]).verf([34, 33, 33]).vlak([x0, L, d], [x1, L, d], [x1, top, d], [x0, top, d]);
  los.verf(LICHT, MAT.lamp); for (const f of [0.25, 0.75]) for (let i = 0; i < 3; i++) { const x = x0 + (x1 - x0) * f, q = z - 1.6 - i * 2.4; los.blok(x - 0.06, top - 0.09, q - 0.7, x + 0.06, top - 0.03, q + 0.7, 'b'); } los.verf([226, 226, 218]); for (let q = z - 0.4; q > d + 1; q -= 1.8) vloer(los, [[(x0 + x1) / 2 - 0.05, -q], [(x0 + x1) / 2 + 0.05, -q], [(x0 + x1) / 2 + 0.05, -q + 0.9], [(x0 + x1) / 2 - 0.05, -q + 0.9]], L + 0.02);
  const n = 14, b = (x1 - x0 - 0.3) / n; for (let i = 0; i < n; i++) k.verf(i === 0 || i === n - 1 || i === 6 || i === 7 ? [34, 34, 36] : GEEL).blok(x0 + 0.15 + i * b, top - 0.34, z + 0.3, x0 + 0.15 + (i + 1) * b, top - 0.12, z + 0.38); k.verf([90, 94, 98]); for (const x of [x0 + 0.5, x1 - 0.5]) k.staaf([x, top - 0.12, z + 0.34], [x, top + 0.3, z + 0.1], 0.025, 4);
  for (const x of [x0 - 0.3, x1 + 0.3]) for (const q of [z + 0.55, z + 1.9]) { k.verf([206, 58, 44]).ring(x, q, 0.07, 0.07, L, L + 0.95, 8, 0.5, true); los.verf(WIT).ring(x, q, 0.076, 0.076, L + 0.3, L + 0.5, 8, 0.5, true).ring(x, q, 0.076, 0.076, L + 0.7, L + 0.88, 8, 0.5, true); }
}
function garages(k: Bouwer, los: Bouwer) {
  const p = ONDER.plein, voor = -215.12; garage(k, los, p, voor, -0.72); // onder het plein, met een smalle berm tussen de rijstroken en een slagboom die openstaat
  { const x = -320.9, z = 216; k.verf([158, 154, 146], MAT.steen).blok(x - 0.3, L, z + 0.8, x + 0.3, L + 0.16, z + 5.6, 'o').verf([226, 182, 52], MAT.glans).blok(x - 0.18, L + 0.16, z + 1.5, x + 0.18, L + 1.25, z + 1.85, 'o'); los.verf([40, 44, 50]).blok(x - 0.19, L + 0.85, z + 1.6, x + 0.19, L + 1.1, z + 1.75, 'ob'); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) los.verf(i % 2 ? [206, 58, 44] : WIT).staaf([x + s * (0.22 + i * 0.05), L + 1.1 + i * 0.42, z + 1.68], [x + s * (0.27 + i * 0.05), L + 1.52 + i * 0.42, z + 1.68], 0.035, 5); }
  // onder de daktuin: een hoge muur met de ingang, luchtroosters voor de garage, en erboven de letters
  const q = ONDER.dek, top = -1.1, A: XY = [-457.35, -258], B: XY = [-414.25, -258], a = q[0] - A[0], b = q[2] - A[0]; garage(k, los, q, -258, top); const w = opGevel(k, A, B); opGevel(los, A, B); k.verf([126, 76, 64], MAT.baksteen); for (const [x0, x1, h] of [[0, a, L - 0.1], [a, b, top], [b, w, L - 0.1]]) k.vlak([x0, h, 0.16], [x1, h, 0.16], [x1, DEK, 0.16], [x0, DEK, 0.16]); for (const [x, s] of [[a, 1], [b, -1]]) k.vlak(...((r: P[]) => (s > 0 ? r : r.reverse()))([[x, L, 0.16], [x, L, -0.1], [x, top, -0.1], [x, top, 0.16]])); k.vlak([a, top, -0.1], [b, top, -0.1], [b, top, 0.16], [a, top, 0.16]);
  k.verf([196, 190, 178], MAT.steen).blok(-0.05, DEK - 0.1, 0, w + 0.05, DEK + 0.12, 0.26, 'a').blok(-0.03, -0.12, 0.1, w + 0.03, 0.12, 0.22, 'a').blok(a - 0.2, L, 0.1, a, top + 0.2, 0.28, 'ao').blok(b, L, 0.1, b + 0.2, top + 0.2, 0.28, 'ao').blok(a, top, 0.1, b, top + 0.2, 0.28, 'a'); k.verf([118, 70, 59], MAT.baksteen); for (let x = 1.1; x < w; x += 4.82) if (x < a - 1 || x > b + 1) k.blok(x - 0.32, L, 0.16, x + 0.32, DEK - 0.1, 0.32, 'ao'); else k.blok(x - 0.32, 0.12, 0.16, x + 0.32, DEK - 0.1, 0.32, 'ao');
  for (let i = 0; i < 9; i++) { const x = 1.1 + i * 4.82 + 0.75; if (x + 3.3 > w) break; k.verf([112, 66, 56], MAT.baksteen).blok(x, 0.75, 0.16, x + 3.3, 3.75, 0.2, 'a'); if (x + 3.3 < a || x > b) { k.verf([52, 54, 56]).blok(x + 0.25, -2.35, 0.16, x + 3.05, -1.15, 0.18, 'a').verf([146, 150, 150]); for (let j = 0; j < 7; j++) k.vlak([x + 0.25, -2.3 + j * 0.17, 0.27], [x + 3.05, -2.3 + j * 0.17, 0.27], [x + 3.05, -2.2 + j * 0.17, 0.19], [x + 0.25, -2.2 + j * 0.17, 0.19]); } }
  schijf(k, a - 1.1, top + 0.2, 0.17, 0.24, 0.42, [36, 84, 158], [226, 226, 222]); k.verf([240, 240, 236], MAT.glans); tekst(k, 'P', a - 1.1, top - 0.04, 0.25, 0.48, 0.3, 0.13); k.zet(); los.zet();
}

/** Twee laadplekken met lichtblauwe tegels bij de portiek, en de nietjes waar de fietsen tegenaan staan. */
function parkeren(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); const x0 = -362, x1 = -351.2, n = 3, b = (x1 - x0) / n; los.verf([150, 176, 204]); for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const t = 0.94 + 0.1 * Math.abs(Math.sin(i * 7.3 + j * 13.1)); los.verf([146 * t, 170 * t, 196 * t]); vloer(los, [[x0 + i * 0.9, -262 + j * 0.9], [x0 + i * 0.9 + 0.885, -262 + j * 0.9], [x0 + i * 0.9 + 0.885, -261.115 + j * 0.9], [x0 + i * 0.9, -261.115 + j * 0.9]], L + 0.012); }
  los.verf(WIT); for (let i = 0; i <= n; i++) vloer(los, [[x0 + i * b - 0.05, -262], [x0 + i * b + 0.05, -262], [x0 + i * b + 0.05, -256.7], [x0 + i * b - 0.05, -256.7]], L + 0.018); k.verf([240, 240, 236], MAT.glans).staaf([x0 + 0.3, L + 0.5, 256.2], [x1 - 0.3, L + 0.5, 256.2], 0.07, 6); for (let x = x0 + 0.5; x < x1; x += 2.45) k.staaf([x, L, 256.2], [x, L + 0.5, 256.2], 0.05, 5);
  for (const x of [x0 + b, x0 + 2 * b]) { k.verf([52, 56, 62], MAT.glans).blok(x - 0.16, L, 255.75, x + 0.16, L + 1.45, 256.02, 'o'); los.verf([120, 220, 140], MAT.lamp).blok(x - 0.1, L + 1.2, 256.02, x + 0.1, L + 1.26, 256.03, 'a').verf([26, 28, 30]).staaf([x + 0.12, L + 0.9, 256.03], [x + 0.2, L + 0.45, 256.3], 0.02, 4); }
  for (const [x, a, e] of REKKEN) { k.verf([160, 166, 170], MAT.glans).staaf([x, L + 0.42, -a], [x, L + 0.42, -e], 0.03, 5); for (let y = a; y >= e; y -= (a - e) / 8) k.staaf([x, L, -y], [x, L + 0.42, -y], 0.025, 4); los.verf([160, 166, 170], MAT.glans); for (let y = a - 0.3; y > e; y -= 0.62) for (const s of [-1, 1]) los.staaf([x, L + 0.4, -y], [x + s * 0.42, L + 0.06, -y], 0.012, 3); }
}
/** Een hoge witte balk dwars over de weg naar de garage, waar te hoge wagens tegenaan komen voor ze bij de ingang zijn. En het lage gebouwtje bij het laadplein. */
function hoogtepoort(k: Bouwer, los: Bouwer) {
  const a: XY = [-335.6, -266.2], b: XY = [-329.8, -275.4]; k.zet(); los.zet(); const w = opGevel(k, a, b); k.zweeft = true; k.verf([236, 235, 230], MAT.glans).blok(-0.2, L + 2.85, -0.27, w + 0.2, L + 3.45, 0.27); k.zweeft = false; for (const x of [0, w]) k.blok(x - 0.17, L - 0.3, -0.17, x + 0.17, L + 2.85, 0.17, 'ob').verf([150, 150, 146], MAT.steen).blok(x - 0.32, L - 0.3, -0.32, x + 0.32, L + 0.1, 0.32, 'o').verf([236, 235, 230], MAT.glans);
  for (const [p, q] of [[a, b], [b, a]] as const) { opGevel(los, p, q); for (let i = 0; i < 18; i++) los.verf(i % 2 ? [38, 38, 40] : GEEL).vlak([(i * w) / 18, L + 2.86, 0.275], [((i + 1) * w) / 18, L + 2.86, 0.275], [((i + 1) * w) / 18, L + 2.98, 0.275], [(i * w) / 18, L + 2.98, 0.275]); }
  k.zet(-311.2, 0, 278.9, 0).verf([206, 204, 197], MAT.steen).blok(-2.8, L - 0.2, -1.7, 2.8, L + 0.12, 2.6, 'o').verf([222, 221, 214], MAT.glans).blok(-2.3, L + 0.12, -1.25, 2.3, L + 1.75, 1.25, 'o').verf([104, 122, 104]); for (const x of [-1.5, 0, 1.5]) k.blok(x - 0.62, L + 0.2, 1.25, x + 0.62, L + 1.62, 1.28, 'oa'); k.zet(); los.zet();
}
/** De fietsenrekken naast de hal: oost, en van noord naar zuid. */
const REKKEN: [number, number, number][] = [[-383.6, -241, -256.4], [-380, -241, -255.8], [-376.6, -240, -253.6]];

export function zuidplein(k: Bouwer, los: Bouwer) {
  keermuren(k); hek(k, los, [[-394.4, -247.6], [-394.2, -244.8], [-393.1, -241.9], [-392.1, -238.3], [-391.2, -234.6], [-390.2, -232.8], [-376.6, -232.6]]); hek(k, los, [[-363.2, -214.3], [-302.4, -212.4], [-296.6, -212.6]]);
  bak(k, los, [[-413.35, -257.6], [-412.4, -265.4], [-409.6, -265.6], [-408.62, -257.46]], [[-412.66, -263.1], [-412.4, -265.4], [-409.6, -265.6], [-409.32, -263.2]], 2.1); bak(k, los, [[-393.6, -247.2], [-394.5, -247.4], [-396, -255.5], [-395.3, -256.02], [-388.5, -256.02]], [[-388.5, -256.02], [-390.4, -252.78], [-391.6, -253.6], [-391.3, -256.02]], 2.2);
  trap(k, los); lift(k, los); garages(k, los); parkeren(k, los); hoogtepoort(k, los);
}

const Z = -Math.PI / 2, auto = (x: number, y: number, om = false) => [30, x, y, om ? -Z : Z, 0];
/** Wat er op de lage parkeerplaats staat, in de rijen van plekken.txt en leven.txt: auto's in de vakken, fietsen in de rekken. */
export const GEPARKEERD: number[][] = [[-348.5, -230.4], [-343, -230.5], [-340.3, -230.6], [-334.4, -230.4]].map(([x, y], i) => auto(x, y, i % 2 > 0)).concat([[-360, -240.2], [-357.3, -240.4], [-349, -240.2], [-346.3, -240.3], [-343.6, -240.1], [-337, -240.4], [-334.3, -240.2], [-331.6, -240.3]].map(([x, y], i) => auto(x, y, i % 3 > 0)), [[-356, -252.8], [-352.7, -252.7], [-350.2, -252.5], [-344.8, -252.6], [-337.2, -252.7], [-334.6, -252.8]].map(([x, y], i) => auto(x, y, i % 3 === 1)), [[-360.2, -259.1], [-356.6, -259.3]].map(([x, y]) => auto(x, y)), [[-435.6, -270.4], [-420, -271.6], [-417.4, -271.8]].map(([x, y], i) => auto(x, y, i % 2 > 0)));
const kans = (i: number) => { const v = Math.sin(i * 127.1 + 17.3) * 43758.5453; return v - Math.floor(v); };
export const GESTALD: number[][] = REKKEN.flatMap(([, a, e], r) => Array.from({ length: Math.floor((a - e - 0.4) / 0.62) }, (_, i) => ({ i: r * 40 + i, y: a - 0.3 - i * 0.62 }))).filter(({ i }) => kans(i) < 0.66).map(({ i, y }) => { const om = kans(i + 200) < 0.5, x = REKKEN[Math.floor(i / 40)][0]; return [17, x + (om ? 0.42 : -0.42), y + 0.1 * (kans(i + 300) - 0.5), 0, (om ? Math.PI : 0) + 0.14 * (kans(i + 400) - 0.5), 0, 0]; }).concat([[17, -374.9, -257.5, 0, 1.45, 0, 0], [17, -375.6, -257.4, 0, 1.6, 0, 0]]);
/** Wie de brede trap op en af loopt, en van de auto naar de deur; de lengte staat hier in veertigsten van een meter. */
export const WANDELAARS: number[][] = [[0, -401, -254.6, 0, -1.66, 980, 10], [1, -405.7, -259.6, 0, -1.7, 640, 33], [0, -402.6, -280.4, 0, 1.42, 1000, 21], [1, -399.6, -280.6, 0, 1.53, 900, 4], [0, -365.6, -259.8, 0, -0.5, 600, 14], [0, -363.4, -263.4, 0, 0, 500, 30], [1, -370.4, -260.8, 0, 3.14, 680, 18]];
/** Uit plekken.txt: de rijen fietsen waar nu de witte rekken staan. */
export const VERVANGEN = [[2, -383.4, -254], [2, -383.4, -248.8]];
/** Een lantaarn die op de kaart midden op de rijstrook van de garage staat, hoort ernaast: soort, plek en nieuwe plek. */
export const VERZET = [[6, -447, -265.9, -451.2, -270.6]];
/** Wie er uit de kaart op een plek terechtkwam waar nu een muur of een plantenbak staat, of met een kinderwagen op de trap: soort en plek. */
export const VERTROKKEN = [[0, -394, -254], [1, -394, -255], [4, -397, -264], [0, -321, -215], [1, -409.1, -261.7], [0, -394.5, -267.4], [0, -397.1, -258.1], [0, -402.3, -266.9], [0, -402.3, -263.3]];
