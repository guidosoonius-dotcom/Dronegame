// Bomen in vier lagen, van dichtbij naar ver steeds minder driehoeken. Een kruin bestaat uit vlakken met een foto van een volle tak.
// Verder weg blijven er minder over en worden ze groter; de shader laat ze geleidelijk krimpen en groeien, dus van laag wisselen zie je niet.
import * as THREE from 'three';
import { laagte } from '../stad/laagte';
import { boomMaat } from '../stad/tuin';
import type { Blik } from './keuze';
import type { Podium } from './levend';

const BOLLEN: [number, number, number, number][] = [[0, 0.05, 0, 0.74], [0.5, -0.12, 0.14, 0.5], [-0.42, -0.08, 0.36, 0.52], [-0.2, -0.16, -0.5, 0.5], [0.3, 0.34, -0.3, 0.46], [-0.3, 0.42, 0.06, 0.45], [0.12, 0.58, 0.16, 0.4], [0.22, -0.2, 0.52, 0.42]];

/** Vanaf deze afstanden is het verschil weg; er zit een paar meter speling in. */
const GRENS = [46, 122, 164, 460], TAKKEN = 860, KAAL = 46;
/** Welk deel van de takken er op deze afstand nog staat. Hoort bij `deel` in shaders/groen.ts. */
export const deelOp = (ver: number) => Math.min(1.2, Math.max(0.032, Math.pow(28 / ver, 1.35)));

