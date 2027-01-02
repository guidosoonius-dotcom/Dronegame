// Hoe de mensen van vroeger bewegen: heen en weer lopen, omkeren, en opkijken als er een drone langskomt. Wie er is en wat die doet, staat per tijdperk in volk.ts. Zuivere rekenkunde; src/beeld/volk.ts tekent ze.
import { dobbel } from './hout';
import { KLIP as K, type Kijker, type Mens, type Stof } from './mens';
import { WIE as W } from './wie';

export type Punt = readonly [oost: number, noord: number];
/** `naar`: waarheen iemand kijkt (0 is oost, tegen de klok in). `pad`: de lijn waarover iemand heen en weer loopt; `zij`: zoveel meter rechts van die lijn. `groet`: wat hij doet als de drone langskomt, of -1 voor wie doorwerkt. */
export interface Rol { wie: number; klip: number; x: number; y: number; h?: number; naar: number; bij?: number; stof?: Stof; groet?: number; pad?: Punt[]; zij?: number; vaart?: number; vast?: boolean; maat?: number; /** Iemand die meebeweegt met wat er gebeurt: waar hij is, en hoever hij liep. Niets als hij weg is. */ volgt?: (tijd: number) => [x: number, y: number, h: number, naar: number, liep: number] | null }
const PI = Math.PI;

/** Waar iemand is die heen en weer loopt: aan het eind blijft hij even staan en draait hij om. */
interface Weg { p: Float64Array; lang: number; keer: number; tempo: number; begin: number }
const RUST = 4.2;
function weg(q: Rol, begin: number): Weg { // de lijn opzij geschoven: heen rechts, terug aan dezelfde kant
  const l = q.pad!, n = l.length, z = q.zij ?? 0, p = new Float64Array(n * 3); l.forEach((_, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); p[i * 3] = l[i][0] + ((b[1] - a[1]) / d) * z; p[i * 3 + 1] = l[i][1] - ((b[0] - a[0]) / d) * z; if (i) p[i * 3 + 2] = p[i * 3 - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2]); });
  const lang = p[n * 3 - 1], tempo = q.vaart ?? 1.1; return { p, lang, tempo, keer: 2 * (lang / tempo + RUST), begin };
}
function opWeg({ p }: Weg, s: number): [x: number, y: number, hoek: number] { let i = 3; while (i < p.length - 3 && p[i + 2] < s) i += 3; const a = p[i - 1], t = Math.min(1, Math.max(0, (s - a) / (p[i + 2] - a || 1))), dx = p[i] - p[i - 3], dy = p[i + 1] - p[i - 2]; return [p[i - 3] + dx * t, p[i - 2] + dy * t, Math.atan2(dy, dx)]; }

interface Inwoner { m: Mens; q: Rol; weg?: Weg; begin: number; schuw: number; w: number; groet: number; van: number; zag: boolean }
const kort = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Zo ver weg merken mensen de drone op. Niemand weet wat hij ziet. */
export const SCHRIK = { ver: 19, hoog: 15 };

export class Gangers {
  readonly mensen: Mens[] = [];
  /** Alle bewegingen die iemand kan maken: zijn werk en zijn schrik. */
  readonly paren: [wie: number, klip: number][] = [];
  private readonly wie: Inwoner[]; private laatst = 0;
  /** `schrik`: de twee dingen die iemand zonder werk doet als de drone langskomt, en hoe vaak het eerste. */
  constructor(rollen: readonly Rol[], schrik: readonly [een: number, ander: number, vaak: number]) {
    const r = dobbel(77); this.wie = rollen.map((q, i) => {
      const bezig = q.bij !== undefined || q.pad, groet = q.groet ?? (bezig ? -1 : r() < schrik[2] ? schrik[0] : schrik[1]), klip2 = groet >= 0 ? groet : q.pad ? (q.bij === undefined ? K.kijk : q.klip) : q.klip, begin = r() * 60;
      const m: Mens = { wie: q.wie, stof: q.stof ?? null, maat: ((q.wie === W.vrouw || q.wie === W.boerin ? 0.94 : 0.98) + 0.06 * r()) * (q.maat ?? 1), x: q.x, h: q.h ?? 0, z: -q.y, w: q.naar + PI / 2, klip: q.klip, klok: begin, klip2, klok2: 0, mix: 0, trap: -1, lak: 0, bij: q.bij, zweeft: q.vast };
      this.mensen.push(m); this.paren.push([q.wie, q.klip], [q.wie, klip2]); return { m, q: { ...q, groet }, weg: q.pad ? weg(q, begin + i * 7) : undefined, begin, schuw: r(), w: m.w, groet: 0, van: -9, zag: false };
    }); this.stap(0, { x: 1e4, y: 0, z: 1e4 });
  }

