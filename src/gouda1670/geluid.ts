// Hoe Gouda in 1670 klinkt, live gemaakt: een leeuwerik en een koekoek buiten de muur, hoeven op het jaagpad, vuur in de oven, water dat door de sluis perst, touwen en gewichten in de Waag, en een klokkenspel dat vals staat.
// Dit weten we (Bronnenboek 1670): de zestien klokken van Thomas Both (1591) waren zo slecht gestemd dat een orgelmaker moest helpen; de visafslag begon met een klok; en een bakker blies op een koehoorn als het brood klaar was (Jan Steen, 1658). Goudse straatroepen heeft niemand opgeschreven, dus wat je hoort roepen is niet te verstaan. Al het andere is eigen keuze.
import { maakLijn } from '../stad/leven';
import { DING } from '../stad/straat';
import { Geluid as Toen, naarLijn, type Plek3 } from '../gouda1450/geluid';
import { kijk, TIJD } from './spel/sprongpad';
import { GANZEN, HONDEN, KADEROND, KIPPEN, KOEIEN, VOGELS } from './stad/dierplan';
import { KRAAN } from './stad/haven';
import { MOLENS } from './stad/molens';
import { BOOG } from './stad/muren';
import { NEST, RP } from './stad/raadhuis';
import { OVEN, PIJPMAKER, POORTHUIS } from './stad/raam';
import { hetSchip, jaagpaard } from './stad/schepen';
import { inSluis, SLUIS } from './stad/sluis';
import { klem, TIJ, TONEEL, zacht } from './stad/toneel';
import { WAAG, WP } from './stad/waag';

