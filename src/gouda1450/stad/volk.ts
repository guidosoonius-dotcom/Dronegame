// Wie er op een donderdagochtend in 1450 op straat is. Zeker: zo'n twintig bouwers aan het stadhuis, zakkendragers op de Noodgodsbrug, mannen in de raderen van sluis en kraan, minderbroeders, en Reyntje de Sot.
// Kleren naar de regels en testamenten van toen: dof blauw en grijs, weinig rood en groen, zwart voor wie rijk is. Wie welke kleur draagt is eigen keuze. Zuivere rekenkunde; src/beeld/volk.ts tekent ze.
import { BRUGGEN, SLUIS } from './haven';
import { MENIGTE } from './drukteplan';
import { dobbel } from './hout';
import { KRAMEN, SH } from './marktveld';
import { schip } from '../spel/verloop';
import { TONEEL, TEGENLIGGER } from './toneel';
import { aanPoort, koopvaarder, STEEN } from './toneelstukken';
import { BIJ, KLIP as K, type Kijker, type Mens, type Stof } from './mens';
import { havenvloot, VLOOT } from './schepen';
import { VERSTOPT as V } from './verstopt';
import { WIE as W } from './wie';

type Punt = readonly [oost: number, noord: number];
/** `naar`: waarheen iemand kijkt (0 is oost, tegen de klok in). `pad`: de lijn waarover iemand heen en weer loopt; `zij`: zoveel meter rechts van die lijn. `groet`: wat hij doet als de drone langskomt, of -1 voor wie doorwerkt. */
export interface Rol { wie: number; klip: number; x: number; y: number; h?: number; naar: number; bij?: number; stof?: Stof; groet?: number; pad?: Punt[]; zij?: number; vaart?: number; vast?: boolean; maat?: number; /** Iemand die meebeweegt met wat er gebeurt: waar hij is, en hoever hij liep. Niets als hij weg is. */ volgt?: (tijd: number) => [x: number, y: number, h: number, naar: number, liep: number] | null }

const WOL: Stof[] = [[0.075, 0.1, 0.15], [0.17, 0.165, 0.155], [0.27, 0.225, 0.16], [0.12, 0.078, 0.048], [0.06, 0.062, 0.068], [0.1, 0.13, 0.17], [0.21, 0.18, 0.14], [0.19, 0.085, 0.052], [0.09, 0.1, 0.062]], RIJK: Stof[] = [[0.02, 0.02, 0.024], [0.085, 0.024, 0.03], [0.03, 0.042, 0.075], [0.022, 0.022, 0.022]];
const PI = Math.PI, r = dobbel(1450), wol = () => WOL[Math.floor(r() * WOL.length)], rijk = () => RIJK[Math.floor(r() * RIJK.length)], om = (a: Punt, b: Punt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const kleed = (wie: number): Stof => (wie === W.nar || wie === W.broeder ? null : wie === W.burger ? rijk() : wol());

export const ROLLEN: Rol[] = [];
const staat = (wie: number, klip: number, x: number, y: number, naar: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x, y, naar, stof: kleed(wie), ...meer }); };
const loopt = (wie: number, klip: number, pad: Punt[], zij: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x: pad[0][0], y: pad[0][1], naar: 0, pad, zij, stof: kleed(wie), groet: -1, vaart: 1.1 + 0.25 * r(), ...meer }); };
/** Twee of drie mensen die staan te praten. */
const groepje = (x: number, y: number, wie: number[], draai = 0, ruim = 0.62) => wie.forEach((w, i) => { const a = draai + (i / wie.length) * 2 * PI; staat(w, i % 2 ? K.klets : K.praat, x + Math.cos(a) * ruim, y + Math.sin(a) * ruim, a + PI); });

