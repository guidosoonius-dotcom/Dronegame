// Leest de gebakken omgeving van Langerhuize (tools/amstelveen/bak.py) en bouwt daar de geometrie van. Zonder browser te gebruiken.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { Bouwer } from '../../stad/bouwer';
import type { Stad } from '../../stad/uitpakken';
import { Muren, type Muurstuk } from '../../stad/vrij';
import { bouwAtrium } from './atrium';
import { dakwerk } from './daken';
import { bouwGarage, garagepoort } from './garage';
import { kruisStrepen } from './wegdek';
import { richtIn } from './inrichting';
import { binnen, bouwKpmg } from './kpmg';
import { Schil, SOORT, type P2, type P4 } from './schil';
import { dek, Terrein, VIADUCT } from './terrein';

const Q = 40; // de bestanden bewaren coördinaten als 1/40 meter
export type { Stad };
export interface Bron { stad: ArrayBuffer; dijk: ArrayBuffer; kade: Int16Array; strepen: Int16Array; parkeer: Int16Array; modellen: ArrayBuffer }

/** De gebouwen uit de 3DBAG: muren met hun plek langs de gevel, en daken. */
function gebouwen(stad: ArrayBuffer): { g: BufferGeometry; panden: number } {
  const d = new DataView(stad), nPand = d.getUint32(4, true), nVlak = d.getUint32(8, true), pandAf = 16, vlakAf = pandAf + nPand * 6; let nPunt = 0, nDrie = 0;
  for (let i = 0; i < nVlak; i++) { nPunt += d.getUint16(vlakAf + i * 8 + 4, true); nDrie += d.getUint16(vlakAf + i * 8 + 6, true); }
  const pos = new Float32Array(nPunt * 3), nor = new Int8Array(nPunt * 4), muur = new Float32Array(nPunt * 4), pand = new Float32Array(nPunt * 2), idx = new Uint32Array(nDrie * 3), muren = new Muren(), rooi = new Float64Array(nPand * 2), daken: [number, number, number][] = [], gevels: { van: number; tot: number; groep: Muurstuk }[] = [];
  let puntAf = vlakAf + nVlak * 8, idxAf = puntAf + nPunt * 6, v = 0, k = 0;
  for (let f = 0; f < nVlak; f++) {
    const kop = vlakAf + f * 8, nr = d.getUint16(kop, true), isMuur = d.getUint8(kop + 2) > 0, n = d.getUint16(kop + 4, true), t = d.getUint16(kop + 6, true), v0 = v, k0 = k, breed = n > 255, goot = d.getUint16(pandAf + nr * 6 + 2, true) / Q, soort = d.getUint16(pandAf + nr * 6 + 4, true);
    for (let i = 0; i < n; i++, puntAf += 6, v++) { pos[v * 3] = d.getInt16(puntAf, true) / Q; pos[v * 3 + 1] = d.getInt16(puntAf + 4, true) / Q; pos[v * 3 + 2] = -d.getInt16(puntAf + 2, true) / Q; }
    for (let i = 0; i < t * 3; i++) { idx[k++] = v0 + (breed ? d.getUint16(idxAf, true) : d.getUint8(idxAf)); idxAf += breed ? 2 : 1; }
    const [nx, ny, nz] = normaal(pos, idx, k0, k); for (let i = v0; i < v; i++) { nor[i * 4] = nx * 127; nor[i * 4 + 1] = ny * 127; nor[i * 4 + 2] = nz * 127; pand[i * 2] = nr; pand[i * 2 + 1] = soort; muur[i * 4 + 2] = goot; }
    if (isMuur) { const P = Array.from({ length: n }, (_, i) => v0 + i), xs = P.map(i => pos[i * 3] * nz - pos[i * 3 + 2] * nx), l = Math.max(...xs) - Math.min(...xs), top = Math.max(...P.map(i => pos[i * 3 + 1])), a = 4 * Math.atan2(nx, nz); rooi[nr * 2] += Math.cos(a) * l; rooi[nr * 2 + 1] += Math.sin(a) * l; for (const i of P) muur[i * 4 + 3] = top; } else daken.push([v0, v, nr]);
    if (isMuur) gevels.push({ van: v0, tot: v, groep: muren.bij(nr, true, nx, nz, Array.from({ length: n }, (_, i) => [pos[(v0 + i) * 3], pos[(v0 + i) * 3 + 1], pos[(v0 + i) * 3 + 2]])) });
  }
  for (const { van, tot, groep: g } of gevels) for (let i = van; i < tot; i++) { muur[i * 4] = g.max - (pos[i * 3] * g.tx + pos[i * 3 + 2] * g.tz); muur[i * 4 + 1] = g.max - g.min; }
  for (const [van, tot, nr] of daken) for (let i = van; i < tot; i++) muur[i * 4 + 3] = Math.atan2(rooi[nr * 2 + 1], rooi[nr * 2]) / 4; // langs welke kant de banen op het dak lopen
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 4, true)); g.setAttribute('aMuur', new BufferAttribute(muur, 4)); g.setAttribute('aPand', new BufferAttribute(pand, 2)); g.setIndex(new BufferAttribute(idx, 1)); g.boundingSphere = new Sphere(new Vector3(), 620); return { g, panden: nPand };
}