type Plaats = readonly [x: number, y: number, h: number, ver: number];
const op = (l: readonly (readonly number[])[], h: number, ver: number): Plaats[] => l.map(([x, y]) => [x, y, h, ver]), SCHAAL = WP(0, 6.6), { random } = Math;
/** Waar elk geluid vandaan komt (oost, noord, hoogte) en tot hoeveel meter je het hoort. De plek die het hardst klinkt telt. */
export const PLEK = {
  stemmen: [[45, 45, 1.5, 88], [-49, -194, 1.5, 58], [...SCHAAL, 1.5, 32], [82, -176, 1.5, 36], ...op([[-290, -207], [-236, -284]], 1.5, 34), [-113, -268, 1.5, 48], [122, -142, 1.5, 40], [165, 60, 1.5, 44]],
  sluis: [[SLUIS.x, SLUIS.y, -0.5, 46]], vuur: [[OVEN.x, OVEN.y, 1, 46]], leeuwerik: [[-566, 4, 34, 175]], koekoek: [[-640, -130, 8, 330]],
  zwaluw: [[48, -85, 34, 150], [-424, 44, 10, 95], [...SCHAAL, 18, 62], [...RP(0, 16), 24, 70]],
  koe: KOEIEN.map(([x, y]) => [x, y, 1.2, x > 0 ? 62 : 84] as const), kip: op([...KIPPEN, RP(0, 36.5)], 0.4, 28), gans: op(GANZEN, 0.5, 42), hond: op(HONDEN, 0.5, 40), eend: VOGELS.filter(v => v.soort === DING.eend).map(v => [v.x, v.y, -1, 34] as const),
  ooievaar: [[...RP(0, NEST.t), NEST.h + 1, 72]], pot: [[-240, -288, 1, 36]], pijp: [[PIJPMAKER.x, PIJPMAKER.y, 1, 30]], wiek: MOLENS.map(m => [m.x, m.y, 9, 125] as const), kraan: [[KRAAN.x, KRAAN.y, 6, 62]],
  roep: [[-49, -194, 1.5, 54], [48, 50, 1.5, 70], [84, -180, 1.5, 48]], beitel: [[...WP(-3, 17.2), 1, 62]], straat: [[48, 79, 0.2, 46]], schaal: [[...SCHAAL, 2, 30]],
  // en vier mensen die hier volgens de huizenboeken echt werkten: een bakker in de Stoofsteeg (1662), een kuiper op de Molenwerf (1661), een timmerman aan het begin van het Raam (1672) en een stoelendraaier verderop (1657)
  hoorn: [[142, 48, 2, 85]], kuiper: [[126, -183, 1, 66]], zaag: [[-350, -93, 1, 58], [-141, -306, 1, 66]], toren: [[48, -85, 36, 330]],
} satisfies Record<string, readonly Plaats[]> as Record<string, readonly Plaats[]>;
/** Langs deze lijnen ligt het water waar je overheen komt: de Gouwe en het Raam, achter het Raam, de Vismarkt met de Haven, en achter de kerk langs. */
const NAT: [number, number][][] = [
  [[-640, -130], [-556, -34], [-519, 13], [-474, 51], [-418, 39], [-370, 3], [-327, -38], [-359, -82], [-345, -133], [-308, -179], [-268, -225], [-228, -262]], [[-180, -299], [-137, -316]],
  [[-114, -232], [-87, -220], [-38, -187], [3, -144], [34, -145], [52, -160], [96, -196], [130, -256]], [[134, -165], [129, -140], [147, -107], [177, -64], [194, -14], [170, 40], [139, 91], [96, 132], [78, 131]],
];
export type Bron = 'water' | 'hoef' | 'slee' | 'schip' | 'stemmen' | 'sluis' | 'vuur' | 'leeuwerik' | 'koekoek' | 'zwaluw' | 'koe' | 'kip' | 'gans' | 'hond' | 'eend' | 'ooievaar' | 'pot' | 'pijp' | 'wiek' | 'kraan' | 'roep' | 'beitel' | 'straat' | 'schaal' | 'hoorn' | 'kuiper' | 'zaag' | 'toren';
/** De voerman rijdt met zijn slede rondjes om het stadhuis; zijn paard loopt anderhalve meter voor het midden uit. */
const RONDJE = maakLijn(KADEROND.map(([x, y]) => [x, -y])), SLEE = 1.15, sleepaard = (klok: number): Plaats => { const i = 2 * (Math.round((klok * SLEE + 1.55) / RONDJE.stap) % (RONDJE.p.length / 2)); return [RONDJE.p[i], -RONDJE.p[i + 1], 0.3, 52]; };
/** Hoe hard je iets hoort op deze plek, van 0 tot 1, en waar het vandaan komt. `klok` is de klok van de stad. */
export function hoort(b: Bron, p: Plek3, klok = 0): { v: number; x: number; z: number } {
  if (b === 'water') return { v: Math.max(0, 1 - Math.min(...NAT.map(l => naarLijn(p.x, -p.z, l))) / 22) * Math.max(0, 1 - p.y / 15), x: p.x, z: p.z };
  const rijdt = (q: readonly number[], h: number, ver: number): Plaats => [q[0], q[1], h, ver], uit = { v: 0, x: p.x, z: p.z };
  for (const [x, y, h, ver] of b === 'hoef' ? [rijdt(jaagpaard(TONEEL.tijd), 0.3, 72)] : b === 'schip' ? [rijdt(hetSchip(), 1, 44)] : b === 'slee' ? [sleepaard(klok)] : PLEK[b]) { const v = Math.max(0, 1 - Math.hypot(p.x - x, (p.y - h) * 1.3, p.z + y) / ver) ** 2; if (v > uit.v) { uit.v = v; uit.x = x; uit.z = -y; } }
  return uit;
}
/** Hoeveel steen er om je heen zit, van 0 (buiten) tot 1 (midden in het gewelf van de Donkere Sluis). Daar hoor je je eigen motor terug. */
export function overwelfd(p: Plek3): number {
  const x = p.x, y = -p.z, h = p.y, in_ = (d: number, a: number, b: number) => zacht(a - 1, a + 2, d) * (1 - zacht(b - 2, b + 1, d)), [u, v] = inSluis(x, y); let uit = Math.abs(v) < SLUIS.b + 0.7 && h < 2.5 ? in_(u, -SLUIS.half, SLUIS.half) : 0;
  const langs = (q: { x: number; y: number }, ux: number, uy: number) => [(x - q.x) * ux + (y - q.y) * uy, Math.abs((x - q.x) * uy - (y - q.y) * ux)];
  { const [l, z] = langs(BOOG, Math.cos(BOOG.hoek), Math.sin(BOOG.hoek)); if (z < BOOG.b / 2 + 0.5 && h < BOOG.top + 0.5) uit = Math.max(uit, 0.8 * in_(l, -2.4, 2.4)); }
  { const [l, z] = langs(POORTHUIS, POORTHUIS.ux, POORTHUIS.uy); if (z < POORTHUIS.half + 0.5 && h < POORTHUIS.hoog + 0.4) uit = Math.max(uit, 0.85 * in_(l, 0, POORTHUIS.diep)); }
  { const [l, z] = langs(WAAG, WAAG.ux, WAAG.uy); if (z < WAAG.half && h < 8) uit = Math.max(uit, 0.6 * in_(l, 0, WAAG.diep)); } return uit;
}