// ---- de voorstad op de IJsseldijk: iedereen is op weg naar de poort, want het is marktdag
const DIJK: Punt[] = [[-79, -555.7], [-50, -546], [4, -530], [44, -520], [66, -513.3], [106.4, -503]], POORT: Punt[] = [[4, -530], [44, -520], [62, -517.3], [68, -522.5], [72, -532], [90, -530.5], [114, -514.5]];
loopt(W.vrouw, K.mand, DIJK, 1.6, { bij: BIJ.mand }); loopt(W.boerin, K.juk, POORT, 0, { bij: BIJ.juk }); loopt(W.drager, K.duw, [[-60, -549.4], [4, -530], [44, -520], [60, -517]], 1.2, { bij: BIJ.kruiwagen, vaart: 1 }); loopt(W.broeder, K.bidt, [[-20, -537.2], [4, -530], [44, -520], [61, -517]], 1.9, { vaart: 0.8 });
loopt(W.boerin, K.mand, [[-34, -541.3], [4, -530], [44, -520]], 2.6, { bij: BIJ.mand }); loopt(W.burger, K.slenter, [[90, -530.5], [114, -514.5], [116, -510]], 0.4, { vaart: 0.8 }); loopt(W.vrouw, K.mand, [...POORT].reverse(), 0.1, { bij: BIJ.mand });
groepje(-78, -553, [W.schipper, W.boerin], 0.4); groepje(-30, -543.5, [W.drager, W.drager, W.vrouw], 1); groepje(26, -521.6, [W.burger, W.schipper], 0.2); staat(W.vrouw, K.veeg, -58, -544, -1.9, { bij: BIJ.bezem }); staat(W.boerin, K.kijk, 12, -532.2, 2.6);
// ---- voor de Dijkspoort en op het Veerstal: wachters, dragers en schippers
staat(W.schipper, K.stok, 116, -511, -2.2, { bij: BIJ.stok }); staat(W.schipper, K.stok, 121.5, -512.5, -1.4, { bij: BIJ.stok }); groepje(131, -524, [W.burger, W.burger], 0.8);
const KADE: Punt[] = [[204, -521], [179, -526], [163.5, -530.5], [138.5, -531], [134, -533]]; loopt(W.drager, K.zak, KADE, 0.35, { bij: BIJ.zak }); loopt(W.drager, K.zak, KADE, -0.5, { bij: BIJ.zak, stof: WOL[2] }); loopt(W.drager, K.zak, [[178, -539.5], [166, -522], [160, -518]], 0, { bij: BIJ.zak, stof: WOL[1] }); loopt(W.schipper, K.duw, [[218, -517], [207.5, -521.5], [182.5, -524], [164.5, -530.5], [160, -531]], 0, { bij: BIJ.kruiwagen, vaart: 1 });
staat(W.schipper, K.draai, 238.1, -503.4, -0.95, { groet: -1 }); staat(W.schipper, K.draai, 238.9, -506.3, 1.4, { groet: -1 }); groepje(219, -509, [W.burger, W.schipper, W.drager], 0.5); staat(W.schipper, K.slok, 206.5, -515.8, -1.4, { bij: BIJ.kroes }); staat(W.schipper, K.kijk, 192, -531.5, -1.3); staat(W.burger, K.stok, 231, -508.6, -0.6, { bij: BIJ.wandelstok }); groepje(163, -541, [W.schipper, W.drager], 2);
// ---- langs de Haven: vrouwen aan de deur, dragers, en volk op de drie bruggen
const WEST: Punt[] = [[234.5, -466], [216.5, -441], [211, -428], [204, -427], [194.5, -400.5], [181.5, -375.5], [170, -350.5], [163.5, -345.5], [155.5, -325.5]], WEST2: Punt[] = [[134, -285], [119.5, -260], [103, -235], [85, -210], [70, -193.5]], GEVEL: Punt[] = [[232.5, -467], [216.5, -442]], GEVEL2: Punt[] = [[197, -408.5], [187, -385.5], [172, -364], [159, -339]];
const OOST: Punt[] = [[253, -454], [238, -429], [229.5, -411], [219, -398.5], [206.5, -373.5], [189.5, -342.5], [179.5, -325.5], [174.5, -314.5]], OOST2: Punt[] = [[154, -275], [144, -252], [126, -227], [106, -202], [90.5, -187.5], [84.5, -177]], STOEP: Punt[] = [[226.5, -408], [213.5, -383.5], [200.5, -358.5], [188, -333.5], [176.5, -313]], STOEP2: Punt[] = [[156, -274], [141, -249], [125, -224], [108, -199]];
const op = (b: (typeof BRUGGEN)[number], l: number, z: number): Punt => [b.x + Math.cos(b.hoek) * l + Math.sin(b.hoek) * z, b.y + Math.sin(b.hoek) * l - Math.cos(b.hoek) * z];
{ const [a, n, d] = BRUGGEN, dek = 1.35, opB = (b: typeof a | typeof n | typeof d, wie: number, klip: number, l: number, z: number, naar: number, meer: Partial<Rol> = {}) => { const [x, y] = op(b, l, z); staat(wie, klip, x, y, b.hoek + naar, { h: dek, ...meer }); };
  opB(a, W.vrouw, K.kijk, -3, 1.7, -PI / 2); opB(a, W.boerin, K.klets, -2.1, 1.6, -PI / 2 + 0.7); opB(a, W.schipper, K.stok, 4, -1.6, PI / 2, { bij: BIJ.stok });
  opB(n, W.drager, K.kijk, -5.4, -1.7, PI / 2, { stof: WOL[1] }); opB(n, W.boerin, K.praat, -4.3, -1.35, PI / 2 + 1.1); opB(n, W.schipper, K.slok, -1.1, -1.7, PI / 2 + 0.2, { bij: BIJ.kroes }); opB(n, W.burger, K.stok, 1.9, 0.5, PI, { bij: BIJ.wandelstok }); opB(n, W.vrouw, K.klets, 2.9, 0.9, 0.6); opB(n, W.drager, K.kijk, 5.6, -1.65, PI / 2 - 0.4, { stof: WOL[6] }); opB(n, W.schipper, K.praat, 4.4, 1.5, -PI / 2);
  opB(d, W.vrouw, K.kijk, -4, 1.1, -PI / 2); opB(d, W.burger, K.kijk, 2, 1.1, -PI / 2 - 0.3); }
