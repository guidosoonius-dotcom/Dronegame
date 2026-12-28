import { describe, expect, it } from 'vitest';
import { Bouwer } from '../src/stad/bouwer';
import { BEKEND } from '../src/stad/bekend';
import { ICONEN, vrijZicht } from '../src/stad/iconen';
import { lees } from './hulp';

const Q = 40, d = new DataView(lees('stad.txt')), nPand = d.getUint32(4, true), nVlak = d.getUint32(8, true), vlakAf = 16 + nPand * 6;
/** Het vak op de kaart van elk pand, rechtstreeks uit de stadsdata. */
const vakken = (() => {
  const V = new Map<number, [number, number, number, number]>(); let af = vlakAf + nVlak * 8;
  for (let f = 0; f < nVlak; f++) { const kop = vlakAf + f * 8, nr = d.getUint16(kop, true), n = d.getUint16(kop + 4, true), v = V.get(nr) ?? [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n; i++, af += 6) { const x = d.getInt16(af, true) / Q, y = d.getInt16(af + 2, true) / Q; v[0] = Math.min(v[0], x); v[1] = Math.min(v[1], y); v[2] = Math.max(v[2], x); v[3] = Math.max(v[3], y); } V.set(nr, v); }
  return V;
})();

describe('bekende panden', () => {
  it('staan elk op hun eigen pand, met het goede bouwjaar', () => {
    for (const i of ICONEN) { const [x0, y0, x1, y1] = vakken.get(i.nr)!, [x, y] = i.bij; expect(d.getUint16(16 + i.nr * 6, true), i.naam).toBe(i.jaar); expect(x > x0 - 1 && x < x1 + 1 && y > y0 - 1 && y < y1 + 1, `${i.naam} ligt in zijn vak`).toBe(true); }
    expect(new Set(ICONEN.map(i => i.nr)).size).toBe(ICONEN.length);
  });
  it('blijven bij hun pand en zijn licht genoeg voor een telefoon', () => {
    let samen = 0, straat = 0; for (const i of ICONEN) {
      const k = new Bouwer(), los = new Bouwer(); i.bouw!(k, los); const p = k.bouw().getAttribute('position').array, [x0, y0, x1, y1] = vakken.get(i.nr)!; const n = (k.bouw().index?.count ?? p.length / 3) / 3; if (BEKEND.includes(i)) straat += n; else samen += n; expect(n, i.naam).toBeGreaterThan(200); expect(n, i.naam).toBeLessThan(16000);
      const ruim = i.naam === 'De Visbanken' ? 30 : 4; for (let j = 0; j < p.length; j += 3) { expect(Number.isFinite(p[j] + p[j + 1] + p[j + 2]), i.naam).toBe(true); if (p[j] < x0 - ruim || p[j] > x1 + ruim || -p[j + 2] < y0 - ruim || -p[j + 2] > y1 + ruim) throw new Error(`${i.naam} steekt uit bij ${p[j].toFixed(1)}, ${(-p[j + 2]).toFixed(1)}`); }
    }
    console.log('bekende panden samen', samen, 'driehoeken'); expect(samen).toBeLessThan(110000); console.log('langs de haven en achter de kerk', straat); expect(straat).toBeLessThan(36000);
  });
  it('hebben vrij zicht: geen boom pal voor de gevel, en er verdwijnt er geen', () => {
    const oud = new Int16Array(lees('bomen.txt')), nieuw = vrijZicht(oud); expect(nieuw.length).toBe(oud.length); let verzet = 0; for (let i = 0; i < oud.length; i += 3) { const s = Math.hypot(nieuw[i] - oud[i], nieuw[i + 1] - oud[i + 1]) / Q; if (s) verzet++; expect(s).toBeLessThan(14); } expect(verzet).toBeGreaterThan(1); expect(verzet).toBeLessThan(20);
    for (const { voor, naam } of ICONEN) if (voor) { const [a, b] = voor, w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w; for (let i = 0; i < nieuw.length; i += 3) { const x = nieuw[i] / Q - a[0], y = nieuw[i + 1] / Q - a[1], u = x * tx + y * ty, z = x * ty - y * tx; expect(z > 0 && z < 11 && u > -0.4 && u < w + 0.4, naam).toBe(false); } }
  });
});
