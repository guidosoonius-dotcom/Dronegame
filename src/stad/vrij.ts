// Zoekt uit welke muren aan een straat, een steeg of tegen de buren aan staan. Stukjes muur in (bijna) hetzelfde vlak horen bij elkaar,
// zodat een gevel één raamindeling krijgt. Alleen echte buurmuren blijven kaal.
import type { Gevel } from './gevels';
import straten from './data/straten.json';

/** Wat er bij de breedte in de geometrie komt; de shader leest daaruit hoeveel ramen er passen. */
export const MUUR = { gevel: 0, dicht: 1000, steeg: 2000, blind: 3000 } as const;
/** Hoeveel verdiepingen een muur heeft. Staat het aantal vast, dan zit het in de honderdtallen van de goothoogte; de shader leest het net zo. */
export const lagen = (goot: number) => Math.floor(goot / 100) || Math.max(1, Math.floor(goot / 3.05 + 0.5));
export interface Muurstuk { nr: number; huis: boolean; nx: number; nz: number; tx: number; tz: number; x: number; z: number; min: number; max: number; laag: number; hoog: number; rand: [number, number][]; vlak: number[]; soort: number; straat: boolean; ruim: number; goot?: number }
type P3 = [number, number, number];

export class Muren {
  private readonly per = new Map<number, Muurstuk[]>();
  readonly alle: Muurstuk[] = [];

  /** Voegt een vlak toe en geeft het muurstuk waar het bij hoort. */
  bij(nr: number, huis: boolean, nx: number, nz: number, p: P3[], los = false): Muurstuk {
    const h = Math.hypot(nx, nz) || 1; nx /= h; nz /= h; const rij = this.per.get(nr) ?? this.per.set(nr, []).get(nr)!;
    let m = los ? undefined : rij.find(m => m.nx * nx + m.nz * nz > 0.994 && p.every(q => Math.abs((q[0] - m.x) * m.nx + (q[2] - m.z) * m.nz) < 0.5));
    if (!m) { m = { nr, huis, nx, nz, tx: -nz, tz: nx, x: p[0][0], z: p[0][2], min: Infinity, max: -Infinity, laag: 99, hoog: 0, rand: [], vlak: [], soort: MUUR.gevel, straat: false, ruim: 0 }; rij.push(m); this.alle.push(m); }
    m.vlak.push(m.rand.length); for (const [x, y, z] of p) { const u = x * m.tx + z * m.tz; m.min = Math.min(m.min, u); m.max = Math.max(m.max, u); m.laag = Math.min(m.laag, y); m.hoog = Math.max(m.hoog, y); m.rand.push([u, y]); }
    return m;
  }

