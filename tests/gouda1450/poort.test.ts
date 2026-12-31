import { describe, expect, it } from 'vitest';
import { CatmullRomCurve3, Vector3 } from 'three';
import { BANEN } from '../../src/gouda1450/route';
import { BOOG, Drempel, inSteeg, STEEG, STEEGMATEN, steegVorm } from '../../src/gouda1450/stad/poort';
import { ROLLEN, Volk } from '../../src/gouda1450/stad/volk';

const lijn = BANEN[0].lijn, N = 4000, punten = lijn.getSpacedPoints(N);
describe('de poort van nu naar toen', () => {
  it('staat om het begin van de route heen, met de boog precies op de lijn', () => {
    expect(STEEGMATEN.links).toBeCloseTo(STEEGMATEN.lang, 3); expect(STEEGMATEN.rechts).toBeCloseTo(STEEGMATEN.lang, 3);
    let door = 0; for (const p of punten.slice(0, N / 4)) { const [u, z] = inSteeg(p.x, p.z); if (u > STEEG.eind + 0.5) break; expect(Math.abs(z)).toBeLessThan(0.7); if (u < STEEG.voor) continue; door++; expect(p.y).toBeLessThan(BOOG.voet + 0.6); expect(p.y).toBeGreaterThan(1.5); }
    expect(door).toBeGreaterThan(2);
  });
  it('laat je één keer door de poort gaan, en is daarna weg', () => {
    const d = new Drempel(); let keer = 0; d.stap(new Vector3(0, 50, 0)); for (const p of punten) if (d.stap(p)) keer++; expect(keer).toBe(1); expect(d.nu).toBe(false);
    for (const p of punten.slice(0, 40)) d.stap(p); expect(d.nu).toBe(true); // je bent teruggezet naar het begin
  });
  it('komt niet terug als je de ronde afvliegt en weer bij het begin uitkomt', () => {
    const d = new Drempel(), rond = new CatmullRomCurve3([...punten.filter((_, i) => i % 40 === 0), punten[N], ...BANEN[0].terug], true).getSpacedPoints(3000), thuis = rond.findIndex((p, i) => i > 300 && p.distanceTo(punten[0]) < 1); expect(thuis).toBeGreaterThan(2000);
    d.stap(new Vector3(0, 50, 0)); let keer = 0; for (const p of rond) if (d.stap(p)) keer++; for (const p of rond.slice(0, 300)) { d.stap(p); expect(d.nu).toBe(false); } expect(keer).toBe(1);
  });
  it('is een gesloten doos: alleen door de boog zie je 1450', () => {
    const v = steegVorm(), p = v.getAttribute('position'), I = v.index; const drie: [Vector3, Vector3, Vector3][] = [], q = (i: number) => new Vector3().fromBufferAttribute(p, i); const n = I ? I.count : p.count; for (let i = 0; i < n; i += 3) drie.push([0, 1, 2].map(k => q(I ? I.getX(i + k) : i + k)) as [Vector3, Vector3, Vector3]);
    expect(drie.length).toBeLessThan(26000); const oog = new Vector3(STEEG.x, 2.7, -STEEG.y), c = Math.cos(STEEG.hoek), s = Math.sin(STEEG.hoek), e1 = new Vector3(), e2 = new Vector3(), h = new Vector3(), w = new Vector3(), qv = new Vector3();
    let lek = 0; for (let i = 0; i < 700; i++) {
      const y = 1 - (2 * (i + 0.5)) / 700, r = Math.sqrt(1 - y * y), a = i * 2.39996, R = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r), du = R.x * c - R.z * s, dz = R.x * s + R.z * c; if (du > 0) { const t = STEEG.voor / du, zz = dz * t, yy = 2.7 + y * t; if (Math.abs(zz) < BOOG.breed + 0.1 && yy > -0.2 && yy < BOOG.voet + BOOG.breed + 0.1) continue; }
      const raak = drie.some(([A, B, C]) => { e1.subVectors(B, A); e2.subVectors(C, A); h.crossVectors(R, e2); const d = e1.dot(h); if (Math.abs(d) < 1e-9) return false; w.subVectors(oog, A); const u = w.dot(h) / d; if (u < -1e-4 || u > 1.0001) return false; qv.crossVectors(w, e1); const vv = R.dot(qv) / d; return vv >= -1e-4 && u + vv <= 1.0001 && e2.dot(qv) / d > 0; }); if (!raak) lek++;
    }
    expect(lek).toBe(0);
  });
  it('heeft niemand van toen in de steeg, ook niet wie voorbij loopt', () => {
    const v = new Volk(), fout = new Set<string>(); for (let t = 0; t < 200; t += 0.8) { v.stap(t, { x: 1e4, y: 0, z: 1e4 }); v.mensen.forEach((m, i) => { const [u, z] = inSteeg(m.x, m.z); if (u > STEEG.achter && u < STEEG.eind && Math.abs(z) < STEEG.breed + 0.25) fout.add(`rol ${i}, wie ${ROLLEN[i]?.wie}: ${m.x.toFixed(0)}, ${(-m.z).toFixed(0)}`); }); }
    expect([...fout]).toEqual([]);
  });
});