loopt(W.drager, K.zak, WEST, 0, { bij: BIJ.zak }); loopt(W.vrouw, K.mand, GEVEL2, 0, { bij: BIJ.mand }); loopt(W.burger, K.slenter, WEST2, 0, { vaart: 0.85 }); loopt(W.boerin, K.juk, [[134, -290], [124, -268], [107, -243], [100, -233]], 0, { bij: BIJ.juk }); loopt(W.broeder, K.bidt, OOST, 0, { vaart: 0.8 }); loopt(W.broeder, K.bidt, STOEP, 0, { vaart: 0.8 }); loopt(W.drager, K.duw, OOST2, 0, { bij: BIJ.kruiwagen, vaart: 1 }); loopt(W.boerin, K.mand, STOEP2, 0, { bij: BIJ.mand }); loopt(W.schipper, K.wandel, GEVEL, 0);
// ---- in de schepen
[...VLOOT.slice(0, 3), ...havenvloot()].forEach((s, i) => { if (i % 5 === 4) return; const u = -s.lang * 0.3, c = Math.cos(s.hoek), d = Math.sin(s.hoek); staat(W.schipper, i % 3 === 0 ? K.stok : i % 3 === 1 ? K.kijk : K.slok, s.x + c * u, s.y + d * u, s.hoek + (i % 2 ? 1.2 : -0.9), { h: -1.18, vast: true, bij: i % 3 === 0 ? BIJ.stok : i % 3 === 2 ? BIJ.kroes : undefined }); });
// ---- de kraan en de Donkere Sluis: in elk loopraderen een man
{ const { x, y, hoek: a } = SLUIS; for (const s of [-1, 1]) staat(W.drager, K.tred, x + Math.sin(a) * s * 5.05, y - Math.cos(a) * s * 5.05, a + PI, { h: 3.62, vast: true, groet: -1, stof: s > 0 ? WOL[2] : WOL[6] }); }
groepje(53.5, -148, [W.schipper, W.vrouw], 0.4); staat(W.schipper, K.stok, 46.3, -160.5, 1.9, { bij: BIJ.stok }); staat(W.vrouw, K.kijk, 31, -152, 0.6); staat(W.drager, K.kijk, 73.5, -166, -0.6); staat(W.burger, K.stok, 15.5, -129, -0.4, { bij: BIJ.wandelstok }); loopt(W.drager, K.zak, [[86.5, -159], [89, -155.5], [85, -142.5], [81, -138.5]], 0, { bij: BIJ.zak });
// ---- de smalle straat naar de Markt
const STRAAT: Punt[] = [[17, -112], [17, -87], [17, -62], [20, -44]], LANG: Punt[] = [[17.5, -126], [15, -112.5], [18, -87.5], [17.5, -62.5], [19, -46]]; loopt(W.vrouw, K.mand, STRAAT, 0.45, { bij: BIJ.mand }); loopt(W.drager, K.zak, STRAAT, -0.4, { bij: BIJ.zak }); loopt(W.boerin, K.juk, LANG, 0, { bij: BIJ.juk }); loopt(W.burger, K.slenter, [...LANG].reverse(), 0, { vaart: 0.8 });
staat(W.vrouw, K.veeg, 14.6, -101, 0.3, { bij: BIJ.bezem }); groepje(21, -84.5, [W.boerin, W.vrouw], 1.2); staat(W.drager, K.slok, 14.8, -70, 0.2, { bij: BIJ.kroes }); staat(W.boerin, K.kijk, 18.9, -63.4, 2.6);
// ---- de Markt: achter elke kraam een verkoper, ervoor de klanten
KRAMEN.forEach((k, i) => { const c = Math.cos(k.a), s = Math.sin(k.a), P = (x: number, z: number): Punt => [k.x + c * x + s * z, k.y + s * x - c * z], voor = k.a - PI / 2; if (i !== 13) { const [x, y] = P((i % 3) * 0.35 - 0.35, -0.95); staat([W.boerin, W.vrouw, W.drager][(i * 5) % 3], [K.praat, K.kijk, K.klets][i % 3], x, y, voor, { groet: i % 4 ? K.kruis : K.wijs }); }
  if (i % 4 === 1 || i === 8 || i === 12) return; const [x, y] = P(((i * 7) % 5) * 0.4 - 0.8, 1.75 + 0.2 * r()); staat([W.vrouw, W.burger, W.boerin, W.schipper, W.burger][(i * 3) % 5], i % 3 ? K.kijk : K.praat, x, y, voor + PI + (r() - 0.5) * 0.5); });
