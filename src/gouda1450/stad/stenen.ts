// Knipt het stadhuis van nu in losse stenen: rijen van 62 centimeter hoog, in halfsteensverband. Elke steen krijgt zijn midden mee en het moment waarop hij loskomt; src/gouda1450/beeld/shaders/sprong.ts laat ze vliegen.
import { BufferAttribute, BufferGeometry } from 'three';
import { STADHUIS as S } from './marktveld';
import { dobbel } from './hout';

const RIJ = 0.62, LANG = 1.0, KLEIN = 0.72;
type Punt = number[]; // plek langs het gebouw (x, hoogte, z) en de normaal

/** Snijdt een veelhoek door met een vlak loodrecht op as `a`, op plaats `v`. */
function snij(p: Punt[], a: number, v: number): [Punt[], Punt[]] {
  const laag: Punt[] = [], hoog: Punt[] = [];
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], dq = q[a] - v, dr = r[a] - v; if (dq <= 0) laag.push(q); if (dq >= 0) hoog.push(q); if ((dq < 0 && dr > 0) || (dq > 0 && dr < 0)) { const t = dq / (dq - dr), s = q.map((w, k) => w + (r[k] - w) * t); laag.push(s); hoog.push(s); } });
  return [laag, hoog];
}
function inRepen(p: Punt[], a: number, maat: number, schuif: number): Punt[][] {
  let rest = p; const uit: Punt[][] = [], w = p.map(q => q[a]), van = Math.floor((Math.min(...w) - schuif) / maat + 1e-4) + 1, tot = Math.ceil((Math.max(...w) - schuif) / maat - 1e-4);
  for (let i = van; i < tot; i++) { const [laag, hoog] = snij(rest, a, i * maat + schuif); if (laag.length > 2) uit.push(laag); rest = hoog; if (rest.length < 3) return uit; } uit.push(rest); return uit;
}
/** Wanneer een steen loskomt, van 0 tot 1: van boven naar beneden, en het bordes uit een latere tijd meteen in het begin. `x` en `z` zijn meters langs het gebouw, met de voorgevel op z = 0. */
export const loskomst = (x: number, h: number, z: number, toeval: number) => (z > 1.3 && h < 7.5 ? 0.03 + 0.16 * toeval : Math.min(1, Math.max(0, 0.1 + 0.74 * (1 - Math.min(h, 27) / 27) ** 0.9 + 0.13 * toeval + 0.03 * Math.sin(z * 0.7 + x))));