/** De zestien klokken van Thomas Both: halve tonen boven de laagste, en hoeveel honderdsten van een halve toon ze ernaast zitten. Dat ze vals waren staat vast, hoe vals elke klok was heeft niemand opgeschreven. */
export const KLOKKEN: readonly (readonly [halve: number, cent: number])[] = [[0, 12], [2, -31], [4, 24], [5, -46], [7, 8], [9, 38], [10, -22], [11, 51], [12, -9], [14, -37], [16, 29], [17, 58], [19, -14], [21, 41], [22, -52], [24, 33]];
/** Een verzonnen wijsje: op welke tel, welke klok, hoe hard. Zes klokken eronder geven de maat. */
export const WIJS: readonly (readonly [tel: number, klok: number, hard: number])[] = [
  ...([[0, 9], [1, 13], [2, 13], [3, 12], [4, 11], [5, 10], [6, 9], [8, 11], [9, 12], [10, 13], [11, 14], [12, 13], [13, 12], [14, 11], [16, 10], [17, 11], [18, 12], [19, 10], [20, 9], [21, 8], [22, 9]] as const).map(([t, k]) => [t, k, 1] as const),
  ...([[0, 1], [2, 5], [4, 3], [6, 1], [8, 3], [10, 5], [12, 6], [14, 3], [16, 0], [18, 4], [20, 5], [22, 1]] as const).map(([t, k]) => [t, k, 0.7] as const),
].sort((a, b) => a[0] - b[0]);
const LAAGSTE = 330, TEL = 0.26, UREN = 9;

export class Geluid extends Toen {
  private echo!: GainNode; private rij: { op: number; doe: () => void }[] = []; private oor: Plek3 = { x: 0, y: 1e4, z: 0 }; private was: Record<string, number> = {}; private tel: Record<string, number> = {}; private sprong = -9;

  protected override bouw(c: AudioContext) {
    super.bouw(c); this.bed.stroom = this.laag(this.ruisB, 760); this.bed.spuit = this.laag(this.ruisB, 2300, 'lowpass', 0.3); this.bed.vuur = this.laag(this.ruisB, 185); this.echo = c.createGain(); this.echo.gain.value = 0; this.vol.connect(this.echo).connect(this.galm);
  }
  /** Zet iets klaar voor straks. Zo ontstaan de noten een voor een, en klinken ze zo hard als hoort bij de plek waar je dan bent. */
  private straksDoen(over: number, doe: () => void) { this.rij.push({ op: this.c!.currentTime + over, doe }); }
  private werkAf() { const nu = this.c!.currentTime; this.rij = this.rij.filter(r => (r.op > nu ? true : (r.doe(), false))); }

  /** De motor klinkt hier zachter dan in de stad van nu: er is te veel te horen om eroverheen te brommen. */
  override volg(vliegt: boolean, vaart: number, bocht: number, nabij: number, dreun = 0) { super.volg(vliegt, vaart, bocht, nabij, dreun); if (this.c) this.zet(this.vol.gain, vliegt && this.aan ? 0.28 : 0); }

  /** Zo hard klinkt iets uit de toren op de plek waar je nu bent. */
  private toren(hard: number) { return hard * Math.sqrt(hoort('toren', this.oor).v); }
  /** Het klokkenspel, vanaf een tel tot een tel. */
  private speelt(van: number, tot: number, hard: () => number, over = 0) { for (const [tel, k, h] of WIJS) if (tel >= van && tel < tot) this.straksDoen(over + (tel - van) * TEL, () => { const [halve, cent] = KLOKKEN[k]; this.klok(LAAGSTE * 2 ** ((halve + cent / 100) / 12), hard() * h); }); }

