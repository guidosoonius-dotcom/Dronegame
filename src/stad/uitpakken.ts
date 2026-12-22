// Leest de gebakken stad (tools/stad/bak.py) en bouwt daar de geometrie van. Zonder browser te gebruiken.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import type { Groep } from './aankleding';
import type { Pand } from './gevels';
import { verrijk, winkelsIn, type Extra } from './verrijk';

const Q = 40; // de bestanden bewaren coördinaten als 1/40 meter

export interface Stad {
  beeld: BufferGeometry; // gebouwen en kademuren
  bots: BufferGeometry; // alleen gebouwen
  muren: BufferGeometry; // topgevels, met dezelfde steen als het huis eronder
  detail: BufferGeometry; // lijsten, schoorstenen, luifels, Stadhuis en toren
  schaduw: BufferGeometry[]; // wat daarvan een schaduw werpt
  groepen: Groep[]; // mensen, lantaarns, fietsen, sloepen en terrassen
  panden: number;
  driehoeken: number;
}

interface Gevel { van: number; tot: number; groep: { min: number; max: number; tx: number; tz: number } }

/** De toren van de Sint-Jan en het Stadhuis zijn met de hand gebouwd, dus die vlakken vervallen. */
const inToren = (x: number, z: number) => x > 44.4 && x < 54.2 && z > 80 && z < 90;

