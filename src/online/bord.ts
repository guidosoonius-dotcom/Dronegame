// Het scorebord: scores melden en de stand ophalen. Zonder verbinding wacht een score op het toestel tot hij mee kan.
import type { BaanId } from '../route';
import type { Uitslag } from '../spel/take';
import { hex, roep } from './server';

export type BordSoort = 'take' | 'race';
export interface Speler { sleutel: string; naam: string }
export interface Melding { baan: BaanId; soort: BordSoort; waarde: number; duur: number; delen: Record<string, number>; op: number }
export interface Rij { plek: number; naam: string; waarde: number; jij: boolean }
export interface Stand { rijen: Rij[]; jij: { plek: number; waarde: number } | null; aantal: number }
interface Plek { plek: number; waarde: number }
export type Antwoord = { ok: true; beter: boolean; week: Plek | null; altijd: Plek | null } | { ok: false; fout: 'naam' | 'tijd' | 'waarde' | 'druk' };
/** `wacht`: geen verbinding, de score gaat later mee. `naam`: er is nog geen naam, of hij mag niet. `nee`: de score telt niet. */
export type Gemeld = { stand: 'geplaatst'; week: Plek | null; altijd: Plek | null; beter: boolean } | { stand: 'wacht' | 'naam' | 'nee' };

interface Kast { speler: Speler; wacht: Melding[] }
const DAG = 864e5, TEVEEL = 12;

export class Bord {
  private open = false; private bezig: Promise<unknown> = Promise.resolve(); private klok = 0;
  private readonly kast: Kast; private readonly bewaar: () => void; private readonly vraag: typeof roep;
  constructor(kast: Kast, bewaar: () => void, vraag = roep) { this.kast = kast; this.bewaar = bewaar; this.vraag = vraag; if (!/^[0-9a-f]{32}$/.test(kast.speler.sleutel)) { kast.speler.sleutel = hex(16); bewaar(); } }

  get naam() { return this.kast.speler.naam; }
  get aantalWacht() { return this.kast.wacht.length; }

  /** Vlak voor het vliegen: vanaf nu telt de database hoeveel vliegtijd er echt voorbij is gegaan. */
  async vertrek() { if (!this.open) this.open = (await this.vraag<boolean>('begin_vlucht', { p_sleutel: this.kast.speler.sleutel })) === true; void this.rij(); }

  meldTake(baan: BaanId, u: Uitslag) { return this.meld({ baan, soort: 'take', waarde: u.punten, duur: u.duur, delen: { meters: u.meters, rakel: u.rakel, kader: u.kader, doorgang: u.doorgang, slot: u.slot, bonus: u.bonus }, op: Date.now() }); }
  meldRace(baan: BaanId, tijd: number, duur: number) { return this.meld({ baan, soort: 'race', waarde: Math.round(tijd * 1000), duur, delen: {}, op: Date.now() }); }
  private meld(m: Melding) { this.kast.wacht.push(m); if (this.kast.wacht.length > TEVEEL) this.kast.wacht.shift(); this.bewaar(); return this.rij(m); }

  /** Stuurt alles wat nog wacht op volgorde door, en vertelt hoe het met `m` afliep. Er loopt er altijd maar één tegelijk. */
  rij(m?: Melding): Promise<Gemeld> { const p = this.bezig.then(() => this.stuur(m)); this.bezig = p.catch(() => {}); return p; }
  private async stuur(m?: Melding): Promise<Gemeld> {
    let uit: Gemeld = { stand: 'wacht' }; clearTimeout(this.klok); const K = this.kast;
    K.wacht = K.wacht.filter(x => Date.now() - x.op < 7 * DAG); if (!K.speler.naam) return { stand: 'naam' }; if (!K.wacht.length) return uit;
    if (!this.open) this.open = (await this.vraag<boolean>('begin_vlucht', { p_sleutel: K.speler.sleutel })) === true; if (!this.open) return uit;
    for (const x of [...K.wacht]) {
      const a = await this.vraag<Antwoord>('meld_score', { p_sleutel: K.speler.sleutel, p_naam: K.speler.naam, p_baan: x.baan, p_soort: x.soort, p_waarde: x.waarde, p_duur: x.duur, p_delen: x.delen });
      if (!a) break; // geen verbinding: alles blijft wachten
      if (!a.ok && a.fout === 'naam') { K.speler.naam = ''; this.bewaar(); return { stand: 'naam' }; }
      if (!a.ok && a.fout !== 'waarde') { if (a.fout === 'tijd') this.klok = setTimeout(() => void this.rij(), 30000) as unknown as number; break; } // de database zag de start te laat; straks past hij wel
      K.wacht = K.wacht.filter(y => y !== x); if (x === m) uit = a.ok ? { stand: 'geplaatst', week: a.week, altijd: a.altijd, beter: a.beter } : { stand: 'nee' };
    }
    this.bewaar(); return uit;
  }

  async lees(baan: BaanId, soort: BordSoort, week: boolean): Promise<Stand | null> { await this.rij().catch(() => {}); return this.vraag<Stand>('lees_bord', { p_baan: baan, p_soort: soort, p_week: week, p_sleutel: this.kast.speler.sleutel }); }

  /** Vraagt de database of de naam mag. Zonder verbinding nemen we hem alvast aan; bij de eerste score volgt de controle alsnog. */
  async noem(naam: string): Promise<'goed' | 'mag niet'> {
    const a = await this.vraag<{ ok: boolean; naam?: string; fout?: string }>('noem_speler', { p_sleutel: this.kast.speler.sleutel, p_naam: naam }); if (a && !a.ok && a.fout === 'naam') return 'mag niet';
    this.kast.speler.naam = a?.naam ?? naam; this.bewaar(); return 'goed';
  }

  /** Haalt je naam en al je scores van het bord en begint met een verse sleutel. */
  async wis(): Promise<boolean> {
    if (!(await this.vraag<boolean>('wis_speler', { p_sleutel: this.kast.speler.sleutel }))) return false;
    this.kast.speler = { sleutel: hex(16), naam: '' }; this.kast.wacht = []; this.open = false; this.bewaar(); return true;
  }
}
