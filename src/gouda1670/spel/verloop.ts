// Het verhaal van de vlucht door 1670. Het water is de klok: je begint bij eb, en bij vloed gaat de tijdpoort dicht. Onderweg vaart een schip met je mee door de stadsmuur, gaan de deuren van de Donkere Sluis dicht, hijst de stadskraan een blok steen en vliegt de ooievaar op van het dak van het stadhuis.
// De klok is krap: wie alleen de lijn volgt komt er tijdens de laatste tien tellen aan. Bij elke stunt wacht het water drie tellen.
// Zuivere logica, zonder browser. De stad zelf is uit bronnen; dat dit allemaal gebeurt op het moment dat jij eraan komt, en dat er een tijdpoort is, is eigen keuze.
import { Vector3 } from 'three';
import type { Hef, Verloop as Vorm, Voorval } from '../../spel/verloop';
import type { Toestand } from '../../sim/vlucht';
import { getal, zeg } from '../../taal';
import { BANEN } from '../route';
import { KRAAN } from '../stad/haven';
import { NEST, RP } from '../stad/raadhuis';
import { BIJBOOG, hetSchip, VAART } from '../stad/schepen';
import { DEUR, inSluis, SLUIS } from '../stad/sluis';
import { hijst, klem, krimp, SLAGEN, SLUITEN, sluit, TIJ, TIJDPOORT, TONEEL, VOET, zacht, zetGetij } from '../stad/toneel';
import { BALANS, SCHALEN, WAAG } from '../stad/waag';
import { TEKEN } from './feiten';
export type { Verloop, Voorval } from '../../spel/verloop';

const DINGEN = ['mast', 'boog', 'eb', 'raam', 'vloed', 'vis', 'sluis', 'toe', 'haven', 'kerk', 'waag', 'markt', 'open', 'nest', 'twaalf', 'dicht'] as const;
type Ding = (typeof DINGEN)[number];
/** Op hoeveel meter langs de route een deel begint. */
export const BEGINT = { mast: 9, boog: 96, eb: 235, raam: 385, vis: 868, sluis: 985, haven: 1086, kerk: 1205, waag: 1555, markt: 1640, open: 1742, nest: 1764 } as const;
const BAAN = BANEN[0], ACCU = BAAN.accu, SLAAT = 1 - SLAGEN / ACCU, PAS = 0.25;
/** Het schip vertrekt een eind voor je uit, en na zoveel meter laat de schipper de mast zakken: voor de brug ligt hij plat. */
const VERTREK = 3, STRIJK = { van: 8, tot: 29 } as const;
/** Zoveel tellen wacht het water na een stunt. */
export const TELLEN = 3;
/** Zo laat gaat de poort open, ook voor wie nog niet rond is: dan haal je het nog. */
const OPEN_OM = 0.88;
/** Waar de boog, het begin van het gewelf en de sluisdeuren liggen, in meters langs de route. */
const BOOG = 177, GEWELF = 1058, DEUREN = 1072;
/** Na zoveel tellen duwen staan de deuren op een kier waar je nog net door past. Is er dan nog iemand in het gewelf, dan wacht de sluiswachter even. */
const KIER = (() => { let t = 0; while (sluit(t) < SLUITEN.over) t += 0.05; return t; })();
/** Hoe vol het is als je precies bij de eerste van de laatste tellen thuis wilt zijn. */
const schema = (s: number) => (SLAAT * s) / BAAN.lengte;
const briefje = (v: number): [string, boolean] => { const n = Math.round(v * ACCU); return n > 0 ? [zeg(`${n} ${n === 1 ? 'tel' : 'tellen'} voor`, `${n} s ahead`), true] : n ? [zeg(`${-n} ${n === -1 ? 'tel' : 'tellen'} achter`, `${-n} s behind`), false] : [zeg('Precies op tijd', 'Right on time'), true]; };

