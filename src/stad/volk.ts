// Wie er in Gouda rondloopt, op een bankje zit, fietst, schaatst of kaas verkoopt. Waar ze zijn staat in de groepen (aankleding.ts, leven.ts en markt.ts), want daar rekent het spel mee; hier krijgt iedereen een gezicht, kleren, een beweging en iets in zijn handen, per stijl.
// Zuivere rekenkunde, los van three.js; src/beeld/volk.ts tekent ze.
import { BANEN } from '../route';
import { LEEG, loop, zacht, type Groep, type Rol, type Stijl } from './aankleding';
import type { Rit } from './leven';
import { opMarkt, vuurBij } from './markt';
import { BIJ, KLIP, TRAP, type Kijker, type Mens, type Stof } from './mens';
import { POSE, type Vorm } from './mensen';

/** De figuren in src/beeld/later/mensen.txt, in dezelfde volgorde (tools/stad/volk.py). */
export const WIE = { blazer: 0, rugzak: 1, jas: 2, grijs: 3, hijab: 4, puffer: 5, vest: 6, trui: 7, jongen: 8, meisje: 9, kaasboer: 10, dracht: 11, ober: 12, oma: 13, muts: 14, piloot: 15, parka: 16, wol: 17, kerstman: 18 } as const;
const W = WIE, K = KLIP;
/** Maten van een figuur: hoe lang hij is, en hoe hoog hij zit met zijn voeten op de grond; `laag`: hetzelfde op het lage bankje van een sloep. */
export interface Lijf { hoog: number; zit?: number; laag?: number }

const kans = (n: number, k: number) => { const v = Math.sin(n * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); }, kies = <T,>(l: readonly T[], n: number, k: number) => l[Math.floor(kans(n, k) * l.length)], klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), kort = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), kwart = Math.PI / 2;

// --- wie past bij welke kleren, en in welke kleur ---
const KIND = [W.jongen, W.meisje], IS_KIND = new Set<number>(KIND);
const DRAAGT: Record<Stijl, Record<Vorm, readonly number[]>> = {
  goud: { jas: [W.blazer, W.hijab, W.jas, W.oma, W.wol], jack: [W.rugzak, W.puffer, W.vest, W.rugzak], rok: [W.blazer, W.trui, W.hijab, W.jas, W.trui], pet: [W.vest, W.grijs, W.rugzak], trui: [W.trui, W.rugzak, W.vest, W.trui], colbert: [W.grijs, W.blazer, W.vest], winter: [W.puffer, W.jas, W.muts], kind: KIND },
  pijpaarde: { jas: [W.jas, W.hijab, W.wol, W.oma], jack: [W.puffer, W.parka, W.muts, W.parka], rok: [W.wol, W.muts, W.jas, W.hijab], pet: [W.grijs, W.parka, W.puffer], trui: [W.muts, W.parka, W.wol, W.puffer], colbert: [W.grijs, W.wol, W.parka], winter: [W.muts, W.puffer, W.parka, W.wol], kind: KIND },
};
const NET: Stof[] = [null, null, null, [0.012, 0.016, 0.03], [0.022, 0.022, 0.025], [0.07, 0.07, 0.075], [0.014, 0.028, 0.02], [0.05, 0.03, 0.018], [0.16, 0.15, 0.14]], VRIJ: Stof[] = [null, null, null, [0.34, 0.19, 0.03], [0.26, 0.035, 0.025], [0.02, 0.1, 0.13], [0.03, 0.075, 0.03], [0.5, 0.45, 0.36], [0.016, 0.017, 0.02], [0.13, 0.22, 0.34], [0.2, 0.13, 0.26], [0.34, 0.1, 0.09], [0.24, 0.09, 0.03]];
const BONT: Stof[] = [null, null, [0.6, 0.34, 0.03], [0.46, 0.05, 0.035], [0.03, 0.15, 0.36], [0.08, 0.24, 0.07], [0.55, 0.17, 0.24], [0.6, 0.18, 0.03], [0.05, 0.26, 0.3]], ZACHT: Stof[] = [null, null, [0.42, 0.34, 0.24], [0.3, 0.12, 0.14], [0.14, 0.22, 0.32], [0.16, 0.24, 0.16]];
const STOER: Stof[] = [null, null, null, [0.02, 0.03, 0.06], [0.016, 0.017, 0.02], [0.2, 0.03, 0.025], [0.02, 0.09, 0.11], [0.3, 0.17, 0.04], [0.1, 0.085, 0.07]];
const VAST = new Set<number>([W.hijab, W.vest, W.kaasboer, W.dracht, W.ober, W.piloot, W.kerstman]), NETJES = new Set<number>([W.blazer, W.grijs, W.wol]);
const stof = (wie: number, n: number): Stof => (VAST.has(wie) ? null : kies(wie === W.oma ? ZACHT : wie === W.parka ? STOER : IS_KIND.has(wie) ? BONT : NETJES.has(wie) ? NET : VRIJ, n, 3));