  /** Iets wat verderop gebeurt en waar iemand naar kijkt: in welke richting. Elk tijdperk vult dit zelf in. */
  protected trekt(_m: Mens, _tijd: number): [dx: number, dz: number] | null { return null; }

  stap(tijd: number, oog: Kijker) {
    let dt = tijd - this.laatst; this.laatst = tijd; const sprong = dt < -0.05 || dt > 1; if (sprong) dt = 1;
    for (const b of this.wie) {
      const { m, q, weg: l } = b;
      if (q.volgt) { const p = q.volgt(tijd); if (!p) { m.h = -80; continue; } m.x = p[0]; m.z = -p[1]; m.h = p[2]; m.w = p[3] + PI / 2; m.klok = q.vast ? tijd + b.begin : p[4] + b.begin; continue; }
      if (l) { const heen = l.lang / l.tempo, t = (((tijd + l.begin) % l.keer) + l.keer) % l.keer, half = t >= l.keer / 2, u = half ? t - l.keer / 2 : t, s = Math.min(1, u / heen) * l.lang, [x, y, a] = opWeg(l, half ? l.lang - s : s), kijkt = a + (half ? PI : 0), draai = u > heen ? klem((u - heen - 0.6) / (RUST - 1.2), 0, 1) : 0;
        m.x = x; m.z = -y; const doel = kijkt + draai * draai * (3 - 2 * draai) * PI + PI / 2; m.w = u > heen || sprong ? doel : m.w + kort(doel - m.w) * Math.min(1, dt * 5); m.klok = s; m.klok2 = tijd + b.begin; m.mix = q.bij !== undefined ? 0 : klem(Math.min((u - heen) / 0.4, (l.keer / 2 - u) / 0.4), 0, 1); continue; }
      m.klok = (tijd + b.begin) * (q.klip === K.tred ? 0.95 : 1); if (q.groet === undefined || q.groet < 0) continue;
      const af = Math.hypot(oog.x - m.x, oog.z - m.z); let dx = oog.x - m.x, dz = oog.z - m.z, ziet = af < SCHRIK.ver * (0.6 + 0.4 * b.schuw) && Math.abs(oog.y - m.h) < SCHRIK.hoog;
      if (!(ziet && af < 9)) { const p = this.trekt(m, tijd); if (p) { [dx, dz] = p; ziet = true; } }
      if (ziet && !b.zag && b.groet < 0.02) b.van = tijd + 0.5 * b.schuw; b.zag = ziet; // de een merkt het eerder dan de ander
      const aan = tijd >= b.van && (ziet || (tijd - b.van < 5.2 && b.groet > 0)); if (sprong) b.groet = ziet ? 1 : 0; else b.groet = klem(b.groet + dt * (aan ? 2.2 : -1.1), 0, 1); if (sprong) b.van = tijd - 2;
      const g = b.groet * b.groet * (3 - 2 * b.groet); m.mix = g; m.klok2 = Math.max(0, tijd - b.van); const heen = klem(kort(Math.atan2(dx, dz) - b.w), -2.4, 2.4) * g; m.w += kort(b.w + heen - m.w) * (sprong ? 1 : Math.min(1, dt * 4));
    }
  }
}