const O = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Een laag bomen: eerst het blad, dan het hout, dan de kale wintertakken, dan de lampjes. Goud tekent het eerste stuk, de winter het laatste. De takken die het eerst wegvallen staan vooraan in de lijst, dus wie met minder blad toe kan begint gewoon verderop. */
export function vorm(blad: number, kaal: number, hout: number, lampen: boolean): THREE.InstancedBufferGeometry {
  // plaats: midden van het vlak of as van het hout, in kruinmaten. hoek: van daaruit naar het hoekpunt; bij hout in meters. deel: twee maten, een lot en de soort (0 hout, 1 hout op de grond, 2 blad, 3 kaal, 4 lampje)
  const p: number[] = [], hk: number[] = [], nor: number[] = [], deel: number[] = [], vlak: number[] = []; let zaad = 7; const rnd = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  const punt = (a: THREE.Vector3, h: THREE.Vector3, n: THREE.Vector3, x: number, y: number, k: number, soort: number) => { p.push(a.x, a.y, a.z); hk.push(h.x, h.y, h.z); nor.push(n.x, n.y, n.z); deel.push(x, y, k, soort); };
  const kaart = (midden: THREE.Vector3, uit: THREE.Vector3, op: THREE.Vector3, om: THREE.Vector3, m: number, lot: number, soort: number) => { // vier hoekpunten; `om` is de kant waar het vlak heen kijkt
    const zij = O(0, 0, 0).crossVectors(op, om).normalize(), b = p.length / 3; op = O(0, 0, 0).crossVectors(om, zij).normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) punt(midden, zij.clone().multiplyScalar(x * m).addScaledVector(op, y * m), uit, x, y, lot, soort); vlak.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const willekeur = () => O(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(2);
  for (let i = 0, keer = 0; i < TAKKEN && keer < 30000; keer++) { // takken met blad liggen als dakpannen om de kruin, los en slordig; hier en daar steekt er een uit
    const [x, y, z, r] = BOLLEN[keer % BOLLEN.length], c = O(rnd() - 0.5, rnd() - 0.46, rnd() - 0.5).normalize(), m = c.clone().multiplyScalar(r * (0.60 + 0.46 * Math.sqrt(rnd()) + (rnd() < 0.10 ? 0.16 : 0))).add(O(x, y, z));
    if (BOLLEN.some(([a, b, d, q]) => Math.hypot(m.x - a, m.y - b, m.z - d) < q * 0.56)) continue; // midden in de kruin ziet niemand ze
    if (Math.sin(m.x * 7.9 + 1.7) * Math.sin(m.y * 9.3 + 0.6) + Math.sin(m.z * 8.3 + 2.9 + m.x * 3) * 0.55 > 0.52 + rnd() * 0.25) continue; // open plekken, waar je de takken en de lucht ziet
    const uit = m.clone().sub(O(0, -0.1, 0)).normalize().lerp(c, 0.4).normalize(), om = c.clone().addScaledVector(willekeur(), 0.85).normalize(), op = O(0, 0.8 * Math.min(1, Math.max(0, (c.y + 0.75) * 1.3)), 0).addScaledVector(c, 0.55).addScaledVector(willekeur(), 0.6), maat = 0.122 + 0.055 * rnd(), soort = Math.floor(rnd() * 4);
    if (i < blad) kaart(m, uit, op, om, maat, soort + Math.min(0.999, (i + 0.5) / TAKKEN), 2); i++;
  }
  const eindBlad = vlak.length; { const om: number[] = []; for (let i = eindBlad - 6; i >= 0; i -= 6) om.push(...vlak.slice(i, i + 6)); vlak.splice(0, eindBlad, ...om); }
  // hout: een stam met een voet, en takken die naar buiten en omhoog buigen
  const pijp = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, n: number, v0: number, v1: number, soort = 0) => {
    const as = b.clone().sub(a).normalize(), z = Math.abs(as.y) > 0.8 ? O(1, 0, 0) : O(0, 1, 0), s = O(0, 0, 0).crossVectors(as, z).normalize(), t = O(0, 0, 0).crossVectors(as, s), b0 = p.length / 3;
    for (let i = 0; i <= n; i++) { const h = (i / n) * Math.PI * 2, d = s.clone().multiplyScalar(Math.cos(h)).addScaledVector(t, Math.sin(h)); punt(a, d.clone().multiplyScalar(ra), d, i / n, v0, 0, soort); punt(b, d.clone().multiplyScalar(rb), d, i / n, v1, 0, 0); }
    for (let i = 0; i < n; i++) { const k = b0 + i * 2; vlak.push(k, k + 1, k + 3, k, k + 3, k + 2); }
  };
  const kruis = O(0.02, -0.5, 0.01), hart = O(-0.03, -0.12, 0.03), top = O(0.05, 0.42, -0.02);
  pijp(O(0, -0.7, 0), O(0, -0.68, 0), 0.30, 0.19, hout > 1 ? 9 : 5, 0, 0.5, 1); pijp(O(0, -0.68, 0), kruis, 0.19, 0.155, hout > 1 ? 9 : 5, 0.5, 3); // de voet staat op de grond, zie de shader
  pijp(kruis, hart, 0.15, 0.10, hout > 1 ? 8 : 4, 3, 4.6); if (hout > 0) pijp(hart, top, 0.10, 0.035, hout > 1 ? 7 : 4, 4.6, 7);
  if (hout > 0) for (let i = 0; i < (hout > 1 ? 9 : 5); i++) {
    const h = i * 2.4 + 0.4, van = kruis.clone().lerp(top, 0.05 + i * 0.075), ver = 0.62 - i * 0.03, mid = O(Math.cos(h) * ver * 0.5, van.y + 0.16 + 0.05 * (i % 3), Math.sin(h) * ver * 0.5), eind = O(Math.cos(h + 0.25) * ver, mid.y + 0.22 + 0.06 * (i % 2), Math.sin(h + 0.25) * ver), dik = 0.075 - i * 0.004;
    pijp(van, mid, dik, dik * 0.62, hout > 1 ? 6 : 3, 0, 2); pijp(mid, eind, dik * 0.62, dik * 0.22, hout > 1 ? 5 : 3, 2, 4); if (hout > 1) { const zij = O(Math.cos(h - 0.7) * ver * 0.95, mid.y + 0.12, Math.sin(h - 0.7) * ver * 0.95); pijp(mid, zij, dik * 0.5, dik * 0.18, 4, 0, 2); }
  }
  const eindHout = vlak.length; zaad = 29;
  for (let i = 0; i < KAAL; i++) { // 's winters: kale takken die vanuit de stam naar buiten wijzen
    const h = i * 2.39996, y = -0.5 + 1.42 * Math.pow((i * 0.618034) % 1, 0.9), z = Math.sqrt(Math.max(0.03, 1 - y * y * 0.86)), c = O(Math.cos(h) * z, y * 0.62 + 0.52, Math.sin(h) * z).normalize(), r = 0.30 + 0.22 * rnd(), m = O(c.x * r * 1.15, y * 0.5 + 0.02 + 0.1 * rnd(), c.z * r * 1.15), om = O(-Math.sin(h), 0, Math.cos(h)).applyAxisAngle(c, (rnd() - 0.5) * 2.6), maat = 0.40 + 0.17 * rnd(), soort = Math.floor(rnd() * 4);
    if (i < kaal) kaart(m, c, c.clone().add(O(0, 0.2, 0)).addScaledVector(willekeur(), 0.22), om, maat, soort + Math.min(0.999, (i + 0.5) / KAAL), 3);
  }
  zaad = 11; // lampjes voor de kerst, aan de rand van de kruin, in elke laag op dezelfde plek
  for (let i = 0; i < (lampen ? 84 : 0); i++) for (let keer = 0; keer < 12; keer++) {
    const [x, y, z, r] = BOLLEN[Math.floor(rnd() * BOLLEN.length)], c = O(rnd() - 0.5, rnd() - 0.46, rnd() - 0.5).normalize(), op = c.clone().multiplyScalar(r * 0.98).add(O(x, y, z)); if (BOLLEN.some(([a, b, d, q]) => Math.hypot(op.x - a, op.y - b, op.z - d) < q * 0.92)) continue;
    const k = rnd(), b = p.length / 3; for (const [x1, y1] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) punt(op, O(0, 0, 0), c, x1, y1, k, 4); vlak.push(b, b + 1, b + 2, b, b + 2, b + 3); break;
  }
  const g = new THREE.InstancedBufferGeometry(); g.userData = { blad, eindBlad, eindHout, alles: vlak.length }; g.setIndex(vlak);
  for (const [n, a, m] of [['position', p, 3], ['aHoek', hk, 3], ['normal', nor, 3], ['aDeel', deel, 4]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(a, m));
  return g;
}

/** Een paar bollen per boom: genoeg voor de kaart van bovenaf, waar de verre schaduw vandaan komt. */
function bolvorm(): THREE.InstancedBufferGeometry {
  const p: number[] = [], v = O(0, 0, 0); for (const [x, y, z, r] of BOLLEN.slice(0, 6)) { const g = new THREE.IcosahedronGeometry(1, 1).attributes.position; for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).normalize().multiplyScalar(r); p.push(v.x + x, v.y + y, v.z + z); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
}

/** In stapjes van zoveel meter staat een boom lager dan de straat (de shader van die stad telt ze af). */
export const LAGER = 0.25;

export class Bomen {
  /** Van dichtbij naar ver: steeds minder driehoeken. */
  readonly lagen: THREE.InstancedBufferGeometry[]; readonly alle: THREE.InstancedBufferGeometry;
  readonly plek: Float32Array; private kaal = false; private readonly tel = GRENS.map(() => ({ water: 0, zicht: 0, alles: 0 })); private readonly droog = GRENS.map(() => [] as number[]); private readonly rest = GRENS.map(() => [] as number[]);

  constructor(a: Int16Array) {
    const n = a.length / 3; this.plek = Float32Array.from({ length: n * 4 }, (_, i) => { const v = a[Math.floor(i / 4) * 3 + Math.min(i % 4, 2)]; return i % 4 < 2 ? v / 40 : i % 4 < 3 ? boomMaat(v).straal : boomMaat(v).soort; });
    if (laagte) for (let i = 0; i < this.plek.length; i += 4) this.plek[i + 3] += 64 * Math.round(laagte.hoogte(this.plek[i], this.plek[i + 1]) / -LAGER); // hoeveel kwart meter de voet onder de straat staat
    const zet = (g: THREE.InstancedBufferGeometry) => { g.setAttribute('aBoom', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0; return g; };
    const nodig = (van: number, alles: number) => Math.min(alles, Math.ceil(deelOp(van - 4) * alles)); // zoveel takken staan er aan het begin van een laag nog
    this.lagen = [0, ...GRENS.slice(0, 3)].map((van, l) => zet(vorm(van ? nodig(van, TAKKEN) : TAKKEN, van ? nodig(van, KAAL) : KAAL, l < 1 ? 2 : l < 2 ? 1 : 0, l < 2))); this.alle = zet(bolvorm());
    (this.alle.attributes.aBoom.array as Float32Array).set(this.plek); this.alle.instanceCount = n; this.winter(false);
  }

  /** 's Winters: kale takken met lampjes in plaats van blad. */
  winter(aan: boolean) { this.kaal = aan; this.dun(1); }

  /** Teken met minder takken (de shader maakt ze groter, zie uDun): voor de spiegel alleen wat in het water te zien is, voor de schaduw ook wat naast het beeld staat. */
  dun(deel: number, wat: 'water' | 'zicht' | 'alles' = 'zicht') {
    this.lagen.forEach((g, l) => {
      const { blad, eindBlad, eindHout, alles: eind } = g.userData, nodig = Math.min(blad, Math.ceil(deelOp(l ? GRENS[l - 1] - 4 : 1) * deel * TAKKEN) + 1), van = this.kaal ? eindBlad : (blad - nodig) * 6;
      g.setDrawRange(van, (this.kaal ? eind : eindHout) - van); g.instanceCount = this.tel[l][wat];
    });
  }

  /** Verdeelt de bomen over de lagen. Wat in het water te zien kan zijn staat vooraan, dan de rest van wat in beeld kan komen. */
  volg(cam: THREE.Vector3, b?: Blik, spiegelt?: Podium['spiegelt']) {
    for (const t of this.tel) t.alles = 0; for (const r of this.droog) r.length = 0; for (const r of this.rest) r.length = 0;
    const zet = (i: number, l: number) => { (this.lagen[l].attributes.aBoom.array as Float32Array).set(this.plek.subarray(i, i + 4), this.tel[l].alles++ * 4); };
    for (let i = 0; i < this.plek.length; i += 4) {
      const dx = this.plek[i] - cam.x, dz = -this.plek[i + 1] - cam.z, ver = Math.hypot(dx, dz), l = GRENS.findIndex(g => ver < g); if (l < 0) continue;
      if (b) { const diep = dx * b.vx + dz * b.vz, m = 9 + this.plek[i + 2]; if (diep < -m || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + m) { this.rest[l].push(i); continue; } }
      const r = this.plek[i + 2] * 1.3, x = this.plek[i], z = -this.plek[i + 1]; if (spiegelt && !spiegelt(x - r, z - r, x + r, z + r, 10 + this.plek[i + 2] * 3)) this.droog[l].push(i); else zet(i, l);
    }
    this.droog.forEach((r, l) => { this.tel[l].water = this.tel[l].alles; for (const i of r) zet(i, l); this.tel[l].zicht = this.tel[l].alles; });
    this.rest.forEach((r, l) => { if (l < 2) for (const i of r) zet(i, l); }); // alleen dichtbij is nodig wat naast het beeld staat: het werpt schaduw het beeld in
    this.lagen.forEach((g, l) => { const a = g.attributes.aBoom as THREE.InstancedBufferAttribute; a.clearUpdateRanges(); a.addUpdateRange(0, this.tel[l].alles * 4); a.needsUpdate = true; g.instanceCount = this.tel[l].zicht; });
  }
}
