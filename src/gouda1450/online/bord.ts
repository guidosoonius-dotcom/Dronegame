// Zolang 1450 een proef is, staan je punten alleen op je eigen toestel: er gaat niets naar het scorebord en er wordt niet om een naam gevraagd.
import { Bord as Gewoon, type Antwoord, type BordSoort, type Gemeld, type Melding, type Rij, type Speler, type Stand } from '../../online/bord';
export type { Antwoord, BordSoort, Gemeld, Melding, Rij, Speler, Stand };

export class Bord extends Gewoon {
  override async vertrek() {}
  override meldTake(): Promise<Gemeld> { return this.rij(); }
  override meldRace(): Promise<Gemeld> { return this.rij(); }
  override async rij(): Promise<Gemeld> { return { stand: 'nee' }; }
  override async lees(): Promise<Stand | null> { return null; }
}