/** Grazige oevers: het water ligt altijd links van de lijn. */
function oevers(s: Schil, kade: Int16Array) {
  const naar = new Map<string, [number, number]>(), sleutel = (x: number, y: number) => `${x},${y}`; for (let i = 0; i < kade.length; i += 4) { const [x0, y0, x1, y1] = kade.subarray(i, i + 4), l = Math.hypot(x1 - x0, y1 - y0) || 1, n = [-(y1 - y0) / l, (x1 - x0) / l]; for (const q of [sleutel(x0, y0), sleutel(x1, y1)]) { const o = naar.get(q) ?? [0, 0]; naar.set(q, [o[0] + n[0], o[1] + n[1]]); } }
  const punt = (x: number, y: number) => { const [a, b] = naar.get(sleutel(x, y))!, l = Math.max(Math.hypot(a, b), 0.6); return { x: x / Q, y: y / Q, nx: a / l, ny: b / l }; };
  for (let i = 0; i < kade.length; i += 4) { const [x0, y0, x1, y1] = kade.subarray(i, i + 4); if (x0 === x1 && y0 === y1) continue; const [a, b] = [punt(x0, y0), punt(x1, y1)], P = (o: typeof a, m: number, h: number): P4 => [o.x + o.nx * m, o.y + o.ny * m, h, 0], N = (o: typeof a): [number, number, number] => [o.nx * 0.62, o.ny * 0.62, 0.78]; s.vlak([P(a, -0.25, 0.03), P(b, -0.25, 0.03), P(b, 1.15, -1.2), P(a, 1.15, -1.2)], SOORT.oever, [0, 0, 0], [N(a), N(b), N(b), N(a)]); }
}

/** De strepen op de weg. Op het talud gaan ze in korte stukken met de helling mee. */
function strepen(s: Schil, a: Int16Array, t: Terrein) {
  for (let i = 0; i < a.length; i += 6) { const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => a[i + j] / Q), l = Math.hypot(x1 - x0, y1 - y0), [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2], onderdoor = (binnen(VIADUCT, mx, my) || binnen(VIADUCT, x0, y0) || binnen(VIADUCT, x1, y1)) && Math.abs((x1 - x0) * 0.975 - (y1 - y0) * 0.222) < 0.8 * l, hoog = !onderdoor && Math.max(a[i + 4], a[i + 5]) > 4; if (l < 0.2) continue; const w = hoog ? 0.1 : 0.075, nx = (-(y1 - y0) / l) * w, ny = ((x1 - x0) / l) * w, n = hoog ? Math.ceil(l / 3) : 1;
    for (let j = 0; j < n; j++) { const [p, q] = [j / n, (j + 1) / n].map(u => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; return { x, y, h: hoog ? t.langsDek(x, y) + 0.07 : 0.03 }; }); s.vlak([[p.x + nx, p.y + ny, p.h], [p.x - nx, p.y - ny, p.h], [q.x - nx, q.y - ny, q.h], [q.x + nx, q.y + ny, q.h]], SOORT.streep, [0, 0, 0], Array(4).fill([0, 0, 1])); } }
}

/** Het viaduct van de A9 over de Burgemeester Boersweg: een betonnen dek op twee landhoofden en een rij pijlers, hoog genoeg om onderdoor te vliegen. */
export const DIKTE = 1.45;
function viaduct(s: Schil) {
  const B = SOORT.beton, [zw, zo, no, , nw] = VIADUCT, onder = (x: number, y: number) => dek(x, y) - DIKTE; s.plat(VIADUCT, dek, SOORT.asfalt); s.plat(VIADUCT, onder, B, [0, 0, 0], true);
  const rand = (p: P2[]) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, P = (q: P2, uit: number, h: number, u: number): P4 => [q[0] + nx * uit, q[1] + ny * uit, dek(...q) + h, u];
    s.vlak([P(a, 0, -DIKTE, 0), P(b, 0, -DIKTE, l), P(b, 0.35, -0.5, l), P(a, 0.35, -0.5, 0)], B); s.vlak([P(a, 0.35, -0.5, 0), P(b, 0.35, -0.5, l), P(b, 0.35, 0.9, l), P(a, 0.35, 0.9, 0)], B, [1, 0, 0]); s.vlak([P(a, 0.35, 0.9, 0), P(b, 0.35, 0.9, l), P(b, 0, 0.9, l), P(a, 0, 0.9, 0)], B, [1, 0, 0]); s.vlak([P(b, 0, 0.9, 0), P(b, 0, 0, 0), P(a, 0, 0, l), P(a, 0, 0.9, l)], B, [1, 0, 0]); } };
  rand([zw, zo]); rand([no, VIADUCT[3], nw]);
  const muur = (a: P2, b: P2, diep: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / l) * diep, ny = (-(b[0] - a[0]) / l) * diep; const p: P2[] = [a, b, [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]; for (let i = 0; i < 4; i++) { const [c, d] = [p[(i + 1) % 4], p[i]], m = Math.hypot(d[0] - c[0], d[1] - c[1]); s.vlak([[...c, -0.1, 0], [...d, -0.1, m], [...d, onder(...d), m], [...c, onder(...c), 0]], B); } };
  muur(zw, nw, 7); muur(no, zo, 7);
  for (let i = 0, u = 0.49; i < 6; i++) { const t = (i + 0.5) / 6, a = [zw[0] + (zo[0] - zw[0]) * u, zw[1] + (zo[1] - zw[1]) * u], b = [nw[0] + (no[0] - nw[0]) * u, nw[1] + (no[1] - nw[1]) * u], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, n = 10, p = Array.from({ length: n + 1 }, (_, k): P2 => [x + Math.cos((k / n) * 2 * Math.PI) * 0.65, y + Math.sin((k / n) * 2 * Math.PI) * 0.65]); s.wand(p, -0.1, onder(x, y) + 0.05, B); }
}

