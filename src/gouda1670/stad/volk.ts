// Wie er op donderdagochtend 29 mei 1670 op straat is. Het is marktdag: boeren met kaas, sjouwers, schippers, vrouwen met manden, en in de Waag de mannen die er werken.
// Wie er bij een weegschaal staat komt van het reliëf van Eggers (1669) en de prenten van de Waag. De kleuren zijn geteld op een schilderij uit 1672: twee derde van de mantels is zwart, een derde bruin of grijs; wie sjouwt draagt rood, groen, blauwgroen of zand. Wie welke kleur draagt, is eigen keuze. Zuivere rekenkunde; src/beeld/volk.ts tekent ze.
import type { Groep } from '../../stad/aankleding';
import { BASIS, maakLijn, rijdRit } from '../../stad/leven';
import { Gangers, type Punt, type Rol } from '../../gouda1450/stad/gangers';
import { dobbel } from '../../gouda1450/stad/hout';
import { opBrug, STOOFSTEEG } from './bruggen';
import { KADEROND, KOEIEN, SPAN } from './dierplan';
import { MENIGTE } from './drukteplan';
import { BIJ, KLIP as K, type Stof } from './mens';
import { HALLEN } from './vismarkt';
import { RP } from './raadhuis';
import { LAZARUS, PIJPMAKER } from './raam';
import { hetSchip, HAVENVLOOT, jaagpaard, MAAT as SCHIPMAAT, schuit, VLOOT, WATER } from './schepen';
import { dekHoogte, SP } from './sluis';
import { TONEEL } from './toneel';
import { BODE, MUURGAT, TUIN, VERSTOPT as V } from './verstopt';
import { WAAG, WP } from './waag';
import { WIE as W } from './wie';

/** Zoveel mensen van ROLLEN komen uit het rekenwerk van tools/gouda1670/drukte.mjs; de rest staat hier met de hand. */
export const ERBIJ = MENIGTE.length;
const PI = Math.PI, r = dobbel(1670), kies = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)];
/** Per figuur de kleuren die zijn jas, rok of broek kan hebben; niets is de kleur van het model zelf. */
const KLEED: Stof[][] = [];
KLEED[W.knecht] = [null, [0.13, 0.125, 0.115], [0.085, 0.1, 0.065], [0.05, 0.085, 0.085], [0.16, 0.1, 0.06], [0.2, 0.17, 0.12]];
KLEED[W.werkman] = [null, null, [0.05, 0.085, 0.045], [0.03, 0.07, 0.072], [0.19, 0.145, 0.085], [0.1, 0.06, 0.035], [0.03, 0.04, 0.07], [0.115, 0.03, 0.02]];
KLEED[W.heer] = [null, null, null, null, [0.032, 0.022, 0.016], [0.03, 0.03, 0.032], [0.05, 0.036, 0.025]];
KLEED[W.vrouw] = [null, null, [0.022, 0.032, 0.055], [0.085, 0.022, 0.018], [0.05, 0.07, 0.04], [0.06, 0.055, 0.05], [0.014, 0.013, 0.014], [0.1, 0.07, 0.042]];
KLEED[W.boerin] = [null, null, [0.02, 0.032, 0.06], [0.06, 0.04, 0.025], [0.04, 0.062, 0.034], [0.022, 0.02, 0.02]];
KLEED[W.boer] = [null, [0.07, 0.045, 0.028], [0.06, 0.058, 0.055], [0.05, 0.07, 0.036], [0.13, 0.1, 0.06], [0.1, 0.026, 0.02]];
KLEED[W.schipper] = [null, null, [0.02, 0.03, 0.05], [0.07, 0.03, 0.02], [0.05, 0.05, 0.052]];
KLEED[W.grijs] = [null, [0.02, 0.02, 0.022], [0.06, 0.042, 0.03], [0.055, 0.055, 0.058], [0.1, 0.078, 0.055]];
const kleed = (wie: number): Stof => (KLEED[wie] ? kies(KLEED[wie]) : null);

export const ROLLEN: Rol[] = [];
const staat = (wie: number, klip: number, x: number, y: number, naar: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x, y, naar, stof: kleed(wie), ...(meer.bij !== undefined && { groet: -1 }), ...meer }); };
const loopt = (wie: number, klip: number, pad: Punt[], zij: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x: pad[0][0], y: pad[0][1], naar: 0, pad, zij, stof: kleed(wie), groet: -1, vaart: 1.1 + 0.25 * r(), ...meer }); };
/** Twee of meer mensen die staan te praten. */
const groepje = (x: number, y: number, wie: number[], draai = 0, ruim = 0.62, meer: Partial<Rol> = {}) => wie.forEach((w, i) => { const a = draai + (i / wie.length) * 2 * PI; staat(w, i % 2 ? K.klets : K.praat, x + Math.cos(a) * ruim, y + Math.sin(a) * ruim, a + PI, meer); });
const om = (a: readonly number[], b: readonly number[]) => Math.atan2(b[1] - a[1], b[0] - a[0]);

