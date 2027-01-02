import { describe, expect, it } from 'vitest';
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { BANEN } from '../../src/gouda1450/route';
import { jaar, kijk, MIDDEN, naarStart, SCHOTEN, schotTijd, TIJD, tussen } from '../../src/gouda1450/spel/sprongpad';
import { nuVormen } from '../../src/gouda1450/beeld/nuvormen';
import { loskomst, stenen } from '../../src/gouda1450/stad/stenen';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

describe('de sprong naar 1450', () => {
  const s = BANEN[0].start, begin = new Vector3(s.pos.x, s.pos.y, s.pos.z);
  it('eindigt precies waar de route begint, met de neus de goede kant op', () => {
    naarStart(begin, s.yaw); const b = kijk(TIJD.eind), neus = b.naar.clone().sub(b.pos).setY(0).normalize();
    expect(b.pos.distanceTo(begin)).toBeLessThan(0.05); expect(neus.x).toBeCloseTo(-Math.sin(s.yaw), 2); expect(neus.z).toBeCloseTo(-Math.cos(s.yaw), 2);
  });
  it('vliegt vloeiend: geen sprongen in plek of kijkrichting', () => {
    naarStart(begin, s.yaw); let was = kijk(0); for (let t = 1 / 60; t <= TIJD.eind; t += 1 / 60) { const b = kijk(t), a = was.naar.clone().sub(was.pos).normalize(), c = b.naar.clone().sub(b.pos).normalize(); expect(b.pos.distanceTo(was.pos), `plek op ${t.toFixed(2)}`).toBeLessThan(4); expect(a.angleTo(c), `blik op ${t.toFixed(2)}`).toBeLessThan(0.03); was = b; }
  });
  it('blijft in het rondje buiten het stadhuis en binnen de huizen aan de Markt', () => { for (let t = 0; t <= TIJD.weg; t += 0.1) { const p = kijk(t).pos, r = Math.hypot(p.x - MIDDEN.x, -p.z - MIDDEN.y); expect(r).toBeGreaterThan(30); expect(r).toBeLessThan(t > 2.6 ? 38.5 : 47); } });
  it('telt van nu terug naar 1450 en nooit vooruit', () => { expect(jaar(0, 2027)).toBe(2027); expect(jaar(TIJD.golfAf, 2027)).toBe(1450); let w = 2027; for (let t = 0; t < TIJD.eind; t += 0.05) { const j = jaar(t, 2027); expect(j).toBeLessThanOrEqual(w); w = j; } });
  it('zit altijd tussen twee opnamen, ook als het rondje voorbij is', () => { for (let t = 0; t < TIJD.eind; t += 0.1) { const [i, d] = tussen(t); expect(i).toBeGreaterThanOrEqual(0); expect(i + 1).toBeLessThan(SCHOTEN.aantal); expect(d).toBeGreaterThanOrEqual(0); expect(d).toBeLessThanOrEqual(1); } expect(schotTijd(SCHOTEN.aantal - 1)).toBeCloseTo(SCHOTEN.tot); });
  it('tekent in beide sprongen van elk vastgelegd huis alle driehoeken', () => { for (const j of ['1450', '1670']) { const b = inflateRawSync(Buffer.from(readFileSync(`src/gouda${j}/beeld/later/nu.txt`, 'utf8'), 'base64')), { pos, ix } = nuVormen(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, MIDDEN); expect(b.length, j).toBe(4 + pos.length * 2 + ix.length * 2); expect(ix.length / 3, j).toBeGreaterThan(9000); let top = 0; for (const i of ix) top = Math.max(top, i); expect(top, j).toBe(pos.length / 3 - 1); } });
  it('haalt het stadhuis van boven naar beneden weg', () => { expect(loskomst(0, 26, -20, 0.5)).toBeLessThan(loskomst(0, 12, -20, 0.5)); expect(loskomst(0, 12, -20, 0.5)).toBeLessThan(loskomst(0, 1, -20, 0.5)); for (const r of [0, 0.5, 1]) for (const h of [0, 10, 40]) { const v = loskomst(1, h, 3, r); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); } });
  it('knipt een muur in stenen zonder dat er muur bij komt of weg raakt', () => {
    const g = new BufferGeometry(), p = [40, 0, -5, 46, 0, -5, 46, 5, -5, 40, 0, -5, 46, 5, -5, 40, 5, -5]; g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(Array.from({ length: 6 }, () => [0, 0, 1]).flat()), 3)); g.setAttribute('aKleur', new BufferAttribute(new Uint8Array(24).fill(90), 4, true));
    const q = stenen(g), a = q.attributes.position, n = q.userData.gevel as number; let vlak = 0; for (let i = 0; i < n; i += 3) { const [x, y, z] = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(a, i + k)); vlak += y.sub(x).cross(z.sub(x)).length() / 2; } expect(vlak).toBeCloseTo(30, 1); expect(a.count).toBeGreaterThan(n);
  });
});