const RONDE: Punt[] = [[24, -35], [27.5, -36], [48, -15]], KERKPAD: Punt[] = [[30, 86], [20, 80], [19.8, 72], [20.5, 64], [21, 48]]; loopt(W.vrouw, K.mand, RONDE, 0, { bij: BIJ.mand }); loopt(W.boerin, K.juk, KERKPAD, 0, { bij: BIJ.juk }); loopt(W.burger, K.slenter, [...KERKPAD].reverse(), 0.1, { vaart: 0.8 }); loopt(W.broeder, K.bidt, [[78, 34], [63, 51], [50, 57]], 0, { vaart: 0.8 });
groepje(11.5, -37.8, [W.burger, W.burger, W.burger], 0.3, 0.75); groepje(24.5, -31, [W.burger, W.vrouw], 0.5); staat(W.burger, K.stok, 21, -36.6, -1.2, { bij: BIJ.wandelstok }); groepje(44, 56, [W.vrouw, W.boerin, W.schipper], 0.8);
staat(W.nar, K.dans, 27.4, -4.2, -2.2, { bij: BIJ.marot, groet: -1 }); // Reyntje de Sot kreeg in 1450 kleren van de stad
for (const [x, y] of [[24.6, -6.6], [25.4, -7.7], [29.9, -7]]) staat([W.vrouw, W.boerin, W.schipper][Math.round(x) % 3], K.kijk, x, y, om([x, y], [27.4, -4.2]));
// ---- de bouw: twintig mensen, op de steigers en eromheen
for (const [s, z, klip] of [[-1, -3.4, K.metsel], [-1, -9.6, K.metsel], [-1, -15, K.kijk], [1, -5, K.metsel], [1, -11.6, K.metsel], [1, -18.4, K.metsel]] as const) { const p = SH(s * 7.42, z); staat(W.metselaar, klip, p[0], p[1], om(p, SH(0, z)), { h: 4.95, vast: true, bij: klip === K.metsel ? BIJ.troffel : undefined, groet: klip === K.metsel ? -1 : K.wijs }); }
{ const L = (x: number, z: number): Punt => { const d = Math.hypot(0.55, 0.835), u = 0.55 / d, v = 0.835 / d; return [66 + v * x - u * z, 5 - u * x - v * z]; }; for (let i = 0; i < 6; i++) { if (i === 3) continue; const z = -1.4 - i * 2, q = -1.15 + (i % 2) * 2; const p = L(q - 0.72, z); staat(W.metselaar, K.hak, p[0], p[1], om(p, L(q, z)), { bij: BIJ.hamer, groet: -1 }); } }
staat(W.drager, K.draai, 49.4, -11, 0.4, { groet: -1 }); loopt(W.drager, K.duw, [[53, -13], [51, -6.5], [50, -4.2], [53, -1.5], [53.5, 1], [52.5, 16]], 0, { bij: BIJ.kruiwagen, vaart: 1 }); loopt(W.metselaar, K.duw, [[65, 23], [61, 19], [57.5, 22.5], [56.5, 33]], 0, { bij: BIJ.kruiwagen, vaart: 1 });
staat(W.drager, K.draai, 27.2, 26.1, 0.35, { h: 2.52, vast: true, groet: -1 }); staat(W.drager, K.draai, 27.7, 25.1, 1.9, { groet: -1 }); groepje(31.5, -11.6, [W.burger, W.metselaar, W.burger], 0.9, 0.8); staat(W.metselaar, K.slok, 63.2, -4.6, 2.4, { bij: BIJ.kroes }); groepje(59.4, 15.4, [W.drager, W.metselaar], 0.4); { const p = SH(-1.6, 3.4), q = SH(1.4, 4); staat(W.drager, K.draai, p[0], p[1], om(p, SH(-0.2, 3.4)), { groet: -1 }); staat(W.metselaar, K.wijs, q[0], q[1], om(q, SH(4, 0))); }