/** Wie iets vast kan houden: voor hun handen is het gemaakt. */
export const HEEFT = {
  beker: [W.jas, W.grijs, W.hijab, W.puffer, W.oma, W.muts, W.parka, W.wol], glas: { goud: [W.blazer, W.rugzak, W.vest, W.trui], pijpaarde: [W.jas, W.grijs, W.hijab, W.puffer, W.oma, W.muts, W.parka, W.wol] }, tas: [W.trui, W.blazer, W.jas, W.grijs, W.hijab, W.wol], toestel: { goud: [W.rugzak, W.blazer, W.puffer], pijpaarde: [W.puffer, W.muts, W.parka] },
  telefoon: { goud: [W.blazer, W.vest, W.trui, W.grijs, W.hijab], pijpaarde: [W.hijab, W.jas, W.puffer, W.muts, W.grijs, W.parka, W.wol] }, krant: { goud: [W.grijs, W.vest, W.blazer], pijpaarde: [W.grijs, W.jas, W.oma, W.wol] },
};

/** Hoe iemand er in één stijl bij is. `h`, `voor`, `zij` en `scheef`: hoeveel hoger, verder naar voren en meer naar links hij te zien is dan zijn plek, en hoeveel hij daar linksom gedraaid is; `staat`: of juist hier (x, z, draai); `groet`: wat hij doet als de drone langskomt. */
interface Rolbeeld { wie: number; klip: number; rust: number; groet: number; bij?: number; stof: Stof; maat: number; h: number; voor: number; zij: number; scheef: number; staat?: Staat; weg?: boolean }
interface Taak { wie?: number; klip: number; rust?: number; groet?: number; bij?: number; staat?: Staat }
type Staat = [x: number, z: number, w: number]; type Plaats = readonly [x: number, z: number];
/** `ritme` is waar zijn beweging op loopt: de tijd, de meters die hij liep, reed of schaatste, of de bal. */
interface Inwoner { m: Mens; g: Groep; i: number; plek: Record<Stijl, Plaats>; begin: number; schuw: number; ritme: 'tijd' | 'loopt' | 'fietst' | 'rent' | 'schaatst' | 'bal'; rit?: Rit; draait: boolean; goud: Rolbeeld; pijpaarde: Rolbeeld; maak: (stijl: Stijl) => Rolbeeld; nu: Rolbeeld; groet: number; klaar: number; om: number }

