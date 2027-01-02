// Wie er op een donderdagochtend in mei 1670 op straat is. Het is marktdag: boeren met kaas, sjouwers, schippers, vrouwen met manden, en rond de Waag de mannen die er werken.
// Kleuren geteld op een schilderij uit 1672: twee derde van de mantels is zwart, een derde bruin of grijs; wie sjouwt draagt rood, groen, blauwgroen of zandgeel. Wie welke kleur draagt is eigen keuze. Zuivere rekenkunde; src/beeld/volk.ts tekent ze.
import { Gangers, type Punt, type Rol } from '../../gouda1450/stad/gangers';
import { dobbel } from '../../gouda1450/stad/hout';
import { BIJ, KLIP as K, type Stof } from '../../gouda1450/stad/mens';
import { WIE as W } from '../../gouda1450/stad/wie';
import { MENIGTE } from './drukteplan';

/** Werkkleren, en het zwart van wie het zich kon veroorloven. */
const WOL: Stof[] = [[0.19, 0.055, 0.03], [0.11, 0.1, 0.085], [0.25, 0.2, 0.13], [0.045, 0.075, 0.075], [0.06, 0.055, 0.055], [0.075, 0.09, 0.05], [0.16, 0.12, 0.085], [0.21, 0.07, 0.04], [0.085, 0.07, 0.06]], RIJK: Stof[] = [[0.018, 0.018, 0.02], [0.024, 0.022, 0.022], [0.07, 0.052, 0.04], [0.016, 0.016, 0.018]];
const PI = Math.PI, r = dobbel(1670), wol = () => WOL[Math.floor(r() * WOL.length)], rijk = () => RIJK[Math.floor(r() * RIJK.length)];
const kleed = (wie: number): Stof => (wie === W.nar || wie === W.broeder ? null : wie === W.burger ? rijk() : wol());

export const ROLLEN: Rol[] = [];
const staat = (wie: number, klip: number, x: number, y: number, naar: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x, y, naar, stof: kleed(wie), ...meer }); };
const loopt = (wie: number, klip: number, pad: Punt[], zij: number, meer: Partial<Rol> = {}) => { ROLLEN.push({ wie, klip, x: pad[0][0], y: pad[0][1], naar: 0, pad, zij, stof: kleed(wie), groet: -1, vaart: 1.1 + 0.25 * r(), ...meer }); };
/** Twee of drie mensen die staan te praten. */
const groepje = (x: number, y: number, wie: number[], draai = 0, ruim = 0.62) => wie.forEach((w, i) => { const a = draai + (i / wie.length) * 2 * PI; staat(w, i % 2 ? K.klets : K.praat, x + Math.cos(a) * ruim, y + Math.sin(a) * ruim, a + PI); });

// ---- de Markt
groepje(54, 82, [W.burger, W.boerin, W.drager], 0.4); groepje(84, 92, [W.burger, W.burger], 1.2); groepje(40, 60, [W.vrouw, W.boerin], 0.2); staat(W.drager, K.duw, 60, 78, 1.2, { bij: BIJ.kruiwagen, groet: -1 }); loopt(W.vrouw, K.mand, [[30, 70], [52, 74], [60, 64], [66, 50]], 0, { bij: BIJ.mand });

// ---- en de rest van de stad: wie waar staat en loopt is vooraf uitgerekend
for (const q of MENIGTE) {
  const [loop, wie, klip] = q, kleur = (n: number) => (wie === W.nar || wie === W.broeder ? null : wie === W.burger ? RIJK[n % RIJK.length] : WOL[n % WOL.length]), bij = (n: number) => (n < 0 ? undefined : n);
  if (loop) ROLLEN.push({ wie, klip, x: q[7] / 100, y: q[8] / 100, naar: 0, pad: Array.from({ length: (q.length - 7) / 2 }, (_, i): Punt => [q[7 + i * 2] / 100, q[8 + i * 2] / 100]), stof: kleur(q[5]), groet: -1, vaart: q[3] / 100, bij: bij(q[4]), maat: q[6] / 100 });
  else ROLLEN.push({ wie, klip, x: q[3] / 100, y: q[4] / 100, naar: q[5] / 100, stof: kleur(q[7]), bij: bij(q[6]), maat: q[8] / 100 });
}

/** Wie niets te doen heeft, kijkt op als de drone langskomt of wijst ernaar. */
export class Volk extends Gangers { constructor() { super(ROLLEN, [K.wijs, K.kijk, 0.5]); } }
