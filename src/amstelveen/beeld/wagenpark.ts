// Tekent alle voertuigen: per soort één opdracht dichtbij, één halverwege, één ver weg en één voor in het water, en één opdracht voor alle schaduwen samen.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import type { Wagen } from '../../stad/rijden';
import type { Gloed } from '../../beeld/gloed';
import { wagen, wagenSchaduw } from './shaders/wagen';
import { PLAT, Rij, STEMPEL } from '../../beeld/rijen';
import type { Pakket, Vorm } from '../../beeld/vormen';

interface Soort { naam: string; half: number; assen: [z: number, straal: number, spoor: number, velg: number][]; plaat: ([x: number, h: number, halfB: number, halfH: number] | null)[]; breed: number; hoog: number; lang: number; lamp: ([x: number, h: number, z: number] | null)[]; lod: number[][] }
export type WagenKop = Soort[];
const LOS = 10, SEG = [18, 10, 7], TOT = [30, 95]; // laag met velgen en kentekens, hoekjes per wiel, en tot hoever elke vorm meegaat

/** Eén vorm: de helft gespiegeld, met wielen eraan en vlak voor je neus ook kentekens. */
function bouw(s: Soort, v: Vorm, lod: number, laag: number): THREE.BufferGeometry {
  const plek: number[] = [], norm: number[] = [], uv: number[] = [], soort: number[] = [], ix: number[] = [], P = (x: number, y: number, z: number, nx: number, ny: number, nz: number, a: number, b: number, q: number[]) => { plek.push(x, y, z); norm.push(nx, ny, nz, 0); uv.push(a, b); soort.push(...q); return plek.length / 3 - 1; };
  for (const k of s.half ? [1, -1] : [1]) { const o = plek.length / 3; for (let i = 0; i < v.n; i++) P(v.plek[i * 3] * k, v.plek[i * 3 + 1], v.plek[i * 3 + 2], v.norm[i * 4] * k, v.norm[i * 4 + 1], v.norm[i * 4 + 2], v.uv[i * 2], v.uv[i * 2 + 1], [laag, s.naam === 'lijnbus' ? 1 : 0, 0, 0]); for (let i = 0; i < v.ix.length; i += 3) ix.push(o + v.ix[i], o + v.ix[i + (k > 0 ? 1 : 2)], o + v.ix[i + (k > 0 ? 2 : 1)]); }
  const n = SEG[lod], voor = Math.max(...s.assen.map(a => a[0])), zwaar = s.lang > 5.8, breed = zwaar ? 0.3 : 0.2; // [straal, hoe diep, kanteling van het vlak]
  const ringen = lod === 0 ? [[0, 0.045, 0], [0.6, 0.055, 0.1], [0.66, 0.012, -0.5], [0.84, 0, 0.1], [0.97, 0.018, 0.6]] : lod === 1 ? [[0, 0.03, 0], [0.66, 0.03, 0], [0.97, 0.01, 0.3]] : [[0, 0.01, 0], [1, 0.01, 0]];
  for (const [z, r, spoor, velg] of s.assen) for (const k of [1, -1]) {
    const X = (spoor - 0.015) * k, q = [LOS + 32, Math.round(z * 100), Math.round(X * 100), Math.round(r * 100) * (z === voor ? -1 : 1)], mx = (velg % 4) / 4 + 0.125, my = Math.floor(velg / 4) / 4 + 0.125, U = (rr: number, a: number) => [Math.round((mx + Math.cos(a) * rr * 0.117) * 65535), Math.round((my - Math.sin(a) * rr * 0.117) * 65535)] as const;
    let vorige: number[] = []; ringen.forEach(([rr, diep, kant], i) => { const nu = Array.from({ length: i ? n + 1 : 1 }, (_, j) => { const a = (j / n) * 2 * Math.PI, [u, w] = U(rr, a), l = Math.hypot(1, kant); return P(X - diep * k, r + Math.sin(a) * r * rr, z + Math.cos(a) * r * rr, (127 * k) / l, (127 * kant * Math.sin(a)) / l, (127 * kant * Math.cos(a)) / l, u, w, q); });
      for (let j = 0; i && j < n; j++) { const [a, b] = [nu[j], nu[j + 1]], c = i > 1 ? vorige[j] : vorige[0], d = i > 1 ? vorige[j + 1] : -1; ix.push(...(k > 0 ? [c, b, a] : [c, a, b])); if (d >= 0) ix.push(...(k > 0 ? [c, d, b] : [c, b, d])); } vorige = nu; });
    if (lod < 2) for (let j = 0; j < n; j++) { const e = [j, j + 1].map(i => (i / n) * 2 * Math.PI), [a, b, c, d] = [[e[0], 0.03], [e[1], 0.03], [e[1], breed], [e[0], breed]].map(([h, diep]) => { const [u, w] = U(0.93, h); return P(X - diep * k, r + Math.sin(h) * r, z + Math.cos(h) * r, 0, 127 * Math.sin(h), 127 * Math.cos(h), u, w, q); }); ix.push(...(k > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c])); } // het loopvlak
  }
  if (lod === 0) s.plaat.forEach((p, achter) => { if (!p) return; const [px, ph, b, h] = p, kant = achter ? -1 : 1, diep = (y: number) => { let m = -99; for (let i = 0; i < ix.length; i += 3) { if (soort[ix[i] * 4] >= 32) continue; const [A, B, C] = [ix[i], ix[i + 1], ix[i + 2]].map(j => [plek[j * 3], plek[j * 3 + 1], plek[j * 3 + 2] * kant]), D = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(D) < 1e-9) continue; const u = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (y - C[1])) / D, w = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (y - C[1])) / D; if (u < 0 || w < 0 || u + w > 1) continue; m = Math.max(m, u * A[2] + w * B[2] + (1 - u - w) * C[2]); } return m; };
    const hh = Math.min(h, 0.06), bb = Math.min(b, 0.27), z0 = diep(ph - hh * 0.8), z1 = diep(ph + hh * 0.8); if (z0 < -90 || z1 < -90) return; const O = 0.015, o = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => P(px + u * bb * kant, ph + w * hh, ((w < 0 ? z0 : z1) + O) * kant, 0, 20, 124 * kant, u > 0 ? 65000 : 500, w > 0 ? 2500 : 63000, [LOS + 64, 0, 0, 0])); ix.push(o[0], o[1], o[2], o[0], o[2], o[3]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(plek), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(norm), 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(Uint16Array.from(uv), 2, true)); g.setAttribute('aSoort', new THREE.BufferAttribute(Int16Array.from(soort), 4)); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(ix), 1)); return g;
}

