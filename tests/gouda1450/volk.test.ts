// Niemand staat in 1450 in een muur, een kraam of het water, ook niet wie onderweg is.
import { expect, test } from 'vitest';
import { Vector3 } from 'three';
import { KLIP } from '../../src/gouda1450/stad/mens';
import { DIJKBRUG, DIJKSPOORT } from '../../src/gouda1450/stad/muren';
import { ROLLEN, Volk } from '../../src/gouda1450/stad/volk';
import { lees, toen } from './hulp';

const kade = new Int16Array(lees('kade.txt'));
/** Of een punt in het water ligt: het water zit altijd rechts van de oever. Op een hoek telt de oever waar je het verst van opzij staat. */
const opDeBrug = (x: number, y: number) => { const c = Math.cos(DIJKSPOORT.hoek), s = Math.sin(DIJKSPOORT.hoek), dx = x - DIJKSPOORT.x, dy = y - DIJKSPOORT.y, l = -dx * c - dy * s; return l > DIJKBRUG.poort && l < DIJKBRUG.dijk && Math.abs(dx * s - dy * c) < DIJKBRUG.breed / 2; };
const nat = (x: number, y: number) => {
  if (opDeBrug(x, y)) return false;
  let best = Infinity, kant = 0; for (let i = 0; i < kade.length; i += 5) {
    const ax = kade[i] / 40, ay = kade[i + 1] / 40, dx = kade[i + 2] / 40 - ax, dy = kade[i + 3] / 40 - ay, l = Math.hypot(dx, dy); if (l < 0.01) continue; const px = x - ax, py = y - ay, t = Math.min(1, Math.max(0, (px * dx + py * dy) / (l * l))), d = Math.hypot(px - dx * t, py - dy * t), opzij = (px * dy - py * dx) / l;
    if (d < best - 0.001 || (d < best + 0.001 && Math.abs(opzij) > Math.abs(kant))) { best = d; kant = opzij; } } return kant > 0 && best > 0.02;
};
const weg = new Vector3(), vrij = (x: number, y: number, h: number) => Math.min(toen.afstand(new Vector3(x, h + 1.45, -y), weg), toen.afstand(new Vector3(x, h + 0.9, -y), weg));
const naam = (w: number, k: number, x: number, y: number) => `${['drager', 'metselaar', 'burger', 'vrouw', 'boerin', 'broeder', 'nar', 'schipper'][w]} ${Object.entries(KLIP).find(q => q[1] === k)![0]} op ${x.toFixed(1)}, ${y.toFixed(1)}`;

test('wie staat, staat vrij en droog', () => {
  const fout = ROLLEN.filter(q => !q.pad && !q.vast && !q.volgt).flatMap(q => { const d = vrij(q.x, q.y, q.h ?? 0), n = !q.h && nat(q.x, q.y); return d < 0.24 || n ? [`${naam(q.wie, q.klip, q.x, q.y)}: ${n ? 'in het water' : d.toFixed(2)}`] : []; }); expect(fout).toEqual([]);
});
test('wie loopt, loopt nergens doorheen', () => {
  const v = new Volk(), oog = { x: 1e4, y: 0, z: 1e4 }, fout = new Map<string, string>(), gezien = new Set<string>(), lopers = ROLLEN.map((q, i) => ({ q, i })).filter(({ q }) => q.pad);
  for (let t = 0; t < 420; t += 0.7) { v.stap(t, oog); for (const { q, i } of lopers) { const m = v.mensen[i], cel = `${Math.round(m.x * 5)},${Math.round(m.z * 5)}`; if (gezien.has(cel)) continue; gezien.add(cel); const d = vrij(m.x, -m.z, 0), n = nat(m.x, -m.z), k = `${naam(q.wie, q.klip, q.pad![0][0], q.pad![0][1])}/${q.zij}`; if (d < 0.24 || n) fout.set(`${k} bij ${Math.round(m.x / 3) * 3}, ${Math.round(-m.z / 3) * 3}`, n ? 'nat' : d.toFixed(2)); } }
  expect([...fout].map(q => q.join(': '))).toEqual([]);
});
test('van dichtbij slaan mensen een kruis of ze wijzen', () => {
  const v = new Volk(), i = ROLLEN.findIndex(q => q.klip === KLIP.praat && !q.pad), q = ROLLEN[i], oog = { x: q.x + 5, y: 4, z: -q.y }; for (let t = 0; t < 4; t += 0.05) v.stap(t, oog); expect(v.mensen[i].mix).toBeGreaterThan(0.95); expect([KLIP.kruis, KLIP.wijs]).toContain(v.mensen[i].klip2);
  for (let t = 4; t < 9; t += 0.05) v.stap(t, { x: 1e4, y: 0, z: 1e4 }); expect(v.mensen[i].mix).toBeLessThan(0.05);
});
