// Wat je op dit moment moet doen, in een paar woorden: de opdracht die het dichtst voor je ligt, en daarvan de stap waar je bent. Zuivere logica, zonder browser.
import type { Toestand } from '../sim/vlucht';
import { heet, zeg } from '../taal';
import { knopTip, langsLijn, merken, type Opdracht, type OpStand, type Steeg } from './opdrachten';

export interface Wenk {
  /** De hoeveelste opdracht, of -1 als ze allemaal gehaald zijn. */
  nummer: number;
  doe: string; wat: string;
  /** Hoe ver je bent, zoals '60 van 150 m'. Leeg als er nog niets te tellen valt; dan staat de afstand er. */
  stand: string;
  /** Meters langs de route tot de plek, of `null` als het overal kan of als je er al bent. */
  ver: number | null;
}

const ZELF = /^(Onder|Achter|Tussen|Under|Behind|Between)\b/; // zo'n naam zegt zelf al waar je langs moet
const door = (s: Steeg): [string, string] => { const n = heet(s.naam); return [ZELF.test(n) ? zeg('Vlieg', 'Fly') : s.hoe === 'onder' ? zeg('Vlieg onder', 'Fly under') : s.hoe === 'over' ? zeg('Vlieg over', 'Fly over') : zeg('Vlieg door', 'Fly through'), n]; };
const van = (a: number, b: number, eenheid: string) => `${Math.min(b, Math.floor(a))} ${zeg('van', 'of')} ${b}${eenheid}`;
const FILM = zeg('Film', 'Film');

/** De stap waar je bent in een open opdracht. `plek`: de naam van het bordje dat aan de beurt is. */
export function stapNu(o: Opdracht, s: OpStand, t: Toestand, plek = ''): { doe: string; wat: string; stand: string } {
  const d = o.doel, h = s.h, { x, y, z } = t.pos, bord = Array.isArray(o.merk) ? undefined : o.merk, uit = (doe: string, wat: string, stand = '') => ({ doe, wat, stand });
  switch (d.wat) {
    case 'iconen': { const n = Math.round(s.deel * d.namen.length); return uit(FILM, heet(plek || d.namen[0]), n ? van(n, d.namen.length, '') : ''); }
    case 'rakel': return uit(zeg('Scheer vlak langs', 'Skim close to'), zeg('gevels en water', 'walls and water'), van(h[0] ?? 0, d.meters, ' m'));
    case 'stegen': { const i = Math.max(0, d.stegen.findIndex(q => q.naam === plek)), n = d.stegen.filter((_, j) => h[j * 2] === 9).length; return uit(...door(d.stegen[i]), n ? van(n, d.stegen.length, '') : ''); }
    case 'onder': return bord ? uit(zeg('Vlieg', 'Fly'), bord) : uit(zeg('Vlieg onder', 'Fly under'), heet(d.plek));
    case 'rondje': return uit(zeg('Vlieg een rondje om', 'Fly a circle around'), heet(d.om), s.deel > 0.04 ? `${Math.round(s.deel * 100)}%` : '');
    case 'onthulling': return s.deel >= 0.5 ? uit(zeg('Kom eruit en film', 'Come out and film'), heet(d.toon)) : uit(...door(d.steeg));
    case 'kraan': return y < d.van || s.deel > 0 ? uit(zeg('Stijg en film', 'Climb and film'), heet(d.toon)) : uit(zeg('Eerst laag, dan stijgen bij', 'Go low first, then climb by'), heet(d.toon));
    case 'duik': return y > d.van || s.deel > 0 ? uit(zeg('Duik en film', 'Dive and film'), heet(d.toon)) : uit(zeg('Eerst hoog, dan duiken naar', 'Go high first, then dive to'), heet(d.toon));
    case 'sprint': { const i = Math.max(0, d.langs.findIndex(l => langsLijn(x, -z, l) < d.breed)), op = langsLijn(x, -z, d.langs[i]) < d.breed; return uit(op && y >= d.hoog ? zeg('Lager, vlak boven', 'Lower, just above') : zeg('Vol gas, laag over', 'Full throttle, low over'), heet(plek || merken(o)[i].naam), h[0] ? van(h[0], d.meters, ' m') : ''); }
    case 'volg': { const op = langsLijn(x, -z, d.langs) < d.breed; return uit(op && y >= d.hoog ? zeg('Lager, en houd in beeld', 'Lower, and keep in shot') : zeg('Blijf laag, houd in beeld', 'Stay low, keep in shot'), heet(d.toon), h[0] ? van(h[0], d.meters, ' m') : ''); }
    case 'zweef': return uit(zeg('Houd de rem in bij', 'Hold the brake by'), heet(d.om), h[0] ? van(h[0], d.sec, zeg(' tellen', ' s')) : '');
  }
}