export function bouwStad(b: Bron): Stad {
  const { g: beeld, panden } = gebouwen(b.stad), t = new Terrein(b.dijk), dijk = t.bouw(), detail = new Bouwer(), los = new Bouwer(), palen = new Bouwer(), garage = bouwGarage(), atrium = bouwAtrium(); detail.nr = panden; garagepoort(detail);
  const s: Schil = bouwKpmg(panden, detail); s.nr = panden + 4; viaduct(s); const hard = s.driehoeken; dakwerk(detail, s, beeld); oevers(s, b.kade); strepen(s, b.strepen, t); kruisStrepen(s); const muren = s.bouw(), rijk = richtIn(b.modellen, b.parkeer, t, los, palen, panden);
  const P = beeld.attributes.position.array as Float32Array, D = dijk.attributes.position.array as Float32Array, extra = [s.punten(0, hard), Float32Array.from(detail.punten), Float32Array.from(palen.punten), Float32Array.from(garage.hard.punten), Float32Array.from(atrium.hard.punten)], nExtra = extra.reduce((n, a) => n + a.length / 3, 0), nP = P.length / 3, nD = D.length / 3, bi = beeld.index!, di = dijk.index!;
  const bp = new Float32Array((nP + nD + nExtra) * 3), idx = new Uint32Array(bi.count + di.count + nExtra); bp.set(P); bp.set(D, nP * 3); idx.set(bi.array); for (let i = 0; i < di.count; i++) idx[bi.count + i] = di.getX(i) + nP;
  let o = nP + nD, k = bi.count + di.count; for (const a of extra) { bp.set(a, o * 3); for (let i = 0; i < a.length / 3; i++) idx[k++] = o++; }
  const vorm = (p: Float32Array, i: Uint32Array) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setIndex(new BufferAttribute(i, 1)); return g; }, leeg = () => vorm(new Float32Array([0, -90, 0, 0.1, -90, 0, 0, -90, 0.1]), new Uint32Array([0, 1, 2])); // in beide stijlen staat hier hetzelfde
  const schim = (q: Bouwer) => { const g = new BufferGeometry(), [p, n] = q.schim(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('aPand', new BufferAttribute(n, 2)); return g; };
  return { beeld, muren, dijk, detail: samen([detail, los]), bots: vorm(bp, idx), botsStijl: { goud: leeg(), pijpaarde: leeg() }, dieren: rijk.dieren, groepen: rijk.groepen, levend: { ...rijk.levend, binnen: { garage: garage.beeld.bouw(), atrium: atrium.beeld.bouw(), glas: atrium.glas.bouw() } }, schaduw: [muren, schim(detail), schim(los)], panden, driehoeken: bi.count / 3 };
}

function samen(delen: Bouwer[]): BufferGeometry {
  const g = delen.map(d => d.bouw()), n = g.reduce((s, x) => s + x.attributes.position.count, 0), uit = new BufferGeometry();
  const plak = <T extends Float32Array | Int8Array | Uint8Array>(naam: string, a: T, stap: number, norm: boolean) => { let o = 0; for (const x of g) { a.set(x.attributes[naam].array as T, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(a, stap, norm)); };
  plak('position', new Float32Array(n * 3), 3, false); plak('normal', new Int8Array(n * 4), 4, true); plak('aKleur', new Uint8Array(n * 4), 4, true); uit.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1)); return uit;
}

function normaal(pos: Float32Array, idx: Uint32Array, van: number, tot: number): [number, number, number] {
  let x = 0, y = 0, z = 0; for (let i = van; i < tot; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2]; x += uy * wz - uz * wy; y += uz * wx - ux * wz; z += ux * wy - uy * wx; }
  const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l];
}
