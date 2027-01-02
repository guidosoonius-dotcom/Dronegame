// Een vlucht met een verhaal: een klok die loopt, gebeurtenissen onderweg en een poort waar je op tijd doorheen moet. Het Gouda van nu vliegt gewoon op een accu; 1450 heeft er een eigen versie van.
import type { Vector3 } from 'three';
import type { Toestand } from '../sim/vlucht';
import type { Reden } from './take';

/** Iets wat nu gebeurt. `kop`: het begin van een nieuw deel. `naam` is ook de naam van het geluid. */
export interface Voorval { naam: string; kop?: string; meld?: string; kaart?: [kop: string, tekst: string]; slagen?: number; /** Groot in beeld, één tel lang: de zoveelste slag, of hoeveel tellen je nog hebt. */ tel?: number; /** Een los briefje onder de klok: goed of slecht nieuws over de tijd. */ briefje?: [tekst: string, goed: boolean] }
/** Een stuk van de route waar de lijn hoger loopt dan gewoonlijk, in meters langs de route. `deel` gaat van 0 naar 1 terwijl hij omhoogkomt. */
export interface Hef { van: number; tot: number; h: number; deel: number }
export interface Verloop {
  /** Een nieuwe vlucht: alles staat klaar. */
  begin(): void;
  /** Geen vlucht: de stad staat erbij zoals altijd. */
  rust(): void;
  /** `s`: meters langs de route, `tijd`: seconden gevlogen, `deel`: hoever de klok is, van 0 tot 1. */
  stap(s: number, tijd: number, deel: number): Voorval[];
  /** `deel`: waar de klok weer op staat. */
  terug(tijd: number, deel: number): void;
  /** Zet de stad op dit moment van de vlucht, ook voor de herhaling. */
  toon(tijd: number): void;
  licht(tijd: number): number;
  klok(deel: number): string;
  /** Of je tussen twee stappen door de poort ging. */
  door(was: Vector3, nu: Vector3): boolean;
  /** Duwt je opzij voor iets dat beweegt. */
  duw(t: Toestand): boolean;
  /** Iets knaps dat je net deed: vlak langs of onder iets dat beweegt. */
  knap(t: Toestand): { naam: string; punten: number } | null;
  /** Zoveel seconden gaat de klok terug voor iets knaps. Nul als er niets meer te winnen is. */
  readonly winst: number;
  /** Hoe dringend het is: 0 rustig, 1 het laatste uur, 2 de klok slaat. */
  haast(deel: number): 0 | 1 | 2;
  /** Waar je nu heen moet, als het verhaal dat bepaalt. */
  doel(pos: Vector3): { doe: string; wat: string; ver: number } | null;
  /** De klok is water dat stijgt: het vakje bovenin loopt dan vol in plaats van leeg. */
  readonly peil?: boolean;
  /** Een doorgang is dicht: daar loopt de lijn nu bovenlangs. */
  readonly hef?: Hef | null;
  readonly kop: Partial<Record<Reden, string>>;
  readonly tekst: { winst: string; bijna: string; over: string; opnieuw: string; slot: string; merk: string };
}
export const VERLOOP: Verloop | null = null;