  private druppel(over: number, hard: number, kant: number, f = 620 + 500 * random()) { this.los({ van: f, naar: f * 2.1, duur: 0.055, hard, kant, over, q: 1, galm: true }); this.los({ ruis: true, van: 2400, naar: 1500, duur: 0.02, hard: hard * 0.5, kant, over, q: 2 }); }
  /** Een ijzeren gewicht dat op de schaal of op de vloer komt. */
  private ijzer(over: number, hard: number, kant: number, f = 560 + 240 * random()) { this.los({ van: f, naar: f * 0.99, duur: 0.5, hard: 0.5 * hard, kant, over, q: 11, galm: true }); this.los({ van: f * 2.76, naar: f * 2.74, duur: 0.22, hard: 0.3 * hard, kant, over, q: 11 }); this.los({ van: 130, naar: 58, duur: 0.13, hard: 1.6 * hard, kant, over }); }
  /** Aardewerk dat tegen elkaar tikt. */
  private scherf(over: number, hard: number, kant: number, f = 900 + 1000 * random()) { this.los({ van: f, naar: f * 0.99, duur: 0.17, hard, kant, over, q: 9, galm: true }); this.los({ van: f * 2.71, naar: f * 2.68, duur: 0.07, hard: 0.45 * hard, kant, over, q: 9 }); }
  /** Hout onder spanning: het haakt en schiet weer los, twintig tot vijftig keer per seconde, en de plank klinkt mee. */
  private hout(over: number, hz: number, hard: number, kant = 0, duur = 0.6, f = 22 + 12 * random()) { for (const [b, h, q] of [[hz * 2.3, 1, 5], [hz * 5.1, 0.7, 6]]) this.los({ van: f, naar: f * (1.3 + 0.7 * random()), duur, hard: hard * h, kant, vorm: 'sawtooth', band: b, q, over, aan: 0.35 + 0.4 * random(), galm: true }); }
  /** Water dat aanzwelt en weer wegtrekt. */
  private golf(over: number, van: number, naar: number, hard: number, duur: number, top = 0.5) { this.los({ ruis: true, donker: true, van, naar, duur, hard: 0.7 * hard, kant: 0, q: 0.9, over, aan: top, galm: true }); }
  /** De ooievaar klappert met zijn snavel: eerst traag, dan steeds sneller. */
  private klepper(over: number, hard: number, kant: number, n = 24) { for (let i = 0, t = over; i < n; i++) { t += 0.15 - 0.085 * Math.sin((Math.PI * (i + 1)) / n); this.los({ ruis: true, van: 1950, naar: 1500, duur: 0.024, hard, kant, over: t, q: 5, galm: true }); this.los({ van: 1180, naar: 940, duur: 0.03, hard: 0.32 * hard, kant, over: t, q: 4 }); } }
  private handbel(over: number, hard: number, kant: number, n: number) { for (let i = 0; i < n; i++) for (const [f, h, d] of [[1180, 1, 0.5], [2420, 0.55, 0.3], [3760, 0.3, 0.16]]) this.los({ van: f * (i % 2 ? 1 : 1.006), naar: f * 0.998, duur: d, hard: hard * h, kant, over: over + i * 0.19, q: 7, galm: true }); }
  /** De koehoorn van de bakker: een korte en een lange stoot. */
  private hoorn(hard: number, kant: number) { for (const [o, d] of [[0, 0.5], [0.72, 1.25]]) for (const [f, q] of [[470, 2.2], [1150, 3]]) this.los({ van: 226, naar: 233, duur: d, hard: f > 1000 ? 0.4 * hard : hard, kant, over: o, vorm: 'sawtooth', band: f, q, aan: true, galm: true }); }
  /** Twee houten deuren die tegen elkaar slaan, met het water erachter. */
  private slaatDicht(hard: number, kant: number) { this.los({ van: 84, naar: 38, duur: 0.9, hard, kant, q: 0.8, galm: true }); this.los({ ruis: true, van: 950, naar: 95, duur: 1, hard: 0.8 * hard, kant, q: 0.9, galm: true }); this.hout(0.38, 130, 0.9 * hard, kant, 0.8); }

  /** De sprong naar 1670: niets valt om, maar elk huis op de Markt verandert. Zodra de golf voorbij is hoor je de valse klokken, en dan de stad waar je achteruit overheen vliegt. */
  override tijdreis(t: number) {
    const om = this.vertrek(t); if (!om) return; if (t < 0.1) this.rij = []; this.sprong = this.c!.currentTime; this.werkAf();
    if (t > TIJD.golf && t < TIJD.golfAf && random() < 0.13) this.los({ ruis: true, van: 460 + 1100 * random(), naar: 230, duur: 0.05 + 0.08 * random(), hard: 0.3, kant: random() * 1.6 - 0.8, q: 3.4, galm: true }); // luiken, planken en dakpannen die op hun plek schuiven
    if (om(TIJD.golfAf - 1)) this.speelt(0, 24, () => 0.02 + this.toren(0.12)); if (om(TIJD.weg - 0.4)) this.golf(0, 190, 560, 0.75, 6.4, 0.3);
    if (t > TIJD.golfAf - 0.6) { const b = kijk(t), dx = b.naar.x - b.pos.x, dz = b.naar.z - b.pos.z; this.rondom(b.pos, Math.atan2(-dx, -dz), t); }
  }

