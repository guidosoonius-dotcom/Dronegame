// Tekent de trekker op de Brugweg: het lijf, twee assen met draaiende wielen, zijn schaduw en zijn zwaailamp.
import * as THREE from 'three';
import type { Gloed } from '../../beeld/gloed';
import type { Podium } from '../../beeld/levend';
import { PLAT, Rij, STEMPEL } from '../../beeld/rijen';
import { vormLos } from '../../beeld/zuinig';
import { wagenSchaduw } from '../../amstelveen/beeld/shaders/wagen';
import type { Rijder } from '../stad/verkeer';
import { ASSEN, DOOS, trekkerlijf, trekkerwielen } from '../stad/trekker';
import { model } from './shaders/model';

const VER = 330, bol = new THREE.Sphere(), as = new THREE.Euler(0, 0, 0, 'YXZ'), een = new THREE.Vector3(1, 1, 1), plek = new THREE.Vector3(), draai = new THREE.Quaternion();
export class Trekkerbeeld {
  private readonly lijf: THREE.Mesh; private readonly wielen: THREE.Mesh[]; private readonly schaduw = new Rij(1, 12); private readonly schim: THREE.Mesh[];
  constructor(p: Podium) {
    const m = p.mat(model, { side: THREE.DoubleSide, defines: { LOS: 1 } }), los = (g: THREE.BufferGeometry) => { const o = p.zet(new THREE.Mesh(g, m), 1); o.visible = false; return o; }, L = trekkerlijf(), W = [trekkerwielen(0), trekkerwielen(1)]; vormLos(L, ...W); this.lijf = los(L); this.wielen = W.map(los);
    const vorm = this.schaduw.hang(new THREE.PlaneGeometry(2, 2), ['aPlek', 'aDoos', 'aKap']); vorm.instanceCount = 1; this.schim = [0, 1, 2].map(DEEL => { const o = p.zet(new THREE.Mesh(vorm, p.mat(wagenSchaduw, { ...PLAT, ...(DEEL ? STEMPEL : {}), defines: { DEEL } })), 3 + DEEL * 0.01); o.visible = false; return o; });
  }
  stap({ w, v }: Rijder, cam: THREE.Vector3, tijd: number, donker: number, g: Gloed, kegel: THREE.Frustum) {
    const d = Math.hypot(w.x - cam.x, w.z - cam.z), sn = Math.sin(w.w), cs = Math.cos(w.w), h = w.h + Math.abs(Math.sin(tijd * 17)) * 0.006; bol.center.set(w.x, w.h + 1.3, w.z); bol.radius = 3.2; const zicht = d < VER && w.h > -9 && kegel.intersectsSphere(bol); this.lijf.visible = zicht; for (const o of this.wielen) o.visible = zicht; for (const o of this.schim) o.visible = d < 170 && w.h > -9;
    if (this.schim[0].visible) { this.schaduw.a.set([w.x, w.h, w.z, w.w, DOOS.half[0], DOOS.half[1], DOOS.hoog[0], DOOS.hoog[1], DOOS.kap[0], DOOS.kap[1], DOOS.kap[2], Math.tan(w.helling)]); this.schaduw.n = 1; this.schaduw.klaar(); }
    if (!zicht) return; const zet = (o: THREE.Mesh, z: number, y: number, x: number, extra = 0) => { o.matrix.compose(plek.set(w.x + sn * z, h + y, w.z + cs * z), draai.setFromEuler(as.set(x, w.w + extra, 0)), een); o.matrixWorldNeedsUpdate = true; };
    zet(this.lijf, 0, 0, -w.helling + Math.sin(tijd * 2.3) * 0.004 * Math.min(1, v)); this.wielen.forEach((o, i) => zet(o, ASSEN[i].z, ASSEN[i].r, w.weg / ASSEN[i].r, i ? w.stuur : 0));
    const t = (tijd * 1.4) % 1; if (t < 0.3) { const f = Math.sin((t / 0.3) * Math.PI), x = -0.48, z = -0.95; g.zet(w.x + cs * x + sn * z, h + 2.78, w.z - sn * x + cs * z, 0.16, 7 * f, 2.6 * f, 0.3 * f, -1); g.zet(w.x + cs * x + sn * z, h + 2.78, w.z - sn * x + cs * z, 1.6, (0.5 + donker) * f, (0.18 + 0.36 * donker) * f, 0.02, 0.5); }
  }
}