const PER = ['aPlek', 'aLak', 'aRij', 'aLamp'], bol = new THREE.Sphere();

export class Wagenpark {
  private readonly rijen: { rij: Rij; vorm: THREE.InstancedBufferGeometry; beeld: THREE.Mesh }[][]; private readonly spiegelt: Podium['spiegelt']; private readonly schaduw: Rij; private readonly schim: { vorm: THREE.InstancedBufferGeometry; beelden: THREE.Mesh[] };
  private readonly soorten: { lang: number; doos: number[]; kap: number[]; lampen: [voor: number[], achter: number[]] }[];
  private readonly wagens: Wagen[]; private readonly ver: number; readonly beelden: THREE.Mesh[] = [];

  /** `ver`: voorbij zoveel meter wordt er niets getekend. */
  constructor(p: Podium, pak: Pakket<WagenKop>, foto: THREE.Texture, wagens: Wagen[], ver = 500) {
    this.wagens = wagens; this.ver = ver * ver; this.spiegelt = p.spiegelt; const m = p.mat(wagen, { side: THREE.DoubleSide, uniforms: { ...p.u, uWagen: { value: foto } } }), telt = pak.kop.map((_, i) => wagens.filter(w => w.soort === i).length), zet = (g: THREE.InstancedBufferGeometry, mat: THREE.Material, orde: number) => { const o = p.zet(new THREE.Mesh(g, mat), orde); o.visible = false; this.beelden.push(o); return o; };
    this.soorten = []; this.rijen = pak.kop.map((s, i) => { const v = s.lod.map(([, ...r]) => pak.vorm(r)), g = v.map((x, j) => bouw(s, x, j, s.lod[j][0])); this.soorten.push(this.maten(s, v[0]));
      return [...g, g[2]].map((x, j) => { const rij = new Rij(telt[i], 16), vorm = rij.hang(x, PER), beeld = zet(vorm, m, 1); if (j > 2) beeld.layers.set(LAAG); return { rij, vorm, beeld }; }); }); // de vierde is wat er in het water te zien is: daar is de verste vorm goed genoeg
    this.schaduw = new Rij(wagens.length, 12); const vlak = new THREE.PlaneGeometry(2, 2), vorm = this.schaduw.hang(vlak, ['aPlek', 'aDoos', 'aKap']);
    this.schim = { vorm, beelden: [0, 1, 2].map(DEEL => zet(vorm, p.mat(wagenSchaduw, { ...PLAT, ...(DEEL ? STEMPEL : {}), defines: { DEEL } }), 3 + DEEL * 0.01)) };
  }

  /** De dozen voor de schaduw en waar de lampen zitten, afgelezen van de vorm zelf. */
  private maten(s: Soort, v: Vorm) {
    const hoog = s.hoog, kapper = s.lang < 5.4 ? 0.62 : 0.3; let z0 = 9, z1 = -9, x1 = 0; for (let i = 0; i < v.n; i++) if (v.plek[i * 3 + 1] > hoog * 0.86) { z0 = Math.min(z0, v.plek[i * 3 + 2]); z1 = Math.max(z1, v.plek[i * 3 + 2]); x1 = Math.max(x1, Math.abs(v.plek[i * 3])); }
    const h = s.lang / 2, [wit, rood] = s.lamp;
    return { lang: s.lang, doos: [s.breed, h - 0.04, hoog * kapper, hoog * 0.97], kap: [(z0 + z1) / 2, x1 + 0.03, (z1 - z0) / 2 + 0.12], lampen: [wit ?? [], rood ?? []] as [number[], number[]] };
  }