// ---- bij de verstopte verhalen
staat(W.drager, K.zit, V.klepper.x - 0.1, V.klepper.y + 0.12, V.klepper.w, { groet: -1, stof: WOL[4] }); staat(W.drager, K.praat, V.ring.x - 1.1, V.ring.y - 1.3, 0.5, { stof: [0.42, 0.4, 0.36], groet: -1 }); staat(W.burger, K.wijs, V.bal.x - 0.7, V.bal.y - 2.3, 1.2, { groet: -1 }); staat(W.schipper, K.kijk, V.bal.x + 0.9, V.bal.y - 2.4, -1.8, { groet: -1 });
staat(W.metselaar, K.wijs, V.steen.x + 0.5, V.steen.y - 1.9, 0.9, { groet: -1 }); staat(W.burger, K.metsel, V.straf.x, V.straf.y, V.straf.w, { groet: -1 }); { const { x, y, w: a } = V.kind, P = (u: number, z: number): Punt => [x + Math.cos(a) * u + Math.sin(a) * z, y + Math.sin(a) * u - Math.cos(a) * z], p = P(0.2, 0.85), q = P(0.5, -0.85); staat(W.burger, K.metsel, p[0], p[1], om(p, P(0.4, 0)), { groet: -1, stof: RIJK[0] }); staat(W.vrouw, K.bidt, q[0], q[1], om(q, P(0.5, 0)), { groet: -1 }); }
// ---- op de brug voor de Dijkspoort: een schipper hangt over de leuning, twee anderen komen elkaar tegen
staat(W.schipper, K.kijk, 89.2, -508.9, -1.32, { stof: WOL[1] }); staat(W.boerin, K.praat, 79.4, -508.8, 0.5, { bij: BIJ.mand, stof: WOL[7] }); staat(W.burger, K.klets, 80.5, -508.3, 3.6, { stof: RIJK[2] });

// ---- voor de dichte poort wacht een hele stoet. Gaat het hek omhoog, dan loopt iedereen achter elkaar naar binnen
const STOET = 22; for (let i = 0; i < STOET; i++) {
  const begin = 7.6 + i * 1.5 + 0.5 * r(), zij = (i % 3 - 1) * 1.05 + 0.4 * (r() - 0.5), vaart = 1.25 + 0.15 * r(), wacht = 3.4 + i * 0.42, soort = ([[W.drager, K.zak, BIJ.zak], [W.boerin, K.juk, BIJ.juk], [W.vrouw, K.mand, BIJ.mand], [W.burger, K.slenter, undefined], [W.boerin, K.mand, BIJ.mand], [W.drager, K.duw, BIJ.kruiwagen], [W.broeder, K.bidt, undefined]] as const)[(i * 3) % 7];
  ROLLEN.push({ wie: soort[0], klip: soort[1], bij: soort[2], x: 0, y: 0, naar: 0, groet: -1, stof: kleed(soort[0]), volgt: tijd => { const t = TONEEL.aan ? TONEEL.poort - wacht : ((tijd * 0.9 + i * 7) % 60) - 20, liep = t > 0 ? t * vaart : 0, u = begin - liep; if (u < -15 || (!TONEEL.aan && i % 3)) return null; const krap = Math.min(1, Math.max(0.5, (Math.abs(u) - 5) / 5)), [x, y] = aanPoort(-u, zij * krap); return [x, y, 0.04, 0.25, liep]; } });
}
// ---- op de twee schepen die varen: een man aan het roer, en voorop een die roept en zwaait
for (const [waar, lang] of [[schip, TEGENLIGGER.lang], [koopvaarder, 16]] as const) for (const voorop of [false, true]) { const u = lang * (voorop ? 0.3 : -0.34); ROLLEN.push({ wie: W.schipper, klip: voorop ? K.zwaai : K.stok, bij: voorop ? undefined : BIJ.stok, x: 0, y: 0, naar: 0, groet: -1, vast: true, stof: WOL[voorop ? 7 : 1], volgt: tijd => { const l = waar(tijd); return l && [l.x + Math.cos(l.hoek) * u, l.y + Math.sin(l.hoek) * u, -1.18, l.hoek, tijd]; } }); }