  /** Wat er onderweg gebeurt hoor je ook. De namen komen uit het verhaal (spel/verloop.ts). */
  override voorval(naam: string, slagen = 0) {
    if (!this.klaar()) return; const kraak = this.hout.bind(this), golf = this.golf.bind(this), roep = this.roep.bind(this), R = (a: number, b: number) => a + (b - a) * random();
    if (naam === 'mast') { roep(0.1, 150, -0.3); roep(1.7, 178, 0.1); for (let i = 0; i < 5; i++) kraak(0.5 + i * 0.85, 250 - 26 * i, 0.7, -0.15, 0.8); for (let i = 0; i < 16; i++) this.los({ van: R(1200, 1700), naar: 980, duur: 0.04, hard: 0.06, kant: -0.2, q: 6, over: 0.7 + i * 0.19 + R(0, 0.06), galm: true }); } // de mast zakt, het touw loopt door de blokken
    else if (naam === 'boog') { golf(0, 170, 420, 0.9, 2.6); roep(0.3, 142, -0.4); roep(1, 142, 0.4, 0.05); roep(1.8, 190, 0.2); }
    else if (naam === 'eb') { golf(0, 720, 150, 0.8, 2.8, 0.25); for (let i = 0; i < 9; i++) this.druppel(0.15 + i * 0.2 + R(0, 0.08), 0.1 * (1 - i / 12), R(-0.7, 0.7), 1050 - 62 * i); }
    else if (naam === 'raam') { golf(0, 110, 340, 0.9, 2.4, 0.35); for (let i = 0; i < 7; i++) this.scherf(0.2 + i * 0.21 + R(0, 0.09), R(0.05, 0.09), R(-0.6, 0.6)); roep(1.5, 165, -0.3); }
    else if (naam === 'vloed') { golf(0, 120, 760, 1.3, 3.4, 0.6); for (const o of [0, 0.36, 1.2, 1.56]) this.los({ van: 78, naar: 46, duur: 0.2, hard: 0.5, kant: 0, over: o, q: 0.8 }); this.klok(147, 0.1, 0.1); this.klok(139, 0.08, 1.3); }
    else if (naam === 'vis') { this.handbel(0, 0.075, 0.2, 8); for (const [o, f, k] of [[0.9, 168, -0.5], [1.7, 236, 0.5], [2.5, 150, 0.1], [3.2, 205, -0.3]]) roep(o, f, k, 0.12); } // met een klok begon de visafslag
    else if (naam === 'sluis') { for (let i = 0; i < 6; i++) kraak(0.1 + i * 0.75, 78 + 24 * (i % 3), 1.3, i % 2 ? 0.25 : -0.25, 0.9); roep(0.2, 158, 0.3, 0.14); roep(1.1, 176, 0.3, 0.14); for (const o of [0, 0.34, 1.1, 1.44]) this.los({ van: 76, naar: 46, duur: 0.18, hard: 0.42, kant: 0, over: o, q: 0.8 }); }
    else if (naam === 'toe') { this.klok(147, 0.13); this.klok(139, 0.11, 0.5); roep(0.1, 200, 0, 0.15); roep(0.8, 214, 0, 0.13); golf(0, 240, 1100, 1.2, 2); }
    else if (naam === 'haven') { for (let i = 0; i < 5; i++) kraak(0.2 + i * 0.8, 150 + 36 * (i % 2), 0.9, 0.3, 0.6); for (let i = 0; i < 12; i++) this.los({ van: 1300, naar: 820, duur: 0.03, hard: 0.09, kant: 0.3, q: 5, over: 0.3 + i * 0.3, galm: true }); roep(0.5, 152, 0.4); roep(2.4, 190, -0.2); } // de pal tikt achter het rad van de kraan
    else if (naam === 'kerk') { this.speelt(0, 24, () => this.toren(0.2)); for (let i = 0; i < UREN; i++) this.straksDoen(24 * TEL + 1.6 + i * 2.05, () => { const v = this.toren(0.3); this.klok(247, 0.7 * v); this.klok(123.5, 0.42 * v); }); } // eerst het wijsje, dan slaat het negen uur
    else if (naam === 'waag') { for (const [o, k] of [[0.1, -0.4], [0.9, 0.3], [1.7, -0.1]]) this.ijzer(o, 0.11, k); for (let i = 0; i < 4; i++) kraak(0.4 + i * 0.7, 230 + 60 * (i % 2), 0.6, i % 2 ? 0.4 : -0.4); roep(0.6, 140, 0.3); roep(1.5, 146, 0.3); }
    else if (naam === 'markt') { for (const [o, f, k] of [[0.1, 172, 0.4], [0.7, 232, -0.4], [1.4, 158, 0.1]]) roep(o, f, k, 0.1); golf(0, 230, 980, 0.7, 2); }
    else if (naam === 'nest') { this.klepper(0, 0.26, 0.1); for (let i = 0; i < 9; i++) this.los({ ruis: true, van: 360, naar: 170, duur: 0.22, hard: 0.34, kant: 0.1 + 0.04 * i, q: 0.9, over: 0.5 + i * 0.37 }); }
    else if (naam === 'twaalf') golf(0, 110, 560, 1.1, 2.8, 0.6);
    else if (naam === 'slag') { super.voorval(naam, slagen); golf(0, 170 + 25 * slagen, 340 + 80 * slagen, 0.15 + 0.06 * slagen, 0.98); } // bij elke tel komt het water hoger
    else if (naam === 'tik') { this.druppel(0, 0.2, this.wissel() ? 0.25 : -0.25, this.was.tik > 0 ? 780 : 640); this.los({ van: 74, naar: 48, duur: 0.13, hard: 0.2, kant: 0, q: 0.8 }); } // druppels in plaats van een uurwerk, met je eigen hartslag erdoor
    else if (naam === 'touw') { this.los({ van: 98, naar: 84, duur: 0.9, hard: 0.5, kant: 0, vorm: 'triangle', band: 190, q: 1.1, galm: true }); kraak(0.08, 260, 0.9); kraak(0.7, 220, 0.6); this.ijzer(0.22, 0.09, 0.3); this.ijzer(0.5, 0.06, -0.3); }
    else super.voorval(naam, slagen);
  }
  private wissel() { this.was.tik = -(this.was.tik ?? 1); return this.was.tik > 0; }

