// Hulp voor de tests van het album: een vlucht precies over een route, en of alles in een stad ergens vandaan goed te zien is.
import { Vector3 } from 'three';
import { expect } from 'vitest';
import { nieuweActies } from '../src/invoer/acties';
import { BANEN, type Baan } from '../src/route';
import { nieuweToestand, type Omgeving } from '../src/sim/vlucht';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { LANDMARKS } from '../src/spel/panden';
import { Take } from '../src/spel/take';
import { pandDoel, uitkijk, vondstDoel } from '../src/spel/uitkijk';
import { MAKERS, VONDSTEN } from '../src/spel/vondsten';

export const niets = new Float32Array();
/** Vliegt met een vaste snelheid een ronde over de route. */
export function rondje(om: Omgeving, b: Baan, snel = 11): Take {
  const DT = 1 / 120, g = rondeLijn(hangLichtjes(om, b), b), T = new Take(om, niets, b.opdrachten, 1e6), t = nieuweToestand(), a = nieuweActies(6), na = new Vector3(), weg = new Vector3(); t.yaw = b.start.yaw; g.op(0, t.pos);
  for (let i = 1; i * DT * snel < g.lengte - 2; i++) { const s = i * DT * snel, oud = t.pos.clone(); g.op(s, t.pos); t.vel.copy(t.pos).sub(oud).divideScalar(DT); g.op(s + 1.5, na).sub(t.pos); const y = Math.atan2(-na.x, -na.z); t.yaw += Math.atan2(Math.sin(y - t.yaw), Math.cos(y - t.yaw)); if (i % 8 === 0) t.dichtst = om.afstand(t.pos, weg); T.stap(t, a, DT, 99); }
  return T;
}
/** Elk pand en elk verstopt ding heeft een plek waar de camera vrij zicht heeft. Geeft de namen terug van wat er niet te zien is. */
export function verborgen(om: Omgeving): string[] {
  const lijnen = BANEN.flatMap(b => Array.from({ length: 160 }, (_, i) => b.lijn.getPointAt(i / 160))), zon = new Vector3(-0.8, 0.3, 0.5), mis: string[] = [], weg = new Vector3();
  for (const [naam, d] of [...LANDMARKS.map(l => [l.naam, pandDoel(l.pos, l.straal, l.van)] as const), ...[...VONDSTEN, ...MAKERS].map(v => [v.id, vondstDoel(new Vector3(...v.pos), v.straal, v.van)] as const)]) {
    const u = uitkijk(om, d, lijnen, zon, niets); if (!u) { mis.push(naam); continue; } const r = d.pos.clone().sub(u.pos), l = r.length(); expect(om.afstand(u.pos, weg), naam).toBeGreaterThanOrEqual(0.7); expect(u.pos.y, naam).toBeGreaterThan(0.5); expect(om.kijk(u.pos, r.divideScalar(l), l), naam).toBeGreaterThanOrEqual(Math.min(l * 0.55, l - d.rand) - 0.01);
  } return mis;
}
