// Rekenwerk voor de kaart van je vlucht op de uitslag: hoe ver de camera weg moet, en waar de bijschriften passen. Zonder browser.
import { Vector3 } from 'three';
import type { Stand } from '../beeld/beeld';
import type { Opname } from './opname';
import type { Moment } from './take';
import { PLAATS } from '../plaats';
import { getal, heet, zeg } from '../taal';
import { LANDMARKS, vind } from './panden';

export interface Vak { l: number; b: number; r: number; o: number } // links, boven, rechts, onder, in schermpunten
const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Zet een schuine camera zo ver weg dat alle punten in het vak passen, en schuift het beeld tot ze er midden in staan. */
export function kadreer(punten: Vector3[], breed: number, hoog: number, vak: Vak, yaw: number, neus: number, hoek = 1.08, dichtst = 150): Stand {
  const f = breed / 2 / Math.tan(hoek / 2), midden = new Vector3(); for (const a of ['x', 'y', 'z'] as const) midden[a] = (Math.min(...punten.map(p => p[a])) + Math.max(...punten.map(p => p[a]))) / 2;
  const c = Math.cos(neus), voor = new Vector3(-Math.sin(yaw) * c, Math.sin(neus), -Math.cos(yaw) * c), rechts = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), op = new Vector3().crossVectors(rechts, voor);
  const q = punten.map(p => { const v = p.clone().sub(midden); return [v.dot(rechts), v.dot(op), v.dot(voor)]; });
  const maat = (D: number) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, z] of q) { const d = Math.max(1, D + z), sx = (f * x) / d, sy = (-f * y) / d; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } return { x0, x1, y0, y1 }; };
  const past = (D: number) => { const m = maat(D); return m.x1 - m.x0 <= vak.r - vak.l && m.y1 - m.y0 <= vak.o - vak.b; };
  let a = dichtst, b = 900; if (past(a)) b = a; else { while (!past(b) && b < 4000) { a = b; b *= 1.4; } /* een route van drie kilometer vraagt om meer afstand */ for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (past(m)) b = m; else a = m; } }
  const m = maat(b);
  return { pos: midden.clone().addScaledVector(voor, -b), yaw, neus, hoek, schuif: ((vak.l + vak.r) / 2 - breed / 2 - (m.x0 + m.x1) / 2) / breed, hef: -((vak.b + vak.o) / 2 - hoog / 2 - (m.y0 + m.y1) / 2) / hoog };
}

/** Kiest per bijschrift een plek naast zijn punt: binnen het vak, niet over een ander heen of over de knoppen (`vast`), en zo min mogelijk over de lijn. Past het nergens, dan `null`. */
export function plaats(ankers: { x: number; y: number }[], maten: { b: number; h: number }[], vak: Vak, vast: Vak[] = [], lijn: { x: number; y: number }[] = []): ({ x: number; y: number } | null)[] {
  const bezet: Vak[] = [...vast], raakt = (p: Vak, q: Vak, m = 5) => p.l < q.r + m && p.r > q.l - m && p.b < q.o + m && p.o > q.b - m;
  return ankers.map((a, i) => {
    let goed: { p: Vak; over: number } | null = null;
    const { b, h } = maten[i]; if (a.x < vak.l || a.x > vak.r || a.y < vak.b || a.y > vak.o) return null;
    for (const los of [24, 40, 58]) for (const k of [[0.3, -1], [-0.3, -1], [0.3, 1], [-0.3, 1], [1, 0], [-1, 0]].map(([kx, ky]) => ({ x: a.x + (ky ? kx * b - b / 2 + kx * los : kx > 0 ? los : -los - b), y: a.y + (ky < 0 ? -los - h : ky > 0 ? los : -h / 2) }))) {
      const p = { l: klem(k.x, vak.l, Math.max(vak.l, vak.r - b)), b: k.y, r: 0, o: k.y + h }; p.r = p.l + b;
      if (p.r > vak.r + 0.5 || p.b < vak.b || p.o > vak.o || bezet.some(q => raakt(p, q)) || ankers.some(q => raakt(p, { l: q.x, r: q.x, b: q.y, o: q.y }))) continue;
      const over = lijn.reduce((n, q) => n + (raakt(p, { l: q.x, r: q.x, b: q.y, o: q.y }) ? 1 : 0), 0) + (los - 24) / 40; if (!goed || over < goed.over) goed = { p, over };
    }
    if (!goed) return null; bezet.push(goed.p); return { x: goed.p.l, y: goed.p.b };
  });
}

export interface Bijschrift { tekst: string; pos: Vector3; tijd: number }
const RAKEL = zeg('Rakelings', 'A close call');

/** De mooiste momenten van een take, hooguit vijf: het dichtste stuk, twee landmarks, het filmshot en de beste doorgang. */
export function hoogtepunten(lijn: Opname, momenten: Moment[], dichtst: { d: number; tijd: number }): Bijschrift[] {
  const op = (tijd: number) => lijn.op(tijd, { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }).pos, uit: Bijschrift[] = [], beste = (s: Moment['soort'], n: number) => momenten.filter(m => m.soort === s).sort((a, b) => b.punten - a.punten).slice(0, n);
  if (dichtst.d < 1.5) { const pos = op(dichtst.tijd), { toren: K } = PLAATS, T = vind(K.naam).pos, toren = Math.hypot(pos.x - T.x, pos.z - T.z) < K.straal && pos.y > K.hoog; const cm = `${Math.max(1, Math.round(dichtst.d * 100))} cm`; uit.push({ tekst: toren ? `${cm} ${K.langs}` : `${RAKEL}, ${cm}`, pos, tijd: dichtst.tijd }); }
  for (const m of beste('kader', 2)) { const l = LANDMARKS.find(x => x.naam === m.naam); if (l) uit.push({ tekst: `${heet(m.naam)} ${zeg('in kader', 'framed')}, ${getal(m.punten)}`, pos: l.pos.clone(), tijd: m.tijd }); }
  for (const m of momenten) if (m.soort === 'opdracht' && m.naam === 'film') uit.push({ tekst: zeg('Filmshot gehaald', 'Film shot complete'), pos: op(m.tijd), tijd: m.tijd });
  for (const m of beste('doorgang', 1)) uit.push({ tekst: `${heet(m.naam)}, ${getal(m.punten)}`, pos: op(m.tijd), tijd: m.tijd });
  return uit;
}

/** De lijn van een vlucht als losse punten, ongeveer om de anderhalve meter, met de tijd erbij. */
export function punten(lijn: Opname, stap = 1.5): { pos: Vector3; tijd: number }[] {
  const h = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }, uit: { pos: Vector3; tijd: number }[] = [];
  for (let t = 0; t <= lijn.duur; t += 1 / 30) { lijn.op(t, h); if (!uit.length || h.pos.distanceTo(uit.at(-1)!.pos) >= stap) uit.push({ pos: h.pos.clone(), tijd: t }); }
  return uit;
}