/** Iemand die er alleen voor het oog bij is: op de strook van de Markt (a, b), of op de kaart (oost, noord). `naar`: waar hij heen kijkt of loopt, `lang`: hoeveel meter hij heen en weer loopt. */
export interface Extra { a: number; b: number; naar: number; wie: number; klip: number; bij?: number; lang?: number; vaart?: number; stijl: Stijl; kaart?: boolean }
const M = 1.279, HEEN = M, TERUG = M + Math.PI, STADHUIS = M - kwart, WEST = M + kwart; // richtingen op de strook: langs, terug, naar het Stadhuis en ervan af
const op = (stijl: Stijl, wie: number, klip: number, a: number, b: number, naar: number, meer: Partial<Extra> = {}): Extra => ({ a, b, naar, wie, klip, stijl, ...meer });
/** Een kringetje rond een vuurkorf, met iets warms. */
const bijVuur = (a: number, b: number, wie: number[], van: number): Extra[] => wie.map((w, i) => { const h = van + i * 1.15; return op('pijpaarde', w, i % 3 === 1 ? K.praat : K.slok, a + Math.cos(h) * 1.15, b + Math.sin(h) * 1.15, M + Math.PI - h, i % 3 === 1 ? {} : { bij: BIJ.beker }); });
/** De kaasmarkt en de kerstmarkt krijgen er mensen bij die daar horen. Zij staan nergens waar je laag vliegt (tests/volk.test.ts). */
export const EXTRA: Extra[] = [
  // kaasdragers aan weerszijden van de rijen kaas, twee boeren die het eens worden, en een vrouw in klederdracht die op de foto gaat
  op('goud', W.kaasboer, K.draag, 9.7, -3, STADHUIS, { bij: BIJ.plank, lang: 4.8, vaart: 0.55 }), op('goud', W.kaasboer, K.draag, -1.7, 1.8, WEST, { bij: BIJ.plank, lang: 4.8, vaart: 0.5 }),
  op('goud', W.kaasboer, K.klets, 6.35, 2.05, HEEN), op('goud', W.kaasboer, K.praat, 7.2, 2.05, TERUG), op('goud', W.dracht, K.kijk, 3.9, 2.05, WEST + 0.2), op('goud', W.blazer, K.foto, 4.0, -2.9, STADHUIS, { bij: BIJ.toestel }),
  op('goud', W.jongen, K.juich, 2.5, -6.7, TERUG - 0.7), op('goud', W.meisje, K.ballon, 3.4, -7.4, HEEN, { bij: BIJ.ballon, lang: 6, vaart: 0.8 }),
  op('goud', W.oma, K.rol, -15.4, 2.7, HEEN, { bij: BIJ.rollator, lang: 6.6, vaart: 0.42 }),
  ...bijVuur(-11.6, 1.6, [W.grijs, W.muts], 1.3), ...bijVuur(7.8, 1.6, [W.parka, W.jas, W.hijab], 0.2), ...bijVuur(-12.9, -5.6, [W.wol, W.puffer], 3.4),
  // de kerstman bij zijn slee onder de boom, met kinderen die hem gezien hebben
  op('pijpaarde', W.kerstman, K.zwaai, 24.4, -15.6, 2.5, { kaart: true }), op('pijpaarde', W.meisje, K.juich, 23.2, -14.5, -0.75, { kaart: true }), op('pijpaarde', W.jongen, K.kijk, 23.0, -15.7, 0.1, { kaart: true }), op('pijpaarde', W.wol, K.kijk, 21.9, -14.6, -0.4, { kaart: true }),
];
export const plekVan = (e: Extra): [number, number] => (e.kaart ? [e.a, e.b] : opMarkt(e.a, e.b));

export class Volk {
  readonly mensen: Mens[] = [];
  /** Alle bewegingen die iemand in een van beide stijlen kan maken. */
  readonly paren: [wie: number, klip: number][] = [];
  private readonly wie: Inwoner[] = []; private readonly eigen: Groep[]; private readonly lijf: Lijf[]; private laatst = 0;

  /** `groepen`: waar iedereen is. `lijf`: de maten van de figuren, uit het pakket. */
  constructor(groepen: Groep[], lijf: Lijf[], stijl: Stijl) {
    this.lijf = lijf; for (const g of groepen) g.volk?.forEach((r, i) => this.woont(g, i, r));
    const piloten = BANEN.map(({ piloot: p }) => ({ x: p.x, y: p.y, w: p.kijkt + kwart })), g: Groep = { vorm: LEEG, plek: Float32Array.from(piloten.flatMap(p => [p.x, 0, -p.y, p.w])), tint: Float32Array.from(piloten.flatMap(() => [1, 1, 1, 1 + POSE.doet])) }; piloten.forEach((_, i) => this.voeg(g, i, 'tijd', POSE.doet, false, () => ({ wie: W.piloot, klip: K.zender, groet: -1, bij: BIJ.zender })));
    this.eigen = EXTRA.map(e => { const [x, y] = plekVan(e), g = zacht({ vorm: LEEG, plek: new Float32Array([x, 0, -y, e.naar + kwart]), tint: new Float32Array([1, 1, 1, 1 + (e.lang ? 0 : POSE.staat)]), stijl: e.stijl, loopt: new Float32Array([x, -y, Math.cos(e.naar), -Math.sin(e.naar), e.lang ?? 0, e.vaart ?? 1, kans(x, y) * 20]) }); loop(g, 0); this.voeg(g, 0, e.lang ? 'loopt' : 'tijd', e.lang ? POSE.loopt : POSE.staat, !e.lang && e.bij === undefined, () => ({ wie: e.wie, klip: e.klip, bij: e.bij, groet: e.bij === undefined ? undefined : -1 })); return g; });
    for (const s of ['goud', 'pijpaarde'] as const) for (const b of this.wie) { const u = b[s]; if (!u.weg && this.dubbel(s, u.wie, u.stof, u.staat ?? b.plek[s], b) === 2) b[s] = b.maak(s); } // wie eerder een plek kreeg dan zijn dubbelganger trekt nu iets anders aan
    for (const b of this.wie) for (const u of [b.goud, b.pijpaarde]) for (const k of [u.klip, u.rust, u.groet]) if (k >= 0 && !u.weg) this.paren.push([u.wie, k]);
    this.sfeer(stijl);
  }