  /** Verdeelt de wagens over de drie vormen en zet hun lampen klaar. `lampen`: hoe donker het is, van 0 tot 1. `buiten` en `binnen`: of de auto's op straat en die in de garage te zien zijn. */
  stap(b: Blik, cam: THREE.Vector3, tijd: number, lampen: number, g: Gloed, kegel: THREE.Frustum, buiten = true, binnen = true) {
    for (const r of this.rijen) for (const l of r) l.rij.n = 0; const S = this.schaduw; S.n = 0; const zoom = (b.breed / 1.45) * 0.84;
    for (const w of this.wagens) {
      if (!(w.droog ? binnen : buiten)) continue; const dx = w.x - b.x, dz = w.z - b.z, d2 = dx * dx + dz * dz; if (d2 > this.ver) continue; const s = this.soorten[w.soort], marge = b.marge + s.lang, diep = dx * b.vx + dz * b.vz; if (diep < -marge || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + marge) continue;
      const d = Math.hypot(d2 ** 0.5, w.h - cam.y), e = (d * zoom * 4.6) / Math.min(s.lang, 8), R = this.rijen[w.soort], aan = w.lampen ? 1 : 0;
      const zet = ({ rij }: { rij: Rij }) => { const a = rij.a, o = rij.n++ * 16; a[o] = w.x; a[o + 1] = w.h; a[o + 2] = w.z; a[o + 3] = w.w; a[o + 4] = w.lak[0]; a[o + 5] = w.lak[1]; a[o + 6] = w.lak[2]; a[o + 7] = w.lak[3]; a[o + 8] = w.weg % 1000; a[o + 9] = w.stuur; a[o + 10] = w.vaart; a[o + 11] = w.helling; a[o + 12] = w.rem; a[o + 13] = aan; a[o + 14] = w.droog ? 0 : aan ? 0.18 : 1; a[o + 15] = w.plaat; };
      const l = s.lang / 2; bol.center.set(w.x, w.h + 1, w.z); bol.radius = l + 1; if (kegel.intersectsSphere(bol)) { zet(R[e < TOT[0] ? 0 : e < TOT[1] ? 1 : 2]); if (d < 130 && !w.droog && this.spiegelt(w.x - l, w.z - l, w.x + l, w.z + l, w.h + s.doos[3])) zet(R[3]); } // wat net buiten beeld staat werpt alleen nog zijn schaduw erin
      if (d < 190 && !w.droog) { const q = S.n++ * 12, A = S.a; A[q] = w.x; A[q + 1] = w.h; A[q + 2] = w.z; A[q + 3] = w.w; A[q + 4] = s.doos[0]; A[q + 5] = s.doos[1]; A[q + 6] = s.doos[2]; A[q + 7] = s.doos[3]; A[q + 8] = s.kap[0]; A[q + 9] = s.kap[1]; A[q + 10] = s.kap[2]; A[q + 11] = Math.tan(w.helling); }
      if (!aan) continue; const sn = Math.sin(w.w), cs = Math.cos(w.w), voor = -(dx * sn + dz * cs) / Math.max(d, 0.1), L = s.lampen[voor > 0 ? 0 : 1], f = Math.abs(voor), th = Math.tan(w.helling); if (f < 0.12 || !L.length) continue;
      const wit = voor > 0, k = f * f * (wit ? 0.35 + 3.4 * lampen : 0.1 + 1.1 * lampen + 2.4 * w.rem); if (k < 0.05) continue; for (const x of [L[0], -L[0]]) { const X = w.x + cs * x + sn * L[2], Z = w.z - sn * x + cs * L[2], Y = w.h + L[1] + L[2] * th; g.zet(X, Y, Z, wit ? 0.3 + 0.55 * lampen : 0.2 + 0.25 * lampen + 0.12 * w.rem, k, wit ? k * 0.93 : k * 0.05, wit ? k * 0.8 : k * 0.03, 0.3); if (w.knipper && x * w.knipper > 0 && tijd % 0.8 < 0.45) g.zet(X + cs * x * 0.12, Y, Z - sn * x * 0.12, 0.34, 2.6 * f, 0.95 * f, 0.05, 0.35); }
    }
    for (const w of this.wagens) if (w.zwaai) { const sn = Math.sin(w.w), cs = Math.cos(w.w), f = tijd * 2.6; for (const x of [0.62, -0.62]) for (const z of [1.15, -2.3]) { const aan = Math.max(0, Math.sin((f + (x > 0 ? 0 : 0.5)) * 6.2832)) > 0.3 && (f * 4) % 1 < 0.7 ? 1 : 0; if (aan) g.zet(w.x + cs * x + sn * z, w.h + 2.5, w.z - sn * x + cs * z, 1.5, 0.5, 1.6, 9, 0.4); } }
    for (const r of this.rijen) for (const l of r) { l.rij.klaar(); l.vorm.instanceCount = l.rij.n; l.beeld.visible = l.rij.n > 0; } S.klaar(); this.schim.vorm.instanceCount = S.n; for (const m of this.schim.beelden) m.visible = S.n > 0;
  }
}
