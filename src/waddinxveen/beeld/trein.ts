// Tekent de treinen: elke bak hangt met zijn twee einden op het spoor en kantelt mee met de dijk. Met koplampen, achterlichten, vonken aan de draad als het vriest, en de slagbomen van de overweg.
import * as THREE from 'three';
import type { Gloed } from '../../beeld/gloed';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { vormLos } from '../../beeld/zuinig';
import { Bouwer } from '../../stad/bouwer';
import { BOMEN_OVERWEG, bouwOverwegBoom } from '../stad/spoor';
import { bak, HALF, OVERWEG, TREIN, TREINEN, ZICHT } from '../stad/trein';
import { treinbak, treinkop } from '../stad/treinvorm';
import { model } from './shaders/model';

const DICHT = 110, bol = new THREE.Sphere(), as = new THREE.Euler(0, 0, 0, 'YXZ'), een = new THREE.Vector3(1, 1, 1), plek = new THREE.Vector3(), draai = new THREE.Quaternion();
export class Treinbeeld {
  readonly beelden: THREE.Mesh[] = []; private readonly fijn: THREE.BufferGeometry[][]; private readonly open: THREE.BufferGeometry[][]; private readonly grof: THREE.BufferGeometry[]; private readonly bomen: THREE.Mesh[]; private readonly u: THREE.Vector4[];
  /** Hoe hard de trein nu dreunt, van 0 tot 1. */
  dreun = 0;
  constructor(p: Podium) {
    const M = treinbak(true), O = treinbak(true, true), S = (heen: string, open: boolean) => [treinkop(true, true, heen, open), open ? O : M, treinkop(true, false, heen, open)]; this.fijn = [S('GOUDA', false), S('ALPHEN', false)]; this.open = [S('GOUDA', true), S('ALPHEN', true)]; this.grof = [treinkop(false, true, ''), treinbak(false), treinkop(false, false, '')]; const b = new Bouwer(); bouwOverwegBoom(b); const boom = b.bouw(); vormLos(...new Set([...this.fijn.flat(), ...this.open.flat(), ...this.grof, boom]));
    const m = p.mat(model, { side: THREE.DoubleSide, defines: { LOS: 1 } }), los = (g: THREE.BufferGeometry, spiegel: boolean) => { const o = p.zet(new THREE.Mesh(g, m), 1); o.visible = false; if (spiegel) o.layers.enable(LAAG); return o; }; for (let i = 0; i < 2 * TREIN.delen; i++) this.beelden.push(los(this.grof[i % 3], true)); this.bomen = BOMEN_OVERWEG.map(() => los(boom, false)); this.u = [0, 1, 2, 3].map(() => new THREE.Vector4()); p.u.uTrein = { value: this.u };
  }

  stap(cam: THREE.Vector3, tijd: number, donker: number, g: Gloed, kegel: THREE.Frustum) {
    this.dreun = 0;
    TREINEN.forEach((t, n) => {
      const mid = bak(t, 1), ver = t.fase === 'weg' ? 1e9 : Math.hypot(mid.x - cam.x, mid.y + cam.z), dicht = ver < ZICHT; this.u[n * 2 + 1].set(0, ver < 170 ? HALF - 0.4 : 0, 0, 0); if (ver < 170) { this.u[n * 2].set(mid.x, -mid.y, Math.cos(mid.w), Math.sin(mid.w)); this.u[n * 2 + 1].x = mid.h; this.u[n * 2 + 1].z = Math.tan(mid.helling); }
      for (let i = 0; i < TREIN.delen; i++) {
        const o = this.beelden[n * TREIN.delen + i]; if (!dicht) { o.visible = false; continue; } const b = i === 1 ? mid : bak(t, i), dx = b.x - cam.x, dz = -b.y - cam.z, d = Math.hypot(dx, dz, b.h - cam.y); bol.center.set(b.x, b.h + 2, -b.y); bol.radius = 11.6; o.visible = kegel.intersectsSphere(bol) && Math.max(Math.abs(b.x), Math.abs(b.y)) < 812; const achter = i === 2 ? Math.PI : 0;
        if (o.visible) { o.geometry = d > DICHT ? this.grof[i] : t.deur > 0.5 ? this.open[n][i] : this.fijn[n][i]; const tril = t.v > 2 ? Math.sin(t.s * 0.9 + i * 2.1) * 0.012 + Math.sin(t.s * 0.37 + i) * 0.01 : 0; o.matrix.compose(plek.set(b.x, b.h + tril, -b.y), draai.setFromEuler(as.set(achter ? b.helling : -b.helling, b.w + achter, tril * 0.4)), een); o.matrixWorldNeedsUpdate = true; this.dreun = Math.max(this.dreun, Math.max(0, 1 - d / 46) * Math.min(1, t.v / 16)); }
        if (i === 1) continue; const kant = i ? -1 : 1, sn = Math.sin(b.w) * kant, cs = Math.cos(b.w) * kant, voor = -(dx * sn + dz * cs) / Math.max(d, 0.1); if (voor < 0.1) continue; const k = voor * voor * (i ? 0.14 + 1.3 * donker : 0.6 + 3.8 * donker), y = b.h + 1.12 + Math.tan(b.helling) * 10.4 * kant; for (const q of [0.88, -0.88]) g.zet(b.x + cs * q + sn * 10.66, y, -b.y - sn * q + cs * 10.66, i ? 0.26 + 0.26 * donker : 0.38 + 0.7 * donker, k, i ? k * 0.05 : k * 0.95, i ? k * 0.03 : k * 0.84, 0.3);
      }
      if (dicht && donker > 0.5 && t.v > 9 && Math.sin(t.s * 1.7) + Math.sin(t.s * 0.61 + 2) > 1.72) g.zet(mid.x, mid.h + 5.45, -mid.y, 1.5, 2.2, 2.9, 4.4, 0.6); // rijp aan de draad: blauwe vonken
    });
    // de overweg
    const o = BOMEN_OVERWEG[0], ver = Math.hypot(cam.x - o.x, cam.z + o.y); BOMEN_OVERWEG.forEach((b, i) => { const m = this.bomen[i]; m.visible = ver < 330; if (!m.visible) return; const op = (1 - OVERWEG.boom) * 1.36; m.matrix.compose(plek.set(b.x, 1.02, -b.y), draai.setFromEuler(as.set(0, (b.kant * Math.PI) / 2, op, 'YXZ')), een); m.matrixWorldNeedsUpdate = true; });
    if (OVERWEG.rood && ver < 330) for (const b of BOMEN_OVERWEG) { const naar = b.x < -470 ? -1 : 1; for (const s of [-1, 1]) { if ((tijd * 1.5 + (s > 0 ? 0.5 : 0)) % 1 > 0.5) continue; g.zet(b.x + naar * 0.16, 2.18, -b.y + s * 0.24, 0.2, 9, 0.5, 0.2, -1); g.zet(b.x + naar * 0.16, 2.18, -b.y + s * 0.24, 1.5, 1.6, 0.09, 0.04, 0.5); } }
  }
}