  private woont(g: Groep, i: number, r: Rol) {
    const pose = 2 * Math.floor(g.tint[i * 4 + 3] / 2), rit = g.rit?.find(q => q.i === i), l = g.loopt, lang = l && i * 7 < l.length ? l[i * 7 + 4] : 0, vaart = lang >= 3 ? l![i * 7 + 5] : 1, loopt = lang >= 3, ritme = r.doet === 'bal' ? 'bal' : g.rond ? 'schaatst' : pose === POSE.fietst ? 'fietst' : pose === POSE.rent ? 'rent' : loopt && !g.voor ? 'loopt' : 'tijd';
    this.voeg(g, i, ritme, pose, pose === POSE.staat && !loopt && !g.rond, (stijl, n) => this.taak(stijl, r, n, pose, loopt, vaart, i, g), r, rit);
  }

  private voeg(g: Groep, i: number, ritme: Inwoner['ritme'], pose: number, draait: boolean, taak: (stijl: Stijl, n: number) => Taak, r?: Rol, rit?: Rit) {
    const n = this.wie.length, bak = r?.doet === 'bakfiets', l = g.loopt, wissel = g.wissel?.find(q => q.i === i)?.plek, vast: Plaats = l && l[i * 7 + 4] >= 3 ? [l[i * 7], l[i * 7 + 1]] : [g.plek[i * 4], g.plek[i * 4 + 2]], waar = (stijl: Stijl): Plaats => (wissel ? [wissel[stijl][0], wissel[stijl][2]] : vast), plek = { goud: waar('goud'), pijpaarde: waar('pijpaarde') }; let ik: Inwoner | undefined; const maak = (stijl: Stijl): Rolbeeld => {
      let t!: Taak, wie = 0, kleur: Stof = null; for (let k = 0, minst = 3; k < 9 && minst; k++) { // staat er vlakbij al zo iemand, dan komt hier een ander, of dezelfde in andere kleren
        const q = n + k * 1301, u = taak(stijl, q), w = u.wie ?? kies(DRAAGT[stijl][r?.v ?? 'jack'], q, 1), s = stof(w, q), dubbel = this.dubbel(stijl, w, s, u.staat ?? plek[stijl], ik); if (dubbel < minst) { minst = dubbel; t = u; wie = w; kleur = s; }
      }
      const kind = IS_KIND.has(wie), lijf = this.lijf[wie], maat = kind && r ? ((g.tint[i * 4 + 3] - pose) * 1.78) / lijf.hoog : ritme === 'fietst' ? 1 : 0.96 + 0.08 * kans(n, 4), bezet = t.bij !== undefined && t.bij !== BIJ.telefoon && t.bij !== BIJ.toestel;
      const uit: Rolbeeld = { wie, klip: t.klip, rust: t.rust ?? (ritme === 'loopt' && !bezet ? K.kijk : t.klip), groet: t.groet ?? (bezet || ritme !== 'tijd' ? -1 : pose === POSE.zit ? K.zitzwaai : kind ? K.juich : K.zwaai), bij: t.bij, stof: kleur, maat, h: 0, voor: 0, zij: 0, scheef: 0, staat: t.staat, weg: !!g.stijl && g.stijl !== stijl }; if (!t.staat) this.zit(uit, r?.doet, rit); return uit;
    }, goud = maak('goud'), pijpaarde = maak('pijpaarde'), nu = goud.weg ? pijpaarde : goud;
    const m: Mens = { wie: nu.wie, stof: nu.stof, maat: nu.maat, x: 0, h: 0, z: 0, w: 0, klip: nu.klip, klok: 0, klip2: nu.rust, klok2: 0, mix: 0, trap: ritme === 'fietst' ? 0 : -1, lak: Math.floor(kans(n, 6) * 7), bij: nu.bij, bak }; this.mensen.push(m); ik = { m, g, i, plek, ritme, rit, draait, goud, pijpaarde, maak, nu, groet: 0, klaar: 0, om: 0, begin: kans(n, 5) * 30, schuw: kans(n, 9) }; this.wie.push(ik);
  }

