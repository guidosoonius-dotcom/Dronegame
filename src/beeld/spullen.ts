// Tekent de voorwerpen die van een echt 3D-model komen: kramen, het orgel, de karren, kersthuisjes, boten, terrasjes, geparkeerde auto's. Van fijn naar grof heeft elk model twee of drie vormen, en alles wat dezelfde vorm heeft gaat in één opdracht.
// De modellen (tools/stad/spullen.py) komen pas binnen als het menu er al staat; tot die tijd zie je de eenvoudige vorm van vroeger, en daar bots je ook altijd tegenaan.
import * as THREE from 'three';
import type { Groep, Pak, Spul } from '../stad/aankleding';
import { beeldVan, pakUit } from '../stad/halen';
import type { Blik } from './keuze';
import autosFoto from './later/spullen-autos.webp?url';
import autosUrl from './later/spullen-autos.txt?url';
import beideFoto from './later/spullen-beide.webp?url';
import beideUrl from './later/spullen-beide.txt?url';
import goudFoto from './later/spullen-goud.webp?url';
import goudUrl from './later/spullen-goud.txt?url';
import winterFoto from './later/spullen-pijpaarde.webp?url';
import winterUrl from './later/spullen-pijpaarde.txt?url';
import type { Podium } from './levend';
import { PLAT, Rij, STEMPEL } from './rijen';
import type { Stijl } from './sfeer';
import { spul, spulSchaduw, spulVlek } from './shaders/spul';
import { LAAG } from './spiegel';
import { adem, warm } from './stapel';
import { lichaam, Pakket } from './vormen';
import { beeldLos, vormLos } from './zuinig';

/** `draai`: in het spel een kwartslag linksom, zoals een boot die langs x ligt. */
export type SpulKop = { naam: Spul; half: number; draai: number; lod: number[][] }[];
/** `lod`: tot hoeveel meter je de fijnste en de middelste vorm ziet. `ver`: verder weg is het te klein. `vlek`: halve breedte en diepte van het donker eronder, en hoe donker. `doek`: vanaf die hoogte is het zeil, en schijnt de zon erdoorheen. `glans`: hoe hard het glimt; vanaf 0,8 is het autolak, en zijn de blauwgroene plekken in de foto ruiten. */
interface Soort { lod: [number, number]; ver: number; vlek?: [number, number, number]; schim?: boolean; doek?: number; glans?: number; gloed?: number; sneeuw?: number }
const KRAAM: Soort = { lod: [14, 46], ver: 170, vlek: [2.1, 0.5, 0.6], schim: true, doek: 1.93, glans: 0.12 };
const AUTO: Soort = { lod: [13, 40], ver: 200, vlek: [0.82, 1.75, 0.72], schim: true, glans: 0.85, sneeuw: 1 };
const DIER: Soort = { lod: [13, 42], ver: 300, vlek: [0.42, 1, 0.5], schim: true };
const SOORT: Record<Spul, Soort> = {
  kaaskraam: KRAAM, groentekraam: KRAAM, broodkraam: KRAAM, orgel: { lod: [16, 48], ver: 170, vlek: [1.0, 0.42, 0.62], schim: true, glans: 0.4 }, bloemenkar: { lod: [13, 40], ver: 150, vlek: [0.45, 0.9, 0.5], schim: true }, wafelkar: { lod: [13, 40], ver: 150, vlek: [0.6, 0.3, 0.55], schim: true, doek: 1.86, glans: 0.15 },
  kerstkraam: { lod: [16, 50], ver: 190, vlek: [1.65, 1.4, 0.65], schim: true, gloed: 3.6, sneeuw: 0.4 }, slee: { lod: [14, 42], ver: 150, vlek: [0.5, 1.0, 0.5], schim: true, glans: 0.6, sneeuw: 0.25 },
  tjalk: { lod: [26, 80], ver: 320, glans: 0.35, sneeuw: 1 }, sloep: { lod: [14, 45], ver: 260, glans: 0.5, sneeuw: 1 }, zwaan: { lod: [10, 999], ver: 140 }, eend: { lod: [7, 999], ver: 100 }, eendin: { lod: [7, 999], ver: 100 }, terras: { lod: [11, 34], ver: 130, vlek: [0.7, 0.3, 0.34], schim: true, glans: 0.15, sneeuw: 1 },
  stadsauto: AUTO, hatchback: AUTO, stationwagen: AUTO, bestelbus: { ...AUTO, vlek: [0.95, 2.6, 0.72] },
  koe: DIER, koegraast: DIER, koeligt: { ...DIER, vlek: [0.6, 1.1, 0.6] }, schaap: { ...DIER, ver: 200, vlek: [0.28, 0.5, 0.45] }, reiger: { lod: [9, 999], ver: 130, vlek: [0.14, 0.2, 0.4], schim: true }, jacht: { lod: [22, 70], ver: 340, glans: 0.55, sneeuw: 1 }, // alleen in Waddinxveen
};
/** Waar elk pakket te halen is. Een stad met een eigen pakket legt dat er zelf bij. */
export const BRON: Partial<Record<Pak, [vorm: string, foto: string]>> = { beide: [beideUrl, beideFoto], autos: [autosUrl, autosFoto], goud: [goudUrl, goudFoto], pijpaarde: [winterUrl, winterFoto] }, bol = new THREE.Sphere();

