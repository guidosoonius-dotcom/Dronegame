// Het leven in Waddinxveen: de mensen, dieren en boten zoals in Gouda, met daarbij de hefbrug die opengaat als er een drone of een schip aankomt.
import type { Gloed } from '../../beeld/gloed';
import type { Blik } from '../../beeld/keuze';
import { Stadsleven, type Levend, type Podium } from '../../beeld/levend';
import type { Wie } from '../../stad/dieren';
import type { Stad } from '../../stad/uitpakken';
import { HEF, hefStap } from '../stad/hef';
import { BRUG } from '../stad/hefbrug';
import { Hefbeeld } from './hef';

class Waddinxleven extends Stadsleven {
  private readonly hef: Hefbeeld; private vorig = -1; private rommel = 0;
  constructor(p: Podium, s: Stad) { super(p, s.groepen, false); this.hef = new Hefbeeld(p); }
  get gerommel() { return this.rommel; }

  protected erbij(tijd: number, _b: Blik, wie: Wie, g: Gloed) {
    const { p } = this, cam = p.cam.position, donker = p.u.uLampen.value as number, dt = this.vorig < 0 ? 0 : Math.min(0.1, Math.max(0, tijd - this.vorig)); this.vorig = tijd;
    if (dt) hefStap(dt, wie ? { x: wie.x, y: -wie.z, h: wie.y } : null, { x: cam.x, y: -cam.z }); this.hef.stap(cam, tijd, donker, g, this.kegel);
    const ver = Math.hypot(cam.x - BRUG.x, cam.y - 20, cam.z + BRUG.y); this.rommel += ((Math.abs(HEF.snel) / 4) * Math.max(0, 1 - ver / 170) * 0.5 - this.rommel) * Math.min(1, dt * 3);
  }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Waddinxleven(p, s);
