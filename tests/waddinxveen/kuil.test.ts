// De lage kant van het Gouweplein: de weg en de parkeerplaats liggen drieënhalve meter onder het plein, en in de hal brengen twee roltrappen je naar beneden.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DOORZICHT } from '../../src/beeld/doorzicht';
import { grondvlak } from '../../src/beeld/grondvlak';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { BANEN } from '../../src/waddinxveen/route';
import { BOVEN, DIEP, HAL, MUUR, ONDER, RAND, TRAP, TREDEN, hoogte, hoogteBij, laagte, trapHoogte } from '../../src/waddinxveen/stad/laagte';
import { KNIK, RONDJE, ROL, opRondje, rolGlsl, rolHoogte, treeHoogte } from '../../src/waddinxveen/stad/roltrap';
import { VERTROKKEN } from '../../src/waddinxveen/stad/zuidplein';
import { stad, waddinxveen as om } from './hulp';

type XY = readonly [number, number];
const opp = (r: readonly XY[]) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0)) / 2, binnen = (r: readonly XY[], x: number, y: number) => { let in_ = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) in_ = !in_; return in_; };
const totLijn = (l: readonly XY[], x: number, y: number) => { let d = 1e9; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], u = l[i + 1][0] - a, v = l[i + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, y - b - v * t)); } return d; };
const NEER = new Vector3(0, -1, 0), p = new Vector3(), lijn = (id: string) => { const b = BANEN.find(x => x.id === id)!; return rondeLijn(hangLichtjes(om, b as never), b as never); };

describe('de kuil achter het Gouweplein', () => {
  it('is een gat in de vlakke stad, waar de grond precies in past', () => {
    const g = grondvlak(2400), a = g.attributes.position.array, ix = g.index!.array; let som = 0;
    for (let i = 0; i < ix.length; i += 3) { const [A, B, C] = [0, 1, 2].map(k => [a[ix[i + k] * 3], a[ix[i + k] * 3 + 2]]), o = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]); expect(o).toBeGreaterThan(0); som += o / 2; expect(binnen(RAND, (A[0] + B[0] + C[0]) / 3, -(A[1] + B[1] + C[1]) / 3), `${i}`).toBe(false); }
    expect(Math.abs(som - (2400 * 2400 - opp(RAND)))).toBeLessThan(2); expect(laagte!.rand).toBe(RAND); expect(DOORZICHT).toEqual([212, 216]);
  });
  it('ligt beneden drieënhalve meter lager, en loopt langs de rand vloeiend op naar de straat', () => {
    expect(DIEP).toBe(3.5); for (const [x, y] of [[-368, -262], [-340, -236], [-445, -268], [-320, -222], [-399, -282]]) expect(hoogte(x, y), `${x}, ${y}`).toBeLessThan(-3.2); for (const [x, y] of [[-368, -228], [-400, -240], [-290, -260], [-368, -330], [-470, -280]]) expect(hoogte(x, y), `${x}, ${y}`).toBeGreaterThan(-0.05);
    for (const [x, y] of BOVEN) for (const [u, v] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) if (totLijn(MUUR, x, y) > 1) expect(hoogte(x + u, y + v)).toBeGreaterThan(-0.12);
    const mis: string[] = []; for (let x = -470; x < -292; x += 0.7) for (let y = -330; y < -212; y += 0.7) { const h = hoogte(x, y); expect(h).toBeLessThan(0.01); expect(h).toBeGreaterThan(-DIEP - 0.01); if (totLijn(MUUR, x, y) < 0.5 || (x < -386 && x > -414 && y > -279 && y < -250) || (x > HAL.x0 - 5 && x < HAL.x1 + 1 && y > HAL.zuid - 1)) continue; for (const [u, v] of [[0.25, 0], [0, 0.25]]) if (totLijn(MUUR, x + u, y + v) > 0.5 && Math.abs(hoogte(x + u, y + v) - h) > 0.3) mis.push(`${x.toFixed(1)}, ${y.toFixed(1)}`); } expect(mis.slice(0, 9)).toEqual([]);
  });
  it('heeft een brede trap die in gelijke treden naar beneden gaat', () => {
    expect(TREDEN.length).toBe(TRAP.treden - 1); TREDEN.forEach((t, i) => { expect(t.h).toBeCloseTo((-DIEP * (i + 1)) / TRAP.treden, 5); for (const [x, y] of t.rand) expect(Math.abs(trapHoogte(x, y) - t.h)).toBeLessThan(DIEP / TRAP.treden + 0.02); if (i) expect(opp(t.rand)).toBeGreaterThan(8); });
    let voor = 0.01; for (let y = -257; y > -279; y -= 0.1) { const h = hoogte(-401 + (y + 257) * 0.1, y); expect(h).toBeLessThanOrEqual(voor + 1e-6); expect(voor - h).toBeLessThan(0.06); voor = h; } expect(voor).toBeCloseTo(-DIEP, 1);
  });
  it('zet auto\'s, fietsen, bomen en mensen op de lage grond, en laat niemand zweven', () => {
    const mis: string[] = []; let telt = 0; for (const g of stad.groepen) { if (g.loopt || g.rit || g.rond) continue; for (let i = 0; i < g.plek.length; i += 4) { const x = g.plek[i], h = g.plek[i + 1], y = -g.plek[i + 2]; if (!binnen(RAND, x, y) || totLijn(RAND, x, y) < 0.3) continue; telt++; const op = hoogteBij(x, y, h); if (h < op - 0.12) mis.push(`onder de grond: ${x.toFixed(1)}, ${y.toFixed(1)} op ${h.toFixed(2)}`); else if (h > op + 0.12) { const onder = om.kijk(p.set(x, h + 0.4, -y), NEER, 12) - 0.4; if (onder > 0.45) mis.push(`zweeft: ${x.toFixed(1)}, ${y.toFixed(1)} op ${h.toFixed(2)}`); } } } expect(telt).toBeGreaterThan(60); expect(mis.slice(0, 12)).toEqual([]); expect(VERTROKKEN.length).toBeGreaterThan(0);
  });
  it('heeft onder het plein en onder de daktuin een garage waar de vloer laag ligt', () => { for (const [x0, y0, x1, y1] of Object.values(ONDER)) { const x = (x0 + x1) / 2, y = (y0 + y1) / 2; expect(hoogteBij(x, y, -2)).toBe(-DIEP); expect(hoogteBij(x, y, 1)).toBeGreaterThan(-0.01); } });
});