const VOORVAL: Partial<Record<Ding, Voorval>> = {
  mast: { naam: 'mast', meld: zeg('Kijk, dat schip laat zijn mast zakken', 'Look, that ship is lowering its mast') },
  boog: { naam: 'boog', kop: zeg('De boog', 'The arch'), meld: zeg('Ga met het schip mee de stad in', 'Enter the town along with the ship'), kaart: [zeg('De boog in de muur', 'The arch in the wall'), zeg(`Schepen gaan niet onder de poort door, maar hier, ernaast. ${TEKEN.zeker} Elke mast moet daarvoor plat. ${TEKEN.denk}`, `Ships do not pass under the gate but here, right beside it. ${TEKEN.zeker} Every mast has to come down for it. ${TEKEN.denk}`)] },
  eb: { naam: 'eb', meld: zeg('Het is nog eb. Bij vloed gaat de Donkere Sluis dicht', 'The tide is still out. At high water the Donkere Sluis closes') },
  raam: { naam: 'raam', kop: zeg('Het Raam', 'The Raam'), meld: zeg('Volg de pijpen, van de klei tot het vuur', 'Follow the pipes, from the clay to the fire'), kaart: [zeg('Ovens binnen de muur', 'Kilns inside the wall'), zeg(`Dertien pottenbakkers telt de stad. Negen daarvan werken hier, aan het Raam. ${TEKEN.denk}`, `The town has thirteen potters. Nine of them work here, on the Raam. ${TEKEN.denk}`)] },
  vloed: { naam: 'vloed', meld: zeg('De vloed komt op. Straks gaat de sluis dicht!', 'The tide is coming in. The lock will close soon!') },
  vis: { naam: 'vis', kop: zeg('De Visbanken', 'The fish stalls'), meld: zeg('Blijf laag, onder het dak door', 'Stay low, right under the roof'), kaart: [zeg('Twee hallen', 'Two halls'), zeg(`In deze hal staan de vissers van buiten. De Gouwenaars verkopen aan de overkant. ${TEKEN.zeker}`, `Fishermen from elsewhere sell in this hall. The locals have theirs across the water. ${TEKEN.zeker}`)] },
  sluis: { naam: 'sluis', kop: zeg('De Donkere Sluis', 'The Donkere Sluis'), meld: zeg('De deuren gaan dicht. Erdoor!', 'The doors are closing. Go!'), kaart: [zeg('Onder de straat door', 'Under the street'), zeg(`Het gewelf is 4,66 meter breed, gemeten in 1569. ${TEKEN.zeker} Zo snel als hier gaan de deuren vast niet dicht. ${TEKEN.eigen}`, `The vault is 4.66 metres wide, measured in 1569. ${TEKEN.zeker} The doors surely never closed this fast. ${TEKEN.eigen}`)] },
  toe: { naam: 'toe', meld: zeg('De sluis is dicht. Over de straat heen!', 'The lock has closed. Over the street!') },
  haven: { naam: 'haven', kop: zeg('De Haven', 'The harbour'), meld: zeg('De stadskraan hijst. Durf je eronderdoor?', 'The town crane is lifting. Dare to fly under it?') },
  kerk: { naam: 'kerk', kop: zeg('De Sint-Jan', 'The Sint-Jan'), meld: zeg('Hoor je dat? De klokken zijn vals', 'Hear that? The bells are out of tune'), kaart: [zeg('Valse klokken', 'Out of tune'), zeg(`Het beroemde klokkenspel van Hemony wordt pas in 1676 besteld. ${TEKEN.zeker} Welk wijsje er nu klinkt, is verzonnen. ${TEKEN.eigen}`, `The famous Hemony carillon is only ordered in 1676. ${TEKEN.zeker} The tune you hear now is made up. ${TEKEN.eigen}`)] },
  waag: { naam: 'waag', kop: zeg('De Waag', 'The Weigh House'), meld: zeg('Tussen de touwen door, als je durft', 'Between the ropes, if you dare'), kaart: [zeg('Zes schalen aan touwen', 'Six scales on ropes'), zeg(`Bij de bouw maakte Sijmen Beuck 24 leren kokers om de touwen. ${TEKEN.zeker} Waar elke schaal hing, is een gok. ${TEKEN.eigen}`, `Sijmen Beuck made 24 leather sleeves for the ropes. ${TEKEN.zeker} Where each pair hung is a guess. ${TEKEN.eigen}`)] },
  markt: { naam: 'markt', meld: zeg('Omhoog, naar het ooievaarsnest', 'Up, to the stork\'s nest') },
  open: { naam: 'open', kop: zeg('Terug naar nu', 'Back to today'), meld: zeg('De tijdpoort is open', 'The time gate is open'), kaart: [zeg('De tijdpoort', 'The time gate'), zeg(`Vlieg erdoor voor het vloed is, dan ben je weer thuis. ${TEKEN.eigen}`, `Fly through before high tide and you are home again. ${TEKEN.eigen}`)] },
  nest: { naam: 'nest' }, twaalf: { naam: 'twaalf' }, // geen tekst: het cijfer staat groot in beeld en rechtsboven staat wat je moet doen
  dicht: { naam: 'dicht' },
};
const TE_LAAT = zeg('Te laat: over de straat heen!', 'Too late: over the street!');
/** Bij deze delen zie je op een briefje hoe je ervoor staat. */
const TUSSENSTAND: Ding[] = ['raam', 'vis', 'kerk', 'waag', 'open'];

