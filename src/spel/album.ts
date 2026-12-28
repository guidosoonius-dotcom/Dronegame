// Het album: van elke gehaalde opdracht het stukje van je vlucht waarin het gebeurde. Zuivere logica, zonder browser.
// Foto's bewaren we niet. De stad staat er toch al, dus het spel maakt ze opnieuw uit de vlucht: dat kost per opdracht een paar kilobyte, en een foto is ook meteen een film.
import { Vector3 } from 'three';
import type { Baan } from '../baan';
import type { Stijl } from '../beeld/sfeer';
import { nieuweActies } from '../invoer/acties';
import { nieuweToestand, type Omgeving } from '../sim/vlucht';
import { tuning } from '../tuning';
import { Opname, type Houding } from './opname';
import type { Opdracht } from './opdrachten';
import { Take, type Moment } from './take';
import { filmDuur } from './wenken';

/** Een stukje vlucht: `p` is waar het begint (plek en neus), `d` de rest ten opzichte daarvan, en `op` wanneer het moment er is. `wie`: het pand dat je toen filmde. */
export interface Stuk { p: [number, number, number, number]; d: string; duur: number; op: number; wie?: string }
/** `avond`: hoe laat het was, `punten`: van de take waar het uit komt, `nr`: hoger is later. */
export interface Filmpje { stijl: Stijl; avond: number; punten: number; nr: number; stukken: Stuk[] }
/** `gezocht`: van welke routes de oude beste take al is doorzocht. `voor`: kleine foto's van de laatste takes, voor op het startscherm. */
export interface Album { films: Record<string, Filmpje>; gezocht: string[]; voor: { id: string; foto: string }[] }

const HZ = 15, VAK = 6, VOOR = 0.5, NA = 0.9, CM = 100, HOEK = 2000;
export const leegAlbum = (): Album => ({ films: {}, gezocht: [], voor: [] });
export const sleutel = (baan: string, nummer: number) => `${baan}.${nummer}`;

const naarTekst = (a: Int16Array) => { const b = new Uint8Array(a.buffer); let s = ''; for (const v of b) s += String.fromCharCode(v); return btoa(s); };
const uitTekst = (s: string) => new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);

/** Knipt een stuk uit een opname, op de centimeter en vijftien keer per seconde. */
export function pakStuk(o: Opname, van: number, tot: number, op: number, wie?: string): Stuk {
  const duur = tot - van, n = Math.ceil(duur * HZ) + 1, a = new Int16Array(n * VAK), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }, rond = (v: number, m: number) => Math.max(-32767, Math.min(32767, Math.round(v * m))); o.op(van, h);
  const p: Stuk['p'] = [h.pos.x, h.pos.y, h.pos.z, h.yaw].map(v => Math.round(v * 1000) / 1000) as Stuk['p'];
  for (let i = 0; i < n; i++) { o.op(Math.min(tot, van + i / HZ), h); a.set([rond(h.pos.x - p[0], CM), rond(h.pos.y - p[1], CM), rond(h.pos.z - p[2], CM), rond(h.yaw - p[3], HOEK), rond(h.rol, HOEK), rond(h.klim, HOEK)], i * VAK); }
  return { p, d: naarTekst(a), duur: Math.round(duur * 1000) / 1000, op: Math.round((op - van) * 1000) / 1000, ...(wie ? { wie } : {}) };
}
export function opStuk(s: Stuk): Opname {
  const o = new Opname(), a = uitTekst(s.d), n = Math.floor(a.length / VAK);
  for (let i = 0; i < n; i++) { const [x, y, z, w, r, k] = a.subarray(i * VAK, i * VAK + VAK); o.d.push(s.p[0] + x / CM, s.p[1] + y / CM, s.p[2] + z / CM, s.p[3] + w / HOEK, r / HOEK, k / HOEK, Math.min(s.duur, i / HZ), 0); }
  return o;
}