  /** Hoe erg iemand lijkt op wie er vlak naast staat: 0 niet, 1 dezelfde persoon in andere kleren, 2 een dubbelganger. */
  private dubbel(stijl: Stijl, wie: number, kleur: Stof, [x, z]: Plaats | Staat, zelf?: Inwoner): number {
    let erg = 0; for (const b of this.wie) { const u = b[stijl]; if (b === zelf || u.weg || u.wie !== wie) continue; const [bx, bz] = u.staat ?? b.plek[stijl]; if ((bx - x) ** 2 + (bz - z) ** 2 < 12) erg = Math.max(erg, u.stof === kleur ? 2 : 1); } return erg;
  }

  /** Zet wie zit op de hoogte van zijn bankje, stoel, boot, kist of slee. */
  private zit(u: Rolbeeld, doet: Rol['doet'], rit?: Rit) {
    const eigen = (this.lijf[u.wie].zit ?? 0.5) * u.maat, op = (h: number) => Math.max(h - eigen, -0.04); // liever een paar centimeter boven de zitting dan met de schoenen in de straat
    if (doet === 'bank') u.h = op(0.47); if (doet === 'terras') { u.h = op(0.46); u.voor = -0.03; } if (doet === 'vist') u.h = op(0.51);
    if (doet === 'roer') { u.maat = 1; u.voor = 0.17; u.zij = 0.36; u.scheef = -0.6; } if (doet === 'boot' || doet === 'roer') u.h = Math.max(0.035, 0.4 - (this.lijf[u.wie].laag ?? 0.365) * u.maat); if (doet === 'slee') u.h = 0.225;
    if (doet === 'bak') { const achter = (rit?.voor ?? 0) < 0.8; u.h = achter ? 0.155 : 0.02; u.voor = achter ? -0.07 : -0.1; } if (doet === 'zitje') u.h = 0.38 - eigen - (0.1 * this.lijf[u.wie].hoog * u.maat) / 1.75;
  }

