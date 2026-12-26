// Tekent wat er aan de hefbrug beweegt: het dek, de contragewichten, de kabels, de slagbomen met hun rode lichten, en het schip dat erop wacht.
import * as THREE from 'three';
import type { Gloed } from '../../beeld/gloed';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { vormLos } from '../../beeld/zuinig';
import { Bouwer } from '../../stad/bouwer';
import { BOMEN, BOOM, BRUG, bouwBoom, bouwContra, bouwVal, CONTRA, TOREN, VAL, vanBrug } from '../stad/hefbrug';
import { HEF, opGouwe, SCHIP } from '../stad/hef';
import { HOOG } from '../stad/helling';
import { bouwSchip } from '../stad/schip';
import { model } from './shaders/model';

const maak = (f: (k: Bouwer) => void) => { const b = new Bouwer(); f(b); return b.bouw(); }, plek = new THREE.Vector3(), draai = new THREE.Quaternion(), hoek = new THREE.Euler(0, 0, 0, 'YXZ'), maat = new THREE.Vector3(1, 1, 1), bol = new THREE.Sphere();
/** De kabels lopen over de schijven bovenin: aan de ene kant naar het dek, aan de andere naar het contragewicht. */
const SCHIJF = HOOG + TOREN.top + 1.55, KABELZ = [-1, 1].flatMap(f => [-0.14, 0.14].map(g => f * (TOREN.zij - 0.8) + g));

export class Hefbeeld {
  readonly beelden: THREE.Mesh[] = []; private readonly dek: THREE.Mesh; private readonly contra: THREE.Mesh[]; private readonly bomen: THREE.Mesh[]; private readonly kabels: THREE.Mesh[]; private readonly schip: THREE.Mesh;
  constructor(p: Podium) {
    const m = p.mat(model, { side: THREE.DoubleSide, defines: { LOS: 1 } }), los = (g: THREE.BufferGeometry, spiegel = true) => { const o = p.zet(new THREE.Mesh(g, m), 1); if (spiegel) o.layers.enable(LAAG); this.beelden.push(o); return o; };
    const val = maak(bouwVal), con = maak(bouwContra), boom = maak(bouwBoom), schip = maak(bouwSchip), touw = (us: number[]) => maak(k => { k.verf([34, 34, 36]); for (const u of us) for (const z of KABELZ) k.blok(u - 0.035, 0, z - 0.035, u + 0.035, 1, z + 0.035, 'bo'); }), T = [touw([-VAL.lang + 0.05, VAL.lang - 0.05]), touw([-CONTRA.u, CONTRA.u])]; vormLos(val, con, boom, schip, ...T);
    this.dek = los(val); this.contra = [-1, 1].map(() => los(con)); this.bomen = BOMEN.map(() => los(boom, false)); this.kabels = T.map(t => los(t, false)); this.schip = los(schip);
  }
  private zet(o: THREE.Mesh, x: number, h: number, z: number, y = BRUG.hoek, kantel = 0, lang = 1) { o.matrix.compose(plek.set(x, h, z), draai.setFromEuler(hoek.set(kantel, y, 0)), maat.set(1, lang, 1)); o.matrixWorldNeedsUpdate = true; }

  stap(cam: THREE.Vector3, tijd: number, donker: number, g: Gloed, kegel: THREE.Frustum) {
    const { x, y } = BRUG, d = Math.hypot(cam.x - x, cam.z + y), h = HOOG + HEF.h; bol.center.set(x, 24, -y); bol.radius = 46; const zicht = kegel.intersectsSphere(bol);
    this.dek.visible = zicht; for (const o of this.contra) o.visible = zicht; for (const o of this.kabels) o.visible = zicht && d < 420; for (const o of this.bomen) o.visible = zicht && d < 300;
    if (zicht) {
      this.zet(this.dek, x, h, -y); [-1, 1].forEach((e, i) => { const [cx, cy] = vanBrug(e * CONTRA.u, 0); this.zet(this.contra[i], cx, HOOG + CONTRA.h - HEF.h, -cy); });
      this.zet(this.kabels[0], x, h + VAL.vak, -y, BRUG.hoek, 0, SCHIJF - h - VAL.vak); const ch = HOOG + CONTRA.h - HEF.h + CONTRA.hoog; this.zet(this.kabels[1], x, ch, -y, BRUG.hoek, 0, SCHIJF - ch);
      BOMEN.forEach((b, i) => { const [bx, by] = vanBrug(b.u, b.z - 0.2 * b.kant); this.zet(this.bomen[i], bx, HOOG + 0.95, -by, BRUG.hoek + (b.kant > 0 ? 0 : Math.PI), -(1 - HEF.bomen[i]) * 1.42); });
    }
    const p = opGouwe(SCHIP.s, SCHIP.rechts); bol.center.set(p.x, 2, -p.y); bol.radius = 31; this.schip.visible = Math.hypot(cam.x - p.x, cam.z + p.y) < 620 && kegel.intersectsSphere(bol); if (this.schip.visible) this.zet(this.schip, p.x, -1.1 + Math.sin(tijd * 0.7) * 0.03, -p.y, p.hoek);
    if (d > 380) return;
    // de rode lichten knipperen om en om zodra de bel gaat
    const rood = HEF.fase !== 'dicht'; if (rood) for (const b of BOMEN) for (const s of [-1, 1]) { if ((tijd * 1.7 + (s > 0 ? 0.5 : 0)) % 1 > 0.55) continue; const [bx, by] = vanBrug(b.u, b.z - b.kant * 1.05 + s * 0.26); g.zet(bx, HOOG + 2.45, -by, 0.24, 9, 0.5, 0.2, -1); g.zet(bx, HOOG + 2.45, -by, 1.7, 1.5, 0.09, 0.04, 0.5); }
    // seinen voor de scheepvaart: rood, rood met groen als hij in beweging is, groen als je erdoor mag
    const open = HEF.fase === 'open', gaat = HEF.fase === 'op' || HEF.fase === 'sluit'; for (const [u, z] of [[-14.6, 7.45], [12.2, 7.95], [-14.6, -7.45], [14.8, -7.45]]) { const [sx, sy] = vanBrug(u, z), hoogte = HOOG - 1.35; if (!open) g.zet(sx, hoogte, -sy, 0.26, 7, 0.4, 0.16, -1); if (open || gaat) g.zet(sx, hoogte - 0.42, -sy, 0.26, 0.3, 6, 2.4, -1); }
    // de torens staan 's avonds in blauw licht
    if (donker > 0.55) for (const e of [-1, 1]) for (const f of [-1, 1]) for (const u of [TOREN.in + 0.8, TOREN.voet - 1.6]) { const [bx, by] = vanBrug(e * u, f * (TOREN.zij + 0.55)), k = (donker - 0.55) * 2; g.zet(bx, HOOG + 0.8, -by, 2.6, 0.05 * k, 0.16 * k, 1.1 * k, 0.5); }
    if (this.schip.visible) { const c = Math.cos(p.hoek), s = Math.sin(p.hoek), op = (u: number, hh: number, m: number, r: number, gr: number, b: number) => g.zet(p.x + c * u, hh - 1.1, -(p.y + s * u), m, r, gr, b, -1); op(-23.7, 8.05, 0.3, 5, 4.6, 3.8); op(24.8, 4.5, 0.26, 5, 4.6, 3.8); }
  }
}
void BOOM;
