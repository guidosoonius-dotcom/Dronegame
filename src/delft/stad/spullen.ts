// Wat er in Delft op straat staat: groene lantaarns met een koperen kap, lichtmasten, verkeerslichten, bushokjes, paaltjes en prullenbakken. Ze staan waar ze volgens de kaart van de gemeente echt staan (tools/delft/leven.py).
// Elke vorm staat rechtop om zijn eigen plek; de voorkant is +z.
import type { Groep, Plek } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { groep } from '../../stad/leven';
import { AUTOPALEN, KOP, kruisBij, lenzen, type Lens } from './kruisen';
import { abri, afval, bloem, bord, glas, kast, laag, mast, paal, picknick, post, SPUL, vlag, wijzer } from './spulvormen';

export { lantaarn, SPUL } from './spulvormen';

type P = [number, number, number];
const ZWART: Kleur = [24, 26, 28], WIT: Kleur = [240, 240, 236];
const doos = () => new Bouwer();

/** De mast van de tram, met een arm over het spoor. */
const boven = () => doos().verf([82, 90, 96], MAT.glans).ring(0, 0, 0.15, 0.1, 0, 6.6, 8, 0, true).ring(0, 0, 0.12, 0.03, 6.6, 6.72, 8).staaf([0, 5.85, 0], [0, 6, 3.4], 0.04, 5).staaf([0, 6.5, 0], [0, 6, 2.6], 0.014, 3).verf([60, 40, 34], MAT.glans).staaf([0, 5.52, 2.5], [0, 5.95, 2.5], 0.035, 5).bouw();

/** Een paal met lampen onder elkaar. De lampen zelf zijn donker; wat er brandt tekent src/delft/beeld/levend.ts eroverheen. */
function stoplicht({ r, h, n }: { r: number; h: number; n: number }) {
  const b = doos(), top = h + (n * r * 3) / 2 + 0.05, dik = n > 2 ? 0.065 : 0.05; for (let i = 0, m = Math.round(top / 0.55); i < m; i++) b.verf(i % 2 ? WIT : ZWART, MAT.glans).ring(0, 0, dik, dik, (i * top) / m, ((i + 1) * top) / m, 7, 0, true);
  const half = r * 1.55, h0 = h - (n * r * 3) / 2, h1 = h + (n * r * 3) / 2; b.verf([20, 20, 22]).blok(-half, h0, -0.13, half, h1, 0.05); if (n > 2) b.verf(WIT, MAT.glans).vlak([-half - 0.17, h0 - 0.17, -0.03], [half + 0.17, h0 - 0.17, -0.03], [half + 0.17, h1 + 0.17, -0.03], [-half - 0.17, h1 + 0.17, -0.03]).verf([20, 20, 22]).vlak([-half - 0.12, h0 - 0.12, -0.02], [half + 0.12, h0 - 0.12, -0.02], [half + 0.12, h1 + 0.12, -0.02], [-half - 0.12, h1 + 0.12, -0.02]);
  for (let i = 0; i < n; i++) { const y = h1 - (i + 0.5) * r * 3; b.verf(([[44, 10, 8], [44, 30, 8], [8, 38, 22]] as Kleur[])[n === 2 ? i * 2 : i], MAT.glans).rondel(0, y, 0.056, r, 9).verf([20, 20, 22]); for (let j = 0; j < 4; j++) { const A = (v: number, z: number): P => { const a = -0.25 + (v / 4) * (Math.PI + 0.5); return [Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, z]; }; b.vlak(A(j, 0.05), A(j, 0.05 + r * 1.6), A(j + 1, 0.05 + r * 1.6), A(j + 1, 0.05)); } }
  b.verf([238, 190, 20], MAT.glans).blok(-0.07, 0.95, 0.04, 0.07, 1.17, 0.14); return b.bouw();
}
/** Alle lampen van de verkeerslichten, zodra het straatmeubilair er staat. */
export const LENZEN: Lens[] = [];
/** De palen waar je tegenaan kunt vliegen: straal en hoogte per soort. */
export const HOOG: Record<number, [number, number]> = { 5: [0.13, 8.1], 6: [0.16, 4.6], [SPUL.vlag]: [0.1, 7.5], [SPUL.boven]: [0.17, 6.7], [SPUL.licht]: [0.17, 2.7], [SPUL.wijzer]: [0.1, 2.8] };

export function meubilair(plekken: Plek[]): Groep[] {
  const van = (s: number) => plekken.filter(p => p.soort === s), staat = (s: number, tint?: (i: number) => Kleur) => van(s).map((p, i) => ({ x: p.x, y: p.y, w: p.hoek, tint: tint?.(i) })), KLEP: Kleur[] = [[70, 120, 78], [58, 100, 160], [222, 136, 52], [150, 154, 156]];
  const palen = van(SPUL.licht).flatMap(p => { const kruis = kruisBij(p.x, p.y); return kruis < 0 ? [] : [{ x: p.x, y: p.y, h: 0, w: p.hoek, kruis, loopt: true }]; }); LENZEN.length = 0; for (const p of [...AUTOPALEN, ...palen]) LENZEN.push(...lenzen(p));
  return [
    groep(mast(8, 1.3), staat(5), { ver: 320, lamp: true }), groep(laag(), staat(6), { ver: 210, zacht: 20, lamp: true }), groep(afval(), staat(SPUL.afval), { ver: 90, zacht: 10 }), groep(paal(), staat(SPUL.paal), { ver: 90, zacht: 10 }), groep(bloem(), staat(SPUL.bloem), { ver: 110, zacht: 12 }), groep(vlag(), staat(SPUL.vlag), { ver: 260 }), groep(wijzer(), staat(SPUL.wijzer), { ver: 100, zacht: 10 }), groep(picknick(), staat(SPUL.picknick), { ver: 120, zacht: 12 }), groep(abri(), staat(SPUL.abri), { ver: 220 }), groep(bord(), staat(SPUL.kaart), { ver: 100, zacht: 10 }),
    groep(boven(), staat(SPUL.boven), { ver: 300 }), groep(post(), staat(SPUL.post), { ver: 110, zacht: 12 }), groep(kast(), staat(SPUL.kast), { ver: 110, zacht: 12 }), groep(glas(), staat(SPUL.glas, i => KLEP[i % 4]), { ver: 120, zacht: 12 }), groep(stoplicht(KOP.auto), AUTOPALEN.map(({ x, y, h, w }) => ({ x, y, h, w })), { ver: 200 }), groep(stoplicht(KOP.loopt), palen, { ver: 140, zacht: 12 }),
  ];
}
