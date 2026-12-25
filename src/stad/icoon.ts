// Hoe een met de hand gebouwd pand beschreven wordt: welk stadspand het vervangt en wat daarvan blijft staan.
import type { Bouwer } from './bouwer';
import type { Punt } from './gevelhulp';

/** Kleurcodes voor wat van het stadspand blijft staan: muur en dak. De shader kent ze als soort 10 tot en met 14. */
export const VERF = { witLei: 10, geelPan: 11, roodLei: 12, grijsPan: 13, roodPan: 14, bruinGrijs: 15, witPan: 16, geelLei: 17, kerk: 18 } as const;
export interface Icoon {
  naam: string; nr: number; jaar: number; bij: Punt; // pand in de stadsdata, met het bouwjaar en een punt als controle
  verf: number;
  weg?: Punt[][]; // muren in deze vlakken vervallen
  alles?: boolean; // het hele pand vervalt
  strook?: { a: Punt; b: Punt; z: number; rand: number }; // alles vóór deze lijn vervalt
  rond?: { p: Punt; r: number; y: number }; // alles binnen deze cirkel en boven y vervalt
  voor?: [Punt, Punt]; // vrij zicht: bomen vlak voor deze gevel schuiven opzij
  winkel?: boolean; // een gewoon pand met een winkel eronder: geen beroemdheid, dus zonder naambordje
  kaal?: (p: Punt) => boolean; // muren van de stad zonder huisramen, want ze krijgen hun eigen ramen
  kap?: number; // muren die hoger beginnen dan dit zijn met leien bekleed
  bouw?: (k: Bouwer, los: Bouwer) => void;
}