/** `straal`, `midden` en `top`: hoe ver het om zijn plek heen reikt, op welke hoogte het midden zit en hoe hoog het komt. */
interface Model { s: Soort; draai: number; straal: number; midden: number; top: number; bol: number; beeld: Rij[]; water: Rij[]; schim: Rij[] }

export class Spullen {
  private readonly p: Podium; private readonly groepen: Groep[]; private readonly binnen = new Set<Pak>(); private readonly gevraagd = new Set<Pak>(); private readonly modellen = new Map<Spul, Model>(); private readonly vlekken: Rij; private readonly aan: { rij: Rij; vorm: THREE.InstancedBufferGeometry; beeld: THREE.Mesh }[] = [];
  constructor(p: Podium, groepen: Groep[]) { this.p = p; this.groepen = groepen.filter(g => g.spul); this.vlekken = new Rij(this.tel(this.groepen), 8); if (this.groepen.length) this.zet(this.vlekken, new THREE.PlaneGeometry(2, 2), p.mat(spulVlek, PLAT), 3); }
  private tel(l: Groep[]) { return l.reduce((n, g) => n + g.plek.length / 4, 0); }
  private zet(rij: Rij, g: THREE.BufferGeometry, mat: THREE.Material, orde: number, inWater = false) { const vorm = rij.hang(g, ['aPlek', 'aTint']); vorm.boundingSphere = new THREE.Sphere(); const beeld = this.p.zet(new THREE.Mesh(vorm, mat), orde); beeld.visible = false; if (inWater) beeld.layers.set(LAAG); this.aan.push({ rij, vorm, beeld }); return beeld; }

  heeft(pak: Pak) { return this.binnen.has(pak); }