const P = TIJDPOORT, HART = new Vector3(P.x, P.h, -P.y), NEUS = new Vector3(P.naar[0], 0, -P.naar[1]).normalize(), SLUISHART = new Vector3(SLUIS.x, 1.5, -SLUIS.y), NESTHART = (([x, y]) => new Vector3(x, NEST.h + 2, -y))(RP(0, NEST.t)), r1 = new Vector3(), r2 = new Vector3();
/** Een rij getallen, om de kwart seconde een, op een moment ertussenin. */
const lees = (rij: readonly number[], tijd: number) => { const i = klem(tijd / PAS, 0, rij.length - 1), a = Math.floor(i), b = Math.min(rij.length - 1, a + 1); return rij[a] + (rij[b] - rij[a]) * (i - a); };

/** Hoe hoog het schip is met zijn mast plat op het dek, en de mensen erbij: meters vanaf het midden naar voren, en de hoogte boven de straat. */
const RUG: readonly (readonly [u: number, h: number])[] = [[-11.5, 1.1], [-10, 1.38], [-9, 1.44], [-8, 1.29], [-7, 0.8], [-6, 1.2], [-4.5, 1.2], [-4, 0.94], [-3, 0.94], [-2, 0.66], [-1, 0.53], [0, 0.31], [1, 0.17], [2, 0.5], [3, 0.9], [3.6, 1.15], [4.5, 1.2], [5.2, 0.6], [7.2, 0.63]];
export const rug = (u: number) => { if (u < RUG[0][0] || u > RUG.at(-1)![0]) return -1.1; let i = 1; while (RUG[i][0] < u) i++; const [a, p] = RUG[i - 1], [b, q] = RUG[i]; return p + ((q - p) * (u - a)) / (b - a); };
/** Waar een plek is ten opzichte van het schip: `u` naar voren, `v` opzij. */
const bijSchip = (x: number, y: number): [u: number, v: number] => { const [sx, sy, a] = hetSchip(), c = Math.cos(a), d = Math.sin(a), dx = x - sx, dy = y - sy; return [dx * c + dy * d, -dx * d + dy * c]; };
/** Hoe ver van het midden de deuren van de sluis nog ruimte laten, zo ver voorbij het draaipunt. */
const spleet = (u: number) => { const a = DEUR.hoek * TONEEL.deur, e = u - SLUIS.spil; return e < -0.3 || e > DEUR.lang * Math.cos(a) + 0.3 ? 9 : DEUR.opzij - klem(e, 0, DEUR.lang) * Math.tan(Math.min(a, 1.5)); };
/** Waar je in de Waag bent ten opzichte van een schaal: `l` langs de balk, `z` dwars erop. */
const bijSchaal = (i: number, x: number, y: number): [l: number, z: number] => { const [u, v, dwars] = SCHALEN[i], dx = x - WAAG.x, dy = y - WAAG.y, a = dx * WAAG.uy - dy * WAAG.ux - u, b = dx * WAAG.ux + dy * WAAG.uy - v; return dwars ? [a, b] : [b, a]; };