  override omringd(oog: { pos: Plek3; yaw: number } | null, tijd = 0) {
    const c = this.c; if (!c) return; const aan = !!oog && this.aan; if (!this.uit) { if (!aan) return; this.bouw(c); } if (!oog && c.currentTime - this.sprong < 0.3) return; // tijdens de sprong vlieg je nog niet, maar klinkt de stad al wel
    this.zet(this.uit!.gain, aan ? 1 : 0, 0.5); if (!aan) { this.rij = []; this.was.deur = this.was.mast = 9; this.zet(this.echo.gain, 0, 0.2); return; }
    this.zet(this.echo.gain, 2.4 * overwelfd(oog!.pos), 0.12); this.rondom(oog!.pos, oog!.yaw, tijd); this.werkAf();
  }

  /** Alles wat je om je heen hoort op een plek in de stad. `klok` is de klok van de stad. */
  private rondom(p: Plek3, yaw: number, klok: number) {
    const nu = this.c!.currentTime, T = TONEEL, wolk = 0.7 + 0.3 * Math.sin(nu * 1.7) * Math.sin(nu * 0.63), R = (a: number, b: number) => a + (b - a) * random(); this.oor = p; const hoe = (b: Bron) => { const q = hoort(b, p, klok); return { v: q.v, k: this.kant(p, yaw, q.x, q.z) }; };
    const om = (b: Bron, rust: number, doe: (v: number, k: number) => void, naam: string = b, hard = 1) => { const { v, k } = hoe(b); if (this.beurt(naam, v * hard, rust)) doe(v * hard, k); }, over = (naam: string, v: number, grens: number) => { const was = this.was[naam] ?? 9; this.was[naam] = v; return was < grens && v >= grens; };

    // wat altijd doorklinkt: stemmen, water, het vuur, en het water dat door de Donkere Sluis perst; hoe verder de deuren dicht zijn, hoe feller het spuit
    const water = hoort('water', p).v, sluis = hoe('sluis'), stroom = Math.sqrt(klem(Math.abs(T.haven - TIJ.stad) / 0.9)) * (T.deur > 0.97 ? 0.14 : 1), vuur = hoe('vuur');
    for (const [b, v] of [['markt', 0.19 * hoort('stemmen', p).v], ['water', 0.07 * water * wolk], ['stroom', 0.62 * sluis.v * stroom * (1 - 0.5 * T.deur)], ['spuit', 0.34 * sluis.v * stroom * T.deur], ['vuur', 1.1 * vuur.v * (0.8 + 0.2 * Math.sin(nu * 9.1) * Math.sin(nu * 3.7))]] as const) this.zet(this.bed[b].gain, v, 0.25);
    if (this.beurt('klots', water, R(0.35, 1.5))) { const k = R(-0.7, 0.7), f = R(360, 620); this.los({ ruis: true, van: f, naar: 0.5 * f, duur: R(0.12, 0.22), hard: R(0.1, 0.26) * water, kant: k, q: 2.5 }); if (random() < 0.4) this.los({ van: f * 1.1, naar: f * 1.9, duur: 0.06, hard: 0.05 * water, kant: k, over: 0.09 }); }
    om('vuur', R(0.05, 0.42), (v, k) => this.los({ ruis: true, van: R(2400, 4400), naar: 1700, duur: R(0.012, 0.035), hard: R(0.12, 0.34) * v, kant: k + R(-0.15, 0.15), q: 2.6 }), 'knetter');

    // vogels
    om('leeuwerik', 1.04, (v, k) => { const m = Array.from({ length: 2 + Math.floor(3 * random()) }, () => [R(2700, 4900), R(0.74, 1.3)]); for (let i = 0; i < 11; i++) { const [f, g] = m[i % m.length]; this.los({ van: f, naar: f * g, duur: R(0.05, 0.075), hard: 0.022 * Math.sqrt(v), kant: k, band: 3700, q: 0.5, over: i * 0.094 }); } });
    om('koekoek', (this.tel.koek = (this.tel.koek ?? 0) % 7) === 6 ? 7 : 1.25, (v, k) => { this.tel.koek++; const h = 0.085 * Math.sqrt(v); this.los({ van: 672, naar: 660, duur: 0.19, hard: h, kant: k, q: 1, aan: true, galm: true }); this.los({ van: 548, naar: 534, duur: 0.3, hard: h, kant: k, q: 1, over: 0.3, aan: true, galm: true }); });
    om('zwaluw', R(1.5, 4.6), v => { const k = R(-0.8, 0.8), zij = k > 0 ? -1 : 1; for (let i = 0, n = 1 + Math.floor(3 * random()); i < n; i++) { const f = R(4900, 6000), d = R(0.4, 0.7); for (const b of [1, 1.033]) this.los({ van: f * 1.13 * b, naar: f * 0.88 * b, duur: d, hard: 0.011 * Math.sqrt(v), kant: k + zij * 0.3 * i, band: f, q: 0.6, over: i * R(0.13, 0.3), aan: true }); } });
    om('ooievaar', R(6, 11), (v, k) => this.klepper(0, 0.2 * Math.sqrt(v), k, 20)); om('gans', 1.6 + 3 * random(), (v, k) => this.gak(v, k));
    om('eend', R(2.2, 5.5), (v, k) => { for (let i = 0, n = 3 + Math.floor(4 * random()); i < n; i++) this.los({ van: 345, naar: 268, duur: 0.13, hard: 0.16 * v * (1 - 0.13 * i), kant: k, vorm: 'sawtooth', band: 1450, q: 2.2, over: i * 0.2, aan: true }); });
    om('kip', R(1.1, 3.6), (v, k) => { const n = 2 + Math.floor(4 * random()); for (let i = 0; i < n; i++) this.los({ van: 480, naar: 385, duur: 0.07, hard: 0.15 * v, kant: k, vorm: 'sawtooth', band: 1350, q: 3.5, over: i * 0.18 }); if (random() < 0.3) { this.los({ van: 540, naar: 830, duur: 0.13, hard: 0.15 * v, kant: k, vorm: 'sawtooth', band: 1500, q: 3, over: n * 0.18, aan: true }); this.los({ van: 820, naar: 560, duur: 0.34, hard: 0.15 * v, kant: k, vorm: 'sawtooth', band: 1400, q: 3, over: n * 0.18 + 0.12 }); } });
    om('hond', R(5, 13), (v, k) => { for (let i = 0, n = 1 + Math.floor(3 * random()); i < n; i++) { this.los({ van: 430, naar: 215, duur: 0.16, hard: 0.42 * v, kant: k, vorm: 'sawtooth', band: 740, q: 1.6, over: i * 0.33, galm: true }); this.los({ ruis: true, van: 1300, naar: 700, duur: 0.1, hard: 0.2 * v, kant: k, over: i * 0.33 }); } });
    om('koe', R(3, 8), (v, k) => { const t = R(0.85, 1.2); for (const [f, q, h] of [[330, 2.6, 1], [760, 4, 0.6]]) { this.los({ van: 92 * t, naar: 128 * t, duur: 0.5, hard: 0.3 * v * h, kant: k, vorm: 'sawtooth', band: f, q, aan: true, galm: true }); this.los({ van: 128 * t, naar: 86 * t, duur: 1, hard: 0.3 * v * h, kant: k, vorm: 'sawtooth', band: f * 0.9, q, over: 0.44, aan: true, galm: true }); } });

    // paarden: elke stap die je ziet hoor je, dof op het jaagpad en hard op de klinkers; de jager laat af en toe zijn zweep horen
    for (const [b, liep] of [['hoef', jaagpaard(T.tijd)[3]], ['slee', klok * SLEE]] as const) { const n = Math.floor(liep / 0.405); if (n === this.tel[b]) continue; this.tel[b] = n; const { v, k } = hoe(b); if (v < 0.004) continue; const f = [1, 1.16, 0.93, 1.09][((n % 4) + 4) % 4]; if (b === 'hoef') { this.los({ van: 165 * f, naar: 68, duur: 0.085, hard: 0.62 * v, kant: k }); this.los({ ruis: true, van: 900, naar: 380, duur: 0.045, hard: 0.22 * v, kant: k }); } else { this.los({ van: 920 * f, naar: 610, duur: 0.05, hard: 0.24 * v, kant: k, q: 2.4, galm: true }); this.los({ van: 205 * f, naar: 95, duur: 0.07, hard: 0.5 * v, kant: k }); } }
    om('hoef', R(7, 15), (v, k) => { this.los({ ruis: true, van: 520, naar: 1900, duur: 0.2, hard: 0.1 * v, kant: k, q: 1.3, aan: true }); this.los({ ruis: true, van: 1700, naar: 5200, duur: 0.05, hard: 0.6 * v, kant: k, over: 0.2, q: 0.8, galm: true }); }, 'zweep');

    // het schip, de molens, de kraan en de deuren van de sluis
    om('schip', R(2.4, 6), (v, k) => (random() < 0.45 ? this.roep(0, R(135, 185), k, 0.11 * v) : this.hout(0, R(150, 260), 0.9 * v, k))); if (T.mast > 0.01 && T.mast < 0.97) om('schip', 0.62, (v, k) => this.hout(0, 265 - 120 * T.mast, 1.1 * v, k, 0.7), 'mast');
    if (over('mast', T.mast, 0.985)) { const { v, k } = hoe('schip'); if (v > 0.01) { this.los({ van: 105, naar: 52, duur: 0.32, hard: 0.9 * v, kant: k, q: 0.8, galm: true }); this.los({ ruis: true, van: 700, naar: 190, duur: 0.2, hard: 0.6 * v, kant: k, galm: true }); } }
    om('wiek', Math.PI / 2 / 1.06, (v, k) => this.los({ ruis: true, van: 190, naar: 430, duur: 0.85, hard: 0.55 * v, kant: k, q: 1, aan: true })); om('wiek', R(3, 7), (v, k) => this.hout(0, R(95, 140), 1.3 * v, k, 0.9), 'kap');
    if (T.hijs >= 0 && T.hijs < 11.5) { om('kraan', 0.66, (v, k) => this.hout(0, R(135, 205), 1.2 * v, k, 0.55)); om('kraan', 0.3, (v, k) => this.los({ van: 1300, naar: 820, duur: 0.03, hard: 0.16 * v, kant: k, q: 5, galm: true }), 'pal'); }
    if (T.deur > 0.01 && T.deur < 0.98) om('sluis', 0.7, (v, k) => this.hout(0, R(74, 128), 1.7 * v, k, 0.8), 'deuren'); if (over('deur', T.deur, 0.985)) { const d = Math.hypot(p.x - SLUIS.x, p.z + SLUIS.y), v = Math.max(0, 1 - d / 150); if (v > 0) this.slaatDicht(0.9 * v * v, sluis.k); } // sta je al in de Haven, dan hoor je ze achter je dichtslaan

    // mensen aan het werk
    om('pot', R(0.5, 2.4), (v, k) => { for (let i = 0, n = 1 + Math.floor(3 * random()); i < n; i++) this.scherf(i * R(0.09, 0.2), 0.13 * v, k + R(-0.2, 0.2)); }); om('pijp', R(0.5, 1.7), (v, k) => { for (let i = 0, n = 2 + Math.floor(3 * random()); i < n; i++) this.los({ van: R(3000, 4600), naar: 3000, duur: 0.06, hard: 0.075 * v, kant: k + R(-0.2, 0.2), q: 8, over: i * R(0.05, 0.1) }); });
    om('beitel', this.beitelt(), (v, k) => this.beitel(v, k)); om('straat', (this.tel.klinker = (this.tel.klinker ?? 0) % 6) === 5 ? 1.7 : R(0.36, 0.46), (v, k) => { this.tel.klinker++; this.los({ van: 215, naar: 120, duur: 0.07, hard: 0.5 * v, kant: k }); this.los({ van: R(1350, 1600), naar: 1300, duur: 0.035, hard: 0.15 * v, kant: k, q: 5 }); });
    om('kuiper', [0.2, 0.2, 0.62, 0.2, 0.2, 1.5][(this.tel.hoep = (this.tel.hoep ?? 0) % 6)], (v, k) => { const f = 610 + 34 * this.tel.hoep++; this.los({ van: f, naar: f * 0.86, duur: 0.07, hard: 0.5 * v, kant: k, q: 2, galm: true }); this.los({ van: f * 3.1, naar: f * 3, duur: 0.06, hard: 0.13 * v, kant: k, q: 7 }); });
    om('zaag', (this.tel.haal = (this.tel.haal ?? 0) % 13) === 12 ? 3.4 : 0.44, (v, k) => { const heen = this.tel.haal++ % 2 === 0; this.los({ ruis: true, van: heen ? 1250 : 2100, naar: heen ? 2300 : 1200, duur: 0.42, hard: (heen ? 0.42 : 0.26) * v, kant: k, q: 2.2, aan: 0.45 }); });
    om('roep', R(1.5, 4.2), (v, k) => this.roep(0, random() < 0.5 ? R(128, 180) : R(205, 270), klem(k + R(-0.35, 0.35), -0.9, 0.9), 0.15 * v)); om('hoorn', 8, (v, k) => this.hoorn(0.17 * Math.sqrt(v), k));
    om('schaal', R(0.5, 1.5), (v, k) => { const q = random(), z = klem(k + R(-0.4, 0.4), -0.9, 0.9); if (q < 0.5) this.hout(0, R(200, 330), 0.9 * v, z); else if (q < 0.85) this.ijzer(0, 0.14 * v, z); else this.roep(0, R(135, 170), z, 0.12 * v); }); if (Math.max(...T.zwaai.map(Math.abs)) > 0.03) om('schaal', 0.7, (v, k) => this.hout(0, R(230, 290), 1.1 * v, k), 'zwaai');
  }
}