export function stenen(g: BufferGeometry): BufferGeometry {
  const P = g.attributes.position, N = g.attributes.normal, K = g.attributes.aKleur, n = P.count, pos: number[] = [], nor: number[] = [], kl: number[] = [], st: number[] = [], { x, y, ux, uy } = S;
  const op = (a: number, h: number, b: number): [number, number, number] => [x + a * uy - b * ux, h, -(y - a * ux - b * uy)], lijst = new Map<string, number[]>();
  const steen = (rij: number, kx: number, kz: number) => { const sl = `${rij},${kx},${kz}`; let s = lijst.get(sl); if (!s) { const h = (rij + 0.5) * RIJ, sch = rij & 1 ? LANG / 2 : 0, a = (kx + 0.5) * LANG + sch, b = (kz + 0.5) * LANG + sch, r = dobbel(rij * 7919 + kx * 104729 + kz * 1299709 + 17)(); s = [...op(a, h, b), loskomst(a, h, b, r)]; lijst.set(sl, s); } return s; };
  const leg = (v: Punt[], kleur: (i: number) => number) => {
    const m = [0, 1, 2].map(k => v.reduce((t, q) => t + q[k], 0) / v.length), rij = Math.floor(m[1] / RIJ), sch = rij & 1 ? LANG / 2 : 0, s = steen(rij, Math.floor((m[0] - sch) / LANG), Math.floor((m[2] - sch) / LANG));
    for (let i = 1; i < v.length - 1; i++) for (const j of [0, i, i + 1]) { const q = v[j], [a, , b] = [q[3], 0, q[5]]; pos.push(...op(q[0], q[1], q[2])); nor.push(a * uy - b * ux, q[4], a * ux + b * uy); const c = kleur(j); kl.push(K.getX(c) * 255, K.getY(c) * 255, K.getZ(c) * 255, K.getW(c) * 255); st.push(...s); }
  };
  for (let i = 0; i < n; i += 3) {
    const d: Punt[] = [0, 1, 2].map(k => { const a = P.getX(i + k) - x, b = -P.getZ(i + k) - y, p = N.getX(i + k), q = -N.getZ(i + k); return [a * uy - b * ux, P.getY(i + k), -(a * ux + b * uy), p * uy - q * ux, N.getY(i + k), -(p * ux + q * uy)]; });
    if ([0, 1, 2].every(k => Math.max(...d.map(q => q[k])) - Math.min(...d.map(q => q[k])) < KLEIN)) { leg(d, j => i + j); continue; }
    for (const r of inRepen(d, 1, RIJ, 0)) { const rij = Math.floor(r.reduce((t, q) => t + q[1], 0) / r.length / RIJ), sch = rij & 1 ? LANG / 2 : 0; for (const a of inRepen(r, 0, LANG, sch)) for (const b of inRepen(a, 2, LANG, sch)) leg(b, () => i); }
  }
  // Achter elk stuk gevel zit een echte steen. Die zie je pas als hij loskomt.
  const som = new Map<string, number[]>(), sleutel = (i: number) => `${st[i * 4]},${st[i * 4 + 1]},${st[i * 4 + 2]}`, glas = new Set([1, 5, 9, 10, 12, 13, 14]);
  for (let i = 0; i < st.length / 4; i += 3) { const s = sleutel(i), a = [0, 1, 2].map(k => [pos[(i + 1) * 3 + k] - pos[i * 3 + k], pos[(i + 2) * 3 + k] - pos[i * 3 + k]]), vlak = Math.hypot(a[1][0] * a[2][1] - a[2][0] * a[1][1], a[2][0] * a[0][1] - a[0][0] * a[2][1], a[0][0] * a[1][1] - a[1][0] * a[0][1]) / 2, m = Math.round(kl[i * 4 + 3]); let q = som.get(s); if (!q) som.set(s, (q = [0, 0, 0, 0, 0, 0, 0, 0, st[i * 4 + 3], 0])); for (let k = 0; k < 3; k++) { q[k] += ((pos[i * 3 + k] + pos[(i + 1) * 3 + k] + pos[(i + 2) * 3 + k]) / 3) * vlak; q[3 + k] += kl[i * 4 + k] * vlak; } q[6] += vlak; if (!glas.has(m)) { if (vlak > q[9]) { q[9] = vlak; q[7] = m; } } }
  for (let i = 0; i < st.length / 4; i++) { const q = som.get(sleutel(i))!; if (!q[6]) continue; for (let k = 0; k < 3; k++) st[i * 4 + k] = q[k] / q[6]; }
  const gevel = pos.length / 3; for (const q of som.values()) { if (q[6] < 0.3 || !q[9]) continue; const c = [0, 1, 2].map(k => q[k] / q[6]), rgb = [3, 4, 5].map(k => q[k] / q[6]), r = dobbel(Math.round(c[0] * 97 + c[1] * 1013 + c[2] * 8191)), m = [0.5 * (0.72 + 0.3 * r()), 0.29, 0.5 * (0.5 + 0.3 * r())];
    for (const as of [0, 1, 2]) for (const kant of [-1, 1]) { const p = (as + 1) % 3, o = (as + 2) % 3, h = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const d = [0, 0, 0]; d[as] = kant * m[as]; d[p] = u * m[p]; d[o] = v * m[o]; return d; }), n = [0, 0, 0]; n[as] = kant;
      for (const j of kant > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const d = h[j]; pos.push(c[0] + d[0] * uy - d[2] * ux, c[1] + d[1], c[2] + d[0] * ux + d[2] * uy); nor.push(n[0] * uy - n[2] * ux, n[1], n[0] * ux + n[2] * uy); kl.push(...rgb, q[7]); st.push(c[0], c[1], c[2], q[8] + 2); } } }
  const uit = new BufferGeometry(); uit.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  const nn = new Int8Array((nor.length / 3) * 4); for (let i = 0; i < nor.length / 3; i++) for (let k = 0; k < 3; k++) nn[i * 4 + k] = Math.round(nor[i * 3 + k] * 127); uit.setAttribute('normal', new BufferAttribute(nn, 4, true));
  uit.setAttribute('aKleur', new BufferAttribute(Uint8Array.from(kl, Math.round), 4, true)); uit.setAttribute('aSteen', new BufferAttribute(new Float32Array(st), 4)); uit.userData.gevel = gevel; return uit;
}
/** Wat er in 1450 op de bouwplaats van het stadhuis staat, als losse vorm: de muren, de steigers en wat eraan hangt. */
export function bouwplaats(g: BufferGeometry): BufferGeometry {
  const P = g.attributes.position, N = g.attributes.normal, K = g.attributes.aKleur, I = g.index, n = I ? I.count : P.count, in_ = (i: number) => { const a = P.getX(i) - S.x, b = -P.getZ(i) - S.y, q = a * S.uy - b * S.ux, z = a * S.ux + b * S.uy; return Math.abs(q) < 9.4 && z > -4.5 && z < 37 && P.getY(i) > 0.06; };
  const wie: number[] = []; for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(k => (I ? I.getX(i + k) : i + k)); if (in_(a) && in_(b) && in_(c)) wie.push(a, b, c); }
  const nr = new Map<number, number>(), ix = wie.map(i => { let q = nr.get(i); if (q === undefined) nr.set(i, (q = nr.size)); return q; }), uit = new BufferGeometry(), bron = [...nr.keys()];
  for (const [naam, a, maat] of [['position', P, 3], ['normal', N, N.itemSize], ['aKleur', K, 4]] as const) { const van = a.array as Float32Array, d = new (van.constructor as Float32ArrayConstructor)(bron.length * maat), stap = a.itemSize; bron.forEach((i, j) => { for (let k = 0; k < maat; k++) d[j * maat + k] = van[i * stap + k]; }); uit.setAttribute(naam, new BufferAttribute(d, maat, a.normalized)); }
  uit.setIndex(new BufferAttribute(Uint32Array.from(ix), 1)); return uit;
}