describe('de roltrappen in de hal', () => {
  it('brengen je van het plein naar de weg, met treden die in de vloer verdwijnen', () => {
    expect(rolHoogte(ROL.boven)).toBeCloseTo(ROL.dik, 2); expect(rolHoogte(ROL.voet)).toBeCloseTo(ROL.dik - DIEP, 2); for (let z = ROL.boven; z < ROL.voet; z += 0.05) expect(rolHoogte(z + 0.05)).toBeLessThanOrEqual(rolHoogte(z) + 1e-9); expect(KNIK[0]).toBeGreaterThan(ROL.boven + ROL.rond); expect(KNIK[1]).toBeLessThan(ROL.voet - ROL.rond);
    for (const om_ of [true, false]) for (let t = 0; t < 4; t += 0.05) for (const z of [242.3, 245.1, 246.9, 249.6]) expect(Math.abs(treeHoogte(z, t, om_) - rolHoogte(z))).toBeLessThan(0.125);
  });
  it('rekenen in de shader hetzelfde uit', () => {
    const js = rolGlsl.split('vec3')[0].replace(/float (rol\w+)\(float (\w)\)/g, 'function $1($2)'), f = new Function(`${js}; return rolHoogte;`)() as (z: number) => number; for (let z = 241; z < 252; z += 0.13) expect(f(z) + ROL.dik).toBeCloseTo(rolHoogte(z), 3);
  });
  it('hebben bezoekers die op hun tree blijven staan, en hun rondje zonder sprong lopen', () => {
    const n = 0.05; let stond = 0, liep = 0; for (const van of [0, 17.3]) for (let t = 0; t < RONDJE * 1.2; t += n) { const a = opRondje(van + t, 40 + t), b = opRondje(van + t + n, 40 + t + n); expect(Math.hypot(b.x - a.x, b.z - a.z), `${t.toFixed(1)}`).toBeLessThan(n * 1.6); expect(Math.abs(b.h - a.h)).toBeLessThan(0.26);
      if (a.stil === 1) { stond++; expect(a.x === ROL.op || a.x === ROL.af).toBe(true); expect(a.h).toBeCloseTo(treeHoogte(a.z, 40 + t, a.x === ROL.op), 5); } else { liep++; if (a.z < ROL.boven) expect(a.h).toBeGreaterThan(-0.01); if (a.z > ROL.voet) expect(a.h).toBeLessThan(-DIEP + 0.05); } } expect(stond).toBeGreaterThan(400); expect(liep).toBeGreaterThan(400);
    const a = opRondje(0, 0), b = opRondje(RONDJE, 0); expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.01);
  });
});

describe('de vlucht door de hal', () => {
  it('gaat over het hekje, langs de roltrappen omlaag en door de open deur, met een meter speling', () => {
    const g = lijn('gouweplein'), w = new Vector3(); let hek = 0, deur = 0, laagst = 9, krap = 9, steil = 0; const voor = new Vector3(), q = new Vector3();
    for (let s = 190; s < 262; s += 0.25) { g.op(s, q); const z = q.z; krap = Math.min(krap, om.afstand(q, w)); laagst = Math.min(laagst, q.y); if (s > 190) steil = Math.max(steil, Math.abs(q.y - voor.y) / Math.max(0.01, Math.hypot(q.x - voor.x, q.z - voor.z))); if (voor.z < -HAL.vide && z >= -HAL.vide) hek = q.y; if (voor.z < -HAL.zuid && z >= -HAL.zuid) { deur = q.y; expect(q.x).toBeGreaterThan(-369.7); expect(q.x).toBeLessThan(-366.3); } voor.copy(q); }
    expect(hek).toBeGreaterThan(1.8); expect(deur).toBeLessThan(-1.3); expect(deur).toBeGreaterThan(-2.7); expect(laagst).toBeLessThan(-1.9); expect(krap).toBeGreaterThan(0.95); expect(steil).toBeLessThan(0.6);
  });
  it('raakt de grond niet, ook niet als je zo laag mogelijk vliegt', () => { for (const [x, y] of [[-368, -262], [-350, -268], [-330, -240]]) expect(om.kijk(p.set(x, 2, -y), NEER, 9)).toBeGreaterThan(4.5); });
});