/** Wat er van opdracht `nummer` in het album komt: bij iconen elk pand apart, anders het moment waarop hij gehaald was. */
export function maakFilmpje(lijn: Opname, momenten: Moment[], b: Baan, nummer: number, stijl: Stijl, punten: number): Omit<Filmpje, 'nr'> | null {
  const o: Opdracht = b.opdrachten[nummer], d = o.doel, klaar = momenten.find(m => m.soort === 'opdracht' && m.naam === o.soort); if (!klaar || lijn.duur < 1) return null;
  const wanneer = d.wat === 'iconen' ? momenten.filter(m => m.soort === 'kader' && d.namen.includes(m.naam)).map(m => ({ op: m.tijd, wie: m.naam as string | undefined })) : [{ op: klaar.tijd, wie: undefined }]; if (!wanneer.length) return null;
  return { stijl, avond: Math.round((0.08 + 0.92 * Math.min(1, klaar.tijd / (b.accu ?? tuning.take.duur))) * 1000) / 1000, punten: Math.round(punten), stukken: wanneer.map(w => pakStuk(lijn, Math.max(0, w.op - filmDuur(o) - VOOR), Math.min(lijn.duur, w.op + NA), Math.min(w.op, lijn.duur), w.wie)) };
}

const laatste = (a: Album) => Object.values(a.films).reduce((m, f) => Math.max(m, f.nr), 0);
/** Zet de gehaalde opdrachten van een take in het album. Een nieuwe take vervangt een oude als hij minstens zoveel punten had. Geeft de sleutels terug die nieuw zijn. */
export function plak(a: Album, b: Baan, lijn: Opname, momenten: Moment[], stijl: Stijl, punten: number, gehaald?: boolean[]): string[] {
  const nieuw: string[] = [], nr = laatste(a) + 1; b.opdrachten.forEach((_, i) => { if (gehaald && !gehaald[i]) return; const k = sleutel(b.id, i), f = maakFilmpje(lijn, momenten, b, i, stijl, punten), oud = a.films[k]; if (f && (!oud || f.punten >= oud.punten)) { a.films[k] = { ...f, nr }; nieuw.push(k); } }); return nieuw;
}

/** Vliegt een bewaarde take nog eens na en let op wat er onderweg gehaald werd, voor opdrachten van voor het album. Doet het werk in kleine happen, dan merkt niemand er iets van. */
export function* vliegNa(o: Opname, b: Baan, om: Omgeving, bomen: Float32Array): Generator<undefined, Moment[]> {
  const take = new Take(om, bomen, b.opdrachten, 1e6), t = nieuweToestand(), a = nieuweActies(6), dt = 1 / tuning.ritme.hz, voor = new Vector3(), weg = new Vector3(); o.op(0, t); voor.copy(t.pos);
  for (let i = 0, n = Math.floor(o.duur / dt); i < n; i++) {
    o.op(i * dt, t); t.vel.copy(t.pos).sub(voor).divideScalar(dt); voor.copy(t.pos); if (i % 8 === 0) t.dichtst = om.afstand(t.pos, weg); take.stap(t, a, dt, 99); if (i % 48 === 47) yield;
  }
  return take.s.momenten;
}

/** Leest een album uit de opslag. Wat er vreemd uitziet valt eruit. */
export function leesAlbum(tekst: string | null): Album {
  const uit = leegAlbum(); try {
    const a = JSON.parse(tekst ?? '{}') as Partial<Album>, getal = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    for (const [k, f] of Object.entries(a.films ?? {})) if (f && (f.stijl === 'goud' || f.stijl === 'pijpaarde') && getal(f.avond) && getal(f.punten) && getal(f.nr) && Array.isArray(f.stukken) && f.stukken.length && f.stukken.every(s => Array.isArray(s.p) && s.p.length === 4 && s.p.every(getal) && typeof s.d === 'string' && s.d.length > 60 && getal(s.duur) && getal(s.op))) uit.films[k] = f;
    if (Array.isArray(a.gezocht)) uit.gezocht = a.gezocht.filter(x => typeof x === 'string'); if (Array.isArray(a.voor)) uit.voor = a.voor.filter(x => typeof x?.id === 'string' && typeof x.foto === 'string' && x.foto.startsWith('data:image/')).slice(0, 3);
  } catch { /* onleesbaar: dan beginnen we een nieuw album */ } return uit;
}
