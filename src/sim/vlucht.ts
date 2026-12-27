// De vlucht zelf: vaste stappen, geen browser, geen toeval. Zelfde invoer geeft op elk toestel dezelfde vlucht.
import { Vector3 } from 'three';
import type { Acties } from '../invoer/acties';
import { tuning } from '../tuning';

export interface Omgeving {
  /** Afstand tot het dichtstbijzijnde oppervlak; `uit` krijgt de richting daarvandaan. */
  afstand(p: Vector3, uit: Vector3): number;
  /** Vrije lengte in een richting, hooguit `max`. */
  kijk(p: Vector3, richting: Vector3, max: number): number;
  /** Hoe hard je op een plek gaat, als deel van gewoon. Weglaten is overal even hard. */
  tempo?(p: Vector3): number;
  /** Hoe hoog de grond onder deze plek ligt. Weglaten is overal nul. */
  grond?(p: Vector3): number;
}

export interface Toestand {
  pos: Vector3;
  vel: Vector3;
  yaw: number;
  rol: number;
  bocht: number;
  klim: number;
  hulp: number;
  afrem: number;
  stap: number;
  dichtst: number; // afstand tot het dichtstbijzijnde oppervlak
  kant: number; // -1 oppervlak links, 1 rechts
}

const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const OP = new Vector3(0, 1, 0);
const neus = new Vector3(), weg = new Vector3(), hulp = new Vector3();

export const vooruit = (yaw: number, uit: Vector3) => uit.set(-Math.sin(yaw), 0, -Math.cos(yaw));

export const nieuweToestand = (): Toestand => ({
  pos: new Vector3(), vel: new Vector3(), yaw: 0, rol: 0, bocht: 0, klim: 0, hulp: 0, afrem: 1, stap: 0, dichtst: 99, kant: 0,
});

export function zetNeer(t: Toestand, pos: Vector3, yaw: number, vaart = 0) {
  t.pos.copy(pos);
  vooruit(yaw, t.vel).multiplyScalar(vaart);
  Object.assign(t, { yaw, rol: 0, bocht: 0, klim: 0, hulp: 0, afrem: 1, stap: 0, dichtst: 99, kant: 0 });
}

/** De drone hangt stil, maar helt al wel mee. Zo zie je voor de start dat het toestel de drone is. */
export function zweef(t: Toestand, a: Acties, dt: number) {
  volgInvoer(t, a, dt);
  t.vel.set(0, 0, 0);
}

function volgInvoer(t: Toestand, a: Acties, dt: number) {
  const k = 1 - Math.exp(-a.vlot * dt), bocht = klem(a.bocht, -1, 1);
  t.bocht += (bocht - t.bocht) * k;
  t.klim += (klem(a.hoogte, -1, 1) - t.klim) * k;
  t.rol += ((a.rol ?? bocht * tuning.camera.rol) - t.rol) * k;
}

/** Eén vaste stap. Geeft `true` terug bij een crash. */
export function stap(t: Toestand, a: Acties, om: Omgeving, dt: number): boolean {
  const V = tuning.vlucht, H = tuning.toerist;
  volgInvoer(t, a, dt);
  vooruit(t.yaw, neus);

  // Toerist: schuin vooruit kijken, wegsturen van muren en afremmen voor een gevel. Dertig keer per seconde is genoeg.
  if ((t.stap++ & 3) === 0) {
    const links = om.kijk(t.pos, hulp.copy(neus).applyAxisAngle(OP, H.kijkHoek), H.kijk);
    const rechts = om.kijk(t.pos, hulp.copy(neus).applyAxisAngle(OP, -H.kijkHoek), H.kijk);
    const voor = om.kijk(t.pos, neus, H.remAfstand);
    t.hulp = klem((rechts - links) / H.kijk, -1, 1) * (1 - 0.6 * Math.abs(t.bocht));
    t.afrem = H.remMin + (1 - H.remMin) * (voor / H.remAfstand);
  }

  const tempo = om.tempo?.(t.pos) ?? 1, snel = (V.kruis + klem(a.gas, 0, 1) * (V.top - V.kruis) * (1 - klem(a.rem, 0, 1)) - klem(a.rem, 0, 1) * (V.kruis - V.traag)) * t.afrem * tempo;
  t.yaw -= (t.bocht * V.draai * (1 + a.rem * V.remBocht) + t.hulp * H.stuur) * dt;
  vooruit(t.yaw, neus);
  hulp.copy(neus).multiplyScalar(snel).setY(t.klim * V.klim * tempo);
  t.vel.lerp(hulp, 1 - Math.exp(-V.grip * dt));

  // Muren: eerst een zachte duw, dan schampen, en pas bij een klap recht erop een crash.
  const d = om.afstand(t.pos, weg), erin = t.vel.dot(weg);
  if (d < H.duw && erin < 0) t.vel.addScaledVector(weg, -erin * (1 - d / H.duw) * Math.min(1, H.duwKracht * dt));
  let klap = false;
  if (d < V.straal) {
    const nu = t.vel.dot(weg);
    if (nu < -V.botsing * t.vel.length()) klap = true;
    else { t.pos.addScaledVector(weg, V.straal - d); if (nu < 0) t.vel.addScaledVector(weg, -nu * 1.1); }
  }
  t.pos.addScaledVector(t.vel, dt);

  const vloer = V.vloer + (om.grond?.(t.pos) ?? 0); if (t.pos.y < vloer) { t.pos.y = vloer; t.vel.y = Math.max(0, t.vel.y); }
  if (t.pos.y > V.plafond) { t.pos.y = V.plafond; t.vel.y = Math.min(0, t.vel.y); }
  const ver = Math.hypot(t.pos.x, t.pos.z);
  if (ver > V.bereik) { // aan de rand van het speelveld draait de drone vanzelf terug
    const over = (ver - V.bereik) * dt * 2;
    t.vel.x -= (t.pos.x / ver) * over; t.vel.z -= (t.pos.z / ver) * over;
    t.yaw += Math.sin(Math.atan2(t.pos.x, t.pos.z) - t.yaw) * dt * 1.6;
  }

  t.dichtst = d;
  t.kant = -(weg.x * Math.cos(t.yaw) - weg.z * Math.sin(t.yaw));
  return klap;
}