class Verhaal implements Vorm {
  // Elk kwart van een seconde: hoever je was, hoe vol het was en waar het schip was. Het water zakt nooit, het wacht alleen. Het schip is één stap vooruit berekend, zodat het tussen twee stappen vloeiend vaart.
  private weg: number[] = [0]; private nat: number[] = [0]; private vaar: number[] = [VERTREK, VERTREK + 1];
  private ver = 0; private tel = 0; private nu = 0; private top = 0; private tijd = 0; private tik = -1; private over = 1e9;
  private op = Object.fromEntries(DINGEN.map(d => [d, 1e9])) as Record<Ding, number>;
  private gehad = new Set<string>(); private raak: { tijd: number; i: number; k: number }[] = []; private straks: Voorval[] = [];

  begin() { this.weg = [0]; this.nat = [0]; this.vaar = [VERTREK, VERTREK + 1]; this.ver = this.tel = this.nu = this.top = this.tijd = 0; this.tik = -1; this.over = 1e9; for (const d of DINGEN) this.op[d] = 1e9; this.gehad.clear(); this.raak = []; this.straks = []; this.toon(0); }
  rust() { const T = TONEEL; T.aan = false; T.tijd = T.schip = T.mast = 0; T.zwaai.fill(0); T.hijs = T.nest = T.poort = T.open = T.twaalf = T.dicht = -1; zetGetij(0.1); }

  /** Hoe hard je de laatste seconde ging, langs de route. */
  private get vaart() { const w = this.weg, n = w.length - 1, k = Math.min(4, n); return k ? (w[n] - w[n - k]) / (k * PAS) : 12; }
  /** De schipper wil tegelijk met jou bij de boog zijn: wie hard gaat, laat hem doorvaren, en wie treuzelt laat hem wachten. Erna drijft hij uit tot in de kom achter de muur. */
  private vaarVerder() {
    const p = this.vaar.at(-1)!, v = (p - this.vaar.at(-2)!) / PAS, jij = Math.max(this.weg.length < 16 ? 11 : 6, this.vaart), nog = (BOOG - this.ver) / jij;
    const wil = Math.min(p > BIJBOOG + 5 ? 2.4 : klem((BIJBOOG + 5 - p) / Math.max(0.5, nog), 1.4, 5.2), (VAART.lang - 1 - p) * 0.35); return p + (v + klem(wil - v, -2.2 * PAS, 2.2 * PAS)) * PAS;
  }

