import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { hoogtepunten, kadreer, plaats, punten, type Vak } from '../src/spel/kaart';
import { Opname } from '../src/spel/opname';
import { LANDMARKS, type Moment } from '../src/spel/take';
import { toeval } from './hulp';

/** Waar een punt op het scherm komt, met een echte camera en dezelfde verschuiving als in beeld.ts. */
function opScherm(p: Vector3, s: ReturnType<typeof kadreer>, b: number, h: number) {
  const c = new PerspectiveCamera(50, b / h, 0.1, 5000); c.position.copy(s.pos); c.rotation.set(s.neus, s.yaw, 0, 'YXZ'); c.fov = (2 * Math.atan(Math.tan(s.hoek / 2) / c.aspect) * 180) / Math.PI;
  c.setViewOffset(1000, 1000 / c.aspect, -1000 * s.schuif, (1000 * s.hef) / c.aspect, 1000, 1000 / c.aspect); c.updateMatrixWorld(); const v = p.clone().project(c); return { x: ((v.x + 1) / 2) * b, y: ((1 - v.y) / 2) * h };
}
const vlucht = (P: Vector3[], per = 0.5) => { const o = new Opname(); P.forEach((pos, i) => o.voeg({ pos, yaw: 0, rol: 0, klim: 0 }, i * per)); return o; };

describe('kaart op de uitslag', () => {
  it('past elke vlucht in het vrije vak, op elke schermmaat', () => {
    const r = toeval(4); for (let k = 0; k < 60; k++) {
      const n = 3 + Math.floor(r() * 40), P = Array.from({ length: n }, () => new Vector3(r() * 200 - 20, 2 + r() * 50, r() * 260 - 130)), [b, h] = [[852, 393], [667, 330], [1180, 820], [393, 700]][k % 4], vak: Vak = b > 560 ? { l: b * 0.42, b: 50, r: b - 40, o: h - 40 } : { l: 20, b: 20, r: b - 20, o: h * 0.4 };
      const s = kadreer(P, b, h, vak, 0.087, -0.66); for (const p of P) { const q = opScherm(p, s, b, h); expect(q.x).toBeGreaterThan(vak.l - 1.5); expect(q.x).toBeLessThan(vak.r + 1.5); expect(q.y).toBeGreaterThan(vak.b - 1.5); expect(q.y).toBeLessThan(vak.o + 1.5); }
    }
  });
  it('gaat ver genoeg weg voor een route van kilometers', () => {
    const P = [new Vector3(-760, 6, 440), new Vector3(230, 20, -300), new Vector3(-200, 60, 480), new Vector3(100, 5, 380)], vak: Vak = { l: 440, b: 60, r: 780, o: 330 }, s = kadreer(P, 852, 393, vak, 0.087, -0.66);
    for (const p of P) { const q = opScherm(p, s, 852, 393); expect(q.x).toBeGreaterThan(vak.l - 1.5); expect(q.x).toBeLessThan(vak.r + 1.5); expect(q.y).toBeGreaterThan(vak.b - 1.5); expect(q.y).toBeLessThan(vak.o + 1.5); }
  });
  it('komt bij een korte vlucht niet te dichtbij', () => {
    const P = [new Vector3(100, 3, -120), new Vector3(104, 3, -116)], s = kadreer(P, 852, 393, { l: 360, b: 50, r: 800, o: 350 }, 0, -0.66); expect(s.pos.distanceTo(P[0])).toBeGreaterThan(140);
  });
  it('legt bijschriften nooit over elkaar, over een knop of buiten het vak', () => {
    const r = toeval(9), vak: Vak = { l: 340, b: 14, r: 800, o: 377 }, knop: Vak = { l: 660, b: 14, r: 800, o: 58 }; let gelukt = 0, totaal = 0;
    for (let k = 0; k < 200; k++) {
      const A = Array.from({ length: 4 }, () => ({ x: 350 + r() * 440, y: 30 + r() * 330 })), M = A.map(() => ({ b: 90 + r() * 120, h: 28 })), P = plaats(A, M, vak, [knop]), R = P.flatMap((p, i) => (p ? [{ l: p.x, b: p.y, r: p.x + M[i].b, o: p.y + M[i].h }] : [])); totaal += 4; gelukt += R.length;
      for (const [i, p] of R.entries()) { expect(p.l >= vak.l && p.r <= vak.r + 0.6 && p.b >= vak.b && p.o <= vak.o).toBe(true); for (const q of [...R.slice(i + 1), knop]) expect(p.l < q.r && p.r > q.l && p.b < q.o && p.o > q.b).toBe(false); }
    }
    expect(gelukt / totaal).toBeGreaterThan(0.9);
  });
  it('kiest een plek naast de lijn als dat kan', () => {
    const lijn = Array.from({ length: 60 }, (_, i) => ({ x: 380 + i * 6, y: 160 })), [p] = plaats([{ x: 560, y: 190 }], [{ b: 150, h: 28 }], { l: 340, b: 14, r: 800, o: 377 }, [], lijn); expect(p!.y).toBeGreaterThan(190);
  });
  it('laat de mooiste momenten zien, met de juiste plek', () => {
    const o = vlucht([new Vector3(100, 3, -100), new Vector3(100, 3, -60), new Vector3(60, 30, 80)], 10), m: Moment[] = [...LANDMARKS.slice(0, 3).map((l, i) => ({ soort: 'kader' as const, naam: l.naam, punten: 250 * (i + 1), tijd: 5 + i })), { soort: 'doorgang', naam: 'Steeg', punten: 400, tijd: 4 }, { soort: 'doorgang', naam: 'Boomkruin', punten: 50, tijd: 2 }, { soort: 'opdracht', naam: 'precies', punten: 500, tijd: 6 }, { soort: 'opdracht', naam: 'film', punten: 500, tijd: 9 }];
    const h = hoogtepunten(o, m, { d: 0.35, tijd: 20 }); expect(h.map(x => x.tekst)).toEqual(['35 cm langs de toren', 'Toren van de Sint-Jan in kader, 750', 'Sint-Janskerk in kader, 500', 'Filmshot gehaald', 'Steeg, 400']);
    expect(hoogtepunten(o, [], { d: 0.6, tijd: 1 })[0].tekst).toBe('Rakelings, 60 cm'); expect(hoogtepunten(o, [], { d: 4, tijd: 1 })).toEqual([]);
  });
  it('houdt de tijd bij elk punt van de lijn', () => { const P = punten(vlucht([new Vector3(0, 3, 0), new Vector3(30, 3, 0), new Vector3(30, 3, 30)], 3)); expect(P.length).toBeGreaterThan(30); for (let i = 1; i < P.length; i++) expect(P[i].tijd).toBeGreaterThan(P[i - 1].tijd); });
});
