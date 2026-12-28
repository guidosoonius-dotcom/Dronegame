// Een mooie plek om iets van te bekijken: vrij zicht, ruimte om je heen, niet door een boom en liefst met de zon in de rug. Voor de foto's in het album. Zuivere logica, zonder browser.
import { Vector3 } from 'three';
import type { Omgeving } from '../sim/vlucht';

/** Wat je wilt zien: `straal` is hoeveel ervan in beeld moet, `ver` hoe ver je er het liefst vandaan staat en `rand` hoe dicht voor het midden er al iets van in de weg mag staan.
 *  `van`: van welke kant je het ziet, als kompasrichting in graden (0 noord, 90 oost). Zonder `van` is dat recht voor de dichtstbijzijnde gevel, en `null` betekent dat elke kant goed is. */
export interface Doelwit { pos: Vector3; straal: number; ver: number; rand: number; van?: number | null }
export interface Uitkijk { pos: Vector3; cijfer: number }

/** Een pand kijk je aan van over de straat, iets kleins van een paar meter. `herken`: van hoever je dat kleine kunt herkennen. */
export const pandDoel = (pos: Vector3, straal: number, van?: number | null): Doelwit => ({ pos, straal: straal * 1.12, ver: Math.min(110, Math.max(9, straal * 2.1)), rand: straal * 1.15, van });
export const vondstDoel = (pos: Vector3, herken: number, van: number | null = null): Doelwit => ({ pos, straal: Math.max(1.5, herken * 0.085), ver: Math.min(13, Math.max(4.5, herken * 0.24)), rand: 1.6, van });

const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), r = new Vector3(), q = new Vector3(), weg = new Vector3(), zij = new Vector3(), gevel = new Vector3();
/** Hoeveel van het doel je vanaf `p` ziet, van 0 tot 1: het midden telt het zwaarst. */
function zicht(om: Omgeving, p: Vector3, d: Doelwit): number {
  r.copy(d.pos).sub(p); const ver = r.length(); if (ver < 0.5) return 0; zij.set(-r.z, 0, r.x).normalize(); let s = 0;
  for (const [x, y, w] of [[0, 0, 0.5], [-0.55, 0, 0.13], [0.55, 0, 0.13], [0, 0.6, 0.14], [0, -0.35, 0.1]] as const) { q.copy(d.pos).addScaledVector(zij, x * d.straal); q.y += y * d.straal; q.sub(p); const l = q.length(), vrij = om.kijk(p, q.divideScalar(l), l); if (vrij >= Math.max(l * 0.55, l - d.rand)) s += w; else if (w === 0.5) return 0; }
  for (const x of [-1.05, 1.05]) { q.copy(d.pos).addScaledVector(zij, x * d.straal).sub(p); const l = q.length(); if (om.kijk(p, q.divideScalar(l), l) < l * 0.5) s -= 0.16; } // een muur vlak langs de camera vult zo een halve foto
  return s;
}
/** Of er een boomkruin tussen zit. `bomen`: oost, -noord en straal per boom. */
function blad(p: Vector3, d: Doelwit, bomen: Float32Array): number {
  let n = 0; const dx = d.pos.x - p.x, dz = d.pos.z - p.z, l2 = dx * dx + dz * dz || 1; for (let i = 0; i < bomen.length; i += 3) { const s = ((bomen[i] - p.x) * dx + (bomen[i + 1] - p.z) * dz) / l2, b = bomen[i + 2]; if (s < -0.05 || s > 0.94 || Math.hypot(p.x + dx * s - bomen[i], p.z + dz * s - bomen[i + 1]) > b) continue; const y = p.y + (d.pos.y - p.y) * s; if (y > 2.6 && y < 4 + b * 2.4) n++; } return n;
}

/** De beste plek om `d` te zien. Eerst langs de vliegroutes (`lijnen`), want zo ken je het, en anders ergens eromheen. `zon`: de richting naar de zon. */
export function uitkijk(om: Omgeving, d: Doelwit, lijnen: readonly Vector3[], zon: Vector3, bomen: Float32Array): Uitkijk | null {
  const rij: Vector3[] = []; for (const p of lijnen) { const v = p.distanceTo(d.pos); if (v > d.ver * 0.55 && v < d.ver * 1.7) rij.push(p); }
  const langs = rij.length; for (const m of [1, 0.75, 1.35]) for (let i = 0; i < 20; i++) for (const h of [0.02, 0.24, 0.5]) { const a = (i / 20) * Math.PI * 2, plat = Math.sqrt(1 - h * h) * d.ver * m, p = new Vector3(d.pos.x + Math.cos(a) * plat, d.pos.y + h * d.ver * m, d.pos.z + Math.sin(a) * plat); p.y = Math.max(p.y, 1.6 + (om.grond?.(p) ?? 0)); rij.push(p); }
  const los = om.afstand(d.pos, gevel); if (typeof d.van === 'number') gevel.set(Math.sin(d.van * Math.PI / 180), 0, -Math.cos(d.van * Math.PI / 180)); else if (d.van === null || los < 0.05 || los > 4.5 || Math.hypot(gevel.x, gevel.z) < 0.8) gevel.set(0, 0, 0); else gevel.setY(0).normalize(); // het doel ligt een stukje voor de gevel: weg van de muur is dus de kant waar je hem recht van voren ziet
  let beste: Uitkijk | null = null; const zz = Math.hypot(zon.x, zon.z) || 1, grof = rij.map((p, i) => {
    const v = p.distanceTo(d.pos), kant = ((p.x - d.pos.x) * zon.x + (p.z - d.pos.z) * zon.z) / (Math.hypot(p.x - d.pos.x, p.z - d.pos.z) * zz || 1), steil = Math.abs(p.y - d.pos.y) / v, voor = (p.x - d.pos.x) * gevel.x + (p.z - d.pos.z) * gevel.z, schuin = gevel.x || gevel.z ? Math.max(0, 0.86 - voor / (Math.hypot(p.x - d.pos.x, p.z - d.pos.z) || 1)) : 0; return { p, c: (i < langs ? 0.22 : 0) - Math.abs(Math.log(v / d.ver)) * 0.5 + kant * 0.24 - Math.max(0, steil - 0.3) * 0.9 - schuin * 0.75 };
  }).sort((a, b) => b.c - a.c);
  for (const { p, c } of grof) { if (beste && c + 1.05 <= beste.cijfer) break; const ruim = om.afstand(p, weg); if (ruim < 0.7) continue; const z = zicht(om, p, d); if (!z) continue; const cijfer = c + z + Math.min(ruim, 2) * 0.025 - blad(p, d, bomen) * 0.35; if (!beste || cijfer > beste.cijfer) beste = { pos: p.clone(), cijfer }; }
  return beste;
}
/** De beeldhoek in de breedte waarbij het doel een foto met deze verhouding vult, op een scherm dat zelf `scherm` breed is per hoogte. */
export function beeldhoek(d: Doelwit, ver: number, foto: number, scherm: number): number { const deel = Math.min(1, scherm / foto), v = Math.min(1.15, Math.max(0.18, d.straal / Math.max(ver, 0.5))) / deel; return klem((Math.atan(v * Math.max(scherm, 1.15)) * 360) / Math.PI, 18, 100); }