  stap(s: number, tijd: number, deel: number): Voorval[] {
    const uit = this.straks; this.straks = []; this.nu = deel; this.top = Math.max(this.top, deel); this.tijd = tijd; if (s > this.ver && s <= BAAN.lengte + 10 && (s < this.ver + 120 || tijd > 12)) this.ver = s; // wie een stuk afsnijdt is er ook
    while (this.weg.length * PAS <= tijd) { this.weg.push(this.ver); this.nat.push(this.top); this.vaar.push(this.vaarVerder()); }
    const S = this.ver, op = this.op, peil = this.top, begin = (d: Ding, ander?: Partial<Voorval>) => { if (op[d] < 1e9) return; op[d] = tijd; const v = { ...VOORVAL[d]!, ...ander }; if (TUSSENSTAND.includes(d)) v.briefje = briefje(schema(d === 'open' ? S : BEGINT[d as keyof typeof BEGINT]) - deel); uit.push(v); };
    if (S >= BEGINT.mast && S < BEGINT.boog) begin('mast'); if (S >= BEGINT.boog) begin('boog'); if (S >= BEGINT.eb && peil < TIJ.keert) begin('eb'); if (S >= BEGINT.raam) begin('raam'); if (peil >= TIJ.keert && S > BEGINT.raam + 90 && S < BEGINT.vis - 50) begin('vloed'); if (S >= BEGINT.vis) begin('vis');
    if (S >= BEGINT.sluis) { // de sluiswachter begint te duwen als jij eraan komt, of eerder als het water al hoog staat
      const eerder = (peil - TIJ.sluit) * ACCU, straks = (DEUREN - S) / Math.max(9.3, this.vaart); if (op.sluis === 1e9) { const laat = sluit(Math.max(0, eerder) + straks) >= SLUITEN.over; if (laat) this.over = tijd; begin('sluis', laat ? { meld: TE_LAAT } : undefined); }
      else if (this.over === 1e9 && S < GEWELF - 12 && sluit(Math.max(tijd - op.sluis, eerder)) >= SLUITEN.over) { this.over = tijd; begin('toe'); }
    }
    if (S >= BEGINT.haven) begin('haven'); if (S >= BEGINT.kerk) begin('kerk'); if (S >= BEGINT.waag) begin('waag'); if (S >= BEGINT.markt && op.open === 1e9) begin('markt');
    if (S >= BEGINT.open || deel >= OPEN_OM) begin('open', S >= BEGINT.open ? { meld: zeg('De ooievaar wijst de weg', 'The stork shows the way') } : undefined); if (S >= BEGINT.nest) begin('nest'); if (deel >= SLAAT) begin('twaalf'); if (deel >= 1) begin('dicht');
    if (op.twaalf < 1e9) { const n = Math.min(SLAGEN, Math.floor((deel - SLAAT) * ACCU + 1e-6) + 1); if (n > this.tel) { this.tel = n; uit.push({ naam: 'slag', slagen: n, tel: SLAGEN - n + 1 }); } } else if (this.haast(deel) === 1 && tijd - this.tik >= 1) { this.tik = tijd; uit.push({ naam: 'tik' }); }
    this.toon(tijd); return uit;
  }
  terug(tijd: number, deel: number) {
    const n = Math.max(1, Math.floor(tijd / PAS) + 1); this.weg.length = this.nat.length = Math.min(n, this.weg.length); this.vaar.length = this.weg.length + 1; this.ver = this.weg.at(-1)!; for (const d of DINGEN) if (this.op[d] > tijd) this.op[d] = 1e9; if (this.over > tijd) this.over = 1e9;
    this.raak = this.raak.filter(r => r.tijd <= tijd); this.straks = []; this.nu = deel; this.top = Math.max(this.nat.at(-1)!, deel); this.tijd = tijd; this.tel = Math.max(0, Math.floor((deel - SLAAT) * ACCU) + 1); this.tik = -1; this.toon(tijd);
  }
  /** Hoe lang er al geduwd is, zonder de tijd dat de sluiswachter op jou wachtte. */
  private duwt(tijd: number, bezig: number) {
    const sinds = tijd - bezig + KIER; if (bezig <= KIER || this.over <= tijd || lees(this.weg, sinds) < GEWELF - 12) return bezig; let i = Math.ceil(sinds / PAS); while (i < this.weg.length && this.weg[i] < DEUREN + 6) i++; return KIER + Math.max(0, i < this.weg.length ? tijd - Math.max(sinds, i * PAS) : 0);
  }
  toon(tijd: number) {
    const T = TONEEL, sinds = (d: Ding) => (this.op[d] <= tijd ? tijd - this.op[d] : -1), peil = tijd >= (this.nat.length - 1) * PAS ? this.top : lees(this.nat, tijd);
    T.aan = true; T.tijd = tijd; T.schip = lees(this.vaar, tijd); T.mast = zacht(STRIJK.van, STRIJK.tot, T.schip); zetGetij(peil, this.duwt(tijd, Math.max(sinds('sluis'), (peil - TIJ.sluit) * ACCU))); T.hijs = sinds('sluis'); T.nest = sinds('nest'); T.poort = sinds('haven'); T.open = sinds('open'); T.twaalf = sinds('twaalf'); T.dicht = sinds('dicht');
    T.zwaai.fill(0); for (const r of this.raak) if (r.tijd <= tijd) { const t = tijd - r.tijd; T.zwaai[r.i] += r.k * Math.exp(-0.35 * t) * Math.sin(2.2 * t); }
  }
  /** Waar de lijn nu over de straat heen gaat, omdat de sluis dicht is. */
  get hef(): Hef | null { return TONEEL.aan && this.over <= this.tijd ? { van: 1030, tot: 1104, h: 6.4, deel: zacht(0, 1.2, this.tijd - this.over) } : null; }

  /** Het licht hoort bij de plek: wie doorvliegt ziet de zon sneller klimmen. Wie blijft hangen wacht op de klok. */
  licht(tijd: number): number { let p = 0; for (let i = 0; i < 6; i++) p += lees(this.weg, tijd - i * 0.4) / 6; return klem(Math.max(p / BAAN.lengte, (tijd / ACCU) * 0.85)); }
  klok(deel: number) { const v = getal(Math.max(0, Math.ceil(((1 - deel) * (TIJ.vloed - TIJ.eb) * 10) / VOET - 1e-6) / 10), 1); return zeg(`nog ${v} voet`, `${v} ft to go`); }
  readonly peil = true;

