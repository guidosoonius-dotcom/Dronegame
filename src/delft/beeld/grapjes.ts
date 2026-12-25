// Tekent de verstopte grapjes die bewegen: het hamsterwiel met de hamster, en het diertje in de gracht. Alleen als je er vlakbij bent.
import { Frustum, Mesh, DoubleSide, Sphere, type Vector3 } from 'three';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { vormLos } from '../../beeld/zuinig';
import { ROEREND, type Roerend } from '../stad/verstopt';
import { model } from './shaders/model';

const bol = new Sphere();
export class Grapjes {
  readonly beelden: { o: Mesh; r: Roerend }[];
  constructor(p: Podium) { const m = p.mat(model, { side: DoubleSide, defines: { LOS: 1 } }); this.beelden = ROEREND.map(r => { const vorm = r.vorm(); vormLos(vorm); const o = p.zet(new Mesh(vorm, m), 1); o.visible = false; if (r.nat) o.layers.enable(LAAG); return { o, r }; }); }
  stap(cam: Vector3, tijd: number, kegel: Frustum) {
    for (const { o, r } of this.beelden) { bol.center.set(r.bij.x, r.bij.h + r.straal, -r.bij.y); bol.radius = r.straal * 1.5; o.visible = bol.center.distanceTo(cam) < r.ver && kegel.intersectsSphere(bol); if (o.visible) { o.matrix.copy(r.stand(tijd)); o.matrixWorldNeedsUpdate = true; } }
  }
}