// ---- en de rest van de stad: wie waar staat en loopt is uitgerekend door tools/gouda1450/drukte.mjs
for (const q of MENIGTE) {
  const [loop, wie, klip] = q, kleur = (n: number) => (wie === W.nar || wie === W.broeder ? null : wie === W.burger ? RIJK[n % RIJK.length] : WOL[n % WOL.length]), bij = (n: number) => (n < 0 ? undefined : n);
  if (loop) ROLLEN.push({ wie, klip, x: q[7] / 100, y: q[8] / 100, naar: 0, pad: Array.from({ length: (q.length - 7) / 2 }, (_, i): Punt => [q[7 + i * 2] / 100, q[8 + i * 2] / 100]), stof: kleur(q[5]), groet: -1, vaart: q[3] / 100, bij: bij(q[4]), maat: q[6] / 100 });
  else ROLLEN.push({ wie, klip, x: q[3] / 100, y: q[4] / 100, naar: q[5] / 100, stof: kleur(q[7]), bij: bij(q[6]), maat: q[8] / 100 });
}
/** Zoveel mensen van de lijst zijn er door het rekenwerk bijgekomen. */
export const ERBIJ = MENIGTE.length;

/** Waar iemand is die heen en weer loopt: aan het eind blijft hij even staan en draait hij om. */
interface Weg { p: Float64Array; lang: number; keer: number; tempo: number; begin: number }
const RUST = 4.2;
function weg(q: Rol, begin: number): Weg { // de lijn opzij geschoven: heen rechts, terug aan dezelfde kant
  const l = q.pad!, n = l.length, z = q.zij ?? 0, p = new Float64Array(n * 3); l.forEach((_, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); p[i * 3] = l[i][0] + ((b[1] - a[1]) / d) * z; p[i * 3 + 1] = l[i][1] - ((b[0] - a[0]) / d) * z; if (i) p[i * 3 + 2] = p[i * 3 - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2]); });
  const lang = p[n * 3 - 1], tempo = q.vaart ?? 1.1; return { p, lang, tempo, keer: 2 * (lang / tempo + RUST), begin };
}
function opWeg({ p }: Weg, s: number): [x: number, y: number, hoek: number] { let i = 3; while (i < p.length - 3 && p[i + 2] < s) i += 3; const a = p[i - 1], t = Math.min(1, Math.max(0, (s - a) / (p[i + 2] - a || 1))), dx = p[i] - p[i - 3], dy = p[i + 1] - p[i - 2]; return [p[i - 3] + dx * t, p[i - 2] + dy * t, Math.atan2(dy, dx)]; }

interface Inwoner { m: Mens; q: Rol; weg?: Weg; begin: number; schuw: number; w: number; groet: number; van: number; zag: boolean }
const kort = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Zo ver weg merken mensen de drone op. In 1450 weet niemand wat hij ziet: de een slaat een kruis, de ander wijst. */
export const SCHRIK = { ver: 19, hoog: 15 };

