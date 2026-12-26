// Tekent de verstopte grapjes die bewegen, zoals het hamsterwiel in Delft of de waslijn tussen de brugtorens van Waddinxveen. Alleen als je er in de buurt bent, en alleen in hun eigen jaargetijde.
import { DoubleSide, Mesh, Sphere, type Frustum, type Vector3 } from 'three';
import type { Stijl } from '../stad/aankleding';
import type { Roerend } from '../stad/grapvormen';
import type { Podium } from './levend';
import { model } from './shaders/model';
import { LAAG } from './spiegel';
import { vormLos } from './zuinig';

const bol = new Sphere();
export class Grapjes {
  readonly beelden: { o: Mesh; r: Roerend }[]; private stijl: Stijl = 'goud';
  constructor(p: Podium, roerend: Roerend[]) { const m = p.mat(model, { side: DoubleSide, defines: { LOS: 1 } }); this.beelden = roerend.map(r => { const vorm = r.vorm(); vormLos(vorm); const o = p.zet(new Mesh(vorm, m), 1); o.visible = false; if (r.nat) o.layers.enable(LAAG); return { o, r }; }); }
  sfeer(stijl: Stijl) { this.stijl = stijl; }
  stap(cam: Vector3, tijd: number, kegel: Frustum) {
    for (const { o, r } of this.beelden) { bol.center.set(r.bij.x, r.bij.h + r.straal, -r.bij.y); bol.radius = r.straal * 1.5; o.visible = (!r.stijl || r.stijl === this.stijl) && bol.center.distanceTo(cam) < r.ver && kegel.intersectsSphere(bol); if (o.visible) { o.matrix.copy(r.stand(tijd)); o.matrixWorldNeedsUpdate = true; } }
  }
}
