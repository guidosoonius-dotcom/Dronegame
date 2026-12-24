// Tekent het vliegtuig dat naar Schiphol daalt, de eenden in de sloten, en een paar dingen die je zelf mag vinden.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { EN } from '../../taal';
import { PLEK } from '../spel/vondsten';
import { VERSTOPT } from '../stad/verstopt';
import type { Gloed } from '../../beeld/gloed';
import { Rij } from '../../beeld/rijen';
import { beeld, opschrift } from './shaders/beelden';
import type { Pakket, Vorm } from '../../beeld/vormen';

export type BeeldKop = { naam: string; half: number; lod: number[][] }[];
const BLAD = [1024, 768], WATER = -1.1, DIEP = 0.075, DICHTBIJ = 22, VER = 150; // het blad met plaatjes in beeldpunten, en hoe diep een eend in het water ligt

/** Eén model, met de helft gespiegeld als het symmetrisch is. */
function vorm(v: Vorm, half: number): THREE.BufferGeometry {
  const n = v.n * (half ? 2 : 1), plek = new Float32Array(n * 3), norm = new Int8Array(n * 4), uv = new Uint16Array(n * 2), ix = new Uint16Array(v.ix.length * (half ? 2 : 1)); plek.set(v.plek); norm.set(v.norm); uv.set(v.uv); ix.set(v.ix);
  if (half) { plek.set(v.plek, v.n * 3); norm.set(v.norm, v.n * 4); uv.set(v.uv, v.n * 2); for (let i = 0; i < v.n; i++) { plek[(v.n + i) * 3] *= -1; norm[(v.n + i) * 4] *= -1; } for (let i = 0; i < v.ix.length; i += 3) { ix[v.ix.length + i] = v.ix[i] + v.n; ix[v.ix.length + i + 1] = v.ix[i + 2] + v.n; ix[v.ix.length + i + 2] = v.ix[i + 1] + v.n; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(plek, 3)); g.setAttribute('normal', new THREE.BufferAttribute(norm, 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
/** Een plaatje uit het blad op vier hoeken: linksonder, rechtsonder, rechtsboven, linksboven. */
function bord(hoeken: number[][], [x, y, b, h]: number[], normaal: number[]): THREE.BufferGeometry { const g = new THREE.BufferGeometry(), r = 1; g.setAttribute('position', new THREE.Float32BufferAttribute(hoeken.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(hoeken.flatMap(() => normaal), 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute([[x + r, y + h - r], [x + b - r, y + h - r], [x + b - r, y + r], [x + r, y + r]].flatMap(([u, v]) => [u / BLAD[0], v / BLAD[1]]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }

/** Om de zoveel seconden komt er een over, van oost naar west, op weg naar de Buitenveldertbaan. */
const VLUCHT = { elke: 74, eerste: 52, vaart: 72, half: 1440, y: 300, hoog: 196, daalt: 0.0524 };

export class Beelden {
  readonly beelden: THREE.Mesh[] = []; private readonly p: Podium; private readonly eenden: Float32Array;
  private readonly vlucht = new Rij(1, 8); private readonly dichtbij: Rij; private readonly veraf: Rij; private readonly delen: { rij: Rij; vorm: THREE.InstancedBufferGeometry; beeld: THREE.Mesh }[] = []; private readonly tip: [number, number, number];
  /** Hoe hard je het vliegtuig hoort, van 0 tot 1. */
  gerommel = 0;

  constructor(p: Podium, pak: Pakket<BeeldKop>, eenden: Float32Array) {
    this.p = p; this.eenden = eenden; const n = eenden.length / 4 + 4; this.dichtbij = new Rij(n, 8); this.veraf = new Rij(n, 8); const m = p.mat(beeld, { side: THREE.DoubleSide }), [vliegtuig, eend, kabouter] = pak.kop, V = vliegtuig.lod.map(l => pak.vorm(l))[0], E = eend.lod.map(l => pak.vorm(l)), K = pak.vorm(kabouter.lod[0]);
    let top = 0; for (let i = 0; i < V.n; i++) if (V.plek[i * 3] > V.plek[top * 3]) top = i; this.tip = [V.plek[top * 3], V.plek[top * 3 + 1], V.plek[top * 3 + 2]];
    const zet = (g: THREE.BufferGeometry, rij: Rij, spiegelt: boolean) => { const v = rij.hang(g, ['aPlek', 'aStand']); v.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); const o = new THREE.Mesh(v, m); o.frustumCulled = false; o.visible = false; if (spiegelt) o.layers.enable(LAAG); this.beelden.push(o); this.delen.push({ rij, vorm: v, beeld: o }); };
    zet(vorm(V, 1), this.vlucht, true); zet(vorm(E[0], 1), this.dichtbij, true); zet(vorm(E[1], 1), this.veraf, true);
    const vast = (x: number, h: number, y: number, w: number) => { const r = new Rij(1, 8); r.a.set([x, h, -y, w, 0, 1, 0, 0]); r.n = 1; r.klaar(); return r; }, k = VERSTOPT.kabouter, d = VERSTOPT.bezoeker; zet(vorm(K, 0), vast(k.x, k.h, k.y, k.w), false);
    zet(bord([[-0.15, -0.075, 0], [0.15, -0.075, 0], [0.15, 0.075, 0], [-0.15, 0.075, 0]], [EN ? 896 : 768, 672, 128, 64], [0, 0, 1]), vast(d.x + Math.sin(d.w) * 0.125, d.h + 0.78, d.y - Math.cos(d.w) * 0.125, d.w), false); // de bezoekerspas
    const s = VERSTOPT.som, [ux, uy] = s.langs, L = s.lang / 2, H = L / 8, P = (a: number, b: number) => [s.x + ux * a - uy * b, s.h, -(s.y + uy * a + ux * b)];
    this.beelden.push(new THREE.Mesh(bord([P(-L, -H), P(L, -H), P(L, H), P(-L, H)], [512, EN ? 576 : 512, 512, 64], [0, 1, 0]), p.mat(opschrift, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })));
  }
  toon() { for (const [i, m] of this.beelden.entries()) this.p.zet(m, i === this.beelden.length - 1 ? 3 : 1); }

  stap(tijd: number, b: Blik, cam: THREE.Vector3, donker: number, g: Gloed) {
    for (const r of [this.dichtbij, this.veraf, this.vlucht]) r.n = 0; const E = VERSTOPT.eenden, c = Math.cos(E.hoek), s = Math.sin(E.hoek);
    const eend = (x: number, h: number, z: number, w: number, maat: number) => { const dx = x - b.x, dz = z - b.z, d2 = dx * dx + dz * dz; if (d2 > VER * VER) return; const diep = dx * b.vx + dz * b.vz; if (diep < -2 || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + 2) return; const r = Math.hypot(d2 ** 0.5, h - cam.y) < DICHTBIJ ? this.dichtbij : this.veraf, o = r.n++ * 8; r.a[o] = x; r.a[o + 1] = h - DIEP; r.a[o + 2] = z; r.a[o + 3] = w; r.a[o + 4] = 0.03 * Math.sin(tijd * 1.9 + x); r.a[o + 5] = maat; r.a[o + 6] = 0; };
    for (let i = 0; i < this.eenden.length; i += 4) { const e = this.eenden; if (e[i] < 1e4) eend(e[i], e[i + 1], e[i + 2], e[i + 3], 0.94 + 0.1 * ((i * 0.618) % 1)); }
    const B = VERSTOPT.bezoeker; eend(B.x, B.h + 1.09 + DIEP + 0.01, -B.y, B.w + 0.12 * Math.sin(tijd * 0.7) * Math.max(0, Math.sin(tijd * 0.23)), 1); // die ene die netjes wacht
    for (let i = 0; i < 4; i++) { const op = (t: number) => { const a = t / E.lang, u = Math.cos(a) * E.lang, v = Math.sin(a) * E.breed + 0.05 * Math.sin(tijd * 0.9 + i * 1.7); return [E.x + c * u - s * v, -(E.y + s * u + c * v)]; }, t = tijd * 0.36 - i * 0.86, [x, z] = op(t), [X, Z] = op(t + 0.1); if (i === 1) { PLEK.eenden[0] = x; PLEK.eenden[1] = WATER + 0.2; PLEK.eenden[2] = z; } eend(x, WATER + 0.012 * Math.sin(tijd * 2.3 + i), z, Math.atan2(X - x, Z - z), i ? 1 : 1.08); }

    const V = VLUCHT, t = ((tijd + V.eerste) % V.elke) - V.half / V.vaart, x = -t * V.vaart; this.gerommel = 0; if (Math.abs(x) < V.half) {
      const h = V.hoog + x * V.daalt, z = -V.y, neus = 0.055, a = this.vlucht.a; this.vlucht.n = 1; a.set([x, h, z, -Math.PI / 2, neus, 1, 1, 0]); const L = (l: number, o: number, v: number): [number, number, number] => [x - v, h + o + Math.sin(neus) * v, z + l]; // links van het toestel is het zuiden
      const d = Math.hypot(x - cam.x, h - cam.y, z - cam.z), voor = (x - cam.x) / Math.max(d, 1), n = Math.max(0, voor), f = n * n * (2.6 + 5 * donker), sterk = 0.5 + 0.5 * donker; this.gerommel = Math.min(1, 240 / d) ** 1.6 * (0.6 + 0.4 * (voor < 0 ? 1 : 0.5));
      if (f > 0.05) for (const [l, o, v] of [[2.4, -0.4, 2.5], [-2.4, -0.4, 2.5], [0, -1.4, 14.5]]) g.zet(...L(l, o, v), 1.1 + 0.9 * n, f, f * 0.96, f * 0.88, 0.55); // de landingslichten
      const [tx, ty, tz] = this.tip; g.zet(...L(tx, ty, tz), 0.34, 5 * sterk, 0.15 * sterk, 0.1 * sterk, 0.4); g.zet(...L(-tx, ty, tz), 0.34, 0.1 * sterk, 4 * sterk, 1.2 * sterk, 0.4);
      const k = tijd % 1.25; if (k < 0.07 || (k > 0.16 && k < 0.22)) for (const q of [tx, -tx]) g.zet(...L(q, ty, tz - 0.4), 1.5, 9, 9.4, 10, 0.5); if (tijd % 1.1 < 0.13) { g.zet(...L(0, 3.4, 0), 0.8, 7, 0.25, 0.15, 0.5); g.zet(...L(0, -2.4, 0), 0.8, 7, 0.25, 0.15, 0.5); }
    }
    this.delen.forEach(({ rij, vorm: v, beeld: m }, i) => { if (i < 3) { rij.klaar(); v.instanceCount = rij.n; m.visible = rij.n > 0; } else { const dx = rij.a[0] - b.x, dz = rij.a[2] - b.z; v.instanceCount = 1; m.visible = dx * dx + dz * dz < (i === 3 ? 110 : 45) ** 2 && dx * b.vx + dz * b.vz > -1; } });
  }
}