  door(was: Vector3, nu: Vector3) {
    if (TONEEL.open < 0.5 || TONEEL.dicht >= 0) return false; const a = r1.copy(was).sub(HART).dot(NEUS), b = r2.copy(nu).sub(HART).dot(NEUS); if (a === b || a > 0 === b > 0) return false; // van beide kanten goed
    return r1.copy(was).lerp(nu, a / (a - b)).distanceTo(HART) < P.straal * krimp() + 0.45;
  }
  doel(pos: Vector3) {
    if (TONEEL.open >= 0 && TONEEL.dicht < 0) return { doe: TONEEL.twaalf >= 0 ? zeg('Nu! Nog voor het vloed is', 'Now! Before the tide is in') : zeg('Voor het vloed is door', 'Before high tide, through'), wat: zeg('De tijdpoort', 'The time gate'), ver: pos.distanceTo(HART) };
    if (this.op.sluis <= this.tijd && this.ver < DEUREN) return { doe: this.over <= this.tijd ? zeg('De sluis is dicht: eroverheen', 'The lock has closed: go over') : zeg('Erdoor voor de deuren dicht zijn', 'Through, before the doors close'), wat: zeg('De Donkere Sluis', 'The Donkere Sluis'), ver: pos.distanceTo(SLUISHART) };
    if (this.ver >= BEGINT.markt) return { doe: zeg('Omhoog langs het dak', 'Up along the roof'), wat: zeg('Het ooievaarsnest', 'The stork’s nest'), ver: pos.distanceTo(NESTHART) }; return null;
  }
  /** Van alles duwt je een beetje, maar er is nooit iets waar je tegen te pletter vliegt: het schip tilt je op, de sluisdeuren drukken je naar het midden en voor een dichte sluis stijg je vanzelf. */
  duw(t: Toestand) {
    const x = t.pos.x, y = -t.pos.z; let raak = false;
    if (t.pos.y < 2.2 && this.ver < BOOG + 60) { const [u, v] = bijSchip(x, y), h = rug(u) + 0.35; if (Math.abs(v) < 2.1 && t.pos.y < h) { t.pos.y = h; t.vel.y = Math.max(t.vel.y, 1.5); raak = true; } }
    const [u, v] = inSluis(x, y), U = Math.abs(u);
    if (Math.abs(v) < 3.5 && U < 20) {
      if (this.over <= this.tijd && U > SLUIS.half + 0.3) { const h = 4.6 - 0.45 * (U - 9); if (t.pos.y < h) { const op = Math.min(h - t.pos.y, 0.09); t.pos.y += op; t.vel.y = Math.max(t.vel.y, 5.4); raak = op > 0.01; } }
      const r = Math.max(0, spleet(u) - 0.3); if (t.pos.y < DEUR.top + 0.3 && Math.abs(v) > r && r < 3) { const k = (v < 0 ? -1 : 1) * r - v, c = Math.cos(SLUIS.hoek), s = Math.sin(SLUIS.hoek); t.pos.x += s * k; t.pos.z += c * k; const w = t.vel.x * s + t.vel.z * c; t.vel.x -= s * w; t.vel.z -= c * w; raak = true; }
    }
    if (Math.hypot(x - WAAG.x - 2, y - WAAG.y - 6.3) < 10 && t.pos.y < BALANS.h) this.touwen(t, x, y); return raak;
  }
  /** Wie een touw raakt zet de schaal aan het zwaaien. Dat kost niets, maar tussen de touwen door telt dan niet. */
  private touwen(t: Toestand, x: number, y: number) {
    for (let i = 0; i < SCHALEN.length; i++) {
      const [l, z] = bijSchaal(i, x, y), bak = l < 0 ? 0.1 : 0.38, f = (BALANS.h - 0.14 - t.pos.y) / (BALANS.h - 0.14 - bak); if (f < 0 || f > 1 || Math.abs(Math.abs(l) - BALANS.arm) > 0.355 * f + 0.2 || Math.abs(z) > 0.46 * f + 0.2) continue;
      const was = this.raak.filter(r => r.i === i).at(-1); if (was && this.tijd - was.tijd < 1.2) continue; const dwars = SCHALEN[i][2], snel = dwars ? t.vel.x * WAAG.ux - t.vel.z * WAAG.uy : t.vel.x * WAAG.uy + t.vel.z * WAAG.ux; this.raak.push({ tijd: this.tijd, i, k: (snel < 0 ? -1 : 1) * klem(Math.abs(snel) * 0.018, 0.05, 0.17) });
      this.straks.push({ naam: 'touw', meld: was ? undefined : zeg('Je raakt een touw: daar gaat de schaal', 'You hit a rope: there goes the scale') });
    }
  }
  knap(t: Toestand) {
    const x = t.pos.x, y = -t.pos.z, h = t.pos.y, doe = (id: string, naam: string, punten: number) => { this.gehad.add(id); return { naam, punten }; }, mag = (id: string) => !this.gehad.has(id), bij = (a: number, b: number, r: number) => Math.hypot(x - a, y - b) < r;
    if (mag('mast') && TONEEL.mast > 0.95 && this.ver < BOOG + 40) { const [u, v] = bijSchip(x, y); if (u > -8 && u < 6 && Math.abs(v) < 1.7 && h - rug(u) < 2) return doe('mast', zeg('Vlak over de mast', 'Right over the mast'), 200); }
    if (mag('huis') && h < 3.2 && bij(-228, -269.3, 2)) return doe('huis', zeg('Onder het huis door', 'Under the house'), 200);
    if (mag('hal') && h < 2.6 && bij(-47.05, -195.2, 2.2)) return doe('hal', zeg('Onder het dak van de Visbanken', 'Under the fish stall roof'), 200);
    if (mag('sluis') && h < DEUR.top) { const [u, v] = inSluis(x, y); if (Math.abs(v) < DEUR.opzij && u > SLUIS.spil + 1 && u < SLUIS.half) return TONEEL.deur > 0.58 ? doe('sluis', zeg('Op het nippertje door de sluis', 'Through the lock by a hair'), 500) : doe('sluis', zeg('Door de Donkere Sluis', 'Through the Donkere Sluis'), 300); }
    if (mag('kraan') && TONEEL.hijs >= 0 && h < hijst(this.tijd).h - 0.45 && bij(KRAAN.punt[0], KRAAN.punt[1], 1.7)) return doe('kraan', zeg('Onder de last door', 'Under the load'), 300);
    if (mag('brug') && h < 2.4 && bij(158.7, 57.8, 1.8)) return doe('brug', zeg('Onder de Stoofsteegbrug door', 'Under the Stoofsteeg bridge'), 200);
    if (h > 0.7 && h < 3.2) for (const i of [0, 1]) if (mag(`schaal${i}`)) { const [l, z] = bijSchaal(i, x, y); if (Math.abs(z) < 0.35 && Math.abs(l) < 0.86) { const eerste = mag(`schaal${1 - i}`); return doe(`schaal${i}`, eerste ? zeg('Tussen de touwen door', 'Between the ropes') : zeg('Door allebei de schalen', 'Through both scales'), eerste ? 300 : 500); } }
    if (mag('schavot') && h < 3.5) { const [a, b] = RP(0, 36.5); if (bij(a, b, 2)) return doe('schavot', zeg('Onder het schavot door', 'Under the scaffold'), 300); }
    return null;
  }
  get winst() { return this.nu >= SLAAT || TONEEL.twaalf >= 0 ? 0 : TELLEN; }
  haast(deel: number): 0 | 1 | 2 { return deel >= SLAAT ? 2 : deel >= 0.8 ? 1 : 0; }
  readonly kop = { thuis: zeg('Op tijd thuis', 'Home in time'), accu: zeg('Te laat', 'Too late') };
  readonly tekst = { winst: zeg(`Het water wacht ${TELLEN} tellen`, `The water waits ${TELLEN} s`), bijna: zeg('Bijna vloed. Naar de tijdpoort!', 'Almost high tide. To the time gate!'), over: zeg('Het is vloed. De tijdpoort is dicht', 'High tide. The time gate has closed'), opnieuw: zeg('Probeer het nog eens', 'Try again'), slot: zeg('Tijdpoort', 'Time gate'), merk: zeg('Op tijd', 'On time') };
}
export const VERLOOP = new Verhaal();
