// Leest de gebakken stad (tools/stad/bak.py) en bouwt daar de geometrie van. Zonder browser te gebruiken.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { KAART } from '../kaart';
import type { Groep, Stijl } from './aankleding';
import type { Dieren } from './dieren';
import { boek } from './gevelboek';
import { verfVan, druk, icoonVan, vervalt } from './iconen';
import { kans, leesGevels, waar, winkelpanden, type Pand } from './gevels';
import { kiesStijlen } from './stijlen';
import { verrijk, type Extra } from './verrijk';
import { lagen, Muren, MUUR, type Muurstuk } from './vrij';

const Q = 40; // de bestanden bewaren coördinaten als 1/40 meter

export interface Stad {
  beeld: BufferGeometry; // gebouwen en kademuren
  bots: BufferGeometry; // alleen gebouwen
  botsStijl: Record<Stijl, BufferGeometry>; // de kramen, of de ijsbaan
  dieren: Dieren;
  muren: BufferGeometry; // topgevels, met dezelfde steen als het huis eronder
  detail: BufferGeometry; // lijsten, schoorstenen, luifels, Stadhuis en toren
  schaduw: BufferGeometry[]; // wat daarvan een schaduw werpt
  groepen: Groep[]; // mensen, lantaarns, fietsen, sloepen en terrassen
  panden: number;
  driehoeken: number;
  dijk?: BufferGeometry; // grond die hoger ligt dan de straat, zoals het talud van een snelweg
  levend?: unknown; // wat een stad zelf laat bewegen (src/beeld/levend.ts)
}

interface Gevel { van: number; tot: number; groep: Muurstuk; kaal: boolean }