  /** Haalt een pakket modellen op, als dat nog niet gebeurd is. */
  async haal(pak: Pak) {
    if (this.gevraagd.has(pak) || !this.groepen.length) return; this.gevraagd.add(pak);
    try {
      const [vorm, foto] = BRON[pak]!, [b, f] = await Promise.all([pakUit(vorm), beeldVan(foto)]), P = new Pakket<SpulKop>(b), t = new THREE.Texture(f), p = this.p, nieuw: [Spul, Model][] = [], beelden: THREE.Mesh[] = [];
      t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true; beeldLos(t); await adem(); p.gl.initTexture(t); await adem();
      for (const k of P.kop) {
        const s = SOORT[k.naam], n = this.tel(this.groepen.filter(g => g.spul === k.naam)), g = k.lod.map(m => lichaam(P.vorm(m), k.half, P.bytes(m[0], 3))), a = g[0].attributes.position.array; if (!n) continue; vormLos(...g);
        let straal = 0, laag = 9, top = 0; for (let i = 0; i < a.length; i += 3) { straal = Math.max(straal, Math.hypot(a[i], a[i + 2])); laag = Math.min(laag, a[i + 1]); top = Math.max(top, a[i + 1]); }
        const stof = p.mat(spul, { uniforms: { ...p.u, uSpul: { value: t }, uSoort: { value: new THREE.Vector4(s.doek ?? 99, s.glans ?? 0, s.gloed ?? 0, s.sneeuw ?? 0) } } }), plat = p.mat(spulSchaduw, { ...PLAT, ...STEMPEL }), rij = (l: number, mat: THREE.Material, orde: number, inWater = false) => { const r = new Rij(n, 8); beelden.push(this.zet(r, g[l], mat, orde, inWater)); return r; }, ver = g.slice(-2).map((_, i, l) => g.length - l.length + i);
        nieuw.push([k.naam, { s, draai: (k.draai * Math.PI) / 2, straal, midden: (laag + top) / 2, top, bol: Math.hypot(straal, (top - laag) / 2), beeld: g.map((_, l) => rij(l, stof, 1)), water: ver.map(l => rij(l, stof, 1, true)), schim: s.schim ? ver.map(l => rij(l, plat, 3)) : [] }]); await adem();
      }
      await warm(p, beelden); for (const [naam, m] of nieuw) this.modellen.set(naam, m); this.binnen.add(pak);
    } catch (e) { console.warn('De modellen bleven weg:', e); }
  }

  stap(b: Blik, cam: THREE.Vector3, kegel: THREE.Frustum, stijl: Stijl) {
    if (!this.modellen.size) return; for (const x of this.aan) x.rij.n = 0; const zoom = (b.breed / 1.45) * 0.84;
    for (const g of this.groepen) {
      const m = this.modellen.get(g.spul!); if (!m || (g.stijl && g.stijl !== stijl)) continue; const P = g.beeld ?? g.plek, T = g.tint, { s } = m;
      for (let i = 0; i < P.length; i += 4) {
        const maat = T[i + 3]; if (!maat) continue; const r = m.straal * maat, x = P[i], h = P[i + 1], z = P[i + 2], dx = x - b.x, dz = z - b.z, d2 = dx * dx + dz * dz; if (d2 > (s.ver + r) ** 2) continue; const marge = b.marge + r, diep = dx * b.vx + dz * b.vz; if (diep < -marge || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + marge) continue;
        const d = Math.hypot(d2 ** 0.5, h + m.midden * maat - cam.y), e = (Math.max(d - r * 0.6, 0.5) * zoom) / maat, lod = e < s.lod[0] ? 0 : e < s.lod[1] ? 1 : 2, klein = Math.min(1, (s.ver + r - d2 ** 0.5) / (s.ver * 0.08)), w = P[i + 3] + m.draai, zet = (q: Rij) => { const o = q.n++ * 8, a = q.a; a[o] = x; a[o + 1] = h; a[o + 2] = z; a[o + 3] = w; a[o + 4] = T[i]; a[o + 5] = T[i + 1]; a[o + 6] = T[i + 2]; a[o + 7] = g.rit ? -maat * klein : maat * klein; };
        bol.center.set(x, h + m.midden * maat, z); bol.radius = m.bol * maat; if (kegel.intersectsSphere(bol)) { zet(m.beeld[Math.min(lod, m.beeld.length - 1)]); if (d < 160 && this.p.spiegelt(x - r, z - r, x + r, z + r, h + m.top * maat)) zet(m.water[lod ? 1 : 0]); } // wat net buiten beeld staat werpt alleen nog zijn schaduw erin
        if (m.schim.length) zet(m.schim[lod ? 1 : 0]); if (s.vlek && d < 95) { const q = this.vlekken, o = q.n++ * 8, a = q.a; a[o] = x; a[o + 1] = h; a[o + 2] = z; a[o + 3] = w; a[o + 4] = s.vlek[0] * maat; a[o + 5] = s.vlek[1] * maat; a[o + 6] = s.vlek[2]; }
      }
    }
    for (const x of this.aan) { if (x.rij.n) x.rij.klaar(); x.vorm.instanceCount = x.rij.n; x.beeld.visible = x.rij.n > 0; }
  }
}
