// Tekent de trams: per bak een eigen vorm die met de helling van de brug mee kantelt, met zijn schaduw, koplampen en achterlichten.
import * as THREE from 'three';
import type { Gloed } from '../../beeld/gloed';
import type { Blik } from '../../beeld/keuze';
import type { Podium } from '../../beeld/levend';
import { PLAT, Rij, STEMPEL } from '../../beeld/rijen';
import { LAAG } from '../../beeld/spiegel';
import { vormLos } from '../../beeld/zuinig';
import { op } from '../../stad/rijden';
import { BANEN, dichtst, TRAM, tramOp } from '../stad/kruisen';
import { trambak, tramkop } from '../stad/tram';
import { RAND } from '../stad/verkeer';
import { model } from './shaders/model';
import { wagenSchaduw } from './shaders/schaduw';

const DICHT = 95, VER = 520, N = TRAM.aantal * TRAM.delen, bol = new THREE.Sphere(), as = new THREE.Euler(0, 0, 0, 'YXZ'), een = new THREE.Vector3(1, 1, 1);
/** Tussen het station en de campus keert de tram buiten beeld; tot daar rijdt hij naar het station, daarna terug. */
const KEER = dichtst(BANEN[2], -343, -448);

export class Trambeeld {
  readonly beelden: THREE.Mesh[] = []; private readonly fijn: THREE.BufferGeometry[]; private readonly grof: THREE.BufferGeometry[]; private readonly schaduw = new Rij(N, 12); private readonly schim: { vorm: THREE.InstancedBufferGeometry; beelden: THREE.Mesh[] }; private readonly plek = new THREE.Vector3(); private readonly draai = new THREE.Quaternion();
  /** Waar de bak met de drone op een tegel nu rijdt, per tram: plek en draai. */
  readonly bakken = new Float32Array(TRAM.aantal * 4);

  constructor(p: Podium) {
    this.fijn = [tramkop(true, true, '19 STATION'), trambak(true, 1), trambak(true, 2), tramkop(true, false, ''), tramkop(true, true, '19 CAMPUS')]; this.grof = [tramkop(false, true, ''), trambak(false, 1), trambak(false, 2), tramkop(false, false, '')]; vormLos(...this.fijn, ...this.grof);
    const m = p.mat(model, { side: THREE.DoubleSide, defines: { LOS: 1 } }); for (let i = 0; i < N; i++) { const o = p.zet(new THREE.Mesh(this.grof[i % 4], m), 1); o.visible = false; o.layers.enable(LAAG); this.beelden.push(o); }
    const vorm = this.schaduw.hang(new THREE.PlaneGeometry(2, 2), ['aPlek', 'aDoos', 'aKap']); this.schim = { vorm, beelden: [0, 1, 2].map(DEEL => { const o = p.zet(new THREE.Mesh(vorm, p.mat(wagenSchaduw, { ...PLAT, ...(DEEL ? STEMPEL : {}), defines: { DEEL } })), 3 + DEEL * 0.01); o.visible = false; return o; }) };
  }

  /** `tijd` is de klok van de verkeerslichten: zo is de weg altijd vrij als er een tram komt. */
  stap(b: Blik, cam: THREE.Vector3, tijd: number, donker: number, g: Gloed, kegel: THREE.Frustum) {
    const l = BANEN[2], S = this.schaduw, L = TRAM.deel; S.n = 0;
    for (let t = 0; t < TRAM.aantal; t++) { const { s } = tramOp(t, tijd), heen = s < KEER;
      for (let i = 0; i < TRAM.delen; i++) { // elke bak hangt met zijn twee einden op het spoor
        const o = this.beelden[t * TRAM.delen + i], m = s + (1.5 - i) * L, xa = op(l, l.x, m - L / 2), za = op(l, l.z, m - L / 2), ha = op(l, l.h, m - L / 2), xb = op(l, l.x, m + L / 2), zb = op(l, l.z, m + L / 2), hb = op(l, l.h, m + L / 2), x = (xa + xb) / 2, z = (za + zb) / 2, h = (ha + hb) / 2 + 0.02, w = Math.atan2(xb - xa, zb - za), helling = Math.atan2(hb - ha, L), dx = x - cam.x, dz = z - cam.z, d = Math.hypot(dx, dz, h - cam.y);
        if (i === 1) this.bakken.set([x, h, z, w], t * 4); bol.center.set(x, h + 1.7, z); bol.radius = 5; const binnen = Math.max(Math.abs(x), Math.abs(z)) < RAND && d < VER; o.visible = binnen && kegel.intersectsSphere(bol);
        if (o.visible) { const k = i === 0 && !heen ? 4 : i; o.geometry = d < DICHT ? this.fijn[k] : this.grof[i]; const achter = i === 3 ? Math.PI : 0; o.matrix.compose(this.plek.set(x, h, z), this.draai.setFromEuler(as.set(achter ? helling : -helling, w + achter, 0)), een); o.matrixWorldNeedsUpdate = true; }
        const diep = dx * b.vx + dz * b.vz; if (binnen && d < 190 && diep > -b.marge - 6) { const hoog = h > 0.4 ? 2.3 : 3.1; S.a.set([x, h, z, w, 1.2, i === 0 || i === 3 ? 4.2 : 4.36, hoog - 0.1, hoog, 0, 0.95, 4.2, Math.tan(helling)], S.n++ * 12); }
        if (!binnen || (i && i !== 3)) continue; const kant = i ? -1 : 1, sn = Math.sin(w) * kant, cs = Math.cos(w) * kant, voor = -(dx * sn + dz * cs) / Math.max(d, 0.1); if (voor < 0.1) continue; // lampen, gezien van voren of van achteren
        const k = voor * voor * (i ? 0.12 + 1.3 * donker : 0.5 + 3.8 * donker), y = h + 0.79 + Math.tan(helling) * 4.5 * kant; for (const q of [0.82, -0.82]) g.zet(x + cs * q + sn * 4.62, y, z - sn * q + cs * 4.62, i ? 0.24 + 0.25 * donker : 0.34 + 0.62 * donker, k, i ? k * 0.05 : k * 0.95, i ? k * 0.03 : k * 0.84, 0.3);
      } }
    S.klaar(); this.schim.vorm.instanceCount = S.n; for (const m of this.schim.beelden) m.visible = S.n > 0;
  }
}