export function bouwStad(stad: ArrayBuffer, kadeBuf: ArrayBuffer, extra: Extra): Stad {
  const d = new DataView(stad), nPand = d.getUint32(4, true), nVlak = d.getUint32(8, true);
  const pandAf = 16, vlakAf = pandAf + nPand * 6;
  let nPunt = 0, nDrie = 0;
  for (let i = 0; i < nVlak; i++) { nPunt += d.getUint16(vlakAf + i * 8 + 4, true); nDrie += d.getUint16(vlakAf + i * 8 + 6, true); }
  const kade = new Int16Array(kadeBuf), nKade = kade.length / 4, totaal = nPunt + nKade * 4;

  const pos = new Float32Array(totaal * 3), nor = new Int8Array(totaal * 4);
  const muur = new Float32Array(totaal * 4); // plek langs de gevel, gevelbreedte, goothoogte, bouwjaar
  const pand = new Float32Array(totaal * 2); // pandnummer, soort (0 huis, 1 kerk, 2 Stadhuis, 3 kade)
  const idx = new Uint32Array(nDrie * 3 + nKade * 6);
  const winkels = winkelsIn(extra), panden: Pand[] = Array.from({ length: nPand }, (_, i) => ({ jaar: d.getUint16(pandAf + i * 6, true), goot: d.getUint16(pandAf + i * 6 + 2, true) / Q, soort: d.getUint16(pandAf + i * 6 + 4, true) }));
  const groepen = new Map<string, Gevel['groep']>(), gevels: Gevel[] = [];

  let puntAf = vlakAf + nVlak * 8, idxAf = puntAf + nPunt * 6, v = 0, k = 0;
  for (let f = 0; f < nVlak; f++) {
    const kop = vlakAf + f * 8, nr = d.getUint16(kop, true), isMuur = d.getUint8(kop + 2) > 0, n = d.getUint16(kop + 4, true), t = d.getUint16(kop + 6, true), v0 = v, k0 = k;
    for (let i = 0; i < n; i++, puntAf += 6, v++) {
      pos[v * 3] = d.getInt16(puntAf, true) / Q;
      pos[v * 3 + 1] = d.getInt16(puntAf + 4, true) / Q;
      pos[v * 3 + 2] = -d.getInt16(puntAf + 2, true) / Q;
    }
    const breed = n > 255;
    for (let i = 0; i < t * 3; i++) { idx[k++] = v0 + (breed ? d.getUint16(idxAf, true) : d.getUint8(idxAf)); idxAf += breed ? 2 : 1; }
    const [nx, ny, nz] = normaal(pos, idx, k0, k);
    const { goot, soort } = panden[nr], jaar = panden[nr].jaar + (winkels.has(nr) ? 0.5 : 0); // de halve verklapt aan de shader dat er een winkel zit
    let weg = soort === 1; for (let i = v0; i < v && weg; i++) weg = inToren(pos[i * 3], pos[i * 3 + 2]);
    if (weg || soort === 2) k = k0;
    for (let i = v0; i < v; i++) {
      nor[i * 4] = nx * 127; nor[i * 4 + 1] = ny * 127; nor[i * 4 + 2] = nz * 127;
      pand[i * 2] = nr; pand[i * 2 + 1] = soort; muur[i * 4 + 2] = goot; muur[i * 4 + 3] = jaar;
    }
    if (isMuur) { // gevelstukken in hetzelfde vlak delen één raamindeling
      const h = Math.hypot(nx, nz) || 1, sleutel = `${nr}|${Math.round(Math.atan2(nz, nx) * 14)}|${Math.round((pos[v0 * 3] * nx + pos[v0 * 3 + 2] * nz) * 1.5)}`;
      let g = groepen.get(sleutel);
      if (!g) groepen.set(sleutel, (g = { min: Infinity, max: -Infinity, tx: -nz / h, tz: nx / h }));
      for (let i = v0; i < v; i++) { const u = pos[i * 3] * g.tx + pos[i * 3 + 2] * g.tz; g.min = Math.min(g.min, u); g.max = Math.max(g.max, u); }
      gevels.push({ van: v0, tot: v, groep: g });
    }
  }
  for (const { van, tot, groep: g } of gevels) for (let i = van; i < tot; i++) {
    muur[i * 4] = pos[i * 3] * g.tx + pos[i * 3 + 2] * g.tz - g.min;
    muur[i * 4 + 1] = g.max - g.min;
  }

  const eindGebouw = k;
  for (let i = 0; i < nKade; i++) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => kade[i * 4 + j] / Q), l = Math.hypot(bx - ax, by - ay) || 1;
    const hoeken = [[ax, 0.02, ay], [bx, 0.02, by], [bx, -1.4, by], [ax, -1.4, ay]];
    hoeken.forEach(([x, y, z], j) => {
      pos.set([x, y, -z], (v + j) * 3); nor.set([((by - ay) / l) * 127, 0, ((bx - ax) / l) * 127, 0], (v + j) * 4); pand.set([i % 7, 3], (v + j) * 2); muur.set([j === 1 || j === 2 ? l : 0, l, 0, 0], (v + j) * 4);
    });
    idx.set([v, v + 1, v + 2, v, v + 2, v + 3], k); k += 6; v += 4;
  }

  const beeld = new BufferGeometry(), posA = new BufferAttribute(pos, 3);
  beeld.setAttribute('position', posA);
  beeld.setAttribute('normal', new BufferAttribute(nor, 4, true));
  beeld.setAttribute('aMuur', new BufferAttribute(muur, 4));
  beeld.setAttribute('aPand', new BufferAttribute(pand, 2));
  beeld.setIndex(new BufferAttribute(idx.slice(0, k), 1));
  beeld.boundingSphere = new Sphere(new Vector3(), 620);
  const rijk = verrijk({ ...extra, kade }, panden, winkels), nExtra = rijk.bots.reduce((s, a) => s + a.length / 3, 0);
  const bp = new Float32Array((v + nExtra) * 3), bi = new Uint32Array(eindGebouw + nExtra);
  bp.set(pos.subarray(0, v * 3)); bi.set(idx.subarray(0, eindGebouw));
  let o = v; for (const a of rijk.bots) { bp.set(a, o * 3); for (let i = 0; i < a.length / 3; i++) bi[eindGebouw + o - v + i] = o + i; o += a.length / 3; }
  const bots = new BufferGeometry(); bots.setAttribute('position', new BufferAttribute(bp, 3)); bots.setIndex(new BufferAttribute(bi, 1));
  return { beeld, bots, muren: rijk.muren, detail: rijk.detail, schaduw: rijk.schaduw, groepen: rijk.groepen, panden: nPand, driehoeken: eindGebouw / 3 };
}

function normaal(pos: Float32Array, idx: Uint32Array, van: number, tot: number): [number, number, number] {
  let x = 0, y = 0, z = 0;
  for (let i = van; i < tot; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    x += uy * wz - uz * wy; y += uz * wx - ux * wz; z += ux * wy - uy * wx;
  }
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}