/** De opdracht in een paar woorden, voor onder een foto. */
export function kort(o: Opdracht): string {
  if (o.kort) return o.kort; const d = o.doel, bord = Array.isArray(o.merk) ? undefined : o.merk;
  switch (d.wat) {
    case 'iconen': return [zeg('Drie iconen', 'Three landmarks'), zeg('Vier iconen', 'Four landmarks')][d.namen.length - 3];
    case 'rakel': return zeg(`${d.meters} m rakelings`, `${d.meters} m close call`);
    case 'stegen': return d.stegen.map(s => heet(s.naam)).join(zeg(' en ', ' and '));
    case 'onder': return bord ?? heet(d.plek);
    case 'rondje': return zeg('Rondje om de toren', 'Around the tower');
    case 'onthulling': return zeg(`${heet(d.toon)} onthuld`, `${heet(d.toon)} revealed`);
    case 'kraan': return zeg(`Stijgshot ${heet(d.toon)}`, `Rising shot, ${heet(d.toon)}`);
    case 'duik': return zeg(`Duikshot ${heet(d.toon)}`, `Diving shot, ${heet(d.toon)}`);
    case 'sprint': return zeg(`${d.meters} m vol gas`, `${d.meters} m full throttle`);
    case 'volg': return zeg(`${heet(d.toon)} in beeld`, `${heet(d.toon)} in shot`);
    case 'zweef': return zeg('Vijf tellen zweven', 'Five-second drift');
  }
}
/** Hoever je kwam met een opdracht die niet af is. Leeg als je er nog niet aan begonnen was. */
export const gevorderd = (o: Opdracht, s: OpStand): string => { const d = o.doel, n = d.wat === 'iconen' ? d.namen.length : d.wat === 'stegen' ? d.stegen.length : 0; return s.deel < 0.05 ? '' : n ? van(Math.round(s.deel * n), n, '') : `${Math.round(s.deel * 100)}%`; };
/** Wat er op het moment zelf in beeld hoort te staan. */
export const onderwerp = (o: Opdracht): string | null => { const d = o.doel; return 'toon' in d ? d.toon : 'om' in d ? d.om : d.wat === 'onder' ? d.plek : null; };
/** Hoeveel seconden film er bij het moment horen: een rondje of een stijgshot is pas te snappen als je het begin ook ziet. */
export const filmDuur = (o: Opdracht) => ({ iconen: 3, rakel: 4, stegen: 4, onder: 3.5, onthulling: 4, rondje: 9, kraan: 7, duik: 6, sprint: 6, volg: 6, zweef: 5 })[o.doel.wat];

/** Hoever je langs de route bent, en hoe je op een punt langs de route komt. */
export interface Route { s: number; lengte: number; dichtstOver(x: number, z: number): number }
interface Plek { nummer: number; naam: string; s: number; pand: { x: number; z: number } | null }
const TIL = 14; // een plek die je net voorbij bent, telt nog even als hier

/** Houdt bij welke opdracht aan de beurt is. Wisselt niet te snel, want een regel die steeds verspringt lees je niet. */
export class Wenker {
  private plekken: Plek[] = []; private nu: { nummer: number; naam: string } | null = null; private sinds = 0;
  private readonly o: readonly Opdracht[]; private readonly r: Route;
  constructor(o: readonly Opdracht[], r: Route) { this.o = o; this.r = r; }