export class Volk {
  readonly mensen: Mens[] = [];
  /** Alle bewegingen die iemand kan maken: zijn werk en zijn schrik. */
  readonly paren: [wie: number, klip: number][] = [];
  private readonly wie: Inwoner[]; private laatst = 0;
  constructor() {
    const r = dobbel(77); this.wie = ROLLEN.map((q, i) => {
      const bezig = q.bij !== undefined || q.pad, groet = q.groet ?? (bezig ? -1 : r() < 0.62 ? K.kruis : K.wijs), klip2 = groet >= 0 ? groet : q.pad ? (q.bij === undefined ? K.kijk : q.klip) : q.klip, begin = r() * 60;
      const m: Mens = { wie: q.wie, stof: q.stof ?? null, maat: ((q.wie === W.vrouw || q.wie === W.boerin ? 0.94 : 0.98) + 0.06 * r()) * (q.maat ?? 1), x: q.x, h: q.h ?? 0, z: -q.y, w: q.naar + PI / 2, klip: q.klip, klok: begin, klip2, klok2: 0, mix: 0, trap: -1, lak: 0, bij: q.bij, zweeft: q.vast };
      this.mensen.push(m); this.paren.push([q.wie, q.klip], [q.wie, klip2]); return { m, q: { ...q, groet }, weg: q.pad ? weg(q, begin + i * 7) : undefined, begin, schuw: r(), w: m.w, groet: 0, van: -9, zag: false };
    }); this.stap(0, { x: 1e4, y: 0, z: 1e4 });
  }

  stap(tijd: number, oog: Kijker) {
    let dt = tijd - this.laatst; this.laatst = tijd; const sprong = dt < -0.05 || dt > 1; if (sprong) dt = 1; const omhoog = TONEEL.aan && TONEEL.markt > 0 && TONEEL.markt < 24;
    for (const b of this.wie) {
      const { m, q, weg: l } = b;
      if (q.volgt) { const p = q.volgt(tijd); if (!p) { m.h = -80; continue; } m.x = p[0]; m.z = -p[1]; m.h = p[2]; m.w = p[3] + PI / 2; m.klok = q.vast ? tijd + b.begin : p[4] + b.begin; continue; }
      if (l) { const heen = l.lang / l.tempo, t = (((tijd + l.begin) % l.keer) + l.keer) % l.keer, half = t >= l.keer / 2, u = half ? t - l.keer / 2 : t, s = Math.min(1, u / heen) * l.lang, [x, y, a] = opWeg(l, half ? l.lang - s : s), kijkt = a + (half ? PI : 0), draai = u > heen ? klem((u - heen - 0.6) / (RUST - 1.2), 0, 1) : 0;
        m.x = x; m.z = -y; const doel = kijkt + draai * draai * (3 - 2 * draai) * PI + PI / 2; m.w = u > heen || sprong ? doel : m.w + kort(doel - m.w) * Math.min(1, dt * 5); m.klok = s; m.klok2 = tijd + b.begin; m.mix = q.bij !== undefined ? 0 : klem(Math.min((u - heen) / 0.4, (l.keer / 2 - u) / 0.4), 0, 1); continue; }
      m.klok = (tijd + b.begin) * (q.klip === K.tred ? 0.95 : 1); if (q.groet === undefined || q.groet < 0) continue;
      let dx = oog.x - m.x, dz = oog.z - m.z, af = Math.hypot(dx, dz), ziet = af < SCHRIK.ver * (0.6 + 0.4 * b.schuw) && Math.abs(oog.y - m.h) < SCHRIK.hoog;
      if (omhoog && !(ziet && af < 9)) { const ex = STEEN.x - m.x, ez = -STEEN.y - m.z, e = Math.hypot(ex, ez); if (e < 46 && TONEEL.markt > 0.5 + e * 0.03) { dx = ex; dz = ez; af = e; ziet = true; } } // de steen gaat omhoog: iedereen op de Markt kijkt if (ziet && !b.zag && b.groet < 0.02) b.van = tijd + 0.5 * b.schuw; b.zag = ziet;
      const aan = tijd >= b.van && (ziet || (tijd - b.van < 5.2 && b.groet > 0)); if (sprong) b.groet = ziet ? 1 : 0; else b.groet = klem(b.groet + dt * (aan ? 2.2 : -1.1), 0, 1); if (sprong) b.van = tijd - 2;
      const g = b.groet * b.groet * (3 - 2 * b.groet); m.mix = g; m.klok2 = Math.max(0, tijd - b.van); const heen = klem(kort(Math.atan2(dx, dz) - b.w), -2.4, 2.4) * g; m.w += kort(b.w + heen - m.w) * (sprong ? 1 : Math.min(1, dt * 4));
    }
  }
}