export function bouwStad(stad: ArrayBuffer, kadeBuf: ArrayBuffer, extra: Extra): Stad {
  const d = new DataView(stad), nPand = d.getUint32(4, true), nVlak = d.getUint32(8, true);
  const pandAf = 16, vlakAf = pandAf + nPand * 6;
  let nPunt = 0, nDrie = 0;
  for (let i = 0; i < nVlak; i++) { nPunt += d.getUint16(vlakAf + i * 8 + 4, true); nDrie += d.getUint16(vlakAf + i * 8 + 6, true); }
  const kade = new Int16Array(kadeBuf), nKade = kade.length / 4, totaal = nPunt + nKade * 4;

  const pos = new Float32Array(totaal * 3), nor = new Int8Array(totaal * 4);
  const muur = new Float32Array(totaal * 4); // plek langs de gevel, gevelbreedte, goothoogte, bouwjaar
  const pand = new Float32Array(totaal * 2); // pandnummer, soort (onder nul de stijl van een huis, 1 kerk, 2 Stadhuis, 3 kade, vanaf 10 een bekend pand met vaste kleuren)
  const idx = new Uint32Array(nDrie * 3 + nKade * 6);
  const panden: Pand[] = Array.from({ length: nPand }, (_, i) => ({ jaar: d.getUint16(pandAf + i * 6, true), goot: d.getUint16(pandAf + i * 6 + 2, true) / Q, soort: d.getUint16(pandAf + i * 6 + 4, true) }));
  const muren = new Muren(), gevels: Gevel[] = [], bekend = leesGevels(extra.gevels), voor = new Map<number, [number, number, number][]>(); // per pand: richting en plek van de gevels aan de straat
  for (const g of bekend) if (g.straat) voor.set(g.nr, [...(voor.get(g.nr) ?? []), [g.ty, g.tx, g.x * g.ty + -g.y * g.tx]]);

  let puntAf = vlakAf + nVlak * 8, idxAf = puntAf + nPunt * 6, v = 0, k = 0;
  for (let f = 0; f < nVlak; f++) {
    const kop = vlakAf + f * 8, nr = d.getUint16(kop, true), isMuur = d.getUint8(kop + 2) > 0, n = d.getUint16(kop + 4, true), t = d.getUint16(kop + 6, true), v0 = v, k0 = k;
    for (let i = 0; i < n; i++, puntAf += 6, v++) {
      pos[v * 3] = d.getInt16(puntAf, true) / Q;
      pos[v * 3 + 1] = d.getInt16(puntAf + 4, true) / Q;
      pos[v * 3 + 2] = -d.getInt16(puntAf + 2, true) / Q;
    }
    druk(nr, pos, v0, v);
    const breed = n > 255;
    for (let i = 0; i < t * 3; i++) { idx[k++] = v0 + (breed ? d.getUint16(idxAf, true) : d.getUint8(idxAf)); idxAf += breed ? 2 : 1; }
    let [nx, ny, nz] = normaal(pos, idx, k0, k);
    const { goot, soort, jaar } = panden[nr];
    let weg = soort === 1 || soort === 2; // de kerk en het Stadhuis zijn met de hand gebouwd
    if (!weg) weg = vervalt(nr, isMuur, Array.from({ length: n }, (_, i) => [pos[(v0 + i) * 3], -pos[(v0 + i) * 3 + 2], pos[(v0 + i) * 3 + 1]]));
    let opstand = false, leien = false; const icoon = soort === 0 ? icoonVan(nr) : undefined; if (isMuur && icoon) { let laag = 1e3; for (let i = v0; i < v; i++) laag = Math.min(laag, pos[i * 3 + 1]); leien = laag > (icoon.kap ?? 1e3); opstand = !leien && laag > goot + 0.5 && oppervlak(pos, idx, k0, k) < 5; if (opstand) { nx *= 0.8; nz *= 0.8; ny = 0.6; } } // een opstandje tussen twee dakvlakken hoort bij het dak
    if (weg) k = k0; const kleur = verfVan(nr) ?? soort;
    for (let i = v0; i < v; i++) {
      nor[i * 4] = nx * 127; nor[i * 4 + 1] = ny * 127; nor[i * 4 + 2] = nz * 127;
      pand[i * 2] = nr; pand[i * 2 + 1] = kleur; muur[i * 4 + 2] = goot; muur[i * 4 + 3] = jaar;
    }
    if (isMuur && !opstand && !leien) { // gevelstukken in hetzelfde vlak delen één raamindeling
      const g = muren.bij(nr, soort === 0, nx, nz, Array.from({ length: n }, (_, i) => [pos[(v0 + i) * 3], pos[(v0 + i) * 3 + 1], pos[(v0 + i) * 3 + 2]]), soort === 1);
      gevels.push({ van: v0, tot: v, groep: g, kaal: !!icoon?.kaal?.([pos[v0 * 3], -pos[v0 * 3 + 2]]) });
    }
  }
  muren.beoordeel((nr, nx, nz, plek) => (voor.get(nr) ?? []).some(([a, b, c]) => a * nx + b * nz > 0.94 && Math.abs(c - plek) < 0.9));
  if (boek) { // elke muur zijn eigen hoogte en het juiste aantal verdiepingen: uit het gevelboek, en anders zijn ze in een hoog oud huis bijna vier meter
    const huizen = new Map<number, Muurstuk[]>(); for (const m of muren.alle) if (m.huis && verfVan(m.nr) === undefined) huizen.set(m.nr, [...(huizen.get(m.nr) ?? []), m]);
    for (const [nr, stukken] of huizen) {
      const { jaar } = panden[nr], maat = boek.maat(nr), goot = maat.goot ?? panden[nr].goot, eigen = stukken.map(m => (maat.goot ? goot : muren.rechtop(m, goot))), voor = Math.max(...stukken.map((m, i) => (m.straat ? eigen[i] : 0))) || goot;
      stukken.forEach((m, i) => { const h = eigen[i], n = maat.lagen ? Math.max(1, Math.round((h * maat.lagen) / voor)) : jaar < 1945 && h > 10.67 ? (h < 13 ? 3 : Math.round(h / 3.85)) : lagen(h); if (h !== panden[nr].goot || n !== lagen(h)) m.goot = h + 100 * n; if (h > goot && m.laag > 2 && jaar > 1944) m.soort = MUUR.gevel; }); // een toren of een opbouw heeft rondom ramen
    }
  }
  const alle = [...bekend, ...muren.extra(bekend)], winkels = winkelpanden(alle), straatPand = new Set(alle.filter(g => g.straat && g.w > 2.6).map(g => g.nr)), blind = muren.blind(nr => straatPand.has(nr) && !winkels.has(nr) && verfVan(nr) === undefined && panden[nr].jaar < 1945 && kans(nr, 70) < 0.36);
  for (const g of alle) if (g.straat) g.raster = muren.raster(g);
  kiesStijlen(alle, panden).forEach((s, i) => { panden[i].stijl = s; });
  for (let i = 0; i < v; i++) if (pand[i * 2 + 1] === 0) { const nr = pand[i * 2]; pand[i * 2 + 1] = panden[nr].stijl!.code; if (winkels.has(nr)) muur[i * 4 + 3] += 0.3 + 0.08 * waar(nr); } // het deel achter de komma verklapt aan de shader dat er een winkel zit, en welke
  for (const { van, tot, groep: g, kaal } of gevels) for (let i = van; i < tot; i++) { muur[i * 4] = pos[i * 3] * g.tx + pos[i * 3 + 2] * g.tz - g.min; muur[i * 4 + 1] = g.max - g.min + (kaal ? MUUR.blind : g.soort); if (g.goot) muur[i * 4 + 2] = g.goot; }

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
  beeld.boundingSphere = new Sphere(new Vector3(), KAART.maat * 0.76);
  const rijk = verrijk({ ...extra, kade }, panden, alle, winkels, blind), nExtra = rijk.bots.reduce((s, a) => s + a.length / 3, 0);
  const bp = new Float32Array((v + nExtra) * 3), bi = new Uint32Array(eindGebouw + nExtra);
  bp.set(pos.subarray(0, v * 3)); bi.set(idx.subarray(0, eindGebouw));
  let o = v; for (const a of rijk.bots) { bp.set(a, o * 3); for (let i = 0; i < a.length / 3; i++) bi[eindGebouw + o - v + i] = o + i; o += a.length / 3; }
  const bots = new BufferGeometry(); bots.setAttribute('position', new BufferAttribute(bp, 3)); bots.setIndex(new BufferAttribute(bi, 1));
  const vorm = (a: Float32Array) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(a, 3)); g.setIndex(new BufferAttribute(Uint32Array.from({ length: a.length / 3 }, (_, i) => i), 1)); return g; };
  return { beeld, bots, botsStijl: { goud: vorm(rijk.botsStijl.goud), pijpaarde: vorm(rijk.botsStijl.pijpaarde) }, dieren: rijk.dieren, muren: rijk.muren, detail: rijk.detail, schaduw: rijk.schaduw, groepen: rijk.groepen, panden: nPand, driehoeken: eindGebouw / 3 };
}

/** Hoeveel vierkante meter een vlak meet. */
function oppervlak(pos: Float32Array, idx: Uint32Array, van: number, tot: number): number {
  let som = 0; for (let i = van; i < tot; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2]; som += Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2; }
  return som;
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