  /** Opnieuw kijken wat er open staat: na elk stukje opdracht en na het terugspoelen. */
  vers(st: readonly OpStand[], gefilmd: (naam: string) => boolean) {
    this.plekken = this.o.flatMap((o, nummer) => merken(o, st[nummer], gefilmd).filter(m => m.open).map(m => { const d = o.doel, [x, z] = d.wat === 'onthulling' ? [d.steeg.a[0], -d.steeg.a[1]] : [m.pos.x, m.pos.z]; return { nummer, naam: m.naam, s: this.r.dichtstOver(x, z), pand: d.wat === 'iconen' ? m.pos : null }; }));
    this.sinds = 9;
  }

  /** Ben je ermee bezig, dan gaat die voor. */
  private bezig(o: Opdracht, s: OpStand, ver: number) {
    if (s.klaar) return false; const d = o.doel, h = s.h;
    switch (d.wat) { case 'sprint': case 'volg': case 'zweef': case 'onder': return s.deel > 0.03; case 'rondje': return s.deel > 0.12; case 'onthulling': return s.deel > 0; case 'stegen': return d.stegen.some((_, i) => h[i * 2] === 1 || h[i * 2] === -1); case 'kraan': case 'duik': return s.deel > 0.15 && ver < 90; default: return false; }
  }

  stap(st: readonly OpStand[], t: Toestand, dt: number): Wenk {
    this.sinds += dt; if (st.every(s => s.klaar)) return { nummer: -1, doe: zeg('Alles gehaald', 'All complete'), wat: zeg('Zoek je eindshot', 'Find your final shot'), stand: '', ver: null };
    const knop = knopTip(this.o, st, t); let best: { nummer: number; naam: string } | null = null, cijfer = 1e9, ver: number | null = null;
    const kies = (nummer: number, naam: string, d: number, v: number | null) => { const c = d - (this.nu?.nummer === nummer && this.nu.naam === naam ? 12 : 0); if (c < cijfer) { cijfer = c; best = { nummer, naam }; ver = v; } };
    for (const p of this.plekken) { const v = this.tot(p, t), w = this.o[p.nummer].doel.wat; kies(p.nummer, p.naam, this.druk(p, st, v) ? -200 : (w === 'sprint' && knop === 'gas') || (w === 'zweef' && knop === 'rem') ? Math.min(v, -60) : v, Math.max(0, v)); }
    this.o.forEach((o, i) => { if (o.doel.wat === 'rakel' && !st[i].klaar) kies(i, '', t.dichtst < o.doel.binnen ? 20 : 70, null); }); // dit kan overal: het staat er als er niets anders dichtbij is
    const B = best as { nummer: number; naam: string } | null, oud = this.plekken.find(q => q.nummer === this.nu?.nummer && q.naam === this.nu.naam); if (B && (!this.nu || st[this.nu.nummer].klaar || this.sinds > 1.2 || cijfer < -50 || (oud && this.tot(oud, t) > cijfer + 60)) && (this.nu?.nummer !== B.nummer || this.nu.naam !== B.naam)) { this.nu = B; this.sinds = 0; }
    const N = this.nu!, p = this.plekken.find(q => q.nummer === N.nummer && q.naam === N.naam); return { nummer: N.nummer, ...stapNu(this.o[N.nummer], st[N.nummer], t, N.naam), ver: p ? (this.druk(p, st, this.tot(p, t)) ? 0 : Math.max(0, this.tot(p, t))) : ver };
  }
  /** Ben je op deze plek al bezig? Van twee stegen telt alleen die waar je in zit. */
  private druk(p: Plek, st: readonly OpStand[], v: number) { const o = this.o[p.nummer], d = o.doel, in_ = d.wat === 'stegen' ? st[p.nummer].h[d.stegen.findIndex(q => q.naam === p.naam) * 2] : 1; return this.bezig(o, st[p.nummer], Math.abs(v)) && Math.abs(in_) === 1; }
  /** Meters tot een plek: langs de route, of recht eropaf als het een pand is dat je van hier kunt filmen, ook als je het net voorbij vloog. */
  private tot(p: Plek, t: Toestand) { const L = this.r.lengte, v = ((p.s - this.r.s + TIL + L * 2) % L) - TIL, recht = p.pand ? Math.hypot(p.pand.x - t.pos.x, p.pand.z - t.pos.z) : 1e9; return recht < 60 ? Math.min(v, recht) : v; }
  /** De naam van het bordje dat nu aan de beurt is. */
  get naam() { return this.nu?.naam ?? ''; }
}