  /** Wat iemand in deze stijl doet, en wie dat het beste kan. */
  private taak(stijl: Stijl, r: Rol, n: number, pose: number, loopt: boolean, vaart: number, i: number, g: Groep): Taak {
    const goud = stijl === 'goud', wie = kies(DRAAGT[stijl][r.v], n, 1), kind = r.v === 'kind', d = kans(n, 2), nr = r.nr ?? -1;
    switch (r.doet) {
      case 'schaatst': return { wie: [W.muts, W.jas, W.parka, W.hijab, W.jongen, W.meisje, W.wol, W.puffer][i % 8], klip: K.schaats, bij: BIJ.schaatsen };
      case 'schildert': return { wie: W.hijab, klip: K.schilder, bij: BIJ.penseel }; case 'speelt': return { wie: goud ? W.vest : W.muts, klip: K.trekzak, bij: BIJ.trekzak }; case 'vist': return { wie: W.grijs, klip: K.vis, groet: -1 };
      case 'veegt': return { wie: W.vest, klip: K.veeg, bij: BIJ.bezem }; case 'schept': return { wie: i % 2 ? W.puffer : W.parka, klip: K.veeg, bij: BIJ.bezem }; case 'zeemt': return { wie: goud ? W.rugzak : W.parka, klip: K.zeem, bij: BIJ.trekker };
      case 'terras': { const x = g.plek[i * 4], z = g.plek[i * 4 + 2], v = goud ? undefined : vuurBij(x, -z, 2); if (v) { const h = Math.atan2(x - v[0], z + v[1]); return { wie: kies(HEEFT.beker, n, 7), klip: K.slok, bij: BIJ.beker, staat: [v[0] + Math.sin(h) * 1.25, -v[1] + Math.cos(h) * 1.25, h + Math.PI] }; } } // op die plek brandt 's winters een vuur
        return d < 0.62 ? { wie: kies(HEEFT.glas[stijl], n, 7), klip: K.drink, bij: BIJ.glas } : d < 0.78 ? { wie: kies(HEEFT.krant[stijl], n, 7), klip: K.lees, bij: BIJ.krant } : { wie, klip: K.zit };
      case 'bank': return !kind && d < 0.34 ? { wie: kies(HEEFT.krant[stijl], n, 7), klip: K.lees, bij: BIJ.krant } : { wie, klip: K.zit };
      case 'boot': return !kind && d < 0.55 ? { wie: kies(HEEFT.glas[stijl], n, 7), klip: K.proost, bij: BIJ.glas } : { wie, klip: K.vaar, groet: K.vaarzwaai }; case 'roer': return { wie: goud ? kies([W.vest, W.puffer, W.grijs], n, 7) : W.parka, klip: K.stuurt, groet: -1 };
      case 'bak': case 'slee': return { wie, klip: K.slee, groet: -1 }; case 'zitje': return { wie, klip: K.zit, bij: BIJ.zitje }; case 'bal': return goud ? { wie, klip: K.juich, groet: -1 } : { wie, klip: K.kijk, groet: K.juich };
      case 'luistert': return { wie, klip: kind ? K.juich : d < 0.34 ? K.dans : K.kijk };
      case 'praat': return !goud && d < 0.35 ? { wie: kies(HEEFT.beker, n, 7), klip: K.slok, bij: BIJ.beker } : { wie, klip: kies([K.praat, K.klets, K.klets, K.kijk], n, 8) };
      case 'klant': // twaalf tot en met zeventien staan in het gouden uur achter een kraam, en achttien verkoopt ballonnen
        if (goud && nr >= 12 && nr < 19) return { wie: [W.kaasboer, kies([W.vest, W.grijs, W.trui], n, 7), W.oma, W.ober, W.dracht, W.ober, kies([W.vest, W.trui, W.grijs], n, 7)][nr - 12], klip: nr % 2 ? K.klets : K.praat };
        if (goud && nr === 20) return { wie: W.kaasboer, klip: K.praat }; if (goud && nr === 21) return { wie: W.rugzak, klip: K.foto, bij: BIJ.toestel };
        if (!goud && d < 0.45) return { wie: kies(HEEFT.beker, n, 7), klip: K.slok, bij: BIJ.beker }; break;
    }
    if (pose === POSE.fietst) return { wie: kind ? kies(DRAAGT[stijl].jack, n, 7) : wie === W.oma ? W.jas : wie, klip: K.fiets, rust: K.wacht }; if (pose === POSE.rent) return { wie, klip: K.ren };
    if (pose === POSE.duwt) return goud ? { wie: kies([W.trui, W.puffer, W.rugzak], n, 7), klip: K.duw, rust: K.duw } : { wie: kies([W.jas, W.parka, W.muts, W.wol, W.puffer], n, 7), klip: K.trek, rust: K.trek };
    if (pose === POSE.zit) return { wie, klip: K.zit };
    if (loopt) {
      if (kind) return goud && d < 0.13 ? { wie, klip: K.ballon, bij: BIJ.ballon } : { wie, klip: d < 0.5 ? K.huppel : K.wandel }; if (wie === W.rugzak && vaart < 1.15) return { wie, klip: K.app, bij: BIJ.telefoon };
      if (HEEFT.tas.includes(wie as never) && d < 0.3) return { wie, klip: K.tas, bij: BIJ.tas }; return { wie, klip: wie === W.oma || vaart > 1 ? K.wandel : kies([K.slenter, K.loop], n, 8) };
    }
    if (kind) return { wie, klip: d < 0.25 ? K.juich : K.kijk }; if (d < 0.2) return { wie: kies(HEEFT.telefoon[stijl], n, 7), klip: K.bel, bij: BIJ.telefoon }; if (d < 0.38) return { wie: kies(HEEFT.toestel[stijl], n, 7), klip: K.foto, bij: BIJ.toestel };
    return { wie, klip: kies([K.kijk, K.klets, K.praat], n, 8) };
  }