  /** Kijkt vanaf elke huismuur hoe ver het tot de overkant is. */
  beoordeel(isStraat: (nr: number, nx: number, nz: number, plek: number) => boolean) {
    const C = 8, vak = new Map<string, [number, number, number, number][]>(), op = (m: Muurstuk, u: number): [number, number] => { const d = m.x * m.nx + m.z * m.nz; return [m.tx * u + m.nx * d, m.tz * u + m.nz * d]; };
    for (const m of this.alle) { if (m.laag > 1 || m.max - m.min < 0.2) continue; const a = op(m, m.min), b = op(m, m.max), s: [number, number, number, number] = [...a, ...b], n = Math.ceil((m.max - m.min) / 3), gez = new Set<string>(); for (let i = 0; i <= n; i++) { const k = `${Math.floor((a[0] + ((b[0] - a[0]) * i) / n) / C)},${Math.floor((a[1] + ((b[1] - a[1]) * i) / n) / C)}`; if (!gez.has(k)) { gez.add(k); (vak.get(k) ?? vak.set(k, []).get(k)!).push(s); } } }
    const ver = (x: number, z: number, nx: number, nz: number) => { let d = 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [ax, az, bx, bz] of vak.get(`${Math.floor(x / C) + i},${Math.floor(z / C) + j}`) ?? []) { const ex = bx - ax, ez = bz - az, det = nx * ez - nz * ex; if (Math.abs(det) < 1e-6) continue; const qx = ax - x, qz = az - z, t = (qx * ez - qz * ex) / det, s = (qx * nz - qz * nx) / det; if (t > 0 && s > -0.01 && s < 1.01) d = Math.min(d, t); } return d; };
    for (const m of this.alle) {
      if (!m.huis) continue; const w = m.max - m.min, zicht = [0.12, 0.3, 0.5, 0.7, 0.88].map(f => { const [x, z] = op(m, m.min + w * f); return ver(x + m.nx * 0.55, z + m.nz * 0.55, m.nx, m.nz) + 0.55; }).sort((a, b) => a - b), ruim = (m.ruim = zicht[1]), [mx, mz] = op(m, (m.min + m.max) / 2);
      m.straat = m.laag < 1 && ruim > 2.4 && aanStraat(mx, -mz, m.nx, -m.nz, ruim); const vast = isStraat(m.nr, m.nx, m.nz, m.x * m.nx + m.z * m.nz);
      m.soort = vast || (m.laag < 1 && ruim > 3) ? MUUR.gevel : m.laag < 1 && ruim > 1.1 ? MUUR.steeg : MUUR.dicht;
    }
  }

  /** De goothoogte van één muur. De kaart geeft er één per pand: het midden van al zijn dakranden. Een rechte muur die daar een verdieping of meer bovenuit steekt, bleef van boven kaal en krijgt daarom zijn eigen hoogte. */
  rechtop(m: Muurstuk, goot: number): number {
    const w = m.max - m.min, N = 16; if (w < 2.6 || m.hoog < goot + 2.2) return goot; let recht = 0, boven = 0;
    for (let i = 0; i < N; i++) {
      const u = m.min + (w * (i + 0.5)) / N; let top = 0;
      m.vlak.forEach((a, j) => { const b = m.vlak[j + 1] ?? m.rand.length; for (let k = a; k < b; k++) { const [u0, y0] = m.rand[k], [u1, y1] = m.rand[k + 1 < b ? k + 1 : a]; if (u0 <= u !== u1 <= u) top = Math.max(top, y0 + ((y1 - y0) * (u - u0)) / (u1 - u0)); } });
      if (top > goot + 0.4) boven++; if (top > m.hoog - 0.6) recht++;
    }
    return (recht * w) / N >= 2.4 && recht >= boven * 0.75 ? m.hoog : goot;
  }

  /** Straatgevels die de bakstap niet kende, in dezelfde vorm als `leesGevels`. */
  extra(bekend: Gevel[]): Gevel[] {
    const per = new Map<number, Gevel[]>(); for (const g of bekend) (per.get(g.nr) ?? per.set(g.nr, []).get(g.nr)!).push(g);
    const uit: Gevel[] = [];
    for (const m of this.alle) {
      const w = m.max - m.min; if (!m.huis || !m.straat || w < 2.6 || m.hoog < 3) continue; const d = m.x * m.nx + m.z * m.nz, x = m.tx * m.max + m.nx * d, y = -(m.tz * m.max + m.nz * d);
      if ((per.get(m.nr) ?? []).some(g => g.ty * m.nx - g.tx * -m.nz > 0.94 && Math.abs((g.x - x) * m.nx + (g.y - y) * -m.nz) < 0.9)) continue;
      const top = (van: number, tot: number) => m.rand.reduce((h, [u, y]) => (u >= van && u <= tot ? Math.max(h, y) : h), 0), links = top(m.max - 0.5, m.max), rechts = top(m.min, m.min + 0.5); if (Math.min(links, rechts) < 2.4) continue;
      uit.push({ x, y, tx: -m.tx, ty: m.tz, w, links, rechts, piek: m.hoog, plek: 0.5, achter: [0, 0], nr: m.nr, straat: true, punt: false, recht: m.hoog - Math.min(links, rechts) < 0.5 });
    }
    return uit;
  }

  /** Het muurstuk achter een gevel, gerekend vanaf het begin van die gevel: de shader verdeelt daar de ramen over, dus wat eronder of erboven hangt moet dat ook doen. */
  raster(g: Gevel): { van: number; breed: number; goot?: number } {
    for (const m of this.per.get(g.nr) ?? []) { const u = g.x * m.tx - g.y * m.tz; if (g.ty * m.nx + g.tx * m.nz > 0.94 && Math.abs((g.x - m.x) * m.nx + (-g.y - m.z) * m.nz) < 0.9 && u - m.max < 0.4 && u - g.w - m.min > -0.4) return { van: u - m.max, breed: m.max - m.min, goot: m.goot }; }
    return { van: 0, breed: g.w };
  }

  /** Een paar vrije zijmuren blijven blind: daar komt een geschilderde reclame op. */
  blind(mag: (nr: number) => boolean): Gevel[] {
    const uit: Gevel[] = [];
    for (const m of this.alle) {
      const w = m.max - m.min; if (!m.huis || m.straat || m.soort !== MUUR.gevel || m.ruim < 6.5 || m.laag > 1 || w < 5.4 || w > 15 || m.hoog < 6.4 || !mag(m.nr)) continue; const d = m.x * m.nx + m.z * m.nz, x = m.tx * m.max + m.nx * d, y = -(m.tz * m.max + m.nz * d); if (uit.some(g => Math.hypot(g.x - x, g.y - y) < 45)) continue;
      const top = (van: number, tot: number) => m.rand.reduce((h, [u, v]) => (u >= van && u <= tot ? Math.max(h, v) : h), 0), links = top(m.max - 0.5, m.max), rechts = top(m.min, m.min + 0.5); if (Math.min(links, rechts) < 5) continue;
      m.soort = MUUR.blind; uit.push({ x, y, tx: -m.tx, ty: m.tz, w, links, rechts, piek: m.hoog, plek: 0.5, achter: [0, 0], nr: m.nr, straat: false, punt: false, recht: false });
    }
    return uit;
  }
}

const LIJN = Object.values(straten as Record<string, number[][]>).flat().flatMap(l => Array.from({ length: l.length / 2 - 1 }, (_, i) => [l[i * 2] / 10, l[i * 2 + 1] / 10, l[i * 2 + 2] / 10, l[i * 2 + 3] / 10]));
/** Loopt er vóór deze muur een straat? x en y op de kaart, n is de richting naar buiten. */
function aanStraat(x: number, y: number, nx: number, ny: number, ruim: number) {
  const bereik = Math.min(10, ruim + 1.5); for (const [ax, ay, bx, by] of LIJN) { if (Math.min(ax, bx) - x > bereik || x - Math.max(ax, bx) > bereik || Math.min(ay, by) - y > bereik || y - Math.max(ay, by) > bereik) continue; const ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), qx = ax + ex * t - x, qy = ay + ey * t - y, d = Math.hypot(qx, qy); if (d < bereik && qx * nx + qy * ny > d * 0.45) return true; }
  return false;
}