/** Iemand die heen en weer loopt over een lijn die ook op en neer gaat, zoals over een brug. Aan het eind blijft hij even staan. `na`: zoveel meter loopt een ander achter hem aan. */
function over(wie: number, klip: number, lijn: readonly (readonly [x: number, y: number, h: number])[], meer: Partial<Rol> = {}, begin = r() * 60, na = 0) {
  const d = [0]; for (let i = 1; i < lijn.length; i++) d.push(d[i - 1] + Math.hypot(lijn[i][0] - lijn[i - 1][0], lijn[i][1] - lijn[i - 1][1]));
  const lang = d[d.length - 1], vaart = meer.vaart ?? 1.15, heen = lang / vaart, rust = 3.5, keer = 2 * (heen + rust), op = (s: number) => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const f = (s - d[i - 1]) / (d[i] - d[i - 1]), [a, b] = [lijn[i - 1], lijn[i]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  ROLLEN.push({ wie, klip, x: lijn[0][0], y: lijn[0][1], naar: 0, groet: -1, stof: kleed(wie), ...meer, volgt: tijd => { const t = (((tijd + begin) % keer) + keer) % keer, terug = t >= keer / 2, u = terug ? t - keer / 2 : t, liep = Math.min(lang, u * vaart), draai = Math.min(1, Math.max(0, (u - heen - 0.6) / 1.8)), s = terug ? lang - liep : liep, [x, y, h, a] = op(s), kijkt = a + (terug ? PI : 0) + draai * PI, n = na * (1 - draai) - na * draai; return [x - Math.cos(kijkt) * n * (draai > 0 ? Math.sign(1 - 2 * draai) : 1), y - Math.sin(kijkt) * n * (draai > 0 ? Math.sign(1 - 2 * draai) : 1), h, kijkt, terug ? lang + liep : liep]; } });
}
/** Iemand aan boord: `u` naar voren, `z` naar rechts, `h` boven het water, en waarheen hij kijkt vanaf de boeg geteld. */
const aanBoord = (waar: (tijd: number) => readonly [x: number, y: number, hoek: number], wie: number, klip: number, u: number, z: number, h: number, naar: number, meer: Partial<Rol> = {}, peil: (tijd: number) => number = () => WATER) => ROLLEN.push({ wie, klip, x: 0, y: 0, naar: 0, groet: -1, vast: true, stof: kleed(wie), ...meer, volgt: tijd => { const [x, y, a] = waar(tijd), c = Math.cos(a), s = Math.sin(a); return [x + c * u + s * z, y + s * u - c * z, peil(tijd) + h, a + naar, tijd]; } });

/** Wie met de slede op de Markt meeloopt: `voor` meter voor het midden en `zij` meter opzij. */
const opRit = (voor: number, zij = 0) => { const g = { plek: new Float32Array(4), rit: [{ i: 0, ...BASIS, lijn: maakLijn(KADEROND.map(([x, y]) => [x, -y])), start: 0, snel: 1.15, neus: 1.7, voor, zij: -zij }] } as unknown as Groep; return (tijd: number): [x: number, y: number, hoek: number] => { rijdRit(g, tijd); return [g.plek[0], -g.plek[2], g.plek[3] - PI / 2]; }; };

// ---- paarden en koeien. Zwaar gebouwd, bruin met een zwarte staart of grijs; de koeien rood en roodbont, want zo staan ze op schilderijen van toen. Zwartbont kwam pas later.
const VACHT = { schimmel: [0.36, 0.345, 0.32], zwart: [0.03, 0.02, 0.015], vos: [0.25, 0.105, 0.04], bruin: null, rood: [0.17, 0.05, 0.02], vaal: [0.3, 0.17, 0.07], donker: [0.07, 0.028, 0.014] } satisfies Record<string, Stof>;
ROLLEN.push({ wie: W.paard, klip: K.stap, x: 0, y: 0, naar: 0, groet: -1, bij: BIJ.jaagtuig, stof: VACHT.bruin, volgt: tijd => { const [x, y, a, liep] = jaagpaard(tijd); return [x, y, 0.02, a, liep]; } });
{ const voor = opRit(1.55); ROLLEN.push({ wie: W.paard, klip: K.stap, x: 0, y: 0, naar: 0, groet: -1, bij: BIJ.tuig, stof: VACHT.schimmel, volgt: tijd => { const [x, y, a] = voor(tijd); return [x, y, 0, a, tijd * 1.15]; } }); }
SPAN.forEach(([x, y, a], i) => staat(W.paard, K.sta, x + Math.cos(a) * 3.15, y + Math.sin(a) * 3.15, a, { bij: BIJ.tuig, stof: [VACHT.bruin, VACHT.schimmel, VACHT.zwart, VACHT.vos][i] }));
KOEIEN.forEach(([x, y, a, bont, graast], i) => staat(W.koe, graast ? K.graas : K.sta, x, y, a, { stof: bont ? null : [VACHT.rood, VACHT.vaal, VACHT.donker][i % 3], groet: -1, ...(x > 0 && { bij: BIJ.halster }) }));

// ---- buiten de stad: de trekschuit met zijn jager, het schip dat zijn mast moet strijken, en wie er op de kant staat te kijken
ROLLEN.push({ wie: W.boer, klip: K.zit, x: 0, y: 0, naar: 0, groet: -1, vast: true, maat: 0.84, stof: KLEED[W.boer][1], volgt: tijd => { const [x, y, a] = jaagpaard(tijd); return [x + Math.cos(a) * 0.06, y + Math.sin(a) * 0.06, 1.08 + 0.02 * Math.abs(Math.sin(tijd * 4.07)), a - PI / 2, tijd]; } }); // de jager zit dwars op zijn paard
aanBoord(schuit, W.schipper, K.stok, -5.75, 0.1, 0.44, 0.15); aanBoord(schuit, W.heer, K.kijk, 4.9, -0.3, 0.5, 0.7);
aanBoord(hetSchip, W.schipper, K.kijk, -5.5, 0.15, 0.6, 0.1); aanBoord(hetSchip, W.knecht, K.hijs, 4.35, 0.35, 0.62, PI); aanBoord(hetSchip, W.schipper, K.hijs, 3.6, -0.45, 0.62, PI, { maat: 0.96 }); aanBoord(hetSchip, W.boerin, K.wijs, -4.9, -0.8, 0.6, 0.6);
{ const J = (l: number, z: number): [number, number, number] => { const a = (99 * PI) / 180; return [-467.6 + Math.cos(a) * l + Math.sin(a) * z, 51.5 + Math.sin(a) * l - Math.cos(a) * z, 4.36]; }, W1 = (99 * PI) / 180 + PI / 2; // op de Jan Kattenbrug hangen ze over de leuning: daar komt een schip aan
  for (const [wie, klip, l, z] of [[W.knecht, K.wijs, -3.6, -0.62], [W.vrouw, K.kijk, -2.5, -0.6], [W.schipper, K.praat, 3.4, -0.58], [W.boer, K.klets, 4.4, -0.3]] as const) { const [x, y, h] = J(l, z); staat(wie, klip, x, y, W1 + 0.25 * (l > 0 ? -1 : 1), { h }); }
  over(W.boerin, K.juk, [[-471.5, 80, 0.02], J(-19.3, 0.2).map((v, i) => (i === 2 ? 0.05 : v)) as [number, number, number], J(-10.5, 0.2), J(0, 0.2), J(10.5, 0.2)], { bij: BIJ.juk }); }
const JAAG: Punt[] = [[-556, 8], [-547, 19.5], [-535, 31], [-521, 41.5], [-506, 50.5], [-490, 58.5]]; loopt(W.boer, K.duw, JAAG, 0.9, { bij: BIJ.kruiwagen, vaart: 1 }); loopt(W.heer, K.stok, [[-596, -58], [-584, -37], [-572, -17.5], [-561, 0]], 1, { bij: BIJ.wandelstok, vaart: 0.85 }); loopt(W.vrouw, K.mand, [[-600, -64], [-588, -44], [-574, -20]], -0.9, { bij: BIJ.mand });
groepje(-541.5, -31.5, [W.heer, W.schipper], 0.7); staat(W.boerin, K.veeg, -529, -30.6, 1.2, { bij: BIJ.bezem }); loopt(W.boerin, K.juk, [[-523, -27], [-514, -36], [-508.5, -46], [-505, -58], [-497.5, -70]], 0, { bij: BIJ.juk }); loopt(W.boer, K.zak, [[-556, -52], [-547, -41], [-540, -33.5], [-531, -27.5]], 0.5, { bij: BIJ.juk }); groepje(-494, -60, [W.boer, W.vrouw, W.grijs], 0.2);

// ---- bij de Potterspoort en de boog in de muur
staat(W.werkman, K.kijk, -432.5, 20.5, PI - 0.3); staat(W.heer, K.schrijf, -430.6, 27.2, PI, { bij: BIJ.bord }); loopt(W.knecht, K.duw, [[-431, 24.3], [-421, 26.5], [-412, 24.2], [-404.5, 19.6]], 0, { bij: BIJ.kruiwagen, vaart: 1 }); loopt(W.boer, K.juk, [[-429.5, 23.4], [-421, 25.4], [-412.4, 23.2], [-405, 18.7], [-397.5, 15]], 0, { bij: BIJ.juk });

// ---- het Nonnenwater met het Lazaruspoortje
{ const { x, y, ux, uy } = LAZARUS, L = (u: number, d: number): [number, number] => [x + u * uy - d * ux, y - u * ux - d * uy], in_ = Math.atan2(uy, ux), p = L(0.5, 1), q = L(-0.45, 1.75); staat(W.grijs, K.bidt, ...p, in_ + PI, { groet: -1 }); staat(W.vrouw, K.mand, ...q, om(q, p), { bij: BIJ.mand, vast: true }); }

// ---- het Raam: van klei tot pijp. Een pont met pijpaarde, twee pijpmakers aan hun tafel, twee dragers met de pot, en het vuur bij de pottenbakker
{ const klei: [number, number, number] = [-349.5, -131, 2.24]; aanBoord(() => klei, W.werkman, K.schep, -2.2, 0.3, -0.02, PI / 2, { bij: BIJ.schop }); aanBoord(() => klei, W.schipper, K.stok, -4.6, 0, 0.1, 0.4, { bij: BIJ.stok }); loopt(W.werkman, K.duw, [[-355.2, -131], [-347.2, -141], [-339.7, -151], [-332.2, -161], [-324, -171]], 0, { bij: BIJ.kruiwagen, vaart: 1 }); }
{ const { x, y, hoek: a } = PIJPMAKER, P = (u: number, z: number): [number, number] => [x + Math.cos(a) * u + Math.sin(a) * z, y + Math.sin(a) * u - Math.cos(a) * z], straat = a + PI / 2; staat(W.werkman, K.rol, ...P(-0.75, 0.72), straat, { groet: -1 }); staat(W.knecht, K.rol, ...P(0.7, 0.74), straat, { groet: -1 }); staat(W.vrouw, K.buk, ...P(3.5, 0.55), straat, { groet: -1 }); staat(W.heer, K.rook, ...P(-4.4, 0.2), a, { bij: BIJ.pijp }); staat(W.knecht, K.draag, ...P(-3, 1.1), a, { bij: BIJ.kaas, maat: 0.74 }); }
{ const B = (u: number, z: number): [number, number, number] => opBrug('Koningsbrug', u, z), weg: [number, number, number][] = [[-279, -222.5, 0], [-270, -231.5, 0], [-262, -240, 0], [-256, -248.5, 0], [...B(-9.6, 0.3)], [...B(-7, 0.3)], [...B(-4.5, 0.3)], [...B(-2, 0.3)], [...B(0, 0.3)], [...B(2, 0.3)], [...B(4.5, 0.3)], [...B(7, 0.3)], [...B(9.6, 0.3)]], t0 = 11; over(W.knecht, K.sjouw, weg, { vaart: 0.95 }, t0); over(W.werkman, K.sjouw, weg, { vaart: 0.95, bij: BIJ.baar }, t0, 1.95); over(W.vrouw, K.mand, weg.slice(4).map(([x, y, h]): [number, number, number] => [x + 0.5, y - 0.5, h]), { bij: BIJ.mand }, 3); }
staat(W.werkman, K.zit, -250.77, -286.14, 0.708, { groet: -1, h: 0.19, vast: true }); staat(W.werkman, K.schep, -245.3, -285.6, om([-245.3, -285.6], [-246.6, -283.2]), { bij: BIJ.schop }); staat(W.knecht, K.buk, -249.6, -288.3, om([-249.6, -288.3], [-250.8, -290.1]), { groet: -1, h: 0.02 }); staat(W.werkman, K.draag, -236.6, -288.6, 0.1, { bij: BIJ.kaas }); loopt(W.werkman, K.draag, [[-236.8, -299], [-238.3, -292.5], [-241.8, -289.2], [-244.6, -289.6]], 0, { bij: BIJ.kaas, vaart: 0.95 }); staat(W.grijs, K.rook, -242.6, -299.4, 0.6, { bij: BIJ.pijp }); staat(W.vrouw, K.buk, -236.2, -295.2, 0.05, { groet: -1 });

// ---- de twee vishallen: achter elke bank een verkoper, en de klanten eromheen
for (const [k, hal] of Object.values(HALLEN).entries()) { const a = Math.atan2(hal.y1 - hal.y0, hal.x1 - hal.x0), lang = Math.hypot(hal.x1 - hal.x0, hal.y1 - hal.y0), P = (u: number, z: number): [number, number] => [hal.x0 + Math.cos(a) * u + Math.sin(a) * z, hal.y0 + Math.sin(a) * u - Math.cos(a) * z];
  for (const s of [-1, 1]) for (let i = 0; i < Math.floor(lang / 3.1); i++) { if (r() > hal.vol * 0.55 + 0.4) continue; const u = 1.6 + i * 3.1 + r() * 0.6, water = s === hal.water; staat(kies([W.vrouw, W.boerin, W.schipper, W.vrouw]), kies([K.praat, K.wijs, K.kijk, K.klets, K.kruis]), ...P(u, s * (water ? 2.6 : 2.68)), a + (s > 0 ? PI / 2 : -PI / 2) + (r() - 0.5) * 0.4, { groet: -1 }); if (k && r() < 0.5) staat(kies([W.heer, W.vrouw, W.grijs, W.boerin]), kies([K.kijk, K.wijs]), ...P(u + 0.9, s * 0.95), a + (s > 0 ? -PI / 2 : PI / 2), { groet: K.klets }); } }
aanBoord(() => [-53.7, -195, -2.46], W.schipper, K.stok, -2, 0, -0.05, 0.3, { bij: BIJ.stok }); aanBoord(() => [-44.1, -186.8, 0.69], W.schipper, K.hijs, -1.9, 0, -0.05, 1.2); aanBoord(() => [-90.2, -211, 0.38], W.schipper, K.buk, 1.6, 0, -0.05, PI);

// ---- op de Hoornbrug en boven de Donkere Sluis: kijken naar het water, en twee man bij de windas van de deuren
for (const [wie, klip, u, z, d] of [[W.grijs, K.kijk, -2.6, 3.1, -1], [W.vrouw, K.praat, -0.6, 3.05, -1], [W.boerin, K.klets, 0.5, 2.9, -1], [W.schipper, K.slok, 3.2, -3.05, 1], [W.knecht, K.kijk, 1.6, -3.1, 1]] as const) { const [x, y, h] = opBrug('Hoornbrug', u, z); staat(wie, klip, x, y, (87 * PI) / 180 + (d * PI) / 2 + 0.3 * (r() - 0.5), { h, ...(klip === K.slok && { bij: BIJ.kroes }) }); }
over(W.knecht, K.duw, [-9, -6, -3, 0, 3, 6, 9].map(u => opBrug('Hoornbrug', u, -0.9)), { bij: BIJ.kruiwagen, vaart: 1 }); over(W.vrouw, K.mand, [-9, -6, -3, 0, 3, 6, 9].map(u => opBrug('Hoornbrug', u, 1.1)), { bij: BIJ.mand }); over(W.heer, K.slenter, [-9, -6, -3, 0, 3, 6, 9].map(u => opBrug('Hoornbrug', u, 0)), { vaart: 0.85 });
for (const [u, v, wie, klip, naar] of [[-6.1, 1.5, W.schipper, K.draai, 0], [6.1, -1.5, W.werkman, K.draai, PI], [-6.3, -2.6, W.grijs, K.stok, 0.6]] as const) { const [x, y] = SP(u, v); staat(wie, klip, x, y, -0.748 + naar, { h: dekHoogte(v), groet: -1, vast: true, ...(klip === K.stok && { bij: BIJ.wandelstok }) }); }
over(W.boer, K.juk, [-12.5, -9, -5, 0, 5, 9, 12.5].map((v): [number, number, number] => [...SP(0.9, v), dekHoogte(v)]), { bij: BIJ.juk }); over(W.boerin, K.mand, [-12.5, -9, -5, 0, 5, 9, 12.5].map((v): [number, number, number] => [...SP(-1.4, v), dekHoogte(v)]), { bij: BIJ.mand });
for (const [x, y, a] of [[-12, -157.8, 0.77], [3.2, -143.2, 0.69]] as const) { aanBoord(() => [x, y, a], W.schipper, K.stok, 5.1, 0.5, 0.7, 0.2, { bij: BIJ.stok }); aanBoord(() => [x, y, a], W.knecht, K.hijs, -5.5, -0.5, 0.62, 0.5); }

// ---- de stadskraan aan de Haven, en volk op de schepen die met het tij op en neer gaan
staat(W.werkman, K.hijs, 78, -171.5, om([78, -171.5], [80.6, -174.8])); staat(W.knecht, K.hijs, 79.6, -170.7, om([79.6, -170.7], [80.6, -174.8])); staat(W.heer, K.schrijf, 84.6, -179.6, 2.9, { bij: BIJ.bord }); groepje(93.6, -188.6, [W.schipper, W.grijs], 0.5); const HAVEN = () => TONEEL.haven;
aanBoord(() => [75, -180.8, -0.785], W.schipper, K.wijs, 1.4, 1.3, 0.72, PI / 2, {}, HAVEN); aanBoord(() => [75, -180.8, -0.785], W.schipper, K.kijk, -7, 0, 0.8, 0.3, {}, HAVEN);
HAVENVLOOT.forEach((s, i) => { if (!i || i % 3 === 2) return; const { L } = SCHIPMAAT[s.soort], klein = s.soort === 'schuit'; aanBoord(() => [s.x, s.y, s.hoek], W.schipper, klein ? K.stok : i % 2 ? K.kijk : K.slok, klein ? -2 : -L * 0.42, 0.2, klein ? -0.05 : 0.62, i % 2 ? 1.2 : -0.9, { bij: klein ? BIJ.stok : i % 2 ? undefined : BIJ.kroes }, HAVEN); });
VLOOT.forEach((s, i) => { if (s.mast === 'zeil') { aanBoord(() => [s.x, s.y, s.hoek], W.schipper, K.kijk, -5.5, 0, 0.62, 0); return; } if (i % 3 === 1 || (s.x > -58 && s.x < 10 && s.y < -120) || s.lading === 'klei' || (s.x === -90.2)) return; const { L } = SCHIPMAAT[s.soort], klein = s.soort === 'schuit' || s.soort === 'pont'; aanBoord(() => [s.x, s.y, s.hoek], W.schipper, klein ? (i % 2 ? K.stok : K.buk) : i % 2 ? K.kijk : K.slok, klein ? -L * 0.3 : -L * 0.42, klein ? 0 : 0.25, klein ? -0.04 : 0.62, i % 2 ? 1.2 : -0.9, { bij: klein ? (i % 2 ? BIJ.stok : undefined) : i % 2 ? undefined : BIJ.kroes }); });

// ---- achter de Sint-Jan en in de Zeugstraat: bruggetjes, kinderen met een hoepel, en de hoge Stoofsteegbrug waar je onderdoor vliegt
for (const [naam, z, wie, klip, bij] of [['Koorbrug', 0.4, W.grijs, K.stok, BIJ.wandelstok], ['Collatiebrug', -0.7, W.boerin, K.mand, BIJ.mand], ['Collatiebrug', 0.8, W.knecht, K.zak, BIJ.zak], ['Bostelbrug', 0.3, W.vrouw, K.mand, BIJ.mand], ['Philipssteegbrug', 0.2, W.boer, K.juk, BIJ.juk], ['Waagbrug', 0.9, W.knecht, K.duw, BIJ.kruiwagen], ['Waagbrug', -0.9, W.boer, K.draag, BIJ.kaas], ['Nonnenbrug', 0.9, W.vrouw, K.mand, BIJ.mand], ['Nonnenbrug', -0.8, W.heer, K.slenter, undefined], ['Visbrug', 0.5, W.boerin, K.mand, BIJ.mand], ['Visbrug', -0.7, W.knecht, K.zak, BIJ.zak], ['Aalbrug', 0.6, W.vrouw, K.mand, BIJ.mand], ['Langebrug', 0.7, W.knecht, K.duw, BIJ.kruiwagen], ['Langebrug', -0.8, W.heer, K.slenter, undefined], ['Schoonbrug', 0.4, W.werkman, K.draag, BIJ.kaas], ['Cathrijnenbrug', 0.2, W.vrouw, K.wandel, undefined], ['Sint-Joostbrug', 0.5, W.boerin, K.juk, BIJ.juk]] as const) over(wie, klip, [-7.5, -5, -2.6, 0, 2.6, 5, 7.5].map(u => opBrug(naam, u, z)), { bij, vaart: klip === K.slenter || klip === K.stok ? 0.82 : 1.1 });
{ const a = (STOOFSTEEG.graden * PI) / 180, S = (l: number, z: number): [number, number] => [STOOFSTEEG.x + Math.cos(a) * l + Math.sin(a) * z, STOOFSTEEG.y + Math.sin(a) * l - Math.cos(a) * z]; for (const [wie, klip, l, z, d] of [[W.vrouw, K.kijk, -1.6, 0.42, -1], [W.grijs, K.praat, 0.4, -0.3, -1]] as const) { const [x, y] = S(l, z); staat(wie, klip, x, y, a + (d * PI) / 2 - 0.2, { h: STOOFSTEEG.dek + 0.06 }); } }
loopt(W.knecht, K.hoepel, [[184, -66], [186.5, -78], [184, -91], [187.5, -101]], 0, { bij: BIJ.hoepel, maat: 0.68, vaart: 2.1 }); loopt(W.knecht, K.ren, [[184.8, -62], [188, -76], [185.5, -90], [189, -100]], 0, { maat: 0.7, vaart: 2.2 }); loopt(W.vrouw, K.ren, [[183, -69], [184.5, -80], [182.6, -93]], 0, { maat: 0.66, vaart: 2.1 }); groepje(180.5, -87, [W.grijs, W.heer], 0.4); staat(W.vrouw, K.mand, 132.5, -131.6, PI, { bij: BIJ.mand, vast: true });

// ---- in de Waag: bij elke schaal knechten, een schrijver of een koopman, en wie de kaas brengt. De gang waar je vliegt en de ruimte tussen de touwen blijven vrij
{ const A = Math.atan2(-WAAG.ux, WAAG.uy), I = (wie: number, klip: number, u: number, v: number, naar: number, meer: Partial<Rol> = {}) => { const [x, y] = WP(u, v); staat(wie, klip, x, y, A + naar, { h: 0.045, groet: -1, ...meer }); }, N = PI / 2, Z = -PI / 2;
  I(W.knecht, K.draag, -1.3, 10.3, Z, { bij: BIJ.kaas }); I(W.knecht, K.buk, -1.28, 8.12, N); I(W.heer, K.schrijf, -1.35, 6.5, 2.1, { bij: BIJ.bord }); I(W.boer, K.kijk, -2.75, 7.95, 0.5, { groet: K.wijs });
  I(W.werkman, K.draag, -1.3, 5.1, Z, { bij: BIJ.kaas }); I(W.knecht, K.buk, -1.3, 2.95, N); I(W.grijs, K.kijk, -2.62, 4.55, -0.1, { groet: K.klets });
  I(W.werkman, K.hijs, -4.62, 9.25, 0); I(W.knecht, K.buk, -2.66, 9.3, PI); I(W.knecht, K.buk, -4.62, 3.95, 0); I(W.heer, K.rook, -4.6, 4.75, -0.4, { bij: BIJ.pijp });
  I(W.knecht, K.buk, 4.66, 9.2, PI); I(W.boer, K.praat, 4.62, 8.35, PI - 0.5); I(W.knecht, K.hijs, 4.64, 4.2, PI); I(W.heer, K.schrijf, 4.6, 3.3, PI - 0.3, { bij: BIJ.bord }); I(W.werkman, K.draag, 4.55, 6.5, -2.6, { bij: BIJ.kaas });
  // voor de poort: drie heren die praten, twee die elkaar de hand geven boven een ton, een vrouw met een mand, en een zakkendrager die krom loopt
  groepje(...WP(-3.5, -3.6), [W.heer, W.grijs, W.heer], 0.5, 0.7); { const p = WP(3.3, -3.9), q = WP(4.35, -3.9); staat(W.heer, K.praat, ...p, A, { groet: -1 }); staat(W.boer, K.klets, ...q, A + PI, { groet: -1 }); } staat(W.vrouw, K.kijk, ...WP(2.5, -6.2), A + N);
  loopt(W.knecht, K.zak, [WP(-9.5, -7.5), WP(-7.6, -2), WP(-7.1, 3.2), WP(-5.9, 4.03)], 0, { bij: BIJ.zak, vaart: 1 }); loopt(W.knecht, K.duw, [WP(8.3, -11), WP(8, -3), WP(7.6, 3.2), WP(6.3, 4.1)], 0, { bij: BIJ.kruiwagen, vaart: 1 }); const D0 = WP(-14, 1.5), D1 = WP(-8.5, 6.5), D2 = WP(-7, 9.1), D3 = WP(-5.8, 9.27), baar: [number, number, number][] = [D0, D1, D2, D3].map(p => [...p, 0]); over(W.knecht, K.sjouw, baar, { vaart: 0.95 }, 7); over(W.werkman, K.sjouw, baar, { vaart: 0.95, bij: BIJ.baar }, 7, 1.95);
  // de schilders staan nog op hun ladder tegen de voorgevel, en achter de Waag zijn de metselaars bezig
  for (const u of [-3.75, 3.75]) staat(W.werkman, K.metsel, ...WP(u, -0.68), A + N, { h: 1.95, vast: true, groet: -1, bij: BIJ.troffel, stof: [0.3, 0.28, 0.24] }); staat(W.knecht, K.kijk, ...WP(4.9, -1.5), A + 2.2);
  I(W.werkman, K.metsel, 3.3, 14.3, Z, { bij: BIJ.troffel, h: 0 }); I(W.werkman, K.hak, -3, 17.2, 2.2, { bij: BIJ.hamer, h: 0 }); I(W.knecht, K.schep, 4.6, 17, 0.5, { bij: BIJ.schop, h: 0 }); I(W.heer, K.wijs, -4.4, 15.2, 0.4, { h: 0 }); }

// ---- de straatmakers: knielen op het zand, scheppen, en klinkers aanbrengen
for (const [wie, x, y, a] of [[W.werkman, 47.6, 80.4, 1.9], [W.knecht, 49.2, 77.9, 2.1], [W.werkman, 45.9, 77.9, 1.4], [W.werkman, 51.3, 81.5, 2.6]] as const) staat(wie, K.kniel, x, y, a, { groet: -1 }); staat(W.werkman, K.schep, 43, 76, om([43, 76], [45.5, 74.5]), { bij: BIJ.schop }); staat(W.knecht, K.schep, 37.6, 78.8, om([37.6, 78.8], [34.5, 76.4]), { bij: BIJ.schop }); loopt(W.werkman, K.duw, [[38.5, 73], [41.5, 71.5], [44, 70.8], [53.5, 78.5]], 0, { bij: BIJ.kruiwagen, vaart: 0.95 }); staat(W.werkman, K.slok, 53.6, 84.6, 3, { bij: BIJ.kroes }); staat(W.grijs, K.stok, 44.5, 84.2, -0.8, { bij: BIJ.wandelstok });

// ---- om het stadhuis: poeliers onder het rode schavot, varkensvlees onder de luifel, en volk op de trap
{ const A = Math.atan2(-13, 40), R = (wie: number, klip: number, x: number, t: number, naar: number, meer: Partial<Rol> = {}) => { const [X, Y] = RP(x, t); staat(wie, klip, X, Y, A + naar, meer); }, N = PI / 2, Z = -PI / 2;
  R(W.boerin, K.zit, -2.6, 36.2, N, { groet: -1, h: -0.02 }); R(W.vrouw, K.praat, 0.2, 35.9, N, { groet: -1 }); R(W.boer, K.klets, 2.8, 36.1, N, { groet: -1 }); R(W.vrouw, K.kijk, -2.1, 40.6, Z); R(W.heer, K.wijs, 1.2, 40.9, Z); R(W.boerin, K.kijk, 3.2, 40.5, Z - 0.3);
  R(W.boer, K.kruis, -7.3, 6.4, PI, { groet: -1 }); R(W.vrouw, K.praat, -7.3, 10.8, PI, { groet: -1 }); R(W.knecht, K.kijk, -10, 7.1, 0); R(W.vrouw, K.mand, -10.2, 11.5, 0.1, { bij: BIJ.mand, vast: true });
  groepje(...RP(-1.6, -5.2), [W.heer, W.heer, W.grijs], 0.9, 0.72); R(W.heer, K.slenter, 2.6, -4.6, Z, { vast: true }); staat(W.knecht, K.kijk, 51.6, 7.2, PI); R(W.boerin, K.mand, 9, 12.4, PI - 0.4, { bij: BIJ.mand, vast: true });
  const slee = opRit(1.95, 1.05); ROLLEN.push({ wie: W.knecht, klip: K.wandel, x: 0, y: 0, naar: 0, groet: -1, stof: kleed(W.knecht), volgt: tijd => { const [x, y, a] = slee(tijd); return [x, y, 0, a, tijd * 1.15]; } }); } // de voerman loopt naast zijn paard
// de koemarkt aan de westkant: een boer bij zijn koe, en een slager die keurt
for (const [wie, klip, x, y, a] of [[W.boer, K.praat, 17.3, 9.4, 0.3], [W.heer, K.wijs, 17.1, 14.1, 0.2], [W.boer, K.rook, 17.2, 20.9, 0.4], [W.grijs, K.kijk, 15.6, 18.1, 0.3], [W.boer, K.klets, 15.4, 13.2, 0.9], [W.boerin, K.kijk, 17.4, 26, 0.1]] as const) staat(wie, klip, x, y, a, { ...(klip === K.rook && { bij: BIJ.pijp }) });
loopt(W.knecht, K.hoepel, [[24, -36], [31, -33], [40, -34.5], [47, -31]], 0, { bij: BIJ.hoepel, maat: 0.68, vaart: 2 }); loopt(W.vrouw, K.ren, [[23, -37.5], [30, -34.6], [39, -36], [45, -33]], 0, { maat: 0.64, vaart: 2.1 });

// ---- de tuin van het Catharina Gasthuis, waar je achterlangs vliegt
staat(W.vrouw, K.buk, 119, -141, 0.4, { groet: -1 }); staat(W.boerin, K.hak, 117.5, -133.5, 1.2, { groet: -1, bij: undefined }); staat(W.vrouw, K.wijs, 120.5, -149.5, 2.2, { groet: -1 }); loopt(W.grijs, K.stok, [[108, -131], [114, -134.5], [118.5, -138.5], [119.5, -146.5], [121.5, -153.5]], 0, { bij: BIJ.wandelstok, vaart: 0.6 });

// ---- de mensen in de verstopte verhalen; de spullen staan in verstopt.ts. `bij_`: `u` langs het stuk, en `z` ervoor
{ const bij_ = (p: { x: number; y: number; w: number }, u: number, z: number): [number, number] => [p.x - Math.sin(p.w) * u + Math.cos(p.w) * z, p.y + Math.cos(p.w) * u + Math.sin(p.w) * z], zet = (p: { x: number; y: number; w: number }, wie: number, klip: number, u: number, z: number, naar: number, meer: Partial<Rol> = {}) => staat(wie, klip, ...bij_(p, u, z), p.w + naar, { groet: -1, ...meer });
  const muur = { x: MUURGAT.x, y: MUURGAT.y, w: MUURGAT.hoek - PI / 2 }; zet(muur, W.knecht, K.hijs, 0.1, 0.12, 0, { h: 5.4, vast: true, stof: KLEED[W.knecht][1] }); zet(muur, W.grijs, K.kijk, 1.25, -0.1, 0.5, { h: 5.4, vast: true }); aanBoord(() => BODE, W.heer, K.wijs, 0.95, 0.05, -0.05, PI / 2 + 0.25, { stof: KLEED[W.heer][4] }); // de post: trekken, toekijken, en de bode beneden
  zet(V.leerling, W.knecht, K.rol, 0.3, -0.62, 0.15, { maat: 0.68, stof: KLEED[W.knecht][4] });
  // de schuilkerk: om de paar tellen glipt er iemand de gang in, en op de hoek staat er een te kijken of de kust veilig is
  { const pad: Punt[] = [[-157.5, -303], [-163.5, -297.6], [-168.2, -293.2], [-165.6, -290.2], [-160.6, -284.6], [-156.5, -280]], d = [0]; for (let i = 1; i < pad.length; i++) d.push(d[i - 1] + Math.hypot(pad[i][0] - pad[i - 1][0], pad[i][1] - pad[i - 1][1])); const lang = d[d.length - 1], keer = 30, vaart = 1.2;
    for (const [i, wie] of [W.vrouw, W.heer, W.grijs, W.boerin, W.werkman].entries()) ROLLEN.push({ wie, klip: wie === W.grijs ? K.stok : K.wandel, x: pad[0][0], y: pad[0][1], naar: 0, groet: -1, stof: [KLEED[W.vrouw][6], null, KLEED[W.grijs][1], KLEED[W.boerin][5], KLEED[W.werkman][4]][i], ...(wie === W.grijs && { bij: BIJ.wandelstok }), volgt: tijd => { const s = ((((tijd + i * 5.6 + (i % 2)) % keer) + keer) % keer) * vaart; if (s >= lang) return null; let k = 1; while (d[k] < s) k++; const f = (s - d[k - 1]) / (d[k] - d[k - 1]), [a, b] = [pad[k - 1], pad[k]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0, Math.atan2(b[1] - a[1], b[0] - a[0]), s]; } });
    staat(W.boer, K.kijk, -170.6, -290.9, -2.5, { groet: -1, stof: KLEED[W.boer][1] }); }
  zet(V.paard, W.paard, K.sta, 0.5, 2.35, PI - 0.16, { bij: BIJ.halster, stof: VACHT.vos }); zet(V.paard, W.boer, K.kijk, 1.5, 1.35, PI + 0.5, { stof: KLEED[W.boer][0] });
  zet(V.vis, W.schipper, K.wijs, -1.15, -0.75, 0.75, {}); zet(V.vis, W.vrouw, K.kruis, 1.15, 1.1, PI + 0.7, { stof: KLEED[W.vrouw][2] }); zet(V.vis, W.knecht, K.kijk, -0.2, 1.3, PI, { maat: 0.66, stof: KLEED[W.knecht][2] });
  aanBoord(() => [TUIN.x, TUIN.y, TUIN.hoek], W.boerin, K.buk, 1.75, -0.5, 0.49, PI - 0.5, { stof: KLEED[W.boerin][0] });
  zet(V.kwakel, W.grijs, K.zit, -1.15, 0.05, 0.3, { h: 0.5 - 0.514, stof: KLEED[W.grijs][1] }); zet(V.kwakel, W.schipper, K.zit, -0.05, 0.05, -0.1, { h: 0.5 - 0.589 }); zet(V.kwakel, W.grijs, K.zit, 1.1, 0.05, -0.4, { h: 0.5 - 0.514, maat: 0.97, stof: KLEED[W.grijs][4] }); zet(V.kwakel, W.grijs, K.stok, 2.35, 0.35, 2.5, { bij: BIJ.wandelstok, stof: KLEED[W.grijs][3] });
  zet(V.delft, W.werkman, K.wijs, 0.35, -0.5, 0.2, { h: 0.02, stof: KLEED[W.werkman][5] }); zet(V.delft, W.heer, K.kijk, -0.75, 0.95, PI + 0.3); zet(V.delft, W.vrouw, K.kruis, 1.7, 0.9, PI - 0.6, { stof: KLEED[W.vrouw][4] });
  zet(V.spin, W.werkman, K.wijs, 0.9, 0.9, 1.1, { stof: KLEED[W.werkman][6] });
  zet(V.zand, W.knecht, K.kniel, -0.85, 0.9, 2.5, { maat: 0.66, stof: KLEED[W.knecht][5] }); zet(V.zand, W.vrouw, K.kijk, 1.05, 1.5, PI + 0.5, { maat: 0.64, stof: KLEED[W.vrouw][3] });
  zet(V.niets, W.heer, K.zit, 0, 0.02, 0, { h: 0.49 - 0.499, stof: KLEED[W.heer][6] });
  zet(V.salm, W.werkman, K.hijs, 1.9, 2.55, PI + 0.6, { stof: KLEED[W.werkman][3] }); zet(V.salm, W.heer, K.wijs, -1.1, 3.1, PI - 0.3, { stof: KLEED[W.heer][4] }); zet(V.salm, W.werkman, K.kijk, 2.9, 1.7, PI + 0.9, { stof: KLEED[W.werkman][4] }); }

// ---- en de rest van de stad: wie waar staat en loopt is uitgerekend door tools/gouda1670/drukte.mjs
for (const q of MENIGTE) {
  const [loop, wie, klip] = q, kleur = (n: number) => KLEED[wie][n % KLEED[wie].length], bij = (n: number) => (n < 0 ? undefined : n);
  if (loop) ROLLEN.push({ wie, klip, x: q[7] / 100, y: q[8] / 100, naar: 0, pad: Array.from({ length: (q.length - 7) / 2 }, (_, i): Punt => [q[7 + i * 2] / 100, q[8 + i * 2] / 100]), stof: kleur(q[5]), groet: -1, vaart: q[3] / 100, bij: bij(q[4]), maat: q[6] / 100 });
  else ROLLEN.push({ wie, klip, x: q[3] / 100, y: q[4] / 100, naar: q[5] / 100, stof: kleur(q[7]), bij: bij(q[6]), maat: q[8] / 100, ...(klip === K.zit && { h: -0.06 }), ...(klip === K.buk || klip === K.zit || klip === K.kniel ? { groet: -1 } : {}) });
}

// de meesten gaan gewoon door met wat ze deden: kijkt iedereen tegelijk op, dan lijkt het een toneelstuk
for (const q of ROLLEN) if (q.groet === undefined && q.bij === undefined && !q.pad && r() < 0.62) q.groet = -1;

/** Wie niets te doen heeft, kijkt soms op als de drone langskomt, of wijst ernaar. */
export class Volk extends Gangers { constructor() { super(ROLLEN, [K.wijs, K.kijk, 0.3]); } }