  /** Wisselt van kleren als het winter wordt, en weer terug. */
  sfeer(stijl: Stijl) { for (const b of this.wie) { const u = (b.nu = b[stijl]), m = b.m; m.wie = u.wie; m.stof = u.stof; m.maat = u.maat; m.klip = u.klip; m.klip2 = u.rust; m.bij = u.bij; m.weg = u.weg; m.mix = b.groet = b.klaar = b.om = 0; } }

  /** Zet iedereen op zijn plek voor dit tijdstip; de groepen zijn dan al bijgewerkt. `oog`: waar de drone hangt. `cam`: waar de camera staat; wie daar te ver vandaan is om te zien, slaat het rekenen over. */
  stap(tijd: number, oog: Kijker | null, cam?: { x: number; z: number }) {
    const dt = klem(tijd - this.laatst, 0, 0.2); this.laatst = tijd; for (const g of this.eigen) loop(g, tijd);
    for (const b of this.wie) {
      const { m, g, i, nu } = b; if (m.weg) continue; const p = b.rit ? g.plek : (g.beeld ?? g.plek), o = i * 4, w = p[o + 3]; m.x = p[o]; m.z = p[o + 2]; if (cam && (m.x - cam.x) ** 2 + (m.z - cam.z) ** 2 > TE_VER) continue; if (nu.voor || nu.zij) { m.x += Math.sin(w) * nu.voor + Math.cos(w) * nu.zij; m.z += Math.cos(w) * nu.voor - Math.sin(w) * nu.zij; } m.h = p[o + 1] + nu.h; m.w = w + nu.scheef; const eigen = tijd + b.begin; if (nu.staat) { m.x = nu.staat[0]; m.z = nu.staat[1]; m.w = nu.staat[2]; m.klok = eigen; continue; }
      if (b.ritme === 'loopt') { m.klok = g.weg![i * 2]; m.klok2 = nu.rust === nu.klip ? m.klok : eigen; m.mix = nu.rust === nu.klip ? 0 : g.weg![i * 2 + 1]; continue; }
      if (b.rit && b.ritme !== 'tijd') { const af = b.rit.start + tijd * b.rit.snel; m.klok = m.trap < 0 ? af : af / TRAP; if (m.trap >= 0) m.trap = af; continue; }
      if (b.ritme === 'schaatst') { const r = g.rond!, j = i * 7; m.klok = tijd * r[j + 5] + (r[j + 6] * (r[j + 2] + r[j + 3])) / 2; continue; }
      if (b.ritme === 'bal' && nu.klip === K.juich) { m.klok = (((tijd * 3.1) / BALBAAN + (i % 2 ? 0.5 : 0) + 0.5) % 1) * 1.833; continue; }
      m.klok = eigen; if (nu.groet < 0 || !oog) { if (m.mix) m.mix = 0; continue; }
      // wie de drone ziet zwaait; wie staat draait zich er ook naar om
      const dx = oog.x - m.x, dz = oog.z - m.z, d = Math.hypot(dx, dz, oog.y - m.h - 1.6), { schuw } = b; if (b.klaar > 0) b.klaar -= dt; else if (d < 17 && schuw < 0.45 && !b.groet) { b.groet = 5.2; m.klip2 = nu.groet; m.klok2 = 0; }
      if (b.groet > 0) { b.groet -= dt; m.klok2 += dt; if (b.groet <= 0) { b.groet = 0; b.klaar = 20 + 30 * schuw; } } m.mix = klem(m.mix + (b.groet > 0.5 ? dt : -dt) * 2.2, 0, 1);
      if (b.draait) { b.om += ((b.groet > 0.5 ? kort(Math.atan2(dx, dz) - w) : 0) - b.om) * (1 - Math.exp(-dt * 3)); m.w = w + b.om; }
    }
  }
}
/** Verder dan 215 meter (in het kwadraat) wordt niemand getekend. */
const TE_VER = 215 ** 2;
/** Zoveel meter legt de bal heen en weer af (src/stad/leven.ts). */
const BALBAAN = 2 * 1.7 * 0.82 * 2;
